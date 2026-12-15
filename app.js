/* Mystic Method — v1.
   One page, no build step. Data lives in Supabase (per-account, row-level
   security) or, in demo mode, in this browser’s localStorage. */
(() => {
'use strict';

const SB_URL = 'https://gnxytgyakfpplgbwnbij.supabase.co';
const SB_KEY = 'sb_publishable_ZCNNbOQYQL9xx_wuzZUciA_BW7q6IH3';
const TABLES = ['circles', 'currents', 'drops', 'links', 'feelings'];
const TOP = 5;            // how many priorities get the spotlight
const ENERGIES = ['Focus', 'Create', 'Connect', 'Move', 'Rest', 'Reflect'];
const FEELINGS = ['Excited', 'Joyful', 'Grateful', 'Peaceful', 'Angry', 'Afraid', 'Sad', 'Restless', 'Overwhelmed'];

/* ---------- helpers ---------- */
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* Typographic quotes, always: ’ “ ” ‘ instead of straight ' and ". */
const smart = s => String(s ?? '')
  .replace(/(^|[\s(\[{\u2014\u2013/-])'/g, '$1\u2018').replace(/'/g, '\u2019')
  .replace(/(^|[\s(\[{\u2018\u2014\u2013/-])"/g, '$1\u201C').replace(/"/g, '\u201D');
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const mondayOf = d => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); return addDays(x, -((x.getDay() + 6) % 7)); };
const today = () => ymd(new Date());
const nowIso = () => new Date().toISOString();
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'x' + Math.random().toString(36).slice(2) + Date.now().toString(36));
const DAY = new Intl.DateTimeFormat(undefined, { weekday: 'short' });
const DATE = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });
const LONG = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
const TIME = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
const fmtTime = t => { if (!t) return ''; const [h, m] = t.split(':').map(Number); return TIME.format(new Date(2000, 0, 1, h, m)); };
const ORD = n => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
/* repeating drops: they start on scheduled_on and come back on matching days */
const REPEATS = { daily: 'Every day', weekdays: 'Weekdays', weekly: 'Weekly', monthly: 'Monthly' };
const WEEK = [1, 2, 3, 4, 5, 6, 0];                         // Monday first; numbers are Date.getDay()
const DOW_SHORT = n => new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(new Date(2023, 0, 1 + n));
const DOW_1 = n => new Intl.DateTimeFormat(undefined, { weekday: 'narrow' }).format(new Date(2023, 0, 1 + n));
function repeatOptions(day, value = '') {
  const d = day ? parseYmd(day) : new Date();
  const label = { '': 'Doesn’t repeat', weekly: 'Every week', daily: 'Every day', monthly: `Every month on the ${ORD(d.getDate())}` };
  if (value === 'weekdays') value = 'weekly';
  return Object.keys(label).map(k => `<option value="${k}" ${k === value ? 'selected' : ''}>${label[k]}</option>`).join('');
}
/* the weekdays a weekly drop comes back on */
function daysOf(d) {
  if (d.repeats === 'weekdays') return [1, 2, 3, 4, 5];
  const list = (d.repeat_days || []).map(Number);
  return list.length ? list : d.scheduled_on ? [parseYmd(d.scheduled_on).getDay()] : [];
}
function repeatLabel(d) {
  if (d.repeats !== 'weekly' && d.repeats !== 'weekdays') return REPEATS[d.repeats] || '';
  const ds = daysOf(d);
  if (ds.length === 7) return 'Every day';
  if (ds.length === 5 && [1, 2, 3, 4, 5].every(x => ds.includes(x))) return 'Weekdays';
  if (ds.length === 2 && ds.includes(0) && ds.includes(6)) return 'Weekends';
  return WEEK.filter(x => ds.includes(x)).map(DOW_SHORT).join(', ');
}
/* M T W T F S S chips; as form checkboxes (name) or as live toggles on a drop (id) */
function dayChips({ on = [], name, id }) {
  return `<div class="daychips" role="group" aria-label="Days">${WEEK.map(n => name
    ? `<label class="dchip"><input type="checkbox" name="${name}" value="${n}" ${on.includes(n) ? 'checked' : ''}><span title="${DOW_SHORT(n)}">${DOW_1(n)}</span></label>`
    : `<button type="button" class="dchip ${on.includes(n) ? 'on' : ''}" data-act="repeat-day" data-id="${id}" data-dow="${n}" aria-pressed="${on.includes(n)}" title="${DOW_SHORT(n)}"><span>${DOW_1(n)}</span></button>`).join('')}</div>`;
}
function occursOn(d, k) {
  if (!d.repeats) return d.scheduled_on === k;
  if (!d.scheduled_on || k < d.scheduled_on) return false;
  const a = parseYmd(d.scheduled_on), b = parseYmd(k);
  return d.repeats === 'daily' || ((d.repeats === 'weekly' || d.repeats === 'weekdays') && daysOf(d).includes(b.getDay()))
    || (d.repeats === 'monthly' && a.getDate() === b.getDate());
}
const doneOn = (d, k) => d.repeats ? (d.done_dates || []).includes(k || today()) : !!d.done_at;
const byTime = (a, b) => (a.time_of_day || '99').localeCompare(b.time_of_day || '99');

let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false; t.classList.remove('out');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.classList.add('out'); toastTimer = setTimeout(() => (t.hidden = true), 250); }, 3000);
}

/* ---------- stores ---------- */
function supaStore(client) {
  const ok = ({ data, error }) => { if (error) throw error; return data; };
  return {
    kind: 'cloud',
    async load() {
      const res = await Promise.all(TABLES.map(t => client.from(t).select('*')));
      const out = {}; TABLES.forEach((t, i) => (out[t] = ok(res[i]) || [])); return out;
    },
    async insert(t, row) { return ok(await client.from(t).insert(row).select().single()); },
    async update(t, id, patch) { ok(await client.from(t).update(patch).eq('id', id)); },
    async remove(t, id) { ok(await client.from(t).delete().eq('id', id)); },
  };
}

function demoStore(KEY = 'mm-demo-v1', seed = demoSeed, kind = 'demo') {
  let db = JSON.parse(localStorage.getItem(KEY) || 'null') || seed();
  const save = () => localStorage.setItem(KEY, JSON.stringify(db));
  save();
  return {
    kind,
    async load() { return JSON.parse(JSON.stringify(db)); },
    async insert(t, row) { const r = { id: uid(), created_at: nowIso(), ...row }; db[t].push(r); save(); return { ...r }; },
    async update(t, id, patch) { const r = db[t].find(x => x.id === id); if (r) Object.assign(r, patch); save(); },
    async remove(t, id) { db[t] = db[t].filter(x => x.id !== id); save(); },
    reset() { localStorage.removeItem(KEY); },
  };
}

/* A brand-new account: just the five Circles, no visions, nothing else. */
function freshSeed() {
  return { circles: ['Self', 'Ohana', 'Collective', 'After Glow', 'Kumara'].map((name, i) => ({ id: uid(), position: i + 1, name, vision: '' })),
    currents: [], drops: [], links: [], feelings: [] };
}

function demoSeed() {
  const c = (title, o = {}) => ({ id: uid(), title, description: '', parent_id: null, circles: [], priority: null, status: 'active', feeling_want: '', feeling_in_way: '', a_short: '', a_lake: '', a_river: '', b_short: '', b_lake: '', b_river: '', created_at: nowIso(), ...o });
  const health = c('I feel strong and alive in my body', { circles: [1], priority: 2, description: 'Energy to do the work I love, every day.', a_short: 'Out of shape and low on energy', b_short: 'Strong, rested, full of energy', shifts: [{ a: 'Out of shape and low on energy', b: 'Strong, rested, full of energy' }, { a: 'I skip workouts when work gets busy', b: 'I move every day, whatever the day brings' }] });
  const home = c('Our home is calm, warm and full of laughter', { circles: [2], priority: 3 });
  const work = c('I’m doing work I love with people I love', { circles: [3], priority: 1, description: 'Adding real value to the world and being generously paid for it.',
    a_short: 'Talented, but stuck in a job that drains me', b_short: 'Thriving on my own terms', a_lake: 'Tired, and quietly angry that I’m not there yet.', b_lake: 'Proud, at ease, and excited to start each day.' });
  const launch = c('My new program is full and thriving', { circles: [3], parent_id: work.id, priority: 4 });
  const book = c('My book is out in the world', { circles: [3, 4] });
  const d = (title, current, o = {}) => ({ id: uid(), current_id: current && current.id, title, notes: '', position: 0, scheduled_on: null, energy: null, done_at: null, set_down_at: null, created_at: nowIso(), ...o });
  const t = today();
  return {
    circles: [
      [1, 'Self', 'I feel at home in my body, my mind and my spirit.'],
      [2, 'Ohana', 'The people closest to me feel seen and loved.'],
      [3, 'Collective', 'My work lifts the people it touches.'],
      [4, 'After Glow', 'What I leave behind keeps giving.'],
      [5, 'Kumara', ''],
    ].map(([position, name, vision]) => ({ id: uid(), position, name, vision })),
    currents: [health, home, work, launch, book],
    drops: [
      d('Walk at sunrise', health, { scheduled_on: t, energy: 'Move' }),
      d('Book a check-up', health),
      d('Family dinner, phones away', home, { scheduled_on: ymd(addDays(new Date(), 2)), energy: 'Connect' }),
      d('Write the launch email', launch, { energy: 'Create' }),
      d('Call three past clients', launch, { energy: 'Connect' }),
      d('Outline the sales page', launch),
      d('Draft chapter one', book),
    ],
    links: [{ id: uid(), from_id: launch.id, to_id: book.id, kind: 'feeds' }],
    feelings: [],
  };
}

