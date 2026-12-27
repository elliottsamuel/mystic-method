/* Speaking into a field, full frame: the one way the app captures voice.
   VoiceCapture.open({ title, initial, placeholder, onDone(text), onBack() })
   It opens over everything, starts listening inside the tap, shows the words as they come (what was already
   in the field stays, a little softer), and hands the text back on Done. Back leaves the field as it was.
   It listens the way Mystica does (MysticaCore.mic.listen: the browser’s own dictation), which works on iPhone Safari.
   It never moves focus into a field (forms-on-phones rule 1): on an iPhone a focused field brings up the keyboard,
   and the keyboard’s own dictation competes for the mic, so the page shows “listening” while no words arrive. */
(function () {
  const SR = () => window.SpeechRecognition || window.webkitSpeechRecognition;
  const MIC = '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const track = (e, p) => { if (window.mmTrack) try { window.mmTrack(e, p); } catch (_) {} };
  const join = (a, b) => (a && b ? a.replace(/\s+$/, '') + ' ' + b : a || b || '');

  /* the same listener as Mystica’s; a copy only for pages without mystica-core */
  function listen(o) {
    if (window.MysticaCore && window.MysticaCore.mic) return window.MysticaCore.mic.listen(o);
    const R = SR(); let rec = new R(), open = true;
    rec.lang = o.lang || 'en-US'; rec.interimResults = true; rec.continuous = true;
    rec.onresult = e => o.onResult && o.onResult(e);
    rec.onend = () => { rec = null; if (open) { open = false; o.onEnd && o.onEnd(); } };
    rec.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { open = false; o.onDenied && o.onDenied(); } };
    rec.start();
    return { stop() { open = false; if (rec) { try { rec.stop(); } catch (_) {} rec = null; } }, get on() { return open; } };
  }

  let el = null, o = {}, said = '', live = '', h = null, want = false, began = 0, sess = 0, firstSess = 0, finishing = null, kept = 0;
  const ended = new Set();

  function paint() {
    if (!el) return;
    /* what was already in the field stays a little softer; everything said this time is bright */
    const box = el.querySelector('.vc-words'), was = said.slice(0, kept), now = join(said.slice(kept).trim(), live).trim();
    box.innerHTML = was || now ? `${was ? `<span class="vc-was">${esc(was)}</span>` : ''}${was && now ? ' ' : ''}${now ? `<span class="vc-new">${esc(now)}</span>` : ''}`
      : `<span class="vc-ph">${esc(o.placeholder || 'Start talking. Your words show up here.')}</span>`;
    box.scrollTop = box.scrollHeight;
  }
  function state(s, note) {
    if (!el) return; el.dataset.s = s;
    const hint = el.querySelector('.vc-hint'), orb = el.querySelector('.vc-orb');
    hint.textContent = note != null ? note : s === 'on' ? 'Listening… tap the circle to pause.' : 'Paused. Tap the circle to keep talking.';
    orb.setAttribute('aria-label', s === 'on' ? 'Pause' : 'Keep talking');
  }
  const commit = () => { if (live) { said = join(said, live); live = ''; } };

  function start() {
    if (!el || h) return;
    if (!SR()) return state('off', 'Speaking isn’t available in this browser. Tap Back and use your keyboard’s mic instead.');
    want = true; began = Date.now();
    /* each session answers once: the listener can report an end twice (after an error, then again as it closes).
       Words that arrive after a pause was tapped still count: the phone often sends the last ones as it stops. */
    const me = ++sess, mine = () => me === sess && !ended.has(me);
    const end = () => { ended.add(me); h = null; commit(); paint(); if (finishing) finishing(); };
    try {
      h = listen({ lang: navigator.language || 'en-US',
        onResult: e => { if (!mine()) return; let t = ''; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; live = t.trim(); paint(); },
        /* the iPhone ends a listening session at a pause; pick it straight back up, unless it ended at once (then wait for a tap) */
        onEnd: () => { if (!mine()) return; end(); if (!el) return;
          if (want && Date.now() - began > 1500) { start(); if (h) return; }
          want = false; if (el.dataset.s === 'on') state('off'); },
        onDenied: () => { if (!mine()) return; want = false; end();
          state('off', me === firstSess ? 'The mic is blocked. You can allow it in your browser’s settings.' : 'Paused. Tap the circle to keep talking.'); } });
      if (mine()) { state('on'); track('voice_capture_listen', { title: o.title || '' }); }
    } catch (e) { h = null; want = false; state('off'); }
  }
  /* pause: the session closes in its own time and its last words still land */
  function stop() { want = false; const x = h; if (x) { try { x.stop(); } catch (_) {} } if (el) state('off'); }
  /* let go completely: nothing more from the session in hand */
  function drop() { want = false; const x = h; h = null; sess++; if (x) { try { x.stop(); } catch (_) {} } }

  function open(opts) {
    if (el) close(true);
    o = opts || {}; said = (o.initial || '').trim(); kept = said.length; live = ''; firstSess = sess + 1; finishing = null;
    el = document.createElement('div'); el.className = 'vc'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', o.title || 'Speak');
    el.innerHTML = `<div class="vc-top"><button class="vc-back" type="button" data-vc="back">Back</button></div>
      <div class="vc-mid">${o.title ? `<small class="vc-title">${esc(o.title)}</small>` : ''}<div class="vc-words" aria-live="polite"></div></div>
      <div class="vc-foot"><button class="vc-orb" type="button" data-vc="mic"><i class="vc-ring r2"></i><i class="vc-ring"></i><span class="vc-core">${MIC}</span></button>
        <p class="vc-hint"></p><button class="btn primary vc-done" type="button" data-vc="done">Done</button></div>`;
    document.body.appendChild(el);
    el.addEventListener('click', onClick);
    el.addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });
    document.addEventListener('keydown', onKey);
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();   // no keyboard while it listens
    document.documentElement.classList.add('vc-open');
    paint(); state('off', '');
    requestAnimationFrame(() => requestAnimationFrame(() => el && el.classList.add('up')));
    track('voice_capture_open', { title: o.title || '' });
    start();   // inside the tap that opened it: that tap is the permission
  }
  function close(now) {
    if (!el) return; drop(); commit(); const x = el; el = null;
    document.removeEventListener('keydown', onKey);
    document.documentElement.classList.remove('vc-open');
    if (now) { x.remove(); return; }
    x.classList.remove('up'); x.classList.add('out');
    setTimeout(() => x.remove(), 420);
  }
  function onKey(e) { if (e.key === 'Escape') { e.preventDefault(); back(); } }
  function back() { const f = o.onBack; close(); track('voice_capture_back', {}); f && f(); }
  /* Done waits a moment for the last words the phone is still sending, then hands everything back */
  function done() {
    if (!el || finishing) return; const f = o.onDone, fin = () => { if (!finishing) return; finishing = null; clearTimeout(t); commit(); const text = said.trim(); close(); track('voice_capture_done', { chars: text.length }); f && f(text); };
    let t; finishing = fin;
    if (!h) return fin();
    stop(); t = setTimeout(fin, 700);
  }
  function onClick(e) {
    const b = e.target.closest('[data-vc]'); if (!b) return; const a = b.dataset.vc;
    if (a === 'back') return back();
    if (a === 'done') return done();
    if (a === 'mic') { if (el.dataset.s === 'on') return stop(); if (h) { want = true; began = 0; return state('on'); } return start(); }   // tapped again while the last session is still closing: carry straight on
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && el && h) stop(); });

  window.VoiceCapture = { open, close, get can() { return !!SR(); }, isOpen: () => !!el };
})();
