/* Mystic Studios: Mystic’s studio. Everything comes from studio.json, so it’s easy to update. */
(function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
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
  function when(iso) {   // “today, 8:16 pm”, “yesterday, 9:02 am”, “Dec 30, 4:10 pm”, in the viewer’s own time
    const d = new Date(iso); if (isNaN(d)) return '';
    const t = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).toLowerCase().replace(/\s+/g, '\u00a0');
    const day = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const diff = Math.round((day(new Date()) - day(d)) / 864e5);
    const date = diff === 0 ? 'today' : diff === 1 ? 'yesterday' : d.toLocaleDateString([], { month: 'short', day: 'numeric' });
    return date + ', ' + t;
  }
  function render(data) {
    const stages = data.stages || ['Idea', 'Making', 'Review', 'Out'];
    const fl = data.inFlight || [];
    $('#flight-list').innerHTML = fl.map(p => `
      <li class="card rise" data-id="${esc(p.id)}">
        ${p.video ? `<button type="button" class="poster${p.poster ? '' : ' type'} playable" data-play="${esc(p.id)}" aria-label="Play ${esc(p.title)}, and leave notes as you watch">` : `<div class="poster${p.poster ? '' : ' type'}">`}${p.poster
          ? `<img src="${esc(p.poster)}" alt="${esc(p.alt)}" loading="lazy" decoding="async" width="540" height="960">`
          : '<span class="aa" aria-hidden="true">Aa<b>101</b></span>'}${p.video ? `<span class="play-glyph" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8.5 5.8v12.4a.8.8 0 0 0 1.2.7l9.6-6.2a.8.8 0 0 0 0-1.4L9.7 5.1a.8.8 0 0 0-1.2.7z"/></svg></span><span class="play-note" aria-hidden="true"><b>Play</b>Leave notes as you watch</span>${p.length ? `<span class="length">${esc(p.length)}</span>` : ''}</button>` : '</div>'}
        <div class="card-body">
          <div class="stage" aria-label="Stage: ${esc(p.stage)}"><span class="steps" aria-hidden="true">${steps(stages, p.stage)}</span>${esc(p.stage)}</div>
          <h3>${p.video ? `<button type="button" class="title-play" data-play="${esc(p.id)}">${esc(p.title)}</button>` : esc(p.title)}</h3>
          <p>${esc(p.status)}</p>
          ${p.updated ? `<p class="updated"><time datetime="${esc(p.updated)}">Updated ${esc(when(p.updated))}</time></p>` : ''}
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
    <div class="vp-stagebox"><video class="vp-video" playsinline webkit-playsinline controls preload="metadata" controlslist="nodownload noplaybackrate nofullscreen" disablepictureinpicture></video></div>
    <div class="vp-foot">
      <button type="button" class="vp-note"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5.5h14v10H10l-4.5 3.5v-3.5H5z"/><path d="M12 8.5v4M10 10.5h4"/></svg><span class="vp-note-add">Add a note at <b class="vp-at">0:00</b></span><span class="vp-note-sent" aria-hidden="true"></span></button>
      <p class="vp-sent" role="status" aria-live="polite"></p>
    </div>
    <p class="vp-hint" aria-hidden="true">Swipe down to close</p>`;
  document.body.appendChild(vp);
  const film = vp.querySelector('video'), vpBack = vp.querySelector('.vp-back');
  const vpNote = vp.querySelector('.vp-note'), vpAt = vp.querySelector('.vp-at'), vpSent = vp.querySelector('.vp-sent');
  let vpFocus = null, vpPushed = false, vpFull = false, musicWas = false, vpClosing = false, noting = false, sentT = null;
  film.setAttribute('webkit-playsinline', '');

  function fsEl() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  function goFull() {
    /* inside the tap: the whole room goes full screen, so Back and the note button stay with the film.
       iPhone can’t do that, and its own player hides our buttons, so there the room itself fills the screen (it already does) */
    const el = vp, req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (req) {
      try { const r = req.call(el, { navigationUI: 'hide' }); vpFull = true; if (r && r.catch) r.catch(() => { vpFull = false; }); } catch (_) { vpFull = false; }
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
    vpAt.textContent = '0:00'; unsent();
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
    if (vp.hidden || vpClosing || noting) return;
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
  /* the note sheet sits on top of the film in history, so coming back to the film’s own entry isn’t a close */
  addEventListener('popstate', e => { if (!vp.hidden && !(e.state && e.state.film)) closeFilm(true); });
  /* leaving full screen on a phone (system back, the iPhone Done) means you’re done watching */
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(ev => document.addEventListener(ev, () => { if (!fsEl() && vpFull && !vp.hidden && !noting) closeFilm(); }));
  /* iPhone: if they choose its own full-screen player, coming out of it lands back in the room, not the studio */
  film.addEventListener('ended', () => { if (vpFull && phone()) closeFilm(); });

  /* swipe down to close: the room follows your finger, then lets go */
  let sy = null, sx = 0, dy = 0;
  vp.addEventListener('touchstart', e => {
    if (e.touches.length !== 1 || e.target.closest('.vp-foot')) { sy = null; return; }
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

  /* ---------- notes at the moment they’re about: “Add a note at 0:42” ---------- */
  const clock = t => { t = Math.max(0, Math.floor(t || 0)); const h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, s = String(t % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`; };
  const tick = () => { vpAt.textContent = clock(film.currentTime); };
  ['timeupdate', 'seeked', 'loadedmetadata'].forEach(ev => film.addEventListener(ev, tick));
  vpNote.addEventListener('click', () => {
    const p = films[film.dataset.id]; if (!p || !window.MysticFeedback || noting) return;
    const t = film.currentTime || 0, at = clock(t);
    film.pause(); noting = true;
    unsent();
    /* the sheet can’t show over a full-screen room, so the room steps back into the page (it still fills it) */
    if (fsEl()) { const x = document.exitFullscreen || document.webkitExitFullscreen; vpFull = false; if (x) try { const r = x.call(document); if (r && r.catch) r.catch(() => {}); } catch (_) {} }
    MysticFeedback.open({ skin: 'mystica', project: 'Mystic Studios', version: VERSION, about: `${p.title} at ${at}`,
      fields: { at, seconds: Math.floor(t) },
      onClose: sent => {
        noting = false;
        if (vp.hidden) return;
        try { if (Math.abs(film.currentTime - t) > 0.25) film.currentTime = t; } catch (_) {}
        film.pause(); tick();
        /* the button itself says so for a moment, then goes back to taking notes */
        if (sent) { vpSent.textContent = vpNote.querySelector('.vp-note-sent').textContent = `Note sent at ${at}`; vpNote.classList.add('sent'); sentT = setTimeout(unsent, 3500); }
      } });
  });
  function unsent() { clearTimeout(sentT); vpNote.classList.remove('sent'); vpSent.textContent = ''; }
  film.addEventListener('play', () => { if (vpNote.classList.contains('sent')) sentT = setTimeout(unsent, 1200); });

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-play]');
    if (b) { e.preventDefault(); openFilm(b.dataset.play); }
  });

  /* ---------- feedback: the one shared sheet (/stage/feedback), in Mystica’s skin ---------- */
  const VERSION = 'v0.3';
  const thought = about => window.MysticFeedback && MysticFeedback.open({ skin: 'mystica', project: 'Mystic Studios', version: VERSION, about: about || '' });
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-thought]');
    if (t) thought(t.dataset.thought);
  });
  /* the stage drawer’s Share a thought opens this same sheet (one way in); onClose hands back to whatever opened it */
  window.StageFeedback = { open: o => window.MysticFeedback && MysticFeedback.open({ skin: 'mystica', project: 'Mystic Studios', version: VERSION, about: (o && o.about) || '', onClose: o && o.onClose }) };
})();
