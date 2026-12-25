/* Build like a Mystic (working title). A few SCALE questions with Mystica, a free one-page snapshot and a next step,
   then $5 for five minutes more with her: a build path for their idea, and a companion to start the first step.
   Words here are drafts for Mystic to change. Forms on phones: no focus is ever moved for them, 16px+ fields,
   errors glow and nudge, and every step has a Back button. */
(() => {
const VERSION = 'b0.1';
const FN = 'https://gnxytgyakfpplgbwnbij.supabase.co/functions/v1/mystic-build';
const SB = 'https://gnxytgyakfpplgbwnbij.supabase.co', SB_KEY = 'sb_publishable_ZCNNbOQYQL9xx_wuzZUciA_BW7q6IH3';
const PAY = window.BUILD_PAY || '';                    // the $5 payment link (set in index.html)
const MLAM = 'https://marketlikeamystic.com/';
const MINUTES = 5;
const KEY = 'mm-build';
const app = document.getElementById('app');
const S = Object.assign({ at: 0, a: {}, snap: null, path: null, chat: [], left: MINUTES * 60, paid: false }, JSON.parse(localStorage.getItem(KEY) || '{}'));
const keep = () => localStorage.setItem(KEY, JSON.stringify(S));
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const curly = s => String(s ?? '').replace(/(^|[\s(“])'/g, '$1‘').replace(/'/g, '’').replace(/(^|[\s(‘])"/g, '$1“').replace(/"/g, '”');
const STAR = '<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c.6 4.6 2.9 6.9 7.5 7.5-4.6.6-6.9 2.9-7.5 7.5-.6-4.6-2.9-6.9-7.5-7.5 4.6-.6 6.9-2.9 7.5-7.5z" fill="currentColor"/><circle cx="19.5" cy="18.5" r="1.4" fill="currentColor"/></svg>';
const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
async function ask(mode, extra = {}) {
  const r = await fetch(FN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode, a: S.a, ...extra }) });
  const j = await r.json(); if (!r.ok || j.error) throw new Error(j.error || r.status); return j;
}
/* a little tracking, never their words */
const ev = (name, props = {}) => { try { fetch(`${SB}/rest/v1/app_events`, { method: 'POST', headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ event: 'build_' + name, props, version: VERSION, device: /Mobi/.test(navigator.userAgent) ? 'phone' : 'desktop' }) }).catch(() => {}); } catch (e) {} };

/* ---------- the questions (SCALE: you, then them) ---------- */
const Q = [
  { k: 'idea', kick: 'Your idea', h: 'What do you want to <em>build?</em>', mys: 'An app, a business, a project. A sentence or two is plenty, messy is fine.', ph: 'An app that…', need: 'Tell me a little about it, even one line.' },
  { k: 'now', kick: 'Where you are', h: 'Where are you with it <em>right now?</em>', chips: ['Just an idea', 'I’ve sketched it out', 'I’ve started building', 'It’s live, but stuck'], ph: 'Anything else about where it’s at (optional)', opt: true },
  { k: 'goal', kick: 'Where you’re going', h: 'A year from now, what would make you <em>proud?</em>', mys: 'Picture it going even better than you’d dare hope.', ph: 'People are…' },
  { k: 'who', kick: 'Who it’s for', h: 'Who is it <em>for?</em>', mys: 'The one person you most want to help. Picture them.', ph: 'People who…' },
  { k: 'want', kick: 'Where they’re going', h: 'What does that person want <em>most?</em>', mys: 'Not your app. What they want for their life.', ph: 'They want…' },
];
const STEPS = Q.length;
const dots = i => `<div class="dots">${Q.map((_, j) => `<i class="${j === i ? 'on' : j < i ? 'done' : ''}"></i>`).join('')}</div>`;
const top = right => `<header class="top"><a class="brand" href="https://midlife-mystic.com/" style="color:inherit;text-decoration:none">Mystic <b>Method</b></a>${right || ''}</header>`;
const foot = (go, back = true, goLabel = 'Next') => `<nav class="foot">${back ? `<button class="btn back" type="button" data-a="back">${BACK}Back</button>` : ''}${go ? `<button class="btn go" type="button" data-a="${go}">${goLabel} ${ARROW}</button>` : ''}</nav>`;

