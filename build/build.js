/* Build like a Mystic (working title). A few SCALE questions with Mystica, a free one-page snapshot and a next step,
   then $5 for five minutes more with her: a build path for their idea, and a companion to start the first step.
   Words here are drafts for Mystic to change. Forms on phones: no focus is ever moved for them, 16px+ fields,
   errors glow and nudge, and every step has a Back button. */
(() => {
const VERSION = 'b0.9';
const FN = 'https://gnxytgyakfpplgbwnbij.supabase.co/functions/v1/mystic-build';
const SB = 'https://gnxytgyakfpplgbwnbij.supabase.co', SB_KEY = 'sb_publishable_ZCNNbOQYQL9xx_wuzZUciA_BW7q6IH3';
const PAY = window.BUILD_PAY || '';                    // the $5 payment link (set in index.html)
const MLAM = 'https://marketlikeamystic.com/';
const MINUTES = 5;
const KEY = 'mm-build';
const app = document.getElementById('app');
const S = Object.assign({ at: 1, a: {}, snap: null, path: null, chat: [], left: 0, won: false, seen: false, paid: false }, JSON.parse(localStorage.getItem(KEY) || '{}'));
const keep = () => localStorage.setItem(KEY, JSON.stringify(S));
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const curly = s => String(s ?? '').replace(/(^|[\s(“])'/g, '$1‘').replace(/'/g, '’').replace(/(^|[\s(‘])"/g, '$1“').replace(/"/g, '”');
const STAR = '<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c.6 4.6 2.9 6.9 7.5 7.5-4.6.6-6.9 2.9-7.5 7.5-.6-4.6-2.9-6.9-7.5-7.5 4.6-.6 6.9-2.9 7.5-7.5z" fill="currentColor"/><circle cx="19.5" cy="18.5" r="1.4" fill="currentColor"/></svg>';
const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
async function ask(mode, extra = {}) {
  const r = await fetch(FN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode, a: { ...S.a, idea: [S.a.kind, S.a.idea].filter(Boolean).join(': ') }, ...extra }) });
  const j = await r.json(); if (!r.ok || j.error) throw new Error(j.error || r.status); return j;
}
/* a little tracking, never their words */
const ev = (name, props = {}) => { try { fetch(`${SB}/rest/v1/app_events`, { method: 'POST', headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ event: 'build_' + name, props, version: VERSION, device: /Mobi/.test(navigator.userAgent) ? 'phone' : 'desktop' }) }).catch(() => {}); } catch (e) {} };