/* ---------- state ---------- */
const S = { circles: [], currents: [], drops: [], links: [], feelings: [], view: 'priorities', point: null, week: mondayOf(new Date()), user: null, sheet: null };
let store = null, client = null;

const byId = id => S.currents.find(c => c.id === id);
const circleName = pos => (S.circles.find(c => c.position === pos) || {}).name || '';
const openDrops = cid => S.drops.filter(d => d.current_id === cid && !d.done_at && !d.set_down_at)
  .sort((a, b) => a.position - b.position || String(a.created_at).localeCompare(String(b.created_at)));
const ranked = () => S.currents.filter(c => c.priority != null && c.status !== 'complete').sort((a, b) => a.priority - b.priority);
const children = id => S.currents.filter(c => c.parent_id === id);

async function run(fn) {
  try { await fn(); } catch (e) { console.error(e); toast('Couldn’t save that. ' + (e.message || '')); await reload(); }
}
async function reload() { Object.assign(S, await store.load()); render(); }

async function patch(table, row, changes, opts) {
  Object.assign(row, changes);
  if (table === 'currents' || table === 'circles') changes = { ...changes, updated_at: nowIso() };
  render(opts);
  await run(() => store.update(table, row.id, changes));
}
async function add(table, row) {
  let saved;
  await run(async () => { saved = await store.insert(table, row); S[table].push(saved); });
  render();
  return saved;
}
async function del(table, row) {
  S[table] = S[table].filter(x => x !== row); render();
  await run(() => store.remove(table, row.id));
}

/* Place a Current at rank n (1-based), pushing the others down; n = null unranks it. */
async function rankAt(cur, n) {
  const list = ranked().filter(c => c.id !== cur.id);
  if (n != null) { n = Math.max(1, Math.min(n, list.length + 1)); list.splice(n - 1, 0, cur); }
  const changed = [];
  list.forEach((c, i) => { if (c.priority !== i + 1) { c.priority = i + 1; changed.push(c); } });
  if (n == null && cur.priority != null) { cur.priority = null; changed.push(cur); }
  const named = () => document.querySelectorAll('.pcard').forEach(e => nameIt(e, 'p' + e.dataset.id));
  if (!S.detail && S.view === 'priorities') { named(); vt(() => { render(); named(); }, 'reorder'); } else render();
  await run(() => Promise.all(changed.map(c => store.update('currents', c.id, { priority: c.priority }))));
}

/* ---------- rendering ---------- */
const app = $('#app');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

/* Native View Transitions: shared-element morphs, slides and reorders.
   Browsers without them just update instantly. */
function vt(update, kind = 'fade') {
  if (!document.startViewTransition || reduce.matches || document.hidden) return update();
  document.documentElement.dataset.vt = kind;
  const t = document.startViewTransition(update);
  t.finished.finally(() => {
    delete document.documentElement.dataset.vt;
    document.querySelectorAll('[data-vtn]').forEach(e => { e.style.viewTransitionName = ''; delete e.dataset.vtn; });
  });
  return t;
}
const nameIt = (el, n) => { if (el) { el.style.viewTransitionName = n; el.dataset.vtn = '1'; } };

function render(opts = {}) {
  if (opts.skip) return;
  if (opts.sheetOnly && store && app.querySelector('main')) return renderSheet();
  if (!store) return renderAuth();
  if (S.detail && !byId(S.detail)) { S.detail = null; S.point = null; }
  const views = { priorities: viewPriorities, circles: viewCircles, week: viewWeek, feelings: viewFeelings };
  app.innerHTML = `
    <header class="top">
      <div class="brand">Mystic <em>Method</em></div>
      <button class="ghost small" data-act="menu" aria-label="Account">${store.kind === 'demo' ? 'Demo' : store.kind === 'preview' ? 'Preview' : '☰'}</button>
    </header>
    ${store.kind === 'preview' ? `<div class="preview-bar"><span>Preview: a brand-new account</span><button data-act="exit-preview">Exit</button></div>` : ''}
    <main class="view view-${S.detail ? 'detail' : S.view}${opts.enter ? ' enter' : ''}">${S.detail ? (S.point === 'path' ? viewPath(S.detail) : S.point ? viewPoint(S.detail, S.point) : viewCurrent(S.detail)) : views[S.view]()}</main>
    ${S.detail || !S.currents.length ? '' : '<button class="fab" data-act="quick-add" aria-label="Add">+</button>'}
    <nav class="tabs">
      ${[['priorities', 'Priorities', '◆'], ['circles', 'Circles', '◎'], ['week', 'Week', '▦'], ['feelings', 'Feelings', '♡']]
        .map(([v, label, icon]) => `<button data-act="view" data-v="${v}" class="${S.view === v && !S.detail ? 'on' : ''}">${S.view === v && !S.detail ? '<i class="pill"></i>' : ''}<span>${icon}</span>${label}</button>`).join('')}
    </nav>`;
  fit(app);
  if (S.sheet && opts.sheet !== false) renderSheet();
}

function chips(cur) {
  return (cur.circles || []).sort().map(p => `<span class="chip c${p}">${esc(circleName(p))}</span>`).join('');
}

function dropRow(d, opts = {}) {
  const cur = d.current_id && byId(d.current_id);
  const when = d.repeats ? '' : d.scheduled_on ? (d.scheduled_on === today() ? 'Today' : DAY.format(parseYmd(d.scheduled_on)) + ' ' + DATE.format(parseYmd(d.scheduled_on))) : '';
  const done = doneOn(d, opts.on), justKey = d.id + (opts.on || '');
  return `<li class="drop ${done ? 'done' : ''} ${justKey === S.just || d.id === S.just ? 'just' : ''} ${d.time_of_day ? 'timed' : ''}">
    <button class="check" data-act="toggle-drop" data-id="${d.id}" ${opts.on ? `data-day="${opts.on}"` : ''} aria-label="${done ? 'Mark not done' : 'Mark done'}">${done ? '✓' : ''}</button>
    <button class="drop-title" data-act="open-drop" data-id="${d.id}">
      ${d.time_of_day ? `<span class="tod">${fmtTime(d.time_of_day)}</span>` : ''}${esc(d.title)}
      <span class="meta">${opts.showCurrent && cur ? `<span>${esc(cur.title)}</span>` : ''}${when && !opts.hideWhen ? `<span>${esc(when)}</span>` : ''}${d.repeats ? `<span class="rep">↻ ${esc(repeatLabel(d))}</span>` : ''}${d.energy ? `<span class="energy">${esc(d.energy)}</span>` : ''}</span>
    </button>
  </li>`;
}

/* A and B are up to five matched pairs; old one-line A/B becomes the first pair */
const MAXSHIFTS = 5;
function shiftsOf(c) {
  const sh = Array.isArray(c.shifts) ? c.shifts : [];
  if (sh.length) return sh;
  return c.a_short || c.b_short ? [{ a: c.a_short || '', b: c.b_short || '' }] : [];
}
const sideOf = (c, k) => shiftsOf(c).map(x => (x[k] || '').trim()).filter(Boolean);

function abLine(c) {
  const pt = (k, empty) => { const list = sideOf(c, k), v = list[0];
    return `<button class="pt ${k}${v ? '' : ' empty'}" data-act="open-point" data-id="${c.id}" data-point="${k}" aria-label="${k === 'a' ? 'Point A' : 'Point B'}: ${v ? esc(v) : empty}"><i>${k.toUpperCase()}</i><span>${v ? esc(v) : empty}</span>${list.length > 1 ? `<em class="more">+${list.length - 1}</em>` : ''}<b class="go" aria-hidden="true">›</b></button>`; };
  return `<div class="ab">${pt('a', 'Where I am')}<span class="arr" aria-hidden="true"></span>${pt('b', 'Where I’m going')}</div>`;
}

function priorityCard(cur, big) {
  const n = openDrops(cur.id).length, kids = children(cur.id).length;
  const parent = cur.parent_id && byId(cur.parent_id);
  const stats = [n ? `${n} drop${n === 1 ? '' : 's'}` : 'No drops yet', kids ? `${kids} within` : ''].filter(Boolean).join(' · ');
  return `<article class="pcard ${big ? 'big' : ''} c${(cur.circles || []).slice().sort()[0] || 0}" data-act="open-current" data-id="${cur.id}" tabindex="0" role="button">
    <div class="rank">${cur.priority}</div>
    <div class="pbody">
      ${parent ? `<div class="crumb">${esc(parent.title)}</div>` : ''}
      <div class="ptitle">${esc(cur.title)}</div>
      ${abLine(cur)}
      <div class="pmeta">${chips(cur)}<span class="stat">${stats}</span></div>
    </div>
    <div class="move">
      <button data-act="rank-up" data-id="${cur.id}" aria-label="Move up" ${cur.priority === 1 ? 'disabled' : ''}>↑</button>
      <button data-act="rank-down" data-id="${cur.id}" aria-label="Move down">↓</button>
    </div>
  </article>`;
}

function welcome() {
  return `<section class="welcome tile">
    <p class="eyebrow">Step 1 · See your destination</p>
    <h2>What are you moving toward?</h2>
    <p>Name one thing you want, written as if it’s already true, with the feeling in it.</p>
    <p class="example">“I’m making a living doing work that I love.”</p>
    <form data-form="first">
      <textarea name="title" class="title-edit" rows="2" placeholder="I’m…"></textarea>
      <button class="primary wide">Make it my first Current</button>
    </form>
  </section>
  <ol class="how">
    <li><strong>Currents</strong> are what you’re moving toward. They can hold other Currents.</li>
    <li><strong>Drops</strong> are the single steps that move a Current forward.</li>
    <li><strong>Circles</strong> are the five areas of your life a Current can live in.</li>
  </ol>`;
}

