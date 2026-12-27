/* Build like a Mystic (working title). A few SCALE questions with Mystica, a free one-page snapshot and a next step,
   then $5 for five minutes more with her: a build path for their idea, and a companion to start the first step.
   Words here are drafts for Mystic to change. Forms on phones: no focus is ever moved for them, 16px+ fields,
   errors glow and nudge, and every step has a Back button. */
(() => {
const VERSION = '0.152';
/* Mystica herself (the conversation engine, the shared balance of minutes, her clock, paying and the mic) lives in the
   shared core, /mystica-core/core.js, the same one the Mystic Method app uses. This page is her full builder flow and its look. */
const MC = window.MysticaCore;
const SB = 'https://gnxytgyakfpplgbwnbij.supabase.co', SB_KEY = 'sb_publishable_ZCNNbOQYQL9xx_wuzZUciA_BW7q6IH3';
const MLAM = 'https://marketlikeamystic.com/';
const MINUTES = MC.config.freeMinutes, PAID_MINUTES = MC.config.paidMinutes;   // three for winning Starskip, twenty-five for $5
const KEY = 'mm-build';
const app = document.getElementById('app');
const S = Object.assign({ at: 1, a: {}, snap: null, path: null, chat: [], left: 0, won: false, seen: false, paid: false }, JSON.parse(localStorage.getItem(KEY) || '{}'));
const keep = () => localStorage.setItem(KEY, JSON.stringify(S));
MC.balance.attach(S, keep);   // her minutes are the shared balance: the core reads and writes them here, and they’re saved with the rest
/* where they came from, first touch only: the campaign and source from the link (?utm_campaign=…&utm_source=…), else the app whose in-app browser opened it (TikTok, Instagram, Threads), else the site that sent them */
if (!S.src) { const u = new URLSearchParams(location.search), r = document.referrer && new URL(document.referrer).hostname;
  S.src = { c: (u.get('utm_campaign') || '').slice(0, 60), s: (u.get('utm_source') || (/musical_ly|Bytedance|TikTok/i.test(navigator.userAgent) ? 'tiktok' : /Instagram/.test(navigator.userAgent) ? 'instagram' : /Barcelona|Threads/.test(navigator.userAgent) ? 'threads' : '') || (r && r !== location.hostname ? r : '') || 'direct').slice(0, 60) }; keep(); }
/* a few things about who they are, for their Kit profile (choices they tapped, never their written words) */
const profile = () => ({ mystica_door: S.a.door === 'have' ? 'Doing more with what I’ve built' : S.a.door === 'new' ? 'Something new I’m dreaming up' : '', mystica_built: S.a.kind || '', campaign: S.src.c, traffic_source: S.src.s });
const { esc, curly, mmss } = MC;
const STAR = '<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c.6 4.6 2.9 6.9 7.5 7.5-4.6.6-6.9 2.9-7.5 7.5-.6-4.6-2.9-6.9-7.5-7.5 4.6-.6 6.9-2.9 7.5-7.5z" fill="currentColor"/><circle cx="19.5" cy="18.5" r="1.4" fill="currentColor"/></svg>';
const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
const theirs = () => ({ ...S.a, idea: [S.a.kind, S.a.idea].filter(Boolean).join(': ') });
const ask = (mode, extra = {}) => MC.ask(mode, { a: theirs(), ...extra });
/* a little tracking, never their words. Mystic’s own phones and browsers carry mm-me=1 (?me sets it, ?me=0 clears it, and an admin
   signed in on the app or the Meadow sets it), so his test visits are marked me:true and reports leave them out */
try { const m = new URLSearchParams(location.search).get('me'); if (m === '0') localStorage.removeItem('mm-me'); else if (m !== null) localStorage.setItem('mm-me', '1'); } catch (e) {}
const isMe = () => { try { return localStorage.getItem('mm-me') === '1'; } catch (e) { return false; } };
const ev = (name, props = {}) => { phEv(name, props); try { fetch(`${SB}/rest/v1/app_events`, { method: 'POST', headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ visit: S.vid || (S.vid = Math.random().toString(36).slice(2, 12), keep(), S.vid), event: 'build_' + name, props: { ...props, c: S.src?.c || undefined, s: S.src?.s, me: isMe() || undefined }, version: VERSION, device: /Mobi/.test(navigator.userAgent) ? 'phone' : 'desktop' }) }).catch(() => {}); } catch (e) {} };
/* the same events go to PostHog too (cookieless until they say yes on the consent card), without any Stripe session id */
const phEv = (name, props) => { try { if (window.posthog && window.posthog.capture) { const { sid, ...p } = props || {}; window.posthog.capture('build_' + name, { ...p, build_version: VERSION }); } } catch (e) {} };

/* ---------- the questions (SCALE: you, then them) ---------- */
/* the first door: something they already do, or something new (draft words: Mystic shapes these) */
const DOOR = { k: 'door', kick: 'Where you’re starting', h: 'What’s calling you <em>today?</em>',
  tiles: [['Doing more with what I’ve built', 'sprout'], ['Something new I’m dreaming up', 'brush']] };
/* already accomplished, excited to do more: the Market like a Mystic person */
const QH = [DOOR,
  { k: 'kind', kick: 'Your work', h: 'What have you <em>built?</em>', tiles: [['A business', 'sprout'], ['A creative practice', 'brush'], ['A service', 'heart'], ['A product or brand', 'tool']] },
  { k: 'now', kick: 'Where you are', h: 'Where are you with it <em>right now?</em>', chips: ['I’m running on empty', 'I’ve outgrown what I built', 'I’m at a turning point', 'I’m on the verge of something big'], ph: 'Where I am…' },
  { k: 'goal', kick: 'Where you’re going', h: 'If anything were possible, where would it be in <em>5 months?</em>', chips: ['I feel energized again', 'I have a new direction I’m excited about', 'I’ve made real progress in a new direction', 'I’ve launched something major'], ph: 'In five months…',
    by: {   // options that rise from where they said they are, as bold as “anything is possible” (draft words)
      'I’m running on empty': ['I love my work again, and I’m full of energy', 'It runs on my terms, without burning me out', 'I’m making more while working less', 'I’m thriving and it shows in everything I do'],
      'I’ve outgrown what I built': ['I’ve stepped into the bigger work I’m meant for', 'I’ve rebuilt it around who I am now', 'I’ve launched my next chapter, and it’s flying', 'My work reaches far more people than ever'],
      'I’m at a turning point': ['I’ve made the bold move, and it’s paying off', 'I know exactly where I’m going, and I’m on my way', 'I’ve launched something new I’m proud of', 'I’m living the change I’ve been dreaming of'],
      'I’m on the verge of something big': ['I’ve launched and it’s having a massive impact', 'It’s taken off beyond what I imagined', 'People everywhere are talking about my work', 'I’m leading something that’s changing lives'] } },
  { k: 'detail', kick: 'Where you’re going', h: '“{g}.” Tell me what that looks like, in <em>detail.</em>', open: true, ph: 'Describe it…', need: 'Describe it in a line or two, any way you like.' },
  { k: 'feel', kick: 'How it feels', h: 'Picture yourself already there. How does it <em>feel?</em>', reflect: true, ph: 'It feels…' },
  { k: 'felt', kick: 'How it feels', h: '“{f}.” Say more. What’s it like to be <em>there?</em>', open: true, ph: 'It feels…', need: 'Say it any way you like, a line or two.' },
  { k: 'why', kick: 'Why now', h: 'Why is now the time for <em>this?</em>', ph: 'Now is the time because…' },
  { k: 'pname', kick: 'Your ideal customer', h: 'Picture one person you love <em>serving.</em>', persona: 'name', need: 'Give them a name. Any name you like.' },
  { k: 'pface', kick: 'Your ideal customer', h: 'Now give {n} a <em>face.</em>', persona: 'face' },
  { k: 'who', kick: 'Your ideal customer', h: 'What’s life like for {n} <em>right now?</em>', ph: '{n} is…' },
  { k: 'want', kick: 'Where they’re going', h: 'What does {n} want <em>most?</em>', ph: '{n} wants…' },
  { k: 'future', kick: 'The future you', h: 'Describe the you who’s already <em>living it.</em>', ph: 'I’m…' },
];
const QN = [DOOR,
  { k: 'kind', kick: 'Your idea', h: 'What’s the idea that won’t stop <em>calling you?</em>',
    tiles: [['An app or a tool', 'tool'], ['A business', 'sprout'], ['A creative project', 'brush'], ['A\u00a0movement', 'heart']] },
  { k: 'idea', kick: 'Your idea', h: 'Which is closest to <em>yours?</em>', ph: 'My idea is…', need: 'Tell me a little about it, even one line.' },
  { k: 'now', kick: 'Where you are', h: 'Where are you with it <em>right now?</em>', chips: ['Just an idea, still in my head', 'I’ve sketched it out', 'I’ve started building it', 'It’s out there, and ready to grow'], ph: 'Where it’s at…' },
  { k: 'goal', kick: 'Where you’re going', h: 'If anything were possible, where would it be in <em>5 months?</em>', chips: ['I’ve shaped it into something real', 'I’ve shared it with the first people', 'People are using it and loving it', 'It’s growing beyond what I imagined'], ph: 'In five months…',
    by: {   // draft words
      'Just an idea, still in my head': ['It’s real, and the first people are trying it', 'The first people already love it', 'I’ve launched it and it’s working', 'It’s growing faster than I imagined'],
      'I’ve sketched it out': ['I’ve built it and people are using it', 'My first customers are telling their friends', 'I’ve launched and it’s taking off', 'It’s becoming my main thing'],
      'I’ve started building it': ['I’ve launched it to the world', 'People are using it and loving it', 'It pays for itself and keeps growing', 'It’s bigger than I ever imagined'],
      'It’s out there, and ready to grow': ['It’s grown many times over', 'It’s having a massive impact on people’s lives', 'It supports me and a growing team', 'It’s the go-to in its space'] } },
  { k: 'detail', kick: 'Where you’re going', h: '“{g}.” Tell me what that looks like, in <em>detail.</em>', open: true, ph: 'Describe it…', need: 'Describe it in a line or two, any way you like.' },
  { k: 'feel', kick: 'How it feels', h: 'Picture yourself already there. How does it <em>feel?</em>', reflect: true, ph: 'It feels…' },
  { k: 'felt', kick: 'How it feels', h: '“{f}.” Say more. What’s it like to be <em>there?</em>', open: true, ph: 'It feels…', need: 'Say it any way you like, a line or two.' },
  { k: 'why', kick: 'Why now', h: 'Why is now the time for <em>this?</em>', ph: 'Now is the time because…' },
  { k: 'pname', kick: 'Your ideal customer', h: 'Let’s dream up one person you’d love to build this <em>for.</em>', persona: 'name', need: 'Give them a name. Any name you like.' },
  { k: 'pface', kick: 'Your ideal customer', h: 'Now give {n} a <em>face.</em>', persona: 'face' },
  { k: 'who', kick: 'Your ideal customer', h: 'What’s life like for {n} <em>right now?</em>', ph: '{n} is…' },
  { k: 'want', kick: 'Where they’re going', h: 'What does {n} want <em>most?</em>', ph: '{n} wants…' },
];
let Q = QN; const syncQ = () => { Q = S.a.door === 'have' ? QH : QN; };
const STEPS = QN.length;
/* the imagined person’s name, dropped into the questions about them */
const nm = t => String(t || '').replace(/\{n\}/g, esc(S.a.pname || 'them')).replace(/\{g\}/g, esc(String(S.a.goal || '').replace(/[.!]+$/, ''))).replace(/\{f\}/g, esc(String(S.a.feel || '').replace(/[.!]+$/, '')));
/* their face: the Meadow’s avatar maker, shared files (/learn/avatar-kit.js and /learn/avatar.js) */
let pfMods = null; const pfLoad = () => pfMods || (pfMods = Promise.all([import('/learn/avatar-kit.js?v=5'), import('/learn/avatar.js?v=2')]).then(([k, m]) => ({ k, m })));
const pfDraw = (k, m, x) => m.avatarSvg(k.face(x));
setTimeout(() => { if (window.requestIdleCallback) requestIdleCallback(() => pfLoad().catch(() => {})); else pfLoad().catch(() => {}); }, 2500);
const NAMES = ['Maya', 'Rosa', 'Dev', 'Grace', 'Marcus', 'Lena', 'Sam', 'Priya', 'Joe', 'Inés', 'Kofi', 'Ruth', 'Theo', 'Ana', 'Hiro', 'Nora', 'Leo', 'June'];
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
const CP = [[4, 20], [14.8, 9], [25.6, 22], [36.4, 10], [47.2, 22], [58, 10], [68.8, 22], [79.6, 10], [90.4, 22], [101.2, 10], [112, 16]];
const dots = i => `<svg class="cons" viewBox="0 0 118 30" aria-label="Question ${i + 1} of ${Q.length}">${CP.slice(1).map((p, j) => `<line x1="${CP[j][0]}" y1="${CP[j][1]}" x2="${p[0]}" y2="${p[1]}" class="${j < i ? 'lit' : ''}"/>`).join('')}${CP.map((p, j) => `<circle cx="${p[0]}" cy="${p[1]}" r="${j === i ? 4.2 : 3}" class="${j === i ? 'on' : j < i ? 'done' : ''}"/>`).join('')}</svg>`;
const mins = () => S.won ? `<span class="mins${S.left < 60 ? ' low' : ''}" aria-live="polite" style="--p:${Math.max(0, Math.min(1, S.left / ((S.cap || S.left) || 1)))}">${S.left > 0 ? mmss(S.left) : 'Time’s up'}</span>` : '';
const top = right => `<header class="top"><a class="brand" href="https://midlife-mystic.com/">${LOGO}</a><span class="topr">${right || ''}${mins()}</span></header>`;
const ORB = '<i class="orb" aria-hidden="true"><b></b></i>';
const say = t => `<div class="mys">${ORB}<p class="typed" data-t="${esc(t)}"></p></div>`;
function typeOn() { app.querySelectorAll('.typed').forEach(p => { const t = p.dataset.t; let n = 0; p.textContent = ''; const go = () => { n += 2; p.textContent = t.slice(0, n); if (n < t.length) setTimeout(go, 18); }; setTimeout(go, 250); }); }
function sparkle(el) { const r = el.getBoundingClientRect(); const s = document.createElement('i'); s.className = 'spark'; s.textContent = '✦';
  s.style.left = (r.right - 30 - Math.random() * 60) + 'px'; s.style.top = (r.bottom - 22 + scrollY) + 'px'; s.style.setProperty('--dx', (Math.random() * 40 - 20) + 'px'); document.body.appendChild(s); setTimeout(() => s.remove(), 900); }
function flyStar(from) { const r = from.getBoundingClientRect(), c = document.querySelector('.cons circle.on')?.getBoundingClientRect(); if (!c) return;
  const s = document.createElement('i'); s.className = 'fly'; s.textContent = '✦'; s.style.left = (r.left + r.width / 2) + 'px'; s.style.top = (r.top + r.height / 2) + 'px'; document.body.appendChild(s);
  requestAnimationFrame(() => { s.style.transform = `translate(${c.left + c.width / 2 - r.left - r.width / 2}px, ${c.top + c.height / 2 - r.top - r.height / 2}px) scale(.5)`; s.style.opacity = '.2'; }); setTimeout(() => s.remove(), 750); }
const foot = (go, back = true, goLabel = 'Next') => `<nav class="foot">${back ? `<button class="btn back" type="button" data-a="back">${BACK}Back</button>` : ''}${go ? `<button class="btn go" type="button" data-a="${go}">${goLabel} ${ARROW}</button>` : ''}</nav>`;

const CALL = (() => { const d = document.createElement('div'); d.id = 'call'; d.setAttribute('aria-hidden', 'true');
  d.innerHTML = '<video src="/img/mystica-call.mp4" poster="/img/mystica-call.webp" muted loop playsinline preload="auto"></video><i class="shade"></i>'; document.body.prepend(d); return d; })();
/* Mystica reacts to every tap: the picture leans in with a flash of colour, and a comic “pow” word bursts beside her (draft words) */
const ZAP = ['Ooh!', 'Yes!', 'Love it!', 'Mm-hm!', 'Oh, nice!', 'Tell me!'];
let zapN = Math.floor(Math.random() * ZAP.length);
function react() {
  if (!document.body.classList.contains('oncall')) return;
  CALL.classList.remove('react'); void CALL.offsetWidth; CALL.classList.add('react');
  const z = document.createElement('div'), side = zapN % 2 ? 1 : -1; z.className = 'zap'; z.style.setProperty('--x', side * (22 + Math.random() * 6) + 'vw'); z.style.setProperty('--r', side * (6 + Math.random() * 6) + 'deg');
  z.innerHTML = `<i class="zap-burst"></i><b>${ZAP[zapN++ % ZAP.length]}</b>${Array.from({ length: 7 }, (_, k) => `<i class="zap-s" style="--a:${k * 51 + Math.random() * 20}deg">✦</i>`).join('')}`;
  document.body.append(z); setTimeout(() => z.remove(), 1300); if (navigator.vibrate) navigator.vibrate(6);
}
if (location.hostname === 'localhost') setTimeout(() => { window.__S = S; window.__render = render; });
/* her song: asked for on the first page, then a small sound-wave under the logo to pause or play. Fades in and out, and sits lower once the game and the call begin */
const song = (() => { let au = null, want = 0, raf = 0, playing = false;
  const el = () => au || (au = Object.assign(new Audio('/img/mystica-song.m4a'), { loop: true, preload: 'auto', volume: 0 }));
  const level = () => (!S.won || !S.intro) && !(S.won && S.seen) ? .55 : .2;
  const fade = (to, then) => { cancelAnimationFrame(raf); const a = el(), v0 = a.volume, t0 = performance.now();
    const st = now => { const k = Math.min(1, (now - t0) / 1100); a.volume = Math.max(0, Math.min(1, v0 + (to - v0) * k)); if (k < 1) raf = requestAnimationFrame(st); else if (then) then(); }; raf = requestAnimationFrame(st); };
  const api = {
    on: () => playing,
    play() { const a = el(); want = level(); a.play().then(() => { playing = true; fade(want); api.paint(); }).catch(() => { playing = false; api.paint(); }); },
    stop() { playing = false; fade(0, () => el().pause()); api.paint(); },
    hush() { if (playing) { api.hushed = true; playing = false; fade(0, () => el().pause()); } },
    unhush() { if (api.hushed) { api.hushed = false; if (S.snd === 'on') api.play(); } },
    duck() { if (playing && Math.abs(level() - want) > .01) { want = level(); fade(want); } },
    paint() { let m = document.querySelector('.mini'); const show = S.snd === 'on' || !!S.sndYes; document.body.classList.toggle('has-mini', show); if (!show) { if (m) m.remove(); return; }
      if (!m) { m = document.createElement('div'); m.className = 'mini'; m.innerHTML = `<button class="mini-pp" type="button" aria-label="Play"><svg class="mi-play" viewBox="0 0 20 20"><path d="M6 4l11 6-11 6z"/></svg><svg class="mi-pause" viewBox="0 0 20 20"><rect x="5" y="4" width="3.6" height="12" rx="1"/><rect x="11.4" y="4" width="3.6" height="12" rx="1"/></svg></button><span class="mini-t"><b>Mystica</b> · Transmissions</span><span class="mini-eq"><i></i><i></i><i></i><i></i></span><i class="mini-bar"><i></i></i>`;
        document.body.append(m); m.querySelector('.mini-pp').onclick = () => { if (playing) { S.snd = 'off'; api.stop(); } else { S.snd = 'on'; api.play(); } keep(); ev('song_toggle_' + S.snd); };
        const bar = m.querySelector('.mini-bar i'), tick = () => { const a = el(); if (a.duration) bar.style.width = (a.currentTime / a.duration * 100) + '%'; requestAnimationFrame(tick); }; tick(); }
      m.classList.toggle('on', playing); m.querySelector('.mini-pp').setAttribute('aria-label', playing ? 'Pause Mystica’s song' : 'Play Mystica’s song'); } };
  /* a returning visitor who left it on: phones need a tap first, so the first tap anywhere brings it back */
  addEventListener('pointerdown', () => { if (S.snd === 'on' && !playing && !api.tried) { api.tried = true; api.play(); } }, { capture: true });
  return api; })();

function fitInk() { requestAnimationFrame(() => app.querySelectorAll('.ix-bub:not(.nofit),.ix-side').forEach(el => { el.style.transition = 'none'; el.style.width = ''; const w0 = el.offsetWidth, h0 = el.offsetHeight; let lo = 60, hi = w0;
  while (hi - lo > 2) { const m = (lo + hi) >> 1; el.style.width = m + 'px'; if (el.offsetHeight > h0 || el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) lo = m; else hi = m; } el.style.width = hi + 'px'; void el.offsetWidth; el.style.transition = ''; }));
  requestAnimationFrame(tails); }