/* ---------- the questions (SCALE: you, then them) ---------- */
const Q = [
  { k: 'kind', kick: 'Your idea', h: 'What’s the idea that won’t leave you <em>alone?</em>', mys: 'Hi, I’m Mystica. Tap the one that feels closest.',
    tiles: [['An app or a tool', '/img/lens.png', 'to see things differently'], ['A business', '/img/trees.webp', 'something that grows'], ['A creative project', '/img/river-flow.webp', 'something that wants to flow'], ['Something for my people', '/img/lake.webp', 'ripples that reach others']] },
  { k: 'idea', kick: 'Your idea', h: 'Which is closest to <em>yours?</em>', ph: 'My idea is…', need: 'Tell me a little about it, even one line.' },
  { k: 'now', kick: 'Where you are', h: 'Where are you with it <em>right now?</em>', chips: ['Just an idea, still in my head', 'I’ve sketched it out', 'I’ve started building it', 'It’s out there, but stuck'], ph: 'Where it’s at…' },
  { k: 'goal', kick: 'Where you’re going', h: 'A year from now, what would make you <em>proud?</em>', ph: 'People are…' },
  { k: 'who', kick: 'Who it’s for', h: 'Who is it <em>for?</em>', ph: 'People who…' },
  { k: 'want', kick: 'Where they’re going', h: 'What do they want <em>most?</em>', ph: 'They want…' },
];
const STEPS = Q.length;
/* the night sky behind everything: slow twinkling, now and then a shooting star */
(() => { const c = document.getElementById('sky'), x = c.getContext('2d'); let st = [], sh = null, w, h; const dpr = Math.min(2, devicePixelRatio || 1);
  const size = () => { w = c.width = innerWidth * dpr; h = c.height = innerHeight * dpr; st = Array.from({ length: Math.round(innerWidth * innerHeight / 2600) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: (Math.random() ** 3 * 1.6 + .3) * dpr, p: Math.random() * 6.3, s: .4 + Math.random() * 1.4, pk: Math.random() < .08 })); };
  size(); addEventListener('resize', size);
  const loop = tm => { x.clearRect(0, 0, w, h); const t = tm / 1000;
    for (const s of st) { const a = .35 + .65 * (.5 + .5 * Math.sin(t * s.s + s.p)); x.globalAlpha = a; x.fillStyle = s.pk ? '#ff8cc6' : '#fff6e8'; x.beginPath(); x.arc(s.x, s.y - (t * 3 * dpr * s.s) % h, s.r, 0, 6.3); x.fill(); if (s.y - (t * 3 * dpr * s.s) % h < 0) s.y += h; }
    if (!sh && Math.random() < .003) sh = { x: Math.random() * w * .7 + w * .3, y: Math.random() * h * .4, t: 0 };
    if (sh) { sh.t += .02; const L = 120 * dpr, px = sh.x - sh.t * 500 * dpr, py = sh.y + sh.t * 250 * dpr, g = x.createLinearGradient(px, py, px + L, py - L / 2); g.addColorStop(0, 'rgba(255,240,250,.9)'); g.addColorStop(1, 'rgba(255,240,250,0)');
      x.globalAlpha = 1 - sh.t; x.strokeStyle = g; x.lineWidth = 2 * dpr; x.beginPath(); x.moveTo(px, py); x.lineTo(px + L, py - L / 2); x.stroke(); if (sh.t >= 1) sh = null; }
    x.globalAlpha = 1; requestAnimationFrame(loop); };
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) requestAnimationFrame(loop);
})();
const CP = [[6, 20], [28, 8], [48, 22], [70, 10], [92, 22], [112, 12]];
const dots = i => `<svg class="cons" viewBox="0 0 118 30" aria-label="Question ${i + 1} of ${Q.length}">${CP.slice(1).map((p, j) => `<line x1="${CP[j][0]}" y1="${CP[j][1]}" x2="${p[0]}" y2="${p[1]}" class="${j < i ? 'lit' : ''}"/>`).join('')}${CP.map((p, j) => `<circle cx="${p[0]}" cy="${p[1]}" r="${j === i ? 4.2 : 3}" class="${j === i ? 'on' : j < i ? 'done' : ''}"/>`).join('')}</svg>`;
const mins = () => S.won ? `<span class="mins${S.left < 60 ? ' low' : ''}" aria-live="polite">${S.left > 0 ? mmss(S.left) : 'Time’s up'}</span>` : '';
const top = right => `<header class="top"><a class="brand" href="https://midlife-mystic.com/">Midlife <b>Mystic</b></a><span class="topr">${right || ''}${mins()}</span></header>`;
const ORB = '<i class="orb" aria-hidden="true"><b></b></i>';
const say = t => `<div class="mys">${ORB}<p class="typed" data-t="${esc(t)}"></p></div>`;
function typeOn() { app.querySelectorAll('.typed').forEach(p => { const t = p.dataset.t; let n = 0; p.textContent = ''; const go = () => { n += 2; p.textContent = t.slice(0, n); if (n < t.length) setTimeout(go, 18); }; setTimeout(go, 250); }); }
function sparkle(el) { const r = el.getBoundingClientRect(); const s = document.createElement('i'); s.className = 'spark'; s.textContent = '✦';
  s.style.left = (r.right - 30 - Math.random() * 60) + 'px'; s.style.top = (r.bottom - 22 + scrollY) + 'px'; s.style.setProperty('--dx', (Math.random() * 40 - 20) + 'px'); document.body.appendChild(s); setTimeout(() => s.remove(), 900); }
function flyStar(from) { const r = from.getBoundingClientRect(), c = document.querySelector('.cons circle.on')?.getBoundingClientRect(); if (!c) return;
  const s = document.createElement('i'); s.className = 'fly'; s.textContent = '✦'; s.style.left = (r.left + r.width / 2) + 'px'; s.style.top = (r.top + r.height / 2) + 'px'; document.body.appendChild(s);
  requestAnimationFrame(() => { s.style.transform = `translate(${c.left + c.width / 2 - r.left - r.width / 2}px, ${c.top + c.height / 2 - r.top - r.height / 2}px) scale(.5)`; s.style.opacity = '.2'; }); setTimeout(() => s.remove(), 750); }
const foot = (go, back = true, goLabel = 'Next') => `<nav class="foot">${back ? `<button class="btn back" type="button" data-a="back">${BACK}Back</button>` : ''}${go ? `<button class="btn go" type="button" data-a="${go}">${goLabel} ${ARROW}</button>` : ''}</nav>`;

function render() {
  keep(); window.scrollTo(0, 0);
  if (!S.won) game();
  else if (!S.seen) prize();
  else if (S.paid) paid();
  else if (S.at <= STEPS) question(S.at - 1);
  else if (!S.snap) making();
  else snapshot();
  typeOn(); runClock();
}

function welcome() {
  app.innerHTML = top() + `<section class="step hero">
    <div class="bigorb" aria-hidden="true"><b></b></div>
    <span class="kick">Build like a Mystic</span>
    <h1>Got an idea that won’t leave you <em>alone?</em></h1>
    <p class="scrawl">let’s give it room to breathe ↓</p>
    <p class="lede">Five questions with Mystica. Your idea becomes a little constellation: you, the people it’s for, and the line between you. Then your very next step. Free.</p>
    <p class="ver">${VERSION}</p></section>` + `<nav class="foot"><a class="btn back" href="https://midlife-mystic.com/">${BACK}Back</a><button class="btn go" type="button" data-a="start">Let’s go ${ARROW}</button></nav>`;
}

const MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
const canTalk = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
/* tap-first: answers to tap (Mystica fits them to what they’ve said); talking or typing only if they want */
/* ---------- first: skip a stone across the lake. Hold to wind up, drag to aim, let go on gold. Each skip wins a minute ---------- */
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five'];
function game() {
  app.innerHTML = `<section class="lake">
    <canvas id="pond" aria-hidden="true"></canvas>
    <div class="lake-top"><a class="brand" href="https://midlife-mystic.com/">Midlife <b>Mystic</b></a></div>
    <div class="lake-words"><h1>Skip a stone across the <em>lake.</em></h1>
      <ol class="how"></ol></div>
    <div class="score" aria-live="polite"></div>
    <div class="tapstone" aria-hidden="true"><span>press &amp; hold</span></div>
    <p class="ver lakever">${VERSION}</p>
    <button class="sr" type="button" data-a="throw">Skip the stone</button>
  </section>` + `<nav class="foot"><a class="btn back" href="https://midlife-mystic.com/">${BACK}Back</a></nav>`;
  const c = app.querySelector('#pond'), x = c.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
  const lbl = app.querySelector('.tapstone span'), how = app.querySelector('.how');
  const size = () => { c.width = innerWidth * dpr; c.height = innerHeight * dpr; }; size();
  const BASE = [[.5, .71], [.43, .63], [.55, .57], [.47, .505], [.53, .465]], HOME = [.5, .8], GOLD = [.74, .93], HOP = .42;
  const rings = [];
  let shake = 0, st = 'ready', hold0 = 0, x0 = 0, aim = 0, pow = 0, t0 = 0, n = 0, k = 5, path = BASE, wasGold = false;
  const power = tm => .5 - .5 * Math.cos((tm - hold0) / 1000 * Math.PI / .75);   // swells and eases back, over and over, while held
  const lineFor = a => BASE.map(([px, py], i) => [px + a * (i + 1) * .9 * (1 - i * .08), py]);
  const stoneAt = t => {
    const seg = Math.min(k - .001, t / HOP), i = Math.floor(seg), u = seg - i;
    const a = i === 0 ? HOME : path[i - 1], b = path[i];
    const y = a[1] + (b[1] - a[1]) * u - (.05 * (1 - i * .16)) * Math.sin(Math.PI * u);
    return [a[0] + (b[0] - a[0]) * u, y, 1 - (i + u) * .17];
  };
  const stone = (px, py, sc, glow) => { const W2 = c.width, H2 = c.height, r = 13 * sc * dpr;
    if (glow) { const g = x.createRadialGradient(px * W2, py * H2, 0, px * W2, py * H2, r * 4.5); g.addColorStop(0, `rgba(255,210,122,${.55 * glow})`); g.addColorStop(1, 'rgba(255,210,122,0)'); x.fillStyle = g; x.beginPath(); x.arc(px * W2, py * H2, r * 4.5, 0, 6.3); x.fill(); }
    x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(px * W2, py * H2 + r * 1.4, r, r * .35, 0, 0, 6.3); x.fill();
    const g = x.createRadialGradient(px * W2 - r * .4, py * H2 - r * .4, 1, px * W2, py * H2, r * 1.2); g.addColorStop(0, '#f3eadc'); g.addColorStop(1, '#7c7486');
    x.fillStyle = g; x.beginPath(); x.ellipse(px * W2, py * H2, r * 1.25, r * .8, -.2, 0, 6.3); x.fill(); };
  function frame(tm) {
    x.clearRect(0, 0, c.width, c.height); const W2 = c.width, H2 = c.height;
    for (const r of rings) { const age = (tm - r.t) / 1000; if (age > 2.2) continue; const rr = (12 + 120 * age) * r.s * dpr;
      x.strokeStyle = `rgba(255,240,250,${.8 * (1 - age / 2.2)})`; x.lineWidth = 2 * dpr; x.beginPath(); x.ellipse(r.x * W2, r.y * H2, rr, rr * .28, 0, 0, 6.3); x.stroke(); }
    if (st === 'ready') {
      const cx = HOME[0] * W2, cy = HOME[1] * H2, R = 46 * dpr, d = ((tm / 1000) % 2.2) / 1.6;   // a ghost ring fills on its own: holding does this
      x.lineWidth = 5 * dpr; x.lineCap = 'round'; x.strokeStyle = 'rgba(255,255,255,.16)'; x.beginPath(); x.arc(cx, cy, R, 0, 6.3); x.stroke();
      if (d < 1) { x.strokeStyle = `rgba(255,210,122,${.7 * (1 - d * .4)})`; x.beginPath(); x.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.min(1, d) * 6.283); x.stroke(); }
      stone(HOME[0], HOME[1] + .006 * Math.sin(tm / 300) - (shake > tm ? .012 * Math.abs(Math.sin((shake - tm) / 40)) : 0), 1.5, .5 + .3 * Math.sin(tm / 400));
    }
    if (st === 'hold') {
      pow = power(tm); const gold = pow >= GOLD[0] && pow <= GOLD[1], L = lineFor(aim);
      if (gold && !wasGold && navigator.vibrate) navigator.vibrate(8); wasGold = gold;
      L.forEach(([px, py], i) => {   // where it will skip: dotted landing marks that reach further the harder you wind up
        const on = i < 3 + (pow > .45) + (pow > GOLD[0] - .02);
        x.strokeStyle = `rgba(255,${gold ? 210 : 240},${gold ? 122 : 250},${on ? .75 - i * .1 : .14})`; x.lineWidth = 2.5 * dpr; x.setLineDash([4 * dpr, 4 * dpr]);
        x.beginPath(); x.ellipse(px * W2, py * H2, (26 - i * 3.5) * dpr, (8 - i * 1.1) * dpr, 0, 0, 6.3); x.stroke(); x.setLineDash([]); });
      const cx = HOME[0] * W2, cy = HOME[1] * H2, R = 46 * dpr;   // the wind-up ring: fills, with the gold sweet spot marked
      x.lineWidth = 6 * dpr; x.lineCap = 'round';
      x.strokeStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.arc(cx, cy, R, 0, 6.3); x.stroke();
      x.strokeStyle = 'rgba(255,210,122,.45)'; x.beginPath(); x.arc(cx, cy, R, -Math.PI / 2 + GOLD[0] * 6.283, -Math.PI / 2 + GOLD[1] * 6.283); x.stroke();
      x.strokeStyle = gold ? '#ffd27a' : '#fff'; x.beginPath(); x.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + pow * 6.283); x.stroke();
      stone(HOME[0] + aim * .4, HOME[1] + .01 * pow, 1.5 + .15 * pow, gold ? 1 : .2);
      lbl.textContent = gold ? 'let go!' : 'wait for gold…'; lbl.classList.toggle('gold', gold);
    }
    if (st === 'fly') {
      const t = Math.max(0, (tm - t0) / 1000), p = t < k * HOP ? stoneAt(t) : null, hit = Math.min(k, Math.floor(t / HOP));
      while (n < hit) { const [sx, sy] = path[n]; rings.push({ x: sx, y: sy, s: 1 - n * .17, t: tm }); n++; pop(n); }
      if (p) stone(p[0], p[1], p[2], 0);
      if (t > k * HOP + .3) { st = 'done'; landed(); }
    }
    if (app.querySelector('#pond') === c) requestAnimationFrame(frame);
  }
  function pop(m) {
    const sc = app.querySelector('.score'); sc.innerHTML = `<b>${m}</b><span>${m === 1 ? 'minute' : 'minutes'}</span>`; sc.classList.remove('bump'); void sc.offsetWidth; sc.classList.add('bump');
    if (navigator.vibrate) navigator.vibrate(12);
  }
  function landed() {
    if (k === 5 || game.tries >= 3) { S.won = true; S.skips = k; S.left = k * 60; ev('won', { skips: k }); setTimeout(render, 1300); return; }
    lbl.textContent = ''; how.innerHTML = `<li><b>${NUM[k][0].toUpperCase() + NUM[k].slice(1)} skips.</b> Hold longer and let go right on the gold for five.</li>`;
    app.querySelector('.lake-words').classList.remove('away');
    app.querySelector('.foot').innerHTML = `<a class="btn back" href="https://midlife-mystic.com/">${BACK}Back</a><button class="btn ghost" type="button" data-a="keep">Keep ${k}</button><button class="btn go" type="button" data-a="retry">Throw again</button>`;
    game.keep = () => { S.won = true; S.skips = k; S.left = k * 60; ev('won', { skips: k }); render(); };
    game.retry = () => { st = 'ready'; n = 0; app.querySelector('.score').innerHTML = ''; app.querySelector('.tapstone').classList.remove('gone'); lbl.textContent = 'press & hold';
      app.querySelector('.foot').innerHTML = `<a class="btn back" href="https://midlife-mystic.com/">${BACK}Back</a>`; };
  }
  const press = e => { if (st !== 'ready' || e.target.closest('a,button')) return; e.preventDefault(); st = 'hold'; hold0 = performance.now(); x0 = e.clientX; aim = 0; wasGold = false;
    app.querySelector('.lake-words').classList.add('away'); try { e.target.setPointerCapture(e.pointerId); } catch (_) {} };
  const move = e => { if (st === 'hold') aim = Math.max(-.1, Math.min(.1, (e.clientX - x0) / innerWidth * .5)); };
  const release = () => { if (st !== 'hold') return;
    if (performance.now() - hold0 < 350) { st = 'ready'; shake = performance.now() + 500; lbl.textContent = 'hold it down…'; lbl.classList.add('nudge'); setTimeout(() => lbl.classList.remove('nudge'), 500);
      if (navigator.vibrate) navigator.vibrate([10, 40, 10]); app.querySelector('.lake-words').classList.remove('away'); return; }
    const p = power(performance.now()), gold = p >= GOLD[0] && p <= GOLD[1];
    k = gold ? 5 : p > .55 || Math.abs(p - GOLD[0]) < .1 || Math.abs(p - GOLD[1]) < .06 ? 4 : 3;
    game.tries = (game.tries || 0) + 1; path = lineFor(aim); st = 'fly'; t0 = performance.now(); n = 0;
    app.querySelector('.tapstone').classList.add('gone'); ev('throw', { skips: k, try: game.tries }); };
  game.tries = 0;
  game.go = () => { if (st !== 'ready') return; hold0 = performance.now() - 650; st = 'hold'; release(); };   // keyboard: a fair throw
  const lake = app.querySelector('.lake');
  lake.addEventListener('pointerdown', press); lake.addEventListener('pointermove', move);
  lake.addEventListener('pointerup', release); lake.addEventListener('pointercancel', release);
  lake.addEventListener('contextmenu', e => e.preventDefault());
  requestAnimationFrame(frame);
}
function prize() {
  const k = S.skips || 5, w = NUM[k];
  app.innerHTML = top() + `<section class="step prize">
    <div class="bigorb" aria-hidden="true"><b></b></div>
    <span class="kick">${w[0].toUpperCase() + w.slice(1)} skips!</span>
    <h1>You won ${w} minutes with <em>Mystica.</em></h1>
    <p class="lede">She’ll help you build the idea that won’t leave you alone.</p>
  </section>` + `<nav class="foot"><button class="btn back" type="button" data-a="again">${BACK}Back</button><button class="btn go" type="button" data-a="spend">Let’s go ${ARROW}</button></nav>`;
}
function question(i) {
  const q = Q[i], v = S.a[q.k] || '', own = S.own === q.k;
  app.innerHTML = top(dots(i)) + `<section class="step">
    ${i === 0 ? say(q.mys).replace('class="mys"', 'class="mys first"') : ''}<span class="kick">${q.kick}</span><h2>${q.h}</h2>
    ${q.tiles ? `<div class="tiles">${q.tiles.map(([t, img, sub]) => `<button type="button" class="tile${t === v ? ' on' : ''}" data-pick="${esc(t)}" style="--img:url('${img}')"><b>${t}</b><small>${sub}</small></button>`).join('')}</div>`
      : `<div class="picks" aria-live="polite">${opts(q) ? picks(q, v) : '<p class="shimmer"></p><p class="shimmer"></p><p class="shimmer"></p>'}</div>`}
    <div class="mine"${own ? '' : ' hidden'}>
      ${canTalk ? `<button class="mic" type="button" data-a="mic">${MIC}<span>Say it</span></button>` : ''}
      <label class="field"><textarea rows="3" maxlength="600" placeholder="${esc(canTalk ? 'or type it here' : q.ph)}" aria-label="${esc(q.kick)}">${esc(own ? v : '')}</textarea></label>
      <p class="note"></p></div>
    ${own || q.tiles ? '' : `<button class="other" type="button" data-a="own">Something else? Say it your way</button>`}
  </section>` + foot(own ? 'next' : null);
  const ta = app.querySelector('textarea');
  ta.addEventListener('input', () => { if (Math.random() < .35) sparkle(ta); app.querySelector('.field').classList.remove('bad'); app.querySelector('.note').classList.remove('on'); });
  app.querySelectorAll('.pick,.tile,.mic,.other,.btn').forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));
  if (!q.tiles && !opts(q)) loadOpts(i);
}
const optKey = q => q.k + '|' + Q.slice(0, Q.indexOf(q)).map(x => S.a[x.k] || '').join('|');
const opts = q => q.chips || (S.opts && S.opts[optKey(q)]);
const picks = (q, v) => opts(q).map(o => `<button type="button" class="pick${o === v ? ' on' : ''}" data-pick="${esc(o)}">${esc(o)}</button>`).join('');
async function loadOpts(i) {
  const q = Q[i], key = optKey(q);
  try {
    const { options } = await ask('nudge', { q: q.k === 'idea' ? `What kind of ${S.a.kind?.toLowerCase()} is it? (offer four vivid, specific, honestly different ideas of that kind that a person in midlife might be quietly dreaming of building, each starting with what it does, under 10 words, with a little whimsy)` : q.h.replace(/<[^>]+>/g, '') + ' (offer four)' });
    S.opts = S.opts || {}; S.opts[key] = (options || []).slice(0, 4).map(curly); keep();
  } catch (e) { S.own = q.k; }
  if (S.at - 1 === i) { question(i); typeOn(); }
}
let rec = null;
function listen() {
  const b = app.querySelector('.mic'), ta = app.querySelector('textarea');
  if (rec) { rec.stop(); return; }
  const R = window.SpeechRecognition || window.webkitSpeechRecognition; rec = new R(); rec.lang = 'en-US'; rec.interimResults = true; rec.continuous = true;
  const base = ta.value ? ta.value.trim() + ' ' : '';
  rec.onresult = e => { ta.value = base + [...e.results].map(r => r[0].transcript).join(''); if (Math.random() < .5) sparkle(ta); };
  rec.onend = () => { rec = null; b.classList.remove('on'); b.lastChild.textContent = 'Say more'; };
  rec.onerror = () => { rec = null; b.classList.remove('on'); };
  b.classList.add('on'); b.lastChild.textContent = 'Listening… tap to stop'; rec.start(); ev('mic');
}
function readQ(i) {
  const q = Q[i], ta = app.querySelector('textarea');
  if (ta && S.own === q.k) S.a[q.k] = ta.value.trim();
  return S.a[q.k] || '';
}
function advance(i) { document.activeElement?.blur(); ev('answered', { q: Q[i].k }); if (rec) rec.stop(); S.own = null; S.at++; if (S.at > STEPS) S.snap = null; setTimeout(render, 420); }

