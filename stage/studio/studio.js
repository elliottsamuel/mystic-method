/* Mystic Studios: Mystic’s studio (v0.6). Everything comes from studio.json, so it’s easy to update.
   Home and welcome wear Kūm’s sky and type; the editing surfaces (cards, player, note sheet) stay quiet and neutral. */
(function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- the sky: Kūm’s lone tree under the aurora, drifting slowly (studio.css); nothing to load here ---------- */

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
    /* in his order (rank: 1 first; anything unranked after), and never more than five in development at once */
    const rank = p => (typeof p.rank === 'number' ? p.rank : 1e6);
    const fl = (data.inFlight || []).map((p, i) => [p, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(x => x[0]).slice(0, data.maxInFlight || 5);
    /* quiet cards: the poster carries the card; a title, where it is and when it last changed, one short line */
    $('#flight-list').innerHTML = fl.map(p => `
      <li class="card rise" data-id="${esc(p.id)}">
        ${p.video ? `<button type="button" class="poster${p.poster ? '' : ' type'} playable" data-play="${esc(p.id)}" aria-label="Play ${esc(p.title)}, and leave notes as you watch">` : `<div class="poster${p.poster ? '' : ' type'}">`}${p.poster
          ? `<img src="${esc(p.poster)}" alt="${esc(p.alt)}" loading="lazy" decoding="async" width="540" height="960">`
          : '<span class="aa" aria-hidden="true">Aa<b>101</b></span>'}${p.video ? `<span class="play-glyph" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8.5 5.8v12.4a.8.8 0 0 0 1.2.7l9.6-6.2a.8.8 0 0 0 0-1.4L9.7 5.1a.8.8 0 0 0-1.2.7z"/></svg></span>${p.length ? `<span class="length">${esc(p.length)}</span>` : ''}</button>` : '</div>'}
        <div class="card-body">
          <h3>${p.video ? `<button type="button" class="title-play" data-play="${esc(p.id)}">${esc(p.title)}</button>` : esc(p.title)}</h3>
          <p class="meta"><span class="stage">${esc(p.stage)}</span>${p.updated ? ` · <time datetime="${esc(p.updated)}">Updated ${esc(when(p.updated))}</time>` : ''}</p>
          ${p.status ? `<p class="status">${esc(p.status)}</p>` : ''}
          ${p.video ? '' : `<button type="button" class="quiet" data-thought="${esc(p.title)}">Add a thought</button>`}
        </div>
      </li>`).join('') + `
      <li class="card ask rise"><button type="button" class="ask-card" data-request>
        <span class="ask-plus" aria-hidden="true">+</span><b>Request a video</b><span>Ask for one, or propose one to make&nbsp;together.</span></button></li>`;
    const review = fl.filter(p => p.stage === 'Review').length;
    $('#flight-count').textContent = review ? `${review} ready for notes` : `${fl.length} in the works`;

    $('#idea-list').innerHTML = (data.ideas || []).map(x => `
      <li class="idea rise">
        ${x.kicker ? `<p class="kicker">${esc(x.kicker)}</p>` : ''}
        <h3>${esc(x.title)}</h3>
        <p>${esc(x.line)}</p>
        <button type="button" class="quiet" data-thought="${esc(x.title)}">Add a thought</button>
      </li>`).join('');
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
      artwork: [{ src: '/kum/img/sky-2.jpg', sizes: '900x1600', type: 'image/jpeg' }] });
  }).catch(() => { $('#flight-list').innerHTML = '<li class="card"><div class="card-body"><p>This didn’t load. Try the page again in a moment.</p></div></li>'; });

  /* ---------- the screening room (v0.6): tap a poster or a title and the film fills the screen, in the page itself.
     The room is quiet: Back, the title and a hairline of progress, all stepping back while it plays. Tap the film and it pauses,
     with two choices right where the finger landed: Resume, or Leave a note (straight into speaking). ---------- */
  const vp = document.createElement('div');
  vp.className = 'vp'; vp.hidden = true;
  vp.setAttribute('role', 'dialog'); vp.setAttribute('aria-modal', 'true'); vp.setAttribute('aria-labelledby', 'vp-title');
  vp.innerHTML = `
    <div class="vp-glow" aria-hidden="true"></div>
    <div class="vp-bar">
      <button type="button" class="vp-back" aria-label="Back to the studio"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg>Back</button>
      <div class="vp-meta"><p class="vp-stage"></p><h2 id="vp-title"></h2></div>
    </div>
    <div class="vp-stagebox"><video class="vp-video" playsinline webkit-playsinline preload="metadata" disablepictureinpicture tabindex="-1"></video></div>
    <div class="vp-foot"><span class="vp-time"><b class="vp-at">0:00</b> / <span class="vp-len">0:00</span></span>
      <input class="vp-scrub" type="range" min="0" max="1000" value="0" step="1" aria-label="Where you are in the video"></div>
    <i class="vp-tap" aria-hidden="true"></i>
    <div class="vp-pop" role="group" aria-label="Paused" hidden><button type="button" data-vp="resume">Resume</button><button type="button" data-vp="note">Leave a note</button></div>
    <p class="vp-sent" role="status" aria-live="polite"></p>
    <p class="vp-hint" aria-hidden="true">Tap to pause · swipe down to close</p>`;
  document.body.appendChild(vp);
  const film = vp.querySelector('video'), vpBack = vp.querySelector('.vp-back');
  const vpAt = vp.querySelector('.vp-at'), vpLen = vp.querySelector('.vp-len'), scrub = vp.querySelector('.vp-scrub'), vpSent = vp.querySelector('.vp-sent');
  const pop = vp.querySelector('.vp-pop'), tapRing = vp.querySelector('.vp-tap');
  let vpFocus = null, vpPushed = false, musicWas = false, vpClosing = false, noting = false, sentT = null;
  film.setAttribute('webkit-playsinline', '');

  function openFilm(id) {
    const p = films[id]; if (!p || !vp.hidden) return;
    vpFocus = document.activeElement;
    musicWas = !!(music && music.playing);
    if (musicWas) music.pause();
    vp.querySelector('.vp-stage').textContent = ['Beta', p.stage, p.status].filter(Boolean).join(' · ');
    vp.querySelector('#vp-title').textContent = p.title;
    vp.style.setProperty('--vp-poster', p.poster ? `url("${p.poster}")` : 'none');
    film.poster = p.poster || '';
    film.src = p.video;
    film.dataset.id = id;
    vpAt.textContent = '0:00'; vpLen.textContent = p.length || '0:00'; scrub.value = 0; unpop(true); unsent();
    vp.hidden = false; vp.style.transform = ''; vp.style.opacity = '';
    document.documentElement.classList.add('vp-open');
    const go = film.play(); if (go && go.catch) go.catch(() => showPop(innerWidth / 2, innerHeight / 2));   // a tap is a gesture, so it plays with sound
    requestAnimationFrame(() => requestAnimationFrame(() => vp.classList.add('on')));
    try { vpBack.focus({ preventScroll: true }); } catch (_) {}
    try { history.pushState({ film: id }, ''); vpPushed = true; } catch (_) { vpPushed = false; }
    document.addEventListener('keydown', vpKey, true);
  }
  function closeFilm(fromHistory) {
    if (vp.hidden || vpClosing || noting) return;
    vpClosing = true;
    film.pause(); unpop(true);
    if (vp.style.transform) { vp.style.transform = 'translateY(60vh) scale(.92)'; vp.style.opacity = '0'; }   // a swipe carries it away
    vp.classList.remove('on');
    document.removeEventListener('keydown', vpKey, true);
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
  function vpKey(e) {
    if (noting) return;
    if (e.key === 'Escape') { e.preventDefault(); if (!pop.hidden) { unpop(); return; } closeFilm(); }
    else if ((e.key === ' ' || e.key === 'k') && !/^(BUTTON|INPUT)$/.test(e.target.tagName)) { e.preventDefault(); if (film.paused) play(); else { const r = film.getBoundingClientRect(); film.pause(); showPop(r.left + r.width / 2, r.top + r.height / 2); } }
  }
  vpBack.addEventListener('click', () => closeFilm());
  /* the note sheet sits on top of the film in history, so coming back to the film’s own entry isn’t a close */
  addEventListener('popstate', e => { if (!vp.hidden && !(e.state && e.state.film)) closeFilm(true); });

  /* tap the film: it pauses, and the two choices open from the spot the finger touched */
  function play() { unpop(); const r = film.play(); if (r && r.catch) r.catch(() => {}); }
  function showPop(x, y) {
    const R = vp.getBoundingClientRect();
    tapRing.style.left = x - R.left + 'px'; tapRing.style.top = y - R.top + 'px';
    tapRing.classList.remove('on'); void tapRing.offsetWidth; tapRing.classList.add('on');
    pop.hidden = false; pop.classList.remove('on');
    const w = pop.offsetWidth, h = pop.offsetHeight, below = y - R.top + 18 + h < R.height - 24;
    const left = Math.max(12, Math.min(R.width - w - 12, x - R.left - w / 2));
    pop.style.left = left + 'px'; pop.style.top = (below ? y - R.top + 18 : y - R.top - 18 - h) + 'px';
    pop.style.setProperty('--ax', Math.max(14, Math.min(w - 14, x - R.left - left)) + 'px');   // the little pointer stays on the tap
    pop.classList.toggle('up', !below);
    pop.querySelector('[data-vp="resume"]').textContent = film.currentTime > 0.3 ? 'Resume' : 'Play';
    requestAnimationFrame(() => pop.classList.add('on'));
    vp.classList.add('paused');
  }
  function unpop(now) { pop.classList.remove('on'); vp.classList.remove('paused'); tapRing.classList.remove('on'); if (now) pop.hidden = true; else setTimeout(() => { if (!pop.classList.contains('on')) pop.hidden = true; }, 220); }
  let tapAt = null;
  film.addEventListener('click', e => {
    if (swiped) { swiped = false; return; }
    if (film.paused) { if (!pop.hidden && pop.classList.contains('on')) return play(); film.pause(); return showPop(e.clientX, e.clientY); }
    film.pause(); showPop(e.clientX, e.clientY);
  });
  pop.addEventListener('click', e => {
    const b = e.target.closest('[data-vp]'); if (!b) return;
    if (b.dataset.vp === 'resume') return play();
    note();
  });
  film.addEventListener('play', () => unpop());

  /* swipe down to close: the room follows your finger, then lets go */
  let sy = null, sx = 0, dy = 0, swiped = false;
  vp.addEventListener('touchstart', e => {
    if (e.touches.length !== 1 || e.target.closest('.vp-foot,.vp-pop,.vp-bar')) { sy = null; return; }
    const t = e.touches[0]; sy = t.clientY; sx = t.clientX; dy = 0; vp.style.transition = 'none';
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
    swiped = dy > 12;
    if (dy > 110) closeFilm(); else { vp.style.transform = ''; vp.style.opacity = ''; }
    setTimeout(() => { swiped = false; }, 400);
  });

  /* where it is: a hairline you can drag */
  const clock = t => { t = Math.max(0, Math.floor(t || 0)); const h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, s = String(t % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`; };
  let dragging = false;
  const tick = () => { vpAt.textContent = clock(film.currentTime); if (film.duration) { vpLen.textContent = clock(film.duration); if (!dragging) scrub.value = Math.round(film.currentTime / film.duration * 1000); } scrub.style.setProperty('--p', scrub.value / 10 + '%'); };
  ['timeupdate', 'seeked', 'loadedmetadata'].forEach(ev => film.addEventListener(ev, tick));
  scrub.addEventListener('input', () => { dragging = true; if (film.duration) film.currentTime = scrub.value / 1000 * film.duration; tick(); });
  scrub.addEventListener('change', () => { dragging = false; });

  /* ---------- a note at the moment it’s about: straight into speaking, then Send ---------- */
  function note() {
    const p = films[film.dataset.id]; if (!p || !window.MysticFeedback || noting) return;
    const t = film.currentTime || 0, at = clock(t);
    film.pause(); noting = true; unpop(true); unsent();
    MysticFeedback.open({ skin: 'studio', project: 'Mystic Studios', version: VERSION, about: `${p.title} at ${at}`, talk: true,
      fields: { at, seconds: Math.floor(t) },
      onClose: sent => {
        noting = false;
        if (vp.hidden) return;
        try { if (Math.abs(film.currentTime - t) > 0.25) film.currentTime = t; } catch (_) {}
        film.pause(); tick();
        /* a quiet line says so for a moment, where the film is */
        if (sent) { vpSent.textContent = `Note sent at ${at}`; vp.classList.add('sent'); sentT = setTimeout(unsent, 3000); }
      } });
  }
  function unsent() { clearTimeout(sentT); vp.classList.remove('sent'); vpSent.textContent = ''; }

  /* the controls step back while the film plays, and come back on any tap, move or key */
  let idleT = null;
  const awake = () => { vp.classList.remove('idle'); clearTimeout(idleT); if (!film.paused && !noting) idleT = setTimeout(() => { if (!film.paused && !noting && !vp.hidden) vp.classList.add('idle'); }, 2600); };
  ['play', 'pause', 'seeked'].forEach(ev => film.addEventListener(ev, awake));
  ['pointerdown', 'pointermove', 'keydown', 'touchstart'].forEach(ev => vp.addEventListener(ev, awake, { passive: true }));

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-play]');
    if (b) { e.preventDefault(); openFilm(b.dataset.play); }
  });

  /* ---------- feedback: the one shared sheet (/stage/feedback), in the studio’s own quiet skin ---------- */
  const VERSION = 'v0.6';
  const thought = about => window.MysticFeedback && MysticFeedback.open({ skin: 'studio', project: 'Mystic Studios', version: VERSION, about: about || '' });
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-thought]');
    if (t) thought(t.dataset.thought);
    if (e.target.closest('[data-request]')) request();
  });
  /* the request slot: ask Mystic for a video, or propose one to make. One question, then the thought (voice first), then Send */
  const REQUEST = { question: 'What would you like to do?',
    line: 'If you want to work on something together, you’re welcome to create a project here for it. Otherwise, if it’s not showing up, I’ll get to it soon.',
    choices: [{ label: 'Ask Mystic for a video', line: 'A topic you’d love a video about', about: 'Video request', prompt: 'What would you love a video about?' },
      { label: 'Propose one to make', line: 'On your own, or together with him', about: 'Video proposal', prompt: 'What would you like to make?' }] };
  const request = () => window.MysticFeedback && MysticFeedback.open({ skin: 'studio', project: 'Mystic Studios', version: VERSION, ask: REQUEST });
  /* the stage drawer’s Share a thought opens this same sheet (one way in); onClose hands back to whatever opened it */
  window.StageFeedback = { open: o => window.MysticFeedback && MysticFeedback.open({ skin: 'studio', project: 'Mystic Studios', version: VERSION, about: (o && o.about) || '', onClose: o && o.onClose }) };
})();
