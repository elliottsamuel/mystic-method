/* Speaking into a field, full frame: the one way the app captures voice.
   VoiceCapture.open({ title, prompt, fallback, ask, starters, initial, placeholder, onDone(text), onBack() })
   v1.93.12: a short prompt (what to talk about, in the serif, at the top): prompt if known, else ask() → Promise<string> with a
   soft shimmer for up to 1.2s, then fallback; starters: 2–3 chips, a tap starts the words with it
   It opens over everything, starts listening inside the tap, shows the words as they come (what was already
   in the field stays, a little softer), and hands the text back on Done. Back leaves the field as it was.
   It listens the way Mystica does (MysticaCore.mic.listen: the browser’s own dictation), which works on iPhone Safari.
   It never moves focus into a field (forms-on-phones rule 1): on an iPhone a focused field brings up the keyboard,
   and the keyboard’s own dictation competes for the mic, so the page shows “listening” while no words arrive.
   v9: every dictation is a brand-new recogniser started inside the tap (nothing waits first). “Listening…” only once sound is actually
   arriving. If no sound arrives within 1.5 s (an iPhone that won’t give dictation the mic a second time), and the page can take audio
   (onAudioNote(blob, seconds, type)), it records a voice note instead, with a level meter from the real mic, so a note always goes through. */
