/* “What’s on your mind?”: one feedback sheet for every site, with skins (v0.1).
   <script src="/stage/feedback/feedback.js"></script>, then:
     MysticFeedback.open({ skin: 'mystica' | 'meadow' | 'retro', project: 'Mystic Studios', version: 'v0.1',
       about: 'A video title' (optional tag), fields: { at: '0:42', seconds: 42 } (optional, sent with the about tag),
       onSent: payload => {}, onClose: sent => {} })
   - One component: a text field, Talk (voice.js, loaded when needed), an optional name, Back and Send, then a thank-you.
   - Skins are CSS variable sets and class modifiers (.mfb--mystica, .mfb--meadow, .mfb--retro) in feedback.css; only the
     little thank-you art differs in here.
     mystica: Mystica’s own feedback sheet (blush paper, ink borders, pink Send). It reads the same in day and night.
     meadow: the Meadow’s sheet (the plum sheet, the “Feedback” kicker, the serif question with its italic last word).
     retro: the stage drawer’s 8-bit sheet.
   - Sends to Formspree: { _subject: '<project> feedback', message, name, page, version, about, from }, plus any fields (a video note’s
     time, say). Fields belong to the about tag: if they tap it away (“Not about this”), the fields stay behind too.
     from: opts.from, or the page’s <html data-mfb-from> (the stage gate sets 'friend-link' for friends who came in through a friend link).
   - forms-on-phones: no focus moved on open (rule 1), buttons keep the keyboard up (2), errors nudge without grabbing focus (3),
     the sheet eases between sizes (4), the page holds still (7), the sheet lifts above the keyboard (8), autofill keeps its shape (9).
   - Back, Esc, the shade and the browser’s own back all close it; whatever opened it (the stage drawer) stays exactly as it was. */