function viewPriorities() {
  const list = ranked(), top = list.slice(0, TOP), rest = list.slice(TOP);
  const unranked = S.currents.filter(c => c.priority == null && c.status === 'active');
  return `
    <h1>Priorities</h1>
    ${!S.currents.length ? welcome() : top.length ? top.map(c => priorityCard(c, true)).join('') : `<div class="empty">Nothing ranked yet. Open a Current and give it a rank.</div>`}
    ${rest.length ? `<h2>Also flowing</h2>${rest.map(c => priorityCard(c, false)).join('')}` : ''}
    ${unranked.length ? `<h2>Not ranked</h2><ul class="plain tile">${unranked.map(c => `
      <li class="row"><button class="link" data-act="open-current" data-id="${c.id}">${esc(c.title)}</button>
      <button class="ghost small" data-act="rank-pick" data-id="${c.id}">Rank</button></li>`).join('')}</ul>` : ''}
    ${restingList()}`;
}

function restingList() {
  const r = S.currents.filter(c => c.status !== 'active');
  if (!r.length) return '';
  return `<details class="quiet"><summary>Resting and complete (${r.length})</summary><ul class="plain">${r.map(c =>
    `<li class="row"><button class="link" data-act="open-current" data-id="${c.id}">${esc(c.title)}</button><span class="soft">${c.status}</span></li>`).join('')}</ul></details>`;
}

function treeIn(list, parentId) {
  const level = parentId ? list.filter(c => c.parent_id === parentId) : list.filter(c => !list.some(p => p.id === c.parent_id));
  return level.map(c => `<li><button class="link tree-item" data-act="open-current" data-id="${c.id}">${c.priority ? `<span class="badge">${c.priority}</span>` : ''}${esc(c.title)}</button>
      ${list.some(k => k.parent_id === c.id) ? `<ul class="tree">${treeIn(list, c.id)}</ul>` : ''}</li>`).join('');
}

function viewCircles() {
  const active = S.currents.filter(c => c.status !== 'complete');
  const loose = active.filter(c => !(c.circles || []).length);
  return `
    <h1>Circles</h1>
    ${[...S.circles].sort((a, b) => a.position - b.position).map(ci => {
      const list = active.filter(c => (c.circles || []).includes(ci.position));
      return `<section class="circle tile c${ci.position}">
        <div class="circle-head"><span class="num">${ci.position}</span><h2>${esc(ci.name)}</h2><span class="count">${list.length}</span>
          <button class="ghost small" data-act="add-current-in" data-pos="${ci.position}">+ Current</button></div>
        <textarea class="vision" rows="2" placeholder="My vision for ${esc(ci.name)}…" data-edit="circles" data-id="${ci.id}" data-field="vision">${esc(ci.vision)}</textarea>
        ${list.length ? `<ul class="tree">${treeIn(list, null)}</ul>` : `<p class="soft">No Currents here yet.</p>`}
      </section>`;
    }).join('')}
    ${loose.length ? `<section class="circle tile"><h2>Not in a circle yet</h2><ul class="tree">${loose.map(c => `<li><button class="link tree-item" data-act="open-current" data-id="${c.id}">${esc(c.title)}</button></li>`).join('')}</ul></section>` : ''}`;
}

function viewWeek() {
  const start = S.week, days = [...Array(7)].map((_, i) => addDays(start, i)), t = today();
  const open = S.drops.filter(d => !d.set_down_at);
  const rankOf = d => { const c = d.current_id && byId(d.current_id); return c && c.priority != null ? c.priority : 999; };
  const tray = open.filter(d => !d.scheduled_on && !d.done_at).sort((a, b) => rankOf(a) - rankOf(b));
  const lingering = open.filter(d => !d.repeats && d.scheduled_on && d.scheduled_on < ymd(start) && !d.done_at);
  return `
    <div class="week-head">
      <button class="ghost" data-act="week" data-n="-7" aria-label="Previous week">‹</button>
      <h1>${DATE.format(start)} – ${DATE.format(addDays(start, 6))}</h1>
      <button class="ghost" data-act="week" data-n="7" aria-label="Next week">›</button>
    </div>
    ${ymd(start) !== ymd(mondayOf(new Date())) ? `<p class="center"><button class="link" data-act="week" data-n="0">Back to this week</button></p>` : ''}
    <div class="days">
      ${days.map(d => {
        const k = ymd(d), list = open.filter(x => occursOn(x, k)).sort(byTime);
        return `<section class="day ${k === t ? 'today' : ''} ${k < t ? 'past' : ''}" data-day="${k}">
          <h3>${DAY.format(d)} <span>${DATE.format(d)}</span></h3>
          <ul class="drops">${list.map(x => dropRow(x, { showCurrent: true, hideWhen: true, on: k })).join('')}</ul>
          <button class="add-here" data-act="add-drop-on" data-day="${k}">+ add</button>
        </section>`;
      }).join('')}
    </div>
    ${lingering.length ? `<section class="tray tile"><h2>Still here when you’re ready</h2><p class="soft">From earlier days. No rush: give them a new day or set them down.</p>
      <ul class="drops">${lingering.map(x => dropRow(x, { showCurrent: true })).join('')}</ul></section>` : ''}
    <section class="tray tile"><h2>Not placed yet</h2><p class="soft">Open Drops with no day, highest priorities first. Tap one to give it a day.</p>
      ${tray.length ? `<ul class="drops">${tray.map(x => dropRow(x, { showCurrent: true })).join('')}</ul>` : `<p class="soft">Everything has a day.</p>`}
    </section>`;
}

function viewFeelings() {
  const list = [...S.feelings].sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  return `
    <h1>Feelings</h1>
    <p class="lede">Every feeling carries a message. Notice it, hear it, and let its energy move you.</p>
    <button class="primary wide" data-act="new-feeling">Capture a feeling</button>
    <div class="tile soon"><strong>Guided meditations</strong><span>Coming soon: a short practice matched to what you’re feeling.</span></div>
    ${list.length ? list.map(f => {
      const cur = f.current_id && byId(f.current_id);
      return `<article class="feeling" data-act="open-feeling" data-id="${f.id}">
        <div class="frow"><strong>${esc(f.feeling)}</strong>${f.intensity ? `<span class="dots">${'●'.repeat(f.intensity)}${'○'.repeat(5 - f.intensity)}</span>` : ''}
          <span class="soft">${DATE.format(new Date(f.created_at))}</span></div>
        ${f.message ? `<p><em>It’s telling me:</em> ${esc(f.message)}</p>` : ''}
        ${f.use_it ? `<p><em>I’ll use it to:</em> ${esc(f.use_it)}</p>` : ''}
        ${cur ? `<p class="soft">About: ${esc(cur.title)}</p>` : ''}
      </article>`;
    }).join('') : `<div class="empty">Nothing captured yet.</div>`}`;
}

/* Title and description boxes grow to fit their whole text. */
function fit(root = document) {
  root.querySelectorAll('textarea.title-edit, textarea.desc, textarea.vision, textarea.brain, textarea.shift-in').forEach(t => {
    t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px';
  });
}
addEventListener('resize', () => fit());

/* ---------- navigation ---------- */
function goto(id, back = false, point = null) {
  const from = S.detail, fromPoint = S.point;
  if (id === from && point === fromPoint) return;
  closeSheet(true);
  if (!back && id) history.pushState({ detail: id, point }, '');
  if (!from) S.listScroll = scrollY;
  if (from && !fromPoint && point) S.detailScroll = scrollY;
  let kind = back || !id ? 'back' : 'forward', after = null;
  if (id && id === from && !fromPoint && point) {           // detail -> A/B: the tile grows into the page
    const t = document.querySelector(`.point.${point}`); if (t) { nameIt(t, 'pt'); kind = 'morph'; after = () => nameIt(document.querySelector('.fullcard'), 'pt'); }
  } else if (id && id === from && fromPoint && !point) {    // A/B -> detail: it shrinks back
    const fc = document.querySelector('.fullcard'); if (fc) { nameIt(fc, 'pt'); kind = 'morph'; after = () => nameIt(document.querySelector(`.point.${fromPoint}`), 'pt'); }
  } else if (id && id === from && fromPoint && point) {      // A <-> Path <-> B
    kind = PTS.indexOf(point) > PTS.indexOf(fromPoint) ? 'forward' : 'back';
  } else if (!from && id && point) {                         // card's A/B button grows into its page
    const t = document.querySelector(`.pcard[data-id="${id}"] .pt.${point}`);
    if (t) { nameIt(t, 'pt'); kind = 'morph'; after = () => nameIt(document.querySelector('.fullcard'), 'pt'); }
  } else if (!from && id) {
    const src = document.querySelector(`.pcard[data-id="${id}"]`) || document.querySelector(`#app [data-act="open-current"][data-id="${id}"]`);
    if (src) { nameIt(src, 'hero'); kind = 'morph'; }
  } else if (!id && from) {
    if (fromPoint && fromPoint !== 'path' && document.querySelector('.fullcard')) {
      nameIt(document.querySelector('.fullcard'), 'pt'); kind = 'morph';
      after = () => nameIt(document.querySelector(`.pcard[data-id="${from}"] .pt.${fromPoint}`), 'pt');
    }
    if (!fromPoint) { kind = 'morph'; after = () => nameIt(document.querySelector(`.pcard[data-id="${from}"]`), 'hero'); }
  }
  vt(() => {
    S.detail = id; S.point = id ? point : null; render({ enter: kind === 'morph' });
    if (!id) scrollTo(0, S.listScroll || 0);
    else if (!point && fromPoint && id === from) scrollTo(0, S.detailScroll || 0);
    else scrollTo(0, 0);
    if (after) after();
  }, kind);
}
addEventListener('popstate', e => goto((e.state && e.state.detail) || null, true, (e.state && e.state.point) || null));

