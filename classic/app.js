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

const byId = id => S.currents.find(c => c.id === id) || (S.life && S.life.id === id ? S.life : undefined);
const isLife = c => !!c && c.kind === 'life';
const circleName = pos => (S.circles.find(c => c.position === pos) || {}).name || '';
const openDrops = cid => S.drops.filter(d => d.current_id === cid && !d.done_at && !d.set_down_at)
  .sort((a, b) => a.position - b.position || String(a.created_at).localeCompare(String(b.created_at)));
const ranked = () => S.currents.filter(c => c.priority != null && c.status !== 'complete').sort((a, b) => a.priority - b.priority);
const children = id => S.currents.filter(c => c.parent_id === id);

async function run(fn) {
  try { await fn(); } catch (e) { console.error(e); toast('Couldn’t save that. ' + (e.message || '')); await reload(); }
}
/* the life journey (kind 'life') sits above the Circles and is never a priority, so it's kept out of S.currents */
async function reload() {
  const data = await store.load();
  S.life = (data.currents || []).find(isLife) || null;
  data.currents = (data.currents || []).filter(c => !isLife(c));
  Object.assign(S, data); render();
}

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

/* Tasks have their own ranking, unique across every priority: placing one at n pushes the rest down. */
const taskOpen = d => !d.set_down_at && (d.repeats || !d.done_at);
const rankedTasks = () => S.drops.filter(d => d.priority != null && taskOpen(d)).sort((a, b) => a.priority - b.priority);
async function taskRankAt(d, n) {
  const list = rankedTasks().filter(x => x.id !== d.id);
  if (n != null) { n = Math.max(1, Math.min(n, list.length + 1)); list.splice(n - 1, 0, d); }
  const changed = [];
  list.forEach((x, i) => { if (x.priority !== i + 1) { x.priority = i + 1; changed.push(x); } });
  if (n == null && d.priority != null) { d.priority = null; changed.push(d); }
  const named = () => document.querySelectorAll('.tcard').forEach(e => nameIt(e, 't' + e.dataset.id));
  if (!S.detail && S.view === 'drops' && !S.sheet) { named(); vt(() => { render(); named(); }, 'reorder'); } else render();
  await run(() => Promise.all(changed.map(x => store.update('drops', x.id, { priority: x.priority }))));
}
/* after a task is done, set down or deleted: close the gap in the ranking */
async function tidyTasks() {
  const changed = [];
  S.drops.forEach(d => { if (d.priority != null && !taskOpen(d)) { d.priority = null; changed.push(d); } });
  rankedTasks().forEach((d, i) => { if (d.priority !== i + 1) { d.priority = i + 1; changed.push(d); } });
  if (changed.length) { render({ sheet: false }); await run(() => Promise.all(changed.map(d => store.update('drops', d.id, { priority: d.priority })))); }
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
  const views = { priorities: viewPriorities, circles: viewCircles, week: viewWeek, feelings: viewFeelings, drops: viewTasks };
  app.innerHTML = `
    <header class="top">
      <div class="brand">Mystic <em>Method</em></div>
      <button class="ghost small" data-act="menu" aria-label="Account">${store.kind === 'demo' ? 'Demo' : store.kind === 'preview' ? 'Preview' : '☰'}</button>
    </header>
    ${store.kind === 'preview' ? `<div class="preview-bar"><span>Preview: a brand-new account</span><button data-act="exit-preview">Exit</button></div>` : ''}
    <main class="view view-${S.detail ? 'detail' : S.view}${opts.enter ? ' enter' : ''}">${S.detail ? (S.point ? viewJourney(S.detail) : viewCurrent(S.detail)) : views[S.view]()}</main>
    ${S.detail || !S.currents.length ? '' : `<button class="pathfab addfab" data-act="quick-add"><span class="plus" aria-hidden="true">+</span>${{ priorities: 'Add a priority', circles: 'Add a priority', drops: 'Add a task', week: 'Add a task' }[S.view] || 'Add'}</button>`}
    ${S.point && S.point !== 'b' && !isLife(byId(S.detail)) ? '<button class="pathfab" data-act="to-path"><span class="dots" aria-hidden="true"></span>Visualize the path<span aria-hidden="true">↓</span></button>' : ''}
    <nav class="tabs">
      ${[['priorities', 'Priorities', '◆'], ['drops', 'Tasks', '✓'], ['circles', 'Circles', '◎'], ['week', 'Week', '▦']]
        .map(([v, label, icon]) => `<button data-act="view" data-v="${v}" class="${S.view === v && !S.detail ? 'on' : ''}">${S.view === v && !S.detail ? '<i class="pill"></i>' : ''}<span>${icon}</span>${label}</button>`).join('')}
    </nav>`;
  fit(app);
  if (S.point) watchPath();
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
      <span class="meta">${d.priority != null && taskOpen(d) ? `<span class="prio">#${d.priority}</span>` : ''}${opts.showCurrent && cur ? `<span>${esc(cur.title)}</span>` : ''}${when && !opts.hideWhen ? `<span>${esc(when)}</span>` : ''}${d.repeats ? `<span class="rep">↻ ${esc(repeatLabel(d))}</span>` : ''}${d.energy ? `<span class="energy">${esc(d.energy)}</span>` : ''}</span>
    </button>
  </li>`;
}

/* A and B are up to five matched pairs; old one-line A/B becomes the first pair */
const MAXSHIFTS = 5;
const SITTING = 6 * 3600e3;   // A edits closer together than this are one sitting
function shiftsOf(c) {
  const sh = Array.isArray(c.shifts) ? c.shifts : [];
  if (sh.length) return sh;
  return c.a_short || c.b_short ? [{ a: c.a_short || '', b: c.b_short || '' }] : [];
}
const sideOf = (c, k) => shiftsOf(c).map(x => (x[k] || '').trim()).filter(Boolean);
/* A and B are one snapshot each (older rows kept up to five lines; those read as one per line) */
const snap = (c, k) => (c[k + '_text'] != null ? String(c[k + '_text']) : sideOf(c, k).join('\n')).trim();
const snapLine = (c, k) => snap(c, k).split('\n')[0];
const histText = h => h.text != null ? h.text : (h.a || h.b || []).join('\n');

function abLine(c) {
  const pt = (k, empty) => { const v = snapLine(c, k);
    return `<button class="pt ${k}${v ? '' : ' empty'}" data-act="open-point" data-id="${c.id}" data-point="${k}" aria-label="${k === 'a' ? 'Point A' : 'Point B'}: ${v ? esc(v) : empty}"><i>${k.toUpperCase()}</i><span>${v ? esc(v) : empty}</span><b class="go" aria-hidden="true">›</b></button>`; };
  return `<div class="ab">${pt('b', 'Where I’m going')}<span class="arr" aria-hidden="true"></span>${pt('a', 'Where I am')}</div>`;
}

function priorityCard(cur, big) {
  const n = openDrops(cur.id).length, kids = children(cur.id).length;
  const parent = cur.parent_id && byId(cur.parent_id);
  const stats = [n ? `${n} task${n === 1 ? '' : 's'}` : 'No tasks yet', kids ? `${kids} within` : ''].filter(Boolean).join(' · ');
  return `<article class="pcard ${big ? 'big' : ''} ${S.glow === cur.id ? 'glow' : ''} c${(cur.circles || []).slice().sort()[0] || 0}" data-act="open-current" data-id="${cur.id}" tabindex="0" role="button">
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
  return `<section class="welcome bare">
    <h2>What do you <em>want?</em></h2>
    <button class="primary wide" data-act="flow-new"><span class="abmini"><i>A</i><i>B</i></span>Start here</button>
  </section>`;
}

