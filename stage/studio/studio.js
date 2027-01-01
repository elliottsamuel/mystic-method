/* Mystic Studios: Mystic’s studio. Everything comes from studio.json, so it’s easy to update. */
(function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const FORM = 'https://formspree.io/f/xzegdrar';
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- the river ---------- */
  const video = $('#river');
  /* muted, inline and autoplaying, set in code too, so iPhone lets it move */
  video.muted = true; video.defaultMuted = true;
  video.setAttribute('muted', ''); video.setAttribute('playsinline', ''); video.setAttribute('webkit-playsinline', ''); video.setAttribute('autoplay', '');
  const safari = /^((?!chrome|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent) || /iP(hone|ad|od)/.test(navigator.userAgent);
  const webmOK = !safari && video.canPlayType('video/webm; codecs="vp9"') === 'probably';
  let stall = null, waitingTap = false;
  function kick() {
    const p = video.play();
    if (p && p.catch) p.catch(() => {
      /* Low Power Mode and friends: try once more on the first touch */
      if (waitingTap) return; waitingTap = true;
      const again = () => { waitingTap = false; removeEventListener('touchstart', again, true); removeEventListener('click', again, true); if (!still.matches && !isDay()) { const q = video.play(); if (q && q.catch) q.catch(() => {}); } };
      addEventListener('touchstart', again, { capture: true, passive: true, once: true }); addEventListener('click', again, { capture: true, once: true });
    });
  }
  function toMp4() {
    const want = video.dataset.shape; if (!want || video.dataset.kind === 'mp4') return;
    video.dataset.kind = 'mp4'; video.src = `img/river-${want}.mp4`; kick();
  }
  const isDay = () => document.documentElement.dataset.mode === 'day';   // by day the night river rests (mode.js wakes it)
  function pickRiver(wake) {
    if (still.matches) { clearTimeout(stall); video.removeAttribute('src'); video.load(); return; }
    const tall = innerHeight >= innerWidth, want = tall ? 'tall' : 'wide';
    if (isDay() && wake !== true) { if (video.dataset.shape && video.dataset.shape !== want) { video.pause(); video.dataset.shape = ''; } return; }
    if (video.dataset.shape === want) return;
    video.dataset.shape = want;
    video.classList.remove('on');
    video.poster = `img/river-${want}.jpg`;
    video.dataset.kind = webmOK ? 'webm' : 'mp4';
    video.src = `img/river-${want}.${video.dataset.kind}`;
    video.playbackRate = 1;
    kick();
    clearTimeout(stall);
    if (video.dataset.kind === 'webm') stall = setTimeout(() => { if (!video.classList.contains('on')) toMp4(); }, 4000);   // no movement in 4 s: the mp4 instead
  }
  video.addEventListener('error', () => { if (!still.matches) toMp4(); });
  video.addEventListener('playing', () => { clearTimeout(stall); video.playbackRate = 0.8; video.classList.add('on'); });   // a little slower than life
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => pickRiver(), 250); });
  still.addEventListener && still.addEventListener('change', () => { video.dataset.shape = ''; pickRiver(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !still.matches && video.dataset.shape && !isDay()) kick(); });
  pickRiver();
  window.StudioRiver = { wake() { if (still.matches) return; if (video.dataset.shape) kick(); pickRiver(true); } };

  /* the veil deepens as you scroll down into the work */
  const top = $('.top');
  function onScroll() {
    const d = Math.min(1, scrollY / (innerHeight * 0.8));
    document.documentElement.style.setProperty('--deep', d.toFixed(3));
    top.classList.toggle('solid', scrollY > innerHeight * 0.5);
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- in flight and ideas ---------- */
  function steps(stages, stage) {
    const n = stages.indexOf(stage);
    return stages.map((s, i) => `<i class="${i < n ? 'done' : i === n ? 'now' : ''}"></i>`).join('');
  }
  function render(data) {
    const stages = data.stages || ['Idea', 'Making', 'Review', 'Out'];
    const fl = data.inFlight || [];
    $('#flight-list').innerHTML = fl.map(p => `
      <li class="card rise" data-id="${esc(p.id)}">
        ${p.video ? `<button type="button" class="poster${p.poster ? '' : ' type'} playable" data-play="${esc(p.id)}" aria-label="Play ${esc(p.title)}">` : `<div class="poster${p.poster ? '' : ' type'}">`}${p.poster
          ? `<img src="${esc(p.poster)}" alt="${esc(p.alt)}" loading="lazy" decoding="async" width="540" height="960">`
          : '<span class="aa" aria-hidden="true">Aa<b>101</b></span>'}${p.video ? `<span class="play-glyph" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8.5 5.8v12.4a.8.8 0 0 0 1.2.7l9.6-6.2a.8.8 0 0 0 0-1.4L9.7 5.1a.8.8 0 0 0-1.2.7z"/></svg></span>${p.length ? `<span class="length">${esc(p.length)}</span>` : ''}</button>` : '</div>'}
        <div class="card-body">
          <div class="stage" aria-label="Stage: ${esc(p.stage)}"><span class="steps" aria-hidden="true">${steps(stages, p.stage)}</span>${esc(p.stage)}</div>
          <h3>${p.video ? `<button type="button" class="title-play" data-play="${esc(p.id)}">${esc(p.title)}</button>` : esc(p.title)}</h3>
          <p>${esc(p.status)}</p>
          <button type="button" class="quiet" data-thought="${esc(p.title)}">Add a thought</button>
        </div>
      </li>`).join('');
    const review = fl.filter(p => p.stage === 'Review').length;
    $('#flight-count').textContent = review ? `${review} ready for notes` : `${fl.length} in the works`;

    $('#idea-list').innerHTML = (data.ideas || []).map(x => `
      <li class="idea rise">
        ${x.kicker ? `<p class="kicker">${esc(x.kicker)}</p>` : ''}
        <h3>${esc(x.title)}</h3>
        <p>${esc(x.line)}</p>
        <button type="button" class="quiet" data-thought="${esc(x.title)}">Add a thought</button>
      </li>`).join('') + `
      <li class="idea new rise">
        <h3>Got an idea?</h3>
        <p>Anything you’d love to make together.</p>
        <button type="button" class="quiet" data-thought="A new idea">Add it here</button>
      </li>`;
    reveal();
  }
  function reveal() {
    const els = document.querySelectorAll('.rise:not(.in)');
    if (!('IntersectionObserver' in window) || still.matches) { els.forEach(e => e.classList.add('in')); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach((e, i) => { e.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(e); });
  }
  document.querySelectorAll('.hero > *').forEach((e, i) => { e.classList.add('rise'); e.style.transitionDelay = 200 + i * 140 + 'ms'; });
  requestAnimationFrame(() => requestAnimationFrame(() => document.querySelectorAll('.hero .rise').forEach(e => e.classList.add('in'))));

  let music = null, films = {};
  fetch('studio.json', { cache: 'no-cache' }).then(r => r.json()).then(data => {
    (data.inFlight || []).forEach(p => { if (p.video) films[p.id] = p; });
    render(data);
    if (window.MysticPlayer) music = MysticPlayer.mount($('#player'), { tracks: data.tracks || [], skin: 'pill', label: 'Music', album: 'Mystic Studios',
      artwork: [{ src: '/stage/studio/img/river-tall.jpg', sizes: '720x1280', type: 'image/jpeg' }] });
  }).catch(() => { $('#flight-list').innerHTML = '<li class="card"><div class="card-body"><p>This didn’t load. Try the page again in a moment.</p></div></li>'; });

  /* ---------- the screening room: tap a poster or a title and the film plays ---------- */
  const phone = () => matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) < 700;
  const vp = document.createElement('div');
  vp.className = 'vp'; vp.hidden = true;
  vp.setAttribute('role', 'dialog'); vp.setAttribute('aria-modal', 'true'); vp.setAttribute('aria-labelledby', 'vp-title');
  vp.innerHTML = `
    <div class="vp-glow" aria-hidden="true"></div>
    <div class="vp-bar">
      <button type="button" class="vp-back" aria-label="Back to the studio"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg>Back</button>
      <div class="vp-meta"><p class="vp-stage"></p><h2 id="vp-title"></h2></div>
    </div>
    <div class="vp-stagebox"><video class="vp-video" playsinline controls preload="metadata" controlslist="nodownload noplaybackrate" disablepictureinpicture></video></div>
    <p class="vp-hint" aria-hidden="true">Swipe down to close</p>`;
  document.body.appendChild(vp);
  const film = vp.querySelector('video'), vpBack = vp.querySelector('.vp-back');
  let vpFocus = null, vpPushed = false, vpFull = false, musicWas = false, vpClosing = false;

  function fsEl() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  function goFull() {
    /* inside the tap: the whole room goes full screen, so Back stays with the film; iPhone falls back to its own player */
    const el = vp, req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (req) {
      try { const r = req.call(el, { navigationUI: 'hide' }); vpFull = true; if (r && r.catch) r.catch(() => { vpFull = false; }); } catch (_) { vpFull = false; }
    } else if (film.webkitEnterFullscreen) {
      const enter = () => { try { film.webkitEnterFullscreen(); vpFull = true; } catch (_) {} };
      if (film.readyState >= 1) enter(); else { enter(); film.addEventListener('loadedmetadata', enter, { once: true }); }
    }
  }
  function openFilm(id) {
    const p = films[id]; if (!p || !vp.hidden) return;
    vpFocus = document.activeElement;
    musicWas = !!(music && music.playing);
    if (musicWas) music.pause();
    vp.querySelector('.vp-stage').textContent = [p.stage, p.status].filter(Boolean).join(' · ');
    vp.querySelector('#vp-title').textContent = p.title;
    vp.style.setProperty('--vp-poster', p.poster ? `url("${p.poster}")` : 'none');
    film.poster = p.poster || '';
    film.src = p.video;
    film.dataset.id = id;
    vp.hidden = false; vp.style.transform = ''; vp.style.opacity = '';
    document.documentElement.classList.add('vp-open');
    const go = film.play(); if (go && go.catch) go.catch(() => {});   // a tap is a gesture, so it plays with sound
    if (phone()) goFull();
    requestAnimationFrame(() => requestAnimationFrame(() => vp.classList.add('on')));
    try { vpBack.focus({ preventScroll: true }); } catch (_) {}
    try { history.pushState({ film: id }, ''); vpPushed = true; } catch (_) { vpPushed = false; }
    document.addEventListener('keydown', vpKey);
  }
  function closeFilm(fromHistory) {
    if (vp.hidden || vpClosing) return;
    vpClosing = true;
    film.pause();
    if (fsEl()) { const x = document.exitFullscreen || document.webkitExitFullscreen; if (x) try { const r = x.call(document); if (r && r.catch) r.catch(() => {}); } catch (_) {} }
    vpFull = false;
    if (vp.style.transform) { vp.style.transform = 'translateY(60vh) scale(.92)'; vp.style.opacity = '0'; }   // a swipe carries it away
    vp.classList.remove('on');
    document.removeEventListener('keydown', vpKey);
    setTimeout(() => {
      vp.hidden = true; vpClosing = false;
      film.removeAttribute('src'); film.load();
      document.documentElement.classList.remove('vp-open');
      if (musicWas && music) { musicWas = false; const r = music.play(); if (r && r.catch) r.catch(() => {}); }
      if (vpFocus && vpFocus.focus) try { vpFocus.focus({ preventScroll: true }); } catch (_) {}
    }, still.matches ? 10 : 380);
    if (vpPushed && !fromHistory) { vpPushed = false; history.back(); }
    vpPushed = false;
  }
  function vpKey(e) { if (e.key === 'Escape' && !fsEl()) { e.preventDefault(); closeFilm(); } }
  vpBack.addEventListener('click', () => closeFilm());
  addEventListener('popstate', () => { if (!vp.hidden) closeFilm(true); });
  /* leaving full screen on a phone (system back, the iPhone Done) means you’re done watching */
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(ev => document.addEventListener(ev, () => { if (!fsEl() && vpFull && !vp.hidden) closeFilm(); }));
  film.addEventListener('webkitendfullscreen', () => { if (!vp.hidden) closeFilm(); });
  film.addEventListener('ended', () => { if (vpFull && phone()) closeFilm(); });

  /* swipe down to close: the room follows your finger, then lets go */
  let sy = null, sx = 0, dy = 0;
  vp.addEventListener('touchstart', e => {
    if (e.touches.length !== 1) { sy = null; return; }
    const t = e.touches[0], r = film.getBoundingClientRect();
    if (t.clientY > r.bottom - 64 && t.clientY < r.bottom) { sy = null; return; }   // leave the scrubber alone
    sy = t.clientY; sx = t.clientX; dy = 0; vp.style.transition = 'none';
  }, { passive: true });
  vp.addEventListener('touchmove', e => {
    if (sy == null) return;
    const t = e.touches[0]; dy = Math.max(0, t.clientY - sy);
    if (Math.abs(t.clientX - sx) > dy * 1.5 && dy < 20) { sy = null; vp.style.transform = ''; return; }
    vp.style.transform = `translateY(${dy}px) scale(${1 - Math.min(dy, 400) / 4000})`;
    vp.style.opacity = String(1 - Math.min(dy, 500) / 900);
  }, { passive: true });
  vp.addEventListener('touchend', () => {
    if (sy == null) return; sy = null; vp.style.transition = '';
    if (dy > 110) closeFilm(); else { vp.style.transform = ''; vp.style.opacity = ''; }
  });

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-play]');
    if (b) { e.preventDefault(); openFilm(b.dataset.play); }
  });

  /* ---------- feedback ---------- */
  const wrap = $('#sheet'), form = $('#fb-form'), thanks = $('#fb-thanks'), msg = $('#fb-msg'), name = $('#fb-name'),
    err = $('#fb-err'), send = $('#fb-send'), about = $('#fb-about'), aboutT = $('#fb-about-t'), talk = $('#fb-talk');
  let idea = '', lastFocus = null, pushed = false, closing = false;
  try { name.value = localStorage.getItem('confluence-name') || ''; } catch (_) {}
  if (window.VoiceCapture && VoiceCapture.can) talk.hidden = false;

  function setAbout(t) { idea = t || ''; about.hidden = !idea; aboutT.textContent = idea; }
  function open(t) {
    if (!wrap.hidden) { setAbout(t); return; }
    lastFocus = document.activeElement;
    setAbout(t);
    form.hidden = false; thanks.hidden = true; clearErr();
    wrap.hidden = false;
    document.documentElement.classList.add('sheet-open');
    requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.add('up')));
    /* no focus moved into a field (forms-on-phones rule 1): the person taps in when they’re ready */
    try { history.pushState({ sheet: 1 }, ''); pushed = true; } catch (_) { pushed = false; }
    document.addEventListener('keydown', onKey);
  }
  function close(fromHistory) {
    if (wrap.hidden || closing) return;
    closing = true;
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    wrap.classList.remove('up');
    document.removeEventListener('keydown', onKey);
    setTimeout(() => {
      wrap.hidden = true; closing = false;
      document.documentElement.classList.remove('sheet-open');
      if (!thanks.hidden) { msg.value = ''; setAbout(''); }   // a sent thought is cleared; an unsent one waits for next time
      if (lastFocus && lastFocus.focus) try { lastFocus.focus({ preventScroll: true }); } catch (_) {}
    }, 420);
    if (pushed && !fromHistory) { pushed = false; history.back(); }
    pushed = false;
  }
  addEventListener('popstate', () => { if (!wrap.hidden) close(true); });
  function onKey(e) { if (e.key === 'Escape' && !(window.VoiceCapture && VoiceCapture.isOpen())) { e.preventDefault(); close(); } }

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-thought]');
    if (t) { open(t.dataset.thought); return; }
    if (e.target.closest('[data-close]') && !wrap.hidden) close();
  });
  /* the stage drawer’s Share a thought opens this same sheet (one way in) */
  window.StageFeedback = { open: () => open('') };
  $('#fb-about-x').addEventListener('click', () => setAbout(''));
  /* buttons inside the form keep the keyboard up while typing (rule 2) */
  wrap.addEventListener('mousedown', e => { const b = e.target.closest('button'); if (b && (document.activeElement === msg || document.activeElement === name)) e.preventDefault(); });

  talk.addEventListener('click', () => {
    VoiceCapture.open({ title: idea ? 'About ' + idea : 'Your thought', prompt: 'What’s on your mind?', initial: msg.value, field: msg,
      placeholder: 'Start talking. Your words show up here.',
      onDone: text => { msg.value = text; clearErr(); msg.parentNode.classList.remove('vc-landed'); void msg.offsetWidth; msg.parentNode.classList.add('vc-landed'); } });
  });

  /* the sheet fits what it holds, and eases between sizes (rule 4) */
  function ease(swap) {
    const sh = wrap.querySelector('.sheet'), a = sh.offsetHeight; swap(); const z = sh.offsetHeight;
    if (still.matches || !sh.animate || Math.abs(a - z) < 4) return;
    sh.style.overflow = 'hidden';
    sh.animate([{ height: a + 'px' }, { height: z + 'px' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => { sh.style.overflow = ''; };
  }
  function clearErr() { err.textContent = ''; err.classList.remove('on'); msg.parentNode.classList.remove('nudge'); }
  msg.addEventListener('input', clearErr);
  function nudge(text) {
    const f = msg.parentNode; f.classList.remove('nudge'); void f.offsetWidth; f.classList.add('nudge');
    err.textContent = text; err.classList.add('on');
  }
  form.addEventListener('submit', e => {
    e.preventDefault();
    const message = msg.value.trim();
    if (!message) return nudge('Write or say a few words first.');
    const who = name.value.trim();
    try { localStorage.setItem('confluence-name', who); } catch (_) {}
    send.disabled = true; send.textContent = 'Sending…';
    fetch(FORM, { method: 'POST', headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ _subject: 'Mystic Studios feedback', message, name: who, idea, page: location.href }) })
      .then(r => { if (!r.ok) throw new Error(r.status); })
      .then(() => {
        if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
        ease(() => { form.hidden = true; thanks.hidden = false; });
      })
      .catch(() => nudge('That didn’t go through. Your words are still here: try again?'))
      .finally(() => { send.disabled = false; send.textContent = 'Send'; });
  });

  /* the keyboard: lift the sheet above it, one mover (rule 8, simplified) */
  if (window.visualViewport) {
    const vv = visualViewport;
    const lift = () => { const kb = Math.max(0, innerHeight - vv.height - vv.offsetTop); wrap.style.setProperty('--kb', kb > 60 ? kb + 'px' : '0px'); };
    vv.addEventListener('resize', lift); vv.addEventListener('scroll', lift);
  }
})();
