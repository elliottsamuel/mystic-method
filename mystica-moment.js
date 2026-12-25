/* Mystica moments: a short, guided conversation wherever “Or talk it through” appears in the welcome.
   Like a first date, it moves at the pace trust allows:
     1. hello: she already knows a little (the circle, how they feel), says why she’s here, and asks permission;
     2. an easy, concrete first question (a normal weekday; a morning a year from now);
     3. she mirrors their exact words and asks one step deeper;
     4. the heart: what it feels like, what it costs, what it would mean;
     5. their words back: a sentence or two built from what they said, to keep or change.
   Then a thank-you, and only then a quiet note that there’s more of her. Talking is invited first (people open up
   more when they speak); typing is always there. Nothing they say is stored.
   Without the AI (no key yet, or a hiccup) the same moment still works: her questions are written here, and at the end
   they pick the lines of their own that ring truest. */
(() => {
  const FN = 'https://gnxytgyakfpplgbwnbij.supabase.co/functions/v1/mystica-moment';
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const HEAVY = ['Nervous', 'Tired', 'Stuck', 'Overwhelmed', 'Sad'];
  const AREA_WORD = { 1: 'in your own life', 2: 'with the people in your life', 3: 'in your work in the world' };

  /* the opening and her written questions, for each moment and each circle */
  const FIRST = {
    old: { 1: 'What does a normal weekday look like for you lately?',
           2: 'Who do you spend most of your time with these days, and how do you usually show up with them?',
           3: 'What does a normal week of work look like for you right now?' },
    new: { 1: 'Picture a morning a year from now when you feel completely like yourself. What’s the first thing you notice?',
           2: 'Picture a year from now with the people who matter most. What’s different about how you are together?',
           3: 'Picture your work a year from now, going better than you dared hope. What are you doing, and who is it for?' },
  };
  /* three answers to tap, for each of her written questions (the AI writes its own, from what they’ve said) */
  const FIRST_OPTS = {
    old: { 1: ['Busy from the moment I wake up', 'Taking care of everyone but me', 'The same thing, every day'],
           2: ['I keep the peace', 'I give more than I get', 'I hold back what I feel'],
           3: ['Busy, but not fulfilled', 'Doing what’s expected of me', 'Working hard, playing small'] },
    new: { 1: ['I feel rested and light', 'I wake up excited', 'I feel at home in my body'],
           2: ['We laugh more', 'I say what I really feel', 'We’re closer than ever'],
           3: ['Doing work I love', 'Helping people I care about', 'Sharing my real gifts'] },
    bigger: ['I wake up excited', 'I’m doing what I love', 'I feel free'],
  };
  const NEXT_OPTS = {
    old: [['Everyone else comes first', 'My health gets left out', 'My own dreams wait'], ['For getting me through', 'For working so hard', 'For never giving up']],
    new: [['I’d make time for me', 'I’d say no more often', 'I’d follow my heart'], ['I feel free', 'I feel calm and sure', 'I feel alive']],
    bigger: [['Doing it with people I love', 'Reaching more people', 'Feeling it every day'], ['My family', 'The people I help', 'Everyone around me']],
  };
  const NEXT = {
    old: ['Thank you for telling me. In the middle of all that, what usually comes first for you, and what gets left out?',
          'That version of you got you here. If you could thank them for one thing, what would it be?'],
    new: ['I love that. What would you be doing differently on a normal day, if that were already true?',
          'And how does it feel, being that person? Say it as if it’s already true.'],
    bigger: ['I can feel it. What would make it even bigger than that?',
             'And if that came true, who else would feel the difference?'],
  };

  let el = null, st = null, rec = null, vv = window.visualViewport;

  const DEEP_NEXT = ['Thank you for trusting me with that. What feels most important about it?',
    'That took a lot to get through. What does it tell you about who you are?',
    'If the you who already has this life were sitting with you now, what would they say?',
    'Where do you feel that in your body right now?'];

  function open(opts) {
    close(true);
    const k = +opts.ctx.pos || 1, heavy = (opts.ctx.feelings || []).filter(f => HEAVY.includes(f));
    const th = (opts.mode === 'deep' || opts.mode === 'talk') && opts.thread ? opts.thread : null;
    if (th && !th.msgs) Object.assign(th, { msgs: [], turns: 0, step: null, ai: true });
    st = { ...opts, k, th, msgs: th ? th.msgs : [], userTurns: th ? th.turns : 0, ai: th ? th.ai : true, answers: [] };
    /* a short hello: one line that meets them where they are, and a gentler word if they're feeling low */
    const greet = opts.mode === 'bigger' ? 'Let’s see how big this can get. Two minutes?'
      : opts.mode === 'old' ? 'Who we’ve been can be tender. Want to talk it through? Two minutes.'
      : 'Want to dream it out loud with me? Two minutes.';
    const soft = heavy.length ? ' We’ll go gently.' : '';
    el = document.createElement('div'); el.className = 'mm-moment' + (opts.mode === 'talk' ? ' drawer' : ''); el.dataset.s = 'talk';   // straight into the conversation: her hello is the first message
    el.innerHTML = `<div class="mc-bg"></div>
      <div class="mc-top">${opts.mode === 'talk' ? '<i class="mc-grip" aria-hidden="true"></i>' : ''}<button class="mc-back" type="button" data-mm="close">${opts.mode === 'talk' ? 'Close' : 'Back'}</button></div>
      <section class="mm-hello">
        <div class="mc-orb"><i class="mc-ring r3"></i><i class="mc-ring r2"></i><i class="mc-ring"></i><i class="mc-core"></i></div>
        <div class="mm-copy"><h2>Hi, I’m <em>Mystica.</em></h2><p>${greet}${soft}</p>
          ${SR ? `<button class="btn primary mm-go" type="button" data-mm="talk">${MIC}<span>Talk with me</span></button><button class="mm-alt" type="button" data-mm="type">I’d rather type</button>`
               : `<button class="btn primary mm-go" type="button" data-mm="type"><span>Let’s begin</span></button>`}</div>
      </section>
      <section class="mm-talk">
        <div class="mc-head"><div class="mc-orb sm"><i class="mc-core"></i></div><b>Mystica</b></div>
        <div class="mc-log" aria-live="polite"></div>
        <div class="mm-draft" hidden><small>Your words</small><p class="mm-d"></p>
          <div class="mm-picks" hidden></div>
          <button class="btn primary" type="button" data-mm="use">Use these words</button><button class="mm-alt" type="button" data-mm="notquite">Not quite</button></div>
        <div class="mm-opts" hidden></div>
        <form class="mc-compose" novalidate>
          ${SR ? `<button class="mm-mic" type="button" data-mm="mic" aria-label="Talk">${MIC}</button>` : ''}
          <div class="mc-field"><textarea name="say" rows="1" placeholder="${SR ? 'Tap the mic and talk, or type' : 'Type here'}"></textarea></div>
          <button class="mc-send" type="submit" aria-label="Send"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>
        </form>
        <p class="mm-listen">Listening… tap the mic when you’re done.</p>
      </section>
      <section class="mm-done"><div class="mc-orb sm"><i class="mc-core"></i></div><h2>That took <em>heart.</em></h2>
        <p>Your words are waiting for you. I’m here whenever you want to do this for the other 4 circles, or dream bigger about what you’re building.</p>
        <button class="btn primary" type="button" data-mm="close">Back to your words</button>
        <a class="mm-more" href="${esc(opts.buy || '#')}" target="_blank" rel="noopener" data-mm="more">Mystica opens fully in January. Founding members get their first year for $50.</a></section>`;
    document.body.appendChild(el);
    el.addEventListener('click', onClick);
    el.querySelector('form').addEventListener('submit', e => { e.preventDefault(); send(); });
    const ta = el.querySelector('textarea');
    ta.addEventListener('input', () => grow(ta));
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !matchMedia('(pointer: coarse)').matches) { e.preventDefault(); send(); } });
    /* buttons beside the field keep the keyboard where it is */
    el.querySelectorAll('.mc-send, .mm-mic').forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));
    document.documentElement.classList.add('mys-open');
    fit(); vv && vv.addEventListener('resize', fit); vv && vv.addEventListener('scroll', fit);
    requestAnimationFrame(() => requestAnimationFrame(() => el && el.classList.add('up')));
    track('mystica_moment_open', { mode: st.mode, circle: k });
    /* the very first time they open her: a proper hello, with her and what she’s for, before the conversation */
    if (th && opts.mode === 'talk' && !th.msgs.length) { el.dataset.s = 'hello'; el.classList.add('first');
      el.querySelector('.mm-copy h2').innerHTML = 'Hi, I’m <em>Mystica.</em>';
      el.querySelector('.mm-copy p').textContent = 'I’m here on every screen, whenever you want to talk something through: how you’re feeling, what’s working, where you want to go. Talking is easiest, and typing works too.';
      return; }
    if (th) return deepBegin();
    const hi = 'Hi, I’m Mystica.' + (opts.mode === 'old' ? ' Who we’ve been can be tender.' : opts.mode === 'bigger' ? ' Let’s see how big this can get.' : ' Let’s dream a little.') + soft;
    setTimeout(() => el && say(hi), 450);
    setTimeout(() => el && begin(false), 1300);
  }

  const MIC = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  const track = (e, p) => { if (window.mmTrack) mmTrack(e, p || {}); };
  const grow = ta => { ta.style.height = 'auto'; ta.style.height = Math.min(140, ta.scrollHeight) + 'px'; };
  /* the companion comes up as a drawer: a sliver of the screen they were on stays visible above it */
  function fit() { if (!el) return; const h = vv ? vv.height : innerHeight, d = el.classList.contains('drawer') && !document.documentElement.classList.contains('kb') ? Math.round(Math.min(56, h * .07)) : 0;
    el.style.top = ((vv ? vv.offsetTop : 0) + d) + 'px'; el.style.height = (h - d) + 'px'; }

  const met = () => { try { return sessionStorage.getItem('mm-met') === '1'; } catch (e) { return false; } };
  const markMet = () => { try { sessionStorage.setItem('mm-met', '1'); } catch (e) {} };
  function close(now) {
    stopMic();
    if (!el) return; const x = el; el = null;
    if (st && (st.userTurns >= 2 || st.used)) markMet();
    if (!now && st && st.onClose) setTimeout(() => st.onClose({ met: met() }), 480);
    document.documentElement.classList.remove('mys-open');
    vv && vv.removeEventListener('resize', fit); vv && vv.removeEventListener('scroll', fit);
    if (now) { x.parentNode && x.parentNode.removeChild(x); return; }
    x.classList.remove('up'); setTimeout(() => x.parentNode && x.parentNode.removeChild(x), 450);
  }

  function onClick(e) {
    const b = e.target.closest('[data-mm]'); if (!b) return; const a = b.dataset.mm;
    if (a === 'close') { track('mystica_moment_close', { mode: st.mode, turns: st.userTurns, stage: el.dataset.s }); return close(); }
    if (a === 'talk' || a === 'type') { begin(a === 'talk'); return; }
    if (a === 'mic') return rec ? stopMic() : startMic();
    if (a === 'use') { const t = el.querySelector('.mm-d').textContent.trim(); if (!t) return;
      st.onUse && st.onUse(t); st.used = true; markMet(); track('mystica_moment_use', { mode: st.mode, turns: st.userTurns, ai: st.ai });
      if (st.th) return close(); el.dataset.s = 'done'; stopMic(); return; }
    if (a === 'notquite') { el.querySelector('.mm-draft').hidden = true; say(st.ai ? 'Tell me what’s missing, in a few words.' : 'Tell me a little more, in your own words.'); el.querySelector('textarea').placeholder = 'What’s missing?'; return; }
    if (a === 'pick') { b.classList.toggle('on'); const on = [...el.querySelectorAll('.mm-picks .on')].map(x => x.dataset.t); el.querySelector('.mm-d').textContent = on.join(' '); return; }
    if (a === 'opt') { const ta = el.querySelector('textarea'); ta.value = b.textContent; track('mystica_moment_opt', { mode: st.mode }); return send(); }
    if (a === 'more') track('mystica_moment_more', { mode: st.mode });
    if (a === 'nosave') { const c = b.closest('.mm-save'); if (c) c.remove(); track('mystica_talk_save_no', {}); }
  }

  /* as a companion: the conversation so far comes back, and when they’ve moved to a new page she meets them there */
  function deepBegin() {
    const th = st.th, log = el.querySelector('.mc-log'), stp = st.step || {};
    th.msgs.forEach(m => { const p = document.createElement('p'); p.className = (m.role === 'assistant' ? 'm' : 'u') + ' in'; p.textContent = m.text; log.appendChild(p); });
    log.scrollTop = log.scrollHeight;
    const fresh = !th.msgs.length, moved = th.step !== stp.key;
    th.step = stp.key;
    if (fresh) setTimeout(() => el && say(st.mode === 'talk' ? (st.hello || 'I’m so glad you’re here. This is your space: no right answers, and we can talk about anything.') : 'Hi, I’m Mystica. I’m right here the whole way. Go as deep as you like, about anything on any page.'), 450);
    if (fresh || moved) setTimeout(() => { if (!el) return; if (!fresh) bubble('sep', stp.label || 'A new page'); say(stp.prompt || 'What’s coming up for you here?'); opts3(stp.opts); }, fresh ? 1300 : 350);
    else setTimeout(() => el && opts3(stp.opts), 300);
    track('mystica_moment_begin', { mode: 'deep', step: stp.key, resumed: !fresh });
  }

  function begin(talk) {
    if (st.th) { el.dataset.s = 'talk'; deepBegin(); if (talk) setTimeout(startMic, 2200); return; }
    const first = st.mode === 'bigger' ? 'Picture it completely true a year from now. What does a normal day look like?' : FIRST[st.mode][st.k] || FIRST[st.mode][1];
    say(first); opts3(st.mode === 'bigger' ? FIRST_OPTS.bigger : FIRST_OPTS[st.mode][st.k] || FIRST_OPTS[st.mode][1]);
    if (talk) setTimeout(startMic, 900);   // the tap on “Talk with me” is the permission; the browser asks once
    track('mystica_moment_begin', { mode: st.mode, talk });
  }

  function bubble(cls, text) {
    const log = el.querySelector('.mc-log'), p = document.createElement('p'); p.className = cls; p.textContent = text;
    log.appendChild(p); requestAnimationFrame(() => p.classList.add('in')); log.scrollTop = log.scrollHeight; return p;
  }
  /* three ways to answer: tap one of three, type, or speak */
  function opts3(list) {
    const box = el && el.querySelector('.mm-opts'); if (!box) return;
    if (!list || !list.length) { box.hidden = true; box.innerHTML = ''; return; }
    box.innerHTML = list.slice(0, 3).map((t, i) => `<button type="button" class="qchip" data-mm="opt" style="--d:${i * 70}ms">${esc(t)}</button>`).join('');
    box.hidden = false;
    requestAnimationFrame(() => { const log = el.querySelector('.mc-log'); log.scrollTop = log.scrollHeight; });   // her latest words stay in view above the options
  }
  function say(text) { st.msgs.push({ role: 'assistant', text }); changed(); return bubble('m', text); }
  const changed = () => { if (st && st.th && st.onChange) { st.th.turns = st.userTurns; try { st.onChange(st.th); } catch (e) {} } };
  /* after a couple of exchanges, if they’re not signed in: keep this conversation, with just an email */
  function saveCard() {
    if (!el || !st.th || st.mode !== 'talk' || st.signed || st.th.saveAsked || st.userTurns < 2 || !st.onSave) return;
    st.th.saveAsked = true; changed();
    const log = el.querySelector('.mc-log'), c = document.createElement('div'); c.className = 'mm-save in';
    c.innerHTML = `<b>Want to keep our conversation?</b><p>Leave your email and I’ll send you a link. No password, and I’ll remember everything next time.</p>
      <form novalidate><div class="mc-field"><input type="email" name="em" inputmode="email" autocomplete="email" placeholder="you@email.com" aria-label="Your email"></div><button class="btn primary" type="submit">Keep it</button></form>
      <button class="mm-alt" type="button" data-mm="nosave">Not now</button><p class="mm-save-n" hidden></p>`;
    log.appendChild(c); log.scrollTop = log.scrollHeight;
    c.querySelector('button[type=submit]').addEventListener('mousedown', e => e.preventDefault());
    c.querySelector('form').addEventListener('submit', async e => { e.preventDefault();
      const i = c.querySelector('input'), n = c.querySelector('.mm-save-n'), b = c.querySelector('button[type=submit]'), v = i.value.trim();
      if (!/^\S+@\S+\.\S+$/.test(v)) { const f = i.closest('.mc-field'); f.classList.remove('nudge'); void f.offsetWidth; f.classList.add('nudge'); n.hidden = false; n.textContent = 'That email doesn’t look quite right.'; return; }
      b.disabled = true; b.textContent = 'Sending…'; const r = await st.onSave(v).catch(er => ({ error: er && er.message }));
      if (r && r.error) { b.disabled = false; b.textContent = 'Keep it'; n.hidden = false; n.textContent = 'Couldn’t send it. ' + r.error; return; }
      track('mystica_talk_saved', {}); c.innerHTML = `<b>It’s on its way.</b><p>Open the link on this phone and our conversation will be right here.</p>`; });
    track('mystica_talk_save_ask', {});
  }

  async function send() {
    const ta = el.querySelector('textarea'), text = ta.value.trim(); if (!text || el.classList.contains('thinking')) return;
    stopMic(); opts3(null); ta.value = ''; grow(ta); ta.placeholder = SR ? 'Tap the mic and talk, or type' : 'Type here';
    bubble('u', text); st.msgs.push({ role: 'user', text }); st.answers.push(text); st.userTurns++; if (st.th) st.th.turns = st.userTurns; changed();
    el.querySelector('.mm-draft').hidden = true;
    const dots = bubble('m dots', ''); dots.innerHTML = '<i></i><i></i><i></i>'; el.classList.add('thinking');
    let r = null;
    if (st.ai) {
      try {
        const ctx = st.th && st.getCtx ? st.getCtx() : st.ctx;
        const res = await fetch(FN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: st.mode, ctx, messages: st.msgs }) });
        r = await res.json().catch(() => ({}));
        if (!res.ok || !r.say) { st.ai = false; r = null; }
      } catch (e) { st.ai = false; }
      if (st.th) st.th.ai = st.ai;
    }
    await new Promise(z => setTimeout(z, r ? 200 : 900));
    if (!el) return; dots.parentNode && dots.parentNode.removeChild(dots); el.classList.remove('thinking');
    if (r) { say(r.say); if (r.draft && st.onUse) offer(r.draft); else opts3(r.options); saveCard(); return; }
    /* as a companion without the AI: she keeps listening, with gentle questions that go one layer down */
    if (st.th) { const q = DEEP_NEXT[(st.th.turns - 1) % DEEP_NEXT.length]; say(q); saveCard(); return; }
    /* her written path: two questions, then their own lines to choose from */
    const n = st.answers.length;
    if (n <= 2 && NEXT[st.mode][n - 1]) { say(NEXT[st.mode][n - 1]); opts3(NEXT_OPTS[st.mode][n - 1]); return; }
    say('Thank you. Here’s what you told me. Tap the lines that ring truest, and they become your words.');
    offer(null);
  }

  function offer(draft) {
    const box = el.querySelector('.mm-draft'), d = box.querySelector('.mm-d'), picks = box.querySelector('.mm-picks');
    if (draft) { d.textContent = draft; picks.hidden = true; }
    else {
      const lines = st.answers.join(' ').split(/(?<=[.!?])\s+/).map(x => x.trim()).filter(x => x.length > 2).slice(0, 8);
      picks.innerHTML = lines.map(t => `<button type="button" class="qchip" data-mm="pick" data-t="${esc(t)}">${esc(t)}</button>`).join('');
      picks.hidden = false; d.textContent = '';
    }
    box.hidden = false; requestAnimationFrame(() => { const log = el.querySelector('.mc-log'); log.scrollTop = log.scrollHeight; });
  }

  function startMic() {
    if (!SR || rec || !el) return; const ta = el.querySelector('textarea'), base = ta.value ? ta.value.trim() + ' ' : '';
    try {
      rec = new SR(); rec.lang = navigator.language || 'en-US'; rec.interimResults = true; rec.continuous = true;
      rec.onresult = e => { let t = ''; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; ta.value = base + t.trim(); grow(ta); };
      rec.onend = () => { rec = null; el && el.classList.remove('listening'); };
      rec.onerror = () => { rec = null; el && el.classList.remove('listening'); };
      rec.start(); el.classList.add('listening'); el.classList.add('spoke'); track('mystica_moment_mic', { mode: st.mode });
    } catch (e) { rec = null; }
  }
  function stopMic() { if (rec) { try { rec.stop(); } catch (e) {} rec = null; } el && el.classList.remove('listening'); }

  window.MysticaMoment = { open, close, met };
})();