(function () {
  'use strict';
  if (window.MysticFeedback) return;
  const FORM = 'https://formspree.io/f/xzegdrar';
  const me = document.currentScript, BASE = me ? me.src.replace(/[^/]*(\?.*)?$/, '') : '/stage/feedback/';
  const SKINS = ['mystica', 'meadow', 'retro'];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>';
  const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const px = (rows, pal, s = 2) => {
    let r = ''; rows.forEach((row, y) => [...row].forEach((ch, x) => { if (pal[ch]) r += `<rect x="${x * s}" y="${y * s}" width="${s}" height="${s}" fill="${pal[ch]}"/>`; }));
    return `<svg viewBox="0 0 ${rows[0].length * s} ${rows.length * s}" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
  };
  const XS = px(['x......x', '.x....x.', '..x..x..', '...xx...', '...xx...', '..x..x..', '.x....x.', 'x......x'], { x: 'currentColor' });
  const COIN = px(['...oooo...', '..oyyyyo..', '.oyywyyyo.', 'oyywyyyyyo', 'oyywyssyyo', 'oyywyssyyo', 'oyywyssyyo', 'oyywyssyyo', 'oyyyyssyyo', 'oyyyyyyyyo', '.oyyyyyyo.', '..oyyyyo..', '...oooo...', '..........'],
    { o: '#7a4a10', y: '#F4EC4B', w: '#FEF1F8', s: '#c9a52a' });
  /* Mystica’s yellow burst (her loader), with its three pink dots */
  const STAR = 'M75 8L86.7 21.2L102.6 17.5L107.4 29L131.5 27.2L120.7 42.7L135.9 49.7L123.5 59.2L136.7 71.7L115.2 74.8L113.5 86L97.7 85.8L91.6 102.9L75 89.8L60 98.4L52.3 85.8L35.6 86.7L34.8 74.8L11.4 72.2L26.5 59.2L14.7 49.8L29.3 42.7L20.7 28.3L42.6 29L46.2 15.9L63.3 21.2Z';
  const BURST = `<svg viewBox="0 0 150 112" aria-hidden="true"><path d="${STAR}" fill="#0b0820" transform="translate(4 4)"/><path d="${STAR}" fill="#F4EC4B" stroke="#0b0820" stroke-width="3.5" stroke-linejoin="round"/><g fill="#ED248E" stroke="#0b0820" stroke-width="2.6"><circle cx="52" cy="55" r="7"/><circle cx="75" cy="55" r="7"/><circle cx="98" cy="55" r="7"/></g></svg>`;
  const ART = { mystica: BURST, retro: COIN, meadow: '' };

  let el = null, o = {}, about = '', lastFocus = null, pushed = false, closing = 0, sent = false, voiceTried = false;

  function head() {
    if (!document.querySelector('link[data-mfb],link[href*="feedback/feedback.css"],link[href^="feedback.css"]')) {
      const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = BASE + 'feedback.css?v=1'; l.dataset.mfb = ''; document.head.appendChild(l);
    }
  }
  function fonts(skin) {
    const want = skin === 'retro' ? ['Press+Start+2P', 'family=Press+Start+2P&family=VT323'] : ['Fraunces', 'family=Fraunces:ital,opsz,wght,SOFT@0,9..144,300..600,0..100;1,9..144,300..600,0..100&family=Jost:wght@400;500'];
    if ([...document.querySelectorAll('link[href*="fonts.googleapis"]')].some(l => l.href.includes(want[0]))) return;
    const f = document.createElement('link'); f.rel = 'stylesheet'; f.href = 'https://fonts.googleapis.com/css2?' + want[1] + '&display=swap'; document.head.appendChild(f);
  }
  function voice(done) {
    if (window.VoiceCapture || voiceTried) return done();
    voiceTried = true;
    if (!document.querySelector('link[href*="voice.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/voice.css'; document.head.appendChild(l); }
    const s = document.createElement('script'); s.src = '/voice.js'; s.onload = done; s.onerror = () => {}; document.head.appendChild(s);
  }

  function build() {
    el = document.createElement('div'); el.className = 'mfb'; el.hidden = true;
    el.innerHTML = `<div class="mfb-shade" data-mfb="close"></div>
      <section class="mfb-box" role="dialog" aria-modal="true" aria-labelledby="mfb-t">
        <div class="mfb-top"><button type="button" class="mfb-back mfb-back-top" data-mfb="close">Back</button><button type="button" class="mfb-x" data-mfb="close" aria-label="Close"></button></div>
        <div class="mfb-in">
          <form class="mfb-form" novalidate>
            <small class="mfb-k">Feedback</small>
            <h2 id="mfb-t">What’s on your <em>mind?</em></h2>
            <p class="mfb-sub">Anything at all. It comes straight to&nbsp;me.</p>
            <p class="mfb-about" hidden><span>About <b></b></span><button type="button" class="mfb-about-x" aria-label="Not about this">${X}</button></p>
            <div class="mfb-head"><label for="mfb-msg">Your thought</label><button type="button" class="mfb-talk" hidden>${MIC}Talk</button></div>
            <div class="mfb-field mfb-f-msg"><textarea id="mfb-msg" name="message" rows="5" placeholder="Type here…" autocomplete="off" autocapitalize="sentences" maxlength="5000"></textarea></div>
            <p class="mfb-err" aria-live="polite"></p>
            <label for="mfb-name" class="mfb-lname">Your name <span>(optional)</span></label>
            <div class="mfb-field"><input id="mfb-name" name="name" type="text" autocomplete="name" autocapitalize="words" enterkeyhint="send" maxlength="80"></div>
            <div class="mfb-foot"><button type="button" class="mfb-btn mfb-back mfb-back-foot" data-mfb="close">Back</button><button type="submit" class="mfb-btn mfb-send">Send</button></div>
          </form>
          <div class="mfb-thanks" hidden><div class="mfb-art" aria-hidden="true"></div><small class="mfb-k">Feedback</small><h2 tabindex="-1">Thank <em>you.</em></h2><p class="mfb-sub">I’ll read every&nbsp;word.</p>
            <div class="mfb-foot"><button type="button" class="mfb-btn mfb-send" data-mfb="close">Done</button></div></div>
        </div>
      </section>`;
    document.body.appendChild(el);
    const q = s => el.querySelector(s);
    const msg = q('#mfb-msg'), name = q('#mfb-name');
    try { name.value = localStorage.getItem('confluence-name') || ''; } catch (e) {}
    el.addEventListener('click', e => { if (e.target.closest('[data-mfb="close"]')) close(); });
    /* buttons keep the keyboard up while typing (rule 2) */
    el.addEventListener('mousedown', e => { const b = e.target.closest('button'); if (b && (document.activeElement === msg || document.activeElement === name)) e.preventDefault(); });
    msg.addEventListener('input', clearErr);
    q('.mfb-about-x').addEventListener('click', () => ease(() => setAbout('')));
    q('.mfb-talk').addEventListener('click', () => {
      if (!window.VoiceCapture) return;
      VoiceCapture.open({ title: about ? 'About ' + about : 'Your thought', prompt: 'What’s on your mind?', initial: msg.value, field: msg,
        placeholder: 'Start talking. Your words show up here.',
        onDone: t => { msg.value = t; clearErr(); const f = msg.parentNode; f.classList.remove('vc-landed'); void f.offsetWidth; f.classList.add('vc-landed'); } });
    });
    q('form').addEventListener('submit', submit);
    if (window.visualViewport) {   // lift the sheet above the keyboard, one mover (rule 8, simplified)
      const vv = visualViewport, lift = () => { const kb = Math.max(0, innerHeight - vv.height - vv.offsetTop); el.style.setProperty('--kb', kb > 60 ? kb + 'px' : '0px'); };
      vv.addEventListener('resize', lift); vv.addEventListener('scroll', lift);
    }
    addEventListener('popstate', () => { if (isOpen() && !closing) close(true); });
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape' || el.hidden || closing || (window.VoiceCapture && VoiceCapture.isOpen && VoiceCapture.isOpen())) return;
      e.preventDefault(); e.stopPropagation(); close();
    }, true);
  }
  const $ = s => el.querySelector(s);
  function setAbout(t) { about = t || ''; $('.mfb-about').hidden = !about; $('.mfb-about b').textContent = about; }
  function clearErr() { const e = $('.mfb-err'); e.textContent = ''; e.classList.remove('on'); $('.mfb-f-msg').classList.remove('nudge'); }
  function nudge(t) { const f = $('.mfb-f-msg'); f.classList.remove('nudge'); void f.offsetWidth; f.classList.add('nudge'); const e = $('.mfb-err'); e.textContent = t; e.classList.add('on'); }
  /* the sheet fits what it holds, and eases between sizes (rule 4) */
  function ease(swap) {
    const b = $('.mfb-box'), a = b.offsetHeight; swap(); const z = b.offsetHeight;
    if (still.matches || !b.animate || Math.abs(a - z) < 4) return;
    b.style.overflow = 'hidden';
    b.animate([{ height: a + 'px' }, { height: z + 'px' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => { b.style.overflow = ''; };
  }
  function skin(s) {
    const k = SKINS.includes(s) ? s : 'mystica';
    SKINS.forEach(n => el.classList.toggle('mfb--' + n, n === k));
    $('.mfb-x').innerHTML = k === 'retro' ? XS : X;
    $('.mfb-art').innerHTML = ART[k];
    fonts(k);
    return k;
  }

  function open(opts) {
    opts = opts || {};
    head(); if (!el) build();
    if (isOpen() && !closing) {   // already open: just take the new tag
      if ('about' in opts) { o.fields = opts.fields; ease(() => setAbout(opts.about)); }
      return;
    }
    if (closing) { clearTimeout(closing); closing = 0; el.hidden = true; }
    o = opts; sent = false;
    el.dataset.skin = skin(opts.skin);
    voice(() => { if (window.VoiceCapture && VoiceCapture.can) $('.mfb-talk').hidden = false; });
    lastFocus = document.activeElement;
    setAbout(opts.about);
    $('.mfb-form').hidden = false; $('.mfb-thanks').hidden = true; clearErr();
    el.hidden = false; el.classList.remove('up');
    document.documentElement.classList.add('mfb-open');
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('up')));   // no focus moved into a field (rule 1)
    try { history.pushState({ mfb: 1 }, ''); pushed = true; } catch (e) { pushed = false; }
  }
  function close(fromHistory) {
    if (!el || el.hidden || closing) return;
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    el.classList.remove('up');
    const wasSent = sent;
    closing = setTimeout(() => {
      closing = 0; el.hidden = true;
      document.documentElement.classList.remove('mfb-open');
      if (wasSent) { $('#mfb-msg').value = ''; setAbout(''); }   // a sent thought is cleared; an unsent one waits for next time
      if (lastFocus && lastFocus.focus && document.contains(lastFocus)) try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
      if (typeof o.onClose === 'function') try { o.onClose(wasSent); } catch (e) { console.error(e); }
    }, still.matches ? 20 : 420);
    if (pushed && !fromHistory) { pushed = false; history.back(); }
    pushed = false;
  }
  function submit(e) {
    e.preventDefault();
    const msg = $('#mfb-msg'), send = $('.mfb-form .mfb-send');
    const message = msg.value.trim(); if (!message) return nudge('Write or say a few words first.');
    const name = $('#mfb-name').value.trim(); try { localStorage.setItem('confluence-name', name); } catch (err) {}
    const project = o.project || document.title.replace(/^\[STAGING\]\s*/, '') || 'Mystic';
    const extra = about && o.fields && typeof o.fields === 'object' ? o.fields : {};
    const from = o.from || document.documentElement.dataset.mfbFrom || '';   // e.g. 'friend-link': it came through Mystic’s friend link
    const payload = Object.assign({}, extra, { _subject: project + ' feedback' + (from === 'friend-link' ? ' (friend link)' : ''), message, name, page: location.href, version: o.version || '', about, from });
    send.disabled = true; send.textContent = 'Sending…';
    fetch(FORM, { method: 'POST', headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      .then(r => { if (!r.ok) throw new Error(r.status); })
      .then(() => {
        sent = true;
        if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
        ease(() => { $('.mfb-form').hidden = true; $('.mfb-thanks').hidden = false; });
        if (typeof o.onSent === 'function') try { o.onSent(payload); } catch (err) { console.error(err); }
      })
      .catch(() => nudge('That didn’t go through. Your words are still here: try again?'))
      .finally(() => { send.disabled = false; send.textContent = 'Send'; });
  }
  /* open while it’s on screen, including the moment it eases away */
  function isOpen() { return !!(el && !el.hidden); }

  window.MysticFeedback = { open, close: () => close(), isOpen, skins: SKINS.slice() };
})();