function making() {
  app.innerHTML = top() + `<section class="step making"><div><svg class="drawing" viewBox="0 0 200 120" aria-hidden="true"><path d="M20 90 L60 40 L100 70 L140 25 L180 60"/>${[[20, 90], [60, 40], [100, 70], [140, 25], [180, 60]].map(([x, y], j) => `<circle cx="${x}" cy="${y}" r="4" style="animation-delay:${j * .35}s"/>`).join('')}</svg><p>Reading what you shared…</p></div></section>` + foot(null);
  const lines = ['Reading what you shared…', 'Connecting your star to theirs…', 'Finding the heart of it…', 'Looking for your next step…'], p = app.querySelector('.making p'); let n = 0;
  const tick = setInterval(() => { p.style.opacity = 0; setTimeout(() => { p.textContent = lines[++n % lines.length]; p.style.opacity = 1; }, 400); }, 2200);
  ask('snapshot').then(j => { S.snap = j; ev('snapshot'); }).catch(() => { S.snapErr = true; })
    .finally(() => { clearInterval(tick); if (!S.snap) { app.querySelector('.making p').innerHTML = 'Mystica couldn’t finish just now.<br><button class="help" type="button" data-a="retry">Try again</button>'; return; } render(); });
}

const snapCard = s => `<article class="snap">
    <span class="kick">Your constellation</span><h2>${esc(curly(s.title))}</h2><p class="line">${esc(curly(s.line))}</p>
    <div class="sky2">
      <svg viewBox="0 0 320 150" aria-hidden="true"><path class="bridge-line" d="M52 92 C 120 10, 200 10, 268 92"/><circle class="pulse" r="5"><animateMotion dur="3.2s" repeatCount="indefinite" path="M52 92 C 120 10, 200 10, 268 92"/></circle>
        <circle cx="52" cy="92" r="16" class="you"/><circle cx="268" cy="92" r="16" class="them"/></svg>
      <section class="pt you"><h3>You</h3><p>${esc(curly(s.you?.now))}</p><p class="to">→ ${esc(curly(s.you?.next))}</p></section>
      <section class="pt them"><h3>Them</h3><p>${esc(curly(s.them?.now))}</p><p class="to">→ ${esc(curly(s.them?.want))}</p></section>
    </div>
    <p class="bridge"><span>the line between you</span>${esc(curly(s.bridge))}</p>
    <div class="next"><i class="tape"></i><h3>your next step</h3><p>${esc(curly(s.step))}</p></div>
    <p class="cheer">${esc(curly(s.cheer))} <span>— Mystica</span></p></article>`;