function viewPriorities() {
  const list = ranked(), top = list.slice(0, TOP), rest = list.slice(TOP);
  const unranked = S.currents.filter(c => c.priority == null && c.status === 'active');
  return `
    <h1>Priorities</h1>
    ${!S.currents.length ? welcome() : top.length ? top.map(c => priorityCard(c, true)).join('') : `<div class="empty">Nothing ranked yet. Open one and give it a rank.</div>`}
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

const OPEN_KEY = 'mm-circles-open';
const openCircles = () => { try { return new Set(JSON.parse(localStorage.getItem(OPEN_KEY) || '[]')); } catch (e) { return new Set(); } };
function lifeTile() {
  const l = S.life;
  if (!l) return `<section class="life tile empty">
      <p class="life-eyebrow">My journey</p>
      <h2>Where are you now, and where are you going?</h2>
      <p class="soft">The big A → B of your life. Every Circle, priority and task is a step on this path.</p>
      <button class="primary" data-act="start-life">Begin</button>
    </section>`;
  const a = [snapLine(l, 'a')].filter(Boolean), b = [snapLine(l, 'b')].filter(Boolean);
  return `<section class="life tile">
      <p class="life-eyebrow">My journey</p>
      <button class="lp b" data-act="open-point" data-id="${l.id}" data-point="b"><span class="plabel"><i>B</i>Where I’m going</span>
        <span class="lshort ${b[0] ? '' : 'blank'}">${b[0] ? esc(b[0]) : 'Name it as if it’s already true.'}</span></button>
      <button class="lp a" data-act="open-point" data-id="${l.id}" data-point="a"><span class="plabel"><i>A</i>Where I am</span>
        <span class="lshort ${a[0] ? '' : 'blank'}">${a[0] ? esc(a[0]) : 'Name where you are, honestly.'}</span></button>
      <p class="life-note">Everything below is a step on this journey.</p>
    </section>`;
}
function viewCircles() {
  const active = S.currents.filter(c => c.status !== 'complete');
  const loose = active.filter(c => !(c.circles || []).length), open = openCircles();
  return `
    <h1>Circles</h1>
    ${lifeTile()}
    <div class="circles-under">
    ${[...S.circles].sort((a, b) => a.position - b.position).map(ci => {
      const list = active.filter(c => (c.circles || []).includes(ci.position)), on = open.has(ci.position);
      return `<section class="circle tile c${ci.position}${on ? ' open' : ''}">
        <div class="circle-head"><button class="circle-toggle" data-act="toggle-open" data-pos="${ci.position}" aria-expanded="${on}"><span class="num">${ci.position}</span><h2>${esc(ci.name)}</h2><span class="count">${list.length}</span><span class="chev" aria-hidden="true"></span></button>
          ${on ? `<button class="ghost small" data-act="add-current-in" data-pos="${ci.position}">+ Priority</button>` : ''}</div>
        ${on ? `<textarea class="vision" rows="2" placeholder="My vision for ${esc(ci.name)}…" data-edit="circles" data-id="${ci.id}" data-field="vision">${esc(ci.vision)}</textarea>
        ${list.length ? `<ul class="tree">${treeIn(list, null)}</ul>` : `<p class="soft">No priorities here yet.</p>`}`
        : ci.vision ? `<p class="vision-peek">${esc(ci.vision)}</p>` : ''}
      </section>`;
    }).join('')}
    ${loose.length ? `<section class="circle tile"><h2>Not in a circle yet</h2><ul class="tree">${loose.map(c => `<li><button class="link tree-item" data-act="open-current" data-id="${c.id}">${esc(c.title)}</button></li>`).join('')}</ul></section>` : ''}
    </div>`;
}

function taskCard(d, big) {
  const cur = d.current_id && byId(d.current_id), t = today(), done = doneOn(d, t);
  const when = d.repeats ? '↻ ' + repeatLabel(d) : d.scheduled_on && d.scheduled_on !== t ? DAY.format(parseYmd(d.scheduled_on)) + ' ' + DATE.format(parseYmd(d.scheduled_on)) : '';
  return `<li class="tcard ${big ? 'big' : ''} ${done ? 'done' : ''} ${d.id === S.just ? 'just' : ''}" data-id="${d.id}">
    <div class="trank">${d.priority}</div>
    <div class="tbody">
      <button class="ttitle" data-act="open-drop" data-id="${d.id}">${d.time_of_day ? `<span class="tod">${fmtTime(d.time_of_day)}</span>` : ''}${esc(d.title)}${when ? ` <span class="twhen">${esc(when)}</span>` : ''}</button>
      ${cur ? `<button class="tcur c${(cur.circles || []).slice().sort()[0] || 0}" data-act="open-current" data-id="${cur.id}"><i aria-hidden="true"></i>${esc(cur.title)}<b aria-hidden="true">›</b></button>` : ''}
    </div>
    <button class="check" data-act="toggle-drop" data-id="${d.id}" data-day="${t}" aria-label="${done ? 'Mark not done' : 'Mark done'}">${done ? '✓' : ''}</button>
    <div class="move">
      <button data-act="task-up" data-id="${d.id}" aria-label="Move up" ${d.priority === 1 ? 'disabled' : ''}>↑</button>
      <button data-act="task-down" data-id="${d.id}" aria-label="Move down">↓</button>
    </div>
  </li>`;
}

function viewTasks() {
  const t = today(), list = rankedTasks(), top = list.slice(0, TOP), rest = list.slice(TOP);
  const rankOf = d => { const c = d.current_id && byId(d.current_id); return c && c.priority != null ? c.priority : 999; };
  const loose = S.drops.filter(d => d.priority == null && taskOpen(d) && !doneOn(d, t));
  const todays = loose.filter(d => occursOn(d, t)).sort(byTime);
  const others = loose.filter(d => !occursOn(d, t) && (!d.scheduled_on || d.scheduled_on < t || d.repeats)).sort((a, b) => rankOf(a) - rankOf(b) || (a.position || 0) - (b.position || 0));
  const shown = S.allTasks ? others : others.slice(0, 6);
  const doneToday = S.drops.filter(d => d.repeats ? doneOn(d, t) && d.priority == null : d.done_at && ymd(new Date(d.done_at)) === t);
  const pick = d => `<li class="pickrow"><button class="rankit" data-act="task-rank" data-id="${d.id}" aria-label="Add to my top tasks">+</button>${dropRow(d, { showCurrent: true }).replace(/^<li[^>]*>|<\/li>$/g, '').trim()}</li>`;
  return `
    <p class="eyebrow tdate">${LONG.format(new Date())}</p>
    <h1>Tasks</h1>
    ${top.length ? `<ul class="tasks">${top.map(d => taskCard(d, true)).join('')}</ul>` : `<div class="empty">Tap <b>+</b> on a task below to make it a top task.</div>`}
    ${rest.length ? `<h2 class="sub">Next up</h2><ul class="tasks">${rest.map(d => taskCard(d)).join('')}</ul>` : ''}
    ${todays.length ? `<section class="tray tile"><h2>Also today</h2><ul class="drops picks">${todays.map(pick).join('')}</ul></section>` : ''}
    ${others.length ? `<section class="tray tile"><h2>From your priorities</h2><ul class="drops picks">${shown.map(pick).join('')}</ul>
      ${others.length > shown.length ? `<button class="link" data-act="all-tasks">Show all ${others.length}</button>` : ''}</section>` : ''}
    ${doneToday.length ? `<details class="tray tile donetoday"><summary>Done today · ${doneToday.length}</summary><ul class="drops">${doneToday.map(d => dropRow(d, { showCurrent: true, on: t })).join('')}</ul></details>` : ''}`;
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
    <section class="tray tile"><h2>Not placed yet</h2><p class="soft">Open tasks with no day, highest priorities first. Tap one to give it a day.</p>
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
  root.querySelectorAll('textarea.title-edit, textarea.desc, textarea.vision, textarea.brain, textarea.shift-in, textarea.pt-text').forEach(t => {
    t.style.height = 'auto'; t.style.height = t.scrollHeight + t.offsetHeight - t.clientHeight + 'px';
  });
}
addEventListener('resize', () => fit());
if (document.fonts) document.fonts.ready.then(() => fit());   // wider web fonts can add a line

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
  } else if (id && id === from && fromPoint && point) {      // already on this page
    if (point === 'path') { toPath(); return; }
    const was = fromPoint === 'b' ? 'b' : 'a'; if (point === was) return;
    vt(() => { S.point = point; render(); if (scrollY > 120) scrollTo(0, 0); watchPath(); }, point === 'b' ? 'swap-l' : 'swap-r');
    return;
  } else if (!from && id && point) {                         // card's A/B button grows into its page
    const t = document.querySelector(`.pcard[data-id="${id}"] .pt.${point}`) || document.querySelector(`.life .lp.${point}`);
    if (t) { nameIt(t, 'pt'); kind = 'morph'; after = () => nameIt(document.querySelector('.fullcard'), 'pt'); }
  } else if (!from && id) {
    const src = document.querySelector(`.pcard[data-id="${id}"]`) || document.querySelector(`#app [data-act="open-current"][data-id="${id}"]`);
    if (src) { nameIt(src, 'hero'); kind = 'morph'; }
  } else if (!id && from) {
    if (fromPoint && fromPoint !== 'path' && document.querySelector('.fullcard')) {
      nameIt(document.querySelector('.fullcard'), 'pt'); kind = 'morph';
      after = () => nameIt(document.querySelector(`.pcard[data-id="${from}"] .pt.${fromPoint}`) || document.querySelector(`.life .lp.${fromPoint}`), 'pt');
    }
    if (!fromPoint) { kind = 'morph'; after = () => nameIt(document.querySelector(`.pcard[data-id="${from}"]`), 'hero'); }
  }
  vt(() => {
    S.detail = id; S.point = id ? point : null; render({ enter: kind === 'morph' });
    if (!id) scrollTo(0, S.listScroll || 0);
    else if (!point && fromPoint && id === from) scrollTo(0, S.detailScroll || 0);
    else scrollTo(0, 0);
    if (after) after();
    watchPath();
  }, kind);
  if (point === 'path') setTimeout(toPath, 420);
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
  const s = S.sheet, fns = { drop: sheetDrop, quick: sheetQuick, feeling: sheetFeeling, menu: sheetMenu, rank: sheetRank, history: sheetHistory, kind: sheetKind };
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