function render() {
  keep(); window.scrollTo(0, 0);
  if (S.paid) return paid();
  if (S.at === 0) return welcome();
  if (S.at <= STEPS) return question(S.at - 1);
  if (!S.snap) return making();
  return snapshot();
}

function welcome() {
  app.innerHTML = top() + `<section class="step">
    <span class="kick">Build like a Mystic</span>
    <h1>Get clear on what you’re <em>building.</em></h1>
    <p class="lede">Five questions with Mystica. You’ll leave with a one-page snapshot of your idea and your very next step. Free.</p>
    <ul class="promise"><li><i>1</i>Where you are, and where you want to go</li><li><i>2</i>Who it’s for, and what they want most</li><li><i>3</i>The bridge between the two, and your next step</li></ul>
    <p class="ver">${VERSION}</p></section>` + `<nav class="foot"><a class="btn back" href="https://midlife-mystic.com/">${BACK}Back</a><button class="btn go" type="button" data-a="start">Start ${ARROW}</button></nav>`;
}

function question(i) {
  const q = Q[i], v = S.a[q.k] || '', chips = q.chips || [];
  const chosen = chips.find(c => v.startsWith(c));
  app.innerHTML = top(dots(i)) + `<section class="step">
    <span class="kick">${q.kick}</span><h2>${q.h}</h2>
    ${q.mys ? `<div class="mys">${STAR}<p>${q.mys}</p></div>` : ''}
    ${chips.length ? `<div class="chips">${chips.map(c => `<button type="button" class="chip${c === chosen ? ' on' : ''}" data-chip="${esc(c)}">${c}</button>`).join('')}</div>` : ''}
    <label class="field"><textarea rows="3" maxlength="600" placeholder="${esc(q.ph)}" aria-label="${esc(q.kick)}">${esc(chosen ? v.slice(chosen.length).replace(/^\s*[·.—-]\s*/, '') : v)}</textarea></label>
    <p class="note"></p>
    <button class="help" type="button" data-a="help">${STAR.replace('class="star"', '')}Help me answer</button>
    <div class="ideas"></div></section>` + foot('next');
  const ta = app.querySelector('textarea');
  ta.addEventListener('input', () => { app.querySelector('.field').classList.remove('bad'); app.querySelector('.note').classList.remove('on'); });
  app.querySelectorAll('.chip,.help,.ideas,.btn').forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));   // the keyboard stays up
}
function readQ(i) {
  const q = Q[i], ta = app.querySelector('textarea'), chip = app.querySelector('.chip.on')?.dataset.chip;
  const t = ta.value.trim(); S.a[q.k] = chip ? (t ? `${chip} · ${t}` : chip) : t; return S.a[q.k];
}
async function help(i) {
  const b = app.querySelector('.help'), box = app.querySelector('.ideas'); b.disabled = true; b.lastChild.textContent = 'Mystica is thinking…';
  try {
    readQ(i); const { options } = await ask('nudge', { q: Q[i].h.replace(/<[^>]+>/g, '') });
    box.innerHTML = (options || []).slice(0, 3).map(o => `<button type="button" data-idea="${esc(curly(o))}">${esc(curly(o))}</button>`).join('');
    box.querySelectorAll('button').forEach(x => x.addEventListener('mousedown', e => e.preventDefault()));
    ev('help', { q: Q[i].k });
  } catch (e) { box.innerHTML = '<p class="note on">Mystica is resting for a moment. Try again soon.</p>'; }
  b.disabled = false; b.lastChild.textContent = 'More ideas';
}

function making() {
  app.innerHTML = top() + `<section class="step making"><div>${STAR}<p>Reading what you shared…</p></div></section>` + foot(null);
  const lines = ['Reading what you shared…', 'Finding the heart of it…', 'Looking for your next step…'], p = app.querySelector('.making p'); let n = 0;
  const tick = setInterval(() => { p.style.opacity = 0; setTimeout(() => { p.textContent = lines[++n % lines.length]; p.style.opacity = 1; }, 400); }, 2200);
  ask('snapshot').then(j => { S.snap = j; ev('snapshot'); }).catch(() => { S.snapErr = true; })
    .finally(() => { clearInterval(tick); if (!S.snap) { app.querySelector('.making p').innerHTML = 'Mystica couldn’t finish just now.<br><button class="help" type="button" data-a="retry">Try again</button>'; return; } render(); });
}

