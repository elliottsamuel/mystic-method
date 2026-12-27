/* The Kumara intro: a storybook told in pictures and words, full screen.
   Everything on screen is a function of one clock (t, in seconds), so playing, pausing, jumping to a chapter and scrubbing
   all just move t. Words: Mystic’s, with the rest drafted in his voice at his request; chapters with no beats yet show as “coming soon”. */

import { sketchLayer } from './river-sketches.js?v=1798348402';
const IMG = 'img/story/';
const SB_URL = 'https://gnxytgyakfpplgbwnbij.supabase.co', SB_KEY = 'sb_publishable_ZCNNbOQYQL9xx_wuzZUciA_BW7q6IH3';   // for the artists’ form (insert only)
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
    { img: 'reunion', secs: 8.5, wt: [0.8,1.09,1.39,1.69,1.99,2.28,2.58,2.88,5.05,5.31,5.79], text: 'Only then did Lake know what it had been <em>searching for.</em>', from: [1.1, 0, -4], to: [1.04, 0, 2] },
    /* River’s own dimension: a sketchbook with its own little soundtrack and a stand-in narrator (a synthesized voice), placeholders for the final art */
    { sketch: 'door', secs: 2.4, wt: [0.3,0.88,1.04,1.46], text: 'Meanwhile, in another <em>dimension…</em>' },
    { sketch: 'change', secs: 3.2, wt: [0.3,0.68,0.87,1.31], text: 'River is always <em>changing,</em>' },
    { sketch: 'things', secs: 2.8, wt: [0.3,0.71], text: 'always <em>something,</em>' },
    { sketch: 'race', secs: 3.0, wt: [0.3,0.82], text: 'always <em>racing.</em>' },
    { sketch: 'ice', secs: 3.8, wt: [0.3,0.45,0.91,1.32,1.83,1.98], text: 'It squeezed through mountains of <em>ice,</em>' },
    { sketch: 'stars', secs: 3.6, wt: [0.3,0.52,1.02,1.25,1.47,1.75,1.97], text: 'and splashed its way past the <em>stars.</em>' },
    { sketch: 'life', secs: 3.8, wt: [0.3,0.57,0.73,1.06,1.44,1.65,1.98], text: 'It’s in every whale, and every <em>fern,</em>' },
    { sketch: 'head', secs: 3.4, wt: [0.3,0.49,0.77,1.15,1.29,1.53], text: 'and every thought in your <em>head:</em>' },
    { sketch: 'head', secs: 4.4, wt: [0.3,0.65,1.06,1.41,1.82,2.18], text: 'every story, every worry, every <em>what-if.</em>' },
    { sketch: 'pulse', secs: 3.2, wt: [0.3,0.68,0.87,1.25,1.45], text: 'River is life, in <em>motion.</em>' },
    { sketch: 'bank', secs: 3.4, wt: [0.3,0.55,0.93,1.31], text: 'But River isn’t <em>you.</em>' },
    { sketch: 'bank', secs: 4.2, wt: [0.3,0.67,0.88,1.08,1.56,1.71], text: 'You’re the one watching it <em>flow.</em>' },
    { img: 'sky', secs: 6.6, wt: [0.99,1.23,1.75,2.73,3.33,4.41], text: 'And Lake is our eternal <em>home.</em>', from: [1.5, 0, 22], to: [1.3, 0, 12] },
    { img: 'onward', secs: 13.7, wt: [1.93,2.05,2.45,2.69,3.35,3.83,4.85,6.37], text: 'The seed of Kumara<br><em>lives inside of you.</em>', from: [1.02, 0, 0], to: [1.22, 0, -8] } ] } ];

/* Which way, Kumara? Right before River’s dimension the story stops on a page from an old gamebook: four choices, any of them
   leads to a note that this part is still being made, then Take the risk (into the sketchbook) or Play it safe (on to Lake). Words: drafts */
const PATH = {
  page: 46, banner: 'Which way, Kumara?', ask: 'Does Kumara…',
  opts: [
    { p: 47, text: '…open the little door marked “Another Dimension”?', said: 'A door to another dimension? Of course you opened it.' },
    { p: 12, text: '…challenge a snail to a race?', said: 'The snail accepts. The snail is surprisingly fast.' },
    { p: 83, text: '…ask the heron what it knows?', said: 'The heron knows a lot. The heron isn’t telling.' },
    { p: 101, text: '…make a hat out of a lily pad?', said: 'Very fetching. River approves.' } ],
  head: 'You found a page we’re still writing!',
  note: ['The whole choose your own adventure part is still a work in progress.', 'For now, every path leads to the same place: a sketchbook dimension that’s a little bit wild. Fair warning.'],
  risk: 'Take the risk', safe: 'Play it safe' };
