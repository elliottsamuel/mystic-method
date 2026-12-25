/* Mystica: a live voice conversation (beta), through Hume EVI.
   Mystica.open({ token: async () => accessToken|null, onSave: () => void, preview: bool })
   The pass comes from the mystica-token function, which also keeps count of each person’s minutes. */
(function () {
  const FN = 'https://gnxytgyakfpplgbwnbij.supabase.co/functions/v1/mystica-token';
  const KEY = 'sb_publishable_ZCNNbOQYQL9xx_wuzZUciA_BW7q6IH3';
  const BUY = 'https://buy.stripe.com/9B67sL5GVaLSaK7djb7ok0c';
  const STARTS = [['I have a big idea', 'I have a big idea I want to talk through.'], ['Help with my marketing', 'Can you help me get clear on my marketing?'],
    ['Shape what I’m building', 'I want to shape the experience of what I’m building.'], ['Just cheer me on', 'I could use someone in my corner right now.']];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const track = (e, p) => { if (window.mmTrack) window.mmTrack(e, p); };
  let el, ws, stream, rec, ctx, micAn, outAn, queue = [], playing = null, raf, clock, secs = 0, left = 0, call = null, opts = {}, state = 'idle', muted = false;

  function html() { return `<div class="mys-call" role="dialog" aria-label="Talk with Mystica">
    <div class="mc-bg"></div>
    <div class="mc-top"><button class="mc-back" type="button" data-mc="close">Back</button><span class="mc-beta">Beta</span></div>
    <div class="mc-stage"><div class="mc-orb"><i class="mc-ring r1"></i><i class="mc-ring r2"></i><i class="mc-ring r3"></i><i class="mc-core"></i></div>
      <p class="mc-state">Mystica</p>
      <div class="mc-cap"><p class="mc-m"></p><p class="mc-u"></p></div></div>
    <div class="mc-intro"><small>Meet Mystica</small><h2>Your biggest <em>cheerleader.</em></h2>
      <p>Bring her your boldest idea. She’ll help you make it bigger, sharpen how you talk about it, and shape what you’re building.</p>
      <button class="btn primary mc-go" type="button" data-mc="start">Start talking</button><p class="mc-fine">Your first 5 minutes are free. She’ll ask to use your microphone.</p></div>
    <div class="mc-live"><div class="mc-starts">${STARTS.map(([l, t]) => `<button type="button" data-mc="say" data-t="${esc(t)}">${esc(l)}</button>`).join('')}</div>
      <div class="mc-bar"><button class="mc-mute" type="button" data-mc="mute" aria-label="Mute"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/><path class="sl" d="M4 4l16 16"/></svg></button>
        <span class="mc-time"></span><button class="btn primary mc-end" type="button" data-mc="close">End</button></div></div>
    <div class="mc-done"><small class="mc-dk">That’s your 5 free minutes</small><h2>Keep her <em>in your corner.</em></h2>
      <p>Founding members get a full year with Mystica, plus the Mystic Method course, for $50.</p>
      <a class="btn primary" href="${BUY}" target="_blank" rel="noopener" data-mc="buy">Become a founding member</a><button class="btn ghost" type="button" data-mc="close">Back</button></div>
  </div>`; }

  function set(s, label) { state = s; if (!el) return; el.dataset.s = s; if (label != null) el.querySelector('.mc-state').textContent = label; }
  function cap(who, text) { const n = el.querySelector(who === 'm' ? '.mc-m' : '.mc-u'); n.classList.remove('in'); void n.offsetWidth; n.textContent = text; n.classList.add('in'); }
  const fmt = s => `${Math.floor(s / 60)}:${String(Math.max(0, s % 60)).padStart(2, '0')}`;

  function open(o) {
    opts = o || {}; if (el) return;
    document.body.insertAdjacentHTML('beforeend', html()); el = document.body.lastElementChild; set('intro', 'Mystica');
    el.addEventListener('click', onClick); requestAnimationFrame(() => el.classList.add('up')); track('mystica_open');
  }
  async function onClick(e) {
    const b = e.target.closest('[data-mc]'); if (!b) return; const a = b.dataset.mc;
    if (a === 'close') return close();
    if (a === 'start') return start();
    if (a === 'mute') { muted = !muted; el.classList.toggle('muted', muted); stream && stream.getAudioTracks().forEach(t => (t.enabled = !muted)); return; }
    if (a === 'say') { const t = b.dataset.t; el.querySelector('.mc-starts').classList.add('gone'); cap('u', t); track('mystica_starter', { i: [...b.parentNode.children].indexOf(b) });
      if (ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'user_input', text: t })); else if (opts.preview) previewReply(); return; }
    if (a === 'buy') track('mystica_buy_click');
  }

  async function start() {
    set('connecting', 'Connecting…'); el.classList.add('live');
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
    catch (e) { set('intro', 'Mystica'); el.classList.remove('live'); el.querySelector('.mc-fine').textContent = 'Mystica needs your microphone to hear you. You can allow it in your browser settings.'; return; }
    ctx = new (window.AudioContext || window.webkitAudioContext)(); await ctx.resume();
    micAn = ctx.createAnalyser(); micAn.fftSize = 256; ctx.createMediaStreamSource(stream).connect(micAn);
    outAn = ctx.createAnalyser(); outAn.fftSize = 256; outAn.connect(ctx.destination);
    animate();
    if (opts.preview) { left = 300; return begin(); }
    const tok = opts.token ? await opts.token() : null;
    if (!tok) { close(true); if (opts.onSave) opts.onSave(); return; }
    let r; try { r = await (await fetch(FN, { method: 'POST', headers: { Authorization: 'Bearer ' + tok, apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'start' }) })).json(); } catch (e) { r = { error: 'network' }; }
    if (r.error === 'minutes_used') return done(r.plan);
    if (r.error || !r.access_token) { set('error', 'Mystica can’t connect right now. Please try again soon.'); return; }
    call = r.call_id; left = r.seconds_left;
    ws = new WebSocket(`wss://api.hume.ai/v0/evi/chat?access_token=${encodeURIComponent(r.access_token)}&config_id=${encodeURIComponent(r.config_id)}`);
    ws.onopen = begin;
    ws.onmessage = ev => { let m; try { m = JSON.parse(ev.data); } catch (e) { return; } onMsg(m); };
    ws.onclose = () => { if (state !== 'idle' && state !== 'done') finish(); };
  }

  function begin() {
    set('listening', 'Listening…'); track('mystica_connected');
    if (!opts.preview) { const type = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
      rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
      rec.ondataavailable = async e => { if (!e.data.size || !ws || ws.readyState !== 1) return; const buf = new Uint8Array(await e.data.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i++) s += String.fromCharCode(buf[i]); ws.send(JSON.stringify({ type: 'audio_input', data: btoa(s) })); };
      rec.start(100); }
    else previewReply(true);
    clock = setInterval(() => { secs++; const l = left - secs; el.querySelector('.mc-time').textContent = `${fmt(Math.max(0, l))} left`; if (l <= 0) done(); }, 1000);
    el.querySelector('.mc-time').textContent = `${fmt(left)} left`;
  }

  function onMsg(m) {
    if (m.type === 'audio_output') { const bin = atob(m.data), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); queue.push(u.buffer); if (!playing) next(); }
    else if (m.type === 'user_interruption') { stopVoice(); set('listening', 'Listening…'); }
    else if (m.type === 'assistant_message') cap('m', m.message.content);
    else if (m.type === 'user_message' && !m.interim) { cap('u', m.message.content); el.querySelector('.mc-starts').classList.add('gone'); }
    else if (m.type === 'error') set('error', 'Something went wrong. Please try again.');
  }
  async function next() {
    const buf = queue.shift(); if (!buf) { playing = null; if (state === 'speaking') set('listening', 'Listening…'); return; }
    set('speaking', 'Mystica'); let ab; try { ab = await ctx.decodeAudioData(buf); } catch (e) { return next(); }
    const src = ctx.createBufferSource(); src.buffer = ab; src.connect(outAn); src.onended = () => { if (playing === src) next(); }; playing = src; src.start();
  }
  function stopVoice() { queue = []; if (playing) { const p = playing; playing = null; try { p.stop(); } catch (e) {} } }

  /* the orb breathes with whoever is talking */
  function animate() {
    if (!el) return; const d = new Uint8Array(128), orb = el.querySelector('.mc-orb');
    const level = an => { if (!an) return 0; an.getByteFrequencyData(d); let s = 0; for (let i = 2; i < 48; i++) s += d[i]; return Math.min(1, s / (46 * 150)); };
    let v = 0; const tick = () => { if (!el) return; const t = state === 'speaking' ? level(outAn) : state === 'listening' && !muted ? level(micAn) * .8 : 0; v += (t - v) * .18; orb.style.setProperty('--v', v.toFixed(3)); raf = requestAnimationFrame(tick); }; tick();
  }

  /* preview: the experience without Hume, so the screen can be seen and felt before her voice is connected */
  const PREVIEW = ['Hi, I’m Mystica. I’m so glad you’re here. What’s the biggest thing you’re dreaming about building right now?',
    'I love that. Now picture it a year from now, going better than you dared hope. What does it look like?', 'What if there’s an even bigger version of this?'];
  let pv = 0; function previewReply(first) { if (!el) return; const say = PREVIEW[Math.min(pv++, PREVIEW.length - 1)]; set('speaking', 'Mystica'); cap('m', say);
    let t = 0; const fake = setInterval(() => { t++; if (!el) return clearInterval(fake); el.querySelector('.mc-orb').style.setProperty('--v', (0.35 + 0.35 * Math.abs(Math.sin(t * 0.9))).toFixed(3)); }, 90);
    cancelAnimationFrame(raf); setTimeout(() => { clearInterval(fake); if (!el) return; set('listening', 'Listening…'); animate(); }, first ? 4200 : 3600); }

  function done(plan) { if (plan !== 'founding') { finish(); set('done'); el.classList.add('over'); track('mystica_minutes_used'); } else { finish(); set('done'); el.classList.add('over');
      el.querySelector('.mc-dk').textContent = 'That’s this month’s minutes'; el.querySelector('.mc-done h2').innerHTML = 'More <em>soon.</em>'; el.querySelector('.mc-done p').textContent = 'Your minutes start fresh next month.'; el.querySelector('.mc-done a').hidden = true; } }
  function finish() {
    clearInterval(clock); stopVoice(); try { rec && rec.state !== 'inactive' && rec.stop(); } catch (e) {} rec = null;
    if (ws) { const w = ws; ws = null; try { w.close(); } catch (e) {} }
    stream && stream.getTracks().forEach(t => t.stop()); stream = null;
    if (call && opts.token) { const c = call, s = secs; call = null; opts.token().then(tok => tok && fetch(FN, { method: 'POST', keepalive: true, headers: { Authorization: 'Bearer ' + tok, apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'end', call_id: c, seconds: s }) })).catch(() => {}); }
    if (secs) track('mystica_call', { k: secs });
  }
  function close(now) {
    finish(); cancelAnimationFrame(raf); if (ctx) { ctx.close().catch(() => {}); ctx = null; } set('idle');
    const e = el; el = null; secs = 0; pv = 0; queue = []; if (!e) return;
    if (now) return e.remove(); e.classList.remove('up'); setTimeout(() => e.remove(), 500);
  }
  window.Mystica = { open, close };
})();