/* ---------- sheets ---------- */
const sheetEl = $('#sheet');
let closeTimer;
function openSheet(s) { S.sheet = s; render({ sheetOnly: true }); }
function closeSheet(now) {
  S.sheet = null; document.body.classList.remove('locked'); clearTimeout(closeTimer);
  const wipe = () => { sheetEl.hidden = true; sheetEl.innerHTML = ''; sheetEl.classList.remove('closing'); };
  if (now || sheetEl.hidden || reduce.matches) return wipe();
  sheetEl.classList.add('closing');
  closeTimer = setTimeout(wipe, 280);
}

/* Pull the sheet down by its handle to dismiss it. */
let drag = null;
sheetEl.addEventListener('pointerdown', e => {
  const p = e.target.closest('.panel'); if (!p) return;
  if (!e.target.closest('.grab') && (e.pointerType !== 'touch' || p.scrollTop > 0 || e.target.closest('input,textarea,select,button,label,.picker'))) return;
  drag = { y: e.clientY, t: performance.now(), p, dy: 0 };
});
addEventListener('pointermove', e => {
  if (!drag) return;
  drag.dy = Math.max(0, e.clientY - drag.y);
  if (drag.dy > 3) { drag.p.style.transition = 'none'; drag.p.style.transform = `translateY(${drag.dy}px)`; $('.scrim', sheetEl).style.opacity = String(Math.max(0.2, 1 - drag.dy / 500)); }
});
const endDrag = () => {
  if (!drag) return;
  const { p, dy, t } = drag; drag = null;
  const speed = dy / Math.max(1, performance.now() - t);
  p.style.transition = '';
  if (dy > 110 || (dy > 30 && speed > 0.5)) closeSheet();
  else { p.style.transform = ''; const sc = $('.scrim', sheetEl); if (sc) sc.style.opacity = ''; }
};
addEventListener('pointerup', endDrag); addEventListener('pointercancel', endDrag);

function renderSheet() {
  const s = S.sheet, fns = { drop: sheetDrop, quick: sheetQuick, feeling: sheetFeeling, menu: sheetMenu, rank: sheetRank };
  const keep = document.activeElement && sheetEl.contains(document.activeElement) ? document.activeElement.dataset.focus : null;
  const scroll = $('.panel', sheetEl)?.scrollTop || 0;
  const body = fns[s.type](s);
  if (body == null) return closeSheet();
  const already = !sheetEl.hidden && !sheetEl.classList.contains('closing');
  clearTimeout(closeTimer); sheetEl.classList.remove('closing');
  sheetEl.innerHTML = `<div class="scrim ${already ? 'still' : ''}" data-act="close"></div><div class="panel ${already ? 'still' : ''}" role="dialog" aria-modal="true">
    <div class="grab" aria-hidden="true"></div>
    <button class="close" data-act="close" aria-label="Close">×</button>${body}</div>`;
  sheetEl.hidden = false; document.body.classList.add('locked');
  fit(sheetEl);
  $('.panel', sheetEl).scrollTop = scroll;
  const f = keep ? $(`[data-focus="${keep}"]`, sheetEl) : $('[autofocus]', sheetEl);
  if (f && matchMedia('(hover: hover)').matches) f.focus();
}

/* A Current picker grouped by Circle; each Circle expands and collapses.
   With `name` it lives in a form (hidden input); with `edit` it saves straight away. */
function picker({ value, exclude = new Set(), none, name, edit }) {
  const sel = value && byId(value), pool = S.currents.filter(c => !exclude.has(c.id));
  const groups = [...S.circles].sort((a, b) => a.position - b.position)
    .map(ci => ({ key: ci.position, name: ci.name, list: pool.filter(c => (c.circles || []).includes(ci.position)) }));
  const loose = pool.filter(c => !(c.circles || []).length);
  if (loose.length) groups.push({ key: 0, name: 'Not in a Circle', list: loose });
  const openKey = sel ? ((sel.circles || [])[0] ?? 0) : null;
  const rows = (list, parentId, depth) => list
    .filter(c => parentId ? c.parent_id === parentId : !list.some(p => p.id === c.parent_id))
    .map(c => `<button type="button" class="pick ${c.id === value ? 'on' : ''}" style="--d:${depth}" data-act="pick" data-value="${c.id}" data-label="${esc(c.title)}">${esc(c.title)}</button>${rows(list, c.id, depth + 1)}`).join('');
  const attrs = edit ? `data-table="${edit.table}" data-id="${edit.id}" data-field="${edit.field}"` : '';
  return `<div class="picker" ${attrs}>
    ${name ? `<input type="hidden" name="${name}" value="${value || ''}">` : ''}
    <button type="button" class="picker-btn" data-act="picker" aria-expanded="false"><span class="pv">${sel ? esc(sel.title) : esc(none)}</span><span class="chev" aria-hidden="true"></span></button>
    <div class="picker-pop"><div class="pp-inner">
      <button type="button" class="pick none ${!sel ? 'on' : ''}" data-act="pick" data-value="" data-label="${esc(none)}">${esc(none)}</button>
      ${groups.map(g => `<div class="pg c${g.key} ${g.key === openKey ? 'open' : ''}">
        <button type="button" class="pg-head" data-act="pick-group"><span class="dot"></span><span class="pg-name">${esc(g.name)}</span><span class="n">${g.list.length}</span><span class="chev" aria-hidden="true"></span></button>
        <div class="pg-body"><div>${g.list.length ? rows(g.list, null, 0) : '<p class="pick-empty">Nothing here yet</p>'}</div></div>
      </div>`).join('')}
    </div></div>
  </div>`;
}

function currentOptions(selected, exclude = new Set(), none = 'None') {
  return `<option value="">${none}</option>` + S.currents.filter(c => !exclude.has(c.id))
    .map(c => `<option value="${c.id}" ${c.id === selected ? 'selected' : ''}>${esc(c.title)}</option>`).join('');
}
function descendants(id, acc = new Set()) { children(id).forEach(k => { if (!acc.has(k.id)) { acc.add(k.id); descendants(k.id, acc); } }); return acc; }

function lineage(c) { const out = []; let p = c.parent_id && byId(c.parent_id); while (p && out.length < 6) { out.unshift(p); p = p.parent_id && byId(p.parent_id); } return out; }

const POINT = {
  a: { label: 'Point A', title: 'Where I am', note: 'Make peace with where you are. Seeing it clearly, without judgment, is the first step.',
    first: 'Something that’s true right now', more: 'Another thing that’s true now', short: 'Where I am, in a few words', lake: 'How does it feel to be here? What’s underneath it?', river: 'The facts: where things stand today. What’s in place, what isn’t, the numbers.' },
  b: { label: 'Point B', title: 'Where I’m going', note: 'Name it as if it’s already true, and let yourself feel it.',
    first: 'What’s true when you arrive', more: 'Another thing that’s true then', short: 'Where I’m going, in a few words', lake: 'How do I feel when I’m there? Who am I being?', river: 'What’s concretely true when I arrive? How will I know?' },
};

const PTS = ['a', 'path', 'b'];
const SPARKS = [
  'What’s the smallest step you could take today?',
  'If this were easy, what would you do first?',
  'Who could help, or who already has what you need?',
  'What would you do if you trusted yourself completely?',
  'What could you do in ten minutes?',
  'What’s one conversation that would move this forward?',
  'What have you been avoiding that would make the biggest difference?',
  'What would make this fun?',
  'What does your intuition keep nudging you toward?',
  'What could you stop doing to make room for this?',
];

function pnav(c, k) {
  return `<div class="dnav"><button class="ghost small" data-act="back">‹ Back</button>
      <button class="ghost small" data-act="open-current" data-id="${c.id}">Details</button></div>
    <p class="pcontext">${esc(c.title)}</p>
    <nav class="seg3" aria-label="A, path, B">${PTS.map(p => `<button class="${p === k ? 'on' : ''}" data-act="open-point" data-id="${c.id}" data-point="${p}" ${p === k ? 'aria-current="page"' : ''}>${p === 'path' ? '<span class="dots" aria-hidden="true"></span>Path' : `<i>${p.toUpperCase()}</i>${p === 'a' ? 'Where I am' : 'Where I’m going'}`}</button>`).join('')}</nav>`;
}

function viewPoint(id, k) {
  const c = byId(id); if (!c) return '';
  const P = POINT[k], cc = (c.circles || []).slice().sort()[0] || 0, n = openDrops(c.id).length, sh = shiftsOf(c), other = k === 'a' ? 'b' : 'a';
  return `<div class="detail pointview c${cc} ${k}">
    ${pnav(c, k)}
    <article class="tile fullcard">
      <div class="phead"><span class="big-letter">${k.toUpperCase()}</span><div><p class="eyebrow">${P.label}</p><h1>${P.title}</h1></div></div>
      <p class="pnote">${P.note}</p>
      <ol class="shifts">${[...Array(MAXSHIFTS)].map((_, i) => { const pair = sh[i] || {}, mine = pair[k] || '', theirs = (pair[other] || '').trim();
        return `<li class="${mine.trim() ? 'filled' : ''}"><span class="num">${i + 1}</span><div class="sbody">
          <textarea class="shift-in" rows="1" data-id="${c.id}" data-shift="${i}" data-side="${k}" placeholder="${i ? P.more : P.first}" aria-label="${P.label}, ${i + 1}">${esc(mine)}</textarea>
          ${theirs ? `<p class="pair"><i>${other.toUpperCase()}</i>${esc(theirs)}</p>` : ''}</div></li>`; }).join('')}</ol>
    </article>
    <button class="primary wide path-go" data-act="open-point" data-id="${c.id}" data-point="path"><span class="dots" aria-hidden="true"></span>Visualize the path${n ? ` · ${n} drop${n === 1 ? '' : 's'}` : ''}</button>
    <p class="swipe-hint">Swipe to move between A, the path and B</p>
  </div>`;
}