function toPath() { const el = $('#path'); if (el) el.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' }); }
let pathObs;
function watchPath() {
  if (pathObs) pathObs.disconnect();
  const el = $('#path'), fab = $('.pathfab'); if (!el || !fab || !('IntersectionObserver' in window)) return;
  pathObs = new IntersectionObserver(([en]) => fab.classList.toggle('away', en.isIntersecting), { rootMargin: '0px 0px -30% 0px' });
  pathObs.observe(el);
}
const ago = iso => { if (!iso) return ''; const d = new Date(iso), days = Math.round((new Date(today()) - new Date(ymd(d))) / 864e5);
  return days === 0 ? 'today' : days === 1 ? 'yesterday' : `on ${DATE.format(d)}`; };
function viewJourney(id) {
  const c = byId(id); if (!c) return '';
  const cc = (c.circles || []).slice().sort()[0] || 0, side = S.point === 'b' ? 'b' : 'a';
  const drops = openDrops(c.id), done = S.drops.filter(d => d.current_id === c.id && d.done_at).length, kids = children(c.id).filter(k => k.status !== 'complete');
  const text = snap(c, side), hist = c[side + '_history'] || [], when = c[side + '_updated_at'], any = text || (c[side + '_lake'] || '').trim();
  const bLine = snapLine(c, 'b');
  return `<div class="detail journeyview c${cc}">
    <div class="dnav"><button class="ghost small" data-act="back">‹ Back</button>
      ${isLife(c) ? '' : `<button class="ghost small" data-act="open-current" data-id="${c.id}">Details</button>`}</div>
    <p class="pcontext">${isLife(c) ? 'My journey' : esc(c.title)}</p>

    <div class="abswitch" role="tablist" aria-label="B or A">
      ${['b', 'a'].map(k => `<button class="${k}${k === side ? ' on' : ''}" role="tab" aria-selected="${k === side}" data-act="open-point" data-id="${c.id}" data-point="${k}"><i>${k.toUpperCase()}</i>${k === 'a' ? 'Where I am' : 'Where I’m going'}</button>`).join('')}
    </div>

    <p class="stepline">${side === 'b' ? '<b>Step 1</b> · See your destination' : '<b>Step 2</b> · Visualize the path'}</p>
    <article class="tile fullcard side snapcard ${side}">
      <div class="colh ${side}"><i>${side.toUpperCase()}</i><div><b>${side === 'a' ? 'Where I am' : 'Where I’m going'}</b><small>${side === 'a' ? 'Your starting point. Make peace with where you are.' : 'What you’re creating, as if it’s already true.'}</small></div></div>
      ${bulletsHtml(c, side)}
      <div class="snapmeta">${when && any ? `<span>${side === 'a' ? 'Last reflected' : 'Updated'} ${ago(when)}</span>` : '<span></span>'}
        ${hist.length || any ? `<button class="link soft logbtn" data-act="history" data-id="${c.id}" data-side="${side}">Log</button>` : ''}</div>
    </article>
    ${isLife(c) ? `<p class="life-note in-journey">${side === 'a' ? 'This is one step on the journey. Update it as you go.' : 'This is where it’s all heading.'}</p>` : ''}
    ${side === 'b' ? `<button class="ghost wide next-a" data-act="open-point" data-id="${c.id}" data-point="a">Now, where am I? <span aria-hidden="true">→</span></button>` : ''}
    ${side === 'a' && !isLife(c) ? `
    <section class="pathsec" id="path">
      <h2 class="sec-h"><span class="dots" aria-hidden="true"></span>The path</h2>
      <div class="mark a"><i>A</i><span>Where I am</span></div>
      <ol class="path">
        ${done ? `<li class="traveled">✓ ${done} step${done === 1 ? '' : 's'} already taken</li>` : ''}
        ${drops.map(d => dropRow(d).replace('class="drop ', `class="drop stone${S.fresh && S.fresh.has(d.id) ? ' new' : ''} `)).join('')}
        ${kids.map(k => `<li class="stone big" data-act="open-current" data-id="${k.id}" role="button" tabindex="0"><span class="kind">Priority</span><span class="kt">${esc(k.title)}</span><b aria-hidden="true">›</b></li>`).join('')}
        <li class="brainstorm">
          <div class="tile">
            <div class="bs-head"><h2>Brainstorm tasks</h2><button class="ghost small" data-act="spark" aria-label="Another prompt">↻</button></div>
            <p class="spark" aria-live="polite">${SPARKS[(S.spark || 0) % SPARKS.length]}</p>
            <form data-form="brainstorm" data-current="${c.id}">
              <textarea class="brain" name="title" rows="1" placeholder="An idea, a step, anything…" data-focus="brainstorm" aria-label="New task"></textarea>
              <button class="primary">Add</button>
            </form>
            <p class="bs-tip">Enter adds it to the path. Paste a list to add several at once.</p>
          </div>
        </li>
      </ol>
      <button class="mark b" data-act="open-point" data-id="${c.id}" data-point="b"><i>B</i><span>${bLine ? esc(bLine) : 'Where I’m going'}</span></button>
    </section>` : ''}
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
      ${['b', 'a'].map(k => {
        const short = snapLine(c, k);
        return `<button class="point tile ${k}" data-act="open-point" data-id="${c.id}" data-point="${k}">
          <span class="plabel"><i>${k.toUpperCase()}</i>${k === 'a' ? 'Where I am' : 'Where I’m going'}</span>
          <span class="pshort ${short ? '' : 'empty'}">${short ? esc(short) : k === 'a' ? 'Name where you are, honestly.' : 'Name it as if it’s already true.'}</span>
        </button>`;
      }).join('<div class="bridge-arrow rev" aria-hidden="true"></div>')}
    </section>
    <button class="ghost wide path-btn" data-act="open-point" data-id="${c.id}" data-point="path"><span class="dots" aria-hidden="true"></span>Visualize the path</button>

    <section class="tile block bridge">
      <div class="block-head"><h2>The bridge</h2><span class="count">${feelings.length}</span></div>
      <p class="soft">Your feelings carry you from A to B. Notice what’s here, hear what it’s telling you, and let it move you.</p>
      ${feelings.length ? `<ul class="minis">${feelings.map(f => `<li class="mini" data-act="open-feeling" data-id="${f.id}" role="button" tabindex="0"><strong>${esc(f.feeling)}</strong><span class="soft">${DATE.format(new Date(f.created_at))}</span><span class="go">›</span></li>`).join('')}</ul>` : ''}
      <button class="ghost small" data-act="new-feeling" data-current="${c.id}">Capture a feeling about this</button>
    </section>

    <section class="tile block">
      <div class="block-head"><h2>Tasks</h2><span class="count">${drops.length}</span></div>
      ${drops.length ? `<ul class="drops">${drops.map(d => dropRow(d)).join('')}</ul>` : `<p class="soft">What’s one small step?</p>`}
      <form class="inline-add" data-form="add-drop" data-current="${c.id}"><input name="title" placeholder="Add a task…" data-focus="add-drop" autocomplete="off"><button class="ghost small">Add</button></form>
      ${done.length ? `<details class="quiet"><summary>Done (${done.length})</summary><ul class="drops">${done.map(d => dropRow(d)).join('')}</ul></details>` : ''}
      ${down.length ? `<details class="quiet"><summary>Set down (${down.length})</summary><ul class="plain">${down.map(d => `<li class="row"><span>${esc(d.title)}</span><button class="link" data-act="pick-up" data-id="${d.id}">Pick back up</button></li>`).join('')}</ul></details>` : ''}
    </section>

    <section class="tile block">
      <div class="block-head"><h2>Within this priority</h2><span class="count">${kids.length}</span></div>
      ${kids.length ? `<ul class="minis">${kids.map(k => `<li class="mini c${(k.circles || []).slice().sort()[0] || 0}" data-act="open-current" data-id="${k.id}" role="button" tabindex="0">${k.priority ? `<span class="badge">${k.priority}</span>` : ''}<span>${esc(k.title)}</span><span class="go">›</span></li>`).join('')}</ul>` : ''}
      <form class="inline-add" data-form="add-child" data-current="${c.id}"><input name="title" placeholder="What else would carry this forward?" data-focus="add-child" autocomplete="off"><button class="ghost small">Add</button></form>
    </section>

    <section class="tile block">
      <div class="block-head"><h2>Connected</h2><span class="count">${links.length}</span></div>
      ${links.length ? `<ul class="minis">${links.map(l => { const o = byId(l.from_id === c.id ? l.to_id : l.from_id); return o ? `<li class="mini c${(o.circles || []).slice().sort()[0] || 0}" data-act="open-current" data-id="${o.id}" role="button" tabindex="0"><span class="kind">${linkLabel(l)}</span><span>${esc(o.title)}</span><button class="x" data-act="unlink" data-id="${l.id}" aria-label="Remove link">×</button></li>` : ''; }).join('')}</ul>` : ''}
      <form class="link-add" data-form="add-link" data-current="${c.id}">
        <select name="kind"><option value="related">Related to</option><option value="before">Leads to</option><option value="after">Comes after</option></select>
        ${picker({ name: 'other', exclude: new Set([c.id]), none: 'Choose a priority' })}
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
      <div class="danger"><button class="link soft" data-act="delete-current" data-id="${c.id}">Delete this priority</button></div>
    </section>
  </div>`;
}

function sheetDrop({ id }) {
  const d = S.drops.find(x => x.id === id); if (!d) return null;
  const t = today(), tm = ymd(addDays(new Date(), 1));
  return `
    <p class="eyebrow">Task</p>
    <textarea class="title-edit" rows="2" data-edit="drops" data-id="${d.id}" data-field="title" data-focus="title">${esc(d.title)}</textarea>
    <textarea class="desc" rows="2" placeholder="Notes" data-edit="drops" data-id="${d.id}" data-field="notes" data-focus="notes">${esc(d.notes)}</textarea>
    <h3>Rank</h3>
    <div class="toggles ranks">${[...Array(Math.min(rankedTasks().filter(x => x.id !== d.id).length + 1, 10))].map((_, i) => `<button class="chip ${d.priority === i + 1 ? 'on' : 'off'}" data-act="task-rank" data-id="${d.id}" data-n="${i + 1}">${i + 1}</button>`).join('')}
      ${d.priority != null ? `<button class="chip off" data-act="task-rank" data-id="${d.id}" data-n="">None</button>` : ''}</div>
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
    <h3>Priority</h3>
    ${picker({ value: d.current_id, none: 'Not part of a priority', edit: { table: 'drops', id: d.id, field: 'current_id' } })}
    <div class="actions">
      <button class="primary" data-act="toggle-drop" data-id="${d.id}">${doneOn(d) ? 'Not done yet' : d.repeats ? 'Done today' : 'Done'}</button>
      <button class="ghost" data-act="promote" data-id="${d.id}">Grow into a priority</button>
      <button class="ghost" data-act="set-down" data-id="${d.id}">Set down</button>
    </div>
    <p class="soft small">Setting a task down isn’t failing. It just isn’t yours to carry right now.</p>
    <div class="danger"><button class="link soft" data-act="delete-drop" data-id="${d.id}">Delete</button></div>`;
}

function sheetQuick(s) {
  return `
    <p class="eyebrow">Add</p>
    <form data-form="quick">
      <div class="toggles seg">
        <label><input type="radio" name="kind" value="drop" ${s.kind !== 'current' ? 'checked' : ''}><span>Task</span></label>
        <label><input type="radio" name="kind" value="current" ${s.kind === 'current' ? 'checked' : ''}><span>Priority</span></label>
      </div>
      ${s.kind === 'current' ? `<div class="flow-offer"><button type="button" class="primary wide" data-act="flow-new" data-current="${s.current || ''}" data-pos="${s.pos || ''}"><span class="abmini"><i>A</i><i>B</i></span>Start with A and B</button>
      <p class="soft small">Or just name it, as if it’s already true:</p></div>` : ''}
      <textarea name="title" rows="2" class="title-edit" placeholder="${s.kind === 'current' ? 'I am…' : 'One small action…'}" ${s.kind === 'current' ? '' : 'autofocus'} data-focus="q"></textarea>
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
      ${s.rank ? `<input type="hidden" name="rank" value="1">` : ''}
      ${s.pos ? `<input type="hidden" name="pos" value="${s.pos}"><p class="soft">In ${esc(circleName(+s.pos))}</p>` : ''}
      <button class="${s.kind === 'current' ? 'ghost' : 'primary'} wide">Add</button>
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

const KINDS = {
  river: { name: 'River', what: 'The picture. What’s happening, what you see, what’s true.',
    svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.5c3-3 6 3 9 0s6 3 9 0M3 15.5c3-3 6 3 9 0s6 3 9 0"/></svg>' },
  lake: { name: 'Lake', what: 'The feeling. What you feel, and what’s underneath it.',
    svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="13" rx="9" ry="5"/><path d="M8.5 13h7"/></svg>' } };
const headOf = (c, k) => snap(c, k).split('\n')[0];
/* A side’s bullets; older rows read their River detail lines, then their Lake lines */
function itemsOf(c, k) {
  if (Array.isArray(c[k + '_items'])) return c[k + '_items'];
  const lake = (c[k + '_lake'] || '').trim();
  return [...snap(c, k).split('\n').slice(1).map(t => ({ text: t.trim(), kind: 'river' })),
          ...(lake ? lake.split('\n') : []).map(t => ({ text: t.trim(), kind: 'lake' }))].filter(x => x.text);
}

function bulletsHtml(c, side) {
  const items = itemsOf(c, side), n = Math.max(5, items.length), tagged = items.some(x => x.kind);
  return `<textarea class="pt-text pt-head ${side}" data-nomic data-id="${c.id}" data-side="${side}" rows="1" aria-label="Headline" placeholder="${side === 'a' ? 'Where I am, in a line' : 'Where I’m going, in a line'}">${esc(headOf(c, side))}</textarea>
    <ol class="bullets">
    ${Array.from({ length: n }, (_, i) => { const it = items[i] || { text: '', kind: null }, K = KINDS[it.kind];
      return `<li class="bul ${it.kind || ''}" data-kind="${it.kind || ''}">
        <button type="button" class="kindbtn" data-act="pick-kind" data-id="${c.id}" data-side="${side}" data-i="${i}" aria-label="${K ? K.name + '. Change' : 'River or Lake?'}">${K ? K.svg : '<span class="dot"></span>'}</button>
        <textarea class="pt-text pt-item ${side}" data-nomic data-id="${c.id}" data-side="${side}" data-i="${i}" rows="1" aria-label="Bullet ${i + 1}" placeholder="${i ? '' : side === 'a' ? 'Something true right now' : 'Something you see, or feel, there'}">${esc(it.text)}</textarea></li>`; }).join('')}
    </ol>
    ${tagged ? '' : '<p class="bul-hint">Tap the dot beside a bullet to mark it River or Lake.</p>'}`;
}

function readSide(card) {
  const one = v => smart(v).replace(/\s*\n+\s*/g, ' ').trim();
  const head = one(card.querySelector('.pt-head').value);
  const items = [...card.querySelectorAll('li.bul')].map(li => ({ text: one(li.querySelector('.pt-item').value), kind: li.dataset.kind || null }));
  card.querySelector('.pt-head').value = head;
  card.querySelectorAll('li.bul').forEach((li, i) => { li.querySelector('.pt-item').value = items[i].text; });
  return { head, items };
}

/* Save a side. The log keeps one entry per day: later changes that day update it. */
function saveSide(c, k, head, items, rerender) {
  items = items.map(x => ({ text: x.text || '', kind: x.kind || null }));
  while (items.length && !items[items.length - 1].text && !items[items.length - 1].kind) items.pop();
  const prev = { head: headOf(c, k), items: itemsOf(c, k).filter(x => x.text) };
  const same = (h, i) => h === prev.head && JSON.stringify(i.filter(x => x.text)) === JSON.stringify(prev.items);
  if (same(head, items) && JSON.stringify(items) === JSON.stringify(c[k + '_items'] || null)) return;
  const now = nowIso(), hist = (c[k + '_history'] || []).slice(), wasAt = c[k + '_updated_at'] || now;
  const logged = hist.some(h => h.items && same(h.head, h.items));
  const seed = (prev.head || prev.items.length) && !logged && ymd(new Date(wasAt)) !== today();
  if (seed) hist.push({ at: wasAt, head: prev.head, items: prev.items });
  const entry = { at: now, head, items: items.filter(x => x.text) };
  let li = -1; hist.forEach((x, n) => { if (x.items) li = n; });
  if (!same(head, items) || !logged) {
    if (li >= 0 && !seed && ymd(new Date(hist[li].at)) === today()) hist[li] = entry; else hist.push(entry);
  }
  const changes = { [k + '_text']: [head, ...items.map(x => x.text).filter(Boolean)].join('\n'),
    [k + '_lake']: items.filter(x => x.kind === 'lake' && x.text).map(x => x.text).join('\n'),
    [k + '_items']: items, [k + '_updated_at']: now, [k + '_history']: hist };
  return patch('currents', c, changes, rerender ? undefined : { skip: true });
}

function sheetKind({ id, side, i }) {
  const c = byId(id); if (!c) return null;
  const it = itemsOf(c, side)[i] || {}, cur = it.kind || '';
  return `<p class="eyebrow">Bullet ${+i + 1}</p><h2 class="sheet-title">River or Lake?</h2>
    ${it.text ? `<p class="kind-quote">${esc(it.text)}</p>` : ''}
    <div class="kinds">${['river', 'lake'].map(k => `<button class="kindopt ${k}${cur === k ? ' on' : ''}" data-act="set-kind" data-id="${id}" data-side="${side}" data-i="${i}" data-kind="${k}">
      <span class="ki">${KINDS[k].svg}</span><span><b>${KINDS[k].name}</b><small>${KINDS[k].what}</small></span></button>`).join('')}</div>
    ${cur ? `<button class="link soft" data-act="set-kind" data-id="${id}" data-side="${side}" data-i="${i}" data-kind="">Remove the tag</button>` : ''}`;
}

function logPart(name, v, lake) {
  if (!v) return '';
  const [h, ...r] = v.split('\n'), d = r.join('\n').trim();
  return `<div class="htext${lake ? ' lake' : ''}"><span class="flow-k">${name}</span><div><b>${esc(h)}</b>${d ? `<p>${esc(d)}</p>` : ''}</div></div>`;
}
function logItem(h) {
  if (h.items) return `${h.head ? `<b class="lhead">${esc(h.head)}</b>` : ''}<ul class="lbul">${h.items.map(x =>
    `<li class="${x.kind || ''}"><span class="ki">${x.kind ? KINDS[x.kind].svg : ''}</span><span>${esc(x.text)}</span></li>`).join('')}</ul>`;
  if (h.part) return logPart(h.part === 'lake' ? 'Lake' : 'River', h.text || '', h.part === 'lake') || `<p class="soft cleared">${h.part === 'lake' ? 'Lake' : 'River'} cleared</p>`;
  return logPart('River', histText(h), false) + logPart('Lake', h.lake || '', true);
}

function sheetHistory({ id, side = 'a' }) {
  const c = byId(id); if (!c) return null;
  const raw = c[side + '_history'] || [], at = c[side + '_updated_at'] || nowIso();
  // what’s there now shows as its own entry until it’s been logged
  const cur = { at, head: headOf(c, side), items: itemsOf(c, side).filter(x => x.text) };
  const unlogged = (cur.head || cur.items.length) && !raw.some(h => h.items && h.head === cur.head && JSON.stringify(h.items) === JSON.stringify(cur.items)) ? [cur] : [];
  const hist = [...raw, ...unlogged].sort((x, y) => Date.parse(y.at) - Date.parse(x.at));
  return `<p class="eyebrow">Point ${side.toUpperCase()} log</p><h2 class="sheet-title">${side === 'a' ? 'Where I am' : 'Where I’m going'}, over time</h2>
    <ol class="a-history">
      ${hist.map(h => `<li><span class="when">${LONG.format(new Date(h.at))} · ${TIME.format(new Date(h.at))}</span>${logItem(h)}</li>`).join('')}</ol>
    ${hist.length ? '' : '<p class="soft">Each time you change a field, what you wrote is saved here with the date.</p>'}`;
}

function sheetMenu() {
  if (store.kind === 'preview') return `<p class="eyebrow">Preview</p>
    <p>You’re seeing Mystic Method the way a brand-new member first sees it. Nothing here touches your own priorities.</p>
    <div class="actions"><button class="primary" data-act="exit-preview">Back to my account</button><button class="ghost" data-act="restart-preview">Start the preview over</button></div>`;
  return `<p class="eyebrow">${store.kind === 'demo' ? 'Demo mode' : 'Account'}</p>
    ${store.kind === 'demo' ? `<p>You’re trying Mystic Method with sample data stored only in this browser.</p>
      <div class="actions"><button class="primary" data-act="leave-demo">Sign in for real</button><button class="ghost" data-act="reset-demo">Reset sample data</button></div>`
    : `<p class="soft">${esc(S.user?.email || '')}</p>
      <div class="actions"><button class="ghost" data-act="preview">Preview the first-time experience</button><button class="ghost" data-act="sign-out">Sign out</button></div>
      <p class="soft small">The preview opens an empty, practice account in this browser. Your own priorities stay exactly as they are.</p>`}`;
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
      <button class="link" data-act="onboard">New here? Start here</button>
      <button class="link soft" data-act="demo">Just looking? Try it with sample data</button>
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
    case 'back': history.state && history.state.detail ? history.back() : goto(S.point && !isLife(byId(S.detail)) ? S.detail : null, true); break;
    case 'toggle-open': { const o = openCircles(), n = +el.dataset.pos; o.has(n) ? o.delete(n) : o.add(n); try { localStorage.setItem(OPEN_KEY, JSON.stringify([...o])); } catch (x) {} render(); break; }
    case 'history': openSheet({ type: 'history', id, side: el.dataset.side || 'a' }); break;
    case 'pick-kind': openSheet({ type: 'kind', id, side: el.dataset.side, i: +el.dataset.i }); break;
    case 'set-kind': {
      const c = byId(id); if (!c) break;
      const k = el.dataset.side, i = +el.dataset.i, items = itemsOf(c, k).map(x => ({ ...x }));
      while (items.length <= i) items.push({ text: '', kind: null });
      items[i].kind = el.dataset.kind || null;
      closeSheet(); saveSide(c, k, headOf(c, k), items, true); break;
    }
    case 'start-life': {
      let made; await run(async () => { made = await store.insert('currents', { title: 'My journey', kind: 'life', shifts: [], a_text: '', b_text: '', a_history: [], b_history: [] }); });
      if (made) { S.life = made; goto(made.id, false, 'b'); }
      break;
    }
    case 'open-point': if (S.point && S.detail === id) { history.replaceState({ detail: id, point: el.dataset.point }, ''); goto(id, true, el.dataset.point); } else goto(id, false, el.dataset.point); break;
    case 'close': if (e.target === el || el.classList.contains('close')) closeSheet(); break;
    case 'menu': openSheet({ type: 'menu' }); break;
    case 'preview': history.pushState(null, '', '?preview'); closeSheet(true); await startPreview(true); openFlow('onboard'); break;
    case 'restart-preview': closeSheet(true); await startPreview(true); openFlow('onboard'); break;
    case 'exit-preview': location.href = location.pathname; break;
    case 'quick-add': openSheet({ type: 'quick', kind: S.view === 'circles' || S.view === 'priorities' ? 'current' : 'drop', rank: S.view === 'priorities' || S.view === 'drops' ? '1' : '', day: S.view === 'drops' ? today() : '' }); break;
    case 'add-current-in': openSheet({ type: 'quick', kind: 'current', pos: el.dataset.pos }); break;
    case 'add-drop-on': openSheet({ type: 'quick', kind: 'drop', day: el.dataset.day }); break;
    case 'open-current': goto(id, false, null); break;
    case 'flow-new': closeSheet(true); openFlow('new', { parent: el.dataset.current || null, pos: el.dataset.pos || null }); break;
    case 'onboard': openFlow('onboard'); break;
    case 'to-path': toPath(); break;
    case 'spark': { S.spark = ((S.spark || 0) + 1) % SPARKS.length; const sp = $('.spark'); if (sp) { sp.classList.remove('flip'); void sp.offsetWidth; sp.textContent = SPARKS[S.spark]; sp.classList.add('flip'); } $('[data-focus="brainstorm"]')?.focus(); break; }
    case 'open-drop': openSheet({ type: 'drop', id }); break;
    case 'task-up': await taskRankAt(drop, drop.priority - 1); break;
    case 'task-down': await taskRankAt(drop, drop.priority + 1); break;
    case 'task-rank': { const n = el.dataset.n; await taskRankAt(drop, n === undefined ? rankedTasks().length + 1 : n === '' ? null : +n); if (n === undefined) toast(`Now #${drop.priority}.`); break; }
    case 'all-tasks': S.allTasks = true; render(); break;
    case 'open-feeling': openSheet({ type: 'feeling', id }); break;
    case 'new-feeling': openSheet({ type: 'feeling', current: el.dataset.current }); break;
    case 'toggle-drop': {
      if (drop.repeats) {
        const k = el.dataset.day || today(), list = drop.done_dates || [], was = list.includes(k);
        S.just = was ? null : drop.id + (el.dataset.day || '');
        await patch('drops', drop, { done_dates: was ? list.filter(x => x !== k) : [...list, k] });
      } else { S.just = drop.done_at ? null : drop.id; await patch('drops', drop, { done_at: drop.done_at ? null : nowIso() }); }
      S.just = null; if (drop.done_at && drop.priority != null) setTimeout(tidyTasks, 700); break;
    }
    case 'repeat-day': {
      const n = +el.dataset.dow, cur = daysOf(drop), next = cur.includes(n) ? cur.filter(x => x !== n) : [...cur, n];
      if (!next.length) { toast('Keep at least one day.'); break; }
      await patch('drops', drop, { repeats: 'weekly', repeat_days: next.sort((a, b) => a - b) });
      break;
    }
    case 'drop-day': await patch('drops', drop, el.dataset.day ? { scheduled_on: el.dataset.day } : { scheduled_on: null, repeats: '', time_of_day: '', repeat_days: [] }); break;
    case 'drop-energy': await patch('drops', drop, { energy: drop.energy === el.dataset.energy ? null : el.dataset.energy }); break;
    case 'set-down': closeSheet(); await patch('drops', drop, { set_down_at: nowIso() }); toast('Set down. It’s still there if you want it back.'); tidyTasks(); break;
    case 'pick-up': await patch('drops', drop, { set_down_at: null }); break;
    case 'promote': {
      const made = await add('currents', { title: drop.title, description: drop.notes || '', parent_id: drop.current_id || null, circles: drop.current_id ? [...(byId(drop.current_id)?.circles || [])] : [] });
      if (made) { closeSheet(); await del('drops', drop); goto(made.id); }
      break;
    }
    case 'delete-drop': if (confirm('Delete this task?')) { await del('drops', drop); closeSheet(); tidyTasks(); } break;
    case 'delete-current':
      if (confirm('Delete this priority? Its tasks stay, unattached.')) {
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
document.addEventListener('keydown', e => {
  const t = e.target;
  if (e.key !== 'Enter' || e.shiftKey || e.isComposing || !t.matches || !t.matches('textarea.pt-head, textarea.pt-item')) return;
  e.preventDefault();
  const all = [...t.closest('.snapcard').querySelectorAll('textarea.pt-head, textarea.pt-item')], nx = all[all.indexOf(t) + 1];
  if (!nx) return t.blur();
  nx.focus(); nx.setSelectionRange(nx.value.length, nx.value.length);
});

document.addEventListener('change', async e => {
  const el = e.target;
  if (el.dataset.actChange === 'set-rank') { const c = byId(el.dataset.id); return rankAt(c, el.value ? +el.value : null); }
  if (el.matches('textarea.pt-text')) {
    const c = byId(el.dataset.id), card = el.closest('.snapcard'); if (!c || !card) return;
    const { head, items } = readSide(card);
    return saveSide(c, el.dataset.side, head, items);
  }
  if (el.dataset.shift != null) {
    const c = byId(el.dataset.id); if (!c) return;
    const i = +el.dataset.shift, k = el.dataset.side, sh = shiftsOf(c).map(x => ({ a: x.a || '', b: x.b || '' }));
    while (sh.length <= i) sh.push({ a: '', b: '' });
    const v = smart(el.value).trim(); if (sh[i][k] === v) return;
    sh[i][k] = v; el.value = v;
    while (sh.length && !sh[sh.length - 1].a && !sh[sh.length - 1].b) sh.pop();
    el.closest('li')?.classList.toggle('filled', !!v);
    const changes = { shifts: sh };
    if (k === 'a') {   // keep the A as it was before this sitting; edits within a few hours count as one
      const before = sideOf(c, 'a'), hist = c.a_history || [], last = hist[hist.length - 1];
      if (before.length && (!last || Date.now() - Date.parse(last.at) > SITTING)) changes.a_history = [...hist, { at: nowIso(), a: before }];
    }
    return patch('currents', c, changes, { skip: true });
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

document.addEventListener('keydown', e => {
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
    if (made.length > 1) toast(`${made.length} tasks added to the path.`);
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
      const made = await add('currents', { title, parent_id: current, circles, status: 'active', ...(v('rank') ? { priority: ranked().length + 1 } : {}) });
      if (made) goto(made.id);
    } else {
      const day = v('day') || null, base = { title, current_id: current, position: current ? openDrops(current).length : 0, ...(v('rank') ? { priority: rankedTasks().length + 1 } : {}) };
      if (!day) { await add('drops', { ...base, scheduled_on: null }); toast('Task added.'); }
      else {
        const rp = v('repeats'), time_of_day = v('time');
        const picked = [...f.querySelectorAll('input[name="days"]:checked')].map(x => +x.value);
        const mon = mondayOf(parseYmd(day)), dateOf = n => ymd(addDays(mon, (n + 6) % 7));
        if (rp === 'weekly') {
          const days = picked.length ? picked : [parseYmd(day).getDay()];
          const start = days.map(dateOf).sort()[0];
          await add('drops', { ...base, scheduled_on: start, time_of_day, repeats: 'weekly', repeat_days: days });
          toast('Repeating task added.');
        } else if (!rp && picked.length > 1) {
          const dates = picked.map(dateOf).sort();
          for (const dt of dates) await add('drops', { ...base, scheduled_on: dt, time_of_day, repeats: '' });
          toast(`Added to ${dates.length} days.`); tidyTasks();
        } else {
          await add('drops', { ...base, scheduled_on: !rp && picked.length === 1 ? dateOf(picked[0]) : day, time_of_day, repeats: rp });
          toast('Task added.');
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
  if (t.matches('textarea.title-edit, textarea.desc, textarea.vision, textarea.brain, textarea.shift-in, textarea.pt-text')) requestAnimationFrame(() => fit(t.parentNode));
  if ((t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && (t.type === 'text' || !t.getAttribute('type')))) && /['"]/.test(t.value)) {
    const a = t.selectionStart, b = t.selectionEnd; t.value = smart(t.value); t.setSelectionRange(a, b);
  }
  if (e.target.name === 'kind' && S.sheet?.type === 'quick') {
    S.sheet.kind = e.target.value; renderSheet();
  }
});

/* ---------- the guided flow: onboarding, and a lighter version for each new Current ---------- */
const AREAS = ['Work', 'Money', 'Love', 'Family', 'Health', 'Creativity', 'Home', 'Spirit'];
const PENDING = 'mm-onboard';
const flowEl = $('#flow');
let F = null;                          // { mode, steps, i, data, busy }

const ONBOARD = ['hello', 'how', 'area', 'a', 'ra', 'b', 'rb', 'method', 'account'];
const FINISH = ['headline'];
const NEWONE = ['a', 'b', 'headline'];

function pendingGet() { try { return JSON.parse(localStorage.getItem(PENDING) || 'null'); } catch (e) { return null; } }
function pendingSet(v) { try { v ? localStorage.setItem(PENDING, JSON.stringify(v)) : localStorage.removeItem(PENDING); } catch (e) {} }

function openFlow(mode, data = {}, at = 0) {
  const steps = mode === 'onboard' ? ONBOARD : mode === 'finish' ? FINISH : NEWONE;
  F = { mode, steps, i: at, data: { area: '', a: '', b: '', ...data }, dir: 1 };
  flowEl.hidden = false; document.body.classList.add('locked');
  drawFlow(true);
}
function closeFlow() {
  if (!F) return;
  flowEl.classList.add('leaving');
  setTimeout(() => { flowEl.hidden = true; flowEl.classList.remove('leaving'); flowEl.innerHTML = ''; document.body.classList.remove('locked'); }, reduce.matches ? 0 : 420);
  F = null;
}
function flowGo(n) {
  if (!F) return;
  const next = F.i + n;
  if (next < 0) { if (F.mode === 'new') closeFlow(); return; }
  if (next >= F.steps.length) return;
  F.dir = n; F.i = next; drawFlow();
}

/* AI reflections, with a gentle written fallback when the service is unavailable */
async function reflect(kind, d) {
  try {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 9000);
    const r = await fetch(`${SB_URL}/functions/v1/reflect`, { method: 'POST', signal: ctl.signal,
      headers: { 'Content-Type': 'application/json', apikey: SB_KEY }, body: JSON.stringify({ kind, area: d.area, a: d.a, b: d.b }) });
    clearTimeout(t);
    if (!r.ok) throw new Error(r.status);
    const j = await r.json();
    if (kind === 'headline') return (j.options || []).map(smart).filter(Boolean);
    return smart(j.text || '');
  } catch (e) {
    if (kind === 'headline') return headlineFallback(d.b);
    return kind === 'a'
      ? 'Thank you for being honest. That’s where real change begins.'
      : 'That’s worth wanting. Your path starts here.';
  }
}
function headlineFallback(b) {
  const s = (b || '').trim().replace(/[.!]+$/, '');
  const out = [];
  if (/^(i am|i’m|i have|my)\b/i.test(s) && s.split(/\s+/).length <= 12) out.push(s[0].toUpperCase() + s.slice(1));
  return out;
}

const dotsHtml = () => F.mode === 'finish' ? '' : `<div class="fdots" aria-hidden="true">${F.steps.map((_, k) => `<i class="${k < F.i ? 'past' : k === F.i ? 'on' : ''}"></i>`).join('')}</div>`;
const areaWord = () => F.data.area && F.data.area !== 'Something else' ? F.data.area.toLowerCase() : 'this part of your life';

const SCREENS = {
  hello: () => `
    <div class="fart"><span class="orb"></span><span class="ring r1"></span><span class="ring r2"></span></div>
    <h1 class="fbig rv">Reach your goals <em>without the hustle.</em></h1>
    <div class="fact rv"><button class="fbtn" data-flow="next">Begin <span aria-hidden="true">→</span></button></div>
    ${!store ? '<button class="flink fcorner" data-flow="signin">Sign in</button>' : ''}`,
  how: () => `
    <h1 class="fbig rv">Let your <em>inner guidance</em> lead.</h1>
    <div class="trio rv">${['Intuition', 'Spirit', 'Heart'].map((t, n) => `<div class="tri g${n}" style="--d:${500 + n * 450}ms"><span class="gorb"></span><b>${t}</b></div>`).join('')}</div>
    <div class="fact rv" style="--d:1900ms"><button class="fbtn" data-flow="next">Continue <span aria-hidden="true">→</span></button></div>`,
  area: () => `
    <h1 class="fbig rv">Pick one area where you <em>want more.</em></h1>
    <div class="areas rv">${[...AREAS, 'Something else'].map((x, n) => `<button class="area ${F.data.area === x ? 'on' : ''}" data-flow="area" data-v="${x}" style="--d:${n * 45}ms">${x}</button>`).join('')}</div>`,
  a: () => `
    <div class="fbadge a rv">A</div>
    <h1 class="fbig rv">Where are you <em>now?</em></h1>
    <form class="fform rv" data-flow-form="a"><textarea name="v" rows="2" maxlength="400" placeholder="Right now, I…">${esc(F.data.a)}</textarea>
    <div class="fact"><button class="fbtn" ${F.data.a ? '' : 'disabled'}>Continue <span aria-hidden="true">→</span></button></div></form>`,
  ra: () => reflectScreen('a'),
  b: () => `
    <div class="fbadge b rv">B</div>
    <h1 class="fbig rv">Where do you <em>want to be?</em></h1>
    <p class="fsub rv">Anything is possible.</p>
    <form class="fform rv" data-flow-form="b"><textarea name="v" rows="2" maxlength="400" placeholder="Ideally, I…">${esc(F.data.b)}</textarea>
    <div class="fact"><button class="fbtn" ${F.data.b ? '' : 'disabled'}>Continue <span aria-hidden="true">→</span></button></div></form>`,
  rb: () => reflectScreen('b'),
  method: () => `
    <div class="pathart rv" aria-hidden="true"><i class="a">A</i><svg viewBox="0 0 120 40"><path d="M4 20 C 34 -6, 86 46, 116 20"/></svg><i class="b">B</i></div>
    <h1 class="fbig rv">We’ll find the <em>easy path</em> there.</h1>
    <p class="fsub rv">No hustle. No burnout.</p>
    <div class="fact rv"><button class="fbtn" data-flow="next">Let’s go <span aria-hidden="true">→</span></button>
      <button class="maker" data-flow="maker"><img src="../img/mystic.jpg" alt="" width="40" height="40">Who made this?</button></div>`,
  account: () => F.data.sent ? `
    <div class="fart mail"><span class="env">✉︎</span></div>
    <h1 class="fbig rv">Check your <em>email.</em></h1>
    <p class="fsub rv">Tap the link we sent you.</p>
    <div class="fact rv"><button class="flink" data-flow="resend">Use a different email</button></div>` : `
    <h1 class="fbig rv">Save your <em>path.</em></h1>
    <form class="fform rv" data-flow-form="account"><input type="email" name="email" required autocomplete="email" placeholder="Your email" value="${esc(F.data.email || '')}">
    <div class="fact"><button class="fbtn">Create free account <span aria-hidden="true">→</span></button></div>
    <p class="fnote" hidden></p></form>`,
  headline: () => `
    <h1 class="fbig rv">Say it like it’s <em>already true.</em></h1>
    <div class="ideas rv" aria-live="polite">${F.data.ideas ? F.data.ideas.map(x => `<button class="idea" data-flow="idea">${esc(x)}</button>`).join('') : '<span class="listening"><i></i><i></i><i></i></span>'}</div>
    <form class="fform rv" data-flow-form="headline"><textarea name="v" rows="2" maxlength="140" placeholder="I am…">${esc(F.data.headline || '')}</textarea>
    <div class="fact"><button class="fbtn" ${F.data.headline ? '' : 'disabled'}>Done <span aria-hidden="true">→</span></button></div></form>`,
};

function reflectScreen(k) {
  const msg = F.data['r' + k];
  return `
    ${k === 'a' ? `<div class="echo a rv"><i>A</i><p>${esc(F.data.a)}</p></div>` : `
    <div class="journey-art rv"><div class="echo a sm"><i>A</i><p>${esc(F.data.a)}</p></div><svg class="trail" viewBox="0 0 40 90" aria-hidden="true"><path d="M20 2 C 4 30, 36 58, 20 88"/></svg><div class="echo b"><i>B</i><p>${esc(F.data.b)}</p></div></div>`}
    <div class="said ${msg ? 'in' : ''}" aria-live="polite">${msg ? `<p>${esc(msg)}</p>` : '<span class="listening"><i></i><i></i><i></i></span>'}</div>
    <div class="fact rv" style="--d:${msg ? 300 : 0}ms"><button class="fbtn" data-flow="next" ${msg ? '' : 'disabled'}>Continue <span aria-hidden="true">→</span></button></div>`;
}

function makerPanel() {
  return `<div class="maker-panel" role="dialog" aria-label="Who made this">
    <button class="fclose" data-flow="maker-close" aria-label="Close">×</button>
    <div class="maker-photo"><img src="../img/mystic.jpg" alt="Mystic, smiling, in a black cap" width="443" height="614"></div>
    <p class="feyebrow">Who made this</p>
    <h2>Hi, I’m <em>Mystic.</em></h2>
    <p>For 25 years I designed products and marketing for everyone from local shops to some of the biggest companies in the world. I helped grow an early-stage startup into a $1 billion acquisition.</p>
    <p>I also burned myself out, badly. Finding my way back taught me a new way to reach goals, one that pairs business best practices with the teachings of the ancient mystics.</p>
    <p><strong>Mystic Method is that way, made simple.</strong></p>
    <button class="fbtn" data-flow="maker-close">Back to my path</button>
  </div>`;
}

function drawFlow(first) {
  if (!F) return;
  const step = F.steps[F.i];
  const canBack = F.i > 0 || F.mode === 'new';
  flowEl.innerHTML = `
    <div class="fwrap">
      <div class="ftop">${canBack ? `<button class="fback" data-flow="back" aria-label="Back">←</button>` : '<span></span>'}${dotsHtml()}${F.mode !== 'onboard' || store ? '<button class="fclose" data-flow="close" aria-label="Close">×</button>' : '<span></span>'}</div>
      <section class="fscreen s-${step} ${first ? 'first' : F.dir < 0 ? 'from-l' : 'from-r'}">${SCREENS[step]()}</section>
    </div>`;
  flowEl.querySelectorAll('.rv').forEach((el, n) => { if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', `${80 + n * 110}ms`); });
  const ta = flowEl.querySelector('textarea, input[type=email]');
  if (ta) { setTimeout(() => { ta.focus({ preventScroll: true }); if (ta.tagName === 'TEXTAREA') ta.setSelectionRange(ta.value.length, ta.value.length); }, first ? 500 : 380); growTa(ta); }
  if (step === 'ra' || step === 'rb') { const k = step[1]; if (!F.data['r' + k] && !F['asking' + k]) { F['asking' + k] = 1; reflect(k, F.data).then(t => { if (!F) return; F.data['r' + k] = t; F['asking' + k] = 0; if (F.steps[F.i] === step) settleReflection(); }); } }
  if (step === 'headline' && !F.data.ideas && !F.askingH) { F.askingH = 1; reflect('headline', F.data).then(list => { if (!F) return; F.data.ideas = list; F.askingH = 0; const box = flowEl.querySelector('.ideas'); if (box) { box.innerHTML = list.length ? list.map(x => `<button class="idea">${esc(x)}</button>`).join('') : ''; box.querySelectorAll('.idea').forEach((b, n) => { b.dataset.flow = 'idea'; b.style.setProperty('--d', `${n * 120}ms`); }); box.classList.add('ready'); } }); }
}
function settleReflection() {
  const step = F.steps[F.i], k = step[1], box = flowEl.querySelector('.said'), btn = flowEl.querySelector('[data-flow="next"]');
  if (!box) return;
  box.classList.add('in'); box.innerHTML = `<p>${esc(F.data['r' + k])}</p>`;
  if (btn) btn.disabled = false;
}
function growTa(t) { if (t.tagName !== 'TEXTAREA') return; t.style.height = 'auto'; t.style.height = t.scrollHeight + t.offsetHeight - t.clientHeight + 'px'; }

flowEl.addEventListener('input', e => {
  const t = e.target; if (!F) return;
  if (/['"]/.test(t.value)) { const a = t.selectionStart; t.value = smart(t.value); t.setSelectionRange(a, a); }
  growTa(t);
  const f = t.closest('form'); if (!f) return;
  const k = f.dataset.flowForm, v = t.value.trim();
  if (k === 'a' || k === 'b') { if (F.data[k] !== smart(v)) { F.data[k] = smart(v); delete F.data['r' + k]; if (k === 'b') delete F.data.ideas; } }
  if (k === 'headline') F.data.headline = smart(v);
  const btn = f.querySelector('.fbtn'); if (btn && k !== 'account') btn.disabled = !v;
});
flowEl.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey && e.target.tagName === 'TEXTAREA') { e.preventDefault(); e.target.closest('form').requestSubmit(); }
  if (e.key === 'Escape' && F && F.mode === 'new') closeFlow();
});
flowEl.addEventListener('click', async e => {
  const el = e.target.closest('[data-flow]'); if (!el || !F) return;
  const a = el.dataset.flow;
  if (a === 'next') flowGo(1);
  else if (a === 'back') flowGo(-1);
  else if (a === 'close') closeFlow();
  else if (a === 'signin') { closeFlow(); renderAuth(); }
  else if (a === 'light') { el.classList.toggle('lit'); el.setAttribute('aria-pressed', el.classList.contains('lit')); if (flowEl.querySelectorAll('.guide.lit').length === 3) flowEl.querySelector('.fhint')?.classList.add('done'); }
  else if (a === 'area') { F.data.area = el.dataset.v; flowEl.querySelectorAll('.area').forEach(x => x.classList.toggle('on', x === el)); setTimeout(() => flowGo(1), reduce.matches ? 0 : 380); }
  else if (a === 'idea') { const ta = flowEl.querySelector('textarea'); ta.value = el.textContent; F.data.headline = el.textContent; growTa(ta); flowEl.querySelector('.fbtn').disabled = false; flowEl.querySelectorAll('.idea').forEach(x => x.classList.toggle('on', x === el)); ta.focus(); }
  else if (a === 'maker') { const p = document.createElement('div'); p.className = 'maker-wrap'; p.innerHTML = makerPanel(); flowEl.append(p); setTimeout(() => p.querySelector('.fbtn').focus({ preventScroll: true }), 60); }
  else if (a === 'maker-close') { const p = flowEl.querySelector('.maker-wrap'); if (p) { p.classList.add('out'); setTimeout(() => p.remove(), reduce.matches ? 0 : 320); } }
  else if (a === 'resend') { F.data.sent = false; drawFlow(); }
});
flowEl.addEventListener('submit', async e => {
  e.preventDefault(); if (!F) return;
  const f = e.target, k = f.dataset.flowForm, v = smart((f.elements.v || f.elements.email).value.trim());
  if (!v) return;
  if (k === 'a' || k === 'b') { F.data[k] = v; flowGo(1); return; }
  if (k === 'account') {
    const email = v, btn = f.querySelector('.fbtn'), note = f.querySelector('.fnote');
    const save = { area: F.data.area, a: F.data.a, b: F.data.b, at: Date.now() };
    if (!store || store.kind === 'cloud') {
      btn.disabled = true;
      pendingSet(save);
      if (!client) client = supabase.createClient(SB_URL, SB_KEY, { auth: { flowType: 'implicit', persistSession: true, detectSessionInUrl: true } });
      const { error } = await client.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname, data: { onboard: save } } });
      btn.disabled = false;
      if (error) { note.hidden = false; note.textContent = error.message; return; }
      F.data.email = email; F.data.sent = true; drawFlow();
    } else {                                    // demo or preview: no account to make, go straight on
      F.data.email = email; F.mode = 'finish'; F.steps = FINISH; F.i = 0; F.dir = 1; drawFlow();
    }
    return;
  }
  if (k === 'headline') {
    F.data.headline = v;
    const d = F.data, made = await createFromFlow(d);
    if (made) celebrate(made);
  }
});

async function createFromFlow(d) {
  const base = F && F.mode === 'new' ? F.data.parent : null;
  const parent = base && byId(base);
  const rank = ranked().length + 1;
  const row = { title: d.headline, status: 'active', shifts: [{ a: d.a, b: d.b }], a_short: d.a, b_short: d.b, a_text: d.a, b_text: d.b, a_updated_at: nowIso(), b_updated_at: nowIso(), priority: rank,
    parent_id: parent ? parent.id : null, circles: d.pos ? [+d.pos] : parent ? [...(parent.circles || [])] : [] };
  return add('currents', row);
}
function celebrate(made) {
  const first = F.mode !== 'new';
  pendingSet(null);
  if (first && client && store?.kind === 'cloud') client.auth.updateUser({ data: { onboard: null } }).catch(() => {});
  flowEl.querySelector('.fscreen').innerHTML = `
    <div class="fart done"><span class="orb"></span><span class="ring r1"></span><span class="ring r2"></span></div>
    <h1 class="fbig rv">${first ? 'Your first priority is <em>set.</em>' : 'It’s <em>set.</em>'}</h1>
    <p class="fsub rv">${esc(made.title)}</p>`;
  flowEl.querySelectorAll('.rv').forEach((el, n) => el.style.setProperty('--d', `${120 + n * 140}ms`));
  setTimeout(() => {
    closeFlow();
    S.detail = null; S.point = null; S.view = 'priorities'; S.glow = made.id; render({ enter: true }); scrollTo(0, 0);
    const card = document.querySelector('.pcard.glow'); if (card && card.getBoundingClientRect().top > innerHeight * .5) card.scrollIntoView({ block: 'center', behavior: reduce.matches ? 'auto' : 'smooth' });
    setTimeout(() => { S.glow = null; }, 2400);
    toast(first ? 'Your first goal is set.' : 'Added.');
  }, reduce.matches ? 600 : 1900);
}

/* ---------- speak instead of type: a mic on every writing field ---------- */
const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
const MIC_FIELDS = '#flow textarea, textarea.shift-in, textarea.pt-text, textarea.brain, textarea.desc, textarea.vision, #sheet textarea';
const MIC_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>';
let live = null;                       // { rec, ta, btn, before, said, stopped }

function addMics(root) {
  if (!Rec || !root.querySelectorAll) return;
  const list = root.matches && root.matches(MIC_FIELDS) ? [root] : [...root.querySelectorAll(MIC_FIELDS)];
  list.forEach(ta => {
    if (ta.closest('.micwrap') || ta.dataset.nomic != null) return;
    const wrap = document.createElement('span'); wrap.className = 'micwrap';
    const had = document.activeElement === ta, sel = had ? [ta.selectionStart, ta.selectionEnd] : null;
    ta.before(wrap); wrap.append(ta);
    if (had) { ta.focus({ preventScroll: true }); ta.setSelectionRange(sel[0], sel[1]); }
    const b = document.createElement('button'); b.type = 'button'; b.className = 'mic'; b.setAttribute('aria-label', 'Speak instead of typing'); b.innerHTML = MIC_SVG;
    wrap.append(b);
    if (ta.offsetParent) { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + ta.offsetHeight - ta.clientHeight + 'px'; }   // the mic narrows the field
  });
}
if (Rec) new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 && addMics(n)))).observe(document.body, { childList: true, subtree: true });

document.addEventListener('pointerdown', e => { if (e.target.closest('.mic')) e.preventDefault(); }, true);  // keep the field focused
document.addEventListener('click', e => {
  const b = e.target.closest('.mic'); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  const ta = b.parentNode.querySelector('textarea');
  if (live && live.ta === ta) return live.rec.stop();
  if (live) live.rec.stop();
  listen(ta, b);
}, true);

function setField(ta, v) {
  ta.value = v;
  ta.dispatchEvent(new Event('input', { bubbles: true }));
}
function listen(ta, btn) {
  const rec = new Rec();
  rec.lang = navigator.language || 'en-US'; rec.interimResults = true; rec.continuous = true;
  const before = ta.value.trim();
  live = { rec, ta, btn, before, said: '' };
  const wrap = btn.parentNode;
  wrap.classList.add('on'); btn.setAttribute('aria-label', 'Stop');
  rec.onresult = ev => {
    let text = '';
    for (let i = 0; i < ev.results.length; i++) text += ev.results[i][0].transcript;
    live.said = text.trim();
    setField(ta, (before ? before + ' ' : '') + live.said);
    ta.scrollTop = ta.scrollHeight;
  };
  rec.onerror = ev => { if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') toast('Allow the microphone to speak your answers.'); };
  rec.onend = async () => {
    const done = live; live = null;
    wrap.classList.remove('on'); btn.setAttribute('aria-label', 'Speak instead of typing');
    if (!done || !done.said) return;
    wrap.classList.add('tidy');
    const clean = await tidy(done.said);
    wrap.classList.remove('tidy');
    if (ta.value.trim() !== (done.before ? done.before + ' ' : '') + done.said) return;   // they edited meanwhile
    setField(ta, (done.before ? done.before + ' ' : '') + clean);
    wrap.classList.add('tidied'); setTimeout(() => wrap.classList.remove('tidied'), 900);
    ta.dispatchEvent(new Event('change', { bubbles: true }));
  };
  try { rec.start(); } catch (e) { live = null; wrap.classList.remove('on'); }
  ta.focus({ preventScroll: true });
}
/* after speaking: fix grammar and drop the ums, with a plain fallback */
async function tidy(text) {
  try {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 7000);
    const r = await fetch(`${SB_URL}/functions/v1/reflect`, { method: 'POST', signal: ctl.signal,
      headers: { 'Content-Type': 'application/json', apikey: SB_KEY }, body: JSON.stringify({ kind: 'clean', text }) });
    clearTimeout(t);
    if (!r.ok) throw new Error(r.status);
    const j = await r.json();
    if (!j.text) throw new Error('empty');
    return smart(j.text.trim());
  } catch (e) {
    let s = text.replace(/\b(um+|uh+|erm|er|ah|like,)\s*/gi, '').replace(/\s{2,}/g, ' ').trim();
    s = s.charAt(0).toUpperCase() + s.slice(1);
    s = s.replace(/\bi\b/g, 'I').replace(/\bi’m\b|\bi'm\b/gi, 'I’m');
    if (s && !/[.!?…]$/.test(s) && s.split(' ').length > 3) s += '.';
    return smart(s);
  }
}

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
  if (!session) {
    store = null; renderAuth();
    let known = false; try { known = !!localStorage.getItem('mm-known'); } catch (e) {}
    if ((!known || qs.has('onboard')) && !F) openFlow('onboard');
    return;
  }
  try { localStorage.setItem('mm-known', '1'); } catch (e) {}
  if (store && S.user?.id === session.user.id) return;
  S.user = session.user; store = supaStore(client);
  if (location.hash.includes('access_token')) history.replaceState(null, '', location.pathname);
  app.innerHTML = '<p class="loading">Gathering your priorities…</p>';
  try { await reload(); } catch (e) { console.error(e); toast('Couldn’t load your data. ' + (e.message || '')); return; }
  resumeOnboarding(session.user);
}
/* after the email link: finish the A and B they started before signing up */
function resumeOnboarding(user) {
  const meta = user && user.user_metadata && user.user_metadata.onboard;
  const p = pendingGet() || meta;
  if (!p || !p.a || !p.b || F) return;
  if (p.at && Date.now() - p.at > 14 * 864e5) { pendingSet(null); return; }
  if (S.currents.some(c => shiftsOf(c).some(x => x.a === p.a && x.b === p.b))) { pendingSet(null); return; }
  if (F) closeFlow();
  openFlow('finish', { area: p.area || '', a: p.a, b: p.b });
}

const qs = new URLSearchParams(location.search);
if (qs.has('preview')) startPreview(false).then(() => (qs.has('onboard') || !S.currents.length) && openFlow('onboard'));
else if (qs.has('demo')) startDemo().then(() => qs.has('onboard') && openFlow('onboard'));
else { app.innerHTML = '<p class="loading">…</p>'; startCloud(); }
/* Swipe between A and B on the journey page */
(() => {
  let x0 = null, y0 = 0;
  document.addEventListener('touchstart', e => {
    const t = e.target.closest && e.target.closest('.fullcard.side');
    x0 = t && e.touches.length === 1 ? e.touches[0].clientX : null; y0 = x0 == null ? 0 : e.touches[0].clientY;
  }, { passive: true });
  document.addEventListener('touchend', e => {
    if (x0 == null || !S.point) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const want = dx < 0 ? 'b' : 'a', side = S.point === 'b' ? 'b' : 'a';
    if (want !== side) { history.replaceState({ detail: S.detail, point: want }, ''); goto(S.detail, true, want); }
  }, { passive: true });
})();
})();

