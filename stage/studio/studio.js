/* Mystic Studios: Mystic’s studio. Everything comes from studio.json, so it’s easy to update. */
(function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const FORM = 'https://formspree.io/f/xzegdrar';
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- the river ---------- */
  const video = $('#river');
  function pickRiver() {
    if (still.matches) { video.removeAttribute('src'); video.load(); return; }
    const tall = innerHeight >= innerWidth, want = tall ? 'tall' : 'wide';
    if (video.dataset.shape === want) return;
    video.dataset.shape = want;
    video.classList.remove('on');
    video.poster = `img/river-${want}.jpg`;
    const webm = video.canPlayType('video/webm; codecs="vp9"');
    video.src = `img/river-${want}.${webm ? 'webm' : 'mp4'}`;
    video.playbackRate = 1;
    const p = video.play(); if (p && p.catch) p.catch(() => {});
  }
  video.addEventListener('playing', () => { video.playbackRate = 0.8; video.classList.add('on'); });   // a little slower than life
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(pickRiver, 250); });
  still.addEventListener && still.addEventListener('change', () => { video.dataset.shape = ''; pickRiver(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !still.matches) { const p = video.play(); if (p && p.catch) p.catch(() => {}); } });
  pickRiver();

  /* the veil deepens as you scroll down into the work */
  const top = $('.top'), fab = $('#fb-open');
  function onScroll() {
    const d = Math.min(1, scrollY / (innerHeight * 0.8));
    document.documentElement.style.setProperty('--deep', d.toFixed(3));
    top.classList.toggle('solid', scrollY > innerHeight * 0.5);
    const nearEnd = scrollY + innerHeight > document.documentElement.scrollHeight - 160;
    fab.classList.toggle('tuck', scrollY > innerHeight * 0.6 && !nearEnd);   // on a phone it tucks into a small glow while you read, and opens again at the end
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
        <div class="poster${p.poster ? '' : ' type'}">${p.poster
          ? `<img src="${esc(p.poster)}" alt="${esc(p.alt)}" loading="lazy" decoding="async" width="540" height="960">`
          : '<span class="aa" aria-hidden="true">Aa<b>101</b></span>'}</div>
        <div class="card-body">
          <div class="stage" aria-label="Stage: ${esc(p.stage)}"><span class="steps" aria-hidden="true">${steps(stages, p.stage)}</span>${esc(p.stage)}</div>
          <h3>${esc(p.title)}</h3>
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

  fetch('studio.json', { cache: 'no-cache' }).then(r => r.json()).then(data => {
    render(data);
    if (window.MysticPlayer) MysticPlayer.mount($('#player'), { tracks: data.tracks || [], skin: 'pill', label: 'Music', album: 'Mystic Studios',
      artwork: [{ src: '/stage/studio/img/river-tall.jpg', sizes: '720x1280', type: 'image/jpeg' }] });
  }).catch(() => { $('#flight-list').innerHTML = '<li class="card"><div class="card-body"><p>This didn’t load. Try the page again in a moment.</p></div></li>'; });

  /* ---------- feedback ---------- */
  const wrap = $('#sheet'), form = $('#fb-form'), thanks = $('#fb-thanks'), msg = $('#fb-msg'), name = $('#fb-name'),
    err = $('#fb-err'), send = $('#fb-send'), about = $('#fb-about'), aboutT = $('#fb-about-t'), talk = $('#fb-talk'), opener = $('#fb-open');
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
    if (e.target.closest('#fb-open')) { open(''); return; }
    if (e.target.closest('[data-close]') && !wrap.hidden) close();
  });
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