function snapshot() {
  app.innerHTML = top() + `<section class="step">
    ${snapCard(S.snap)}
    ${S.email ? `<button class="btn go wide" type="button" data-a="tomys">Back to Mystica ${ARROW}</button>` : `<form class="offer save" novalidate>
      <svg class="glass" viewBox="0 0 40 60" aria-hidden="true"><path class="frame" d="M6 4h28M6 56h28M9 4c0 14 22 18 22 26S9 42 9 56M31 4c0 14-22 18-22 26s22 12 22 26"/><path class="sandT" d="M12 12h16c-2 6-6 9-8 12-2-3-6-6-8-12z"/><path class="sandB" d="M11 54h18c-2-6-6-8-9-10-3 2-7 4-9 10z"/><line class="drip" x1="20" y1="28" x2="20" y2="46"/></svg>
      <span class="kick">Want five more minutes?</span>
      <h2>They’re yours, <em>free.</em></h2>
      <ul><li>Your step-by-step build path, made for this idea</li><li>Mystica beside you to start step one, right now</li><li>Plus Mystic’s free mini course, by email</li></ul>
      <label class="field"><input type="email" inputmode="email" autocomplete="email" placeholder="Your email" aria-label="Your email"></label><p class="note"></p>
      <button class="btn go" type="submit">Give me five more minutes ${ARROW}</button>
      <small>No password. Unsubscribe anytime.</small>
    </form>`}
  </section>` + foot(null);
  if (app.querySelector('.save')) app.querySelector('.save').onsubmit = saveSnap;
  app.querySelectorAll('.save .btn').forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));
  ev('offer_seen');
}
async function saveSnap(e) {
  e.preventDefault(); const f = e.target, inp = f.querySelector('input'), note = f.querySelector('.note'), v = inp.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { const fl = f.querySelector('.field'); fl.classList.remove('bad'); void fl.offsetWidth; fl.classList.add('bad'); note.textContent = 'That email doesn’t look quite right.'; note.classList.add('on'); return; }
  const btn = f.querySelector('.btn.go'); btn.disabled = true; btn.textContent = 'One moment…';
  const d = new FormData(); d.append('email_address', v); d.append('fields[signup_source]', 'mm_build'); const url = 'https://app.kit.com/forms/10309781/subscriptions';
  fetch(url, { method: 'POST', headers: { Accept: 'application/json' }, body: d }).catch(() => fetch(url, { method: 'POST', mode: 'no-cors', body: d })).catch(() => {});
  fetch(`${SB}/rest/v1/build_snapshots`, { method: 'POST', headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ email: v, snapshot: S.snap }) }).catch(() => {});
  document.activeElement?.blur(); S.email = v; S.left += MINUTES * 60; S.paid = true; ev('email_minutes'); render();
}