const snapCard = s => `<article class="snap">
    <span class="kick">Your snapshot</span><h2>${esc(curly(s.title))}</h2><p class="line">${esc(curly(s.line))}</p>
    <div class="pair"><section><h3>You</h3><p>${esc(curly(s.you?.now))}</p><span class="arrow">↓</span><p>${esc(curly(s.you?.next))}</p></section>
      <section><h3>Them</h3><p>${esc(curly(s.them?.now))}</p><span class="arrow">↓</span><p>${esc(curly(s.them?.want))}</p></section></div>
    <p class="bridge">${esc(curly(s.bridge))}</p>
    <div class="next"><h3>Your next step</h3><p>${esc(curly(s.step))}</p></div>
    <p class="cheer">${esc(curly(s.cheer))}</p></article>`;

function snapshot() {
  app.innerHTML = top() + `<section class="step">
    ${snapCard(S.snap)}
    <div class="offer">
      <span class="kick">Keep going with Mystica</span>
      <h2>Five more minutes, <em>$5.</em></h2>
      <ul><li>Your step-by-step build path, made for this idea</li><li>Mystica beside you to start step one, right now</li><li>Your snapshot and path, saved</li></ul>
      <button class="btn go" type="button" data-a="pay">Keep going · $5 ${ARROW}</button>
      <small>One payment. No subscription.</small>
    </div>
    <form class="save" novalidate><p>Or just keep your snapshot: we’ll email it to you.</p>
      <div class="row"><label class="field"><input type="email" inputmode="email" autocomplete="email" placeholder="Your email" aria-label="Your email"></label><button class="btn" type="submit">Email it</button></div><p class="note"></p></form>
  </section>` + foot(null);
  app.querySelector('.save').onsubmit = saveSnap;
  app.querySelectorAll('.save .btn').forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));
  ev('offer_seen');
}
async function saveSnap(e) {
  e.preventDefault(); const f = e.target, inp = f.querySelector('input'), note = f.querySelector('.note'), v = inp.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { const fl = f.querySelector('.field'); fl.classList.remove('bad'); void fl.offsetWidth; fl.classList.add('bad'); note.textContent = 'An email I can send it to, please.'; note.classList.add('on'); return; }
  const btn = f.querySelector('.btn'); btn.disabled = true; btn.textContent = 'Sending…';
  try {
    const r = await fetch(`${SB}/rest/v1/build_snapshots`, { method: 'POST', headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ email: v, snapshot: S.snap }) });
    if (!r.ok) throw new Error(r.status);
    document.activeElement?.blur(); S.email = v; keep(); f.innerHTML = '<p><b>It’s saved.</b> It’ll be in your inbox soon.</p>'; ev('snapshot_saved');
  } catch (err) { btn.disabled = false; btn.textContent = 'Email it'; note.textContent = 'That didn’t go through. Please try again.'; note.classList.add('on'); }
}

