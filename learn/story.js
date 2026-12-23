/* The Kumara intro: a storybook told in pictures and words, full screen.
   Everything on screen is a function of one clock (t, in seconds), so playing, pausing, jumping to a chapter and scrubbing
   all just move t. Words: Mystic’s, with the rest drafted in his voice at his request; chapters with no beats yet show as “coming soon”. */

const IMG = 'img/story/';
const MUSIC = 'audio/evena-sorel.mp3';   // learn.js passes its own copy (STORY_MUSIC), unlocked in the tap

/* a beat: one picture for a while, maybe with words. from/to: the slow camera move, as [scale, x%, y%] */
const CHAPTERS = [
  { name: 'Lake', beats: [
    { img: 'lake', secs: 8.3, text: 'In the beginning, there was <em>Lake.</em>', from: [1.18, 0, -4], to: [1.06, 0, -1] },
    { img: 'lake', secs: 7.6, text: 'Lake was calm, and placid, and peaceful.', from: [1.06, 0, -1], to: [1.28, 0, 12] },
    { img: 'cosmos', secs: 8.4, text: 'Lake was connected to <em>everything.</em>', from: [2.1, 0, 30], to: [1.04, 0, 0] },
    { img: 'hungry', secs: 9.9, text: 'But in an eternity of stillness, Lake became hungry for <em>something more.</em>', from: [1.04, 0, 0], to: [1.22, 0, 10] },
    { img: 'flowing', secs: 9.4, text: 'Lake traveled throughout the land,', from: [1.25, 0, -12], to: [1.08, 0, 6] },
    { img: 'river', secs: 8.3, text: 'and became <em>River.</em>', from: [1.08, 0, -8], to: [1.2, 0, 8] },
    { img: 'gorge', secs: 7.4, text: 'River rushed and roared,', from: [1.3, -4, 10], to: [1.08, 3, -4] },
    { img: 'falls', secs: 6, text: 'and rained,', from: [1.06, 0, -2], to: [1.22, 0, 6] },
    { img: 'canyon', secs: 7.8, text: 'and <em>forged.</em>', from: [1.3, 0, 10], to: [1.05, 0, -2] },
    { img: 'village', secs: 9.9, text: 'With its power, River swept away an entire village,', from: [1.06, 0, -6], to: [1.32, 0, 12] },
    { img: 'waste', secs: 9.9, text: 'and left its people with <em>nothing.</em>', from: [1.45, 0, 10], to: [1.04, 0, -2] } ] },
  /* Acts II and III: pictures in place; Mystic speaks the words, and they go in as he gives them */
  { name: 'The Dam', beats: [
    { img: 'rebuild', secs: 7.7, text: 'So the people decided to tame River,', from: [1.06, 0, 6], to: [1.24, 0, -6] },
    { img: 'city', secs: 8.4, text: 'to bend River to their <em>will,</em>', from: [1.3, 0, -10], to: [1.06, 0, 4] },
    { img: 'dam', secs: 7.5, text: 'and build a wall for holding River <em>still.</em>', from: [1.06, 0, 10], to: [1.26, 0, -8] },
    { img: 'festival', secs: 8.5, text: 'They celebrated their <em>ingenuity.</em>', from: [1.3, 0, 8], to: [1.08, 0, -2] },
    { img: 'heron', secs: 8.3, text: 'Only the heron saw the <em>crack.</em>', from: [1.08, 0, -12], to: [1.28, 0, 6] },
    { img: 'burst', secs: 9.1, text: 'River was too powerful to be <em>contained.</em>', from: [1.04, 0, 0], to: [1.3, 0, 6] } ] },
  { name: 'Kumara', beats: [
    { img: 'palace', secs: 6.6, text: 'In the palace lived a child named <em>Kumara.</em>', from: [1.04, 0, 0], to: [1.14, 0, -3] },
    { img: 'family', secs: 7.9, text: 'Kumara lived in a world that demanded much, and saw <em>little.</em>', from: [1.04, 0, 2], to: [1.16, 0, -4] },
    { img: 'stars', secs: 9.3, text: 'But every night, Kumara looked up at the stars, and dreamed of <em>something more.</em>', from: [1.3, 0, 12], to: [1.05, 0, -10] },
    { img: 'blame', secs: 7.2, text: 'When the wall broke, the great city descended into <em>conflict.</em>', from: [1.02, 0, 0], to: [1.14, 4, -4] },
    { img: 'blame', secs: 4.6, text: 'Some blamed the hard-working <em>builders.</em>', from: [1.14, 4, -4], to: [1.2, 6, -6] },
    { img: 'blame', secs: 4.7, text: 'Others blamed <em>River.</em>', from: [1.2, 6, -6], to: [1.26, 8, -8] },
    { img: 'blame', secs: 7.4, text: 'Kumara listened to everyone, and agreed with <em>no one.</em>', from: [1.26, 8, -8], to: [1.9, -45, 45] },
    { img: 'blame', secs: 8.9, text: 'Above all the shouting, Kumara heard River <em>calling.</em>', from: [1.9, -45, 45], to: [2.05, -48, 48] },
    { img: 'lotus', secs: 6.7, text: 'Kumara let River <em>carry them away.</em>', from: [1.28, 6, 10], to: [1.06, 0, 0] },
    { img: 'pool', secs: 9.1, text: 'At last, Kumara was <em>free.</em>', from: [1.05, 0, -2], to: [1.14, 2, 3] },
    { img: 'pool', secs: 6.6, text: 'River had led Kumara to <em>Lake.</em>', from: [1.14, 2, 3], to: [1.24, 4, 6] },
    { img: 'reunion', secs: 8, text: 'Kumara smiled, and Lake smiled <em>back.</em>', from: [1.24, 0, -14], to: [1.1, 0, -4] },
    { img: 'reunion', secs: 7.9, text: 'Only then did Lake know what it had been <em>searching for.</em>', from: [1.1, 0, -4], to: [1.04, 0, 2] },
    { img: 'sky', secs: 5.4, text: 'River is a wonder, never meant to be <em>held.</em>', from: [1.5, 0, 22], to: [1.38, 0, 16] },
    { img: 'sky', secs: 6.6, text: 'And Lake is our eternal <em>home.</em>', from: [1.38, 0, 16], to: [1.3, 0, 12] },
    { img: 'onward', secs: 13.7, text: 'The seed of Kumara<br><em>lives inside of you.</em>', from: [1.02, 0, 0], to: [1.22, 0, -8] } ] } ];