/* ---------- paid: five minutes with Mystica ---------- */
let clock = 0, lastAct = Date.now(), busy = false;
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function paid() {
  const out = S.left <= 0;
  app.innerHTML = top() + `<section class="step">
    <span class="kick">Your build path</span><h2>${esc(curly(S.snap?.title || 'Your idea'))}</h2>
    <div class="path">${S.path ? S.path.map(p => `<article><h3>${esc(curly(p.name))}</h3><p>${esc(curly(p.why))}</p><p class="do">${esc(curly(p.do))}</p>${out ? '' : `<button class="ask" type="button" data-ask="${esc(curly(p.name))}">Start this with Mystica</button>`}</article>`).join('')
      : say('Mapping your path from where you are to where you want to go…')}</div>
    <span class="kick">Mystica</span>
    <div class="chat">${S.chat.map(m => `<p class="m ${m.role === 'assistant' ? 'her' : 'me'}">${esc(m.text)}</p>`).join('') || `<p class="m her">Your path is ready. Which step do you want to start on?</p>`}</div>
    ${out ? `<div class="out"><span class="kick">Time’s up, for now</span><h2>Keep going with <em>Mystica?</em></h2>
        <p>Five more minutes is $5. Or have her beside you all year: Market like a Mystic comes with a full year of Mystica, for everything you build next.</p>
        <button class="btn go" type="button" data-a="pay">Five more minutes · $5 ${ARROW}</button>
        <a class="btn year" href="${MLAM}">A year with Mystica</a></div>`
      : `<div class="chips opts"></div><div class="ask-row"><label class="field"><textarea rows="1" maxlength="800" placeholder="Ask Mystica anything about building it" aria-label="Ask Mystica"></textarea></label><button class="send" type="button" data-a="send" aria-label="Send">${ARROW}</button></div>`}
    <p class="ver">${VERSION}</p></section>` + `<nav class="foot"><button class="btn back" type="button" data-a="tosnap">${BACK}My snapshot</button></nav>`;
  app.querySelectorAll('.send,.ask,.chip').forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));
  if (!S.path) ask('path', { snapshot: S.snap }).then(j => { S.path = j.steps || []; ev('path'); render(); }).catch(() => {});
}
/* the minutes run while they’re answering or talking with Mystica (never while she’s writing their snapshot) */
function runClock() { clearInterval(clock); if (S.won && S.seen && S.left > 0 && (S.paid || S.at <= STEPS)) clock = setInterval(tickClock, 1000); }
/* the minutes count while they’re here and engaged (or Mystica is answering); they rest when the page is away or idle */
function tickClock() {
  if (document.hidden || (!busy && Date.now() - lastAct > 45000)) return;
  S.left = Math.max(0, S.left - 1); keep();
  const el = app.querySelector('.mins'); if (el) { el.textContent = S.left > 0 ? mmss(S.left) : 'Time’s up'; el.classList.toggle('low', S.left < 60); }
  if (S.left <= 0 && !busy) { clearInterval(clock); ev('minutes_out', { paid: !!S.paidId }); if (S.paid) render(); }
}
['pointerdown', 'keydown', 'scroll'].forEach(e => addEventListener(e, () => lastAct = Date.now(), { passive: true }));
async function send(text) {
  if (!text || busy || S.left <= 0) return;
  busy = true; S.chat.push({ role: 'user', text }); const chat = app.querySelector('.chat');
  chat.insertAdjacentHTML('beforeend', `<p class="m me">${esc(text)}</p><p class="m her dots">· · ·</p>`); chat.lastElementChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  try {
    const j = await ask('coach', { snapshot: S.snap, path: S.path, messages: S.chat });
    S.chat.push({ role: 'assistant', text: curly(j.say) }); chat.lastElementChild.className = 'm her'; chat.lastElementChild.textContent = curly(j.say);
    app.querySelector('.opts').innerHTML = (j.options || []).slice(0, 3).map(o => `<button type="button" class="chip" data-opt="${esc(curly(o))}">${esc(curly(o))}</button>`).join('');
    app.querySelectorAll('.opts .chip').forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));
  } catch (e) { chat.lastElementChild.textContent = 'I lost the thread for a second. Try again?'; S.chat.pop(); }
  busy = false; keep(); if (S.left <= 0) render();
}