(function () {
  const SR = () => window.SpeechRecognition || window.webkitSpeechRecognition;
  const MIC = '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const track = (e, p) => { if (window.mmTrack) try { window.mmTrack(e, p); } catch (_) {} };
  const join = (a, b) => (a && b ? a.replace(/\s+$/, '') + ' ' + b : a || b || '');
  const seg = (a, b) => { if (!a || !b) return a + (b || '');   // one recognition segment after another: a space between, and
    if (!/[.!?]\s*$/.test(a)) b = b.replace(/^(\s*)([A-Z])([a-z’]*)/, (m, sp, B, r) => sp + (/^(I|I’m|I’ll|I’ve|I’d)$/.test(B + r) ? B : B.toLowerCase()) + r);   // the phone’s capital for a new segment, mid-sentence, goes
    return !/\s$/.test(a) && !/^[\s,.;:!?’]/.test(b) ? a + ' ' + b : a + b; };

  /* ---------- v1.93.12: a passive tidy of dictated words, wherever they land ----------
     clean(text): instantly, no network: split joined segments (“contentWithin” → “content within”), collapse spaces, “i” → “I”,
     a capital to begin and a full stop to end; a short list of single words (“FrustratedAngry annoyed”) becomes
     “Frustrated, angry, annoyed.” (no sentence invented).
     polish(field, raw, words, ctx): then, quietly, light punctuation and obvious mis-hearings only (the same tidy Mystica’s builder
     uses: their exact words and voice), at least 3 words, at most ~800 characters, 4s at most; it replaces the words in the field
     only if nothing was typed since, with a soft shimmer, and offers “Undo tidy” for 6s to put back exactly what was said. */
  const SMALL = /^(i|i’m|i’ll|i’ve|i’d|im|me|my|myself|am|is|are|was|were|be|been|the|a|an|to|of|in|on|at|for|with|and|or|but|so|it|its|it’s|this|that|feel|feels|feeling|have|has|do|does|when|what|who|how|we|our|you|your|they|their|he|she|his|her|not|no|more|less|very|really|just|like|about|from|by|as|into|than|then|there|here|will|can|would|could|should|want|need|get|got)$/i;
  function clean(text) {
    let t = String(text || '').replace(/[ \t]+/g, ' ').replace(/ *\n+ */g, '\n').trim(); if (!t) return '';
    t = t.replace(/([a-z’]{2})([A-Z])([a-z’]+)/g, (m, a, B, rest) => a + ' ' + (/^(I|I’m|I’ll|I’ve|I’d)$/.test(B + rest) ? B : B.toLowerCase()) + rest);   // a join between two segments (not “iPhone” or “McDonald”): the sentence keeps going
    t = t.replace(/\bi\b(?=[ ’']|$)/g, 'I').replace(/\bim\b/gi, 'I’m').replace(/'/g, '’');
    const w = t.split(/\s+/);
    if (w.length >= 2 && w.length <= 6 && !/[,.;:!?\n]/.test(t) && !w.some(x => SMALL.test(x))) t = w.map((x, i) => (i ? (x === 'I' ? x : x.toLowerCase()) : x)).join(', ');   // a list of feelings
    t = t.charAt(0).toUpperCase() + t.slice(1);
    if (!/[.!?…”)]$/.test(t)) t += '.';
    return t;
  }
  const TIDY = 'https://gnxytgyakfpplgbwnbij.supabase.co/functions/v1/mystic-build';   // the builder’s tidy (mystica-core’s “tidy” once that is deployed)
  const words = t => String(t || '').split(/\s+/).filter(Boolean).length;
  function ask(text, ctx) {
    const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null, cut = setTimeout(() => ctl && ctl.abort(), 4000);
    return Promise.race([
      fetch(TIDY, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl ? ctl.signal : undefined,
        body: JSON.stringify({ mode: 'tidy', text: text.slice(0, 800), ctx: { goal: String(ctx && ctx.goal || '').slice(0, 200), question: String(ctx && ctx.question || '').slice(0, 300) } }) })
        .then(r => r.ok ? r.json() : null).then(j => (j && j.text ? String(j.text) : '')),
      new Promise(r => setTimeout(() => r(''), 4000))
    ]).catch(() => '').finally(() => clearTimeout(cut));
  }
  const near = (a, b) => { const x = words(a), y = words(b); return y >= x * .75 && y <= x * 1.3 + 1; };   // the same words, give or take a filler
  let css = false;
  function style() { if (css) return; css = true; const st = document.createElement('style'); st.textContent =
    '.vt-tidy{animation:vtTidy .3s ease}@keyframes vtTidy{0%{background-image:linear-gradient(90deg,transparent,rgba(255,255,255,.16),transparent);background-size:200% 100%;background-position:100% 0}100%{background-image:linear-gradient(90deg,transparent,rgba(255,255,255,.16),transparent);background-size:200% 100%;background-position:-100% 0}}' +
    '.vt-undo{position:fixed;z-index:2147483000;min-height:36px;padding:0 14px;border-radius:99px;border:1.5px solid #ff4fa3;background:rgba(14,18,34,.94);color:#ff7cbc;font:500 14px/1 system-ui,-apple-system,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.35);animation:vtIn .2s ease both}' +
    '@keyframes vtIn{from{opacity:0;transform:translateY(4px)}}@media (prefers-reduced-motion:reduce){.vt-tidy,.vt-undo{animation:none}}';
    document.head.appendChild(st); }
  let undoEl = null;
  function undo(field, raw, after) {
    if (undoEl) undoEl.remove(); style();
    const b = undoEl = document.createElement('button'); b.type = 'button'; b.className = 'vt-undo'; b.textContent = 'Undo tidy';   // draft copy for Mystic
    const r = field.getBoundingClientRect(), bw = 110; b.style.top = Math.min(innerHeight - 52, r.bottom - 18) + 'px'; b.style.left = Math.max(8, Math.min(innerWidth - bw - 8, r.right - bw)) + 'px';
    const gone = () => { if (undoEl === b) undoEl = null; b.remove(); clearTimeout(tm); };
    const tm = setTimeout(gone, 6000);
    b.addEventListener('click', () => { if (field.value === after) { field.value = raw; field.dispatchEvent(new Event('input', { bubbles: true })); } gone(); });
    field.addEventListener('input', function f() { field.removeEventListener('input', f); setTimeout(() => { if (field.value !== raw) gone(); }); });
    document.body.appendChild(b);
  }
  /* field: the textarea/input the words went into; raw: exactly what was said (its whole value before any tidy);
     said: the dictated part as it stands in the field now (already clean()ed) */
  function polish(field, raw, said, ctx) {
    if (!field || !said) return Promise.resolve();
    const v0 = field.value; if (v0.indexOf(said) < 0) return Promise.resolve();
    const go = words(said) >= 3 && said.length <= 800;
    return (go ? ask(said, ctx) : Promise.resolve('')).then(t => {
      let after = v0;
      t = t ? clean(t) : '';
      if (t && t !== said && near(said, t) && field.value === v0) { after = v0.replace(said, t); field.value = after; field.dispatchEvent(new Event('input', { bubbles: true }));
        style(); field.classList.remove('vt-tidy'); void field.offsetWidth; field.classList.add('vt-tidy'); setTimeout(() => field.classList.remove('vt-tidy'), 320); }
      /* no “Undo tidy” button (Mystic: visual clutter); the tidy itself stays */
    });
  }
  window.MMVoice = { clean, polish };

  /* every recognition that hasn’t ended yet: a new one aborts them all first (v9: and never waits, so it starts inside the tap) */
  const alive = new Set();
  /* the same listener as Mystica’s; a copy only for pages without mystica-core */
  function listen(o) {
    if (window.MysticaCore && window.MysticaCore.mic) return window.MysticaCore.mic.listen(o);
    const R = SR(); let rec = new R(), open = true; const me = rec; alive.add(me);
    rec.lang = o.lang || 'en-US'; rec.interimResults = true; rec.continuous = true;
    rec.onresult = e => o.onResult && o.onResult(e);
    rec.onaudiostart = () => o.onAudio && o.onAudio();   // the mic is delivering sound (not yet any speech)
    rec.onend = () => { alive.delete(me); rec = null; if (open) { open = false; o.onEnd && o.onEnd(); } };
    rec.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { open = false; o.onDenied && o.onDenied(); }
      else if (o.onTrouble && (e.error === 'no-speech' || e.error === 'audio-capture' || e.error === 'network')) o.onTrouble(e.error); };
    try { rec.start(); } catch (e) { alive.delete(me); throw e; }
    return { stop() { open = false; if (rec) { try { rec.stop(); } catch (_) {} rec = null; } },
      abort() { open = false; try { me.abort(); } catch (_) {} rec = null; }, get on() { return open; } };
  }

  let el = null, o = {}, said = '', live = '', h = null, want = false, began = 0, sess = 0, firstSess = 0, finishing = null, kept = 0;
  /* when voice isn’t coming through (v5): heard = the mic gave sound this time; gotWords = anything was transcribed; trouble = said so
     already; troubles = how often it has failed on this page, so the second time it says plainly that typing works just as well */
  let heard = false, gotWords = false, trouble = '', troubles = 0, watch = null, stuckLine = '', nosound = null;
  /* v9: a voice note, when dictation can’t have the mic */
  let mode = 'speech', mr = null, chunks = [], stream = null, actx = null, meterRaf = 0, recT0 = 0, recMs = 0, recType = '';
  const canAudio = () => !!(o.onAudioNote && window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  function toRecording() {
    if (!el || mode === 'rec') return;
    const x = h; h = null; sess++; want = false; clearTimeout(nosound); clearTimeout(watch); if (x) { try { x.abort ? x.abort() : x.stop(); } catch (_) {} }
    alive.forEach(r => { try { r.abort(); } catch (_) {} }); alive.clear();
    mode = 'rec'; el.classList.add('vc-rec'); trouble = ''; el.classList.remove('vc-stuck');
    const ph = el.querySelector('.vc-ph'); if (ph) ph.textContent = 'Recording your voice instead. It goes with your note as audio.';
    track('voice_capture_record', {}); recStart();
  }
  function recStart() {
    const me = el; state('wait');
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(st => {
      if (el !== me || mode !== 'rec') { st.getTracks().forEach(t => t.stop()); return; }
      stream = st; recType = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg'].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
      try { mr = new MediaRecorder(st, recType ? { mimeType: recType } : undefined); } catch (e) { mr = new MediaRecorder(st); }
      chunks = []; recMs = 0; mr.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
      mr.start(1000); recT0 = Date.now(); meter(st); state('on');
    }, () => { if (el === me) { mode = 'speech'; el.classList.remove('vc-rec'); stuck('blocked'); } });
  }
  function recToggle() {   // the circle pauses and resumes the recording
    if (!mr) return;
    if (mr.state === 'recording') { try { mr.pause(); } catch (_) {} recMs += Date.now() - recT0; state('off'); }
    else if (mr.state === 'paused') { try { mr.resume(); } catch (_) {} recT0 = Date.now(); if (actx && actx.state === 'suspended') actx.resume().catch(() => {}); state('on'); }
  }
  /* the level meter: the real mic, through an analyser (the circle’s core grows with your voice) */
  function meter(st) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      actx = actx || new AC(); if (actx.state === 'suspended') actx.resume().catch(() => {});
      const src = actx.createMediaStreamSource(st), an = actx.createAnalyser(); an.fftSize = 512; src.connect(an);
      const buf = new Uint8Array(an.fftSize);
      const tick = () => { if (!el || !stream) return; an.getByteTimeDomainData(buf); let m = 0; for (let i = 0; i < buf.length; i++) m = Math.max(m, Math.abs(buf[i] - 128));
        const lv = Math.min(1, m / 60); el.style.setProperty('--vc-lv', (mr && mr.state === 'recording' ? lv : 0).toFixed(3)); if (lv > .08) heard = true; meterRaf = requestAnimationFrame(tick); };
      tick();
    } catch (_) {}
  }
  function recEnd(keep) {   // stop recording; keep: hand the voice note back
    const f = o.onAudioNote, r = mr, st = stream; mr = null; stream = null; cancelAnimationFrame(meterRaf);
    if (!r) { if (st) st.getTracks().forEach(t => t.stop()); return Promise.resolve(null); }
    if (r.state === 'recording') recMs += Date.now() - recT0;
    return new Promise(ok => {
      r.onstop = () => { if (st) st.getTracks().forEach(t => t.stop()); const secs = Math.round(recMs / 1000), type = r.mimeType || recType || 'audio/mp4';
        const blob = chunks.length ? new Blob(chunks, { type }) : null; chunks = [];
        ok(keep && blob && secs >= 1 && f ? { blob, secs, type, f } : null); };
      try { r.stop(); } catch (_) { r.onstop(); }
    });
  }
  const ended = new Set();

  function paint() {
    if (!el) return;
    /* what was already in the field stays a little softer; everything said this time is bright */
    const box = el.querySelector('.vc-words'), was = said.slice(0, kept), now = join(said.slice(kept).trim(), live).trim();
    box.innerHTML = was || now ? `${was ? `<span class="vc-was">${esc(was)}</span>` : ''}${was && now ? ' ' : ''}${now ? `<span class="vc-new">${esc(now)}</span>` : ''}`
      : `<span class="vc-ph">${esc(o.placeholder || 'Start talking. Your words show up here.')}</span>`;
    box.scrollTop = box.scrollHeight;
    el.classList.toggle('vc-has', !!(was || now));   // starters step back once there are words
  }
  function state(s, note) {
    if (!el) return; el.dataset.s = s;
    const hint = el.querySelector('.vc-hint'), orb = el.querySelector('.vc-orb');
    hint.textContent = note != null ? note : trouble ? stuckLine : s === 'wait' ? 'Starting the mic…'
      : mode === 'rec' ? (s === 'on' ? 'Recording a voice note… tap Done when you’re finished.' : 'Paused. Tap the circle to keep recording.')
      : s === 'on' ? 'Listening… tap the circle to pause.' : 'Paused. Tap the circle to keep talking.';
    orb.setAttribute('aria-label', s === 'on' ? 'Pause' : 'Keep talking');
  }
  const commit = () => { if (live) { said = join(said, live); live = ''; } };
  /* does the new transcript carry on from the old one (the same words, revised or grown), or has the list started over? */
  const wordsOf = t => String(t || '').toLowerCase().replace(/[^\p{L}\p{N}\s’']/gu, '').split(/\s+/).filter(Boolean);
  function carries(old, now) {
    const a = wordsOf(old), b = wordsOf(now); if (!b.length) return false;
    if (b.length >= a.length * 0.7) return true;   // grown, or revised a little
    const k = Math.min(3, a.length); return a.slice(0, k).join(' ') === b.slice(0, k).join(' ') && b.length >= a.length * 0.5;
  }

  function start() {
    if (!el || h) return;
    if (!SR() && mode !== 'rec') { if (canAudio()) return toRecording(); return state('off', 'Speaking isn’t available in this browser. Tap Back and use your keyboard’s mic instead.'); }
    if (mode === 'rec') return recToggle();
    want = true;
    alive.forEach(r => { try { r.abort(); } catch (_) {} }); alive.clear();   // anything older lets go; the new one starts in this tap
    begin();
  }
  function begin() {
    if (!el || h) return;
    began = Date.now();
    /* each session answers once: the listener can report an end twice (after an error, then again as it closes).
       Words that arrive after a pause was tapped still count: the phone often sends the last ones as it stops. */
    const me = ++sess, mine = () => me === sess && !ended.has(me);
    const end = () => { ended.add(me); h = null; commit(); paint(); if (finishing) finishing(); };
    try {
      h = listen({ lang: navigator.language || 'en-US',
        onResult: e => { if (!mine()) return; let t = ''; for (let i = 0; i < e.results.length; i++) t = seg(t, e.results[i][0].transcript); t = t.trim();
          /* nothing heard is ever lost (v7): the iPhone sometimes starts its list over mid-session, or sends an empty last result as it
             stops. If the new words don’t carry on from what was showing, what was showing is kept first */
          if (live && !carries(live, t)) said = join(said, live);
          live = t; if (live) { gotWords = true; clearTimeout(watch); unstuck(); } paint(); },
        onAudio: () => { if (!mine()) return; heard = true; clearTimeout(nosound); if (el && el.dataset.s === 'wait') state('on'); },
        onTrouble: code => { if (mine() && !gotWords) stuck(code === 'no-speech' && heard ? 'quiet' : code === 'no-speech' ? 'silent' : 'ended'); },
        /* the iPhone ends a listening session at a pause; pick it straight back up, unless it ended at once (then wait for a tap) */
        onEnd: () => { if (!mine()) return; const quick = Date.now() - began <= 1500; end(); if (!el) return;
          /* ended at once with no sound at all: dictation didn’t get the mic. Record a voice note instead, when the page takes one */
          if (want && quick && !heard && !gotWords && canAudio()) return toRecording();
          if (want && !quick) { start(); if (h) return; }
          want = false; if (el.dataset.s === 'on') state('off');
          if (quick && !gotWords) stuck('ended'); },
        onDenied: () => { if (!mine()) return; want = false; end(); stuck('blocked'); } });
      if (mine()) { state(heard ? 'on' : 'wait'); track('voice_capture_listen', { title: o.title || '' });
        clearTimeout(nosound); if (!heard && !gotWords && canAudio()) nosound = setTimeout(() => { if (el && h && !heard && !gotWords && mode === 'speech') toRecording(); }, 1500);
        clearTimeout(watch); if (!gotWords) watch = setTimeout(() => { if (el && !gotWords && h) stuck(heard ? 'quiet' : 'silent'); }, 7000); }
    } catch (e) { h = null; want = false; state('off'); stuck('ended'); }
  }
  /* voice isn’t coming through: say so gently, once, and put typing one tap away (Type instead, when the page offers it) */
  function stuck(why) {
    if (!el || gotWords || (trouble && why !== 'blocked')) return;
    if (!trouble) troubles++;
    trouble = why; clearTimeout(watch);
    const line = why === 'blocked' ? 'The mic is blocked for this page, so voice can’t come through.'
      : why === 'quiet' ? 'The mic is on, but no words are coming through.'
      : 'Voice isn’t coming through right now.';
    const then = !o.onType ? (why === 'blocked' ? ' You can allow it in your browser’s settings.' : ' Tap the circle to try again.')
      : troubles > 1 ? ' Typing works just as well.' : ' You can type instead.';
    el.classList.add('vc-stuck'); stuckLine = line + then;
    if (why === 'blocked' || why === 'ended') { want = false; state('off'); } else state(el.dataset.s || 'off');
    track('voice_capture_stuck', { why, times: troubles });
  }
  function unstuck() { if (!el || !trouble) return; trouble = ''; el.classList.remove('vc-stuck'); state(el.dataset.s || 'off'); }
  /* pause: the session closes in its own time and its last words still land */
  function stop() { want = false; const x = h; if (x) { try { x.stop(); } catch (_) {} } if (el) state('off'); }
  /* let go completely: nothing more from the session in hand */
  function drop() { want = false; const x = h; h = null; sess++; if (x) { try { x.abort ? x.abort() : x.stop(); } catch (_) {} } }

  function open(opts) {
    if (el) close(true);
    o = opts || {}; said = (o.initial || '').trim(); kept = said.length; live = ''; firstSess = sess + 1; finishing = null;
    heard = false; gotWords = false; trouble = ''; want = false; h = null; mode = 'speech'; clearTimeout(watch); clearTimeout(nosound);
    el = document.createElement('div'); el.className = 'vc'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', o.title || 'Speak');
    el.innerHTML = `<div class="vc-top"><button class="vc-back" type="button" data-vc="back">Back</button></div>
      <div class="vc-mid"><div class="vc-ask">${o.title ? `<small class="vc-title">${esc(o.title)}</small>` : ''}${o.prompt || o.fallback || o.ask ? `<h2 class="vc-q${o.prompt ? '' : ' vc-wait'}" aria-live="polite">${o.prompt ? esc(o.prompt) : '<i class="vc-shim" aria-hidden="true"></i>'}</h2>` : ''}
        ${(o.starters || []).length ? `<div class="vc-st">${o.starters.slice(0, 3).map(t => `<button type="button" class="vc-chip" data-vc="st" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>` : ''}</div>
        <div class="vc-words" aria-live="polite"></div></div>
      <div class="vc-foot"><button class="vc-orb" type="button" data-vc="mic"><i class="vc-ring r2"></i><i class="vc-ring"></i><span class="vc-core">${MIC}</span></button>
        <p class="vc-hint"></p><button class="btn primary vc-done" type="button" data-vc="done">Done</button>${o.onType ? '<button class="vc-type" type="button" data-vc="type">Type instead</button>' : ''}</div>`;
    document.body.appendChild(el);
    if (!o.prompt && (o.ask || o.fallback)) {   // her short prompt, or the simple line if she’s slow (1.2s) or can’t
      const me = el, q = el.querySelector('.vc-q'), show = t => { if (el !== me || !q.classList.contains('vc-wait')) return; q.classList.remove('vc-wait'); q.textContent = t; };
      const tm = setTimeout(() => show(o.fallback || ''), o.ask ? 1200 : 0);
      if (o.ask) Promise.resolve(o.ask()).then(t => { if (t) { clearTimeout(tm); show(t); } }, () => {});
    }
    el.addEventListener('click', onClick);
    el.addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });
    document.addEventListener('keydown', onKey);
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();   // no keyboard while it listens
    document.documentElement.classList.add('vc-open');
    paint(); state('off', '');
    requestAnimationFrame(() => requestAnimationFrame(() => el && el.classList.add('up')));
    track('voice_capture_open', { title: o.title || '' });
    start();   // inside the tap that opened it: that tap is the permission
    /* a mic the browser has already blocked: say so now rather than wait */
    try { if (navigator.permissions && navigator.permissions.query) navigator.permissions.query({ name: 'microphone' }).then(p => { if (p && p.state === 'denied') stuck('blocked'); }, () => {}); } catch (_) {}
  }
  function close(now) {
    if (!el) return; drop(); commit(); clearTimeout(watch); clearTimeout(nosound);
    if (mr || stream) recEnd(false);
    const x = el; el = null;
    document.removeEventListener('keydown', onKey);
    document.documentElement.classList.remove('vc-open');
    if (now) { x.remove(); return; }
    x.classList.remove('up'); x.classList.add('out');
    setTimeout(() => x.remove(), 420);
  }
  function onKey(e) { if (e.key === 'Escape') { e.preventDefault(); back(); } }
  function back() {   // going back never throws words away: anything said this time still lands in the field
    if (mode === 'rec') { const f = o.onBack; return recEnd(true).then(n => { close(); if (n) n.f(n.blob, n.secs, n.type); f && f(); }); }
    commit(); const fresh = said.slice(kept).trim(), f = o.onBack, d = o.onDone, init = (o.initial || '').trim();
    close(); track('voice_capture_back', { kept: fresh.length });
    if (fresh && d) d(init ? join(init, clean(fresh)) : clean(fresh));
    f && f();
  }
  /* Done waits a moment for the last words the phone is still sending, then hands everything back */
  function done() {
    if (!el || finishing) return;
    if (mode === 'rec') { finishing = () => {}; return recEnd(true).then(n => { finishing = null; close(); track('voice_capture_done', { audio: n ? n.secs : 0 }); if (n) n.f(n.blob, n.secs, n.type); }); }
    /* Done with nothing heard at all: say so, rather than quietly handing back nothing (a second Done goes back) */
    if (!gotWords && !live && !trouble && !said.slice(kept).trim()) { stop(); stuck(heard ? 'quiet' : 'silent'); return; } const f = o.onDone, oo = o, init = (o.initial || '').trim(), fin = () => { if (!finishing) return; finishing = null; clearTimeout(t); commit(); const raw = said.trim(); close(); track('voice_capture_done', { chars: raw.length });
      const head = init && raw.indexOf(init) === 0 ? init : '', fresh = raw.slice(head.length).trim(), neat = clean(fresh), text = head && neat ? join(head, neat) : head || neat;   // only the new words are tidied
      f && f(text);
      if (neat) setTimeout(() => { const fld = oo.field || [...document.querySelectorAll('textarea, input[type=text], input:not([type])')].find(x => x.value.indexOf(neat) >= 0); if (fld) polish(fld, head ? join(head, fresh) : fresh, neat, oo.context || { goal: oo.goal, question: oo.question }); }, 60); };
    let t; finishing = fin;
    if (!h) return fin();
    stop(); t = setTimeout(fin, 700);
  }
  function onClick(e) {
    const b = e.target.closest('[data-vc]'); if (!b) return; const a = b.dataset.vc;
    if (a === 'back') return back();
    if (a === 'done') return done();
    if (a === 'type') { const f = o.onType; close(); track('voice_capture_type', { stuck: trouble || '' }); if (f) f(); return; }   // still inside the tap, so the keyboard may open
    if (a === 'st') { const t = b.dataset.t.replace(/…$/, '').trim(); commit(); said = said.trim() ? join(said, t) : t; paint(); return; }   // their words begin with it; listening carries on
    if (a === 'mic' && mode === 'rec') return recToggle();
    if (a === 'mic') { if (el.dataset.s === 'on' || el.dataset.s === 'wait') return stop(); if (trouble && trouble !== 'blocked') unstuck(); if (h) { want = true; began = 0; return state('on'); } return start(); }   // tapped again while the last session is still closing: carry straight on
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && el && h) stop(); if (document.hidden && el && mr && mr.state === 'recording') recToggle(); });

  window.VoiceCapture = { open, close, get can() { return !!SR(); }, isOpen: () => !!el };
})();
