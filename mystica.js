/* Mystica (beta): a conversation you can speak or type, and she writes back.
   Mystica.open({ token: async () => accessToken|null, onSave: () => void, preview: bool })
   Speaking uses the browser’s own dictation (free); her replies come from the mystica-chat function, which counts each person’s messages.
   The live-voice version (Hume) is in git history: commit “Mystica live voice (beta) groundwork”. */
(function () {
  const FN = 'https://gnxytgyakfpplgbwnbij.supabase.co/functions/v1/mystica-chat';
  const KEY = 'sb_publishable_ZCNNbOQYQL9xx_wuzZUciA_BW7q6IH3';
  const BUY = 'https://buy.stripe.com/9B67sL5GVaLSaK7djb7ok0c';
  const HELLO = 'Hi, I’m Mystica. I’m so glad you’re here. What’s the biggest thing you’re dreaming about building right now?';
  const STARTS = [['I have a big idea', 'I have a big idea I want to talk through.'], ['Help with my marketing', 'Can you help me get clear on my marketing?'],
    ['Shape what I’m building', 'I want to shape the experience of what I’m building.'], ['Just cheer me on', 'I could use someone in my corner right now.']];
  const PREVIEW = ['I love that. Picture it a year from now, going better than you dared hope. What does it look like?',
    'That’s big, and I can feel how much it matters to you. What if there’s an even bigger version of this?',
    'Yes. Who are the people this is really for, and where are they right now?'];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const track = (e, p) => { if (window.mmTrack) window.mmTrack(e, p); };
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const vv = window.visualViewport;
  let el, opts = {}, msgs = [], busy = false, rec = null, pv = 0, base = '';

  function html() { return `<div class="mys-call" role="dialog" aria-label="Talk with Mystica" data-s="intro">
    <div class="mc-bg"></div>
    <div class="mc-top"><button class="mc-back" type="button" data-mc="close">Back</button><span class="mc-beta">Beta</span></div>
    <div class="mc-intro"><div class="mc-orb"><i class="mc-ring r1"></i><i class="mc-ring r2"></i><i class="mc-ring r3"></i><i class="mc-core"></i></div>
      <div class="mc-copy"><small>Meet Mystica</small><h2>Your biggest <em>cheerleader.</em></h2>
      <p>Bring her your boldest idea. She’ll help you make it bigger, sharpen how you talk about it, and shape what you’re building. Talk or type, and she’ll write back.</p>
      <button class="btn primary mc-go" type="button" data-mc="start">Start</button><p class="mc-fine">Your first 20 messages are free.</p></div></div>
    <div class="mc-chat"><div class="mc-head"><div class="mc-orb sm"><i class="mc-core"></i></div><b>Mystica</b><span class="mc-left"></span></div>
      <div class="mc-log" aria-live="polite"></div>
      <div class="mc-starts">${STARTS.map(([l, t]) => `<button type="button" data-mc="say" data-t="${esc(t)}">${esc(l)}</button>`).join('')}</div>
      <form class="mc-compose" novalidate><div class="mc-field"><textarea name="m" rows="1" placeholder="Talk or type…" enterkeyhint="send"></textarea>
        ${SR ? `<button type="button" class="mc-mic" data-mc="mic" aria-label="Speak"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button>` : ''}</div>
        <button class="mc-send" type="submit" aria-label="Send"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button></form>
      <p class="mc-listen">Listening… tap the microphone when you’re done.</p></div>
    <div class="mc-done"><small class="mc-dk">That’s your 20 free messages</small><h2>Keep her <em>in your corner.</em></h2>
      <p>Founding members get a full year with Mystica, plus the Mystic Method course, for $50.</p>
      <a class="btn primary" href="${BUY}" target="_blank" rel="noopener" data-mc="buy">Become a founding member</a><button class="btn ghost" type="button" data-mc="close">Back</button></div>
  </div>`; }

  const $ = s => el.querySelector(s);
  function bubble(role, text) {
    const p = document.createElement('p'); p.className = role === 'user' ? 'u' : 'm'; p.textContent = text;
    $('.mc-log').appendChild(p); requestAnimationFrame(() => p.classList.add('in')); scrollDown(); return p; }
  function scrollDown() { const l = $('.mc-log'); l.scrollTo({ top: l.scrollHeight, behavior: 'smooth' }); }
  function leftNote(n) { $('.mc-left').textContent = n == null ? '' : n === 1 ? '1 free message left' : `${n} free messages left`; }

  function open(o) {
    opts = o || {}; if (el) return; msgs = []; pv = 0;
    document.body.insertAdjacentHTML('beforeend', html()); el = document.body.lastElementChild;
    el.addEventListener('click', onClick);
    /* buttons beside the field don’t take focus out of it, so the keyboard stays up (forms-on-phones rule 2) */
    el.addEventListener('mousedown', e => { if (e.target.closest('.mc-send,.mc-mic,.mc-starts button') && document.activeElement && document.activeElement.matches('textarea')) e.preventDefault(); });
    const ta = $('textarea');
    ta.addEventListener('input', grow);
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); } });
    $('.mc-compose').addEventListener('submit', e => { e.preventDefault(); send(); });
    if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }
    document.documentElement.classList.add('mys-open');
    requestAnimationFrame(() => el.classList.add('up')); track('mystica_open');
  }
  /* the conversation sits in the space above the keyboard */
  function fit() { if (!el || !vv) return; const kb = innerHeight - vv.height;
    el.style.height = (kb > 60 ? vv.height : innerHeight) + 'px'; el.style.top = (kb > 60 ? vv.offsetTop : 0) + 'px'; scrollDown(); }
  function grow() { const t = $('textarea'); t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 140) + 'px'; }

  async function onClick(e) {
    const b = e.target.closest('[data-mc]'); if (!b) return; const a = b.dataset.mc;
    if (a === 'close') return close();
    if (a === 'start') { el.dataset.s = 'chat'; bubble('assistant', HELLO); msgs.push({ role: 'assistant', text: HELLO }); track('mystica_start'); return; }
    if (a === 'say') { $('textarea').value = b.dataset.t; send(); return; }
    if (a === 'mic') return rec ? stopMic() : startMic();
    if (a === 'buy') track('mystica_buy_click');
  }

  /* speaking: the browser turns it into words in the field; they can read it, change it, then send */
  function startMic() {
    const ta = $('textarea'); rec = new SR(); rec.lang = navigator.language || 'en-US'; rec.interimResults = true; rec.continuous = true;
    base = ta.value ? ta.value.replace(/\s*$/, ' ') : '';
    rec.onresult = e => { let t = ''; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; ta.value = base + t; grow(); };
    rec.onerror = () => stopMic(); rec.onend = () => { if (rec) stopMic(); };
    try { rec.start(); el.classList.add('listening'); track('mystica_mic'); } catch (e) { rec = null; }
  }
  function stopMic() { const r = rec; rec = null; el && el.classList.remove('listening'); try { r && r.stop(); } catch (e) {} }

  async function send() {
    const ta = $('textarea'), text = ta.value.trim(); if (!text || busy) return;
    stopMic(); ta.value = ''; grow(); $('.mc-starts').classList.add('gone');
    bubble('user', text); msgs.push({ role: 'user', text }); busy = true; el.classList.add('thinking');
    const dots = document.createElement('p'); dots.className = 'm dots in'; dots.innerHTML = '<i></i><i></i><i></i>'; $('.mc-log').appendChild(dots); scrollDown();
    let r;
    if (opts.preview) { await new Promise(s => setTimeout(s, 1400)); r = { reply: PREVIEW[Math.min(pv++, PREVIEW.length - 1)], left: 19 - pv }; }
    else {
      const tok = opts.token ? await opts.token() : null;
      if (!tok) { dots.remove(); busy = false; el.classList.remove('thinking'); close(true); if (opts.onSave) opts.onSave(); return; }
      try { const res = await fetch(FN, { method: 'POST', headers: { Authorization: 'Bearer ' + tok, apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: msgs }) }); r = await res.json(); }
      catch (e) { r = { error: 'network' }; }
    }
    if (!el) return; dots.remove(); busy = false; el.classList.remove('thinking');
    if (r.error === 'used_up') { el.dataset.s = 'done'; track('mystica_used_up'); return; }
    if (r.error) { msgs.pop(); bubble('assistant', r.error === 'not_ready' ? 'I’m almost ready for you. Come back very soon, and let’s dream big together.' : 'I lost you for a second there. Could you send that again?').classList.add('note'); ta.value = text; grow(); return; }
    bubble('assistant', r.reply); msgs.push({ role: 'assistant', text: r.reply }); leftNote(r.left); track('mystica_reply');
  }

  function close(now) {
    stopMic(); if (vv) { vv.removeEventListener('resize', fit); vv.removeEventListener('scroll', fit); }
    document.documentElement.classList.remove('mys-open');
    const e = el; el = null; if (!e) return; if (document.activeElement) document.activeElement.blur();
    if (now) return e.parentNode.removeChild(e); e.classList.remove('up'); setTimeout(() => e.parentNode && e.parentNode.removeChild(e), 500);
  }
  window.Mystica = { open, close };
})();