function viewPath(id) {
  const c = byId(id); if (!c) return '';
  const cc = (c.circles || []).slice().sort()[0] || 0;
  const drops = openDrops(c.id), done = S.drops.filter(d => d.current_id === c.id && d.done_at).length, kids = children(c.id).filter(k => k.status !== 'complete');
  const end = k => { const list = sideOf(c, k);
    return `<button class="tile end ${k} ${list.length ? '' : 'empty'}" data-act="open-point" data-id="${c.id}" data-point="${k}">
      <i>${k.toUpperCase()}</i><span><small>${k === 'a' ? 'Where I am' : 'Where I’m going'}</small>${list.length ? (list.length === 1 ? esc(list[0]) : `<ul class="endlist">${list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`) : k === 'a' ? 'Name where you are' : 'Name where you’re going'}</span><b aria-hidden="true">›</b></button>`; };
  return `<div class="detail pathview c${cc}">
    ${pnav(c, 'path')}
    ${end('a')}
    <ol class="path">
      ${done ? `<li class="traveled">✓ ${done} step${done === 1 ? '' : 's'} already taken</li>` : ''}
      ${drops.map(d => dropRow(d).replace('class="drop ', `class="drop stone${S.fresh && S.fresh.has(d.id) ? ' new' : ''} `)).join('')}
      ${kids.map(k => `<li class="stone big" data-act="open-current" data-id="${k.id}" role="button" tabindex="0"><span class="kind">Current</span><span class="kt">${esc(k.title)}</span><b aria-hidden="true">›</b></li>`).join('')}
      <li class="brainstorm">
        <div class="tile">
          <div class="bs-head"><h2>Brainstorm drops</h2><button class="ghost small" data-act="spark" aria-label="Another prompt">↻</button></div>
          <p class="spark" aria-live="polite">${SPARKS[(S.spark || 0) % SPARKS.length]}</p>
          <form data-form="brainstorm" data-current="${c.id}">
            <textarea class="brain" name="title" rows="1" placeholder="An idea, a step, anything…" data-focus="brainstorm" aria-label="New drop"></textarea>
            <button class="primary">Add</button>
          </form>
          <p class="bs-tip">Enter adds it to the path. Paste a list to add several at once.</p>
        </div>
      </li>
    </ol>
    ${end('b')}
  </div>`;
}

function viewCurrent(id) {
  const c = byId(id); if (!c) return '';
  const drops = openDrops(c.id), done = S.drops.filter(d => d.current_id === c.id && d.done_at), down = S.drops.filter(d => d.current_id === c.id && d.set_down_at && !d.done_at);
  const kids = children(c.id);
  const links = S.links.filter(l => l.from_id === c.id || l.to_id === c.id);
  const ex = descendants(c.id); ex.add(c.id);
  const linkLabel = l => l.kind === 'related' ? 'Related' : (l.from_id === c.id ? 'Leads to' : 'Comes after');
  const feelings = S.feelings.filter(f => f.current_id === c.id);
  const cc = (c.circles || []).slice().sort()[0] || 0;
  return `<div class="detail c${cc}">
    <div class="dnav"><button class="ghost small" data-act="back">‹ Back</button>${c.priority ? `<span class="rank-pill">Priority ${c.priority}</span>` : ''}</div>

    <header class="hero tile">
      ${lineage(c).length ? `<nav class="crumbs">${lineage(c).map(p => `<button class="link" data-act="open-current" data-id="${p.id}">${esc(p.title)}</button>`).join('<span>›</span>')}</nav>` : ''}
      <textarea class="title-edit" rows="2" data-edit="currents" data-id="${c.id}" data-field="title" aria-label="Title">${esc(c.title)}</textarea>
      <textarea class="desc" rows="3" placeholder="Describe it as if it’s already true. How does it feel?" data-edit="currents" data-id="${c.id}" data-field="description" aria-label="Description">${esc(c.description)}</textarea>
      <div class="pmeta">${chips(c)}${c.status !== 'active' ? `<span class="chip">${c.status}</span>` : ''}</div>
    </header>

    <section class="journey">
      ${['a', 'b'].map(k => {
        const list = sideOf(c, k), short = list[0];
        return `<button class="point tile ${k}" data-act="open-point" data-id="${c.id}" data-point="${k}">
          <span class="plabel"><i>${k.toUpperCase()}</i>${k === 'a' ? 'Where I am' : 'Where I’m going'}</span>
          <span class="pshort ${short ? '' : 'empty'}">${short ? esc(short) : k === 'a' ? 'Name where you are, honestly.' : 'Name it as if it’s already true.'}</span>
          <span class="tally" aria-label="${list.length} of ${MAXSHIFTS}">${[...Array(MAXSHIFTS)].map((_, i) => `<i class="${i < list.length ? 'on' : ''}"></i>`).join('')}<span>${list.length} of ${MAXSHIFTS}</span></span>
        </button>`;
      }).join('<div class="bridge-arrow" aria-hidden="true"></div>')}
    </section>
    <button class="ghost wide path-btn" data-act="open-point" data-id="${c.id}" data-point="path"><span class="dots" aria-hidden="true"></span>Visualize the path</button>

    <section class="tile block bridge">
      <div class="block-head"><h2>The bridge</h2><span class="count">${feelings.length}</span></div>
      <p class="soft">Your feelings carry you from A to B. Notice what’s here, hear what it’s telling you, and let it move you.</p>
      ${feelings.length ? `<ul class="minis">${feelings.map(f => `<li class="mini" data-act="open-feeling" data-id="${f.id}" role="button" tabindex="0"><strong>${esc(f.feeling)}</strong><span class="soft">${DATE.format(new Date(f.created_at))}</span><span class="go">›</span></li>`).join('')}</ul>` : ''}
      <button class="ghost small" data-act="new-feeling" data-current="${c.id}">Capture a feeling about this</button>
    </section>

    <section class="tile block">
      <div class="block-head"><h2>Drops</h2><span class="count">${drops.length}</span></div>
      ${drops.length ? `<ul class="drops">${drops.map(d => dropRow(d)).join('')}</ul>` : `<p class="soft">What’s one small step?</p>`}
      <form class="inline-add" data-form="add-drop" data-current="${c.id}"><input name="title" placeholder="Add a drop…" data-focus="add-drop" autocomplete="off"><button class="ghost small">Add</button></form>
      ${done.length ? `<details class="quiet"><summary>Done (${done.length})</summary><ul class="drops">${done.map(d => dropRow(d)).join('')}</ul></details>` : ''}
      ${down.length ? `<details class="quiet"><summary>Set down (${down.length})</summary><ul class="plain">${down.map(d => `<li class="row"><span>${esc(d.title)}</span><button class="link" data-act="pick-up" data-id="${d.id}">Pick back up</button></li>`).join('')}</ul></details>` : ''}
    </section>

    <section class="tile block">
      <div class="block-head"><h2>Within this Current</h2><span class="count">${kids.length}</span></div>
      ${kids.length ? `<ul class="minis">${kids.map(k => `<li class="mini c${(k.circles || []).slice().sort()[0] || 0}" data-act="open-current" data-id="${k.id}" role="button" tabindex="0">${k.priority ? `<span class="badge">${k.priority}</span>` : ''}<span>${esc(k.title)}</span><span class="go">›</span></li>`).join('')}</ul>` : ''}
      <form class="inline-add" data-form="add-child" data-current="${c.id}"><input name="title" placeholder="What else would carry this forward?" data-focus="add-child" autocomplete="off"><button class="ghost small">Add</button></form>
    </section>

    <section class="tile block">
      <div class="block-head"><h2>Connected</h2><span class="count">${links.length}</span></div>
      ${links.length ? `<ul class="minis">${links.map(l => { const o = byId(l.from_id === c.id ? l.to_id : l.from_id); return o ? `<li class="mini c${(o.circles || []).slice().sort()[0] || 0}" data-act="open-current" data-id="${o.id}" role="button" tabindex="0"><span class="kind">${linkLabel(l)}</span><span>${esc(o.title)}</span><button class="x" data-act="unlink" data-id="${l.id}" aria-label="Remove link">×</button></li>` : ''; }).join('')}</ul>` : ''}
      <form class="link-add" data-form="add-link" data-current="${c.id}">
        <select name="kind"><option value="related">Related to</option><option value="before">Leads to</option><option value="after">Comes after</option></select>
        ${picker({ name: 'other', exclude: new Set([c.id]), none: 'Choose a Current' })}
        <button class="ghost small">Link</button>
      </form>
    </section>

    <section class="tile block settings">
      <div class="block-head"><h2>Settings</h2></div>
      <h3>Circles</h3>
      <div class="toggles">${[...S.circles].sort((a, b) => a.position - b.position).map(ci =>
        `<button class="chip c${ci.position} ${(c.circles || []).includes(ci.position) ? 'on' : 'off'}" data-act="toggle-circle" data-id="${c.id}" data-pos="${ci.position}">${esc(ci.name)}</button>`).join('')}</div>
      <div class="two">
        <label class="field"><span>Priority</span><select data-act-change="set-rank" data-id="${c.id}">
          <option value="">Not ranked</option>
          ${[...Array(ranked().filter(x => x.id !== c.id).length + 1)].map((_, i) => `<option value="${i + 1}" ${c.priority === i + 1 ? 'selected' : ''}>#${i + 1}</option>`).join('')}
        </select></label>
        <label class="field"><span>Status</span><select data-edit="currents" data-id="${c.id}" data-field="status">
          ${['active', 'resting', 'complete'].map(st => `<option ${c.status === st ? 'selected' : ''}>${st}</option>`).join('')}
        </select></label>
      </div>
      <div class="field"><span>Part of</span>${picker({ value: c.parent_id, exclude: ex, none: 'Stands on its own', edit: { table: 'currents', id: c.id, field: 'parent_id' } })}</div>
      <div class="danger"><button class="link soft" data-act="delete-current" data-id="${c.id}">Delete this Current</button></div>
    </section>
  </div>`;
}

function sheetDrop({ id }) {
  const d = S.drops.find(x => x.id === id); if (!d) return null;
  const t = today(), tm = ymd(addDays(new Date(), 1));
  return `
    <p class="eyebrow">Drop</p>
    <textarea class="title-edit" rows="2" data-edit="drops" data-id="${d.id}" data-field="title" data-focus="title">${esc(d.title)}</textarea>
    <textarea class="desc" rows="2" placeholder="Notes" data-edit="drops" data-id="${d.id}" data-field="notes" data-focus="notes">${esc(d.notes)}</textarea>
    <h3>When</h3>
    <div class="toggles">
      <button class="chip ${d.scheduled_on === t ? 'on' : 'off'}" data-act="drop-day" data-id="${d.id}" data-day="${t}">Today</button>
      <button class="chip ${d.scheduled_on === tm ? 'on' : 'off'}" data-act="drop-day" data-id="${d.id}" data-day="${tm}">Tomorrow</button>
      <input type="date" value="${d.scheduled_on || ''}" data-edit="drops" data-id="${d.id}" data-field="scheduled_on">
      ${d.scheduled_on ? `<button class="chip off" data-act="drop-day" data-id="${d.id}" data-day="">No day</button>` : ''}
    </div>
    ${d.scheduled_on ? `<div class="two when-edit">
      <label class="field"><span>Time</span><input type="time" step="300" value="${esc(d.time_of_day || '')}" data-edit="drops" data-id="${d.id}" data-field="time_of_day"></label>
      <label class="field"><span>Repeat</span><select data-edit="drops" data-id="${d.id}" data-field="repeats">${repeatOptions(d.scheduled_on, d.repeats || '')}</select></label>
    </div>
    ${d.repeats === 'weekly' || d.repeats === 'weekdays' ? `<div class="field"><span>Repeat on</span>${dayChips({ on: daysOf(d), id: d.id })}</div>` : ''}` : ''}
    <h3>Energy</h3>
    <div class="toggles">${ENERGIES.map(e => `<button class="chip ${d.energy === e ? 'on' : 'off'}" data-act="drop-energy" data-id="${d.id}" data-energy="${e}">${e}</button>`).join('')}</div>
    <h3>Current</h3>
    ${picker({ value: d.current_id, none: 'Not part of a Current', edit: { table: 'drops', id: d.id, field: 'current_id' } })}
    <div class="actions">
      <button class="primary" data-act="toggle-drop" data-id="${d.id}">${doneOn(d) ? 'Not done yet' : d.repeats ? 'Done today' : 'Done'}</button>
      <button class="ghost" data-act="promote" data-id="${d.id}">Grow into a Current</button>
      <button class="ghost" data-act="set-down" data-id="${d.id}">Set down</button>
    </div>
    <p class="soft small">Setting a drop down isn’t failing. It just isn’t yours to carry right now.</p>
    <div class="danger"><button class="link soft" data-act="delete-drop" data-id="${d.id}">Delete</button></div>`;
}

function sheetQuick(s) {
  return `
    <p class="eyebrow">Add</p>
    <form data-form="quick">
      <div class="toggles seg">
        <label><input type="radio" name="kind" value="drop" ${s.kind !== 'current' ? 'checked' : ''}><span>Drop</span></label>
        <label><input type="radio" name="kind" value="current" ${s.kind === 'current' ? 'checked' : ''}><span>Current</span></label>
      </div>
      <textarea name="title" rows="2" class="title-edit" placeholder="${s.kind === 'current' ? 'Name it as if it’s already true…' : 'One small action…'}" autofocus data-focus="q"></textarea>
      <div class="field"><span>Part of</span>${picker({ name: 'current', value: s.current || '', none: 'Nothing yet' })}</div>
      ${s.day ? `<input type="hidden" name="day" value="${s.day}">
      <div class="when-fields">
        <p class="for-day">${LONG.format(parseYmd(s.day))}</p>
        <div class="two">
          <label class="field"><span>Time <em>(optional)</em></span><input type="time" name="time" step="300"></label>
          <label class="field"><span>Repeat</span><select name="repeats">${repeatOptions(s.day)}</select></label>
        </div>
        <div class="field days-field"><span class="days-label" data-one="Also on" data-weekly="Repeat on">Also on</span>${dayChips({ on: [parseYmd(s.day).getDay()], name: 'days' })}</div>
      </div>` : ''}
      ${s.pos ? `<input type="hidden" name="pos" value="${s.pos}"><p class="soft">In ${esc(circleName(+s.pos))}</p>` : ''}
      <button class="primary wide">Add</button>
    </form>`;
}

function sheetFeeling(s) {
  const f = s.id ? S.feelings.find(x => x.id === s.id) : null;
  const v = f || { feeling: '', intensity: 3, message: '', use_it: '', current_id: s.current || '' };
  return `
    <p class="eyebrow">${f ? DATE.format(new Date(f.created_at)) : 'A feeling'}</p>
    <form data-form="feeling" data-id="${f ? f.id : ''}">
      <h3>What are you feeling?</h3>
      <div class="toggles">${FEELINGS.map(x => `<label class="chip-r"><input type="radio" name="pick" value="${x}" ${v.feeling === x ? 'checked' : ''}><span>${x}</span></label>`).join('')}</div>
      <input name="feeling" placeholder="Or name it yourself" value="${FEELINGS.includes(v.feeling) ? '' : esc(v.feeling)}">
      <h3>How strong?</h3>
      <input type="range" name="intensity" min="1" max="5" value="${v.intensity || 3}">
      <label class="field"><span>What is it telling you?</span><textarea name="message" rows="3">${esc(v.message)}</textarea></label>
      <label class="field"><span>How can its energy move you forward?</span><textarea name="use_it" rows="3">${esc(v.use_it)}</textarea></label>
      <div class="field"><span>About</span>${picker({ name: 'current', value: v.current_id || '', none: 'Life in general' })}</div>
      <button class="primary wide">${f ? 'Save' : 'Capture'}</button>
      ${f ? `<div class="danger"><button type="button" class="link soft" data-act="delete-feeling" data-id="${f.id}">Delete</button></div>` : ''}
    </form>`;
}

function sheetRank({ id }) {
  const c = byId(id); if (!c) return null;
  const n = ranked().length;
  return `<p class="eyebrow">Rank</p><h2 class="sheet-title">${esc(c.title)}</h2>
    <div class="toggles">${[...Array(n + 1)].map((_, i) => `<button class="chip off" data-act="rank-set" data-id="${c.id}" data-n="${i + 1}">#${i + 1}</button>`).join('')}</div>
    <p class="soft">Everything at or below the rank you pick moves down one.</p>`;
}

function sheetMenu() {
  if (store.kind === 'preview') return `<p class="eyebrow">Preview</p>
    <p>You’re seeing Mystic Method the way a brand-new member first sees it. Nothing here touches your own Currents.</p>
    <div class="actions"><button class="primary" data-act="exit-preview">Back to my account</button><button class="ghost" data-act="restart-preview">Start the preview over</button></div>`;
  return `<p class="eyebrow">${store.kind === 'demo' ? 'Demo mode' : 'Account'}</p>
    ${store.kind === 'demo' ? `<p>You’re trying Mystic Method with sample data stored only in this browser.</p>
      <div class="actions"><button class="primary" data-act="leave-demo">Sign in for real</button><button class="ghost" data-act="reset-demo">Reset sample data</button></div>`
    : `<p class="soft">${esc(S.user?.email || '')}</p>
      <div class="actions"><button class="ghost" data-act="preview">Preview the first-time experience</button><button class="ghost" data-act="sign-out">Sign out</button></div>
      <p class="soft small">The preview opens an empty, practice account in this browser. Your own Currents stay exactly as they are.</p>`}`;
}

/* ---------- auth screen ---------- */
function renderAuth(msg) {
  closeSheet();
  app.innerHTML = `
    <div class="auth">
      <div class="brand big">Mystic <em>Method</em></div>
      <p class="lede">See it. Feel it. Follow it. Be yourself.</p>
      <form data-form="magic" class="tile">
        <label class="field"><span>Email</span><input type="email" name="email" required autocomplete="email" placeholder="you@example.com"></label>
        <button class="primary wide">Email me a sign-in link</button>
        <details class="quiet"><summary>Use a password instead</summary>
          <label class="field"><span>Password</span><input type="password" name="password" autocomplete="current-password" minlength="8"></label>
          <div class="actions"><button type="button" class="ghost" data-act="pw-in">Sign in</button><button type="button" class="ghost" data-act="pw-up">Create account</button></div>
        </details>
        ${msg ? `<p class="note">${msg}</p>` : ''}
      </form>
      <button class="link" data-act="demo">Just looking? Try it with sample data</button>
    </div>`;
}

/* ---------- events ---------- */
document.addEventListener('click', async e => {
  if (!e.target.closest('.picker')) document.querySelectorAll('.picker.open').forEach(x => x.classList.remove('open'));
  const el = e.target.closest('[data-act]'); if (!el) return;
  const a = el.dataset.act, id = el.dataset.id;
  const cur = id && byId(id), drop = id && S.drops.find(d => d.id === id);
  if (el.tagName === 'ARTICLE' && e.target.closest('button,a,input') !== null && e.target.closest('button,a,input') !== el) return;
  switch (a) {
    case 'picker': {
      const pk = el.closest('.picker'), open = !pk.classList.contains('open');
      document.querySelectorAll('.picker.open').forEach(x => { x.classList.remove('open'); $('.picker-btn', x).setAttribute('aria-expanded', 'false'); });
      pk.classList.toggle('open', open); el.setAttribute('aria-expanded', String(open));
      if (open) setTimeout(() => pk.scrollIntoView({ block: 'nearest', behavior: reduce.matches ? 'auto' : 'smooth' }), 180);
      break;
    }
    case 'pick-group': el.parentNode.classList.toggle('open'); break;
    case 'pick': {
      const pk = el.closest('.picker'), val = el.dataset.value || null, hidden = $('input[type=hidden]', pk);
      pk.classList.remove('open'); $('.picker-btn', pk).setAttribute('aria-expanded', 'false');
      $('.pv', pk).textContent = el.dataset.label;
      pk.querySelectorAll('.pick.on').forEach(x => x.classList.remove('on')); el.classList.add('on');
      if (hidden) hidden.value = val || '';
      else {
        const row = S[pk.dataset.table].find(x => x.id === pk.dataset.id);
        if (row && (row[pk.dataset.field] || null) !== val) setTimeout(() => patch(pk.dataset.table, row, { [pk.dataset.field]: val }), 260);
      }
      break;
    }
    case 'view': if (S.view === el.dataset.v && !S.detail) { scrollTo({ top: 0, behavior: 'smooth' }); break; } closeSheet(true); history.replaceState({}, ''); vt(() => { S.view = el.dataset.v; S.detail = null; S.point = null; render({ enter: true }); scrollTo(0, 0); }, 'tab'); break;
    case 'back': history.state && history.state.detail ? history.back() : goto(S.point ? S.detail : null, true); break;
    case 'open-point': if (S.point && S.detail === id) { history.replaceState({ detail: id, point: el.dataset.point }, ''); goto(id, true, el.dataset.point); } else goto(id, false, el.dataset.point); break;
    case 'close': if (e.target === el || el.classList.contains('close')) closeSheet(); break;
    case 'menu': openSheet({ type: 'menu' }); break;
    case 'preview': history.pushState(null, '', '?preview'); closeSheet(true); await startPreview(true); break;
    case 'restart-preview': closeSheet(true); await startPreview(true); break;
    case 'exit-preview': location.href = location.pathname; break;
    case 'quick-add': openSheet({ type: 'quick', kind: S.view === 'circles' ? 'current' : 'drop' }); break;
    case 'add-current-in': openSheet({ type: 'quick', kind: 'current', pos: el.dataset.pos }); break;
    case 'add-drop-on': openSheet({ type: 'quick', kind: 'drop', day: el.dataset.day }); break;
    case 'open-current': goto(id, false, null); break;
    case 'spark': { S.spark = ((S.spark || 0) + 1) % SPARKS.length; const sp = $('.spark'); if (sp) { sp.classList.remove('flip'); void sp.offsetWidth; sp.textContent = SPARKS[S.spark]; sp.classList.add('flip'); } $('[data-focus="brainstorm"]')?.focus(); break; }
    case 'open-drop': openSheet({ type: 'drop', id }); break;
    case 'open-feeling': openSheet({ type: 'feeling', id }); break;
    case 'new-feeling': openSheet({ type: 'feeling', current: el.dataset.current }); break;
    case 'toggle-drop': {
      if (drop.repeats) {
        const k = el.dataset.day || today(), list = drop.done_dates || [], was = list.includes(k);
        S.just = was ? null : drop.id + (el.dataset.day || '');
        await patch('drops', drop, { done_dates: was ? list.filter(x => x !== k) : [...list, k] });
      } else { S.just = drop.done_at ? null : drop.id; await patch('drops', drop, { done_at: drop.done_at ? null : nowIso() }); }
      S.just = null; break;
    }
    case 'repeat-day': {
      const n = +el.dataset.dow, cur = daysOf(drop), next = cur.includes(n) ? cur.filter(x => x !== n) : [...cur, n];
      if (!next.length) { toast('Keep at least one day.'); break; }
      await patch('drops', drop, { repeats: 'weekly', repeat_days: next.sort((a, b) => a - b) });
      break;
    }
    case 'drop-day': await patch('drops', drop, el.dataset.day ? { scheduled_on: el.dataset.day } : { scheduled_on: null, repeats: '', time_of_day: '', repeat_days: [] }); break;
    case 'drop-energy': await patch('drops', drop, { energy: drop.energy === el.dataset.energy ? null : el.dataset.energy }); break;
    case 'set-down': closeSheet(); await patch('drops', drop, { set_down_at: nowIso() }); toast('Set down. It’s still there if you want it back.'); break;
    case 'pick-up': await patch('drops', drop, { set_down_at: null }); break;
    case 'promote': {
      const made = await add('currents', { title: drop.title, description: drop.notes || '', parent_id: drop.current_id || null, circles: drop.current_id ? [...(byId(drop.current_id)?.circles || [])] : [] });
      if (made) { closeSheet(); await del('drops', drop); goto(made.id); }
      break;
    }
    case 'delete-drop': if (confirm('Delete this drop?')) { await del('drops', drop); closeSheet(); } break;
    case 'delete-current':
      if (confirm('Delete this Current? Its drops stay, unattached.')) {
        S.drops.forEach(d => { if (d.current_id === id) d.current_id = null; });
        S.currents.forEach(c => { if (c.parent_id === id) c.parent_id = null; });
        S.links = S.links.filter(l => l.from_id !== id && l.to_id !== id);
        closeSheet(); S.detail = null; history.replaceState({}, ''); await del('currents', cur); await rankAt({ id: '' }, null);
      }
      break;
    case 'delete-feeling': if (confirm('Delete this entry?')) { await del('feelings', S.feelings.find(f => f.id === id)); closeSheet(); } break;
    case 'toggle-circle': {
      const p = +el.dataset.pos, set = new Set(cur.circles || []);
      set.has(p) ? set.delete(p) : set.add(p);
      await patch('currents', cur, { circles: [...set].sort() }); break;
    }
    case 'rank-up': await rankAt(cur, cur.priority - 1); break;
    case 'rank-down': await rankAt(cur, cur.priority + 1); break;
    case 'rank-pick': openSheet({ type: 'rank', id }); break;
    case 'rank-set': closeSheet(); await rankAt(cur, +el.dataset.n); break;
    case 'unlink': await del('links', S.links.find(l => l.id === id)); break;
    case 'week': S.week = el.dataset.n === '0' ? mondayOf(new Date()) : addDays(S.week, +el.dataset.n); render(); break;
    case 'demo': history.replaceState(null, '', '?demo'); startDemo(); break;
    case 'leave-demo': history.replaceState(null, '', location.pathname); store = null; closeSheet(); startCloud(); break;
    case 'reset-demo': if (confirm('Reset the sample data?')) { store.reset(); closeSheet(); startDemo(); } break;
    case 'sign-out': await client.auth.signOut(); store = null; closeSheet(); renderAuth(); break;
    case 'pw-in': case 'pw-up': {
      const f = el.closest('form'), email = f.email.value.trim(), password = f.password.value;
      if (!email || password.length < 8) return renderAuthNote(f, 'Enter your email and a password of at least 8 characters.');
      const { error } = a === 'pw-in' ? await client.auth.signInWithPassword({ email, password })
        : await client.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + location.pathname } });
      if (error) return renderAuthNote(f, esc(error.message));
      if (a === 'pw-up') renderAuthNote(f, 'Check your email to confirm your account, then sign in here.');
      break;
    }
  }
});

function renderAuthNote(form, html) {
  let n = $('.note', form); if (!n) { n = document.createElement('p'); n.className = 'note'; form.append(n); }
  n.innerHTML = html;
}

/* Inline edits save on change. */
document.addEventListener('change', async e => {
  const el = e.target;
  if (el.dataset.actChange === 'set-rank') { const c = byId(el.dataset.id); return rankAt(c, el.value ? +el.value : null); }
  if (el.dataset.shift != null) {
    const c = byId(el.dataset.id); if (!c) return;
    const i = +el.dataset.shift, k = el.dataset.side, sh = shiftsOf(c).map(x => ({ a: x.a || '', b: x.b || '' }));
    while (sh.length <= i) sh.push({ a: '', b: '' });
    const v = smart(el.value).trim(); if (sh[i][k] === v) return;
    sh[i][k] = v; el.value = v;
    while (sh.length && !sh[sh.length - 1].a && !sh[sh.length - 1].b) sh.pop();
    el.closest('li')?.classList.toggle('filled', !!v);
    return patch('currents', c, { shifts: sh }, { skip: true });
  }
  if (!el.dataset.edit) return;
  const row = S[el.dataset.edit].find(x => x.id === el.dataset.id); if (!row) return;
  let v = el.value; const field = el.dataset.field;
  if (el.tagName === 'TEXTAREA' || el.type === 'text') v = smart(v);
  if (field === 'title') { v = v.trim(); if (!v) { el.value = row.title; return; } }
  if (['parent_id', 'current_id', 'scheduled_on'].includes(field)) v = v || null;
  if (row[field] === v) return;
  if (field === 'repeats' && el.dataset.edit === 'drops') return patch('drops', row, { repeats: v, repeat_days: v === 'weekly' ? daysOf({ ...row, repeats: 'weekly' }) : [] });
  if (el.tagName === 'TEXTAREA' || el.type === 'text') el.value = v;
  const structural = ['parent_id', 'scheduled_on', 'current_id', 'status', 'time_of_day', 'repeats'].includes(field);
  await patch(el.dataset.edit, row, { [field]: v }, structural ? {} : (S.detail || S.view === 'circles') ? { skip: true } : { sheet: false });
});

/* A, the path and B sit side by side: swipe or use the arrow keys to move between them */
function stepPoint(dir) {
  if (!S.detail || !S.point) return;
  const next = PTS[PTS.indexOf(S.point) + dir]; if (!next) return;
  history.replaceState({ detail: S.detail, point: next }, ''); goto(S.detail, true, next);
}
let swipe = null;
document.addEventListener('touchstart', e => {
  swipe = S.point && !S.sheet && e.touches.length === 1 && !e.target.closest('textarea,input,select,.picker') ? { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() } : null;
}, { passive: true });
document.addEventListener('touchend', e => {
  if (!swipe) return;
  const dx = e.changedTouches[0].clientX - swipe.x, dy = e.changedTouches[0].clientY - swipe.y, quick = Date.now() - swipe.t < 600;
  swipe = null;
  if (quick && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) stepPoint(dx < 0 ? 1 : -1);
}, { passive: true });

document.addEventListener('keydown', e => {
  if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && S.point && !S.sheet && !e.target.closest('textarea,input,select')) { e.preventDefault(); stepPoint(e.key === 'ArrowRight' ? 1 : -1); return; }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button][data-act]')) { e.preventDefault(); e.target.click(); return; }
  if (e.key === 'Escape' && S.sheet) closeSheet();
  if (e.key === 'Enter' && !e.shiftKey && e.target.matches('textarea.shift-in')) {
    e.preventDefault(); const all = [...document.querySelectorAll('textarea.shift-in')], n = all[all.indexOf(e.target) + 1];
    n ? n.focus() : e.target.blur(); return;
  }
  if (e.key === 'Enter' && !e.shiftKey && e.target.matches('textarea.title-edit, textarea.brain')) { e.preventDefault(); e.target.closest('form') ? e.target.closest('form').requestSubmit() : e.target.blur(); }
});

document.addEventListener('submit', async e => {
  const f = e.target, kind = f.dataset.form; if (!kind) return;
  e.preventDefault();
  const v = name => { const el = f.elements[name]; const x = (el?.value || '').trim(); return el && (el.tagName === 'TEXTAREA' || el.type === 'text') ? smart(x) : x; };
  if (kind === 'magic') {
    const email = v('email'); if (!email) return;
    const btn = $('button.primary', f); btn.disabled = true;
    const { error } = await client.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname } });
    btn.disabled = false;
    renderAuthNote(f, error ? esc(error.message) : 'Check your email and tap the link. It signs you in on the device where you open it.');
  } else if (kind === 'first') {
    const title = v('title'); if (!title) return;
    const made = await add('currents', { title, priority: 1 });
    if (made) goto(made.id);
  } else if (kind === 'add-drop') {
    const title = v('title'); if (!title) return;
    await add('drops', { title, current_id: f.dataset.current, position: openDrops(f.dataset.current).length });
  } else if (kind === 'brainstorm') {
    const cid = f.dataset.current, lines = f.elements.title.value.split(/\n+/).map(x => smart(x.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').trim())).filter(Boolean);
    if (!lines.length) return;
    f.elements.title.value = '';
    const made = [], start = openDrops(cid).length;
    for (let i = 0; i < lines.length; i++) { const r = await add('drops', { title: lines[i], current_id: cid, position: start + i }); if (r) made.push(r.id); }
    S.fresh = new Set(made); render(); S.fresh = null;
    if (made.length > 1) toast(`${made.length} drops added to the path.`);
  } else if (kind === 'add-child') {
    const title = v('title'); if (!title) return;
    const p = byId(f.dataset.current);
    await add('currents', { title, parent_id: p.id, circles: [...(p.circles || [])] });
  } else if (kind === 'add-link') {
    const other = v('other'), k = v('kind'), me = f.dataset.current; if (!other) return;
    const [from_id, to_id, lk] = k === 'related' ? [me, other, 'related'] : k === 'before' ? [me, other, 'feeds'] : [other, me, 'feeds'];
    if (S.links.some(l => (l.from_id === from_id && l.to_id === to_id) || (l.from_id === to_id && l.to_id === from_id))) return toast('Those are already linked.');
    await add('links', { from_id, to_id, kind: lk });
  } else if (kind === 'quick') {
    const title = v('title'); if (!title) return;
    const current = v('current') || null, isCurrent = f.elements.kind.value === 'current';
    closeSheet();
    if (isCurrent) {
      const parent = current && byId(current);
      const circles = f.elements.pos ? [+f.elements.pos.value] : parent ? [...(parent.circles || [])] : [];
      const made = await add('currents', { title, parent_id: current, circles });
      if (made) goto(made.id);
    } else {
      const day = v('day') || null, base = { title, current_id: current, position: current ? openDrops(current).length : 0 };
      if (!day) { await add('drops', { ...base, scheduled_on: null }); toast('Drop added.'); }
      else {
        const rp = v('repeats'), time_of_day = v('time');
        const picked = [...f.querySelectorAll('input[name="days"]:checked')].map(x => +x.value);
        const mon = mondayOf(parseYmd(day)), dateOf = n => ymd(addDays(mon, (n + 6) % 7));
        if (rp === 'weekly') {
          const days = picked.length ? picked : [parseYmd(day).getDay()];
          const start = days.map(dateOf).sort()[0];
          await add('drops', { ...base, scheduled_on: start, time_of_day, repeats: 'weekly', repeat_days: days });
          toast('Repeating drop added.');
        } else if (!rp && picked.length > 1) {
          const dates = picked.map(dateOf).sort();
          for (const dt of dates) await add('drops', { ...base, scheduled_on: dt, time_of_day, repeats: '' });
          toast(`Added to ${dates.length} days.`);
        } else {
          await add('drops', { ...base, scheduled_on: !rp && picked.length === 1 ? dateOf(picked[0]) : day, time_of_day, repeats: rp });
          toast('Drop added.');
        }
      }
    }
  } else if (kind === 'feeling') {
    const feeling = v('feeling') || f.elements.pick.value; if (!feeling) return toast('Name the feeling first.');
    const row = { feeling, intensity: +f.elements.intensity.value, message: v('message'), use_it: v('use_it'), current_id: v('current') || null };
    const existing = f.dataset.id && S.feelings.find(x => x.id === f.dataset.id);
    closeSheet();
    if (existing) await patch('feelings', existing, row); else { await add('feelings', row); toast('Captured.'); }
  }
  if (kind === 'add-drop' || kind === 'add-child' || kind === 'add-link' || kind === 'brainstorm') setTimeout(() => $(`[data-focus="${kind}"]`)?.focus(), 0);
});

/* Typing in the quick-add switches the placeholder with the kind;
   straight quotes become curly ones as you type. */
document.addEventListener('input', e => {
  const t = e.target;
  if (t.name === 'repeats' && t.form) {
    const wf = t.form.querySelector('.when-fields'), lab = t.form.querySelector('.days-label');
    if (wf) wf.dataset.rep = t.value;
    if (lab) lab.textContent = t.value === 'weekly' ? lab.dataset.weekly : lab.dataset.one;
  }
  if (t.matches('textarea.title-edit, textarea.desc, textarea.vision, textarea.brain, textarea.shift-in')) requestAnimationFrame(() => fit(t.parentNode));
  if ((t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && (t.type === 'text' || !t.getAttribute('type')))) && /['"]/.test(t.value)) {
    const a = t.selectionStart, b = t.selectionEnd; t.value = smart(t.value); t.setSelectionRange(a, b);
  }
  if (e.target.name === 'kind' && S.sheet?.type === 'quick') {
    const ta = $('textarea[name="title"]', sheetEl); S.sheet.kind = e.target.value;
    ta.placeholder = e.target.value === 'current' ? 'Name it as if it’s already true…' : 'One small action…';
  }
});

/* ---------- start ---------- */
async function startDemo() { store = demoStore(); S.user = null; await reload(); }
async function startPreview(fresh) {
  if (fresh) localStorage.removeItem('mm-preview');
  store = demoStore('mm-preview', freshSeed, 'preview'); S.user = null; S.view = 'priorities'; S.detail = null; await reload();
}

let cloudStarted = false;
async function startCloud() {
  if (!client) client = supabase.createClient(SB_URL, SB_KEY, { auth: { flowType: 'implicit', persistSession: true, detectSessionInUrl: true } });
  if (cloudStarted) { const { data } = await client.auth.getSession(); return onSession(data.session); }
  cloudStarted = true;
  client.auth.onAuthStateChange((_evt, session) => setTimeout(() => onSession(session), 0));
}
async function onSession(session) {
  if (/[?&](demo|preview)\b/.test(location.search)) return;
  if (!session) { store = null; return renderAuth(); }
  if (store && S.user?.id === session.user.id) return;
  S.user = session.user; store = supaStore(client);
  if (location.hash.includes('access_token')) history.replaceState(null, '', location.pathname);
  app.innerHTML = '<p class="loading">Gathering your Currents…</p>';
  try { await reload(); } catch (e) { console.error(e); toast('Couldn’t load your data. ' + (e.message || '')); }
}

const qs = new URLSearchParams(location.search);
if (qs.has('preview')) startPreview(false);
else if (qs.has('demo')) startDemo();
else { app.innerHTML = '<p class="loading">…</p>'; startCloud(); }
})();