const BACK_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';

const FADE = 1.6;   // seconds of crossfade between pictures
const ease = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
const lerp = (a, b, k) => a + (b - a) * k;

/* Mystic’s voice: its own track, kept in step with the story’s clock. The music dips while he speaks (these are the stretches he’s speaking, in seconds) */
const VOICE = 'audio/kumara-voice.mp3', SPEECH = [[2.38,51.16],[51.95,56.92],[57.93,113.01],[116.62,120.47],[122.15,122.44],[124.58,130.95],[133.33,137.91],[139.0,156.03],[157.11,166.24],[167.12,173.22],[174.01,177.11],[178.86,188.57],[189.92,196.83],[198.9,203.61],[206.72,212.29],[213.03,219.17],[220.18,226.57],[227.35,237.66],[279.31,296.79]];
const talking = t => SPEECH.some(([a, b]) => t >= a - .3 && t <= b + .4);
/* the words in Kumara’s hand: every word its own span, sitting a little differently on the line, as if written by hand */
const inkWords = h => { let i = 0; return h.split(/(<[^>]+>)/).map(p => p.startsWith('<') ? p : p.split(/(\s+)/).map(x => !x.trim() ? x : (++i, `<span class="w" style="--r:${(Math.sin(i * 3.1) * 1.4).toFixed(2)}deg;--y:${(Math.sin(i * 7.3) * 2).toFixed(1)}px" data-d="${Math.min(1.1, .2 + x.length * .1).toFixed(2)}">${x}</span>`)).join('')).join(''); };
export function openStory({ onDone, onClose, onFeedback, onBegin, autoplay, music: given, gain, voice: givenVoice, vgain, mixed, start = 0, img: imgBase = IMG, beginLabel = 'Begin Step 1' } = {}) {
  /* lay the beats out on one timeline */
  let at = 0; const beats = [], chap = [];
  CHAPTERS.forEach((c, ci) => { const start = at; c.beats.forEach(b => { beats.push({ ...b, ci, t0: at, t1: at + b.secs }); at += b.secs; }); chap.push({ ...c, t0: start, t1: at, ready: c.beats.length > 0 }); });
  const TOTAL = at, imgs = [...new Set(beats.map(b => b.img).filter(Boolean))];
  /* a sketch that runs over several lines keeps one clock, from its first line */
  beats.forEach((b, i) => { if (b.sketch) b.s0 = beats[i - 1]?.sketch === b.sketch ? beats[i - 1].s0 : b.t0; });
  /* the turn: the story stops for the choice just before the sketchbook tears in (the music is already quiet there), and Play it safe rejoins at Lake */
  const DOOR = beats.findIndex(b => b.sketch), REJOIN = beats.findIndex((b, i) => i > DOOR && !b.sketch);
  const CHOICE = DOOR > 0 ? beats[DOOR].t0 - .6 : -1, RISK = DOOR > 0 ? beats[DOOR].t0 - .2 : 0;

  const el = document.createElement('div'); el.className = 'kstory'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'The Kumara intro');
  el.innerHTML = `<div class="st-stage">${imgs.map(k => `<img data-k="${k}" src="${imgBase}${k}.webp" alt="" draggable="false">`).join('')}</div>
    <div class="st-veil"></div>
    <p class="st-words" aria-live="polite"></p>
    <button class="st-x" aria-label="Close"></button>${onFeedback ? '<button class="st-fb">Feedback</button>' : ''}
    <div class="st-start"><button class="st-big" aria-label="Play"><span class="st-tri"></span></button><small>Turn your sound on</small></div>
    <div class="st-end" hidden>
      <div class="st-credits"><span class="st-cr"><small>Story by</small><b>Mystic</b></span><i aria-hidden="true"></i><span class="st-cr"><small>Music by</small><b>Isaac Haines</b></span><button class="st-inv-open" type="button">Want to get involved?</button></div>
      <div class="st-next"><p></p><button class="st-begin">${beginLabel}</button><button class="st-again"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>Watch again</button></div></div>
    <div class="st-ctrl">
      <button class="st-pp" aria-label="Play"><span></span></button>
      <div class="st-bar" role="slider" aria-label="Chapters" tabindex="0">${chap.map((c, i) => `<span class="st-seg ${c.ready ? '' : 'soon'}" data-i="${i}"><i></i></span>`).join('')}</div>
      <span class="st-name"></span>
    </div>`;
  const sk = sketchLayer(); el.querySelector('.st-stage').after(sk.el);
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
  let safe = false, cy = null;   // safe: they skipped River’s dimension, so Lake follows the last painting · cy: the choice, while it’s open
  let vFix = 0, mFix = 0, t = 0, playing = false, last = 0, raf = 0, shown = null, done = false, linger = false, ink = [];   // linger: the music plays on over the end frame

  function draw() {
    const i = Math.max(0, beats.findIndex(b => t < b.t1)), b = beats[i === -1 ? beats.length - 1 : i];
    if (safe && (t < CHOICE || i > REJOIN)) safe = false;
    const prev = safe && i === REJOIN ? beats[DOOR - 1] : beats[i - 1];
    const k = Math.min(1, (t - b.t0) / b.secs), m = ease(k);
    const cam = (bt, kk) => { const e = ease(Math.max(0, Math.min(1, kk))), sc = lerp(bt.from[0], bt.to[0], e), lim = (sc - 1) * 50, cl = v => Math.max(-lim, Math.min(lim, v));
      return `translate(${cl(lerp(bt.from[1], bt.to[1], e))}%, ${cl(lerp(bt.from[2], bt.to[2], e))}%) scale(${sc})`; };
    /* the picture: this beat’s, crossfading in over the last one’s when the picture changes */
    const into = prev && (prev.img !== b.img || !!prev.sketch !== !!b.sketch) ? Math.min(1, (t - b.t0) / FADE) : 1;
    /* River’s dimension: tears in over the painting, and melts back into it */
    const skb = b.sketch ? b : prev?.sketch && into < 1 ? prev : null;
    if (skb) { sk.set(skb.sketch, t - skb.s0); sk.el.style.visibility = 'visible';
      if (b.sketch && prev && !prev.sketch) { const e = Math.min(1, (t - b.t0) / .7), x = 104 - ease(e) * 112;
        sk.el.style.clipPath = `polygon(${[0, 8, 15, 24, 31, 40, 47, 55, 63, 70, 78, 86, 93, 100].map((y, j) => `${(x + Math.sin(j * 2.7) * 3).toFixed(1)}% ${y}%`).join(',')},100% 100%,100% 0%)`; sk.el.style.opacity = 1; }
      else { sk.el.style.clipPath = ''; sk.el.style.opacity = b.sketch ? 1 : 1 - into; } }
    else sk.el.style.visibility = 'hidden';
    el.classList.toggle('sketching', !!(b.sketch && (t - b.t0 > .35 || prev?.sketch)) || !!(prev?.sketch && into < .35));
    if (b.sketch) Object.values(pics).forEach(im => im.style.opacity = prev && !prev.sketch && im.dataset.k === prev.img ? 1 : 0);
    else Object.entries(pics).forEach(([key, im]) => {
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
    /* if the music is far from the story (a jump it couldn’t make yet), the story keeps its own time and asks the music to catch up */
    const was = t;
    if (playing) { const near = Math.abs(music.currentTime - t) < 2; if (!music.paused && music.readyState > 2 && near) t = Math.max(t, Math.min(music.currentTime, t + .25)); else t += dt;
      if (!near && !music.seeking && now - mFix > 2000) { mFix = now; try { music.currentTime = t; } catch (e) {} }
      if (t >= TOTAL) { t = TOTAL - .001; finish(); }
      if (CHOICE > 0 && was < CHOICE && t >= CHOICE && !cy) { t = CHOICE; choose(); } }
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
  function close(keep) { cy = null; cancelAnimationFrame(raf); playing = false; linger = false; vOn(false); voice.pause(); clearTimeout(pauseT); if (!keep) fade(false); if (!gain && !keep) music.pause(); el.classList.remove('st-in'); document.documentElement.classList.remove('kstory-open'); setTimeout(() => el.remove(), 450); onClose?.(); }

  /* Which way, Kumara? The story waits on an old gamebook page. Back on the question replays the line before; Back on the note returns to the question */
  function choose() {
    setPlaying(false); music.pause();   // the music is silent here, so it can stop at once (nothing of the sketchbook leaks in)
    const v = document.createElement('div'); v.className = 'st-cy'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', PATH.banner);
    v.innerHTML = `<div class="cy-scroll"><button class="cy-back" type="button">${BACK_SVG}Back</button>
      <div class="cy-book">
        <section class="cy-page cy-ask"><span class="cy-pg">${PATH.page}</span>
          <div class="cy-banner"><span>${PATH.banner}</span></div>
          <h2>${PATH.ask}</h2>
          <ol class="cy-opts">${PATH.opts.map((o, j) => `<li style="--d:${(.45 + j * .09).toFixed(2)}s"><button type="button" data-j="${j}"><b>${j + 1}</b><span>${o.text}</span><i>Turn to page ${o.p}</i></button></li>`).join('')}</ol>
        </section>
        <section class="cy-page cy-note" hidden><span class="cy-pg"></span>
          <p class="cy-said"></p>
          <h2>${PATH.head}</h2>
          ${PATH.note.map(x => `<p>${x}</p>`).join('')}
          <div class="cy-go"><button class="cy-risk" type="button">${PATH.risk}</button><button class="cy-safe" type="button">${PATH.safe}</button></div>
        </section>
      </div></div>`;
    el.appendChild(v); requestAnimationFrame(() => v.classList.add('on'));
    const q = s => v.querySelector(s), ask = q('.cy-ask'), note = q('.cy-note');
    /* turning a page: the one showing folds away from its spine, the next one opens onto it */
    const turn = (from, to, dir) => { from.classList.add(dir > 0 ? 'cy-out' : 'cy-outb');
      setTimeout(() => { from.hidden = true; from.classList.remove('cy-out', 'cy-outb'); to.hidden = false; to.classList.remove('cy-in', 'cy-inb'); void to.offsetWidth; to.classList.add(dir > 0 ? 'cy-in' : 'cy-inb'); q('.cy-scroll').scrollTop = 0; }, 320); };
    const leave = then => { cy = null; v.classList.add('cy-bye'); v.classList.remove('on'); setTimeout(() => v.remove(), 560); then(); };
    const go = at => { t = at; try { music.currentTime = at; } catch (e) {} keepUp(); setPlaying(true); };
    v.querySelectorAll('.cy-opts button').forEach(btn => btn.onclick = () => { const o = PATH.opts[+btn.dataset.j];
      q('.cy-note .cy-pg').textContent = o.p; q('.cy-said').textContent = o.said; btn.classList.add('picked'); setTimeout(() => { btn.classList.remove('picked'); turn(ask, note, 1); }, 180); });
    cy = { back: () => note.hidden ? leave(() => go(beats[DOOR - 1].t0)) : turn(note, ask, -1) };
    q('.cy-back').onclick = () => cy?.back();
    q('.cy-risk').onclick = () => leave(() => { safe = false; go(RISK); });
    q('.cy-safe').onclick = () => leave(() => { safe = true; go(beats[REJOIN].t0); });
  }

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

  if (start) { t = start; music.currentTime = start; }
  $('.st-big').onclick = () => setPlaying(true);
  if (autoplay) setPlaying(true);   // opened with a tap: it starts at once
  $('.st-pp').onclick = () => setPlaying(!playing);
  /* Begin Step 1 from the end frame: the music keeps playing, and learn.js carries it on in a mini player */
  $('.st-begin').onclick = () => { const keep = linger && !music.paused; close(keep); onBegin?.(keep ? { music, gain } : null); };
  $('.st-again').onclick = () => { t = 0; music.currentTime = 0; voice.currentTime = 0; setPlaying(true); };
  $('.st-x').onclick = () => close();
  $('.st-inv-open').onclick = () => involve(el);
  if (onFeedback) $('.st-fb').onclick = () => { setPlaying(false); onFeedback(); };
  /* a tap on the picture pauses or plays */
  $('.st-stage').parentElement.addEventListener('click', e => { if (e.target === el || e.target.classList.contains('st-veil') || e.target.classList.contains('st-words') || e.target.closest('.st-sketch')) { if (!$('.st-start').hidden || cy) return; setPlaying(!playing); } });
  const onKey = e => { if (!document.body.contains(el)) return removeEventListener('keydown', onKey); if (cy) { if (e.key === 'Escape') cy.back(); return; } if (e.key === 'Escape') close(); if (e.key === ' ') { e.preventDefault(); setPlaying(!playing); } };
  addEventListener('keydown', onKey);

  last = performance.now(); raf = requestAnimationFrame(tick);
  return { close: () => close(), get t() { return t; }, set t(v) { t = v; }, get playing() { return playing; }, total: TOTAL };
}

/* Want to get involved? Kumara is a story still being told: a note from Mystic, and a short form for artists who’d like to help.
   It goes to Supabase (kumara_artists: anyone may add, nobody can read from the browser). Forms on phones: no focus moved for them,
   errors glow and nudge, 16px fields, a Back button at every step. */
const CRAFTS = ['Illustration', 'Animation', 'Music', 'Voice', 'Writing', 'Film', 'Something else'];
function involve(story) {
  const v = document.createElement('div'); v.className = 'st-inv'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', 'Get involved');
  v.innerHTML = `<div class="si-scroll"><button class="si-back" type="button"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>Back</button>
    <div class="si-page si-note"><div class="si-letter"><i class="si-seal" aria-hidden="true">M</i>
      <h2>Help bring <em>Kumara</em> to life</h2>
      <p>Kumara’s story came to me in a burst of inspiration, through a number of profound and, in some cases, mystical experiences. I’m committed to bringing their story to life in whatever ways best honor the spirit in which it came to me.</p>
      <p>Right now I’m using AI to tell Kumara’s story and get it out into the world. But what I ultimately want is to support the work of real artists.</p>
      <p>If you’re one, and this story has spoken to you, I’d love to hear from you.</p>
      <p class="si-sign">Mystic</p></div>
      <div class="si-reply"><i class="si-tape" aria-hidden="true"></i><p class="si-rh">Write back</p>
      <form class="si-form" novalidate>
        <label class="si-f"><span>Your name</span><input name="name" maxlength="120" autocomplete="name" required><em class="si-err">Your name, please.</em></label>
        <label class="si-f"><span>Your email</span><input name="email" type="email" inputmode="email" maxlength="200" autocomplete="email" required><em class="si-err">An email I can reach you at, please.</em></label>
        <fieldset class="si-f"><legend>What do you make?</legend><div class="si-chips">${CRAFTS.map(c => `<button type="button" class="si-chip" aria-pressed="false">${c}</button>`).join('')}</div></fieldset>
        <label class="si-f"><span>Where can I see your work? <i>Optional</i></span><input name="link" maxlength="400" inputmode="url" autocomplete="url" placeholder="Your site, Instagram, a portfolio"></label>
        <label class="si-f"><span>Anything you’d like to tell me? <i>Optional</i></span><textarea name="note" rows="3" maxlength="4000" placeholder="What drew you in, or what you’d love to make"></textarea></label>
        <button class="si-go" type="submit">Count me in</button><p class="si-fail" hidden>That didn’t go through. Please try again in a moment.</p>
      </form></div>
    </div>
    <div class="si-page si-thanks" hidden><div class="si-letter"><i class="si-seal" aria-hidden="true">M</i>
      <h2>Thank <em>you.</em></h2>
      <p>Thank you so much for appreciating this story, and for wanting to be part of it.</p>
      <p>I may plan a Zoom call for everyone who reaches out. Either way, I’ll definitely keep you in the loop.</p>
      <p class="si-sign">Mystic</p>
      <button class="si-go si-done" type="button">Back to the story</button></div>
    </div></div>`;
  story.appendChild(v); requestAnimationFrame(() => v.classList.add('on'));
  const q = s => v.querySelector(s), form = q('.si-form');
  const shut = () => { v.classList.remove('on'); setTimeout(() => v.remove(), 400); };
  q('.si-back').onclick = shut; q('.si-done').onclick = shut;
  v.querySelectorAll('.si-chip').forEach(c => c.onclick = () => c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'));
  /* tapping a chip or the button while typing keeps the keyboard up */
  v.querySelectorAll('.si-chip,.si-go').forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));
  const bad = (f, on) => { const box = f.closest('.si-f'); box.classList.toggle('bad', on); if (on) { box.classList.remove('nudge'); void box.offsetWidth; box.classList.add('nudge'); } };
  form.querySelectorAll('input').forEach(i => i.addEventListener('input', () => bad(i, false)));
  form.onsubmit = async e => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(form)); Object.keys(d).forEach(k => d[k] = String(d[k]).trim());
    const okName = !!d.name, okMail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email);
    bad(form.name, !okName); bad(form.email, !okMail); if (!okName || !okMail) return;
    const go = q('.si-go'); go.disabled = true; go.textContent = 'Sending…'; q('.si-fail').hidden = true;
    try {
      const r = await fetch(`${SB_URL}/rest/v1/kumara_artists`, { method: 'POST', headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ name: d.name, email: d.email, crafts: [...v.querySelectorAll('.si-chip[aria-pressed="true"]')].map(c => c.textContent), link: d.link || null, note: d.note || null }) });
      if (!r.ok) throw new Error(r.status);
      if (document.activeElement) document.activeElement.blur();
      q('.si-note').hidden = true; q('.si-thanks').hidden = false; q('.si-scroll').scrollTop = 0;
    } catch (err) { console.error(err); go.disabled = false; go.textContent = 'Count me in'; q('.si-fail').hidden = false; }
  };
}