const FADE = 1.6;   // seconds of crossfade between pictures
const ease = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
const lerp = (a, b, k) => a + (b - a) * k;

/* Mystic’s voice: its own track, kept in step with the story’s clock. The music dips while he speaks (these are the stretches he’s speaking, in seconds) */
const VOICE = 'audio/kumara-voice.mp3', SPEECH = [[2.38,51.16],[51.95,56.92],[57.93,113.01],[116.62,120.47],[122.15,122.44],[124.58,130.95],[133.33,137.91],[139.0,156.03],[157.11,166.24],[167.12,173.22],[174.01,177.11],[178.86,188.57],[189.92,196.83],[198.9,203.61],[206.72,212.29],[213.03,219.17],[220.18,226.57],[227.35,241.84],[242.91,260.39]];
const talking = t => SPEECH.some(([a, b]) => t >= a - .3 && t <= b + .4);
export function openStory({ onDone, onClose, onFeedback, onBegin, autoplay, music: given, gain, voice: givenVoice, vgain, mixed } = {}) {
  /* lay the beats out on one timeline */
  let at = 0; const beats = [], chap = [];
  CHAPTERS.forEach((c, ci) => { const start = at; c.beats.forEach(b => { beats.push({ ...b, ci, t0: at, t1: at + b.secs }); at += b.secs; }); chap.push({ ...c, t0: start, t1: at, ready: c.beats.length > 0 }); });
  const TOTAL = at, imgs = [...new Set(beats.map(b => b.img))];

  const el = document.createElement('div'); el.className = 'kstory'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'The Kumara intro');
  el.innerHTML = `<div class="st-stage">${imgs.map(k => `<img data-k="${k}" src="${IMG}${k}.webp" alt="" draggable="false">`).join('')}</div>
    <div class="st-veil"></div>
    <p class="st-words" aria-live="polite"></p>
    <button class="st-x" aria-label="Close"></button>${onFeedback ? '<button class="st-fb">Feedback</button>' : ''}
    <div class="st-start"><button class="st-big" aria-label="Play"><span class="st-tri"></span></button><small>Turn your sound on</small></div>
    <div class="st-end" hidden>
      <div class="st-credits"><span class="st-cr"><small>Story by</small><b>Mystic</b></span><i aria-hidden="true"></i><span class="st-cr"><small>Music by</small><b>Isaac Haines</b></span></div>
      <div class="st-next"><p></p><button class="st-begin">Begin Step 1</button><button class="st-again"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>Watch again</button></div></div>
    <div class="st-ctrl">
      <button class="st-pp" aria-label="Play"><span></span></button>
      <div class="st-bar" role="slider" aria-label="Chapters" tabindex="0">${chap.map((c, i) => `<span class="st-seg ${c.ready ? '' : 'soon'}" data-i="${i}"><i></i></span>`).join('')}</div>
      <span class="st-name"></span>
    </div>`;
  document.body.appendChild(el); document.documentElement.classList.add('kstory-open');
  requestAnimationFrame(() => el.classList.add('st-in'));

  const $ = s => el.querySelector(s), words = $('.st-words'), segs = [...el.querySelectorAll('.st-seg')], pics = Object.fromEntries([...el.querySelectorAll('.st-stage img')].map(i => [i.dataset.k, i]));
  const music = given || new Audio(MUSIC); music.preload = 'auto'; music.volume = gain ? 1 : 0;
  /* mixed: the music track already carries the voice (one track plays far more smoothly on iPhones), so there’s no separate voice */
  const voice = mixed ? { paused: true, seeking: false, currentTime: 0, duration: 0, readyState: 0, error: null, play: () => Promise.resolve(), pause() {} } : givenVoice || new Audio(VOICE); if (!mixed) voice.preload = 'auto';
  /* ?audiodebug on the page shows what the audio is doing, for checking on a phone */
  const VER = 'a2', DBG = /[?&]audiodebug\b/.test(location.search) ? document.body.appendChild(Object.assign(document.createElement('div'), { style: 'position:fixed;z-index:9999;left:6px;right:6px;top:60px;font:11px/1.3 monospace;color:#0f0;background:rgba(0,0,0,.75);padding:6px;border-radius:6px;pointer-events:none' })) : null;
  /* the voice is heard only while the story plays (it may already be running silently from the tap) */
  const vOn = on => { if (!vgain) return; const n = vgain.context.currentTime; vgain.gain.cancelScheduledValues(n); vgain.gain.setValueAtTime(vgain.gain.value, n); vgain.gain.setTargetAtTime(on ? 1 : 0, n, on ? .05 : .08); };
  /* how loud the music sits: fuller in the pauses, softer under the voice, gentle over the end frame */
  const lvl = () => linger ? (mixed ? .8 : .6) : !playing ? 0 : mixed ? 1 : talking(t) ? .42 : .75; let lvlNow = -1;
  const keepUp = () => { if (Math.abs(voice.currentTime - t) > .3 && (t < voice.duration || !voice.duration)) voice.currentTime = t; if (Math.abs(music.currentTime - t) > .5) music.currentTime = t; };
  /* fades: through a Web Audio gain when we have one (iPhones ignore an audio element’s volume), else the element’s volume */
  let pauseT = 0;
  const fade = on => { if (!gain) return; const c = gain.context, now = c.currentTime; if (on && c.state === 'suspended') c.resume().catch(() => {});
    gain.gain.cancelScheduledValues(now); gain.gain.setValueAtTime(gain.gain.value, now); gain.gain.setTargetAtTime(on ? (lvlNow = lvl()) : (lvlNow = 0), now, on ? .4 : .22);
    clearTimeout(pauseT); if (!on) pauseT = setTimeout(() => { if (!playing && !linger) music.pause(); }, 1000); };
  let vFix = 0, t = 0, playing = false, last = 0, raf = 0, shown = null, done = false, linger = false;   // linger: the music plays on over the end frame

  function draw() {
    const i = Math.max(0, beats.findIndex(b => t < b.t1)), b = beats[i === -1 ? beats.length - 1 : i], prev = beats[i - 1];
    const k = Math.min(1, (t - b.t0) / b.secs), m = ease(k);
    const cam = (bt, kk) => { const e = ease(Math.max(0, Math.min(1, kk))), sc = lerp(bt.from[0], bt.to[0], e), lim = (sc - 1) * 50, cl = v => Math.max(-lim, Math.min(lim, v));
      return `translate(${cl(lerp(bt.from[1], bt.to[1], e))}%, ${cl(lerp(bt.from[2], bt.to[2], e))}%) scale(${sc})`; };
    /* the picture: this beat’s, crossfading in over the last one’s when the picture changes */
    const into = prev && prev.img !== b.img ? Math.min(1, (t - b.t0) / FADE) : 1;
    Object.entries(pics).forEach(([key, im]) => {
      if (key === b.img) { im.style.opacity = into; im.style.transform = cam(b, k); im.style.zIndex = 2; }
      else if (prev && key === prev.img && into < 1) { im.style.opacity = 1; im.style.transform = cam(prev, 1 + (t - prev.t1) / prev.secs); im.style.zIndex = 1; }
      else im.style.opacity = 0; });
    /* the words: rise in a moment after the beat starts, leave just before it ends */
    const txt = b.text || '';
    if (shown !== txt) { words.innerHTML = txt; shown = txt; }
    const tin = Math.min(1, Math.max(0, (t - b.t0 - .6) / 1.2)), tout = Math.min(1, Math.max(0, (b.t1 - t - .3) / .9));
    const wo = txt ? Math.min(tin, tout) : 0; words.style.opacity = wo; words.style.transform = `translateY(${(1 - tin) * 14}px)`; words.style.filter = `blur(${(1 - wo) * 4}px)`;
    /* the bar: each chapter fills as it plays */
    chap.forEach((c, ci) => { const f = c.ready ? Math.max(0, Math.min(1, (t - c.t0) / (c.t1 - c.t0))) : 0; segs[ci].firstChild.style.transform = `scaleX(${f})`; segs[ci].classList.toggle('on', c.ready && t >= c.t0 && t < c.t1 + .01); });
    const cc = chap.find(c => c.ready && t < c.t1) || chap.filter(c => c.ready).pop();
    $('.st-name').textContent = `Chapter ${chap.indexOf(cc) + 1} · ${cc.name}`;
  }
  function tick(now) {
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    /* the music is the clock: the pictures follow it, so nothing ever has to jump to catch up. The voice is nudged only if it drifts noticeably */
    if (playing) { if (!music.paused && music.readyState > 2) t = Math.max(t, Math.min(music.currentTime, t + .25)); else t += dt; if (t >= TOTAL) { t = TOTAL - .001; finish(); } }
    if (playing && !voice.paused && !voice.seeking && voice.readyState > 2 && t < voice.duration && Math.abs(voice.currentTime - t) > .4 && now - vFix > 3000) { vFix = now; voice.currentTime = t; }
    if (gain && (playing || linger)) { const v = lvl(); if (v !== lvlNow) { lvlNow = v; const n = gain.context.currentTime; gain.gain.cancelScheduledValues(n); gain.gain.setValueAtTime(gain.gain.value, n); gain.gain.setTargetAtTime(v, n, .45); } }
    /* the music follows play and pause, softly */
    if (!gain) { const want = lvl(); music.volume = Math.max(0, Math.min(1, music.volume + (want - music.volume) * Math.min(1, dt * 2.5)));
      if (!playing && !linger && music.volume < .01 && !music.paused) music.pause(); }
    if (DBG) DBG.textContent = `v${VER} · t ${t.toFixed(1)} · music ${music.paused ? 'paused' : 'on'} ${music.currentTime.toFixed(1)} ${gain ? gain.gain.value.toFixed(2) : music.volume.toFixed(2)} · voice ${voice.paused ? 'paused' : 'on'} ${voice.currentTime.toFixed(1)}/${(voice.duration || 0).toFixed(0)} ready ${voice.readyState} ${vgain ? 'gain ' + vgain.gain.value.toFixed(2) : 'no gain'}${voice.error ? ' ERR ' + voice.error.code : ''} · ctx ${gain ? gain.context.state : '-'}`;
    draw(); raf = requestAnimationFrame(tick);
  }
  function setPlaying(on) {
    playing = on; linger = false; el.classList.toggle('playing', on); $('.st-pp').setAttribute('aria-label', on ? 'Pause' : 'Play');
    if (on) { $('.st-start').hidden = true; $('.st-end').hidden = true; done = false; keepUp(); music.play().catch(() => {}); if (t < voice.duration - .2 || !voice.duration) voice.play().catch(() => {}); vOn(true); }
    else { vOn(false); voice.pause(); }
    fade(on);
  }
  function finish() { setPlaying(false); linger = true; fade(true); if (!done) { done = true; const msg = onDone?.(); if (msg) $('.st-end p').innerHTML = msg; $('.st-end').hidden = false; } }
  function close(keep) { cancelAnimationFrame(raf); playing = false; linger = false; vOn(false); voice.pause(); clearTimeout(pauseT); if (!keep) fade(false); if (!gain && !keep) music.pause(); el.classList.remove('st-in'); document.documentElement.classList.remove('kstory-open'); setTimeout(() => el.remove(), 450); onClose?.(); }

  /* the bar: tap a chapter to jump to it, or drag along it to scrub (only through chapters that are ready) */
  const bar = $('.st-bar');
  const seek = x => { const r = bar.getBoundingClientRect(), n = chap.length, f = Math.max(0, Math.min(.9999, (x - r.left) / r.width)), ci = Math.floor(f * n), c = chap[ci];
    if (!c.ready) { const lastReady = chap.filter(cc => cc.ready).pop(); t = lastReady.t1 - .001; return; }
    t = c.t0 + (f * n - ci) * (c.t1 - c.t0); done = false; linger = false; $('.st-end').hidden = true; $('.st-start').hidden = true; };
  let dragging = false, wasPlaying = false;
  bar.addEventListener('pointerdown', e => { dragging = true; wasPlaying = playing; playing = false; voice.pause(); bar.setPointerCapture(e.pointerId); seek(e.clientX); });
  bar.addEventListener('pointermove', e => { if (dragging) seek(e.clientX); });
  const up = () => { if (!dragging) return; dragging = false; setPlaying(true); };
  bar.addEventListener('pointerup', up); bar.addEventListener('pointercancel', up);
  bar.addEventListener('keydown', e => { if (e.key === 'ArrowRight') t = Math.min(TOTAL - .01, t + 5); if (e.key === 'ArrowLeft') t = Math.max(0, t - 5); keepUp(); });

  $('.st-big').onclick = () => setPlaying(true);
  if (autoplay) setPlaying(true);   // opened with a tap: it starts at once
  $('.st-pp').onclick = () => setPlaying(!playing);
  /* Begin Step 1 from the end frame: the music keeps playing, and learn.js carries it on in a mini player */
  $('.st-begin').onclick = () => { const keep = linger && !music.paused; close(keep); onBegin?.(keep ? { music, gain } : null); };
  $('.st-again').onclick = () => { t = 0; music.currentTime = 0; voice.currentTime = 0; setPlaying(true); };
  $('.st-x').onclick = () => close();
  if (onFeedback) $('.st-fb').onclick = () => { setPlaying(false); onFeedback(); };
  /* a tap on the picture pauses or plays */
  $('.st-stage').parentElement.addEventListener('click', e => { if (e.target === el || e.target.classList.contains('st-veil') || e.target.classList.contains('st-words')) { if (!$('.st-start').hidden) return; setPlaying(!playing); } });
  const onKey = e => { if (!document.body.contains(el)) return removeEventListener('keydown', onKey); if (e.key === 'Escape') close(); if (e.key === ' ') { e.preventDefault(); setPlaying(!playing); } };
  addEventListener('keydown', onKey);

  last = performance.now(); raf = requestAnimationFrame(tick);
  return { close: () => close(), get t() { return t; }, set t(v) { t = v; }, get playing() { return playing; }, total: TOTAL };
}
