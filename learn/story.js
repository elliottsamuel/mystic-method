/* The Kumara intro: a storybook told in pictures and words, full screen.
   Everything on screen is a function of one clock (t, in seconds), so playing, pausing, jumping to a chapter and scrubbing
   all just move t. Words: Mystic’s, with the rest drafted in his voice at his request; chapters with no beats yet show as “coming soon”. */

const IMG = 'img/story/';
const MUSIC = 'audio/evena-sorel.mp3';   // learn.js passes its own copy (STORY_MUSIC), unlocked in the tap

/* a beat: one picture for a while, maybe with words. from/to: the slow camera move, as [scale, x%, y%] */
const CHAPTERS = [
  { name: 'Lake', beats: [
    { img: 'lake', secs: 8.3, wt: [2.29,2.83,2.95,4.03,4.59,5.07], text: 'In the beginning, there was <em>Lake.</em>', from: [1.18, 0, -4], to: [1.06, 0, -1] },
    { img: 'lake', secs: 7.6, wt: [1.02,1.34,1.62,2.28,3.32,4.2,5.12], text: 'Lake was calm, and placid, and peaceful.', from: [1.06, 0, -1], to: [1.28, 0, 12] },
    { img: 'cosmos', secs: 8.4, wt: [1.08,1.3,1.68,2.22,3.16], text: 'Lake was connected to <em>everything.</em>', from: [2.1, 0, 30], to: [1.04, 0, 0] },
    { img: 'hungry', secs: 9.9, wt: [1.38,2.25,2.45,2.59,3.33,3.59,4.61,4.79,5.31,6.01,6.41,7.01], text: 'But in an eternity of stillness, Lake became hungry for <em>something more.</em>', from: [1.04, 0, 0], to: [1.22, 0, 10] },
    { img: 'flowing', secs: 9.4, wt: [1.72,1.88,2.44,3.1,3.58], text: 'Lake traveled throughout the land,', from: [1.25, 0, -12], to: [1.08, 0, 6] },
    { img: 'river', secs: 8.3, wt: [0.77,1.04,1.62], text: 'and became <em>River.</em>', from: [1.08, 0, -8], to: [1.2, 0, 8] },
    { img: 'gorge', secs: 7.4, wt: [1.53,1.95,2.57,3.49], text: 'River rushed and roared,', from: [1.3, -4, 10], to: [1.08, 3, -4] },
    { img: 'falls', secs: 6, wt: [0.76,1.02], text: 'and rained,', from: [1.06, 0, -2], to: [1.22, 0, 6] },
    { img: 'canyon', secs: 7.8, wt: [0.8,1.1], text: 'and <em>forged.</em>', from: [1.3, 0, 10], to: [1.05, 0, -2] },
    { img: 'village', secs: 9.9, wt: [1.17,1.84,2.02,3.96,4.08,4.46,4.92,5.14,5.76], text: 'With its power, River swept away an entire village,', from: [1.06, 0, -6], to: [1.32, 0, 12] },
    { img: 'waste', secs: 9.9, wt: [0.65,0.8,1.06,1.32,1.9,3.1], text: 'and left its people with <em>nothing.</em>', from: [1.45, 0, 10], to: [1.04, 0, -2] } ] },
  /* Acts II and III: pictures in place; Mystic speaks the words, and they go in as he gives them */
  { name: 'The Dam', beats: [
    { img: 'rebuild', secs: 7.7, wt: [1.02,1.54,1.66,2.04,2.62,3,3.64], text: 'So the people decided to tame River,', from: [1.06, 0, 6], to: [1.24, 0, -6] },
    { img: 'city', secs: 8.4, wt: [0.77,0.97,1.33,1.87,2.19,2.51], text: 'to bend River to their <em>will,</em>', from: [1.3, 0, -10], to: [1.06, 0, 4] },
    { img: 'dam', secs: 7.5, wt: [0.71,0.92,1.14,1.32,1.74,2.14,2.62,3.06], text: 'and build a wall for holding River <em>still.</em>', from: [1.06, 0, 10], to: [1.26, 0, -8] },
    { img: 'festival', secs: 8.5, wt: [0.93,1.29,2.17,2.63], text: 'They celebrated their <em>ingenuity.</em>', from: [1.3, 0, 8], to: [1.08, 0, -2] },
    { img: 'heron', secs: 8.3, wt: [0.93,1.36,1.48,2.08,3.1,3.3], text: 'Only the heron saw the <em>crack.</em>', from: [1.08, 0, -12], to: [1.28, 0, 6] },
    { img: 'burst', secs: 9.1, wt: [0.21,1.11,1.47,1.79,2.39,2.79,3.23], text: 'River was too powerful to be <em>contained.</em>', from: [1.04, 0, 0], to: [1.3, 0, 6] } ] },
  { name: 'Kumara', beats: [
    { img: 'palace', secs: 6.6, wt: [0.97,1.09,1.21,1.59,1.93,2.13,2.67,3.23], text: 'In the palace lived a child named <em>Kumara.</em>', from: [1.04, 0, 0], to: [1.14, 0, -3] },
    { img: 'family', secs: 7.9, wt: [1.09,1.59,1.99,2.25,2.39,2.77,3.27,4.23,4.87,5.89,6.37], text: 'Kumara lived in a world that demanded much, and saw <em>little.</em>', from: [1.04, 0, 2], to: [1.16, 0, -4] },
    { img: 'stars', secs: 9.3, wt: [1.46,1.62,1.88,2.82,3.32,3.66,3.96,4.16,4.32,4.86,5.61,6.36,6.94,7.4], text: 'But every night, Kumara looked up at the stars, and dreamed of <em>something more.</em>', from: [1.3, 0, 12], to: [1.05, 0, -10] },
    { img: 'blame', secs: 7.2, wt: [0.89,1.11,1.23,1.43,2.51,2.63,2.75,3.13,3.81,4.59], text: 'When the wall broke, the great city descended into <em>conflict.</em>', from: [1.02, 0, 0], to: [1.14, 4, -4] },
    { img: 'blame', secs: 4.6, wt: [0.81,1.12,1.68,2.16,2.64], text: 'Some blamed the hard-working <em>builders.</em>', from: [1.14, 4, -4], to: [1.2, 6, -6] },
    { img: 'blame', secs: 4.7, wt: [1.01,1.33,2.89], text: 'Others blamed <em>River.</em>', from: [1.2, 6, -6], to: [1.26, 8, -8] },
    { img: 'blame', secs: 7.4, wt: [1.5,1.74,2.1,2.64,3.22,3.5,4.08,4.46,5.04], text: 'Kumara listened to everyone, and agreed with <em>no one.</em>', from: [1.26, 8, -8], to: [1.9, -45, 45] },
    { img: 'blame', secs: 8.9, wt: [0.8,1.1,1.6,1.72,2.18,3.08,3.9,4.76], text: 'Above all the shouting, Kumara heard River <em>calling.</em>', from: [1.9, -45, 45], to: [2.05, -48, 48] },
    { img: 'lotus', secs: 6.7, wt: [0.69,1.21,1.51,2.01,2.51,2.89], text: 'Kumara let River <em>carry them away.</em>', from: [1.28, 6, 10], to: [1.06, 0, 0] },
    { img: 'pool', secs: 9.1, wt: [2.54,2.66,4.16,4.74,5.1], text: 'At last, Kumara was <em>free.</em>', from: [1.05, 0, -2], to: [1.14, 2, 3] },
    { img: 'pool', secs: 6.6, wt: [1.33,1.45,1.57,1.77,2.51,3.51], text: 'River had led Kumara to <em>Lake.</em>', from: [1.14, 2, 3], to: [1.24, 4, 6] },
    { img: 'reunion', secs: 8, wt: [0.88,1.27,1.85,2.41,2.83,3.79], text: 'Kumara smiled, and Lake smiled <em>back.</em>', from: [1.24, 0, -14], to: [1.1, 0, -4] },
    { img: 'reunion', secs: 7.9, wt: [0.8,1.09,1.39,1.69,1.99,2.28,2.58,2.88,5.05,5.31,5.79], text: 'Only then did Lake know what it had been <em>searching for.</em>', from: [1.1, 0, -4], to: [1.04, 0, 2] },
    { img: 'sky', secs: 5.4, wt: [0.38,0.5,1.21,1.45,2.77,3.05,3.45,3.95,4.13], text: 'River is a wonder, never meant to be <em>held.</em>', from: [1.5, 0, 22], to: [1.38, 0, 16] },
    { img: 'sky', secs: 6.6, wt: [0.99,1.23,1.75,2.73,3.33,4.41], text: 'And Lake is our eternal <em>home.</em>', from: [1.38, 0, 16], to: [1.3, 0, 12] },
    { img: 'onward', secs: 13.7, wt: [1.93,2.05,2.45,2.69,3.35,3.83,4.85,6.37], text: 'The seed of Kumara<br><em>lives inside of you.</em>', from: [1.02, 0, 0], to: [1.22, 0, -8] } ] } ];