/* each tail sits under her mouth: its flat side lines up with the corner of her mouth */
/* data-mouth="mid": halfway between the bubble’s right edge and the middle of the screen. Re-measured whenever a bubble changes size, so it never ends up past the edge */
const tailRO = 'ResizeObserver' in window ? new ResizeObserver(es => es.forEach(e => tail1(e.target))) : null;
function tail1(el) { const r = el.getBoundingClientRect(); if (!r.width) return; const m = el.dataset.mouth, x = (m === 'mid' ? (r.right + innerWidth / 2) / 2 - 17 : +m * innerWidth) - r.left; el.style.setProperty('--tl', Math.max(14, Math.min(r.width - 46, x)) + 'px'); }
function tails() { app.querySelectorAll('.ix-bub[data-mouth]').forEach(el => { tail1(el); if (tailRO && !el._ro) { el._ro = 1; tailRO.observe(el); } }); }
function render() {
  syncQ(); keep(); requestAnimationFrame(() => { const st = app.querySelector('.step'); if (st) document.documentElement.style.setProperty('--step-top', Math.round(st.getBoundingClientRect().top + scrollY) + 'px'); }); window.scrollTo(0, 0);
  const onCall = S.won && S.seen && (vipOn() ? vipTalk() : S.paid ? S.meet !== 'ask' : S.at <= STEPS || !S.rvDone); document.body.classList.toggle('oncall', onCall);
  const v = CALL.querySelector('video'); if (onCall) v.play().catch(() => {}); else v.pause();
  if (!S.won && !S.intro) intro();
  else if (!S.won) game();
  else if (!S.seen) prize();
  else if (S.eo) snapshot();   // came from the email: the offer page first, whatever state they’re in
  else if (vipOn()) vip();   // just joined for the year: Mystica’s VIP welcome first
  else if (S.paid && S.meet === 'ask') meet();
  else if (S.paid) paid();
  else if (S.at <= STEPS) { question(S.at - 1); if (S.left <= 0) app.insertAdjacentHTML('beforeend', timeUp()); }
  else if (!S.snap && S.offer) snapshot();   // from the email, on a device without their vision: the offer still shows
  else if (!S.snap) making();
  else if (!S.rvDone) { S.rvDone = true; ev('reveal_done'); keep(); snapshot(); }
  else snapshot();
  const key = S.paid && S.meet !== 'ask' ? 'paid' : onCall ? 'call' : null;
  if (key && S.tb !== key && S.left > 0 && !thxDue() && !vipOn()) { S.tb = key; keep(); timeBadge(); }
  typeOn(); runClock(); fitInk(); song.duck(); requestAnimationFrame(() => song.paint());
  if (thxDue()) thanksVideo();   // just paid $5: Mystic’s thank-you first, once
}
/* the time you have, called out as a badge in the middle; you start it yourself, then it settles into the timer */
function timeBadge() {
  document.querySelector('.tbadge')?.remove(); const m = Math.round(S.left / 60);
  const b = document.createElement('div'); b.className = 'tbadge'; b.setAttribute('role', 'dialog');
  b.innerHTML = `<div class="tb-in"><img src="/img/mystica-face.webp" alt=""><p class="tb-k">You have</p><b>${m} minutes</b>
    <p class="tb-p">Talk with Mystica about a dream or vision that’s been calling you.</p><button class="btn go" type="button">Go ${ARROW}</button></div>`;
  document.body.append(b);
  b.querySelector('button').onclick = () => { S.tbGo = S.tb; keep(); ev('call_go', { m });
    const t = document.querySelector('.mins'), r = t && t.getBoundingClientRect(), i = b.querySelector('.tb-in'), q = i.getBoundingClientRect();
    if (r) i.style.transform = `translate(${r.left + r.width / 2 - q.left - q.width / 2}px, ${r.top + r.height / 2 - q.top - q.height / 2}px) scale(.15)`; i.style.opacity = '0'; b.classList.add('go');
    setTimeout(() => { b.remove(); runClock(); t && t.animate([{ transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 500, easing: 'cubic-bezier(.3,1.6,.5,1)' }); }, 650); };
}

function welcome() {
  app.innerHTML = top() + `<section class="step hero">
    <div class="bigorb" aria-hidden="true"><b></b></div>
    <span class="kick">Meet Mystica</span>
    <h1>Got an idea that won’t leave you <em>alone?</em></h1>
    <p class="scrawl">let’s give it room to breathe ↓</p>
    <p class="lede">Five questions with Mystica. Your idea becomes a little constellation: you, the people it’s for, and the line between you. Then your very next step. Free.</p>
    <p class="ver">${VERSION}</p></section>` + `<nav class="foot"><a class="btn back" href="https://midlife-mystic.com/">${BACK}Back</a><button class="btn go" type="button" data-a="start">Let’s go ${ARROW}</button></nav>`;
}

const MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
const canTalk = MC.mic.can;
/* ---------- first: Mystica tells you a story, comic-book style (draft words: Mystic shapes these) ---------- */
/* off: she isn’t in the picture, so her balloon’s tail points out the side, as if she’s telling the story from off screen */
const IX = [
  { img: 'hello', mouth: .57, say: 'Hi. I’m <b>Mystica.</b>', sub: 'I was hoping you’d find your way here.', you: 'Me? Why?' },
  { img: 'secret', mouth: .53, say: 'Because of who you might be.', sub: 'Let me tell you a secret.', you: 'What is it?', more: 'While I tell you, do you want to hear my song?', song: true },
  { img: 'stars', off: true, cap: 'A long time ago…', say: 'Some distant stars got curious about Earth.', you: 'Then what happened?', more: 'They came down to see it up close.', you2: 'And then?' },
  { img: 'squint', off: true, cap: 'They ran into a problem…', say: 'To regular earthlings, their light was blinding.', you: 'What did they say?', side: ['Too much!', 'Too bright!', 'Tone it down!'], you2: 'Oh no. What did they do?' },
  { img: 'ordinary', off: true, say: 'They dimmed their light to fit in.', you: 'How?', more: 'Did what humans do. Jobs. Bills. Laundry.', you2: 'Sounds familiar…' },
  { img: 'forgot', off: true, cap: 'Over time…', say: 'Some of them forgot who they really were.', you: 'Did they ever remember?' },
  { img: 'dream', off: true, say: 'Many around the world are receiving transmissions as we speak.', you: 'Transmissions?', more: 'Like a forgotten dream that keeps calling you.', you2: 'Wait. I know that feeling.' },
  { img: 'you', mouth: .52, say: 'I came to Earth to find the ones who are starting to remember. <b>Like you.</b>', you: 'Me?' },
  { img: 'you', mouth: .58, door: true, say: 'So tell me. What’s calling you <b>today?</b>' },
  { img: 'hello', pitch: true },
  { img: 'hello', mouth: .57, play: true },
];
/* what she can do with you, by door (draft words: Mystic shapes these) */
const WAYS = { have: ['Find the message only you can share', 'Make marketing that feels like you', 'Map your path to more'],
  new: ['Give your dream its first shape', 'Find the people it’s for', 'Take your very next step'] };
const FX = ['iris', 'pop', 'wipe', 'slam', 'flip', 'glitch', 'spin', 'pop', 'iris', 'wipe', 'pop'];
function intro() {
  const i = Math.min(S.ip || 0, IX.length - 1), p = IX[i], pv = IX[ixFrom] && ixFrom !== i ? IX[ixFrom].img : null;
  app.innerHTML = `<section class="ix${p.play ? ' play' : ''}${pv ? ` fx-${ixDir < 0 ? 'back' : FX[i]}` : ''}" data-i="${i}">
    ${pv ? `<div class="ix-prev"><img src="/img/comic/${pv}.webp" alt="" draggable="false"></div>` : ''}<div class="ix-art"><img src="/img/comic/${p.img}.webp" alt="" draggable="false"></div><i class="ix-dots"></i>
    <div class="lake-top ix-top"><a class="brand" href="https://midlife-mystic.com/">${LOGO}</a></div>
    ${p.play ? `<div class="ix-say play"><p class="ix-bub" data-mouth=".57"><b>Before we talk,<br>a little&nbsp;test.</b><small>Starlight remembers its way home. Let’s see if yours&nbsp;does.</small><span class="ix-stars" aria-hidden="true"><i>★</i><i>★</i><i>★</i></span></p>
        <div class="ix-you"><button class="ix-back" type="button" data-a="ix-back">${BACK}Back</button><span class="ix-reps"><button class="ix-rep go" type="button" data-a="ix-play">Show me ${ARROW}</button></span></div></div>`
    : p.pitch ? `<div class="ix-say pitch"><div class="pitch-card bill">
        <h2 class="pc-h">Meet <em>Mystica.</em></h2>
        <p class="pc-sub">A creative genius who sees your brilliance and helps others see it&nbsp;too.</p>
        <p class="pc-bio"><b class="pc-by">Created by Mystic</b>25 years in marketing and design. A $1B+ exit. 100+&nbsp;patents. Stanford&nbsp;lecturer.</p></div>
        <div class="ix-you"><button class="ix-back" type="button" data-a="ix-back">${BACK}Back</button><span class="ix-reps"><button class="ix-rep" type="button" data-a="ix-next">Take me for a spin ${ARROW}</button></span></div></div>`
    : p.door ? `<div class="ix-say ask door"><p class="ix-bub" data-mouth="${p.mouth}">${p.say}</p>
        <div class="ix-doors">${DOOR.tiles.map(([t], j) => `<button class="ix-rep${(S.a.door === 'have') === !j && S.a.door ? ' on' : ''}" type="button" data-a="ix-door" data-door="${j ? 'new' : 'have'}">${t}</button>`).join('')}</div>
        <div class="ix-you"><button class="ix-back" type="button" data-a="ix-back">${BACK}Back</button><span></span></div></div>`
    : `<div class="ix-say${p.ask ? ' ask' : ''}">${p.cap ? `<p class="ix-cap">${p.cap}</p>` : ''}<p class="ix-bub${p.off ? ' off' : ''}"${p.mouth ? ` data-mouth="${p.mouth}"` : ''}>${p.more && S.ib ? p.more : p.say}${p.sub && !(p.more && S.ib) ? `<small>${p.sub}</small>` : ''}</p>${p.side && S.ib ? shouts(p.side, true) : ''}
        <div class="ix-you">${i ? `<button class="ix-back" type="button" data-a="ix-back">${BACK}Back</button>` : '<span></span>'}<span class="ix-reps">${p.song && S.ib ? `<button class="ix-rep soft" type="button" data-a="song-no">Not now</button><button class="ix-rep" type="button" data-a="song-yes">Yes, play it ♪</button>` : p.ask ? `<button class="ix-rep soft" type="button" data-a="ix-maybe">I’m not sure</button><button class="ix-rep" type="button" data-a="ix-yes">Yes, there is</button>` : `<button class="ix-rep" type="button" data-a="ix-next">${(p.more || p.side) && S.ib ? p.you2 : p.you}</button>`}</span></div></div>`}
  </section>`;
  const nx = IX[i + 1]; if (nx) { const im = new Image(); im.src = `/img/comic/${nx.img}.webp`; }
  if (i === 0) ev('intro_seen');
}
let ixFrom = -1, ixDir = 1, ixSwiped = 0;
let ixBusy = false;
IX.forEach(p => { const im = new Image(); im.src = `/img/comic/${p.img}.webp`; });
/* a page's second beat, forward or back, happens in place: the balloon flips to the other words */
/* the crowd shouts back: three separate shouts, each its own lettering, popping in one after another */
const shouts = (list, still) => `<div class="ix-shouts${still ? ' still' : ''}" aria-live="polite">${list.map((t, i) => `<p class="ix-sh sh${i + 1}" style="--d:${still ? 0 : 120 + i * 420}ms"><span>${t}</span></p>`).join('')}</div>`;
function ixBeat(on) { const p = IX[S.ip || 0], bub = app.querySelector('.ix-say .ix-bub'), b = app.querySelector('[data-a=ix-next]'), dir = on ? 1 : -1; S.ib = on ? 1 : 0; keep();
  if (p.more && bub) bub.animate([{ transform: 'none', opacity: 1 }, { transform: `rotateX(${80 * dir}deg) scale(.9)`, opacity: 0 }], { duration: 190, easing: 'ease-in' }).onfinish = () => {
    bub.innerHTML = on ? p.more : p.say + (p.sub ? `<small>${p.sub}</small>` : ''); fitInk();
    bub.animate([{ transform: `rotateX(${-80 * dir}deg) scale(.9)`, opacity: 0 }, { transform: `rotateX(${8 * dir}deg) scale(1.03)`, opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.9,.3,1.2)' }); };
  if (p.side) { if (on) bub.insertAdjacentHTML('afterend', shouts(p.side)); else { const sd = app.querySelector('.ix-shouts'); if (sd) sd.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.9)' }], { duration: 220, easing: 'ease-in' }).onfinish = () => sd.remove(); } }
  const reps = app.querySelector('.ix-reps');
  if (p.song && reps) { reps.style.opacity = 0; setTimeout(() => { reps.innerHTML = on ? `<button class="ix-rep soft" type="button" data-a="song-no">Not now</button><button class="ix-rep" type="button" data-a="song-yes">Yes, play it ♪</button>` : `<button class="ix-rep" type="button" data-a="ix-next">${p.you}</button>`;
    reps.style.opacity = ''; [...reps.children].forEach((x, i) => (x.style.animation = 'none', x.animate([{ opacity: 0, transform: 'translateX(20px) scale(.8)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: i * 80, easing: 'cubic-bezier(.3,1.6,.5,1)', fill: 'backwards' }))); }, 380); return; }
  if (b) { b.style.opacity = 0; setTimeout(() => { b.textContent = on ? p.you2 : p.you; b.style.opacity = ''; b.animate([{ opacity: 0, transform: `translateX(${20 * dir}px) scale(.8)` }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,1.6,.5,1)' }); }, 380); } }
function ixGo(d) { if (d < 0 && S.ib) return ixBeat(0); const n = Math.max(0, Math.min(IX.length - 1, (S.ip || 0) + d)); if (n === (S.ip || 0) || ixBusy) return; ixBusy = true; S.ib = 0;
  const sec = app.querySelector('.ix'); if (sec) sec.classList.add(d > 0 ? 'leave' : 'leaveb');
  setTimeout(() => { ixFrom = S.ip || 0; ixDir = d; S.ip = n; keep(); ixBusy = false; render(); }, sec ? 230 : 0); }
/* swipe through the pages: left for the next, right to go back (never past the question unanswered) */
(() => { let x0 = null, y0 = 0, art = null, say = null;
  app.addEventListener('pointerdown', e => { if (!e.target.closest('.ix') || e.target.closest('a,button,.brand')) return; x0 = e.clientX; y0 = e.clientY; art = app.querySelector('.ix-art'); say = app.querySelector('.ix-say,.ix-title'); [art, say].forEach(el => el && (el.style.transition = 'none')); });
  app.addEventListener('pointermove', e => { if (x0 === null || !art) return; const dx = e.clientX - x0; if (Math.abs(dx) > 6) { art.style.transform = `translateX(${dx * .25}px) scale(1.03) rotate(${dx * .008}deg)`; if (say) say.style.transform = `perspective(900px) translateX(${dx * .7}px) rotateY(${dx * .04}deg)`; } });
  const up = e => { if (x0 === null) return; const dx = e.clientX - x0, dy = e.clientY - y0, p = IX[S.ip || 0]; x0 = null; [art, say].forEach(el => { if (el) { el.style.transition = 'transform .35s cubic-bezier(.3,1.5,.5,1)'; el.style.transform = ''; } });
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) { ixSwiped = Date.now(); if (dx < 0 && !p.ask && !p.play && !p.door && !p.pitch) ixGo(1); else if (dx > 0) ixGo(-1); } };
  app.addEventListener('pointerup', up); app.addEventListener('pointercancel', () => { x0 = null; if (art) art.style.transform = ''; });
})();

/* tap-first: answers to tap (Mystica fits them to what they’ve said); talking or typing only if they want */
/* ---------- first: skip a stone into the middle circle. Pull back to aim and set power; let go to throw.
   After two learning throws the lake plays its part: a frog, the wind or a fish changes the throw, and each shows a tell first, so you aim for what’s coming ---------- */
const LOGO = '<span class="lg-from">from</span><img class="lg-av" src="/img/brand-avatar.webp" alt="" width="34" height="34"><span class="lg-w">midlife <i>mystic</i></span>';
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
let gameIn = false;
function game() {
  app.innerHTML = `<section class="lake">
    <canvas id="pond" aria-hidden="true"></canvas>
    <div class="lake-top"><a class="brand" href="https://midlife-mystic.com/">${LOGO}</a><button class="ix-back lk-back" type="button" data-a="ix-again">${BACK}Back</button></div>
    <div class="lake-words"><p class="lk-play">Play</p><svg class="sk-logo sk-head" viewBox="0 0 320 130" role="img" aria-label="Starskip"><defs><linearGradient id="skg" x1="0" x2="1"><stop offset="0" stop-color="#f4ec4b"/><stop offset=".5" stop-color="#f15fa8"/><stop offset="1" stop-color="#ed248e"/></linearGradient></defs><path d="M282 14 l6 13 14 2 -10 10 2.5 14 -12.5 -7 -12.5 7 2.5 -14 -10 -10 14 -2z" fill="#f4ec4b" stroke="#0b0820" stroke-width="3" stroke-linejoin="round"/><text x="156" y="96" text-anchor="middle" class="sk-word">STARSKIP</text></svg></div>
    <div class="lk-stars" aria-label="Stars left" hidden></div><div class="lk-tries" aria-hidden="true">3 tries</div><div class="lk-wind" aria-hidden="true"><span>Wind</span><i></i></div><div class="lk-rule" aria-live="polite"><img class="lk-face" src="/img/mystica-face.webp" alt="" width="34" height="34"><div class="lk-txt"><small>Mystica</small><span>Hit the center ring to win <b>${MINUTES}&nbsp;minutes</b> with&nbsp;me.</span></div></div><div class="lk-mid" aria-hidden="true">Win ${MINUTES} minutes with Mystica</div>
    <div class="hint" aria-live="polite"></div>
    <button class="sr" type="button" data-a="throw">Throw the star</button>
  </section>`;
  if (gameIn) { gameIn = false; const L = app.querySelector('.lake'), A = (sel, kf, o) => app.querySelectorAll(sel).forEach(e => e.animate(kf, { fill: 'backwards', easing: 'cubic-bezier(.3,1.4,.5,1)', ...o }));
    L.animate([{ clipPath: 'circle(0% at 50% 80%)', filter: 'brightness(1.8)' }, { clipPath: 'circle(140% at 50% 80%)', filter: 'brightness(1)' }], { duration: 950, easing: 'cubic-bezier(.65,0,.25,1)' });
    A('.lake-words', [{ opacity: 0, transform: 'scale(.55) translateY(20px)' }, { opacity: 1, transform: 'none' }], { duration: 650, delay: 500 });
    A('#pond, .lk-mid', [{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 850, easing: 'ease-out' });
    A('.lake-top, .hint', [{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 1200, easing: 'ease-out' }); }
  const c = app.querySelector('#pond'), x = c.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), hint = app.querySelector('.hint');
  // the painted rings: their middle in the picture, mapped through background-size: cover
  const IMG = [1152, 2064], RING = [587, 1025], RX_IMG = 112, RY_IMG = 22;
  let TX0, TY0, RX, RY, HZ, TZ, TX, K;
  const HY = .8;
  const sy = z => HZ + (HY - HZ) / (1 + .9 * z), ss = z => 1 / (1 + .9 * z), sx = (wx, z) => .5 + wx * ss(z) * K;
  const size = () => { c.width = innerWidth * dpr; c.height = innerHeight * dpr;
    const sc = Math.max(innerWidth / IMG[0], innerHeight / IMG[1]), ox = (innerWidth - IMG[0] * sc) / 2, oy = (innerHeight - IMG[1] * sc) / 2;
    TX0 = (RING[0] * sc + ox) / innerWidth; TY0 = (RING[1] * sc + oy) / innerHeight; RX = RX_IMG * sc / innerWidth; RY = RY_IMG * sc / innerHeight;
    HZ = Math.min(.4, TY0 - .08); TZ = ((HY - HZ) / (TY0 - HZ) - 1) / .9; K = .5 * Math.min(1, innerHeight / innerWidth / 1.7) * 1.2; TX = (TX0 - .5) / (ss(TZ) * K); };
  const mid = app.querySelector('.lk-mid'), starsEl = app.querySelector('.lk-stars'), windEl = app.querySelector('.lk-wind');
  const place = () => { mid.style.left = windEl.style.left = TX0 * 100 + '%'; mid.style.top = windEl.style.top = (TY0 * 100) + '%'; };
  let left3 = 3; const paintStars = () => { starsEl.innerHTML = [0, 1, 2].map(i => `<i class="${i < left3 ? 'on' : ''}">★</i>`).join(''); };
  size(); place(); paintStars(); addEventListener('resize', () => { size(); place(); });
  const DECAY = .6, rings = [], drops = [], marks = [];
  let st = 'ready', tries = 0, drag = null, fly = null, shake = 0, phase = 'train', windStr = .85, windSide = Math.random() < .5 ? -1 : 1;
  /* her texts in the corner: a new one pops in after each shot (draft words: Mystic shapes these) */
  const TXT = { frog: ['Ha! That frog had other plans.', 'Didn’t see that frog coming? Neither did I.'],
    wind: ['Close! Lean into the wind a little.', 'Missing is just information. Go again.', 'Trust your gut on this one.', 'Feel which way it’s blowing, then let go.'],
    last: ['Last star. Breathe, then let it fly.', 'One left. You’ve got this.'],
    again: ['Fresh stars! Take your time.', 'Here we go again. Feel the wind.', 'New stars, new chance. I believe in you.'] };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const text = t => { const r = app.querySelector('.lk-txt span'); if (!r) return; const b = r.parentNode; b.classList.remove('pop'); setTimeout(() => { r.innerHTML = t; void b.offsetWidth; b.classList.add('pop'); }, 220); };
  let sayN = 0;   // one line hands over to the next: the old one eases out before the new one eases in
  const say = (t, cls = '') => { const n = ++sayN, put = () => { if (n !== sayN) return; hint.className = 'hint ' + cls; hint.innerHTML = t; void hint.offsetWidth; hint.classList.add('on'); };
    if (hint.classList.contains('on') && hint.innerHTML !== t) { hint.classList.remove('on'); setTimeout(put, 380); } else put(); };
  const tutor = () => phase === 'train';
  // what the lake does next: chosen before each throw, its tell shown while you aim
  let ev_ = null;
  const pickNext = () => { setTimeout(() => { windEl.classList.toggle('on', !!(ev_ && ev_.kind === 'wind')); if (ev_ && ev_.kind === 'wind') { windEl.style.setProperty('--s', ev_.side); windEl.style.setProperty('--w', (.4 + ev_.str * .6).toFixed(2)); } });
    if (phase === 'train') ev_ = null;
    else if (phase === 'frog') ev_ = { kind: 'frog', side: Math.random() < .5 ? -1 : 1, str: 1, surprise: true };   // no warning: it just happens
    else ev_ = { kind: 'wind', side: windSide, str: windStr };
  };
  const plan = (dx, dy) => {
    const L = Math.min(1, Math.hypot(dx, dy) / (innerHeight * .28)), ang = Math.atan2(-dx, Math.max(8, dy));
    return { L, ang, d0: L * 5.2 * (1 - DECAY) };
  };
  const smooth = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
  const hops = (p, e) => {   // the path, then what the lake does to it
    const out = []; let z = 0, wx = 0, d = p.d0; for (let i = 0; i < 7 && d > .03; i++) { const nz = z + d * Math.cos(p.ang), nx = wx + d * Math.sin(p.ang) * 1.6; out.push([z, wx, nz, nx, d]); z = nz; wx = nx; d *= DECAY; }
    if (!e) return out;
    const tot = out.length ? out[out.length - 1][2] : 1, bend = (zz, xx) => { const f = Math.max(0, zz) / Math.max(.5, tot);
      if (e.kind === 'frog') { const zc = e.zc = Math.max(.35, tot * .42); return [zz, xx - e.side * .85 * e.str * smooth((zz - zc) / Math.max(.3, tot * .3))]; }   // nothing until the frog hits it, then it’s knocked away
      if (e.kind === 'wind') return [zz, xx + e.side * .9 * e.str * Math.pow(f, 1.4)];          // a steady push, more the longer it flies
      return [zz + .7 * e.str * smooth((f - .5) / .15), xx]; };                                   // the fish bumps it on: further
    return out.map(([z0, x0, z1, x1, d]) => [...bend(z0, x0), ...bend(z1, x1), d]);
  };
  function drawTarget(tm) {
    const W2 = c.width, H2 = c.height, cx = TX0 * W2, cy = TY0 * H2, rx = RX * W2, ry = RY * H2, pu = .5 + .5 * Math.sin(tm / 380);
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, rx); g.addColorStop(0, `rgba(244,236,75,${.3 + .2 * pu})`); g.addColorStop(1, 'rgba(244,236,75,0)');
    x.save(); x.translate(cx, cy); x.scale(1, ry / rx); x.fillStyle = g; x.beginPath(); x.arc(0, 0, rx, 0, 6.3); x.fill(); x.restore();
    x.strokeStyle = `rgba(255,226,160,${.55 + .35 * pu})`; x.lineWidth = 2 * dpr; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 6.3); x.stroke();
  }
  // the star you throw: five gold points, glowing, spinning in flight, with a shadow on the water
  const stone = (px, py, sc, rot, lift, glow) => { const W2 = c.width, H2 = c.height, r = 15 * sc * dpr, X = px * W2, Y = py * H2, y2 = Y - lift * H2;
    x.fillStyle = `rgba(255,140,200,${.28 - Math.min(.2, lift * 2)})`; x.beginPath(); x.ellipse(X, Y + r * .9, r * (1 - lift), r * .28 * (1 - lift), 0, 0, 6.3); x.fill();
    const gl = .55 + (glow || 0), h = x.createRadialGradient(X, y2, 0, X, y2, r * 3.6); h.addColorStop(0, `rgba(244,236,75,${.5 * gl})`); h.addColorStop(.45, `rgba(237,36,142,${.18 * gl})`); h.addColorStop(1, 'rgba(237,36,142,0)');
    x.fillStyle = h; x.beginPath(); x.arc(X, y2, r * 3.6, 0, 6.3); x.fill();
    star3d(X, y2, r, rot, lift); };
  /* a faceted gold star in 3D: upright and turning gently while you aim, tipped forward and spinning like a thrown star in flight */
  const SP = []; for (let i = 0; i < 10; i++) { const a2 = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? .46 : 1.15; SP.push([Math.cos(a2) * rr, Math.sin(a2) * rr, 0]); }
  function star3d(X, Y, r, rot, lift) { const now = performance.now(), flying = !!rot;
    const spin = flying ? rot * .22 : 0, tilt = flying ? .95 + .05 * Math.sin(rot * .2) : .28, yaw = flying ? .12 : .55 * Math.sin(now / 650);
    const cs = Math.cos(spin), sn = Math.sin(spin), ct = Math.cos(tilt), st2 = Math.sin(tilt), cy = Math.cos(yaw), sy2 = Math.sin(yaw);
    const T = ([px, py, pz]) => { let a1 = px * cs - py * sn, b1 = px * sn + py * cs, c1 = pz;            // spin in its own plane
      let b2 = b1 * ct - c1 * st2, c2 = b1 * st2 + c1 * ct;                                                    // tip forward
      let a3 = a1 * cy + c2 * sy2, c3 = -a1 * sy2 + c2 * cy; return [a3, b2, c3]; };                           // turn
    const D = .34, F = T([0, 0, D]), B = T([0, 0, -D]), P = SP.map(T), faces = [];
    for (let i = 0; i < 10; i++) { const p1 = P[i], p2 = P[(i + 1) % 10]; faces.push([F, p1, p2], [B, p2, p1]); }
    const L = [-.45, -.6, .66], shade = f => { const [a, b, c2] = f, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c2[0] - a[0], c2[1] - a[1], c2[2] - a[2]];
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], m = Math.hypot(...n) || 1; return { nz: n[2] / m, d: (n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / m, z: (a[2] + b[2] + c2[2]) / 3 }; };
    const list = faces.map(f => ({ f, ...shade(f) })).filter(o => o.nz > 0).sort((p, q) => p.z - q.z);
    x.save(); x.translate(X, Y); x.shadowColor = 'rgba(244,236,75,.8)'; x.shadowBlur = r * .7;
    x.beginPath(); P.forEach((p, i) => i ? x.lineTo(p[0] * r, p[1] * r) : x.moveTo(p[0] * r, p[1] * r)); x.closePath(); x.fillStyle = '#f0a040'; x.fill(); x.shadowBlur = 0;
    for (const o of list) { const k = Math.max(0, Math.min(1, .5 + .5 * o.d)); x.beginPath(); o.f.forEach((p, i) => i ? x.lineTo(p[0] * r, p[1] * r) : x.moveTo(p[0] * r, p[1] * r)); x.closePath();
      const col = `rgb(${Math.round(232 + 23 * k)},${Math.round(150 + 100 * k)},${Math.round(50 + 170 * k * k)})`; x.fillStyle = col; x.fill(); x.lineWidth = Math.max(.8, r * .02); x.strokeStyle = col; x.stroke(); }
    { const sp = x.createRadialGradient(-r * .25, -r * .3, 0, -r * .25, -r * .3, r * .7); sp.addColorStop(0, 'rgba(255,255,245,.85)'); sp.addColorStop(1, 'rgba(255,255,245,0)'); x.save(); x.beginPath(); P.forEach((p, i) => i ? x.lineTo(p[0] * r, p[1] * r) : x.moveTo(p[0] * r, p[1] * r)); x.closePath(); x.clip(); x.fillStyle = sp; x.fillRect(-r * 1.3, -r * 1.3, r * 2.6, r * 2.6); x.restore(); }
    x.beginPath(); P.forEach((p, i) => i ? x.lineTo(p[0] * r, p[1] * r) : x.moveTo(p[0] * r, p[1] * r)); x.closePath(); x.lineWidth = Math.max(1, r * .05); x.strokeStyle = 'rgba(120,60,10,.6)'; x.stroke();
    x.restore(); }
  function splash(px, py, sc, tm, n = 9) { rings.push({ x: px, y: py, s: sc, t: tm });
    for (let i = 0; i < n; i++) drops.push({ x: px, y: py, vx: (Math.random() - .5) * .05 * sc, vy: -(.05 + Math.random() * .07) * sc, t: tm, s: sc });
    if (navigator.vibrate) navigator.vibrate(8); }
  // the three tells and their moments
  const FZ = 1.5;   // where the frog sits, and the fish waits
  function frog(px, py, sc, a = 1) { const W2 = c.width, H2 = c.height, X = px * W2, Y = py * H2, r = 14 * sc * dpr;
    x.globalAlpha = a; x.fillStyle = '#5fae6b'; x.beginPath(); x.ellipse(X, Y, r * 1.2, r * .8, 0, 0, 6.3); x.fill();
    x.fillStyle = '#7fd08a'; [-1, 1].forEach(s2 => { x.beginPath(); x.arc(X + s2 * r * .55, Y - r * .65, r * .38, 0, 6.3); x.fill(); });
    x.fillStyle = '#1b1530'; [-1, 1].forEach(s2 => { x.beginPath(); x.arc(X + s2 * r * .55, Y - r * .68, r * .17, 0, 6.3); x.fill(); }); x.globalAlpha = 1; }
  function pad(px, py, sc) { const W2 = c.width, H2 = c.height, r = 24 * sc * dpr; x.fillStyle = 'rgba(70,140,90,.9)'; x.beginPath(); x.ellipse(px * W2, py * H2, r * 1.3, r * .42, 0, .35, 6.0); x.lineTo(px * W2, py * H2); x.fill(); }
  function tells(tm) {
    if (!ev_) return; const W2 = c.width, H2 = c.height, t = tm / 1000;
    if (ev_.kind === 'frog') {
      const fy = sy(FZ), s0 = ss(FZ) * 2.4, fl = fly && fly.frog;
      if (ev_.surprise) { const H = fly && fly.hit; if (H) { const t2 = (tm - fly.t0) / 1000 - H.t, LEAP = .5;   // leaps in from the side, lands on the star’s path just as the star arrives
          const zf = H.z, sc = ss(zf) * 2.6, from = H.x + ev_.side * 3.6, to = H.x - ev_.side * 1.8;
          if (t2 > -LEAP && t2 < 0) { const u = 1 + t2 / LEAP; frog(sx(from + (H.x - from) * u, zf), sy(zf) - Math.sin(u * Math.PI) * .13, sc); }
          else if (t2 >= 0 && t2 < .45) { const u = t2 / .45; frog(sx(H.x + (to - H.x) * u, zf), sy(zf) - Math.sin(u * Math.PI) * .05, sc * (1 - .2 * u)); } } }
      else { const fx = sx(ev_.side * 1.25, FZ);
        if (!fl) { pad(fx, fy + .004, s0); frog(fx, fy - .006 * Math.abs(Math.sin(t * 2.4)), s0); }
        else { const u = Math.min(1, (tm - fl) / 650), ex = sx(-ev_.side * 1.25, FZ); pad(fx, fy + .004, s0); pad(ex, fy + .004, s0); frog(fx + (ex - fx) * u, fy - Math.sin(u * Math.PI) * .09, s0); } }
    }
    if (ev_.kind === 'wind') {   // cosmic wind: star dust streams across the lake the way it blows, with faint cat’s-paws on the water
      const n = Math.round(26 + 40 * ev_.str), cols = ['255,214,130', '255,140,200', '200,170,255'];
      x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
      for (let i = 0; i < n; i++) { const z = .25 + ((i * .618) % 1) * 2.9, sp = (t * (.1 + .08 * ev_.str) * (1 + (i % 5) * .12) + i * .137) % 1, xw = ev_.side * (-2.4 + 4.8 * sp);
        const lift = .02 + ((i * .37) % 1) * .1 + Math.sin(t * 1.3 + i) * .012, X = sx(xw, z) * W2, Y = (sy(z) - lift * ss(z)) * H2, a2 = Math.sin(sp * Math.PI), r = (1 + (i % 3) * .6) * dpr * (.6 + ss(z)), tail = (14 + 26 * ev_.str) * ss(z) * dpr * 1.4;
        const g = x.createLinearGradient(X - ev_.side * tail, Y, X, Y); g.addColorStop(0, `rgba(${cols[i % 3]},0)`); g.addColorStop(1, `rgba(${cols[i % 3]},${.55 * a2})`);
        x.strokeStyle = g; x.lineWidth = r * 1.4; x.beginPath(); x.moveTo(X - ev_.side * tail, Y + Math.sin(t * 2 + i) * r); x.lineTo(X, Y); x.stroke();
        x.fillStyle = `rgba(255,250,235,${.9 * a2})`; x.beginPath(); x.arc(X, Y, r, 0, 6.3); x.fill(); }
      for (let i = 0; i < 5; i++) { const z = .6 + i * .55, sp = (t * .07 * (1 + ev_.str) + i * .29) % 1, xw = ev_.side * (-2 + 4 * sp), X = sx(xw, z) * W2, Y = sy(z) * H2, w = 60 * ss(z) * dpr * 2;
        x.strokeStyle = `rgba(220,230,255,${.13 * Math.sin(sp * Math.PI)})`; x.lineWidth = 1.2 * dpr; x.beginPath(); x.ellipse(X, Y, w, w * .08, 0, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); }
      x.restore();
    }
    if (ev_.kind === 'fish') {   // bubbles rise where a fish is waiting
      const bz = 1.9, X = sx(0, bz) * W2, Y = sy(bz) * H2;
      for (let i = 0; i < 6; i++) { const u = (t * .9 + i / 6) % 1; x.strokeStyle = `rgba(255,255,255,${.7 * (1 - u)})`; x.lineWidth = 1.4 * dpr; x.beginPath(); x.arc(X + Math.sin(i * 2.1 + t) * 10 * dpr, Y - u * 12 * dpr, (3 + i % 3 * 1.5) * dpr, 0, 6.3); x.stroke(); }
      if (fly && fly.fish) { const u = Math.min(1, (tm - fly.fish) / 600); if (u < 1) { const fxp = X + (u - .5) * 60 * dpr, fyp = Y - Math.sin(u * Math.PI) * 50 * dpr;
        x.save(); x.translate(fxp, fyp); x.rotate((u - .5) * 2); x.fillStyle = '#ff9a5a'; x.beginPath(); x.ellipse(0, 0, 13 * dpr, 6 * dpr, 0, 0, 6.3); x.fill(); x.beginPath(); x.moveTo(-11 * dpr, 0); x.lineTo(-20 * dpr, -7 * dpr); x.lineTo(-20 * dpr, 7 * dpr); x.fill(); x.restore(); } }
    }
  }
  /* where it lands: that ring lights up; the middle bursts into a celebration */
  const RINGS = [1, 2.1, 3.25, 4.4], glows = [], booms = [];
  function glowRing(ex, ey, ok) { const d = Math.hypot((ex - TX0) / RX, (ey - TY0) / RY), k = ok ? 0 : RINGS.findIndex(r => d <= r); if (k < 0) return;
    const t = performance.now(); glows.push({ k, t, ok });
    if (ok) { for (let i = 0; i < 3; i++) booms.push({ t: t + i * 220, ring: true }); for (let i = 0; i < 46; i++) { const a = Math.random() * 6.3, v = .25 + Math.random() * .75; booms.push({ t, a, v, c: ['#f4ec4b', '#ed248e', '#fff6e8', '#ff8cc6'][i % 4], r: 2 + Math.random() * 4 }); } } }
  function drawGlows(tm) { const W2 = c.width, H2 = c.height, cx = TX0 * W2, cy = TY0 * H2;
    for (const g of glows) { const age = (tm - g.t) / 1000, life = g.ok ? 1.8 : 1.3; if (age > life || age < 0) continue; const a = (1 - age / life) ** 1.2, R = RINGS[g.k], r0 = g.k ? RINGS[g.k - 1] : 0;
      x.save(); x.translate(cx, cy); x.scale(1, RY / RX); x.globalCompositeOperation = 'lighter';
      const gr = x.createRadialGradient(0, 0, r0 * RX * W2, 0, 0, R * RX * W2); gr.addColorStop(0, `rgba(244,236,75,${(g.ok ? .55 : .14) * a})`); gr.addColorStop(1, `rgba(237,36,142,${(g.ok ? .35 : .22) * a})`);
      x.fillStyle = gr; x.beginPath(); x.arc(0, 0, R * RX * W2, 0, 6.3); if (r0) x.arc(0, 0, r0 * RX * W2, 0, 6.3, true); x.fill('evenodd');
      x.lineWidth = (g.ok ? 5 : 3.5) * dpr / (RY / RX) ** .5; x.strokeStyle = g.ok ? `rgba(255,246,180,${a})` : `rgba(255,170,215,${.9 * a})`; x.shadowColor = g.ok ? '#f4ec4b' : '#ed248e'; x.shadowBlur = 18 * dpr;
      x.beginPath(); x.arc(0, 0, R * RX * W2, 0, 6.3); x.stroke(); x.restore(); }
    for (const b of booms) { const age = (tm - b.t) / 1000; if (age < 0 || age > 1.6) continue;
      if (b.ring) { const rr = (1 + age * 7) * RX * W2; x.save(); x.globalCompositeOperation = 'lighter'; x.strokeStyle = `rgba(255,236,140,${.8 * (1 - age / 1.6)})`; x.lineWidth = 4 * dpr * (1 - age / 1.6) + 1; x.beginPath(); x.ellipse(cx, cy, rr, rr * RY / RX, 0, 0, 6.3); x.stroke(); x.restore(); continue; }
      const px = cx + Math.cos(b.a) * b.v * age * 260 * dpr, py = cy + Math.sin(b.a) * b.v * age * 200 * dpr - (1 - (1 - age) ** 2) * 160 * dpr + age * age * 140 * dpr;
      x.globalAlpha = Math.max(0, 1 - age / 1.6); x.fillStyle = b.c; x.save(); x.translate(px, py); x.rotate(age * 6 + b.a); x.beginPath();
      for (let i = 0; i < 10; i++) { const rr = (i % 2 ? .45 : 1) * b.r * dpr * 1.6, aa = -Math.PI / 2 + i * Math.PI / 5; i ? x.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr) : x.moveTo(Math.cos(aa) * rr, Math.sin(aa) * rr); }
      x.fill(); x.restore(); x.globalAlpha = 1; } }
  function frame(tm) {
    const W2 = c.width, H2 = c.height; x.clearRect(0, 0, W2, H2);
    drawTarget(tm); tells(tm); drawGlows(tm);
    for (const m of marks) { x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.arc(m[0] * W2, m[1] * H2, 2.5 * dpr, 0, 6.3); x.fill(); }
    for (const r of rings) { const age = (tm - r.t) / 1000; if (age > 1.1) continue; const rr = (5 + 42 * age) * r.s * dpr;
      x.strokeStyle = `rgba(255,240,250,${.32 * (1 - age / 1.1) ** 1.5})`; x.lineWidth = 1.1 * dpr; x.beginPath(); x.ellipse(r.x * W2, r.y * H2, rr, rr * .27, 0, 0, 6.3); x.stroke(); }
    for (const d of drops) { const age = (tm - d.t) / 1000; if (age > .6) continue;
      x.fillStyle = `rgba(255,255,255,${.5 * (1 - age / .6)})`; x.beginPath(); x.arc((d.x + d.vx * age * 4) * W2, (d.y + d.vy * age * 4 + .25 * age * age * d.s) * H2, 1.6 * dpr * d.s + .5, 0, 6.3); x.fill(); }
    const home = [.5, HY];
    if (st === 'ready') {
      stone(home[0], home[1] - (shake > tm ? .01 * Math.abs(Math.sin((shake - tm) / 40)) : 0), 1.5, 0, 0, .45 + .3 * Math.sin(tm / 400));
      if (tutor() && !tries) {   // a ghost finger shows the move: press, pull back, let go
        const u = (tm / 1000) % 2.6, pull = u < .3 ? 0 : u < 1.5 ? Math.sin(Math.min(1, (u - .3) / 1.2) * Math.PI / 2) : u < 1.7 ? 1 - (u - 1.5) / .2 : 0;
        const fx = home[0] * W2 + pull * 18 * dpr, fy = home[1] * H2 + pull * 120 * dpr, a = u < 1.7 ? .85 : 0;
        x.fillStyle = `rgba(255,255,255,${.25 * a})`; x.strokeStyle = `rgba(255,255,255,${.8 * a})`; x.lineWidth = 2 * dpr; x.beginPath(); x.arc(fx, fy + 22 * dpr, 17 * dpr, 0, 6.3); x.fill(); x.stroke();
      }
    }
    if (st === 'drag') {
      const p = plan(drag.dx, drag.dy), k = p.L, px = home[0] + drag.dx / innerWidth * .6, py = home[1] + Math.min(.09, Math.max(0, drag.dy / innerHeight * .4));
      x.strokeStyle = `rgba(255,255,255,${.35 + .4 * k})`; x.lineWidth = (1 + 2 * k) * dpr; x.beginPath(); x.moveTo((home[0] - .07) * W2, home[1] * H2); x.lineTo(px * W2, py * H2); x.lineTo((home[0] + .07) * W2, home[1] * H2); x.stroke();
      if (tutor()) {   // learning throws: see where it will land
        const hs = hops(p, null); hs.forEach(([z0, x0, z1, x1], i) => { x.fillStyle = 'rgba(244,236,75,.8)'; for (let j = 1; j <= 6; j++) { const f = j / 6, z = z0 + (z1 - z0) * f, wx = x0 + (x1 - x0) * f; x.beginPath(); x.arc(sx(wx, z) * W2, (sy(z) - Math.sin(f * Math.PI) * .03 * ss(z) * (1 - i * .2)) * H2, 1.8 * dpr, 0, 6.3); x.fill(); } });
        const end = hs[hs.length - 1] || [0, 0, 0, 0], ex = sx(end[3], end[2]), ey = sy(end[2]), ok = inMiddle(ex, ey);
        x.strokeStyle = ok ? '#f4ec4b' : 'rgba(255,255,255,.8)'; x.lineWidth = 2 * dpr; x.beginPath(); x.ellipse(ex * W2, ey * H2, 10 * dpr, 3.5 * dpr, 0, 0, 6.3); x.stroke();
        say(ok ? '<b>Let go!</b>' : zOf(ey) < TZ - .4 ? 'pull back <b>further</b>' : zOf(ey) > TZ + .4 ? '<b>ease off</b> a little' : ex > TX0 ? 'slide a little <b>right</b>' : 'slide a little <b>left</b>', ok ? 'gold' : '');
      }
      stone(px, py, 1.5, 0, 0, tutor() ? 0 : .2 * k);
    }
    if (st === 'fly') {
      const t = (tm - fly.t0) / 1000; let acc = 0, done = true;
      if (ev_ && ev_.kind === 'frog' && fly.hit && !fly.frog && t >= fly.hit.t) { fly.frog = tm; splash(sx(fly.hit.x, fly.hit.z), sy(fly.hit.z), ss(fly.hit.z) * 1.6, tm, 5); if (navigator.vibrate) navigator.vibrate(30); }
      if (ev_ && ev_.kind === 'fish' && !fly.fish && t > fly.dur * .45) fly.fish = tm;
      for (let i = 0; i < fly.h.length; i++) { const [z0, x0, z1, x1, d] = fly.h[i], dur = .16 + .42 * Math.sqrt(d / fly.h[0][4]);
        if (t < acc + dur) { const f = (t - acc) / dur, z = z0 + (z1 - z0) * f, wx = x0 + (x1 - x0) * f; stone(sx(wx, z), sy(z), 1.5 * ss(z) + .1, t * 22, Math.sin(f * Math.PI) * (.06 * d / fly.h[0][4] + .008) * ss(z), 0); done = false; break; }
        acc += dur; if (fly.n <= i) { fly.n = i + 1; splash(sx(x1, z1), sy(z1), ss(z1) * 1.1, tm, 2); } }
      if (done) { st = 'rest'; const e = fly.h[fly.h.length - 1] || [0, 0, 0, 0]; const ex = sx(e[3], e[2]), ey = sy(e[2]); marks.push([ex, ey]); landed(ex, ey); }
    }
    if (app.querySelector('#pond') === c) requestAnimationFrame(frame);
  }
  const zOf = ey => ((HY - HZ) / Math.max(.001, ey - HZ) - 1) / .9;
  const inMiddle = (ex, ey) => ((ex - TX0) / RX) ** 2 + ((zOf(ey) - TZ) / .4) ** 2 <= 1;
  function landed(ex, ey) {
    const ok = inMiddle(ex, ey); glowRing(ex, ey, ok); tries++; ev('throw', { try: tries, ok, phase });
    const off = zOf(ey) < TZ - .4 ? 'A little short.' : zOf(ey) > TZ + .4 ? 'A little far.' : ex > TX0 ? 'Just right of it.' : 'Just left of it.';
    if (phase === 'train') {
      if (!ok) { say(`${off} <span>Try again: the dots show where it’ll land.</span>`); setTimeout(() => { st = 'ready'; }, 700); return; }
      say('<b>That’s it!</b> <span>Now for real. No dots this time.</span>', 'gold'); phase = 'frog'; setTimeout(showStars, 700); setTimeout(() => lake.classList.add('playing'), 1400); pickNext(); setTimeout(() => { st = 'ready'; }, 900); return;
    }
    if (ok) { lake.classList.add('winning', 'flash'); setTimeout(() => lake.classList.remove('flash'), 700); say('<b>Right in the middle!</b>', 'gold big'); mid.classList.add('hit'); if (navigator.vibrate) navigator.vibrate([20, 60, 30]);
      S.won = true; S.skips = 5; MC.balance.grant(MINUTES * 60); ev('won', { tries }); setTimeout(badge, 1900); return; }
    left3--; { const lost = starsEl.children[left3]; if (lost) { const r = lost.getBoundingClientRect(), f = document.createElement('i'); f.className = 'lk-fly'; f.textContent = '★'; f.style.left = r.left + 'px'; f.style.top = r.top + 'px'; document.body.append(f);   // the lost star flies off, so it’s clear
        f.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(-10px,-12px) scale(2.2)', opacity: 1, offset: .2 }, { transform: 'translate(10px,40px) scale(2) rotate(90deg)', opacity: 1, offset: .45 }, { transform: 'translate(60px,240px) scale(1.2) rotate(320deg)', opacity: 0 }], { duration: 1400, easing: 'cubic-bezier(.45,0,.8,.6)' }).onfinish = () => f.remove(); } }
    paintStars(); if (left3 <= 0) { st = 'over'; say(`${off} <span>That was your last star.</span>`); setTimeout(over, 1500); return; }
    if (left3 === 1) text(pick(TXT.last)); else text(pick(TXT[phase === 'frog' ? 'frog' : 'wind']));
    if (phase === 'frog') { say('<b>Ha. A frog.</b> <span>Life throws things in your path. Allow for the unexpected.</span>'); phase = 'wind'; }
    else { say(`The wind took it. ${off} <span>Aim into it.</span>`); windStr = Math.max(.3, windStr - .15); }   // fair, not impossible: it eases each miss
    pickNext(); setTimeout(() => { st = 'ready'; if (phase === 'wind' && tries === 2) setTimeout(() => say('<span>Feel the wind.</span>'), 1600); }, 700);
  }
  /* out of stars: game over, then another chance, and the three stars fill back up one by one */
  function over() {
    st = 'over'; sayN++; hint.className = 'hint'; ev('game_over'); if (navigator.vibrate) navigator.vibrate([30, 60, 30]);
    lake.insertAdjacentHTML('beforeend', `<div class="lose" role="dialog" aria-label="Game over"><p class="lose-t">Game over</p><p class="lose-s">You’re out of stars. But here’s another chance.</p>
      <div class="lose-st" aria-hidden="true"><i>★</i><i>★</i><i>★</i></div><button class="ix-rep" type="button">Try again ${ARROW}</button></div>`);
    const L = lake.querySelector('.lose'); L.querySelector('button').onclick = () => { ev('game_retry');
      L.querySelectorAll('.lose-st i').forEach((s2, k) => setTimeout(() => s2.classList.add('on'), k * 280));
      setTimeout(() => { L.classList.add('out'); setTimeout(() => { L.remove(); left3 = 0; paintStars();
        [0, 1, 2].forEach(k => setTimeout(() => { left3 = k + 1; paintStars(); const st2 = starsEl.children[k]; st2?.animate([{ transform: 'scale(.2) rotate(-60deg)' }, { transform: 'scale(1.5)' }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.3,1.6,.5,1)' }); }, k * 260));
        setTimeout(() => { st = 'ready'; say('<b>3 more stars.</b> <span>Feel the wind.</span>'); }, 900); text(pick(TXT.again)); }, 380); }, 1100); };
  }
  function showStars() { starsEl.hidden = false; left3 = 0; paintStars();
    [0, 1, 2].forEach(k => setTimeout(() => { left3 = k + 1; paintStars(); starsEl.children[k]?.animate([{ transform: 'scale(.2) rotate(-60deg)' }, { transform: 'scale(1.6)' }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.3,1.6,.5,1)' }); }, k * 220));
    const tr = app.querySelector('.lk-tries'); setTimeout(() => tr.classList.add('on'), 700); setTimeout(() => tr.classList.remove('on'), 3600); }
  const lake = app.querySelector('.lake');
  lake.addEventListener('pointerdown', e => { if (st !== 'ready' || e.target.closest('a,button,.won,.lose')) return; e.preventDefault();
    drag = { x0: e.clientX, y0: e.clientY, dx: 0, dy: 0 }; st = 'drag'; app.querySelector('.lake-words').classList.add('away');
    if (tutor()) say('now <b>pull back</b>'); else (sayN++, hint.className = 'hint'); try { lake.setPointerCapture(e.pointerId); } catch (_) {} });
  lake.addEventListener('pointermove', e => { if (st === 'drag') { drag.dx = e.clientX - drag.x0; drag.dy = e.clientY - drag.y0; } });
  const let_go = () => { if (st !== 'drag') return;
    if (drag.dy < innerHeight * .04) { st = 'ready'; shake = performance.now() + 500; say('<b>pull back</b> on the star, then let go'); app.querySelector('.lake-words').classList.remove('away'); return; }
    const h = hops(plan(drag.dx, drag.dy), ev_); let dur = 0; h.forEach(([, , , , d]) => { dur += .16 + .42 * Math.sqrt(d / h[0][4]); });
    let hit = null; if (ev_ && ev_.kind === 'frog') { const raw = hops(plan(drag.dx, drag.dy), null); let acc = 0;   // when and where the star crosses the frog’s path
      for (const [z0, x0, z1, x1, d] of raw) { const dd = .16 + .42 * Math.sqrt(d / raw[0][4]); if (ev_.zc >= z0 && ev_.zc <= z1) { const f = (ev_.zc - z0) / Math.max(.001, z1 - z0); hit = { t: acc + f * dd, z: ev_.zc, x: x0 + (x1 - x0) * f }; break; } acc += dd; }
      if (!hit) hit = { t: dur * .4, z: ev_.zc, x: 0 }; }
    fly = { h, t0: performance.now(), n: 0, dur, hit }; st = 'fly'; (sayN++, hint.className = 'hint'); };
  lake.addEventListener('pointerup', let_go); lake.addEventListener('pointercancel', let_go);
  lake.addEventListener('contextmenu', e => e.preventDefault());
  game.go = (k = .7) => { if (st !== 'ready') return; drag = { dx: 0, dy: innerHeight * .28 * k }; st = 'drag'; let_go(); };
  game.dbg = () => ({ TX0, TY0, RX, RY, TZ, TX, ev: ev_, tries, st }); if (location.hostname === 'localhost') { window.__game = game; window.__S = S; window.__render = render; }
  say('<b>Press</b> the star and <b>pull back</b>');
  requestAnimationFrame(frame);
}
/* you won: a badge lands over the lake */
function prize() { game(); badge(true); }
function badge(still) {
  const lake = app.querySelector('.lake'); if (!lake || lake.querySelector('.won')) return;
  const rays = Array.from({ length: 24 }, (_, k) => `<path d="M100 100 L${100 + 98 * Math.cos((k - .18) * Math.PI / 12)} ${100 + 98 * Math.sin((k - .18) * Math.PI / 12)} L${100 + 98 * Math.cos((k + .18) * Math.PI / 12)} ${100 + 98 * Math.sin((k + .18) * Math.PI / 12)}z"/>`).join('');
  const seal = Array.from({ length: 32 }, (_, k) => { const a2 = k * Math.PI / 16, r = k % 2 ? 62 : 70; return `${100 + r * Math.cos(a2)},${100 + r * Math.sin(a2)}`; }).join(' ');
  lake.insertAdjacentHTML('beforeend', `<div class="won${still ? ' still' : ''}" role="dialog" aria-label="You won ${MINUTES} minutes with Mystica">
    <p class="won-top">Congratulations!</p><div class="won-badge"><svg viewBox="0 0 200 200" aria-hidden="true"><defs><radialGradient id="wg" cx=".4" cy=".35"><stop offset="0" stop-color="#fef1f8"/><stop offset=".55" stop-color="#f4ec4b"/><stop offset="1" stop-color="#f08a3c"/></radialGradient>
        <radialGradient id="wv" cx=".4" cy=".35"><stop offset="0" stop-color="#5a2590"/><stop offset="1" stop-color="#22104a"/></radialGradient></defs>
        <g class="won-rays" fill="rgba(244,236,75,.35)">${rays}</g>
        <polygon points="${seal}" fill="url(#wg)" stroke="#0b0820" stroke-width="3.5" stroke-linejoin="round"/>
        <clipPath id="wc"><circle cx="100" cy="100" r="52"/></clipPath><image href="/img/mystica-face.webp" x="48" y="48" width="104" height="104" clip-path="url(#wc)" preserveAspectRatio="xMidYMid slice"/>
        <circle cx="100" cy="100" r="52" fill="none" stroke="#0b0820" stroke-width="3.5"/>
        <g class="w-rib"><path d="M28 140 L172 140 L164 156 L172 172 L28 172 L36 156z" fill="#ed248e" stroke="#0b0820" stroke-width="3" stroke-linejoin="round"/><text x="100" y="164" class="w-n">${MINUTES} MINUTES</text></g></svg></div>
    <p class="won-sub">Right in the middle!</p>
    <p class="won-with">You won <b>${MINUTES} minutes</b> with Mystica.</p>
    <div class="won-btns"><button class="ix-back" type="button" data-a="again">${BACK}Play again</button><button class="ix-rep" type="button" data-a="spend">Get started ${ARROW}</button></div>
    ${still ? '' : Array.from({ length: 14 }, (_, k) => `<i class="won-s" style="--a:${k * 360 / 14}deg;--d:${110 + (k % 3) * 40}px;animation-delay:${.25 + (k % 4) * .04}s">✦</i>`).join('')}
  </div>`);
  const h = lake.querySelector('.hint'); if (h) h.className = 'hint'; if (navigator.vibrate) navigator.vibrate([20, 40, 30]);
}
/* words over her picture always sit on a soft dark panel, so they’re easy to read */
function qPanel() { const sec = app.querySelector('.step'); if (!sec) return; const w = document.createElement('div'); w.className = 'q-panel'; w.append(...sec.childNodes); sec.append(w); }
function persona(i) {
  const q = Q[i], face = q.persona === 'face';
  app.innerHTML = top(dots(i)) + `<section class="step persona${face ? ' pf-only' : ''}">
    <button class="q-back" type="button" data-a="back">${BACK}Back</button><h2 class="q-h">${nm(q.h)}</h2>
    ${face ? `<p class="q-sub">Roll the dice until they feel right, or change the&nbsp;look.</p>
    <div class="pf"><div class="pf-face" aria-hidden="true">${S.pfSvg || ''}</div>
      <div class="pf-btns"><button class="pf-b" type="button" data-a="pf-shuffle"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3.5"/><circle cx="9" cy="9" r="1.2"/><circle cx="15" cy="15" r="1.2"/><circle cx="15" cy="9" r="1.2"/><circle cx="9" cy="15" r="1.2"/></svg>Surprise me</button>
        <button class="pf-b" type="button" data-a="pf-edit" aria-expanded="false">Change the look</button></div></div>
    <div class="pf-kit" hidden></div>`
    : `<p class="q-sub">${S.a.door === 'have' ? 'Someone you’ve served, or the kind you’d love more of. Start with a name, just for&nbsp;you.' : 'Make them up. Start with a name, and they’ll begin to feel&nbsp;real.'}</p>
    <p class="pf-k">Give them a name</p>
    <div class="pf-nrow"><label class="field pf-name"><input type="text" maxlength="40" placeholder="Their name" autocomplete="off" enterkeyhint="done" aria-label="Their name" value="${esc(S.a.pname || '')}"></label>
      <button class="pf-b pf-pick" type="button" data-a="pf-namepick">Pick for me</button></div>
    <p class="note"></p>`}
  </section>` + foot('next', false); qPanel();
  const inp = app.querySelector('.pf-name input');
  if (inp) inp.addEventListener('input', () => { S.a.pname = inp.value.trim(); app.querySelector('.field').classList.remove('bad'); app.querySelector('.note').classList.remove('on'); keep(); });
  app.querySelectorAll('.pf-b,.other,.btn').forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));
  pfLoad().then(({ k, m }) => { if (!S.pface) S.pface = k.shuffle(); pfPaint(); }).catch(() => { app.querySelector('.pf')?.remove(); });
}
function pfPaint() { pfLoad().then(({ k, m }) => { S.pfSvg = pfDraw(k, m, S.pface); keep(); const f = app.querySelector('.pf-face'); if (f) f.innerHTML = S.pfSvg; }); }
let pfCtl = null;
/* the free minutes ran out mid-questions: she stops here and shows them what she has so far (draft words: Mystic shapes these) */
function timeUp() { if (!S.tuSeen) { S.tuSeen = true; ev('time_up', { at: S.at }); }
  return `<div class="tu" role="dialog" aria-label="Time’s up"><div class="tu-card"><img src="/img/mystica-face.webp" alt="" width="64" height="64">
    <p class="tu-k">Time’s up</p><h2 class="tu-h">That’s our ${MINUTES}&nbsp;minutes.</h2><p class="tu-p">Let me show you what I see so&nbsp;far.</p></div>
    <div class="tu-btns"><button class="ix-back" type="button" data-a="back">${BACK}Back</button><button class="ix-rep" type="button" data-a="tosofar">Show me ${ARROW}</button></div></div>`; }
function question(i) {
  const q = Q[i]; if (q.open) S.own = q.k; const v = S.a[q.k] || '';
  if (v && !q.tiles && !q.persona && S.noOwn !== q.k && !(opts(q) || []).includes(v)) S.own = q.k;   // they said it in their own words: show those, not the options
  const own = S.own === q.k;
  if (q.persona) return persona(i);
  app.innerHTML = top(dots(i)) + `<section class="step${own ? '' : ' nofoot'}">
    <button class="q-back" type="button" data-a="${own && !q.open ? 'own-back' : 'back'}">${BACK}Back</button>${(() => { const rf = q.reflect && S.refl && S.refl[optKey(q)]; return rf ? `${rf.r ? `<p class="q-refl">${esc(rf.r)}</p>` : ''}<h2 class="q-h">${esc(rf.q)}</h2>` : `<h2 class="q-h">${nm(q.h)}</h2>`; })()}
    ${q.tiles ? `<div class="tiles">${q.tiles.map(([t, ic], j) => `<button type="button" class="tile${t === v || (q.k === 'door' && (v === 'have') === t.startsWith('Doing more') && v) ? ' on' : ''}" data-pick="${esc(t)}" style="--d:${j * 70}ms"><i class="tic">${ICON[ic]}</i><b>${t}</b></button>`).join('')}</div>`
      : q.open || own ? '' : `<div class="picks" aria-live="polite">${opts(q) ? picks(q, v) : '<span class="pick-wait" aria-label="Mystica is thinking"><i></i><i></i><i></i></span>'}</div>`}
    <div class="mine"${own ? '' : ' hidden'}>
      ${canTalk ? `<button class="mic" type="button" data-a="mic">${MIC}<span>Say it</span></button>` : ''}
      <label class="field"><textarea rows="3" maxlength="600" placeholder="${canTalk ? 'or type it here' : nm(q.ph)}" aria-label="${esc(q.kick)}">${esc(own ? v : '')}</textarea></label>
      <p class="note"></p></div>
    ${own || q.tiles ? '' : `<button class="other" type="button" data-a="own">Want to say more? Use your own words</button>`}
  </section>` + (own ? foot('next', false) : ''); qPanel();
  const ta = app.querySelector('textarea'); const grow = () => { ta.closest('.field').classList.toggle('said', ta.value.length > 60); ta.style.height = 'auto'; ta.style.height = Math.max(96, ta.scrollHeight + 2) + 'px';
    const st = ta.closest('.step'), ft = app.querySelector('.foot'), tp = app.querySelector('.top'); if (!st || !ft) return;   // lift the question only as far as it needs to, so the whole answer shows above Next
    st.style.setProperty('--lift', '0px'); const need = ta.closest('.field').getBoundingClientRect().bottom + 16 - ft.getBoundingClientRect().top, room = st.firstElementChild.getBoundingClientRect().top - (tp ? tp.getBoundingClientRect().bottom - 30 : 0);
    st.style.setProperty('--lift', -Math.max(0, Math.min(need, room)) + 'px');
    const over = need - Math.max(0, room); ta.style.overflowY = over > 0 ? 'auto' : 'hidden'; if (over > 0) ta.style.height = Math.max(96, ta.offsetHeight - over) + 'px'; };   // very long: the box scrolls inside
  requestAnimationFrame(grow); ta.addEventListener('input', grow);
  ta.addEventListener('input', () => { if (Math.random() < .35) sparkle(ta); app.querySelector('.field').classList.remove('bad'); app.querySelector('.note').classList.remove('on'); });
  app.querySelectorAll('.pick,.tile,.mic,.other,.btn,.q-back').forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));
  if (!q.tiles && !q.open && !opts(q)) loadOpts(i);
}
const ICON = {
  tool: '<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M10.5 7.5v6M7.5 10.5h6"/></svg>',
  sprout: '<svg viewBox="0 0 24 24"><path d="M12 21v-9M12 12c0-4 3-7 8-7 0 5-3 8-8 7zM12 14c0-3-2.5-5.5-7-5.5 0 4 2.5 6 7 5.5z"/></svg>',
  brush: '<svg viewBox="0 0 24 24"><path d="M14.5 4.5l5 5-8 8-5-5zM6.5 12.5l-2 2c-1.2 1.2-1 3.5-2.5 5 2.5.5 4.5.2 6-1.3l2-2"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/><path d="M12 3v1.5M5 5l1 1M19 5l-1 1"/></svg>',
};
const VOICE = {   // whose voice each answer is in, so the options read right
  who: 'describing the person by name: their life and what they’re living with right now, starting with their name, and using they/them (never he or she: we don’t know their gender)',
  want: 'describing what the person wants most, starting with their name and “wants…”, using they/them (never he or she, never “I”)',
  offer: 'as the builder, naming what the idea gives that person, starting with a noun or “A way to…”, never in the customer’s first person',
  goal: 'in their own voice, bold and concrete, as if it already happened',
  working: 'in their own voice, naming something specific that already works in their business or practice, never implying anything is failing',
  more: 'in their own voice, starting with a verb, excited',
  why: 'in their own voice, honest and personal: why now is the time for this (what’s changed for them, what they’re finally ready for, or what waiting longer would cost them), fitted to what they’ve said so far',
  deeper: 'in their own voice, the more personal reason underneath their last answer, what they’re really longing for, starting with “Because”',
  block: 'in their own voice, an honest, common thing in the way (time, money, doubt, energy, not knowing how), said gently',
  feel: 'each just one or two feeling words, capitalized, no sentence, honestly different from each other, like “Free”, “Proud”, “Calm and clear”, “Alive”',
  felt: 'in their own voice, what it’s like to be there, present tense, starting with “It feels”',
  detail: 'in their own voice, vivid and concrete',
  possible: 'in their own voice, honest evidence from what they’ve already done or who they are, starting with “I know it’s possible because”',
  meaning: 'in their own voice, what having it would mean to them and how it would feel, deeper than money or success, starting with “It would mean…” or “I’d feel…”',
  future: 'in their own voice and the present tense, as the person who already has it: who they are now, how their days feel, starting with “I…”, warm and a little vivid',
};
const optKey = q => q.k + '|' + Q.slice(0, Q.indexOf(q)).map(x => S.a[x.k] || '').join('|');
const opts = q => { if (q.k === 'goal' && q.by && q.by[S.a.now]) return q.by[S.a.now]; if (q.k === 'goal' && q.chips) { const n = (Q.find(x => x.k === 'now')?.chips || []).indexOf(S.a.now); if (n > 0) return [q.chips[n], ...q.chips.filter((_, j) => j !== n)]; } return q.chips || (S.opts && S.opts[optKey(q)]); };
const picks = (q, v) => opts(q).map((o, j) => `<button type="button" class="pick${o === v ? ' on' : ''}" data-pick="${esc(o)}" style="--d:${j * 70}ms">${esc(o)}</button>`).join('');
async function loadOpts(i) {
  const q = Q[i], key = optKey(q);
  try {
    const { options, reflect, ask: pointed } = await ask('nudge', { reflect: !!q.reflect, last: q.reflect && Q[i - 1] ? String(S.a[Q[i - 1].k] || '') : '', q: q.k === 'idea' && S.a.door === 'have' ? `Describe the work they’ve already built (they called it “${S.a.kind || 'my work'}”; offer four broad, honestly different kinds, in their own voice, each under 8 words, wide enough that most people with that kind of work see themselves in one: no niches, industries or specific products)` : q.k === 'idea' ? `What kind of ${S.a.kind?.toLowerCase()} is it? (offer four broad, honestly different kinds, in their own voice, each under 8 words, wide enough that most people dreaming of one see themselves in one: no niches, industries or specific products)` : nm(q.h).replace(/<[^>]+>/g, '') + ' (offer four' + (VOICE[q.k] ? '; ' + VOICE[q.k] : '') + ')' });
    S.opts = S.opts || {}; S.opts[key] = (options || []).slice(0, 4).map(curly); if (q.reflect && pointed) { S.refl = S.refl || {}; S.refl[key] = { r: curly(reflect || ''), q: curly(pointed) }; } keep();
  } catch (e) { S.own = q.k; }
  if (S.at - 1 === i) { question(i); typeOn(); }
}
let rec = null;
/* while they talk, Mystica keeps them going: three gentle prompts per question, cycling when they pause or tap (draft words) */
const NUDGE = {   // practical and easy: where they really are today, and a reminder of what they’ve already done (draft words)
  kind: ['What have you made that you’re proud of?', 'Who pays you for it, or uses it?', 'What do people come to you for?'],
  now: ['What have you already got going?', 'What takes up most of your week?', 'What’s already working, even a little?'],
  goal: ['What’s the next win you can almost see?', 'What would you be doing more of?', 'What would you finally stop doing?'],
  detail: ['What’s the big thing you’ve made happen?', 'Who’s it reaching, and what are they saying?', 'What does a normal day look like for you then?'],
  feel: ['How do you feel when you wake up?', 'What worry is gone?', 'What do you do to celebrate?'],
  felt: ['What’s the first thing you do when you wake up?', 'What worry isn’t there anymore?', 'Who’s the first person you tell?'],
  why: ['What’s changed for you lately?', 'What would waiting another year cost you?', 'What are you finally ready for?'],
  who: ['How old are they, and what do they do?', 'What’s their biggest headache this week?', 'Where do they look for help?'],
  want: ['What would they pay to fix?', 'What would they do with more time?', 'What would make them say “finally”?'],
  future: ['What does your morning look like?', 'What are you known for now?', 'What are people thanking you for?'],
  idea: ['Who would use it first?', 'What problem does it solve?', 'What have you already tried or sketched?'],
  _: ['What have you already done toward this?', 'Give me one example from this week.', 'Who’s involved, practically?'] };
const CHEER = ['Yes!', 'Ooh!', 'Love that', 'Keep going!', 'So good'];
/* talking: the whole screen listens. Her song hushes, their words appear big as they speak, and one pink button ends it;
   then the words are tidied (grammar only, never changed in meaning) and land in the field (draft words) */
function listen() {
  const ta = app.querySelector('textarea'); if (!ta || rec) return;
  const q = Q[S.at - 1]; let said = '', live = '', open = true;
  song.hush();
  const ov = document.createElement('div'); ov.className = 'talk';
  ov.innerHTML = `<div class="talk-top"><button class="q-back talk-x" type="button">${BACK}Back</button><span class="talk-r">${S.tb && S.left > 0 ? `<span class="mins talk-mins${S.left < 60 ? ' low' : ''}">${mmss(S.left)}</span>` : ''}<span class="talk-dot"><i></i>Listening</span></span></div>
    <p class="talk-q">${nm(q.h).replace(/<\/?em>/g, '')}</p>
    <div class="talk-mys"><span class="talk-face"><img src="/img/mystica-face.webp" alt="Mystica, listening"></span><button class="talk-bub" type="button" aria-label="Another idea"><span class="talk-nudge"></span><i class="talk-more" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M19.4 14.6A7.6 7.6 0 1 1 17.2 6.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M19.6 3.4l-.4 4.8-4.8-.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></i></button></div><div class="talk-words"><p class="talk-txt"><span class="talk-hint">Start talking. I’m&nbsp;listening.</span></p></div>
    <button class="talk-done" type="button"><i class="talk-stop"></i><span>I’m done talking</span></button>`;
  document.body.append(ov); requestAnimationFrame(() => ov.classList.add('on'));
  const txt = ov.querySelector('.talk-txt'), box = ov.querySelector('.talk-words'), face = ov.querySelector('.talk-face'), nudge = ov.querySelector('.talk-nudge');
  const ideas = NUDGE[q.k] || NUDGE._; let ni = 0, lastSaid = Date.now(), lastNudge = Date.now(), finals = 0;
  const showNudge = () => { nudge.classList.remove('in'); void nudge.offsetWidth; nudge.textContent = ideas[ni % ideas.length]; nudge.classList.add('in'); lastNudge = Date.now(); };
  showNudge(); ov.querySelector('.talk-bub').onclick = () => { ni++; showNudge(); ev('mic_nudge'); };
  const tick = setInterval(() => { if (!document.body.contains(ov)) return clearInterval(tick); const now = Date.now(); if (open && now - lastSaid > 6500 && now - lastNudge > 6500) { ni++; showNudge(); } }, 1000);
  const react = big => { face.classList.remove('lean'); void face.offsetWidth; face.classList.add('lean');
    const h = document.createElement('i'); h.className = 'talk-fx'; h.textContent = Math.random() < .5 ? '♥' : '★'; h.style.left = (20 + Math.random() * 40) + 'px'; face.append(h); setTimeout(() => h.remove(), 1400);
    if (big) { const w = document.createElement('b'); w.className = 'talk-pow'; w.textContent = CHEER[Math.floor(Math.random() * CHEER.length)]; face.append(w); setTimeout(() => w.remove(), 1500); } };
  const paint = () => { const all = (said + ' ' + live).trim(); if (!all) return;
    txt.innerHTML = esc(curly(said)) + (live ? ` <span class="talk-live">${esc(curly(live))}</span>` : '');
    const near = box.scrollHeight - box.scrollTop - box.clientHeight < 80; txt.style.fontSize = Math.max(26, Math.min(48, 48 - all.length / 9)) + 'px'; if (near) box.scrollTop = box.scrollHeight; };
  const go = () => { const ctl = MC.mic.listen({ lang: 'en-US', keep: true,   // phones stop listening after a pause: keep going until they tap done
      onResult: e => { live = ''; for (let k = e.resultIndex; k < e.results.length; k++) { const r = e.results[k]; if (r.isFinal) said = (said + ' ' + r[0].transcript).trim(); else live += r[0].transcript; } lastSaid = Date.now(); const f = e.results[e.results.length - 1]; if (f && f.isFinal) { finals++; react(finals % 3 === 0); } else if (Math.random() < .12) react(false); paint(); },
      onDenied: () => { open = false; close(); } });
    rec = { stop: () => { ctl.stop(); rec = null; } }; };
  const close = () => { open = false; if (rec) rec.stop(); ov.classList.remove('on'); setTimeout(() => ov.remove(), 300); song.unhush(); };
  ov.querySelector('.talk-x').onclick = () => { ev('mic_back'); close(); };
  ov.querySelector('.talk-done').onclick = async () => {
    const raw = (said + ' ' + live).trim(); const btn = ov.querySelector('.talk-done'); open = false; if (rec) rec.stop();
    song.unhush();   // straight away, inside the tap: phones only let the song restart from a tap
    if (!raw) return close();
    btn.disabled = true; btn.querySelector('span').textContent = 'Tidying it up…'; ov.querySelector('.talk-dot').classList.add('off');
    let clean = curly(raw);
    try { const j = await Promise.race([ask('tidy', { text: raw }), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 6000))]); if (j && j.text) clean = curly(j.text); } catch (_) {}
    const base = ta.value.trim(); ta.value = (base ? base + ' ' : '') + clean; ta.dispatchEvent(new Event('input')); sparkle(ta);
    const b = app.querySelector('.mic'); if (b) b.lastChild.textContent = 'Say more';
    ev('mic_done'); close(); };
  try { go(); ev('mic'); } catch (_) { close(); }
}
function readQ(i) {
  const q = Q[i], ta = app.querySelector('textarea');
  if (q.persona === 'face') return 'face';
  if (q.persona) { const n = app.querySelector('.pf-name input'); if (n) S.a.pname = n.value.trim(); }
  else if (ta && S.own === q.k) S.a[q.k] = curly(ta.value.trim());
  return S.a[q.k] || '';
}
function advance(i) { syncQ(); document.activeElement?.blur(); ev('answered', { q: Q[i].k }); if (rec) rec.stop(); S.own = null; S.noOwn = null; S.at++; if (S.at > STEPS) S.snap = null; else { const nq = Q[S.at - 1];
    if (!nq.tiles && !nq.persona && !nq.open && !opts(nq)) {   // stay here, gently waiting, until her answers are ready: the next screen arrives whole
      app.querySelector('.step')?.classList.add('waiting'); loadOpts(S.at - 1); const at = S.at;
      setTimeout(() => { if (S.at === at && app.querySelector('.step.waiting')) render(); }, 9000); return; } }
  setTimeout(render, 420); }

function making() {
  app.innerHTML = top() + `<section class="rv mk"><div class="ix-say"><p class="ix-bub nofit"><span class="making"><span class="mk-t">Give me a moment. I’m putting it all together…</span></span><span class="thinking"><i></i><i></i><i></i></span></p></div></section>`;
  const lines = ['Give me a moment. I’m putting it all together…', 'Finding why it matters to you…', 'Finding the heart of it…', 'Looking for your next step…'], p = app.querySelector('.mk-t'); let n = 0;
  const tick = setInterval(() => { p.style.opacity = 0; setTimeout(() => { p.textContent = lines[++n % lines.length]; p.style.opacity = 1; }, 400); }, 2400);
  ask('snapshot').then(j => { S.snap = j; S.rv = 0; ev('snapshot'); }).catch(() => { S.snapErr = true; })
    .finally(() => { clearInterval(tick); if (!S.snap) { app.querySelector('.mk-t').innerHTML = 'I couldn’t quite finish that. <button class="help" type="button" data-a="retry">Try again</button>'; app.querySelector('.thinking')?.remove(); return; } render(); });
}
/* ---------- what she found, one piece at a time, on the call (her words come from the snapshot; tags and replies are drafts) ---------- */
const RV = s => [
  { tag: 'Here’s what I’m hearing', say: s.title, sub: s.line, you: 'Yes, that’s it' },
  { tag: 'Where you are', say: s.you?.now, you: 'That’s true' },
  { tag: 'Where you’re going', say: s.you?.next, you: 'Yes. I want that' },
  { tag: 'Why it matters', say: s.why, you: 'Yes. That’s why' },
  { tag: 'How it feels', say: s.feel, you: 'Yes. I can feel it' },
  { tag: 'What’s in the way', say: s.block, you: 'That’s honest' },
  { tag: 'On the other side', say: s.beyond, you: 'I want that' },
  { tag: S.a.pname ? `Meet ${esc(S.a.pname)}` : 'Who it’s for', say: s.them?.now, you: 'I know them', face: true },
  { tag: 'What they want most', say: s.them?.want, you: 'That’s it exactly' },
  { tag: 'The line between you', say: s.bridge, you: 'Oh. Wow.' },
  { tag: 'A first glimpse of your message', say: s.message, you: 'That’s me' },
  { tag: 'Your very next step', say: s.step, you: 'I can do that' },
  { tag: 'The you who’s already there', say: s.future, you: 'That’s who I am' },
  { tag: '', say: s.cheer, you: 'Thank you, Mystica' },
  { tag: 'Want to keep going?', say: `That’s the first sketch of where you’re going. Give me 25 minutes and we’ll make it vivid, for you and for ${S.a.pname ? esc(S.a.pname) : 'the people you serve'}: where you both are, where you’re going, and how it will feel to get there.`, sub: '25 minutes with me · $5 · beta price', you: 'Yes, let’s keep going', act: 'pay', alt: 'Not now' },
].filter(p => p.say);
function reveal() {
  const P = RV(S.snap), i = Math.min(S.rv || 0, P.length - 1), p = P[i];
  app.innerHTML = top() + `<section class="rv">
    <div class="ix-say">${p.face && S.pfSvg ? `<div class="rv-face" aria-hidden="true">${S.pfSvg}</div>` : ''}${p.tag ? `<p class="ix-cap">${p.tag}</p>` : ''}<p class="ix-bub" data-mouth=".52">${esc(curly(p.say))}${p.sub ? `<small>${esc(curly(p.sub))}</small>` : ''}</p>
      <div class="ix-you"><button class="ix-back" type="button" data-a="rv-back">${BACK}Back</button><span class="ix-reps">${p.alt ? `<button class="ix-rep soft" type="button" data-a="rv-next">${p.alt}</button>` : ''}<button class="ix-rep" type="button" data-a="${p.act || 'rv-next'}">${p.you}</button></span></div></div></section>`;
  if (i === 0) ev('reveal_start'); if (p.act === 'pay') ev('pay_offer', { at: 'reveal' });
}
function rvGo(d) { const sec = app.querySelector('.rv'); if (sec) sec.classList.add(d > 0 ? 'leave' : 'leaveb');
  setTimeout(() => { const n = (S.rv || 0) + d, L = RV(S.snap).length;
    if (n < 0) { S.at = STEPS; S.snap = null; } else if (n >= L) { S.rvDone = true; ev('reveal_done'); } else S.rv = n; keep(); render(); }, 230); }

const snapCard = s => `<article class="snap">
    <span class="kick">Your constellation</span><h2>${esc(curly(s.title))}</h2><p class="line">${esc(curly(s.line))}</p>
    <div class="sky2">
      <svg viewBox="0 0 320 150" aria-hidden="true"><path class="bridge-line" d="M52 92 C 120 10, 200 10, 268 92"/><circle class="pulse" r="5"><animateMotion dur="3.2s" repeatCount="indefinite" path="M52 92 C 120 10, 200 10, 268 92"/></circle>
        <circle cx="52" cy="92" r="16" class="you"/><circle cx="268" cy="92" r="16" class="them"/></svg>
      <section class="pt you"><h3>You</h3><p>${esc(curly(s.you?.now))}</p><p class="to">→ ${esc(curly(s.you?.next))}</p></section>
${s.them ? `      <section class="pt them"><h3>${S.pfSvg ? `<span class="pt-face" aria-hidden="true">${S.pfSvg}</span>` : ''}${S.a.pname ? esc(S.a.pname) : 'Them'}</h3><p>${esc(curly(s.them?.now))}</p><p class="to">→ ${esc(curly(s.them?.want))}</p></section>` : `<section class="pt them"><h3>Why</h3><p>${esc(curly(s.why || ''))}</p></section>`}
    </div>
    ${s.bridge ? `<p class="bridge"><span>the line between you</span>${esc(curly(s.bridge))}</p>` : ''}${s.block ? `<p class="bridge"><span>what’s in the way</span>${esc(curly(s.block))}${s.beyond ? ` ${esc(curly(s.beyond))}` : ''}</p>` : ''}
    <div class="next"><i class="tape"></i><h3>your next step</h3><p>${esc(curly(s.step))}</p></div>
    ${s.why ? `<p class="bridge"><span>why it matters</span>${esc(curly(s.why))}</p>` : ''}${s.feel ? `<p class="bridge"><span>how it will feel</span>${esc(curly(s.feel))}</p>` : ''}
    ${s.future ? `<p class="bridge future"><span>the you who’s already there</span>${esc(curly(s.future))}</p>` : ''}
    <p class="cheer">${esc(curly(s.cheer))} <span>— Mystica</span></p></article>`;

function snapshot() {
  const v = S.snap || {};
  if ((S.offer && !S.paidId) || S.eo) {   // the price, once they’ve asked to keep going (or came from the email)
    app.innerHTML = top() + `<section class="step"><button class="q-back" type="button" data-a="offer-back">${BACK}Back</button>
    <article class="price-card"><span class="kick">A 25-minute marketing brainstorm</span>
      <h2>Let’s make it <em>real.</em></h2>
      <p class="pc-price"><b>$5</b><small>for 25 minutes</small></p>
      <ul class="pc-list pc-more">
        <li><details data-k="strategy"${S.openK === 'strategy' ? ' open' : ''}><summary><b>Start building your marketing strategy</b><span>A clear path you can start this&nbsp;week</span></summary>
          <div class="pc-say"><img src="/img/mystica-face.webp" alt="" width="44" height="44"><p>Great work doesn’t find people on its own. When you truly understand the people you want to reach, what they worry about and hope for, you know what to say and where to say it. I’ll help you get to know them, then turn that into your plan, one step at a&nbsp;time.</p></div></details></li>
        <li><details data-k="people"${S.openK === 'people' ? ' open' : ''}><summary><b>Understand what <button class="pn-link" type="button" data-a="persona-peek">${S.a.pname ? esc(S.a.pname) : 'your ideal customer'}</button> truly wants</b><span>And how to reach people like&nbsp;them</span></summary>
          <div class="pc-say"><img src="/img/mystica-face.webp" alt="" width="44" height="44"><p>The best marketers start with people, not products. We’ll picture ${S.a.pname ? esc(S.a.pname) : 'them'} together until you can feel what they feel. Then the right words come&nbsp;easily.</p></div></details></li>
        <li><details data-k="unstuck"${S.openK === 'unstuck' ? ' open' : ''}><summary><b>Get unstuck, and stay that way</b><span>Your cheerleader on the days it feels&nbsp;hard</span></summary>
          <div class="pc-say"><img src="/img/mystica-face.webp" alt="" width="44" height="44"><p>I use positive psychology to help you notice what’s already working, turn doubt into your next small step and keep your goals in sight. Think of me as the friend who always believes in you, and helps you believe it&nbsp;too.</p></div></details></li>
      </ul>
      <button class="btn go" type="button" data-a="pay">Yes, 25 minutes · $5 ${ARROW}</button>
      <p class="yo-beta">Beta price until December 31. I’m built on the latest AI models, and <b>voice is coming soon</b> so you can talk with me&nbsp;live.</p>
      <button class="btn pc-year" type="button" data-a="sheet-open"><span>I want a whole year</span><small>12 live calls with Mystic · beta price</small></button>
    </article>
    ${S.email ? `<p class="int-ok">Sent. Your vision is waiting in your inbox for when you’re&nbsp;ready.</p>` : `<button class="lite-link" type="button" data-a="save-open">Not ready yet? Get your vision by email</button>`}
  </section>` + offerSheet() + (S.email ? '' : `<div class="tk-sheet sv" hidden role="dialog" aria-label="Keep your vision"><div class="tk-in sv-in">
    <div class="yo-top"><button class="yo-x" type="button" data-a="save-close">${BACK}Back</button></div>
    <span class="kick">Not ready yet? That’s okay</span>
    <h2>Keep your vision <em>close.</em></h2>
    ${S.snap && S.snap.title ? `<div class="sv-card"><img src="/img/mystica-face.webp" alt="" width="40" height="40"><div><small>Your vision</small><b>${esc(curly(S.snap.title))}</b></div></div>` : ''}
    <ul class="yo-list sv-list">
      <li><i class="yo-ic">✦</i><div><b>Your vision, saved</b><span>Everything we got clear on today, kept safe in your own private space, just for&nbsp;you.</span></div></li>
      <li><i class="yo-ic">✉</i><div><b>A link in your inbox</b><span>Open it on any device, whenever you want to feel it&nbsp;again.</span></div></li>
      <li><i class="yo-ic">♥</i><div><b>Pick up where we left off</b><span>When you’re ready, come back and keep going with&nbsp;me.</span></div></li>
    </ul>
    <form class="save sv-form" id="svForm" novalidate><label class="field"><input type="text" name="fname" autocomplete="given-name" autocapitalize="words" enterkeyhint="next" maxlength="40" placeholder="Your first name" aria-label="Your first name"></label>
      <label class="field"><input type="email" inputmode="email" autocomplete="email" enterkeyhint="send" placeholder="Your email" aria-label="Your email"></label><p class="note"></p>
</form>
    <p class="sv-small">No spam. Just your vision, and the occasional note from&nbsp;Mystic.</p>
    <div class="sv-foot"><button class="btn go sv-go" type="submit" form="svForm">Send it to me</button></div>
  </div></div>`);
  if (app.querySelector('.save')) app.querySelector('.save').onsubmit = saveSnap; app.querySelectorAll('.sv-go').forEach(b => b.addEventListener('mousedown', e => e.preventDefault())); return; }
  app.innerHTML = top() + `<section class="step vis-page">${S.left > 0 ? `<button class="q-back" type="button" data-a="back">${BACK}Back</button>` : ''}
    <article class="vis"><img class="vis-face" src="/img/mystica-face.webp" alt="" width="56" height="56">
      <span class="kick">Five months from now</span><h2 class="vis-h">${esc(curly(v.title || ''))}</h2>
      ${Array.isArray(v.points) && v.points.length ? `<ul class="vis-pts">${v.points.slice(0, 3).map(t => `<li>${esc(curly(t))}</li>`).join('')}</ul>` : v.future ? `<p class="vis-big">${esc(curly(v.future))}</p>` : ''}
      ${v.feel ? `<p class="vis-p vp-feel"><span>How it feels</span>${esc(curly(v.feel))}</p>` : ''}
      ${v.why ? `<p class="vis-p vp-why"><span>Why it matters</span>${esc(curly(v.why))}</p>` : ''}
      ${v.cheer ? `<p class="vis-cheer">${esc(curly(v.cheer))} <span>— Mystica</span></p>` : ''}
    </article>
    ${S.paidId ? `<button class="btn go wide" type="button" data-a="tomys">Back to Mystica ${ARROW}</button>` : `<button class="btn go wide" type="button" data-a="offer">Keep going with me ${ARROW}</button>`}
  </section>`;
  if (app.querySelector('.save')) app.querySelector('.save').onsubmit = saveSnap;
  app.querySelectorAll('.save .btn,.sv-go').forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));
  ev('offer_seen');
}
async function saveSnap(e) {
  e.preventDefault(); const f = e.target, inp = f.querySelector('input[type=email]'), note = f.querySelector('.note'), v = inp.value.trim(), fn = (f.querySelector('input[name=fname]')?.value || '').trim().slice(0, 40);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { const fl = inp.closest('.field'); fl.classList.remove('bad'); void fl.offsetWidth; fl.classList.add('bad'); note.textContent = 'That email doesn’t look quite right.'; note.classList.add('on'); return; }
  const btn = document.querySelector(`button[form="${f.id}"]`) || f.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'One moment…';
  const d = new FormData(); d.append('email_address', v); if (fn) { d.append('first_name', fn); S.fname = fn; } d.append('fields[signup_source]', 'mm_build'); Object.entries(profile()).forEach(([k, x]) => x && d.append(`fields[${k}]`, x)); const url = 'https://app.kit.com/forms/10309781/subscriptions';
  fetch(url, { method: 'POST', headers: { Accept: 'application/json' }, body: d }).catch(() => fetch(url, { method: 'POST', mode: 'no-cors', body: d })).catch(() => {});
  fetch(`${SB}/rest/v1/build_snapshots`, { method: 'POST', headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ email: v, snapshot: S.snap }) }).catch(() => {});
  try { S.keptIn = (await keepTo('report', v)) === 'in'; } catch (err) { btn.disabled = false; btn.textContent = 'Send it to me'; note.textContent = 'That didn’t go through. Try again in a moment?'; note.classList.add('on'); return; }
  sendVision(v, fn);
  // they asked for their vision by email: it travels to Kit so the email can show it (tag: Mystica vision saved)
  document.activeElement?.blur(); S.email = v; ev('snapshot_saved'); render();
}

/* the price page’s three parts open and close smoothly: her bubble glides down, rather than snapping open */
function slideDetails(d) {
  const say = d.querySelector('.pc-say'); if (!say || d._busy) return; d._busy = 1;
  const ease = 'cubic-bezier(.22,1,.36,1)', calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!d.open) { d.open = true; ev('offer_open', { k: d.dataset.k }); const h = say.offsetHeight;
    const an = say.animate(calm ? [{ opacity: 0 }, { opacity: 1 }] : [{ height: '0px', opacity: 0, transform: 'translateY(-8px)' }, { height: h + 'px', opacity: 1, transform: 'none' }], { duration: calm ? 200 : 480, easing: ease });
    an.onfinish = () => { d._busy = 0; }; }
  else { const h = say.offsetHeight;
    const an = say.animate(calm ? [{ opacity: 1 }, { opacity: 0 }] : [{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: calm ? 160 : 320, easing: ease });
    an.onfinish = () => { d.open = false; d._busy = 0; }; }
}
/* the beta price countdown on the year sheet */
setInterval(() => document.querySelectorAll('[data-until]').forEach(el => { const ms = new Date(el.dataset.until) - Date.now(), w = el.closest('.yo-clock'); if (!w) return;
  if (ms <= 0) { w.hidden = true; return; } w.hidden = false; const t = Math.floor(ms / 1000), d = Math.floor(t / 86400), h = Math.floor(t % 86400 / 3600), m = Math.floor(t % 3600 / 60), x = t % 60;
  el.textContent = (d ? d + (d > 1 ? ' days ' : ' day ') : '') + [h, m, x].map(n => String(n).padStart(2, '0')).join(':'); }), 1000);
/* tap their person’s name: a small card grows from it, with the face they made and what they said about them */
function personaPeek(btn) {
  const old = document.querySelector('.pn-peek'); if (old) { closePeek(old); if (old._for === btn) return; }
  const c = document.createElement('div'); c.className = 'pn-peek'; c._for = btn; c.setAttribute('role', 'dialog');
  const nm0 = S.a.pname, gap = !S.a.who || !S.a.want;   // draft words
  c.innerHTML = nm0 ? `${S.pfSvg ? `<span class="pn-face">${S.pfSvg}</span>` : ''}<b>${esc(nm0)}</b>${S.a.who ? `<p><small>Life right now</small>${esc(curly(S.a.who))}</p>` : ''}${S.a.want ? `<p><small>What they want most</small>${esc(curly(S.a.want))}</p>` : ''}${gap ? `<p class="pn-fill">We’ll fill in the rest of ${esc(nm0)}’s story together in your 25-minute marketing brainstorm with&nbsp;Mystica.</p>` : ''}`
    : `<span class="pn-face pn-q"><img src="/img/mystica-face.webp" alt=""></span><b>Your ideal customer</b><p>The one person your work is really for. In a 25-minute marketing brainstorm, Mystica helps you picture them clearly: their life, their worries and what they want most.</p><p>Then you’ll know how to create marketing that reaches them, on social media, by email, on your website, by word of mouth or wherever they already&nbsp;are.</p>`;
  document.body.append(c); const r = btn.getBoundingClientRect(), w = Math.min(300, innerWidth - 32), x = Math.max(16, Math.min(innerWidth - w - 16, r.left + r.width / 2 - w / 2));
  c.style.width = w + 'px'; c.style.left = x + 'px'; c.style.setProperty('--ax', (r.left + r.width / 2 - x) + 'px');
  const h = c.offsetHeight, up = r.bottom + 10 + h > innerHeight - 70 && r.top - 10 - h > 10; c.classList.toggle('up', up);   // opens above the name when there’s no room below
  c.style.top = (up ? r.top - 10 - h : r.bottom + 10) + 'px'; c.style.transformOrigin = `${r.left + r.width / 2 - x}px ${up ? '100%' : '0'}`;
  c.animate([{ opacity: 0, transform: 'scale(.6) translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3,1.4,.5,1)' });
  const off = () => closePeek(c); addEventListener('scroll', off, { once: true, passive: true }); ev('persona_peek');
}
function closePeek(c) { if (c._closing) return; c._closing = 1; c.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.7)' }], { duration: 180, easing: 'ease-in' }).onfinish = () => c.remove(); }
function sendVision(v, fn = S.fname || '') { const sn = S.snap || {}; if (!sn.title && !sn.feel) return;
  interest(v, 'vision', { first_name: fn, mystica_vision_title: curly(sn.title || ''), mystica_vision_points: (Array.isArray(sn.points) ? sn.points.slice(0, 3) : sn.future ? [sn.future] : []).map(curly).join(' · '), mystica_vision_feel: curly(sn.feel || ''), mystica_vision_why: curly(sn.why || '') }); }
/* ---------- after the email: who’s behind Mystica, and Market like a Mystic (draft: Mystic shapes these words) ---------- */
function meet() {
  app.innerHTML = top() + `<section class="step meet">
    <div class="me"><img src="/img/mystic-painted.jpg" alt="Mystic" width="96" height="96"><div><span class="kick">Who’s behind Mystica</span><p class="who">I’m Mystic. I used this approach to help build a $1 billion startup, and I’ve taught it at Stanford. I built Mystica because I want more people to learn what took me years.</p></div></div>
    <article class="mlam">
      <span class="tag">Market like a Mystic · 5 weeks · starts January 11</span>
      <h2>Find your <em>Mystic Message,</em> and make five real pieces of marketing with it.</h2>
      <ul><li>Every member starts with a <b>one-on-one call with me</b>, and a plan made for you</li><li>Weekly live workshops: bring your real work and we shape it together</li><li>Every surface of your business, seen from a new perspective</li></ul>
      <p class="price">$5,000 <small>· the group program</small></p>
    </article>
    <p class="lede">Curious? Tap below and I’ll be in touch. No commitment.</p>
  </section>` + `<nav class="foot"><button class="btn back" type="button" data-a="meet-no">${BACK}Back to Mystica</button><button class="btn go" type="button" data-a="meet-yes">I’m interested ${ARROW}</button></nav>`;
  ev('meet_seen');
}
/* they’d like to hear more: opt them in on Kit with the MLAM call interest tag */
const interest = (email, what, more) => MC.post('interest', { email, what, fields: { ...profile(), ...(more || {}) } }).then(r => r.ok).catch(() => false);
function meetAnswer(yes) {
  if (yes && S.email) interest(S.email);
  ev(yes ? 'meet_yes' : 'meet_no'); S.meet = yes ? 'yes' : 'no'; render();
}

/* ---------- paid: five minutes with Mystica ---------- */
let busy = false;
/* the 25 minutes: step 1 until their destination is vivid, then step 2 as play (ways it could happen if anything were possible).
   Along the way: a quick “is this helping?”, and once they’re dreaming up ways, the year with Mystica. (Draft words for Mystic to change.) */
const SUBSTACK = window.BUILD_SUBSTACK || '', YEAR = window.BUILD_YEAR || '';
/* their Mystic Meadow account: the same sign-in as the Meadow (same site, same saved session). Their strategy and paused minutes live there. */
const sbc = window.supabase ? window.supabase.createClient(SB, SB_KEY, { auth: { flowType: 'implicit', persistSession: true, detectSessionInUrl: true } }) : null;
/* signed in here as an admin (the same saved session as the app and the Meadow): this is Mystic’s own browser */
if (sbc && !isMe()) sbc.auth.getSession().then(({ data }) => { const u = data?.session?.user; if (!u) return;
  return sbc.from('profiles').select('role').eq('user_id', u.id).maybeSingle().then(({ data: p }) => { if (p?.role === 'admin') try { localStorage.setItem('mm-me', '1'); } catch (e) {} }); }).catch(() => {});
async function keepTo(kind, email) {
  S.email = email; S.vid = S.vid || Math.random().toString(36).slice(2, 12); S.savedAt = Date.now(); keep();
  const r = await MC.post(kind === 'report' ? 'strategy' : 'save', { email, visit: S.vid, a: theirs(), snapshot: S.snap, messages: S.chat, commit: S.commit || '', session: S });
  if (!r.ok) throw new Error('save');
  if (S.acct && S.acct.toLowerCase() === email.toLowerCase()) return 'in';
  if (!sbc) throw new Error('auth');
  const to = kind === 'report' ? location.origin + '/learn/?for=strategy' : location.origin + location.pathname + '?resume=1';
  const { error } = await sbc.auth.signInWithOtp({ email, options: { emailRedirectTo: to } }); if (error) throw error;
  return 'sent';
}
/* a thank-you for feedback: 5 more minutes with Mystica, once */
function bonus() { if (!MC.balance.bonus()) return false; S.bonusNote = true; ev('bonus'); keep(); return true; }
/* they can buy several 25-minute sessions at once: the Stripe webhook records how many, and the rest of the minutes are added here */
function checkQty() { MC.balance.checkQty(q => { if (q > 1) ev('paid_qty', { q }); render(); runClock(); }); }
function keepSheet(kind) {
  const rp = kind === 'report';
  return `<div class="tk-sheet ks-${kind}" hidden><div class="tk-in year-offer">
    <span class="kick">${rp ? 'Your marketing strategy' : 'Pause and save'}</span>
    <h2>${rp ? 'Part 1, <em>in your words.</em>' : 'Pick up <em>any time.</em>'}</h2>
    <p class="yo-was">${rp ? 'I’ll write up what we got clear on, in the five steps of the Mystic Method. It will be waiting for you in your own private space, with a link in your&nbsp;email.' : 'I’ll keep your minutes and our conversation saved for you, so you can come back on any&nbsp;device.'}</p>
    <div class="ks-body">${S.acct ? '' : `<label class="field"><input type="email" inputmode="email" autocomplete="email" placeholder="Your email" aria-label="Your email" value="${esc(S.email || '')}"></label>`}<p class="note"></p>
      <button class="btn go" type="button" data-a="keep-go" data-k="${kind}">${rp ? 'Send it to me' : 'Save and send my link'} ${ARROW}</button></div>
    <button class="btn back" type="button" data-a="sheet-close">${BACK}Back to Mystica</button></div></div>`;
}
const fbSave = (kind, rating, body, more = {}) => fetch(`${SB}/rest/v1/build_feedback`, { method: 'POST', headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
  body: JSON.stringify({ visit: S.vid, kind, rating, body: body || null, campaign: S.src?.c || null, source: S.src?.s || null, paid: !!S.paidId, ...more }) }).catch(() => {});
function offerSheet() {   // draft words: Mystic shapes these
  const IC = { time: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>', call: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10.5l5-3v9l-5-3"/></svg>',
    mind: '<svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/></svg>', book: '<svg viewBox="0 0 24 24"><path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5V19c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z"/><path d="M12 6v13.5"/></svg>',
    spark: '<svg viewBox="0 0 24 24"><path d="M12 3l2 6.5L20.5 12 14 14l-2 7-2-7-6.5-2L10 9.5z"/></svg>' };
  const row = (ic, h, p, extra = '') => `<li><i class="yo-ic">${IC[ic]}</i><div><b>${h}</b><span>${p}</span>${extra}</div></li>`;
  return `<div class="tk-sheet yr" hidden role="dialog" aria-label="A year with Mystica"><div class="tk-in year-offer">
    <div class="yo-top"><button class="yo-x" type="button" data-a="sheet-close" aria-label="Close">${BACK}Back</button></div>
    <span class="kick yo-k">Beta price<br>until December&nbsp;31</span>
    <div class="yo-us"><img src="/img/mystica-face.webp" alt="Mystica" width="64" height="64"><img src="/img/mystic.jpg" alt="Mystic" width="64" height="64"></div>
    <h2>All of 2027, <em>with us on your&nbsp;side.</em></h2>
    <p class="yo-clock" hidden>Beta price ends in<br><b data-until="2027-01-01T00:00:00"></b></p>
    <div class="yo-deal"><p class="yo-then">From January<b><s>$500</s><small>a month</small></b></p><p class="yo-now">Join in beta<b>$500<small>the whole year</small></b></p></div>
    <p class="yo-math">That’s about <b>$42 a month</b> for a coach built on the same marketing and product design expertise behind a $1B+ acquisition and campaigns for the world’s biggest&nbsp;brands.</p>
    <ul class="yo-list">
      ${row('time', 'Over an hour with me every week', '5 hours a month, every&nbsp;month.')}
      ${row('call', '12 live group calls with Mystic', 'One every month. Bring your questions, workshop ideas and work through challenges in your business, with a mind behind 100+ patents and 25 years of marketing and design&nbsp;expertise.', '<button class="yo-who" type="button" data-a="mystic-open"><img src="/img/mystic.jpg" alt="" width="28" height="28">Who’s Mystic?</button>')}
      ${row('mind', 'I remember everything', 'Your work, your people and your path, so we always pick up where we left&nbsp;off.')}
      ${row('book', 'The Mystic Method course', 'Step-by-step lessons where you build the marketing strategy for your business, the way Mystic&nbsp;does.')}
      ${row('spark', 'I only get better from here', 'Smarter every week, and soon you’ll be able to talk with me out loud. Everything new is yours, all&nbsp;year.')}
    </ul>
    ${S.year ? '<p class="int-ok">You’re in. Welcome to your year with me.</p>' : `
    <div class="yo-later"><p class="yo-later-h">Not ready to decide?</p>
      ${S.mys === 'yes' ? '<p class="int-ok">Sent. It’s on its way to your&nbsp;inbox.</p>'
        : `<p class="yo-later-p">Leave your email and I’ll send you everything we’ve talked about so far, so it’s there whenever you’re&nbsp;ready.</p>
        <div class="yo-later-f">${S.email ? '' : '<label class="field"><input type="email" inputmode="email" autocomplete="email" placeholder="Your email" aria-label="Your email"></label>'}
        <button class="btn back" type="button" data-a="year-spot">Send it to me</button></div><p class="note"></p>`}</div>`}
    <button class="btn year yo-bk" type="button" data-a="pay">Start with your marketing plan · $5</button>
    ${!S.year && YEAR ? `<div class="yo-foot"><button class="btn go" type="button" data-a="year-buy">Get my year · $500 ${ARROW}</button></div>` : ''}</div></div>
  <div class="tk-sheet mm" hidden role="dialog" aria-label="Meet Mystic"><div class="tk-in mm-in">
    <div class="yo-top"><button class="yo-x" type="button" data-a="mystic-close" aria-label="Back">${BACK}Back</button></div>
    <img class="mm-photo" src="/img/mystic.jpg" alt="Mystic" width="443" height="614">
    <span class="kick">The human behind Mystica</span>
    <h2>Hi, I’m <em>Mystic.</em></h2>
    <p class="mm-p">Maybe you found my videos on Instagram, TikTok or Threads. Mystica is how I help more people than I ever could on my&nbsp;own.</p>
    <ul class="mm-facts"><li><b>25 years</b> in marketing and design</li><li><b>$1B+</b> exit</li><li><b>100+</b> patents</li><li><b>Stanford</b> lecturer</li></ul>
    <p class="mm-p">I built Mystica to help you get clear on where you’re going and who you’re doing it for. And every month I host a group call to help you get the clarity and the confidence you need to keep building whatever you’re building. I can’t wait to hear more about&nbsp;it.</p>
    <p class="mm-sig">— Mystic</p>
    <div class="yo-foot"><button class="btn go" type="button" data-a="mystic-close">Let’s work together ${ARROW}</button></div></div></div>`;
}
function paid() {
  const out = S.left <= 0, last = [...S.chat].reverse().find(m => m.role === 'assistant'), said = S.chat.filter(m => m.role === 'assistant').length;
  const rep = (attrs, t, soft) => `<button class="ix-rep${soft ? ' soft' : ''}" type="button" ${attrs}>${esc(curly(t))}</button>`;
  let cap = S.stage === 'ways' ? 'Ways it could happen' : 'Mystica', bub = null, reps = '', extra = '';
  if (out) {
    cap = 'That’s our time, for now';
    const end = S.endStep || 'share';
    if (end === 'share') { cap = 'Before we go'; bub = 'What was especially meaningful for you today? I’d love for Mystic to hear it.'; reps = '';
      extra = `<div class="fb end"><p>Anything you’d like to share with Mystic about what you got out of this?</p><label class="field"><textarea rows="2" maxlength="1500" placeholder="In your own words" aria-label="What you got out of this"></textarea></label>
        <label class="fb-chk"><input type="checkbox"> Mystic may share my words as a testimonial</label><label class="field fb-name"><input type="text" autocomplete="given-name" placeholder="Your first name (for the testimonial)" aria-label="Your first name"></label>
        ${S.bonus || !S.paidId ? '' : '<p class="fb-gift">As a thank you, I’ll add 5 bonus minutes.</p>'}<p class="note"></p>
        <div class="fb-b"><button type="button" data-a="end-skip" data-k="share">Skip</button><button type="button" class="on" data-a="end-share">Share</button></div></div>`; }
    else if (end === 'commit') { cap = 'Going forward'; bub = 'And what will you commit to, going forward?'; reps = '';
      extra = `<div class="fb end"><label class="field"><textarea rows="3" maxlength="800" placeholder="I commit to…" aria-label="What you commit to"></textarea></label><p class="note"></p>
        <div class="fb-b"><button type="button" data-a="end-skip" data-k="commit">Skip</button><button type="button" class="on" data-a="end-commit">I commit</button></div></div>`; }
    else if (!S.rep) { bub = 'I loved getting clear on this with you. Would you like a report of the parts of your marketing strategy we talked through?'; reps = rep('data-a="report-open"', 'Yes, show me my strategy') + rep('data-a="sheet-open"', 'Tell me about a year with you'); }
    else { bub = S.stage === 'ways' ? 'Look at you, dreaming up ways. Keep that muscle strong. Want to keep going with me this year?' : 'Your strategy is saved and waiting for you. Want to keep going with me this year?';
      reps = rep('data-a="sheet-open"', 'Tell me about a year with you'); }
    if (end !== 'share' && end !== 'commit') extra = S.fbEnd ? '<p class="fb-ok">Thank you. That helps Mystic make me better.</p>' : `<div class="fb"><p>How helpful were these 25 minutes?</p><div class="fb-b"><button type="button" data-fb="end:very">Very</button><button type="button" data-fb="end:somewhat">Somewhat</button><button type="button" data-fb="end:not">Not really</button></div></div>`;
  } else if (S.welc === 2 && !busy) {   // 0.151: then how this works, in plain words, before her first question
    bub = WELC.how; reps = rep('data-a="welc-q"', 'Sounds good');
  } else if (S.welc && !busy) {   // her welcome, right after Mystic’s thank-you
    bub = S.thxHow === 'skip' ? WELC.skip : WELC.saw; reps = rep('data-a="welc-go"', 'Yes, let’s begin');
  } else if (last && !busy) {
    bub = last.text; if (S.bonusNote) cap = 'Thank you · 5 bonus minutes, on me'; reps = (S.topts || []).slice(0, 3).map(o => rep(`data-opt="${esc(curly(o))}"`, o, true)).join('');
    if (S.stage === 'ways' && (S.nWays || 0) >= 3) reps += rep('data-a="sheet-open"', 'Keep going with me all year');
    if (said >= 4 && !S.fbMid) extra = `<div class="fb"><p>Is this helping?</p><div class="fb-b"><button type="button" data-fb="mid:yes">Yes</button><button type="button" data-fb="mid:not">Not yet</button></div></div>`;
  }
  app.innerHTML = top() + `<section class="rv talk"><div class="ix-say${out ? '' : ' ask'}">
      <p class="ix-cap">${cap}</p>
      <p class="ix-bub" data-mouth=".52">${bub ? esc(curly(bub)) : `<span class="thinking" role="status" aria-label="Mystica is typing"><i></i><i></i><i></i></span>`}</p>
      ${reps ? `<div class="tk-reps">${reps}</div>` : ''}
      ${!out ? `<div class="ask-row"><label class="field"><textarea rows="1" maxlength="800" placeholder="Or tell me in your own words" aria-label="Talk to Mystica"></textarea></label><button class="send" type="button" data-a="send" aria-label="Send">${ARROW}</button></div>` : ''}
      ${extra}
      <div class="ix-you">${welcBack() ? `<button class="ix-back" type="button" data-a="welc-back">${BACK}Back</button>` : `<button class="ix-back" type="button" data-a="tosnap">${BACK}My snapshot</button>`}${S.vip && !S.vip.done && S.vip.later ? '<button class="ix-back vb" type="button" data-a="vip-resume">My welcome</button>' : ''}${out ? '' : '<button class="ix-back" type="button" data-a="pause-open">Pause and save</button>'}<span class="ver">${VERSION}</span></div>
    </div></section>` + offerSheet() + keepSheet('report') + (out ? '' : keepSheet('pause'));
  app.querySelectorAll('.send,.ix-rep').forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));
  if (!out && !last && !busy && !S.welc && !thxDue()) send('I’m back. Let’s keep getting clear.', true);
}
/* the minutes run while they’re answering or talking with Mystica (never while she’s writing their snapshot) */
/* the minutes count while they’re here and engaged (or Mystica is answering); they rest when the page is away or idle (the clock is the core’s) */
function runClock() { if (S.won && S.seen && S.left > 0 && !vipOn() && !thxDue() && (S.paid || S.at <= STEPS || !S.rvDone) && S.tb && S.tbGo === S.tb) MC.clock.run('build', { idleMs: 45000, busy: () => busy,
    paint: left => document.querySelectorAll('.mins').forEach(el => { el.textContent = left > 0 ? mmss(left) : 'Time’s up'; el.classList.toggle('low', left < 60); }),
    out: () => { ev('minutes_out', { paid: !!S.paidId }); if (S.paid || S.at <= STEPS || (S.snap && !S.rvDone)) render(); } });
  else MC.clock.stop('build'); }
async function send(text, quiet) {
  if (!text || busy || S.left <= 0) return;
  busy = true; S.welc = 0; S.chat.push({ role: 'user', text }); S.topts = []; if (!quiet) render(); else setTimeout(render);
  try { S.bonusNote = false; const j = await MC.turn('coach', { a: theirs(), snapshot: S.snap, messages: S.chat, left: S.left }); S.chat.push({ role: 'assistant', text: j.say }); S.topts = j.options || [];
    if (j.stage === 'ways') { if (S.stage !== 'ways') ev('stage_ways', { min: Math.round((S.cap - S.left) / 60) }); S.stage = 'ways'; S.nWays = (S.nWays || 0) + 1; } }
  catch (e) { S.chat.pop(); S.chat.push({ role: 'assistant', text: 'I lost the thread for a second. Try again?' }); }
  busy = false; render();
}

/* ---------- after the $5: a thank-you from Mystic, then Mystica welcomes them (draft words for Mystic to change) ----------
   Shown once, right after a confirmed $5 checkout (remembered per checkout session). Full screen, plays on mute if the phone
   won’t autoplay with sound, with a tap for sound, a Skip, and a pink Continue at the end. Then her welcome line in the talk view. */
const THX = { src: 'mystic-thanks-2.mp4?v=149', poster: 'mystic-thanks-2.jpg?v=149' };   // 0.149: elegant subtitles (Fraunces Italic) and a natural colour grade; Mystica peeks into his selfie from behind his shoulder (her line is in the video). Bump ?v= when the file changes
const thxDue = () => !!(S.thx && S.thxSeen !== S.thx && S.paid);
/* her welcome: a playful nod to the human who built her, that works whether or not they saw the story at the start (or the video) */
const WELC = {
  /* 0.151: a gentle start, so nobody is dropped into a big question: how this works, then one easy question, scripted (no wait for her first line) */
  how: 'Here’s how this works. I’ll ask you a few simple questions, one at a time, and there are no wrong answers. Then I’ll turn what you share into a picture of where you’re going, and how to get there.',
  first: { say: 'Every map starts with a little dot that says “you are here.” So let’s start there: lately, how is life feeling for you?', opts: ['Full, maybe a little too full', 'Good, but something’s missing', 'Ready for something new'] },
  saw: 'Transmission received. That was Mystic, the human who built me. He says he gave me a heart before a brain, and I think he got the order right. You’re my mission now. Shall we start with where you’re going?',
  skip: 'Welcome aboard. Mystic, the human who built me, asked me to say thank you. He says he gave me a heart before a brain, and I think he got the order right. You’re my mission now. Shall we start with where you’re going?' };
/* a way back through the gentle start: from how this works to her welcome, and from her first question to how this works */
const welcBack = () => !busy && (S.welc === 2 || (S.chat.length === 2 && S.chat[1].first));
const SPK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.6 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
const AGAIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5"/></svg>';
function thanksVideo() {
  if (document.querySelector('.thx')) return; song.hush(); ev('thx_show');
  const d = document.createElement('div'); d.className = 'thx'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'A thank-you from Mystic');
  d.innerHTML = `<video src="${THX.src}" poster="${THX.poster}" playsinline preload="auto"></video><i class="thx-shade"></i>
    <div class="thx-top"><span class="thx-k">A thank-you from <b>Mystic</b></span><button class="thx-skip" type="button">Skip</button></div>
    <i class="thx-bar" aria-hidden="true"><b></b></i>
    <button class="thx-snd" type="button" hidden>${SPK}Tap for sound</button>
    <div class="thx-end" hidden><p class="thx-h">Thank you for <em>being here.</em></p>
      <div class="thx-b"><button class="btn back thx-again" type="button">${AGAIN}Watch again</button><button class="btn go thx-go" type="button">Continue ${ARROW}</button></div></div>`;
  document.body.append(d);
  const v = d.querySelector('video'), snd = d.querySelector('.thx-snd'), end = d.querySelector('.thx-end'), bar = d.querySelector('.thx-bar b');
  const play = () => { v.muted = false; v.play().then(() => { snd.hidden = true; }).catch(() => { v.muted = true; v.play().catch(() => {}); snd.hidden = false; }); };
  const unmute = () => { d.classList.remove('ended'); v.currentTime = 0; v.muted = false; snd.hidden = true; end.hidden = true; v.play().catch(() => {}); ev('thx_sound'); };
  const close = how => { S.thxSeen = S.thx; S.thxHow = how; S.welc = 1; keep(); ev('thx_' + how, { at: Math.round(v.currentTime) }); v.pause();
    d.classList.add('out'); setTimeout(() => { d.remove(); song.unhush(); render(); }, 450); };
  v.addEventListener('timeupdate', () => { if (v.duration) bar.style.width = (v.currentTime / v.duration * 100) + '%'; });
  v.addEventListener('ended', () => { d.classList.add('ended'); end.hidden = false; snd.hidden = true; ev('thx_ended'); });
  v.addEventListener('click', () => { if (v.muted) return unmute(); if (v.paused) { end.hidden = true; d.classList.remove('ended'); v.play().catch(() => {}); } else v.pause(); });
  snd.onclick = unmute;
  d.querySelector('.thx-skip').onclick = () => close('skip');
  d.querySelector('.thx-go').onclick = () => close('saw');
  d.querySelector('.thx-again').onclick = () => { d.classList.remove('ended'); v.currentTime = 0; end.hidden = true; v.muted = false; v.play().catch(() => {}); };
  requestAnimationFrame(() => d.classList.add('on')); play();
}

/* ---------- the $500 year: a VIP welcome with Mystica (a draft, to refine over time; words for Mystic to change) ----------
   Back from the year checkout (?year=<checkout session>): a slot for Mystic’s welcome video (coming soon), then Mystica gets to
   know them in five questions (her minutes rest meanwhile), writes up their goals for the year, which live in their Meadow
   account, and asks whether they’d like to share it with Mystic, along with what they most want from the year. */
const VIP_VIDEO = '';   // Mystic’s welcome for year members: put the file’s path here (e.g. 'mystic-welcome-year.mp4') and the slot plays it
const VQ = [   // her questions (drafts)
  { say: 'First, I’d love to know you. Who are you, and what’s your world like right now?', opts: ['I run my own business', 'I’m in the middle of a big change', 'I’m a creative with a lot to share'] },
  { say: 'What are you building, or planning to build, this year?', opts: ['Something I’ve already started', 'A brand-new idea', 'A bigger version of what I do now'] },
  { say: 'Who is it for? Picture one person it will help.', opts: ['Someone a lot like me, a few years ago', 'People going through a big change', 'People who need what I know'] },
  { say: 'Imagine it’s a year from now, and this was your year. What happened?', opts: ['I launched it, and people love it', 'It’s growing, and it feels like me', 'I finally believe in what I’m building'] },
  { say: 'And why does this matter so much to you, right now?', opts: ['I’ve waited long enough', 'I want my work to mean more', 'The people I love are watching'] },
];
const TOP = (...x) => top(...x);
const vipOn = () => !!(S.vip && !S.vip.done && !S.vip.later);   // their welcome is showing (not finished, and not set aside for later)
const vipTalk = () => vipOn() && S.vip.at >= 1 && S.vip.at <= VQ.length;
let vipBusy = false;
function vip() {
  const V = S.vip, at = V.at || 0, top = () => TOP().replace(/<span class="mins[^>]*>[^<]*<\/span>/, '');   // no clock here: the welcome doesn’t count toward their hours
  const vback = (act, t = 'Back') => `<button class="btn back vb" type="button" data-a="${act}">${BACK}${t}</button>`;
  if (at === 0) {   // Mystic’s welcome (a slot for now) and what comes next
    app.innerHTML = top() + `<section class="step vip">
      <span class="kick">A year with Mystica</span>
      <h1>You’re <em>in.</em> Welcome.</h1>
      <div class="vip-vid">${VIP_VIDEO ? `<video src="${VIP_VIDEO}" poster="/img/mystic.jpg" playsinline controls preload="metadata"></video>`
        : `<img src="/img/mystic.jpg" alt="" width="443" height="614"><span class="vv-play" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M6 4l11 6-11 6z"/></svg></span><span class="vv-cap"><b>A welcome from Mystic</b>Coming soon</span>`}</div>
      <p class="lede">You’re one of the first people to spend a whole year with Mystica. Before anything else, she’d love to get to know you: who you are, what you’re building, and what you want from this year.</p>
      <p class="vip-fine">About five minutes. Your welcome doesn’t count toward your hours.</p></section>
      <nav class="foot">${vback('vip-later', 'Later')}<button class="btn go" type="button" data-a="vip-go">Meet Mystica ${ARROW}</button></nav>`;
    return; }
  if (at <= VQ.length) {   // her five questions, in the talk view
    const q = VQ[at - 1], ans = (V.ans || [])[at - 1] || '', refl = (V.refl || [])[at - 1];
    const rep = t => `<button class="ix-rep soft" type="button" data-vopt="${esc(curly(t))}">${esc(curly(t))}</button>`;
    app.innerHTML = top() + `<section class="rv talk"><div class="ix-say ask">
      <p class="ix-cap">Getting to know you · ${at} of ${VQ.length}</p>
      <p class="ix-bub" data-mouth=".52">${vipBusy ? '<span class="thinking"><i></i><i></i><i></i></span>' : esc(curly((refl ? refl.replace(/\s*$/, ' ') : '') + q.say))}</p>
      ${vipBusy ? '' : `<div class="tk-reps">${q.opts.map(rep).join('')}</div>`}
      <div class="ask-row"><label class="field"><textarea rows="1" maxlength="800" placeholder="Or tell me in your own words" aria-label="Your answer">${esc(ans)}</textarea></label><button class="send" type="button" data-a="vip-send" aria-label="Send">${ARROW}</button></div>
      <p class="note vip-note"></p>
      <div class="ix-you"><button class="ix-back vb" type="button" data-a="vip-back">${BACK}Back</button><span class="ver">${VERSION}</span></div>
    </div></section>`;
    app.querySelectorAll('.send,.ix-rep').forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));
    return; }
  if (at === VQ.length + 1) {   // where to keep it: their email, unless they’re signed in
    app.innerHTML = top() + `<section class="step vip">
      <span class="kick">Your goals for the year</span>
      <h1>Where should I <em>keep it?</em></h1>
      <p class="lede">I’ll write up your goals for the year from what you just told me. They’ll live in your own private space in the Mystic Meadow, so you and I can come back to them all year.</p>
      <label class="field"><input type="email" inputmode="email" autocomplete="email" enterkeyhint="go" placeholder="Your email" aria-label="Your email" value="${esc(S.email || '')}"></label><p class="note"></p></section>
      <nav class="foot">${vback('vip-back')}<button class="btn go" type="button" data-a="vip-write">Write my goals ${ARROW}</button></nav>`;
    return; }
  /* their goals report, or Mystica writing it */
  const R = V.rep;
  if (!R) { app.innerHTML = top() + `<section class="step vip"><div class="making"><div><div class="bigorb" aria-hidden="true"><b></b></div>
      <p>${V.err ? 'That didn’t go through. Shall we try again?' : 'Mystica is writing up your goals for the year…'}</p></div></div></section>
      ${V.err ? `<nav class="foot">${vback('vip-back')}<button class="btn go" type="button" data-a="vip-write">Try again ${ARROW}</button></nav>` : ''}`; return; }
  const y = R.you || {}, t = R.them || {}, f = (k, x) => x ? `<div class="vr-f"><small>${k}</small><p>${esc(x)}</p></div>` : '';
  const goals = Array.isArray(R.goals) ? R.goals.filter(Boolean) : [];
  app.innerHTML = top() + `<section class="step vip vrep">
    <span class="kick">Your year with Mystica</span>
    <h1>${esc(R.title || 'Your year')}</h1>${R.line ? `<p class="lede">${esc(R.line)}</p>` : ''}
    ${goals.length ? `<div class="vr-goals"><small>Your goals for the year</small><ol>${goals.map(g => `<li>${esc(g)}</li>`).join('')}</ol></div>` : ''}
    <div class="vr-card"><h3>You</h3>${f('Where you are', y.now)}${f('Where you’re going', y.want)}${f('Why it matters', y.why)}${f('How it will feel', y.feel)}</div>
    ${t.name || t.now || t.want ? `<div class="vr-card"><h3>${esc(t.name || 'Who it’s for')}</h3>${f('Where they are', t.now)}${f('Where they want to be', t.want)}</div>` : ''}
    ${R.remember ? `<blockquote class="vr-rem">${esc(R.remember)}</blockquote>` : ''}
    <div class="vr-meadow"><b>This lives in your Meadow account.</b>
      <p>${V.res === 'sent' ? `I’ve sent a sign-in link to ${esc(S.email || 'your email')}. Open it and your goals will be waiting for you in the Mystic Meadow, all year.` : 'Your goals are waiting for you in the Mystic Meadow, whenever you want to come back to them.'}</p>
      <a class="vr-link" href="../learn/#strategy" target="_blank" rel="noopener">Open it in the Meadow ${ARROW}</a></div>
    <div class="vr-share">${V.shared ? `<p class="int-ok">${V.shared === 'share' ? 'Sent to Mystic. He reads every one himself, and he’ll be glad to meet you.' : 'Kept just for you. You can share it with Mystic any time.'}</p>`
      : `<h2>Would you like Mystic <em>to see it?</em></h2>
      <p>Mystic reads every one himself. It helps him get to know you before your first live call.</p>
      <label class="vr-q" for="vr-want">What do you most want to get out of this year?</label>
      <label class="field"><textarea id="vr-want" rows="3" maxlength="1200" placeholder="In your own words">${esc(V.want || '')}</textarea></label><p class="note"></p>
      <div class="vr-b"><button class="btn go" type="button" data-a="vip-share">Share it with Mystic ${ARROW}</button><button class="vr-priv" type="button" data-a="vip-private">Keep it just for me</button></div>`}</div>
  </section>
  <nav class="foot">${vback('vip-back', 'My answers')}<button class="btn go" type="button" data-a="vip-done">Talk with Mystica ${ARROW}</button></nav>`;
  app.querySelectorAll('.vr-b button').forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));
}
/* the welcome conversation as she and they said it, for writing up their goals */
app.addEventListener('input', e => { if (!e.target.closest('.vip,.rv')) return; const n = app.querySelector('.vip .note.on,.vip-note.on'); if (n) n.classList.remove('on'); app.querySelector('.field.bad')?.classList.remove('bad'); });
const vipMsgs = () => [{ role: 'user', text: 'Hi Mystica. I just joined for a whole year with you.' }].concat(VQ.flatMap((q, i) => [{ role: 'assistant', text: ((S.vip.refl || [])[i] ? S.vip.refl[i] + ' ' : '') + q.say }, { role: 'user', text: (S.vip.ans || [])[i] || '' }]).filter(m => m.text))
  .concat([{ role: 'user', text: 'Please write this up as my goals for the year.' }]);
function vipAnswer(text) {
  const V = S.vip, i = V.at - 1; text = String(text || '').trim();
  if (!text) { const n = app.querySelector('.vip-note'), f = app.querySelector('.ask-row .field'); if (n) { n.textContent = 'A few words is plenty, or tap one above.'; n.classList.add('on'); } if (f) { f.classList.remove('bad'); void f.offsetWidth; f.classList.add('bad'); } return; }
  V.ans = V.ans || []; V.ans[i] = text; V.refl = V.refl || []; ev('vip_answer', { q: i + 1 }); react();
  V.at = i + 2; keep();
  if (V.at > VQ.length) { if (S.acct) return vipWrite(S.acct); return render(); }
  vipBusy = true; render();   // a short reflection on what they said leads into her next question
  Promise.race([ask('nudge', { q: VQ[i].say, last: text, reflect: true }), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 9000))])
    .then(j => { V.refl[i + 1] = j && j.reflect ? curly(j.reflect) : ''; }, () => { V.refl[i + 1] = ''; })
    .then(() => { vipBusy = false; keep(); if (vipTalk()) render(); });
}
async function vipWrite(email) {
  const V = S.vip; S.email = email; S.vid = S.vid || Math.random().toString(36).slice(2, 12); V.at = VQ.length + 2; V.err = false; V.rep = null; keep(); render();
  const body = { email, visit: 'vip-' + S.vid, a: theirs(), snapshot: S.snap, messages: vipMsgs(), commit: '', session: { vip: true, year: S.year || null } };
  try {
    /* a dedicated “goals” write-up once the server has it; until then her strategy write-up, which saves the same way */
    let j = await MC.ask('goals', body).catch(() => null);
    if (!j || !j.title) j = await MC.ask('strategy', body);
    if (!j || !j.title) throw new Error('empty');
    V.rep = j; V.res = 'in';
    if (!(S.acct && S.acct.toLowerCase() === email.toLowerCase()) && sbc) {
      const { error } = await sbc.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + '/learn/?for=strategy' } }); V.res = error ? 'later' : 'sent'; }
    ev('vip_report', { res: V.res });
  } catch (e) { V.err = true; ev('vip_report_fail'); }
  keep(); if (vipOn() && V.at === VQ.length + 2) render();
}

/* ---------- taps ---------- */
app.addEventListener('click', e => {
  const pk0 = e.target.closest('[data-a="persona-peek"]'); if (pk0) { e.preventDefault(); e.stopPropagation(); return personaPeek(pk0); }
  if (!e.target.closest('.pn-peek')) document.querySelectorAll('.pn-peek').forEach(x => closePeek(x));
  const sm = e.target.closest('.pc-more summary'); if (sm) { e.preventDefault(); return slideDetails(sm.parentElement); }
  const ixs = e.target.closest('.ix'); if (ixs && Date.now() - ixSwiped < 400) return; if (ixs && !e.target.closest('a,button,svg') && !IX[S.ip || 0].ask && !IX[S.ip || 0].play && !IX[S.ip || 0].door && !IX[S.ip || 0].pitch) { app.querySelector('[data-a=ix-next]')?.click(); return; }
  const pk = e.target.closest('[data-pick]'); if (pk && S.own && pk.classList.contains('pick')) { const ta = app.querySelector('.mine textarea'); if (ta) { ta.value = pk.dataset.pick + ' '; app.querySelectorAll('.pick').forEach(x => x.classList.toggle('on', x === pk)); const f = app.querySelector('.field'); f.classList.remove('glow'); void f.offsetWidth; f.classList.add('glow'); return; } }
  if (pk) { app.querySelectorAll('.pick,.tile').forEach(x => x.classList.toggle('on', x === pk)); react(); { const k = Q[S.at - 1].k; S.a[k] = k === 'door' ? (pk.dataset.pick.startsWith('Doing more') ? 'have' : 'new') : pk.dataset.pick; } flyStar(pk); return advance(S.at - 1); }
  const c = e.target.closest('[data-chip]'); if (c) { const on = !c.classList.contains('on'); app.querySelectorAll('.chip').forEach(x => x.classList.remove('on')); c.classList.toggle('on', on); return; }
  const idea = e.target.closest('[data-idea]'); if (idea) { const ta = app.querySelector('textarea'); ta.value = idea.dataset.idea; const f = app.querySelector('.field'); f.classList.remove('glow'); void f.offsetWidth; f.classList.add('glow'); return; }
  const fb = e.target.closest('[data-fb]'); if (fb) { const [k, v] = fb.dataset.fb.split(':'); ev('helpful', { at: k, v }); fbSave(k, v);
    const box = fb.closest('.fb');
    if (k === 'end' && v === 'not') { S.fbEnd = 'not'; keep(); box.innerHTML = S.paidId && !S.more ? `<p>I’m sorry it wasn’t what you hoped. Would you like another 25 minutes with me, on the house?</p><div class="fb-b"><button type="button" data-a="fb-more-no">No, thanks</button><button type="button" class="on" data-a="fb-more">Yes, let’s try again</button></div>` : `<p>Would you like a refund?</p><div class="fb-b"><button type="button" data-a="fb-refund-no">No</button><button type="button" class="on" data-a="fb-refund">Yes, please</button></div>`; return; }
    if (v === 'not' || v === 'somewhat') { box.innerHTML = `<p>${v === 'not' ? 'What would help more?' : 'What would make it more helpful?'}</p><label class="field"><textarea rows="2" maxlength="1000" aria-label="Your feedback" placeholder="Anything at all"></textarea></label><div class="fb-b"><button type="button" data-a="fb-skip">Skip</button><button type="button" class="on" data-a="fb-send" data-k="${k}" data-v="${v}">Send</button></div>`; box.querySelector('textarea').focus(); }
    else { S[k === 'end' ? 'fbEnd' : 'fbMid'] = v; keep(); box.outerHTML = '<p class="fb-ok">Thank you.</p>'; }
    return; }
  const vo = e.target.closest('[data-vopt]'); if (vo) { if (!vipBusy) vipAnswer(vo.dataset.vopt); return; }
  const opt = e.target.closest('[data-opt]'); if (opt) return send(opt.dataset.opt);
  const st = e.target.closest('[data-ask]'); if (st) return send(`Help me start “${st.dataset.ask}”.`);
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
  if (a === 'start') { S.at = 1; ev('start'); return render(); }
  if (a === 'welc-go') { ev('welc_go'); S.welc = 2; return render(); }
  if (a === 'welc-q') { ev('welc_q'); S.welc = 0; S.chat.push({ role: 'user', text: 'I’m ready. Let’s begin.' }, { role: 'assistant', text: WELC.first.say, first: 1 }); S.topts = WELC.first.opts.slice(); return render(); }
  if (a === 'welc-back') { if (S.welc === 2) S.welc = 1; else { S.chat = []; S.topts = []; S.welc = 2; } return render(); }
  if (a === 'vip-go') { S.vip.at = 1; S.vip.later = false; ev('vip_start'); return render(); }
  if (a === 'vip-later') { S.vip.later = true; ev('vip_later'); keep(); return render(); }
  if (a === 'vip-resume') { S.vip.later = false; keep(); return render(); }
  if (a === 'vip-send') { if (vipBusy) return; return vipAnswer(app.querySelector('.ask-row textarea')?.value); }
  if (a === 'vip-back') { vipBusy = false; const V = S.vip, ta = app.querySelector('.ask-row textarea'); if (ta && V.at >= 1 && V.at <= VQ.length) { V.ans = V.ans || []; V.ans[V.at - 1] = ta.value.trim(); }
    V.at = V.at > VQ.length + 1 ? (S.acct ? VQ.length : VQ.length + 1) : Math.max(0, V.at - 1); if (V.at <= VQ.length + 1) { V.err = false; } keep(); return render(); }
  if (a === 'vip-write') { const inp = app.querySelector('.vip input[type=email]'), v = (inp ? inp.value : S.acct || S.email || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { const f = app.querySelector('.vip .field'), n = app.querySelector('.vip .note'); if (f) { f.classList.remove('bad'); void f.offsetWidth; f.classList.add('bad'); } if (n) { n.textContent = 'That email doesn’t look quite right.'; n.classList.add('on'); } return; }
    document.activeElement?.blur(); return vipWrite(v); }
  if (a === 'vip-share' || a === 'vip-private') { const V = S.vip, want = (app.querySelector('#vr-want')?.value || '').trim(); V.want = want; V.shared = a === 'vip-share' ? 'share' : 'private';
    if (V.shared === 'share') fbSave('vip_share', 'share', [`What I most want from this year: ${want || '(not said)'}`, `Goals: ${V.rep?.title || ''}${V.rep?.line ? ' · ' + V.rep.line : ''}`, `Email: ${S.email || S.acct || ''}`, `Year checkout: ${S.year || V.sid || ''}`, `Report: mystica_strategies, visit vip-${S.vid}`].join('\n').slice(0, 1990));
    ev('vip_' + V.shared, { want: !!want }); keep(); return render(); }
  if (a === 'vip-done') { S.vip.done = true; ev('vip_done'); keep(); render(); runClock(); return; }
  if (a === 'back' && S.at <= 1 && !S.paid) { S.seen = false; return render(); }
  if (a === 'back') { if (S.at > 0 && S.at <= STEPS) readQ(S.at - 1); if (rec) rec.stop(); S.own = null; S.noOwn = null; S.at = Math.max(1, S.at - 1); if (S.at <= STEPS) S.snap = S.snap; return render(); }
  if (a === 'rv-next') { react(); return rvGo(1); }
  if (a === 'rv-back') return rvGo(-1);
  if (a === 'ix-next') { const p = IX[S.ip || 0];
    if ((p.more || p.side) && !S.ib) return ixBeat(1);
    return ixGo(1); }
  if (a === 'song-yes' || a === 'song-no') { S.snd = a === 'song-yes' ? 'on' : 'off'; if (S.snd === 'on') S.sndYes = true; keep(); if (S.snd === 'on') song.play(); song.paint(); ev('song_' + S.snd); return ixGo(1); }
  if (a === 'snd') { if (song.on()) { S.snd = 'off'; song.stop(); } else { S.snd = 'on'; song.play(); } keep(); song.paint(); ev('song_toggle_' + S.snd); return; }
  if (a === 'ix-back') return ixGo(-1);
  if (a === 'ix-door') { S.a.door = b.dataset.door; S.dream = 'yes'; syncQ(); keep(); ev('door', { door: S.a.door }); return ixGo(1); }
  if (a === 'ix-yes' || a === 'ix-maybe') { S.dream = a === 'ix-yes' ? 'yes' : 'maybe'; ev('intro_' + S.dream); return ixGo(1); }
  if (a === 'ix-play') {   // her three stars fly down to where the game star waits, her world falls away, the lake opens around them
    ev('intro_play'); const sec = app.querySelector('.ix'); const go = () => { ixFrom = -1; S.intro = true; gameIn = true; render(); };
    if (!sec || sec.classList.contains('ix-out') || matchMedia('(prefers-reduced-motion: reduce)').matches) return go();
    const tx = innerWidth / 2, ty = innerHeight * .8;
    sec.querySelectorAll('.ix-stars i').forEach((st, k) => { const r = st.getBoundingClientRect(), f = document.createElement('i'); f.className = 'ix-fly'; f.textContent = '★'; f.style.left = r.left + 'px'; f.style.top = r.top + 'px'; document.body.appendChild(f); st.style.visibility = 'hidden';
      f.animate([{ transform: 'translate(0,0) scale(1) rotate(0deg)' }, { transform: `translate(${tx - r.left - r.width / 2}px,${ty - r.top - r.height / 2}px) scale(1.5) rotate(${300 + k * 60}deg)` }], { duration: 720, delay: k * 90, easing: 'cubic-bezier(.55,0,.3,1)', fill: 'forwards' });
      f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: 1150, fill: 'forwards' }).onfinish = () => f.remove(); });
    sec.classList.add('ix-out'); setTimeout(go, 760); return; }
  if (a === 'ix-again') { ixFrom = -1; S.intro = false; S.ip = IX.length - 1; return render(); }
  if (a === 'meet-yes') { if (!S.email) { const o = app.querySelector('.out') || app.querySelector('.meet'); const f = o && o.querySelector('.int-f');
      if (o && !f) { o.insertAdjacentHTML('beforeend', `<div class="int-f"><label class="field"><input type="email" inputmode="email" autocomplete="email" enterkeyhint="send" placeholder="Your email" aria-label="Your email"></label><button class="btn go" type="button" data-a="int-send">Count me in ${ARROW}</button><p class="note"></p></div>`); o.querySelector('.int-f input').focus(); }
      return; } return meetAnswer(true); }
  if (a === 'int-send') { const inp = app.querySelector('.int-f input'), v = (inp?.value || '').trim(), n = app.querySelector('.int-f .note');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { n.textContent = 'That email doesn’t look quite right.'; n.classList.add('on'); return; }
    S.email = v; keep(); return meetAnswer(true); }
  if (a === 'meet-no') return meetAnswer(false);
  if (a === 'mys-want') { ev('mystica_want'); if (S.email) { interest(S.email, 'mystica'); S.mys = 'yes'; keep(); return render(); }
    const o = app.querySelector('.price-card'); if (o && !o.querySelector('.int-f')) { b.remove(); o.insertAdjacentHTML('beforeend', `<div class="int-f"><label class="field"><input type="email" inputmode="email" autocomplete="email" enterkeyhint="send" placeholder="Your email" aria-label="Your email"></label><button class="btn year" type="button" data-a="mys-send">Request early access</button><p class="note"></p></div>`); } return; }
  if (a === 'mys-send') { const inp = app.querySelector('.price-card .int-f input'), v = (inp?.value || '').trim(), n = app.querySelector('.price-card .int-f .note');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { const f = app.querySelector('.price-card .field'); f.classList.remove('bad'); void f.offsetWidth; f.classList.add('bad'); n.textContent = 'That email doesn’t look quite right.'; n.classList.add('on'); return; }
    document.activeElement?.blur(); interest(v, 'mystica'); S.mys = 'yes'; keep(); ev('mystica_request'); return render(); }
  if (a === 'throw') return game.go && game.go();
  if (a === 'retry') return game.retry && game.retry();
  if (a === 'keep') return game.keep && game.keep();
  if (a === 'again') { S.won = false; MC.balance.set(0); return render(); }
  if (a === 'spend') { S.seen = true; S.at = S.a.door ? 2 : 1; ev('spend'); return render(); }
  if (a === 'mic') return listen();
  if (a === 'pf-shuffle') { pfLoad().then(({ k }) => { S.pface = k.shuffle(); pfPaint(); pfCtl?.set(S.pface); const f = app.querySelector('.pf-face'); f?.animate([{ transform: 'scale(.85) rotate(-6deg)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,1.6,.5,1)' }); }); ev('persona_shuffle'); return; }
  if (a === 'pf-edit') { const kit = app.querySelector('.pf-kit'), open = kit.hidden; kit.hidden = !open; b.setAttribute('aria-expanded', open); b.textContent = open ? 'Done' : 'Change the look';
    if (open && !kit.childElementCount) pfLoad().then(({ k, m }) => { pfCtl = k.mountChoices(kit, { draw: f => m.avatarSvg(f), start: S.pface, onChange: x => { S.pface = x; pfPaint(); } }); });
    if (open) ev('persona_edit'); return; }
  if (a === 'pf-namepick') { const inp = app.querySelector('.pf-name input'); const pool = NAMES.filter(n => n !== inp.value); inp.value = pool[Math.floor(Math.random() * pool.length)]; inp.dispatchEvent(new Event('input')); const f = app.querySelector('.field'); f.classList.remove('glow'); void f.offsetWidth; f.classList.add('glow'); return; }
  if (a === 'own') { const q = Q[S.at - 1]; S.own = q.k; question(S.at - 1); const ta = app.querySelector('.mine textarea'), sel = app.querySelector('.pick.on'); if (ta && !ta.value && sel) ta.value = sel.dataset.pick + ' '; typeOn(); if (canTalk) listen(); return; }
  if (a === 'own-back') { if (rec) rec.stop(); S.own = null; S.noOwn = Q[S.at - 1].k; question(S.at - 1); typeOn(); return; }
  if (a === 'next') {
    const i = S.at - 1, v = readQ(i);
    if (!v) { const f = app.querySelector('.field'); f.classList.remove('bad'); void f.offsetWidth; f.classList.add('bad'); const n = app.querySelector('.note'); n.textContent = Q[i].need || 'A few words is plenty.'; n.classList.add('on'); f.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    flyStar(app.querySelector('.field') || app.querySelector('.pf-face') || app.querySelector('.btn.go')); return advance(i);
  }
  if (a === 'retry') return making();
  if (a === 'pay') { ev('pay_tap'); return MC.pay.open(); }   // a new tab, so her song keeps playing here
  if (a === 'end-share') { const box = b.closest('.fb'), t = box.querySelector('textarea').value.trim(), may = box.querySelector('.fb-chk input').checked, nm = box.querySelector('.fb-name input').value.trim();
    if (!t) { const n = box.querySelector('.note'); n.textContent = 'Write a few words, or tap Skip.'; n.classList.add('on'); return; }
    fbSave('share', may ? 'testimonial' : 'private', t, { name: nm || null, may_share: may }); ev('shared', { testimonial: may }); S.endStep = 'commit'; bonus(); keep(); render(); runClock(); return; }
  if (a === 'end-commit') { const box = b.closest('.fb'), t = box.querySelector('textarea').value.trim();
    if (!t) { const n = box.querySelector('.note'); n.textContent = 'Write a few words, or tap Skip.'; n.classList.add('on'); return; }
    S.commit = t; fbSave('commit', null, t); ev('committed'); S.endStep = 'rate'; keep(); render(); return; }
  if (a === 'end-skip') { ev('end_skip', { k: b.dataset.k }); S.endStep = b.dataset.k === 'share' ? 'commit' : 'rate'; keep(); render(); return; }
  if (a === 'fb-more') { S.more = true; MC.balance.add(PAID_MINUTES * 60); ev('more_time'); fbSave('more_time', 'yes'); keep(); render(); runClock(); return; }
  if (a === 'fb-more-no') { ev('more_time_no'); fbSave('more_time', 'no'); b.closest('.fb').innerHTML = `<p>Would you like a refund?</p><div class="fb-b"><button type="button" data-a="fb-refund-no">No</button><button type="button" class="on" data-a="fb-refund">Yes, please</button></div>`; return; }
  if (a === 'fb-refund' || a === 'fb-refund-no') { const y = a === 'fb-refund'; ev(y ? 'refund_ask' : 'refund_no'); fbSave('refund', y ? 'yes' : 'no', y ? S.paidId || null : null);
    const box = b.closest('.fb'); if (!y) { box.innerHTML = `<p>Thank you for being honest. What would have made it more helpful?</p><label class="field"><textarea rows="2" maxlength="1000" aria-label="Your feedback" placeholder="Anything at all"></textarea></label><div class="fb-b"><button type="button" data-a="fb-skip" data-k="end">Skip</button><button type="button" class="on" data-a="fb-send" data-k="end" data-v="not">Send</button></div>`; return; }
    box.innerHTML = `<p>Of course. Mystic will refund your $5 within a few days.${S.email ? '' : ' Where should he send word?'}</p>${S.email ? '' : '<label class="field"><input type="email" inputmode="email" autocomplete="email" placeholder="Your email" aria-label="Your email"></label>'}<p>What would have made it more helpful?</p><label class="field"><textarea rows="2" maxlength="1000" aria-label="Your feedback" placeholder="Anything at all"></textarea></label><div class="fb-b"><button type="button" class="on" data-a="fb-send" data-k="end" data-v="refund">Send</button></div>`; return; }
  if (a === 'fb-send' || a === 'fb-skip') { const em = b.closest('.fb')?.querySelector('input[type=email]')?.value.trim(); if (em && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { S.email = em; fbSave('refund_email', 'yes', em); } const box = b.closest('.fb'), t = box.querySelector('textarea')?.value.trim(); if (a === 'fb-send' && t) { fbSave(b.dataset.k + '_words', b.dataset.v, t); if (b.dataset.v !== 'refund' && bonus()) { keep(); render(); runClock(); return; } }
    const k = (b.dataset.k || box.querySelector('[data-k]')?.dataset.k) === 'end' ? 'fbEnd' : 'fbMid'; S[k] = 'given'; keep(); box.outerHTML = '<p class="fb-ok">Thank you. That helps Mystic make me better.</p>'; return; }
  if (a === 'sheet-open') { ev('year_offer_seen', { stage: S.stage || 'clarify' }); const y = app.querySelector('.tk-sheet.yr'); y.hidden = false; y.scrollTop = 0; return; }
  if (a === 'sheet-close') { b.closest('.tk-sheet').hidden = true; return; }
  if (a === 'mystic-open') { ev('mystic_open'); const m = app.querySelector('.tk-sheet.mm'); if (m) { m.hidden = false; m.scrollTop = 0; } return; }
  if (a === 'mystic-close') { app.querySelector('.tk-sheet.mm').hidden = true; return; }
  if (a === 'report-open' || a === 'pause-open') { const k = a === 'report-open' ? 'report' : 'pause'; ev(k + '_open'); app.querySelector('.ks-' + k).hidden = false; return; }
  if (a === 'keep-go') { const k = b.dataset.k, box = b.closest('.ks-body'), inp = box.querySelector('input'), v = (inp ? inp.value : S.acct || '').trim(), n = box.querySelector('.note');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { n.textContent = 'That email doesn’t look quite right.'; n.classList.add('on'); return; }
    b.disabled = true; b.textContent = k === 'report' ? 'Writing it up…' : 'Saving…';
    keepTo(k, v).then(res => { ev(k === 'report' ? 'report_sent' : 'pause_saved', { acct: res === 'in' }); if (k === 'report') S.rep = 1; keep();
      box.innerHTML = res === 'in' ? (k === 'report' ? '<a class="btn go" href="/learn/#strategy">Open my strategy</a>' : '<p class="int-ok">Saved. Come back whenever you’re ready.</p>')
        : `<p class="int-ok">${k === 'report' ? 'It’s ready. Check your email for your link to your strategy.' : 'Saved. Check your email for your link, and come back to me whenever you’re ready.'}</p>`; },
      () => { b.disabled = false; b.textContent = 'Try again'; n.textContent = 'That didn’t go through. Please try again.'; n.classList.add('on'); });
    return; }
  if (a === 'year-buy') { ev('year_tap'); if (!YEAR) return; if (!window.open(YEAR, '_blank')) location.href = YEAR; return; }
  if (a === 'year-spot') { const inp = app.querySelector('.year-offer input'), v = (inp?.value || S.email || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { const n = app.querySelector('.year-offer .note'); if (n) { n.textContent = 'That email doesn’t look quite right.'; n.classList.add('on'); } return; }
    S.email = v; S.mys = 'yes'; ev('year_spot'); interest(v, 'mystica'); sendVision(v); keep(); render(); app.querySelector('.tk-sheet.yr').hidden = false; return; }
  if (a === 'mys-spot') { ev('mystica_want'); if (S.email) interest(S.email, 'mystica'); S.mys = 'yes'; keep(); return render(); }
  if (a === 'send') { const ta = app.querySelector('.ask-row textarea'); const t = ta.value.trim(); ta.value = ''; return send(t); }
  if (a === 'tosofar') { ev('time_up_go', { at: S.at }); S.own = null; S.at = STEPS + 1; S.snap = null; return render(); }
  if (a === 'tosnap') { S.paid = false; S.at = STEPS + 1; return render(); }
  if (a === 'tomys') { S.paid = true; return render(); }
  if (a === 'offer') { S.offer = true; ev('pay_offer', { at: 'vision' }); keep(); scrollTo(0, 0); return render(); }
  if (a === 'offer-back' && S.eo) { S.eo = false; S.openK = null; if (!S.snap && !S.paid) { localStorage.removeItem(KEY); location.replace(location.pathname); return; } if (!S.paidId) S.offer = false; keep(); return render(); }
  if (a === 'offer-back') { if (!S.snap) { localStorage.removeItem(KEY); location.replace(location.pathname); return; }   // came from the email on a new device: start fresh with her
    S.offer = false; keep(); return render(); }
  if (a === 'save-open') { ev('save_open'); const sv = app.querySelector('.tk-sheet.sv'); if (sv) { sv.hidden = false; sv.scrollTop = 0; } return; }
  if (a === 'save-close') { app.querySelector('.tk-sheet.sv').hidden = true; return; }
});

/* back from Stripe: ?paid=<checkout session> unlocks the five minutes (a server check comes before this goes live) */
const qs = new URLSearchParams(location.search);
/* signed in (the Meadow’s session, or the link in their email): pick up paused minutes saved to their account */
if (sbc) sbc.auth.getSession().then(async ({ data }) => { const u = data?.session?.user; if (!u) return; S.acct = u.email; S.email = S.email || u.email;
  const { data: rows } = await sbc.from('mystica_strategies').select('visit,session,updated_at').not('session', 'is', null).order('updated_at', { ascending: false }).limit(1);
  const r = rows?.[0], want = qs.get('resume') || location.hash.includes('access_token');
  if (location.hash.includes('access_token') || qs.get('resume')) history.replaceState(null, '', location.pathname);
  if (r?.session?.left > 0 && r.session.paidId && (want || !S.paidId)) { Object.assign(S, r.session, { paid: true, acct: u.email, savedAt: Date.parse(r.updated_at) }); S.vid = r.visit; ev('resumed'); }
  keep(); render(); runClock(); }).catch(() => {});
setTimeout(() => checkQty(), 1500);
/* back from the $500 checkout (the year’s Stripe link returns to /build/?year={CHECKOUT_SESSION_ID}): a year with Mystica.
   Their first 5 hours start now, then Mystica’s VIP welcome; Mystic follows up himself (Stripe tags them in Kit) */
const vipStart = sid => { if (!S.vip || S.vip.sid !== sid) S.vip = { sid, at: 0 }; };
if (qs.get('year')) { const y = qs.get('year'); if (S.year !== y) { S.year = y; ev('year_paid', { sid: y.slice(0, 80), live: y.startsWith('cs_live_') });
    if (!S.snap) { S.won = S.seen = S.intro = true; S.snap = { title: '' }; S.rvDone = true; S.at = STEPS + 1; }
    if (S.snap) { MC.balance.add(300 * 60); S.paid = true; S.paidId = S.paidId || y; S.qtyDone = true; S.endStep = null; S.tb = S.tbGo = 'paid'; }
    vipStart(y); }
  history.replaceState(null, '', location.pathname); keep();
  if (window.opener) { try { window.close(); } catch (_) {} } }
/* a preview of the VIP welcome on staging and localhost: /build/?vip=preview (no minutes added) */
if (qs.get('vip') === 'preview' && (/\/stage\//.test(location.pathname) || location.hostname === 'localhost')) { if (!S.snap) { S.won = S.seen = S.intro = true; S.snap = { title: '' }; S.rvDone = true; S.at = STEPS + 1; } S.paid = true; vipStart('preview'); history.replaceState(null, '', location.pathname); keep(); }
if (qs.get('paid') && !S.snap) { S.won = S.seen = true; S.intro = true; S.snap = { title: '' }; S.rvDone = true; S.at = STEPS + 1; ev('paid_fresh'); }   // paid on a device without their vision (from the email): unlock all the same
if (qs.get('paid') && S.snap) { if (MC.balance.credit(qs.get('paid'))) { S.tb = null; S.thx = S.paidId; ev('paid', { sid: S.paidId.slice(0, 80), live: S.paidId.startsWith('cs_live_') }); } S.paid = true; history.replaceState(null, '', location.pathname); keep(); if (window.opener) { try { window.close(); } catch (_) {} } }
/* paid in the other tab: this tab picks it up and carries on with her, song and all; the checkout tab closes itself */
addEventListener('storage', e => { if (e.key !== KEY || !e.newValue) return; let n; try { n = JSON.parse(e.newValue); } catch (_) { return; }
  if ((n.paidId && n.paidId !== S.paidId) || (n.year && n.year !== S.year)) { Object.assign(S, n); render(); window.focus(); checkQty(); } });

if (qs.get('see') === 'offer') { S.eo = true; if (!S.won) { S.won = S.seen = S.intro = true; } if (!S.paidId) { S.offer = true; if (!S.snap) S.at = STEPS + 1; } ev('pay_offer', { at: 'email' }); keep();   // from the email: always the page that shows what she can do, even for someone who has paid before
  S.openK = qs.get('open') || null; history.replaceState(null, '', location.pathname);
  if (S.openK) setTimeout(() => app.querySelector(`.pc-more details[data-k="${S.openK}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 900); }
if (qs.has('reset')) { localStorage.removeItem(KEY); location.replace(location.pathname); }
else render();
/* tapping the logo asks first, in a small card under it, so nobody loses their place */
(() => {
  const m = document.createElement('div'); m.className = 'brandmenu'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'Midlife Mystic'); m.hidden = true;
  m.innerHTML = `<p>Learn more about <b>Midlife Mystic?</b></p><a class="bm-go" href="https://midlife-mystic.com/" target="_blank" rel="noopener">Take me there</a><button class="bm-x" type="button">Close</button><button class="bm-priv mm-privacy" type="button" data-mm-privacy>Privacy</button>`;
  document.body.append(m);
  const open = on => { const av = document.querySelector('.brand .lg-av')?.getBoundingClientRect(); if (on && av) { m.style.left = (av.left + av.width / 2) + 'px'; m.style.top = (av.bottom + 8) + 'px'; } m.hidden = !on; if (on) { const w = m.offsetWidth, x = parseFloat(m.style.left) || innerWidth / 2; m.style.left = Math.max(w / 2 + 12, Math.min(innerWidth - w / 2 - 12, x)) + 'px'; m.classList.remove('on'); void m.offsetWidth; m.classList.add('on'); ev('brand_menu'); } };
  document.addEventListener('click', e => { const br = e.target.closest('.brand');
    if (br) { e.preventDefault(); open(m.hidden); return; }
    if (e.target.closest('.bm-x') || e.target.closest('.bm-priv')) { open(false); return; }
    if (e.target.closest('.bm-go')) { ev('brand_go'); setTimeout(() => open(false), 200); return; }
    if (!m.hidden && !e.target.closest('.brandmenu')) open(false); });
})();
/* PostHog and the consent card (consent.js, shared with the homepage and the app). Cookieless until they say yes; with a yes,
   recordings show only the layout and their taps: every word on her screens is hidden (her questions, their answers, the chips
   that echo them, the snapshot, the offer, the chat), and only the comic-book story and the game, which are the same for everyone, show.
   The card waits for a pause: never over the story, the game, her questions or the offer. The first pause is the “You have 3 minutes”
   badge (her clock hasn’t started), which lifts to make room; the next is while she’s putting the snapshot together. */
if (window.MMConsent) {
  MMConsent.posthog({ maskAllText: true, props: { page: 'build', build_version: VERSION },
    maskTextSelector: `#app > :not(.ix):not(.lake), #app > :not(.ix):not(.lake) *, body > :not(#app):not(.mmc):not(#boot), body > :not(#app):not(.mmc):not(#boot) *`,
    blockSelector: 'iframe, .ph-no-capture' });
  MMConsent.init({ pink: '#ed248e', where: 'behind the Midlife Mystic logo at the top',
    clear: () => {
      if (document.querySelector('.thx, .brandmenu:not([hidden]), .secret.on, .pn-peek, .talk, .tk-sheet:not([hidden]), dialog[open]')) return false;
      const tb = document.querySelector('.tbadge:not(.go) .tb-in'); if (tb) return innerHeight >= tb.offsetHeight + 300;   // room for both, the badge lifted
      const mk = app.querySelector('.rv.mk .ix-bub'); if (mk) return !MMConsent.covers([mk]);
      return false; } });
  MMConsent.ask();
}
/* a secret: swipe down on the logo and a tiny version number slides out (and the browser is marked as Mystic’s); swipe up, tap anywhere, or wait, and it tucks away */
(() => {
  const dr = document.createElement('div'); dr.className = 'secret'; dr.setAttribute('aria-hidden', 'true'); const STAGING = /\/stage\//.test(location.pathname) || location.hostname === 'localhost';   // the Start over button is only on staging
  dr.innerHTML = `<span>v${VERSION}</span><span class="sec-me" hidden>Marked as you</span>${STAGING ? '<button class="sec-reset" type="button">Start over</button>' : ''}`; document.body.append(dr);
  if (STAGING) dr.querySelector('.sec-reset').addEventListener('click', () => { ev('restart'); try { song.stop(); } catch (_) {} try { localStorage.removeItem(KEY); } catch (_) {} location.reload(); });
  let y0 = null, x0 = 0, swiped = false, t = 0, onBrand = false;
  const open = on => { const av = document.querySelector('.brand .lg-av')?.getBoundingClientRect(); if (on && av) { dr.style.left = (av.left + av.width / 2) + 'px'; dr.style.top = (av.bottom + 6) + 'px'; } dr.classList.toggle('on', on); dr.setAttribute('aria-hidden', String(!on)); clearTimeout(t); if (on) { try { localStorage.setItem('mm-me', '1'); } catch (_) {} dr.querySelector('.sec-me').hidden = !isMe(); ev('secret'); t = setTimeout(() => open(false), 6000); } };   // the swipe also marks this browser as Mystic’s (one swipe in Instagram’s browser); only ?me=0 unmarks
  document.addEventListener('pointerdown', e => { y0 = e.clientY; x0 = e.clientX; swiped = false; onBrand = !!e.target.closest('.brand');
    if (e.target.closest('.brand')) e.target.closest('.brand').addEventListener('dragstart', d => d.preventDefault(), { once: true }); }, true);
  document.addEventListener('pointermove', e => { if (y0 === null) return; const dy = e.clientY - y0, flat = Math.abs(e.clientX - x0) < 60;
    if (!dr.classList.contains('on') && dy > 36 && flat && onBrand) { swiped = true; y0 = null; open(true); if (navigator.vibrate) navigator.vibrate(10); }
    else if (dr.classList.contains('on') && dy < -24 && flat) { swiped = true; y0 = null; open(false); } }, true);
  document.addEventListener('pointerup', e => { if (e.target.closest('.sec-reset')) { y0 = null; return; } if (y0 !== null && dr.classList.contains('on') && !swiped && Math.abs(e.clientY - y0) < 8) open(false); y0 = null; }, true);
  document.addEventListener('pointercancel', () => { y0 = null; }, true);
  document.addEventListener('click', e => { if (swiped || (onBrand && !e.target.closest('.brand'))) { e.preventDefault(); e.stopPropagation(); swiped = false; onBrand = false; } }, true);
})();


/* first load: a quiet bar fills while the pictures and type arrive, then the page appears all at once */
{ const boot = document.getElementById('boot'), bar = document.getElementById('bootbar');
  if (boot) { const srcs = [...new Set(IX.map(p => `/img/comic/${p.img}.webp`))].concat(['/img/brand-avatar.webp', '/img/newsprint.png', '/img/lake.webp']); let done = 0;
    const step = () => { done++; bar.style.width = (6 + 94 * done / (srcs.length + 1)) + '%'; };
    const jobs = srcs.map(u => new Promise(r => { const im = new Image(); im.onload = im.onerror = () => { step(); r(); }; im.src = u; })).concat(document.fonts.ready.then(step));
    Promise.race([Promise.all(jobs), new Promise(r => setTimeout(r, 7000))]).then(() => { bar.style.width = '100%'; setTimeout(() => { boot.style.opacity = 0; setTimeout(() => boot.remove(), 500); render(); }, 220); }); } }
})();