/* ---------- taps ---------- */
app.addEventListener('click', e => {
  const pk = e.target.closest('[data-pick]'); if (pk) { const r = pk.getBoundingClientRect(), rp = document.createElement('i'); rp.className = 'ripple'; rp.style.left = (e.clientX - r.left) + 'px'; rp.style.top = (e.clientY - r.top) + 'px'; pk.appendChild(rp); app.querySelectorAll('.pick').forEach(x => x.classList.toggle('on', x === pk)); S.a[Q[S.at - 1].k] = pk.dataset.pick; flyStar(pk); return advance(S.at - 1); }
  const c = e.target.closest('[data-chip]'); if (c) { const on = !c.classList.contains('on'); app.querySelectorAll('.chip').forEach(x => x.classList.remove('on')); c.classList.toggle('on', on); return; }
  const idea = e.target.closest('[data-idea]'); if (idea) { const ta = app.querySelector('textarea'); ta.value = idea.dataset.idea; const f = app.querySelector('.field'); f.classList.remove('glow'); void f.offsetWidth; f.classList.add('glow'); return; }
  const opt = e.target.closest('[data-opt]'); if (opt) return send(opt.dataset.opt);
  const st = e.target.closest('[data-ask]'); if (st) return send(`Help me start “${st.dataset.ask}”.`);
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
  if (a === 'start') { S.at = 1; ev('start'); return render(); }
  if (a === 'back' && S.at <= 1 && !S.paid) { S.seen = false; return render(); }
  if (a === 'back') { if (S.at > 0 && S.at <= STEPS) readQ(S.at - 1); if (rec) rec.stop(); S.own = null; S.at = Math.max(1, S.at - 1); if (S.at <= STEPS) S.snap = S.snap; return render(); }
  if (a === 'throw') return game.go && game.go();
  if (a === 'retry') return game.retry && game.retry();
  if (a === 'keep') return game.keep && game.keep();
  if (a === 'again') { S.won = false; S.left = 0; return render(); }
  if (a === 'spend') { S.seen = true; S.at = 1; ev('spend'); return render(); }
  if (a === 'mic') return listen();
  if (a === 'own') { S.own = Q[S.at - 1].k; question(S.at - 1); typeOn(); return; }
  if (a === 'next') {
    const i = S.at - 1, v = readQ(i);
    if (!v) { const f = app.querySelector('.field'); f.classList.remove('bad'); void f.offsetWidth; f.classList.add('bad'); const n = app.querySelector('.note'); n.textContent = Q[i].need || 'A few words is plenty.'; n.classList.add('on'); return; }
    flyStar(app.querySelector('.field')); return advance(i);
  }
  if (a === 'retry') return making();
  if (a === 'pay') { ev('pay_tap'); if (!PAY) { alert('The $5 link isn’t set up yet.'); return; } location.href = PAY; return; }
  if (a === 'send') { const ta = app.querySelector('.ask-row textarea'); const t = ta.value.trim(); ta.value = ''; return send(t); }
  if (a === 'tosnap') { S.paid = false; S.at = STEPS + 1; return render(); }
  if (a === 'tomys') { S.paid = true; return render(); }
});

/* back from Stripe: ?paid=<checkout session> unlocks the five minutes (a server check comes before this goes live) */
const qs = new URLSearchParams(location.search);
if (qs.get('paid') && S.snap) { if (S.paidId !== qs.get('paid')) { S.paidId = qs.get('paid'); S.left += MINUTES * 60; ev('paid'); } S.paid = true; history.replaceState(null, '', location.pathname); }
if (qs.has('reset')) { localStorage.removeItem(KEY); location.replace(location.pathname); }
else render();
})();