const FADE = 1.6;   // seconds of crossfade between pictures
const ease = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
const lerp = (a, b, k) => a + (b - a) * k;

/* Mystic’s voice: its own track, kept in step with the story’s clock. The music dips while he speaks (these are the stretches he’s speaking, in seconds) */
const VOICE = 'audio/kumara-voice.mp3', SPEECH = [[2.38,51.16],[51.95,56.92],[57.93,113.01],[116.62,120.47],[122.15,122.44],[124.58,130.95],[133.33,137.91],[139.0,156.03],[157.11,166.24],[167.12,173.22],[174.01,177.11],[178.86,188.57],[189.92,196.83],[198.9,203.61],[206.72,212.29],[213.03,219.17],[220.18,226.57],[227.35,241.84],[242.91,260.39]];
const talking = t => SPEECH.some(([a, b]) => t >= a - .3 && t <= b + .4);
/* the words in Kumara’s hand: every word its own span, sitting a little differently on the line, as if written by hand */
const inkWords = h => { let i = 0; return h.split(/(<[^>]+>)/).map(p => p.startsWith('<') ? p : p.split(/(\s+)/).map(x => !x.trim() ? x : (++i, `<span class="w" style="--r:${(Math.sin(i * 3.1) * 1.4).toFixed(2)}deg;--y:${(Math.sin(i * 7.3) * 2).toFixed(1)}px" data-d="${Math.min(1.1, .2 + x.length * .1).toFixed(2)}">${x}</span>`)).join('')).join(''); };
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
  let vFix = 0, t = 0, playing = false, last = 0, raf = 0, shown = null, done = false, linger = false, ink = [];   // linger: the music plays on over the end frame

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
    /* a line stays until the next line starts being spoken, even over the next picture, so there is always time to read it */
    const first = x => x.wt?.[0] ?? .6, tb = prev && t < b.t0 + first(b) - .35 ? prev : b, nb = beats[beats.indexOf(tb) + 1];
    const txt = tb.text || '';
    if (shown !== txt) { words.innerHTML = inkWords(txt); shown = txt; ink = [...words.querySelectorAll('.w')]; }
    /* each word is written on, left to right, as it is spoken; the line fades away just before the next picture */
    const end = nb ? nb.t0 + first(nb) - .35 : tb.t1, tout = Math.min(1, Math.max(0, (end - t) / .45)), wt = tb.wt || [];
    words.style.opacity = txt ? tout : 0; words.style.transform = ''; words.style.filter = tout < 1 ? `blur(${(1 - tout) * 4}px)` : '';
    ink.forEach((w, i) => { const s = wt[i] ?? (.6 + i * .35); w.style.setProperty('--p', Math.max(0, Math.min(1, (t - tb.t0 - s + .08) / +w.dataset.d)).toFixed(3)); });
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