/* ---------- paid: five minutes with Mystica ---------- */
let clock = 0, lastAct = Date.now(), busy = false;
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function paid() {
  const out = S.left <= 0;
  app.innerHTML = top(`<span class="mins${S.left < 60 ? ' low' : ''}" aria-live="polite">${out ? 'Time’s up' : mmss(S.left) + ' left'}</span>`) + `<section class="step">
    <span class="kick">Your build path</span><h2>${esc(curly(S.snap?.title || 'Your idea'))}</h2>
    <div class="path">${S.path ? S.path.map(p => `<article><h3>${esc(curly(p.name))}</h3><p>${esc(curly(p.why))}</p><p class="do">${esc(curly(p.do))}</p>${out ? '' : `<button class="ask" type="button" data-ask="${esc(curly(p.name))}">Start this with Mystica</button>`}</article>`).join('')
      : `<div class="mys">${STAR}<p>Mapping your path from where you are to where you want to go…</p></div>`}</div>
    <span class="kick">Mystica</span>
    <div class="chat">${S.chat.map(m => `<p class="m ${m.role === 'assistant' ? 'her' : 'me'}">${esc(m.text)}</p>`).join('') || `<p class="m her">Your path is ready. Which step do you want to start on? I’m here for the next ${MINUTES} minutes.</p>`}</div>
    ${out ? `<div class="out"><span class="kick" style="color:#f6b8d0">That was five minutes</span><h2>Want Mystica beside you <em>all year?</em></h2>
        <p>Market like a Mystic comes with a full year of Mystica, for everything you build next.</p>
        <a class="btn go" href="${MLAM}">See Market like a Mystic ${ARROW}</a></div>`
      : `<div class="chips opts"></div><div class="ask-row"><label class="field"><textarea rows="1" maxlength="800" placeholder="Ask Mystica anything about building it" aria-label="Ask Mystica"></textarea></label><button class="send" type="button" data-a="send" aria-label="Send">${ARROW}</button></div>`}
    <p class="ver">${VERSION}</p></section>` + `<nav class="foot"><button class="btn back" type="button" data-a="tosnap">${BACK}My snapshot</button></nav>`;
  app.querySelectorAll('.send,.ask,.chip').forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));
  if (!S.path) ask('path', { snapshot: S.snap }).then(j => { S.path = j.steps || []; ev('path'); render(); }).catch(() => {});
  clearInterval(clock); if (!out) clock = setInterval(tickClock, 1000);
}
/* the minutes count while they’re here and engaged (or Mystica is answering); they rest when the page is away or idle */
function tickClock() {
  if (document.hidden || (!busy && Date.now() - lastAct > 45000)) return;
  S.left = Math.max(0, S.left - 1); keep();
  const el = app.querySelector('.mins'); if (el) { el.textContent = S.left > 0 ? mmss(S.left) + ' left' : 'Time’s up'; el.classList.toggle('low', S.left < 60); }
  if (S.left <= 0 && !busy) { clearInterval(clock); ev('minutes_out'); render(); }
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
  const c = e.target.closest('[data-chip]'); if (c) { const on = !c.classList.contains('on'); app.querySelectorAll('.chip').forEach(x => x.classList.remove('on')); c.classList.toggle('on', on); return; }
  const idea = e.target.closest('[data-idea]'); if (idea) { const ta = app.querySelector('textarea'); ta.value = idea.dataset.idea; const f = app.querySelector('.field'); f.classList.remove('glow'); void f.offsetWidth; f.classList.add('glow'); return; }
  const opt = e.target.closest('[data-opt]'); if (opt) return send(opt.dataset.opt);
  const st = e.target.closest('[data-ask]'); if (st) return send(`Help me start “${st.dataset.ask}”.`);
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
  if (a === 'start') { S.at = 1; ev('start'); return render(); }
  if (a === 'back') { if (S.at > 0 && S.at <= STEPS) readQ(S.at - 1); S.at = Math.max(0, S.at - 1); if (S.at <= STEPS) S.snap = S.snap; return render(); }
  if (a === 'help') return help(S.at - 1);
  if (a === 'next') {
    const i = S.at - 1, v = readQ(i);
    if (!v && !Q[i].opt && i !== 1) { const f = app.querySelector('.field'); f.classList.remove('bad'); void f.offsetWidth; f.classList.add('bad'); const n = app.querySelector('.note'); n.textContent = Q[i].need || 'A few words is plenty.'; n.classList.add('on'); return; }
    if (i === 1 && !v) { const n = app.querySelector('.note'); n.textContent = 'Tap the one that fits, or say a few words.'; n.classList.add('on'); return; }
    document.activeElement?.blur(); ev('answered', { q: Q[i].k });
    S.at++; if (S.at > STEPS) S.snap = null; return render();
  }
  if (a === 'retry') return making();
  if (a === 'pay') { ev('pay_tap'); if (!PAY) { alert('The $5 link isn’t set up yet.'); return; } location.href = PAY; return; }
  if (a === 'send') { const ta = app.querySelector('.ask-row textarea'); const t = ta.value.trim(); ta.value = ''; return send(t); }
  if (a === 'tosnap') { S.paid = false; S.at = STEPS + 1; return render(); }
});

/* back from Stripe: ?paid=<checkout session> unlocks the five minutes (a server check comes before this goes live) */
const qs = new URLSearchParams(location.search);
if (qs.get('paid') && S.snap) { if (S.paidId !== qs.get('paid')) { S.paidId = qs.get('paid'); S.left = MINUTES * 60; S.path = null; S.chat = []; ev('paid'); } S.paid = true; history.replaceState(null, '', location.pathname); }
if (qs.has('reset')) { localStorage.removeItem(KEY); location.replace(location.pathname); }
render();
})();
