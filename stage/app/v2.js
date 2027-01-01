/* Mystic Method v2: the Lake and the River.
   One page, no build step. Same Supabase data as the first app, plus
   circles.feelings, currents.target_date, drops.step, resources and ripples. */
(() => {
'use strict';
const VERSION = 'v1.158 (staging)';
const SB_URL = 'https://gnxytgyakfpplgbwnbij.supabase.co';
const SB_KEY = 'sb_publishable_ZCNNbOQYQL9xx_wuzZUciA_BW7q6IH3';
const TABLES = ['circles', 'currents', 'drops', 'links', 'resources', 'ripples', 'keep_close'];
const NAMES = ['Self', 'Ohana', 'Collective', 'Afterglow', 'Kumara'];
const COL = { 1: '#ff8fc4', 2: '#ffd27a', 3: '#7fe0c8', 4: '#b79bff', 5: '#8fc8ff' };
const STEPS = ['Clarify', 'Visualize', 'Feel', 'Follow', 'Enjoy'];
const GROWTH = { seed: 'Seed', sapling: 'Sapling', branch: 'Branch', tree: 'Tree', stump: 'Timber' };
/* v1.153: New user view (stage/app/nux.js). NUX: this page is the sandbox inside it; NUX_CAN: the real stage page can open it */
const NUX = !!(window.MMNux && window.MMNux.on), NUX_CAN = !NUX && !!window.MMNux && /staging/.test(VERSION);
const FEELS = ['Peaceful', 'Connected', 'Joyful', 'Loved', 'Free', 'Trusting', 'Alive', 'Abundant', 'Grateful', 'Proud', 'Playful', 'Safe'];

/* ---------- helpers ---------- */
/* what people do, for reporting: taps, steps and preset choices. Never what they type, never who they are:
   no email, no user id, no text from any field. A random id on the device ties a visit together. */
/* “this is me”: Mystic’s own phones and browsers carry mm-me=1, so his test visits are marked me:true and reports leave them out.
   ?me on any page sets it, ?me=0 clears it, and signing in here or in the Meadow as an admin sets it on that browser */
const isMe = (() => { try { const m = new URLSearchParams(location.search).get('me'); if (m === '0') localStorage.removeItem('mm-me'); else if (m !== null) localStorage.setItem('mm-me', '1'); } catch (e) {}
  return () => { try { return localStorage.getItem('mm-me') === '1'; } catch (e) { return false; } }; })();
const markMe = () => { try { localStorage.setItem('mm-me', '1'); } catch (e) {} };
const track = (() => {
  const rid = () => (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36));
  let device = ''; try { device = localStorage.getItem('mm_dev') || ''; if (!device) { device = rid(); localStorage.setItem('mm_dev', device); } } catch (e) { device = rid(); }
  const visit = rid(), q = []; let timer = 0;
  const flush = () => { timer = 0; if (!q.length) return; const me = isMe(), rows = q.splice(0).map(r => me ? { ...r, props: { ...r.props, me: true } } : r);
    fetch(SB_URL + '/rest/v1/app_events', { method: 'POST', keepalive: true, headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(rows) }).catch(() => {}); };
  addEventListener('pagehide', flush);
  return (event, props = {}) => { if ((location.hostname === 'localhost' && !/[?&]track/.test(location.search)) || /[?&]demo/.test(location.search)) return;
    q.push({ device, visit, signed_in: !!(window.__mmSigned), event: String(event).slice(0, 60), props, version: VERSION });
    if (!timer) timer = setTimeout(flush, 1500); };
})();
window.mmTrack = track;
/* every tap on a button: its name and only preset values (chips, positions, steps), never field text */
document.addEventListener('click', e => { const el = e.target.closest('[data-tour],[data-act]'); if (!el) return;
  const inTour = !!el.closest('#tour'), d = el.dataset, props = { name: d.tour || d.act };
  for (const k of ['pos', 'circle', 'i', 'mode', 'group', 'k']) if (d[k] != null && String(d[k]).length <= 40) props[k] = d[k];
  if (inTour && (d.v || d.s) && el.classList.contains('qchip')) props.choice = String(d.v || d.s).slice(0, 60);
  if (inTour && typeof tourAt === 'number') props.frame = tourAt;
  if (el.classList.contains('on')) props.on = true;
  track(d.tour ? 'tour_tap' : 'tap', props); }, true);
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const smart = s => String(s ?? '')
  .replace(/(^|[\s(\[{\u2014\u2013/-])'/g, '$1\u2018').replace(/'/g, '\u2019')
  .replace(/(^|[\s(\[{\u2018\u2014\u2013/-])"/g, '$1\u201C').replace(/"/g, '\u201D');
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => ymd(new Date());
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const nowIso = () => new Date().toISOString();
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'x' + Math.random().toString(36).slice(2) + Date.now());
const fmtDate = s => { if (!s) return ''; const d = parseYmd(s), y = d.getFullYear() !== new Date().getFullYear();
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', ...(y ? { year: 'numeric' } : {}) }).format(d); };
const one = v => smart(v).replace(/\s*\n+\s*/g, ' ').trim();
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- reading A and B (same shapes as the first app) ---------- */
function shiftsOf(c) {
  const sh = Array.isArray(c.shifts) ? c.shifts : [];
  if (sh.length) return sh;
  return c.a_short || c.b_short ? [{ a: c.a_short || '', b: c.b_short || '' }] : [];
}
const snap = (c, k) => (c[k + '_text'] != null ? String(c[k + '_text']) : shiftsOf(c).map(x => (x[k] || '').trim()).filter(Boolean).join('\n')).trim();
const head = (c, k) => snap(c, k).split('\n')[0] || '';
function itemsOf(c, k) {
  if (Array.isArray(c[k + '_items'])) return c[k + '_items'];
  const lake = (c[k + '_lake'] || '').trim();
  return [...snap(c, k).split('\n').slice(1).map(t => ({ text: t.trim(), kind: 'river' })),
          ...(lake ? lake.split('\n') : []).map(t => ({ text: t.trim(), kind: 'lake' }))].filter(x => x.text);
}

/* ---------- drops ---------- */
function daysOf(d) {
  if (d.repeats === 'weekdays') return [1, 2, 3, 4, 5];
  const list = (d.repeat_days || []).map(Number);
  return list.length ? list : d.scheduled_on ? [parseYmd(d.scheduled_on).getDay()] : [];
}
function occursOn(d, k) {
  if (!d.repeats) return d.scheduled_on === k;
  if (!d.scheduled_on || k < d.scheduled_on) return false;
  const a = parseYmd(d.scheduled_on), b = parseYmd(k);
  return d.repeats === 'daily' || ((d.repeats === 'weekly' || d.repeats === 'weekdays') && daysOf(d).includes(b.getDay()))
    || (d.repeats === 'monthly' && a.getDate() === b.getDate());
}
const doneOn = (d, k) => d.repeats ? (d.done_dates || []).includes(k || today()) : !!d.done_at;
const isOpen = d => !d.set_down_at && (d.repeats || !d.done_at);

/* ---------- stores ---------- */
function supaStore(client) {
  const ok = ({ data, error }) => { if (error) throw error; return data; };
  return {
    kind: 'cloud',
    async load() {
      const res = await Promise.all(TABLES.map(t => client.from(t).select('*')));
      const out = {}; TABLES.forEach((t, i) => { if (res[i].error) console.warn(t, res[i].error); out[t] = res[i].data || []; }); return out;
    },
    async insert(t, row) { return ok(await client.from(t).insert(row).select().single()); },
    async update(t, id, patch) { ok(await client.from(t).update(patch).eq('id', id)); },
    async remove(t, id) { ok(await client.from(t).delete().eq('id', id)); },
  };
}
function demoStore() {
  const KEY = 'mm-v2-demo';
  let db = JSON.parse(localStorage.getItem(KEY) || 'null') || demoSeed();
  [...TABLES, 'current_attachments', 'approvals'].forEach(t => (db[t] = db[t] || []));
  const save = () => localStorage.setItem(KEY, JSON.stringify(db));
  save();
  return {
    kind: 'demo',
    async load() { return JSON.parse(JSON.stringify(db)); },
    async insert(t, row) { const r = { id: uid(), created_at: nowIso(), ...row }; db[t].push(r); save(); return { ...r }; },
    async update(t, id, patch) { const r = db[t].find(x => x.id === id); if (r) Object.assign(r, patch); save(); },
    async remove(t, id) { db[t] = db[t].filter(x => x.id !== id); save(); },
  };
}
function demoSeed() {
  const c = (title, o = {}) => ({ id: uid(), title, parent_id: null, circles: [], priority: null, status: 'active', a_text: '', b_text: '', created_at: nowIso(), ...o });
  const life = c('My journey', { kind: 'life', b_text: 'I live with trust, and everything I touch is flowing.' });
  const body = c('I feel strong and alive in my body', { circles: [1], priority: 2, b_text: 'Strong, rested and full of energy.', a_text: 'Out of shape and low on energy.' });
  const home = c('Our home is calm, warm and full of laughter', { circles: [2], priority: 3, b_text: 'We laugh together every day.', a_text: 'We’re all busy and a little distant.' });
  const work = c('I’m doing work I love with people I love', { circles: [3], priority: 1, b_text: 'Thriving on my own terms.', a_text: 'Talented, but stuck in work that drains me.', target_date: ymd(addDays(new Date(), 120)) });
  const launch = c('My new program is full', { circles: [3], parent_id: work.id, priority: 4, b_text: 'Every seat is filled by someone it’s right for.', a_text: 'The outline is done; nobody knows about it yet.', target_date: ymd(addDays(new Date(), 45)) });
  const book = c('My book is out in the world', { circles: [3, 4] });
  const d = (title, cur, o = {}) => ({ id: uid(), current_id: cur.id, title, position: 0, scheduled_on: null, done_at: null, set_down_at: null, step: null, created_at: nowIso(), ...o });
  return {
    circles: NAMES.map((name, i) => ({ id: uid(), position: i + 1, name, vision: i === 0 ? 'I feel at home in my body, my mind and my spirit.' : '', feelings: i === 0 ? ['Peaceful', 'Alive'] : [] })),
    currents: [life, body, home, work, launch, book],
    drops: [d('Walk at sunrise', body, { scheduled_on: today(), step: 4 }), d('Write the launch email', launch, { step: 4 }),
      d('Picture the first cohort’s first call', launch, { step: 2 }), d('Family dinner, phones away', home, { scheduled_on: today(), step: 5 }), d('Draft chapter one', book)],
    links: [{ id: uid(), from_id: launch.id, to_id: book.id, kind: 'related' }],
    resources: [{ id: uid(), current_id: launch.id, title: 'Program outline', url: 'https://docs.google.com/document/d/example', position: 0 }],
    ripples: [{ id: uid(), text: 'A free five-day challenge before the launch', current_id: launch.id, growth: 'sapling', created_at: nowIso() },
      { id: uid(), text: 'A podcast about building a life that flows', current_id: null, growth: 'seed', created_at: nowIso() }],
  };
}

/* ---------- state ---------- */
const S = { circles: [], currents: [], life: null, drops: [], links: [], resources: [], ripples: [], keep_close: [], current_attachments: [], approvals: [], attachOK: null, user: null,
  tab: 'lake', circle: null, detail: null, riverMode: 'circles' };
let store = null, client = null;
const app = $('#app'), nav = $('#nav'), fab = $('#fab'), ov = $('#ov'), card = $('#card'), tour = $('#tour');

const byId = id => S.currents.find(c => c.id === id) || (S.life && S.life.id === id ? S.life : null);
const circle = pos => S.circles.find(c => c.position === pos);
const cname = pos => (circle(pos) || {}).name || NAMES[pos - 1] || '';
const active = () => S.currents.filter(c => c.status !== 'complete');
const ranked = () => active().filter(c => c.priority != null).sort((a, b) => a.priority - b.priority);
const isTop = c => !c.parent_id || !S.currents.some(x => x.id === c.parent_id && x.status !== 'complete');
const kids = id => active().filter(c => c.parent_id === id);
const dropsOf = id => S.drops.filter(d => d.current_id === id && isOpen(d)).sort((a, b) => (a.position || 0) - (b.position || 0) || String(a.created_at).localeCompare(String(b.created_at)));
const related = id => S.links.filter(l => l.from_id === id || l.to_id === id).map(l => byId(l.from_id === id ? l.to_id : l.from_id)).filter(Boolean);
const firstCol = c => COL[(c.circles || [])[0]] || 'var(--b)';

async function reload() {
  const data = await store.load();
  S.circles = (data.circles || []).sort((a, b) => a.position - b.position);
  S.life = (data.currents || []).find(c => c.kind === 'life') || null;
  S.currents = (data.currents || []).filter(c => c.kind !== 'life');
  ['drops', 'links', 'resources', 'ripples', 'keep_close'].forEach(t => (S[t] = data[t] || []));
  keepCache(true);
  S.approvals = await apprLoad(data);
  S.current_attachments = await attLoad(data);
  try { await cuLoad(); } catch (e) {}
  if (S.circles.length < 5) {
    for (let p = 1; p <= 5; p++) if (!circle(p)) S.circles.push(await store.insert('circles', { position: p, name: NAMES[p - 1], vision: '' }));
    S.circles.sort((a, b) => a.position - b.position);
  }
}
async function patch(t, row, changes) {
  const before = {}; Object.keys(changes).forEach(k => (before[k] = row[k]));
  Object.assign(row, changes);
  try { await store.update(t, row.id, changes); }
  catch (e) { Object.assign(row, before); toast('Couldn’t save that. ' + (e.message || '')); throw e; }
  if (t === 'currents') try { usTrack(row, changes, before); } catch (e) {}   // v1.151: the update in progress
}
async function insert(t, row) {
  try { const r = await store.insert(t, row); if (t === 'currents' && r.kind === 'life') S.life = r; else S[t] = [...S[t], r]; if (t === 'drops') try { usDrop(r); } catch (e) {} return r; }
  catch (e) { toast('Couldn’t save that. ' + (e.message || '')); throw e; }
}
async function removeRow(t, row) {
  try { await store.remove(t, row.id); S[t] = S[t].filter(x => x.id !== row.id); }
  catch (e) { toast('Couldn’t remove that. ' + (e.message || '')); throw e; }
}
/* A or B headline; the history keeps one entry per day, like the first app */
async function setHead(c, k, text) {
  text = one(text);
  const lines = snap(c, k).split('\n'), prev = lines[0] || '';
  if (prev === text) return;
  lines[0] = text;
  const now = nowIso(), items = itemsOf(c, k).filter(x => x.text), hist = (c[k + '_history'] || []).slice();
  if (prev && !hist.some(h => h.items)) hist.push({ at: c[k + '_updated_at'] || c.created_at || now, head: prev, items });
  const entry = { at: now, head: text, items }, last = hist[hist.length - 1];
  if (last && last.items && ymd(new Date(last.at)) === today() && last.head !== prev) hist[hist.length - 1] = entry; else hist.push(entry);
  await patch('currents', c, { [k + '_text']: lines.join('\n').trim(), [k + '_updated_at']: now, [k + '_history']: hist });
}
async function setRank(c, r) {
  const list = ranked().filter(x => x.id !== c.id);
  if (r) list.splice(Math.min(r - 1, list.length), 0, c);
  const ups = list.map((x, i) => [x, i + 1]).filter(([x, p]) => x.priority !== p);
  if (!r && c.priority != null) ups.push([c, null]);
  for (const [x, p] of ups) await patch('currents', x, { priority: p });
}

/* ---------- pictures ---------- */
const LV = { cx: 586, r: [[113, 22.5, 1024], [199, 41, 1024], [308, 64, 1031], [421, 87, 1038], [517, 107, 1044]] };
let svgN = 0;
/* an ellipse as a path, so a circle’s band (between its ring and the one inside) can be filled */
const ellD = (cx, cy, rx, ry) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`;
const badgeAt = pos => { const r = LV.r[(pos || 1) - 1]; return [LV.cx + r[0], r[2]]; };
function ringBadge(sel) { const [x, y] = badgeAt(sel);
  return `<g class="ring-n${sel ? ' on' : ''}" style="transform:translate(${x}px,${y}px)"><circle r="26" fill="${COL[sel || 1]}"/><text y="1" text-anchor="middle" dominant-baseline="central">${sel || 1}</text></g>`; }
/* move the lake’s number to the chosen ring: it glides there, takes the new colour, and the digit changes as it travels */
function moveBadge(pos) { const g = $('#hero .ring-n'); if (!g) return;
  if (!pos) return g.classList.remove('on');
  const [x, y] = badgeAt(pos), wasOn = g.classList.contains('on');
  if (!wasOn) { g.style.transition = 'none'; g.style.transform = `translate(${x}px,${y}px)`; g.getBoundingClientRect(); g.style.transition = ''; }
  else g.style.transform = `translate(${x}px,${y}px)`;
  g.querySelector('circle').setAttribute('fill', COL[pos]);
  const t = g.querySelector('text'); clearTimeout(moveBadge.t); moveBadge.t = setTimeout(() => (t.textContent = pos), wasOn ? 170 : 0);
  g.classList.add('on'); }
function lakeSvg(sel, { view = '0 0 1152 2064', all = false } = {}) {
  const f = 'gl' + (++svgN);
  return `<svg class="scene" viewBox="${view}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><filter id="${f}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="9"/></filter></defs>
    <image href="img/lake.webp" width="1152" height="2064"/>
    ${LV.r.map(([rx, ry, cy], i) => `<g class="ring-hl${sel === i + 1 || all ? ' on' : ''}${!all && sel > i + 1 ? ' under' : ''}" data-ring="${i + 1}">${all ? '' : `<path class="ring-fill" fill-rule="evenodd" fill="${COL[i + 1]}" d="${ellD(LV.cx, cy, rx, ry)}${i ? ellD(LV.cx, LV.r[i - 1][2], LV.r[i - 1][0], LV.r[i - 1][1]) : ''}"/>`}<ellipse cx="${LV.cx}" cy="${cy}" rx="${rx}" ry="${ry}" stroke="${COL[i + 1]}" stroke-width="18" filter="url(#${f})"/><ellipse cx="${LV.cx}" cy="${cy}" rx="${rx}" ry="${ry}" stroke="#fff6e4" stroke-width="3.6"/></g>`).join('')}${all ? '' : ringBadge(sel)}</svg>`;
}
const RING_VIEW = '30 800 1092 460', TOUR_VIEW = '0 490 1152 1504', TOUR_VIEW2 = '0 400 1152 1504';
const ICON = {
  lake: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><ellipse cx="12" cy="14" rx="9" ry="4"/><ellipse cx="12" cy="14" rx="4.5" ry="2"/><path d="M7 7l2-3 2 3M13 8l2.5-4L18 8" opacity=".6"/></svg>',
  river: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 7c3 0 3 3 6 3s3-3 6-3 3 3 6 3M3 14c3 0 3 3 6 3s3-3 6-3 3 3 6 3"/></svg>',
  today: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="13" r="4"/><path d="M12 3v3M4.5 6.5l2 2M19.5 6.5l-2 2M2 18h20" /></svg>',
  drops: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 3c3 5 6 8 6 11a6 6 0 0 1-12 0c0-3 3-6 6-11z"/></svg>',
  ripples: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="2"/><circle cx="12" cy="12" r="6" opacity=".6"/><circle cx="12" cy="12" r="10" opacity=".3"/></svg>',
  mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>',
  pen: '<svg class="pen" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
  doc: c => `<svg width="22" height="22" viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2" fill="${c}"/><path d="M8 9h8M8 12h8M8 15h5" stroke="#fff" stroke-width="1.6"/></svg>`,
  web: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#dfe6f5" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>',
};
const GICON = {
  seed: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffd27a" stroke-width="1.6"><path d="M12 20c-3.3 0-5-2.4-5-5 0-3.2 2.6-5.6 5-7 2.4 1.4 5 3.8 5 7 0 2.6-1.7 5-5 5z" fill="rgba(255,210,122,.18)"/><path d="M12 8c0-2 .8-3.4 2.4-4.4"/><path d="M14.4 3.6c1.6-.2 2.8.4 3.3 1.6-1.5.5-2.7.2-3.3-1.6z" fill="rgba(255,210,122,.4)"/></svg>',
  sapling: '<svg viewBox="0 0 24 24" fill="none" stroke="#9fe6a0" stroke-width="1.6"><path d="M12 21v-9"/><path d="M12 13c-4 0-6-2-6-5 3 0 6 1.5 6 5zM12 11c0-3.5 2.5-5.5 6-5.5 0 3.5-2.5 5.5-6 5.5z"/><path d="M8 21h8"/></svg>',
  branch: '<svg viewBox="0 0 24 24" fill="none" stroke="#7fe0c8" stroke-width="1.6"><path d="M4 20L18 6M10 14l-3-6M14 10l5 1"/><circle cx="7" cy="7" r="1.6"/><circle cx="19.5" cy="11" r="1.6"/><circle cx="18.5" cy="5.5" r="1.6"/></svg>',
  tree: '<svg viewBox="0 0 24 24" fill="none" stroke="#7fe0c8" stroke-width="1.6"><path d="M12 21v-6"/><path d="M12 15c-4.5 0-7-2.3-7-5.5S8 3 12 3s7 3.3 7 6.5-2.5 5.5-7 5.5z"/><path d="M8 21h8"/></svg>',
  stump: '<svg viewBox="0 0 24 24" fill="none" stroke="#c9a27a" stroke-width="1.6" stroke-linecap="round"><path d="M6.5 8.5h10.5M6.5 17.5h10.5"/><path d="M6.5 8.5c-1.4 0-2.5 2-2.5 4.5s1.1 4.5 2.5 4.5"/><ellipse cx="17" cy="13" rx="2.6" ry="4.5"/><ellipse cx="17" cy="13" rx="1.1" ry="2"/><path d="M9 11.5h4M10.5 14.5h3.5" stroke-width="1.2" opacity=".7"/></svg>',
};
function linkIcon(url) {
  if (/docs\.google\.com\/document/.test(url)) return ['Google Docs', ICON.doc('#4285f4')];
  if (/docs\.google\.com\/spreadsheets/.test(url)) return ['Google Sheets', ICON.doc('#0f9d58')];
  if (/docs\.google\.com\/presentation/.test(url)) return ['Google Slides', ICON.doc('#f4b400')];
  if (/drive\.google\.com/.test(url)) return ['Google Drive', ICON.doc('#4285f4')];
  let host = ''; try { host = new URL(url).hostname.replace(/^www\./, ''); } catch (e) {}
  return [host || 'Link', ICON.web, true];
}

/* ---------- small pieces ---------- */
function abBlock(c) {
  const b = head(c, 'b'), a = head(c, 'a');
  return `<div class="ab"><div class="abrow b"><i>B</i><span class="${b ? '' : 'empty'}">${b ? esc(b) : 'Where I’m going…'}</span></div>
    <div class="abgap"></div><div class="abrow a"><i>A</i><span class="${a ? '' : 'empty'}">${a ? esc(a) : 'Where I am…'}</span></div></div>`;
}
function metaOf(c) {
  const n = dropsOf(c.id).length;
  const circ = (c.circles || []).map(cname).filter(Boolean).join(' · ');
  return `<div class="meta">${circ ? `<span><span class="dot" style="--c:${firstCol(c)}"></span>${esc(circ)}</span>` : ''}${n ? `<span>${n} drop${n > 1 ? 's' : ''}</span>` : ''}${c.target_date ? `<span class="when">By ${fmtDate(c.target_date)}</span>` : ''}</div>`;
}
function row(c, { sub = true } = {}) {
  const b = head(c, 'b');
  return `<button class="row" data-act="open" data-id="${c.id}" style="--c:${firstCol(c)}"><span class="dot"></span><span class="t">${esc(c.title)}${sub && b ? `<small>${esc(b)}</small>` : ''}</span>${c.target_date ? `<span class="n when">${fmtDate(c.target_date)}</span>` : c.priority ? `<span class="n">#${c.priority}</span>` : ''}<span class="chev">›</span></button>`;
}
/* important drops (priority 1) come first wherever drops are listed; a drop can carry a linked file that opens in one tap */
const isImp = d => d.priority === 1;
const impFirst = list => [...list].sort((a, b) => (isImp(b) ? 1 : 0) - (isImp(a) ? 1 : 0));
const dropLink = d => d.url ? `<a class="dlink" href="${esc(d.url)}" target="_blank" rel="noopener" aria-label="Open ${esc(linkIcon(d.url)[0])}" data-ev="drop_link">${linkIcon(d.url)[1]}</a>` : '';
function dropRow(d, { showCurrent = true } = {}) {
  const cur = byId(d.current_id), done = doneOn(d);
  const bits = [showCurrent ? (cur ? esc(cur.title) : '<b class="nocur">No current yet · tap to assign</b>') : '', d.step ? STEPS[d.step - 1] : '', d.scheduled_on && !d.repeats && d.scheduled_on !== today() ? fmtDate(d.scheduled_on) : ''].filter(Boolean).join(' · ');
  return `<div class="drow${done ? ' done' : ''}${isImp(d) ? ' imp' : ''}"><button class="tick${done ? ' on' : ''}" data-act="tick" data-id="${d.id}" aria-label="${done ? 'Not done yet' : 'Done'}"></button>
    <button class="t" data-act="drop" data-id="${d.id}"><span>${isImp(d) ? '<i class="impstar" aria-label="Important">★</i>' : ''}${esc(d.title)}</span>${bits ? `<small>${bits}</small>` : ''}</button>${dropLink(d)}</div>`;
}
function field({ name, label, value = '', ph = '', tone = '', input = false, type = 'text', mic = true, mode = '', tall = false, q = '', starters = null }) {
  return `<label class="field"${q ? ` data-q="${esc(q)}"` : ''}${starters ? ` data-st="${esc(JSON.stringify(starters))}"` : ''}>${label ? `<span>${label}</span>` : ''}<div class="fbox ${tone}${tall ? ' tall' : ''}">${input
    ? `<input name="${name}" type="${type}" value="${esc(value)}" placeholder="${esc(ph)}" ${mode ? `inputmode="${mode}"` : ''} autocomplete="off" ${mic ? '' : 'style="padding-right:15px"'}>`
    : `<textarea name="${name}" rows="${tall ? 4 : 1}" placeholder="${esc(ph)}">${esc(value)}</textarea>`}
    ${mic ? `<button type="button" class="mic" data-act="mic" aria-label="Speak">${ICON.mic}</button>` : ''}</div></label>`;
}
const circleChips = (on = []) => `<div class="chips" data-group="circles">${[1, 2, 3, 4, 5].map(p => `<button type="button" class="chip${on.includes(p) ? ' on' : ''}" data-act="chip" data-v="${p}" style="--c:${COL[p]}">${esc(cname(p))}</button>`).join('')}</div>`;
const stepChips = on => `<div class="chips" data-group="step">${STEPS.map((s, i) => `<button type="button" class="chip${on === i + 1 ? ' on' : ''}" data-act="chip" data-one data-v="${i + 1}">${s}</button>`).join('')}</div>`;
const chipVals = (root, g) => $$(`[data-group="${g}"] .chip.on`, root).map(x => +x.dataset.v);
function currentOptions(sel, exclude = new Set()) {
  const out = ['<option value="">Not within another current</option>'];
  const walk = (list, depth) => list.forEach(c => { if (exclude.has(c.id)) return;
    out.push(`<option value="${c.id}" ${c.id === sel ? 'selected' : ''}>${esc(c.title)}</option>`); walk(kids(c.id), depth + 1); });
  walk(active().filter(isTop), 0);
  return out.join('');
}
const descendants = id => { const out = new Set([id]); let grew = true; while (grew) { grew = false; S.currents.forEach(c => { if (c.parent_id && out.has(c.parent_id) && !out.has(c.id)) { out.add(c.id); grew = true; } }); } return out; };

/* ---------- views ---------- */
let navDir = '';
const hdr = document.getElementById('hdr');
const TK_STAR = '<img class="tk-ico" src="stage/app/img/mystica-icon-88.webp" alt="" width="22" height="22">';   // her icon: wherever it is, she’s a tap away
const HDR = () => `<div class="top"><button type="button" class="brand" data-brand aria-haspopup="dialog" aria-expanded="false">Mystic <b>Method</b></button><span class="you"><button class="tk-hdr" data-act="talk" aria-label="Talk it through with Mystica"><img class="tk-ico" src="stage/app/img/mystica-icon-88.webp" alt="" width="22" height="22"><span>Talk</span></button><button class="beta" data-act="feedback" aria-label="Beta: send feedback">Beta</button><button class="me" data-act="me" aria-label="Menu" aria-expanded="false">${meFace()}</button></span></div>`;
/* a real magnifying glass: brass rim, a walnut handle, and glass that catches the light */
const MAG = `<svg viewBox="0 0 96 96" width="84" height="84" overflow="visible"><defs>
  <linearGradient id="mgRim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6b5a44"/><stop offset=".5" stop-color="#2a221a"/><stop offset="1" stop-color="#4a3c2c"/></linearGradient>
  <linearGradient id="mgCollar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6cf98"/><stop offset=".5" stop-color="#a7833f"/><stop offset="1" stop-color="#6e5320"/></linearGradient>
  <linearGradient id="mgEbony" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3f36"/><stop offset=".35" stop-color="#211b16"/><stop offset="1" stop-color="#0e0b09"/></linearGradient>
  <radialGradient id="mgGlass" cx=".5" cy=".5" r=".5"><stop offset=".75" stop-color="#fffaf0" stop-opacity=".05"/><stop offset="1" stop-color="#8a7a60" stop-opacity=".16"/></radialGradient></defs>
  <g class="mg-handle"><rect x="70" y="30.6" width="7" height="6.8" rx="1.2" fill="url(#mgCollar)"/><rect x="76" y="31" width="25" height="6" rx="3" fill="url(#mgEbony)"/><rect x="77" y="31.6" width="22" height="1.2" rx=".6" fill="#fff" opacity=".12"/></g>
  <circle cx="48" cy="34" r="21" fill="url(#mgGlass)"/>
  <path d="M35.5 25.5a15.5 15.5 0 0 1 9-6" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="1.4" stroke-linecap="round"/>
  <circle cx="48" cy="34" r="22.4" fill="none" stroke="url(#mgRim)" stroke-width="3.2"/>
  <circle cx="48" cy="34" r="20.6" fill="none" stroke="#c9a85e" stroke-opacity=".55" stroke-width=".7"/></svg>`;
/* where the handle points for each tab: straight down on Today, leaning out toward the ends */
const MAG_ROT = [30, 60, 90, 120, 150];
const TABS = [['lake', 'Lake'], ['river', 'River'], ['today', 'Today'], ['drops', 'Drops'], ['ripples', 'Seeds']];
function render() {
  if (us && us.cid !== S.detail) usCommit(); setTimeout(ubPaint, 0);   // v1.151: leaving a current saves its update
  if (cvPos) setTimeout(cvRefresh, 0);   // the circle’s view stays in step with what changed under it
  document.documentElement.classList.toggle('on-lake', S.tab === 'lake' && !S.detail);
  if (S.tab !== 'lake' || S.detail) document.documentElement.classList.remove('on-lake-top');   // v1.94.1: it hid the + on other tabs
  clearTimeout(render.vp); render.vp = setTimeout(() => vpPrefetch(app), 700);   // v1.93.13: a page’s own voice fields, if it has any
  if (document.querySelector('body > .gp-menu')) gpClose();   // the #1 ⌄ list lives in the body now: it goes with the screen it was opened on
  const y = window.scrollY, same = render.last === viewKey();
  /* each page remembers where it was scrolled, so coming back (the Back button, or the phone’s back) lands in the same place (v1.93.3) */
  if (render.last && !render.inVT && !same) render.ys[render.last] = y;
  if (!same && render.last && (navDir === 'left' || navDir === 'right') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const dir = navDir; navDir = '';
    $$('.page-old').forEach(n => n.parentNode.removeChild(n));
    const old = document.createElement('div'); old.className = 'page-old ' + dir; old.style.top = (-window.scrollY) + 'px';
    old.append(...app.childNodes); document.body.appendChild(old);
    render.last = null; render();
    const nw = app.firstElementChild; if (nw) { nw.classList.remove('view'); nw.classList.add('page-in', dir); }
    requestAnimationFrame(() => requestAnimationFrame(() => { old.classList.add('go'); if (nw) nw.classList.add('go'); }));
    setTimeout(() => { if (old.parentNode) old.parentNode.removeChild(old); if (nw) nw.classList.remove('page-in', 'go', 'left', 'right'); }, 230);   // v1.93.6: snappy, 200ms (lake.css)
    return;
  }
  if (!same && render.last && document.startViewTransition && !render.inVT && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.dataset.dir = navDir; navDir = '';
    render.inVT = true;
    const vt = document.startViewTransition(() => { render(); });
    vt.finished.finally(() => { render.inVT = false; });
    return;
  }
  if (S.detail && byId(S.detail)) app.innerHTML = currentView(byId(S.detail));
  else { S.detail = null; app.innerHTML = ({ lake: lakeView, river: riverView, today: todayView, drops: dropsView, ripples: ripplesView })[S.tab](); }
  render.last = viewKey();
  if (same) window.scrollTo(0, y); else if (render.back && render.ys[render.last] != null) { const by = render.ys[render.last]; window.scrollTo(0, by); requestAnimationFrame(() => window.scrollTo(0, by)); } else { window.scrollTo(0, 0); if (!render.inVT && app.firstElementChild) app.firstElementChild.classList.add('view'); }
  nav.hidden = false;
  /* one highlight that slides to the tab you tap (it has its own view-transition name, so it glides between the two pages) */
  paintNav(); navH();
  fab.hidden = S.tab === 'lake' && !S.detail; onScroll();   // the lake is for looking; adding lives on the River, Today and Drops
  if (!hdr.firstChild) { hdr.innerHTML = HDR(); hdrPrime(); } hdr.hidden = false;
  if ($('.rb.in')) rbPaint();
}
function paintNav() {
  if (nav.children.length !== TABS.length + 1) nav.innerHTML = TABS.map(([k, n]) => `<button data-act="tab" data-tab="${k}"><img src="img/nav-${k === 'ripples' ? 'seeds' : k}.png" alt="" width="26" height="26">${n}</button>`).join('') + `<i class="nav-pill" aria-hidden="true"><span class="lens-sh"><img src="img/lens.png" alt="" width="52" height="52"></span></i>`;
  const i = Math.max(0, TABS.findIndex(t => t[0] === S.tab));
  $$('button', nav).forEach(b => b.classList.toggle('on', !S.detail && b.dataset.tab === S.tab));
  const pill = $('.nav-pill', nav); pill.classList.toggle('off', !!S.detail); pill.style.setProperty('--i', i); pill.style.setProperty('--rot', MAG_ROT[i] + 'deg'); pill.style.setProperty('--step', navStep() + 'px');
}
/* the distance between two tabs, measured, so the lens lands on them wherever the bar puts them (on desktop they gather in the middle) */
function navStep() { const b = nav.querySelectorAll('button'); return b.length > 1 ? b[1].offsetLeft - b[0].offsetLeft : (nav.clientWidth - 20) / 5; }
/* a hidden one: the lens can be picked up and rolled along the bar; let go and it settles on the nearest tab */
(() => { let x0 = null, i0 = 0, moved = false, quiet = 0;
  const pill = () => $('.nav-pill', nav), step = navStep;
  nav.addEventListener('touchstart', e => { const pl = pill(); if (!pl || pl.classList.contains('off')) return;
    const r = pl.getBoundingClientRect(), t = e.touches[0];
    if (Math.abs(t.clientX - (r.left + r.width / 2)) > 34) return;
    x0 = t.clientX; i0 = +pl.style.getPropertyValue('--i') || 0; moved = false; }, { passive: true });
  nav.addEventListener('touchmove', e => { if (x0 == null) return; const dx = e.touches[0].clientX - x0; if (!moved && Math.abs(dx) < 6) return;
    if (!moved) cancelAnimationFrame(lensRide.raf);
    moved = true; lead(Math.max(0, Math.min(4, i0 + dx / step()))); }, { passive: true });
  /* one canvas: all five pages laid side by side on a single strip that slides with the lens, the same way it goes.
     The River, Today and Drops pages share one flowing river painting that holds still behind them while you move
     between them. Toward the lake or the trees, the river travels with its page like the rest of the sheet, and the
     two paintings overlap across a soft seam that moves with them, so there is never a hard edge */
  const FEATHER = 150;
  let strip = null, panels = [], river = null, startTab = 0;
  const build = () => {
    startTab = Math.max(0, TABS.findIndex(t => t[0] === S.tab));
    if (window.scrollY > 0) window.scrollTo(0, 0);
    const views = [lakeView, riverView, todayView, dropsView, ripplesView];
    strip = document.createElement('div'); strip.className = 'strip'; strip.setAttribute('aria-hidden', 'true');
    strip.innerHTML = `<div class="strip-river"></div>` + views.map((v, i) => `<div class="strip-p" data-i="${i}">${i === startTab ? app.innerHTML : v()}</div>`).join('');
    /* the sheet fades in over the page (never pops), and the page hides only once it is covered */
    strip.style.opacity = '0'; document.body.appendChild(strip); const st = strip;
    requestAnimationFrame(() => { st.style.transition = 'opacity .16s ease-out'; st.style.opacity = '1'; });
    clearTimeout(build.t); build.t = setTimeout(() => { if (strip === st) app.style.visibility = 'hidden'; }, 170);
    panels = [...strip.querySelectorAll('.strip-p')]; river = strip.querySelector('.strip-river'); };
  const lead = f => {
    if (!strip) build();
    const pl = pill(); if (pl) { pl.classList.add('drag'); pl.style.setProperty('--i', f); }
    const W = innerWidth;
    panels.forEach((n, i) => { n.style.transform = `translate3d(${Math.round((f - i) * W)}px,0,0)`; });
    /* the river rides with page 1 on the way to the lake and with page 3 on the way to the trees; it reaches FEATHER
       under the neighbouring painting, whose edge fades over it, so the seam is soft and travels with the sheet */
    const shift = f < 1 ? (f - 1) * W : f > 3 ? (f - 3) * W : 0;
    river.style.transform = `translate3d(${Math.round(shift)}px,0,0)`;
    river.style.left = (f > 3 ? -2 * FEATHER : 0) + 'px'; river.style.right = (f < 1 ? -2 * FEATHER : 0) + 'px';
    river.classList.toggle('fr', f < 1); river.classList.toggle('fl', f > 3); strip.classList.toggle('to-lake', f < 1); strip.classList.toggle('to-trees', f > 3); strip.style.setProperty('--mk0', Math.round(220 * Math.min(1, Math.max(0, f) * 4)) + 'px'); strip.style.setProperty('--mk4', Math.round(220 * Math.min(1, Math.max(0, 4 - f) * 4)) + 'px'); strip.style.setProperty('--mk1', Math.round(220 * Math.min(1, Math.max(0, 1 - f) * 4)) + 'px'); strip.style.setProperty('--mk3', Math.round(220 * Math.min(1, Math.max(0, f - 3) * 4)) + 'px');
    strip.style.setProperty('--fl', FEATHER + 'px'); strip.style.setProperty('--ft', FEATHER + 'px');
    /* the river darkens for its text only as its own pages come into view */
    river.style.setProperty('--dark', Math.max(0, Math.min(1, f)).toFixed(3));   // toward the trees it keeps its shade: the trees page covers it
    const g = Math.max(1, Math.min(3, f)), P = [15, 50, 85], a = Math.min(1, Math.floor(g - 1)), u = g - 1 - a;
    river.style.backgroundPositionX = (P[a] + (P[a + 1] - P[a]) * u).toFixed(2) + '%';
    const Y = [58, 50, 42]; river.style.setProperty('--bgy', (Y[a] + (Y[a + 1] - Y[a]) * u).toFixed(2) + '%'); };
  const finish = k => { const pl = pill(); pl.classList.remove('drag'); pl.style.setProperty('--i', k); quiet = Date.now();
    if (!strip) return;
    const t = TABS[k][0];
    if (t !== S.tab || S.detail) { S.tab = t; S.detail = null; if (t === 'lake') { S.circle = null; S.goalIdx = 0; }   // lakeView picks the default circle navDir = ''; history.replaceState({ tab: t }, '');
      render.inVT = true; try { render(); } finally { render.inVT = false; } }
    clearTimeout(build.t); app.style.visibility = ''; const st = strip; strip = null; panels = [];
    st.style.transition = 'opacity .32s ease'; st.style.opacity = '0'; setTimeout(() => st.remove(), 340); };
  const glide = (from, to, dur, ease) => { cancelAnimationFrame(lensRide.raf); const t0 = performance.now();
    const tick = now => { const u = Math.min(1, (now - t0) / dur); lead(from + (to - from) * ease(u));
      if (u < 1) lensRide.raf = requestAnimationFrame(tick); else finish(to); };
    lensRide.raf = requestAnimationFrame(tick); };
  const end = () => { if (x0 == null) return; x0 = null; if (!moved) return; quiet = Date.now();
    const pl = pill(), from = +pl.style.getPropertyValue('--i'), k = Math.round(Math.max(0, Math.min(4, from)));
    glide(from, k, 260 + 320 * Math.abs(k - from), u => 1 - Math.pow(1 - u, 3)); };
  nav.addEventListener('touchend', end, { passive: true }); nav.addEventListener('touchcancel', end, { passive: true });
  /* the flowing river is fetched once the app is idle, so it’s ready before the first ride */
  setTimeout(() => { const im = new Image(); im.src = 'img/river-flow.webp'; }, 4000);
  /* a tap rides the same way: the lens glides to the tab and the sheet slides beneath it */
  window.lensRide = to => { const pl = pill(); if (!pl || pl.classList.contains('off') || x0 != null || innerWidth >= 760 || matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    const from = +pl.style.getPropertyValue('--i') || 0; if (Math.round(from) === to) return false;
    glide(from, to, 480 + 180 * Math.abs(to - from), u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2); return true; };
  /* the tap that ends a roll is not a tap on a tab */
  nav.addEventListener('click', e => { if (e.isTrusted && Date.now() - quiet < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
})();
const viewKey = () => S.detail ? 'c:' + S.detail : 't:' + S.tab;
render.ys = {}; render.back = false;

/* the lake always opens on Circle 1 (Self): everything centres on it. While it’s empty it waits there, inviting them in,
   even if they’ve named another circle (it used to open on the first circle they had named) */
/* how each circle is asked about in plain words, since the names (Afterglow, Kumara) are new to them */
const CIRC_ASK = ['in your own life', 'in your relationships', 'in your work in the world', 'in regards to your legacy', 'in regards to your purpose'];
/* what each everyday area is called in the app */
const CIRC_KNOWN = ['your own life is known as', 'your relationships are known as', 'your work in the world is known as', 'your legacy is known as your', 'your purpose is known as'];
const defCircle = () => 1;
function lakeView() {
  if (!S.circle) S.circle = defCircle();
  const sel = S.circle;
  return `<div><section class="hero" id="hero">${lakeSvg(sel)}

    <div class="lakecap" id="lakecap"><div class="cap-l">${capHtml()}</div></div>
    ${lakeEmpty() ? '' : `<p class="lk-intro"><b>The Lake</b>Your life in five circles. Tap one to see who you’re becoming&nbsp;there.</p>`}
    <div class="rings">${[1, 2, 3, 4, 5].map(p => { const n = active().filter(c => (c.circles || []).includes(p)).length;
      return `<button class="ring${sel === p ? ' sel' : ''}" data-act="circle" data-pos="${p}" style="--c:${COL[p]}" aria-pressed="${sel === p}" aria-label="Circle ${p}, ${esc(cname(p))}: ${n} current${n === 1 ? '' : 's'}"><span class="o">${p}</span><b>${esc(cname(p))}</b></button>`; }).join('')}</div>
    <i class="lk-ref" aria-hidden="true"></i></section><div class="lk-sheet" id="lksheet"><button class="lk-peek" type="button" data-act="sheet-up" aria-expanded="false" aria-label="Your top 5"><i class="lk-grab" aria-hidden="true"></i><span>Your top 5</span><b class="lk-up" aria-hidden="true"></b></button>${keepAll().length ? `<div class="keep-go"><button class="pill keep-pill" data-act="keep-all">★ Keep close</button></div>` : ''}<div id="below">${belowHtml()}</div></div></div>`;
}
function capHtml() {
  const sel = S.circle;
  if (!sel) {
    const b = S.life ? head(S.life, 'b') : '';
    return `<small>The lake · where you’re going</small>${b
      ? `<button class="state" data-act="journey">${esc(b)}${ICON.pen}</button>`
      : `<button class="invite" data-act="journey"><span class="plus">+</span><b>Where is your life flowing?</b><span>Tap to write the life you’re moving toward.</span></button>`}${nudgeHtml()}`;
  }
  if (lakeEmpty()) return sellHtml({ line: 'It starts with you. Who are you when you feel most like yourself?', act: 'cview', attrs: ' data-pos="1"' });
  if (sel) return intentCap(sel);   // v1.96.0: the lake shows each circle’s intention; tapping it opens the circle
  const c = circle(sel) || {}, v = (c.vision_river || c.vision || '').trim(), nw = (c.vision_lake || '').trim(), old = (c.old_self || '').trim();
  const main = nw || v, sub = nw && v ? v : '';
  /* v1.93.7: no switch above the card any more: the circle’s name, then the card. Who I was now lives in the #1 goal’s River tab */
  const k = `<small class="cap-k" style="--c:${COL[sel]}"><i></i>Circle ${sel} · ${esc(cname(sel))}</small>`;
  if (sel === 1 && fiveOf().length) return oneCap();
  const started = !!(nw || v || old || goalsOf(sel).length);
  /* a circle with a #1 goal shows the goal itself (v1.92.0), with its River and Lake a tab away (v1.93.7) */
  const tg = topGoal(sel);
  if (tg) return k + goalCapHtml(sel, shownGoal(sel));
  const body = main ? lkCard({ pos: sel, edit: 'Edit these words', words: main, sub })
    : started ? lkCard({ pos: sel, edit: 'Add who you are', words: AM_EMPTY, empty: true }) : emptyCirc(sel);
  return k + body;
}
/* an empty circle: Mystica offers to help put it into words, and they can always do it on their own (the invitations are drafts for Mystic to rewrite) */
const CIRC_INVITE = ['Who are you when you feel completely like yourself? Let me help you put it into words.',
  'Picture the people you love, closer than ever. Want to talk through what you want with them?',
  'Imagine your work lighting you up and reaching the people it’s for. Shall we find the words together?',
  'What would you love to leave behind? Let me help you see it.',
  'Why are you here? It’s a big question. We can take it gently, together.'];
/* Mystica’s first question on an empty circle: one question in everyday words, three answers that fit it, then her next question */
const CIRC_Q = [
  ['Picture yourself a year from now, feeling great. What’s different?', ['I feel calm', 'I trust myself', 'I’m not sure yet'], 'What would a normal day look like then?'],
  ['Who matters most to you right now?', ['My partner', 'My kids', 'A close friend'], 'What would you love with them this year?'],
  ['What kind of work would you love to be doing?', ['Helping people', 'Making things', 'I’m not sure yet'], 'Who would you love that work to help?'],
  ['What would you love people to remember about you?', ['How I loved them', 'Something I made', 'I’m not sure yet'], 'Who would you most love to remember that?'],
  ['What do you feel you’re here to do?', ['Help people', 'Create something', 'I’m not sure yet'], 'When do you feel that the most?']];
/* the circles in everyday words, as she’d say them in a question */
const CIRC_IN = ['in your own life', 'with the people you love', 'in your work', 'in what you’ll leave behind', 'with your sense of purpose'];
const emptyCirc = sel => sel === 1 ? oneEmpty() : `<div class="c-empty" style="--c:${COL[sel]}"><div class="ce-say"><img class="ce-face" src="img/mystica-face.webp" alt="Mystica" width="64" height="64"><p>${CIRC_INVITE[sel - 1]}</p></div>
  <button class="ce-talk tk-color" type="button" data-act="talk-circle" data-pos="${sel}">${TK_STAR}<span>Let’s talk it through</span></button>
  <button class="ce-self" type="button" data-act="cflow" data-pos="${sel}">I’ll do it on my own</button></div>`;
const stateInner = (main, sub) => `${wordWrap(esc(main))}${ICON.pen}${sub ? `<span class="feel">${wordWrap(esc(sub))}</span>` : ''}`;
const named = p => { const c = circle(p) || {}; return !!((c.vision_lake || '').trim() || (c.old_self || '').trim() || (c.vision_river || c.vision || '').trim()); };
function nudgeHtml() {
  const done = [1, 2, 3, 4, 5].filter(named); if (!done.length || done.length === 5) return '';
  const next = [1, 2, 3, 4, 5].find(p => !named(p));
  return `<button class="nudge" data-act="nudge" data-pos="${next}" style="--c:${COL[next]}"><i>${next}</i><span>Next: who are you becoming <b>${CIRC_ASK[next - 1]}</b>?</span><b class="go" aria-hidden="true">›</b></button>`;
}

/* ---------- v1.96.0: each circle is an intention (be), and its top five goals (have, with do and be) move toward it ----------
   Circles 1–3: a statement (“I am…”, “My relationships are…”, “The world sees me as…”) and up to five qualities, kept in circles.feelings.
   Circle 4 (Afterglow) and 5 (Kumara): one sentence each, kept in circles.deep.statement. Afterglow has no goals of its own.
   A goal: its title is what you’ll have, currents.practice is what you do, b_text is who you are, currents.qualities the circle’s qualities it serves. */
const INTENT_PRE = ['I am', 'My relationships are', 'My presence in the world is', 'In the world I leave behind', 'My purpose right now is'];
const INTENT_WORDS = [
  ['Happy', 'Content', 'Fulfilled', 'At peace', 'Emotionally regulated', 'Confident', 'Free', 'Healthy', 'Joyful', 'Grounded', 'Creative', 'Alive', 'Strong', 'Calm', 'Playful', 'Present', 'Brave', 'Loving'],
  ['Loving', 'Rewarding', 'Fun', 'Inspirational', 'Honest', 'Supportive', 'Deep', 'Playful', 'Trusting', 'Close', 'Joyful', 'Generous', 'Easy', 'Nourishing', 'Respectful', 'Adventurous'],
  ['Intelligent', 'Capable', 'Talented', 'Artistic', 'Confident', 'Self-assured', 'Kind', 'Generous', 'Trustworthy', 'Inspiring', 'Original', 'Wise', 'Brave', 'Warm', 'Visionary', 'Playful']];
const INTENT_NOTE = [
  'This is how you want to be. Everything else in the app leads back here, the way every river leads home to the lake.',
  'Your relationships are everyone you’re in relationship with, personal and professional.',
  'The world is everyone you haven’t met, and might never meet: the people who know you through your work, your profile and your presence online. You can’t make anyone see you a certain way. You can define how you want to be seen, and draw it to you.',
  'Afterglow has no goals of its own. It’s what everything you do in your other circles adds up to, through the world you touch.',
  'Your Kumara is your river: how your purpose is expressing itself right now. It can take many forms, and it’s also a lens you choose to see your life through.'];
const qNorm = w => String(w || '').replace(/[\s.,;:!…]+$/u, '').trim();
const qualsOf = pos => ((circle(pos) || {}).feelings || []).map(qNorm).filter(Boolean).slice(0, 5);
const stmtOf = pos => (((circle(pos) || {}).deep || {}).statement || '').trim();
const andList = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const lowerQ = q => /^[A-Z][a-z]/.test(q) ? q.charAt(0).toLowerCase() + q.slice(1) : q;
function intentText(pos) {
  if (pos >= 4) { const t = stmtOf(pos); return t ? `${INTENT_PRE[pos - 1]}: ${t}` : ''; }
  const q = qualsOf(pos); return q.length ? `${INTENT_PRE[pos - 1]} ${andList(q.map(lowerQ))}.` : '';
}
function intentCap(sel) {
  const t = intentText(sel), k = `<small class="cap-k" style="--c:${COL[sel]}"><i></i>Circle ${sel} · ${esc(cname(sel))}</small>`;
  return k + `<div class="in-wrap"><button class="in-cap${t ? '' : ' empty'}" type="button" data-act="cview" data-pos="${sel}" style="--c:${COL[sel]}">${t ? `<span class="in-w">${sel <= 3 && qualsOf(sel).length ? cvIntWords(sel) : sel >= 4 ? `<span class="q-pre">${esc(INTENT_PRE[sel - 1])}</span><span class="q-ws">${wordWrap(esc(stmtOf(sel)))}</span>` : wordWrap(esc(t))}</span>` : `<span class="in-w">${INTENT_PRE[sel - 1]}…</span><span class="in-s">Set your intention for this circle</span>`}<span class="in-go">View Circle ${sel} ›</span></button>`
    + `<button class="in-mys" type="button" data-act="talk-circle" data-pos="${sel}" aria-label="Talk your ${esc(cname(sel))} statement through with Mystica"><img src="stage/app/img/mystica-icon-88.webp" alt="" width="34" height="34"></button>${t5Dots(sel)}</div>`;
}
/* v1.155: under the statement, quietly, the circle’s top five goals as dots (the lit one is #1). A tap lists them; choosing one
   makes it #1 (the rest move down one, the same goal_rank the circle’s list and Home use), with an Undo in the toast */
const t5Dots = pos => { const l = gpList(pos); if (l.length < 2) return '';
  return `<button class="t5" type="button" data-act="t5" data-pos="${pos}" style="--c:${COL[pos]}" aria-haspopup="listbox" aria-expanded="false" aria-label="Your top ${l.length} goals in ${esc(cname(pos))}: see them, or choose your #1"><span class="t5-d" aria-hidden="true">${l.map((g, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</span><span class="t5-n">${l.length} goals</span></button>`; };
function t5Open(btn) {
  if ($('body > .gp-menu')) return gpClose();
  const pos = +btn.dataset.pos, l = gpList(pos); if (!l.length) return;
  const m = document.createElement('div'); m.className = 'gp-menu t5m'; m.setAttribute('role', 'listbox'); m.setAttribute('aria-label', `Your top goals in ${cname(pos)}`);
  m.innerHTML = `<p class="t5-h">Your top ${l.length} here · tap one to make it #1</p>` + l.map((g, i) => `<button class="gp-o" type="button" role="option" data-act="t5-go" data-pos="${pos}" data-id="${g.id}" aria-selected="${i === 0}"><b>#${i + 1}</b><span>${esc(g.title)}</span></button>`).join('');
  const br = btn.getBoundingClientRect(), nav = $('#nav'), floor = nav && !nav.hidden ? nav.getBoundingClientRect().top - 8 : innerHeight - 8;
  const top = Math.round(br.bottom + 4); m.style.top = top + 'px'; m.style.left = Math.max(8, Math.round(br.left - 6)) + 'px';
  m.style.maxHeight = Math.max(120, floor - top) + 'px'; m.style.width = Math.min(320, innerWidth - parseInt(m.style.left, 10) - 8) + 'px';
  document.body.appendChild(m); btn.setAttribute('aria-expanded', 'true');
  if (!CALM()) m.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.2,.7,.3,1)' });
  m._back = window.mmOv ? window.mmOv(() => gpClose()) : null;
}
let t5Prev = null;
async function t5Ranks(pairs) { for (const [c, r] of pairs) if ((c.goal_rank ?? null) !== r) await patch('currents', c, { goal_rank: r }); }
async function t5Go(el) {
  const pos = +el.dataset.pos, all = goalsOf(pos), g = all.find(c => c.id === el.dataset.id); gpClose(); if (!g) return;
  if (all[0] === g && g.goal_rank === 1) return;
  const prev = all.map(c => [c, c.goal_rank ?? null]);
  try { await t5Ranks([g, ...all.filter(c => c !== g)].map((c, i) => [c, i + 1])); } catch (e) { return; }
  t5Prev = prev; track('goals_top_switch', { circle: pos }); refreshLake();
  toast(`“${g.title}” is your #1 here now`);
  const t = $('#toast'), x = t && $('.tt-x', t); if (x) x.insertAdjacentHTML('beforebegin', '<button class="tt-u" type="button" data-act="t5-undo">Undo</button>');
}
async function t5Undo() { const prev = t5Prev; t5Prev = null; if (!prev) return;
  try { await t5Ranks(prev); } catch (e) { return; } refreshLake(); toast('Back as it was', 1400); }
/* v1.101: three ways to see a circle’s top five, each from point A (where you are) to point B (where you’re going).
   Kumara is what you want; River is what you tell yourself (your thoughts and identity); Lake is how you feel.
   All three use what each goal already holds: Kumara A is “where I am” (a_text) and B the goal itself; River is who I was / who I am
   (a_river / b_river); Lake is the feeling in the way / the feeling of having it (a_lake / b_lake). Words are drafts for Mystic */
const CV_TABS = {
  kumara: { name: 'Kumara', what: 'What I want', art: 'stage/app/img/kumara.webp', ico: 'stage/app/img/kumara.webp', means: 'Your Kumara is what you want: where you are now, and what you’ll have.',
    a: { label: 'Old self', ask: 'Where are you with this today?', get: g => g.a_text, edit: g => `data-act="ab" data-id="${g.id}"` },
    b: { label: 'New self', ask: 'Where are you going with this?', get: g => g.b_text, edit: g => `data-act="ab" data-id="${g.id}"` } },
  river: { name: 'River', what: 'What I tell myself', art: 'img/river.webp', ico: 'img/nav-river.png', means: 'Your river is what you tell yourself: your thoughts, and who you think you are.',
    a: { label: 'Old self', ask: 'What have you been telling yourself?', get: g => String(g.a_river || '').trim() || wasText(wasView(g, (g.circles || [])[0] || 1)), edit: g => `data-act="rl-edit" data-k="river_was" data-id="${g.id}"` },
    b: { label: 'New self', ask: 'What do you tell yourself now?', get: g => g.b_river, edit: g => `data-act="rl-edit" data-k="river" data-id="${g.id}"` } },
  lake: { name: 'Lake', what: 'How I feel', art: 'img/lake.webp', ico: 'img/nav-lake.png', means: 'Your lake is how you feel: the feeling in the way, and the feeling of already having it.',
    a: { label: 'Old self', ask: 'What feeling gets in the way?', get: g => g.a_lake, edit: g => `data-act="rl-edit" data-k="aramuk" data-id="${g.id}"` },
    b: { label: 'New self', ask: 'How does it feel to already have it?', get: g => g.b_lake, edit: g => `data-act="rl-edit" data-k="lake" data-id="${g.id}"` } } };
let cvTab = 'kumara', cvSide = 'b', cvInfo = false, cvOpenInt = false;
/* v1.107: one goal’s card. Its number and name on top (tap to open the goal). Under them, its own Kumara · River · Lake; the one
   chosen shows the whole journey at once: point A, the old self, and point B, the new self, joined by the current between.
   Each side opens its quick edit; an empty side asks its question. Every card remembers its own choice while you’re here */
const cvCardTab = {};
function cvCardBody(g, k) {
  const T = CV_TABS[k] || CV_TABS.kumara;
  const row = s2 => { const Sd = T[s2], v = String(Sd.get(g) || '').trim();
    return `<button type="button" class="cv-pt ${s2}" ${Sd.edit(g)}><i>${s2.toUpperCase()}</i><span><small>${Sd.label}</small><em class="${v ? '' : 'empty'}">${v ? wordWrap(esc(v)) : esc(Sd.ask)}</em></span></button>`; };
  return `<p class="cv-what"><img src="${T.ico}" alt="" width="16" height="16" class="${k === 'kumara' ? 'round' : ''}">${T.what}</p>${row('a')}<span class="cv-between" aria-hidden="true"></span>${row('b')}`;
}
/* v1.109: the circle is a quiet list of your five. Tap one and it opens as a card you can feel: the front is who you’re
   becoming, in full colour; flip it and the back is who you were, in grey mist. Kumara, River and Lake sit on the card */
const cvLine = g => { for (const k of ['kumara', 'river', 'lake']) { const v = String(CV_TABS[k].b.get(g) || '').trim(); if (v) return v; } return ''; };
function cvRow(g, i) {
  const ln = cvLine(g);
  return `<li class="cv-li5" data-id="${g.id}"><button type="button" data-act="cf-open" data-id="${g.id}"><i class="cv-row-art" aria-hidden="true" style="background-image:url(stage/app/img/kumara.webp)"></i><span class="cv-n">${i + 1}</span><span class="cv-row-t"><b>${wordWrap(esc(g.title))}</b></span><span class="cv-go" aria-hidden="true">›</span></button></li>`;
}
let cfId = null, cfSide = 'b', cfHome = 0, cfSkipPop = false;   // v1.131: cfHome is the circle when the card was opened from Home's top five
const CF_BACK = { kumara: 'img/lake.webp', river: 'stage/app/img/kumara.webp', lake: 'stage/app/img/kumara.webp' };
function cfFace(g, k, s) {
  const T = CV_TABS[k] || CV_TABS.kumara, Sd = T[s], v = String(Sd.get(g) || '').trim();
  return `<div class="cf-face ${s}"><i class="cf-art" aria-hidden="true" style="background-image:url(${s === 'b' ? T.art : CF_BACK[k]})"></i><i class="cf-mist" aria-hidden="true"></i>
    <div class="cf-txt"><p class="cf-eb"><i class="cf-ab">${s.toUpperCase()}</i>${Sd.label}</p>
      <div class="cf-ed" data-f="title"><h2 class="cf-name">${wordWrap(esc(g.title))}</h2><button type="button" class="cf-pen" data-act="cf-edit" aria-label="Change the goal"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="m13.5 6.5 4 4"/></svg></button></div>
      <div class="cf-ed" data-f="${CF_F[k][s]}">${v ? `<p class="cf-say">${wordWrap(esc(v))}</p><button type="button" class="cf-pen" data-act="cf-edit" aria-label="Change these words"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="m13.5 6.5 4 4"/></svg></button>` : `<div><p class="cf-ask">${esc(Sd.ask)}</p><button type="button" class="cf-write" data-act="cf-edit">+ Write it</button></div>`}</div>
      <button type="button" class="cf-more" data-act="cv-open" data-id="${g.id}">Everything for this goal ›</button></div></div>`;
}
/* v1.114: what Kumara, River and Lake are, and how they fit, at the top of the card until you close it */
let cfInfoOn = true; try { cfInfoOn = localStorage.getItem('mm-cf-info') !== '0'; } catch (e) {}
const CF_SHORT = { kumara: 'What you want, from where you are to what you’ll&nbsp;have.', river: 'What you tell yourself, from the old story to the&nbsp;new.', lake: 'How you feel, from what’s in the way to already having&nbsp;it.' };
const CF_REL = 'Three ways to see one goal: what you want, what you tell yourself, and how you feel. Each goes from your old self to your new self.';
function cfInfoHtml(k) { const T = CV_TABS[k] || CV_TABS.kumara;
  return `<div class="cf-info"><img src="${T.ico}" alt="" width="64" height="64" class="${k === 'kumara' ? 'round' : ''}"><div><b>${T.name}</b><p>${CF_SHORT[k] || ''}</p></div><button type="button" class="cf-info-x" data-act="cf-info-x" aria-label="Close this note"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>`; }
/* v1.116: each line on the card has a pencil: tap it and the line becomes a field right there, with Save and Cancel; the words move up
   above where the keyboard will be. Tapping anywhere else still flips the card */
const CF_F = { kumara: { a: 'a_text', b: 'b_text' }, river: { a: 'a_river', b: 'b_river' }, lake: { a: 'a_lake', b: 'b_lake' } };
function cfEdit(btn) {
  const ed = btn.closest('.cf-ed'), face = btn.closest('.cf-face'), card = btn.closest('.cf3d'), g = byId(cfId); if (!ed || !face || !card || !g) return;
  const f = ed.dataset.f, k = cvCardTab[g.id] || 'kumara', s = face.classList.contains('a') ? 'a' : 'b';
  const now = f === 'title' ? g.title : String(CV_TABS[k][s].get(g) || '');
  const ask = f === 'title' ? 'Your goal' : CV_TABS[k][s].ask;
  card.classList.add('editing'); ed.classList.add('on');
  ed.innerHTML = `<textarea class="cf-ta" rows="${f === 'title' ? 2 : 3}" placeholder="${esc(ask)}" aria-label="${esc(ask)}">${esc(now)}</textarea><div class="cf-edb"><button type="button" class="cf-cancel" data-act="cf-ed-x">Cancel</button><button type="button" class="cf-save" data-act="cf-ed-ok">Save</button></div>`;
  const ta = $('.cf-ta', ed), fit = () => { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight + 2, 220) + 'px'; }; fit();
  ta.addEventListener('input', fit);
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); cfEdSave(ed); } else if (e.key === 'Escape') cfEdDone(); });
  $$('.cf-edb button', ed).forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));   // the keyboard stays up while they tap Save
  track('cf_edit', { f });
}
function cfEdDone() { const box = $('#cflip'), g = byId(cfId); if (!box || !g) return; const card = $('.cf3d', box), k = cvCardTab[g.id] || 'kumara';
  card.classList.remove('editing'); card.innerHTML = cfFace(g, k, 'b') + cfFace(g, k, 'a');
  if (!CALM()) $$('.cf-txt', card).forEach(t => t.animate && t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 })); }
async function cfEdSave(ed) {
  const g = byId(cfId), ta = $('.cf-ta', ed); if (!g || !ta) return; const f = ed.dataset.f, v = ta.value.replace(/\s+/g, ' ').trim();
  if (f === 'title' && !v) { ta.animate && ta.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 260 }); return; }
  ta.blur(); try { await patch('currents', g, { [f]: v }); } catch (e) { return; }
  cfEdDone(); try { cvRefresh(); } catch (e) {} track('cf_edit_save', { f });
}
function cfCardHtml(g) {
  const gs = goalsOf(cvPos || cfHome).slice(0, 5), i = gs.findIndex(x => x.id === g.id), k = cvCardTab[g.id] || 'kumara';
  return `<div class="cf-stage"><div class="cf-top"><button type="button" class="pill cf-flip${cfSide === 'a' ? ' a' : ''}" data-act="cf-flip"><span class="cf-ico">⟲</span><span class="cf-fl">${cfSide === 'b' ? 'Old self' : 'New self'}</span></button>
    <span class="cf-tr"><button class="cf-i${cfInfoOn ? ' off' : ''}" type="button" data-act="cf-info" aria-label="What are Kumara, River and Lake?">i</button><button class="cf-x" type="button" data-act="cf-close" aria-label="Close"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button></span></div>
    <div class="cf-infow">${cfInfoOn ? cfInfoHtml(k) : ''}</div>
    <div class="cf3d${cfSide === 'a' ? ' flipped' : ''}" data-act="cf-flip">${cfFace(g, k, 'b')}${cfFace(g, k, 'a')}</div>
    <div class="cf-tabs" role="tablist" style="--i:${Object.keys(CV_TABS).indexOf(k)}"><i class="cv-thumb" aria-hidden="true"></i>${Object.entries(CV_TABS).map(([x, T]) => `<button type="button" role="tab" class="cv-ctb${x === k ? ' on' : ''}" data-act="cf-tab" data-k="${x}" aria-selected="${x === k}"><img src="${T.ico}" alt="" width="22" height="22" class="${x === 'kumara' ? 'round' : ''}"><span>${T.name}</span></button>`).join('')}</div></div>`;
}
function cfOpen(id, push = true) {
  const g = byId(id); if (!g || !(cvPos || cfHome)) return;
  let box = $('#cflip');
  if (!box) { box = document.createElement('div'); box.id = 'cflip'; box.className = 'cflip'; document.body.appendChild(box); cfSwipe(box); }
  const cv = cvPos && $('#cview');
  if (cv) ['--c', '--hdr-h', '--nav-h'].forEach(p => box.style.setProperty(p, cv.style.getPropertyValue(p)));
  else { box.style.setProperty('--c', COL[cfHome]); box.style.setProperty('--hdr-h', ((hdr && !hdr.hidden && hdr.offsetHeight) || 64) + 'px'); box.style.setProperty('--nav-h', ((nav && !nav.hidden && nav.offsetHeight) || 84) + 'px'); }
  const was = cfId; cfId = id; if (!was) cfSide = 'b';
  box.innerHTML = `<div class="cf-body">${cfCardHtml(g)}</div>`;
  if (!box.classList.contains('in')) { cfGrow(box, id, true); requestAnimationFrame(() => box.classList.add('in')); if (push) try { history.pushState(cvPos ? { tab: S.tab, cv: cvPos, cf: id } : { tab: S.tab, hcf: id }, ''); } catch (e) {} }
  track('cf_open', { from: cvPos ? 'circle' : 'home' });
}
/* v1.111: the card grows out of the goal you tapped, and goes back into it when you leave */
function cfGrow(box, id, opening) {
  const row = $(`${cvPos ? '#cview' : '#below'} .cv-li5[data-id="${id}"] button`), st = $('.cf-stage', box); if (!row || !st || CALM() || !st.animate) return;
  const a = row.getBoundingClientRect(), b = st.getBoundingClientRect(); if (!b.width || !b.height) return;
  /* v1.112: no stretching: the card is full size all along, and a window opens out from the goal’s row to reveal it */
  const ins = `inset(${Math.max(0, a.top - b.top)}px ${Math.max(0, b.right - a.right)}px ${Math.max(0, b.bottom - a.bottom)}px ${Math.max(0, a.left - b.left)}px round 20px)`;
  const from = { clipPath: ins, opacity: .6 }, to = { clipPath: 'inset(0px 0px 0px 0px round 30px)', opacity: 1 };
  st.animate(opening ? [from, to] : [to, from], { duration: opening ? 600 : 380, easing: opening ? 'cubic-bezier(.2,.85,.2,1)' : 'cubic-bezier(.4,0,.6,1)', fill: opening ? 'none' : 'forwards' });
  $$('.cf-art', st).forEach(x => x.animate(opening ? [{ transform: 'scale(1.12)' }, { transform: 'none' }] : [{ transform: 'none' }, { transform: 'scale(1.06)' }], { duration: opening ? 900 : 380, easing: 'cubic-bezier(.2,.8,.2,1)' }));
  $$('.cf-txt, .cf-tabs, .cf-top', box).forEach((x, i) => x.animate(opening ? [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }] : [{ opacity: 1 }, { opacity: 0 }],
    opening ? { duration: 420, delay: 300 + i * 40, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' } : { duration: 140, fill: 'forwards' }));
}
function cfClose(fromPop) { const box = $('#cflip'); if (!box || !box.classList.contains('in')) return false; if (cfHome && !fromPop) cfSkipPop = true; cfGrow(box, cfId, false); box.classList.remove('in'); cfId = null; cfSide = 'b'; cfHome = 0;
  if (!fromPop) try { history.back(); } catch (e) {} return true; }
function cfRefresh() { const b = $('#cflip .cf-body'), g = cfId && byId(cfId); if (b && g) b.innerHTML = cfCardHtml(g); }
function cfGo(d) {
  const gs = goalsOf(cvPos || cfHome).slice(0, 5), i = gs.findIndex(x => x.id === cfId), n = gs[i + d]; const b = $('#cflip .cf-body');
  if (!n || !b) { b && b.animate && !CALM() && b.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-d * 14}px)` }, { transform: 'translateX(0)' }], { duration: 260 }); return; }
  cfSide = 'b'; cfId = n.id; try { history.replaceState(cvPos ? { tab: S.tab, cv: cvPos, cf: n.id } : { tab: S.tab, hcf: n.id }, ''); } catch (e) {}
  if (CALM()) { b.innerHTML = cfCardHtml(n); return; }
  b.classList.add(d > 0 ? 'cf-outl' : 'cf-outr');
  setTimeout(() => { b.innerHTML = cfCardHtml(n); b.classList.remove('cf-outl', 'cf-outr'); b.classList.add(d > 0 ? 'cf-inr' : 'cf-inl'); requestAnimationFrame(() => requestAnimationFrame(() => b.classList.remove('cf-inr', 'cf-inl'))); }, 200);
}
function cfSwipe(box) {
  let x0 = null, y0 = 0;
  box.addEventListener('touchstart', e => { if (e.touches.length !== 1 || !e.target.closest('.cf-stage')) { x0 = null; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  box.addEventListener('touchend', e => { if (x0 == null) return; const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) { cfSwiped = Date.now(); cfGo(dx < 0 ? 1 : -1); } }, { passive: true });
}
let cfSwiped = 0;
function cvCard(g, i) {
  const k = cvCardTab[g.id] || 'kumara';
  return `<li class="cv-card" data-id="${g.id}" data-k="${k}"><i class="cv-card-art" aria-hidden="true">${Object.entries(CV_TABS).map(([x, T]) => `<b class="${x}${x === k ? ' on' : ''}" style="background-image:url(${T.art})"></b>`).join('')}</i>
    <button type="button" class="cv-card-h" data-act="cv-open" data-id="${g.id}"><span class="cv-n">${i + 1}</span><b class="cv-gname">${wordWrap(esc(g.title))}</b><span class="cv-go" aria-hidden="true">›</span></button>
    <div class="cv-ct" role="tablist" aria-label="See this goal through" style="--i:${Object.keys(CV_TABS).indexOf(k)}"><i class="cv-thumb" aria-hidden="true"></i>${Object.entries(CV_TABS).map(([x, T]) => `<button type="button" role="tab" class="cv-ctb${x === k ? ' on' : ''}" data-act="cv-ctab" data-k="${x}" data-id="${g.id}" aria-selected="${x === k}"><img src="${T.ico}" alt="" width="22" height="22" class="${x === 'kumara' ? 'round' : ''}"><span>${T.name}</span></button>`).join('')}</div>
    <div class="cv-cb">${cvCardBody(g, k)}</div></li>`;
}
try { cvTab = localStorage.getItem('mm-cv-tab') || 'kumara'; cvSide = localStorage.getItem('mm-cv-side') || 'b'; } catch (e) {}
/* the circle’s own full-screen view */
let cvPos = 0;
/* v1.117: each word of the intention glows; tap it and a little card drops down with the goal or goals it carries, each one
   opening its card. A word with no goal yet says how to give it one */
const goalsForQ = (pos, w) => goalsOf(pos).filter(g => (g.qualities || []).some(x => qNorm(x).toLowerCase() === w.toLowerCase()));
function cvIntWords(pos) {
  const q = qualsOf(pos), b = w => { const n = goalsForQ(pos, w).length;
    return `<span class="cv-qlink${n ? '' : ' none'}" role="button" tabindex="0" data-act="cv-qw" data-q="${esc(w)}" data-pos="${pos}">${esc(lowerQ(w))}</span>`; };
  const parts = q.map(b), list = parts.length < 2 ? parts[0] : parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1];
  return `<span class="q-pre">${esc(INTENT_PRE[pos - 1])}</span><span class="q-ws">${list}.</span>`;
}
const Q_NOUN = { happy: 'happiness', content: 'contentment', fulfilled: 'fulfillment', 'at peace': 'peace', 'emotionally regulated': 'emotional regulation',
  loving: 'love', rewarding: 'reward', fun: 'fun', inspirational: 'inspiration', enriching: 'enrichment', capable: 'capability', confident: 'confidence',
  'self-assured': 'self-assurance', trustworthy: 'trust', peaceful: 'peace', alive: 'aliveness', calm: 'calm', free: 'freedom', strong: 'strength', abundant: 'abundance' };
const qNoun = w => Q_NOUN[w.toLowerCase()] || lowerQ(w);
/* v1.118: pick which of a circle’s goals carry a word (a first look at giving goals their words) */
function qTagSheet(pos, w) {
  const gs = goalsOf(pos).slice(0, 5); if (!gs.length) return toast('Add a goal to Circle ' + pos + ' first.');
  const has = g => (g.qualities || []).some(x => qNorm(x).toLowerCase() === w.toLowerCase());
  openSheet(`<p class="eyebrow">Circle ${pos} · ${esc(cname(pos))}</p><h2>Which goals help you be ${esc(lowerQ(w))}?</h2>
    <div class="chips qtag" data-group="qt" style="--c:${COL[pos]}">${gs.map(g => `<button type="button" class="chip${has(g) ? ' on' : ''}" data-act="chip" data-id="${g.id}">${esc(g.title)}</button>`).join('')}</div>${btns()}`,
    async () => { for (const b of $$('[data-group="qt"] .chip', card)) { const g = byId(b.dataset.id); if (!g) continue;
        const keep = (g.qualities || []).filter(x => qNorm(x).toLowerCase() !== w.toLowerCase()), want = b.classList.contains('on');
        if (want !== has(g)) await patch('currents', g, { qualities: want ? [...keep, w] : keep }); }
      track('q_tag', { n: $$('[data-group="qt"] .chip.on', card).length }); setTimeout(() => { try { cvRefresh(); } catch (e) {} try { render(); } catch (e) {} }, 60); });
}
/* v1.119: the word’s menu is the same little menu as the goal picker (#1 ⌄): it opens right off the word, on the top layer, and lists
   the circle’s goals that support it (#n and the name); tap one to go into it. With none, it says so and offers to choose some */
/* v1.120: with nothing linked, the menu becomes a little ad: the word, the goals it could gather, and how it works (draft words) */
/* v1.122: the empty state is a billboard: one big line, one small one, one button */
function qmAd(pos, w, n) {
  const noun = esc(qNoun(w));
  return `<div class="qm-ad"><h3>Turn your goals into <em>${noun}</em>.</h3>
    ${n ? `<button class="qa-go" type="button" data-act="q-tag" data-q="${esc(w)}" data-pos="${pos}">Link goals</button>` : `<p class="qa-n">Add a goal to Circle ${pos} first.</p>`}</div>`;
}
function cvQClose(fromBack) {
  const m = $('body > .gp-menu.qm'); if (!m) return; m.classList.remove('qm'); m.classList.add('qm-out');
  $$('.qm-dim').forEach(d => { d.classList.remove('in'); setTimeout(() => d.parentNode && d.parentNode.removeChild(d), 260); });
  const gone = () => m.parentNode && m.parentNode.removeChild(m);
  if (CALM() || !m.animate) gone(); else m.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-6px)' }], { duration: 170, easing: 'ease-in' }).onfinish = gone;
  $$('.cv-qlink.on').forEach(x => x.classList.remove('on'));
  if (!fromBack && m._back) m._back();
}
function cvQPop(el) {
  const w = el.dataset.q, pos = +el.dataset.pos, open = $('body > .gp-menu.qm');
  if (open) { const same = open.dataset.q === w; cvQClose(); if (same) return; }
  const gs = goalsForQ(pos, w), all = goalsOf(pos).slice(0, 5);
  const m = document.createElement('div'); m.className = 'gp-menu qm'; m.dataset.q = w; m.setAttribute('role', 'listbox');
  m.setAttribute('aria-label', `Circle ${pos} goals that support ${qNoun(w)}`);
  m.classList.toggle('ad', !gs.length);
  m.innerHTML = (gs.length ? `<p class="qm-h">Supports ${esc(qNoun(w))}</p>` : '') + (gs.length
    ? gs.map(g => `<button class="gp-o" type="button" role="option" data-act="q-go" data-id="${g.id}" data-pos="${pos}"><b>#${all.indexOf(g) + 1}</b><span>${esc(g.title)}</span></button>`).join('')
      + `<button class="qm-more" type="button" data-act="q-tag" data-q="${esc(w)}" data-pos="${pos}">Change goals</button>`
    : qmAd(pos, w, all.length));
  const rs = el.getClientRects(), wr = rs[rs.length - 1] || el.getBoundingClientRect(), nav = $('#nav');
  const floor = nav && !nav.hidden ? nav.getBoundingClientRect().top - 8 : innerHeight - 8;
  const wdt = Math.min(300, innerWidth - 16), left = Math.max(8, Math.min(innerWidth - wdt - 8, Math.round(wr.left - 6))), top = Math.round(wr.bottom + 6);
  m.style.top = top + 'px'; m.style.left = left + 'px'; m.style.width = wdt + 'px'; m.style.maxHeight = Math.max(120, floor - top) + 'px';
  document.body.appendChild(m); el.classList.add('on');
  const dim = document.createElement('div'); dim.className = 'qm-dim'; document.body.insertBefore(dim, m);
  requestAnimationFrame(() => dim.classList.add('in'));
  if (!CALM()) {
    m.style.transformOrigin = `${Math.round(wr.left + wr.width / 2 - left)}px 0`;
    /* v1.121: no squash and stretch: it keeps its true shape and simply fades in, settling a few pixels into place */
    m.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.7,.3,1)' });
    [...m.children].forEach((r, i) => r.animate([{ opacity: 0 }, { opacity: 1 }],
      { duration: 240, delay: 40 + i * 40, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards' }));
  }
  m._back = window.mmOv ? window.mmOv(() => cvQClose(true)) : null;
  track('cv_qword', { n: gs.length });
}
/* v1.124: a tap outside only closes the menu; it never reaches what's underneath */
document.addEventListener('click', e => { if ($('body > .gp-menu.qm') && !e.target.closest('.gp-menu.qm, .cv-qlink')) { e.preventDefault(); e.stopPropagation(); cvQClose(); } }, true);
window.addEventListener('scroll', () => { if ($('body > .gp-menu.qm')) cvQClose(); }, { passive: true });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('body > .gp-menu.qm')) { e.preventDefault(); cvQClose(); } });
function cvHtml(pos) {
  const t = intentText(pos), q = qualsOf(pos), col = COL[pos];
  const bar = `<div class="cv-bar"><button class="pill back" type="button" data-act="cv-close">‹ Back</button><span class="pill cv-k"><i style="background:${col}"></i>Circle ${pos} · ${esc(cname(pos))}</span></div>`;
  let h = '';
  if (pos <= 3) {
    /* v1.102: the intention leads on one card (tap it to see and change your words), then the five, seen through Kumara, River or
       Lake. The painting behind is the tab you’re on: misty for point A, in full colour for point B */
    const gs = goalsOf(pos).slice(0, 5), tab = CV_TABS[cvTab] ? cvTab : 'kumara', T = CV_TABS[tab], side = cvSide === 'a' ? 'a' : 'b', Sd = T[side];
    h += `<div class="cv-art b" aria-hidden="true"><i style="background-image:url(img/lake.webp)"></i></div>${bar}
      <div class="cv-introw${cvOpenInt ? ' open' : ''}"><div class="cv-int"><button class="cv-int-t" type="button" data-act="cv-int" aria-expanded="${!!cvOpenInt}"><small>My intention</small><span class="cv-intt">${q.length ? cvIntWords(pos) : t ? wordWrap(esc(t)) : esc(INTENT_PRE[pos - 1]) + '…'}</span><i class="cv-chev" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></i></button>
        <div class="cv-int-more"><div><div class="cv-q">${q.map(x => `<span class="cv-qw">${esc(x)}</span>`).join('')}<button class="cv-qadd" type="button" data-act="q-edit" data-pos="${pos}">${q.length ? 'Change' : '+ Choose your words'}</button></div><p class="cv-note">${INTENT_NOTE[pos - 1]}</p></div></div></div>
        <button class="in-mys" type="button" data-act="talk-circle" data-pos="${pos}" aria-label="Talk your ${esc(cname(pos))} intention through with Mystica"><img src="stage/app/img/mystica-icon-88.webp" alt="" width="34" height="34"></button></div>
      <ol class="cv-gs v5">`;
    h += gs.map((g, i) => cvRow(g, i)).join('');
    for (let i = gs.length; i < 5; i++) h += `<li class="cv-g v3 slot"><button type="button" data-act="new-current" data-circle="${pos}"><span class="cv-n">${i + 1}</span><span class="cv-gb"><span class="cv-add">+ Add a goal</span></span></button></li>`;
    h += `</ol>`;
    if (pos === 3) h += `<button class="cv-mlam" type="button" data-act="mlam">Shape how the world sees you ›</button>`;
  } else if (pos === 4) {
    h += `<div class="cv-art b" aria-hidden="true"><i style="background-image:url(img/lake.webp)"></i></div>${bar}<section class="cv-hero"><p class="cv-eb">My intention</p><h1 class="cv-st">${esc(INTENT_PRE[pos - 1])}…</h1><button class="cv-one${stmtOf(pos) ? '' : ' empty'}" type="button" data-act="st-edit" data-pos="${pos}">${stmtOf(pos) ? esc(stmtOf(pos)) : 'Write it in a sentence'}${ICON.pen}</button><p class="cv-note">${INTENT_NOTE[pos - 1]}</p></section>`;
    h += c45Html(4);
  } else {
    h += `<div class="cv-art b" aria-hidden="true"><i style="background-image:url(stage/app/img/kumara.webp)"></i></div>${bar}<section class="cv-hero"><p class="cv-eb">My intention</p><h1 class="cv-st">${esc(INTENT_PRE[pos - 1])}…</h1><button class="cv-one${stmtOf(pos) ? '' : ' empty'}" type="button" data-act="st-edit" data-pos="${pos}">${stmtOf(pos) ? esc(stmtOf(pos)) : 'Write it in a sentence'}${ICON.pen}</button></section>`;
    h += c45Html(5);
  }
  return h + `<p class="ver">${VERSION}</p>`;
}
/* v1.134: Afterglow shows what’s adding up to it, Kumara what’s flowing from it, the same wherever the circle is shown */
function c45Html(pos) {
  if (pos === 4) {
    const feed = [1, 2, 3].map(p => ({ p, g: goalsOf(p).slice(0, 5) })).filter(x => x.g.length);
    return `<section class="cv-sec glow"><h2>What’s adding up to it</h2><p class="cv-sub">Everything you’re doing in your other circles leaves something behind.</p>
      ${feed.map(x => `<div class="cv-feed" style="--fc:${COL[x.p]}"><small style="--c:${COL[x.p]}"><i></i>${esc(cname(x.p))}</small>${x.g.map(g => `<span>${esc(g.title)}</span>`).join('')}</div>`).join('') || '<p class="cv-sub">Your goals in circles 1 to 3 will show up here.</p>'}</section>`;
  }
  return `<section class="cv-sec"><h2>Flowing from it</h2><p class="cv-sub">Every circle is an expression of your Kumara.</p>
      ${[1, 2, 3, 4].map(p => { const tt = intentText(p); return `<button class="cv-feed link" type="button" data-act="cview" data-pos="${p}" style="--fc:${COL[p]}"><small style="--c:${COL[p]}"><i></i>${esc(cname(p))}</small><span>${tt ? esc(tt) : 'Not set yet'}</span></button>`; }).join('')}</section>`;
}
function cvOpen(pos, push = true) {
  cvPos = pos; let box = $('#cview');
  if (!box) { box = document.createElement('div'); box.id = 'cview'; box.className = 'cview'; document.body.appendChild(box); }
  box.style.setProperty('--c', COL[pos]);
  box.style.setProperty('--hdr-h', ((hdr && !hdr.hidden && hdr.offsetHeight) || 64) + 'px');
  box.style.setProperty('--nav-h', ((nav && !nav.hidden && nav.offsetHeight) || 84) + 'px');
  box.innerHTML = cvHtml(pos); box.scrollTop = 0;
  if (!box.classList.contains('in')) { document.documentElement.classList.add('locked', 'cv-on'); requestAnimationFrame(() => box.classList.add('in')); if (push) try { history.pushState({ tab: S.tab, cv: pos }, ''); } catch (e) {} }
  track('circle_view', { circle: pos });
}
function cvRefresh() { const box = $('#cview'); if (box && box.classList.contains('in')) box.innerHTML = cvHtml(cvPos); cfRefresh(); if ($('#lakecap') && S.circle) $('#lakecap').innerHTML = `<div class="cap-l">${capHtml()}</div>`; }
function cvClose(fromPop) { const box = $('#cview'); if (!box || !box.classList.contains('in')) return false; cfClose(true); box.classList.remove('in'); document.documentElement.classList.remove('locked', 'cv-on'); cvPos = 0;
  if (!fromPop) try { history.back(); } catch (e) {} return true; }
addEventListener('popstate', () => { const st = history.state || {}; if (st.cv && !st.detail) { if (!$('#cview.in')) setTimeout(() => { cvOpen(st.cv, false); if (st.cf) cfOpen(st.cf, false); }, 0); else if (st.cf) { if (!$('#cflip.in')) setTimeout(() => cfOpen(st.cf, false), 0); } else cfClose(true); } else { cvClose(true); if (cfHome && !st.hcf) { cfSkipPop = true; cfClose(true); } } });
/* v1.104: switching tab or side changes only what changes, so the top stays still: the painting crossfades, the thumb slides,
   the badge and the side labels fade across, and the five fade out and rise back in */
function cvSwap(kind) {
  const box = $('#cview'); if (!box || !cvPos) return;
  const tmp = document.createElement('div'); tmp.innerHTML = cvHtml(cvPos);
  const calm = CALM();
  const art = $('.cv-art', box), na = $('.cv-art', tmp);
  if (art && na) {
    art.classList.toggle('a', cvSide === 'a'); art.classList.toggle('b', cvSide !== 'a');
    if (kind === 'tab') { const ni = $('i', na); if (calm) art.replaceChildren(ni); else { ni.classList.add('cv-new'); art.appendChild(ni);
      requestAnimationFrame(() => requestAnimationFrame(() => ni.classList.remove('cv-new')));
      setTimeout(() => [...art.querySelectorAll('i')].slice(0, -1).forEach(x => x.remove()), 750); } }
  }
  const tabs = $('.cv-tabs', box); if (tabs) { tabs.style.setProperty('--i', Object.keys(CV_TABS).indexOf(cvTab));
    $$('.cv-tab', tabs).forEach(b => { const on = b.dataset.k === cvTab; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); }); }
  const fadeSwap = (sel, after) => { const o = $(sel, box), n = $(sel, tmp); if (!o || !n) return;
    if (calm) { o.innerHTML = n.innerHTML; after && after(o, n); return; }
    o.classList.add('cv-out'); setTimeout(() => { o.innerHTML = n.innerHTML; after && after(o, n); o.classList.remove('cv-out'); }, 160); };
  if (kind === 'tab') fadeSwap('.cv-badge');
  { const ab = $('.cv-ab', box); if (ab) { ab.classList.toggle('a', cvSide === 'a'); ab.classList.toggle('b', cvSide !== 'a'); } }
  $$('.cv-abb', box).forEach((b, i) => { const n = $$('.cv-abb', tmp)[i]; if (!n) return; const on = n.classList.contains('on');
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); if (b.innerHTML !== n.innerHTML) { if (calm) b.innerHTML = n.innerHTML; else { b.classList.add('cv-out'); setTimeout(() => { b.innerHTML = n.innerHTML; b.classList.remove('cv-out'); }, 160); } } });
  const ol = $('.cv-gs', box), nl = $('.cv-gs', tmp);
  if (ol && nl) { const oi = $$('li', ol), ni = $$('li', nl);
    if (oi.length !== ni.length) ol.replaceWith(nl);
    else oi.forEach((li, k) => { const n = ni[k]; li.className = n.className; const ov = $('.cv-gv', li), nv = $('.cv-gv', n); if (!ov || !nv) return;
      if (calm) { ov.replaceWith(nv); return; }
      ov.classList.add('cv-out'); setTimeout(() => { nv.classList.add('cv-in'); ov.replaceWith(nv); requestAnimationFrame(() => requestAnimationFrame(() => nv.classList.remove('cv-in'))); }, 170); }); }
}
function qualSheet(pos) {
  const c = circle(pos), on = qualsOf(pos), all = [...new Set([...INTENT_WORDS[pos - 1], ...on])];
  openSheet(`<p class="eyebrow">Circle ${pos} · ${esc(cname(pos))}</p><h2>${esc(INTENT_PRE[pos - 1])}…</h2><p class="lede">Choose up to five words, or add your own.</p>
    <div class="chips" data-group="qual" style="--c:${COL[pos]}">${all.map(f => `<button type="button" class="chip${on.includes(f) ? ' on' : ''}" data-act="qchip" data-v="${esc(f)}">${esc(f)}</button>`).join('')}</div>
    ${field({ name: 'own', ph: 'Another word…', input: true })}${btns()}`,
  async () => { const list = $$('[data-group="qual"] .chip.on', card).map(x => x.dataset.v); const own = one(val('own'));
    if (own) own.split(/,\s*/).forEach(x => { const t = x.charAt(0).toUpperCase() + x.slice(1); if (t && !list.includes(t)) list.push(t); });
    if (!list.length) { toast('Choose at least one word', 1800); return false; }
    await patch('circles', c, { feelings: list.slice(0, 5), updated_at: nowIso() }); setTimeout(cvRefresh, 60); });
}
function stmtSheet(pos) {
  const c = circle(pos);
  openSheet(`<p class="eyebrow">Circle ${pos} · ${esc(cname(pos))}</p><h2>${esc(INTENT_PRE[pos - 1])}…</h2><p class="lede">${pos === 4 ? 'What do you want your life to leave behind?' : 'What is everything in your life adding up to, right now?'}</p>
    ${field({ name: 'st', value: stmtOf(pos), ph: 'In one sentence…', tone: 'lk' })}${btns()}`,
  async () => { const t = one(val('st')); await patch('circles', c, { deep: { ...(c.deep || {}), statement: t }, updated_at: nowIso() }); setTimeout(cvRefresh, 60); });
}
function hdbSheet(g) {
  const pos = (g.circles || [])[0] || 1, q = qualsOf(pos), on = (g.qualities || []).map(qNorm);
  openSheet(`<p class="eyebrow">Circle ${pos} · ${esc(cname(pos))}</p><h2>${esc(g.title)}</h2>
    ${q.length ? `<p class="lede">Which of your words does it move you toward?</p><div class="chips" data-group="gq" style="--c:${COL[pos]}">${q.map(f => `<button type="button" class="chip${on.includes(f) ? ' on' : ''}" data-act="chip" data-v="${esc(f)}">${esc(f)}</button>`).join('')}</div>` : ''}
    ${field({ name: 'have', label: 'Have: what you’ll have', value: g.title, ph: 'I’ve…' })}
    ${field({ name: 'do', label: 'Do: what you’ll do to get there', value: g.practice || '', ph: 'I’m…' })}
    ${field({ name: 'be', label: 'Be: who it makes you', value: g.b_text || '', ph: 'I’m…' })}
    <button class="cv-into" type="button" data-act="cv-into" data-id="${g.id}">Go into this goal ›</button>${btns()}`,
  async () => { const t = one(val('have')); if (!t) return false;
    await patch('currents', g, { title: t, practice: one(val('do')), b_text: one(val('be')), qualities: $$('[data-group="gq"] .chip.on', card).map(x => x.dataset.v) }); setTimeout(cvRefresh, 60); });
}
function mlamSheet() {
  track('mlam_teaser');
  openSheet(`<p class="eyebrow">Circle 3 · how the world sees you</p><h2>You’re already being seen</h2>
    <p class="lede">Your profile, your posts, your website: they’re how people who’ve never met you decide who you are. When you define that on purpose, the right people find you.</p>
    <p class="lede">That’s what <b>Market Like a Mystic</b> is about: five months, January 11 to June 11, finding your Mystic Message and sharing it with the people your work is for.</p>
    <div class="btns"><button class="btn" data-act="close">Not now</button><a class="btn primary" href="https://marketlikeamystic.com/?utm_source=app&utm_medium=circle3" target="_blank" rel="noopener">Learn more</a></div>`);
}

/* v1.129: under Home's top five, what each circle is (Mystic's words) */
const HOME5_SUB = [
  'These goals are how you grow into that person.',
  'These goals are how you’ll build it, at home and at work.',
  'These goals are how you’ll make it.',
  'Everything you’re doing in your other circles is adding up to it.',
  'Your purpose right now, and how it flows into every other circle.'];
/* v1.139: each circle asks its question; the line under it ties the question to the goals below */
const HOME5_Q = ['Who are you becoming?', 'What do you want with your people?', 'What difference are you here to make?', 'What will you leave behind?', 'What’s your purpose right now?'];
function belowHtml() {
  /* v1.97: swiping up on Home brings your top five priorities, whichever circle is showing (the circles live in their own view) */
  const sel = S.circle;
  if (S.tab === 'lake' || !sel) {
    /* v1.128: Home's top five are the selected circle's five, and they change with the circle; nothing else below them */
    if (sel >= 4) return `<section class="sec" style="--c:${COL[sel]}"><p class="home5-k">Circle ${sel} · ${esc(cname(sel))}</p><h2 class="sec-h home5-q">${HOME5_Q[sel - 1]}</h2><div class="home45">${c45Html(sel)}</div><p class="ver">${VERSION}</p></section>`;
    const top = sel ? goalsOf(sel).slice(0, 5) : ranked().slice(0, 5);
    return `<section class="sec"${sel ? ` style="--c:${COL[sel]}"` : ''}>${sel ? `<p class="home5-k">Circle ${sel} · ${esc(cname(sel))}</p><h2 class="sec-h home5-q">${HOME5_Q[sel - 1]}</h2>` : `<h2 class="sec-h">Your top 5</h2>`}
      ${top.length ? `<ol class="cv-gs v5 home5">${top.map((c, i) => `<li class="cv-li5" data-id="${c.id}" style="--c:${sel ? COL[sel] : firstCol(c)}"><button type="button" data-act="${sel ? 'home-cf' : 'open'}" data-id="${c.id}"><i class="cv-row-art" aria-hidden="true" style="background-image:url(stage/app/img/kumara.webp)"></i><span class="cv-n">${i + 1}</span><span class="cv-row-t"><b>${wordWrap(esc(c.title))}</b></span><span class="cv-go" aria-hidden="true">›</span></button></li>`).join('')}</ol>`
        : `<button class="dash" data-act="new-current">+ Start your first current</button>`}
      ${sel && top.length < 5 ? `<button class="dash" data-act="new-current" data-circle="${sel}">+ Add a goal to ${esc(cname(sel))}</button>` : ''}
      <p class="ver">${VERSION}</p></section>`;
  }
  const c = circle(sel), feels = (c && c.feelings) || [], mine = active().filter(x => (x.circles || []).includes(sel)).sort(byGoal);
  /* v1.93.4: no second heading with the circle’s name here: the lake’s pill and the rings already say it */
  return `<section class="sec" style="--c:${COL[sel]}">${goalsHtml(sel)}
    <h2 class="h2">What I want to feel<button class="act" data-act="feelings">${feels.length ? 'Change' : ''}</button></h2>
    <div class="chips feelchips">${feels.map(f => `<button class="chip" data-act="feelings">${esc(f)}</button>`).join('')}<button class="chip add" data-act="feelings">+ ${feels.length ? 'Add' : 'Add a feeling'}</button></div>
    <h2 class="h2">Flowing in ${esc(cname(sel))}<button class="act" data-act="new-current" data-circle="${sel}">+ Add</button></h2>
    ${mine.length ? `<div class="list">${mine.map(x => row(x)).join('')}</div>` : `<button class="dash" data-act="new-current" data-circle="${sel}">+ A current in ${esc(cname(sel))}</button>`}
    <p class="ver">${VERSION}</p></section>`;
}

function rvdLayout(ol) {
  if (!ol) return; const lis = $$('.rvd-i', ol); if (!lis.length) return;
  lis.forEach((li, k) => (li.style.marginTop = k === 5 ? '44px' : ''));
  const n = Math.min(5, lis.length), last = lis[n - 1], z = $('.rvd-zone', ol), bz = $('.rvd-beyond', ol), top = lis[0].offsetTop;
  if (z) { z.style.top = (top - 10) + 'px'; z.style.height = (last.offsetTop + last.offsetHeight - top + 20) + 'px'; }
  if (bz && lis[5]) bz.style.top = (lis[5].offsetTop - 34) + 'px';
}
/* the drag: the held goal follows the finger, the others slide to make room, the frame and the numbers follow the new order, and
   the page scrolls along at the edges. On release it settles into its place and the order is saved */
let rvd = null;
document.addEventListener('pointerdown', e => {
  const h = e.target.closest && e.target.closest('.rvd-h'); if (!h || rvd) return; const li = h.closest('.rvd-i'), ol = li.closest('.rvd'); e.preventDefault();
  const lis = $$('.rvd-i', ol), H = lis.map(x => x.offsetHeight), Y = lis.map(x => x.offsetTop);
  const GAP = lis[1] ? Y[1] - Y[0] - H[0] : 10, G = lis[5] ? Y[5] - Y[4] - H[4] - GAP : 0;
  rvd = { li, ol, lis, H, Y, GAP, G, i0: lis.indexOf(li), order: lis.map((_, k) => k), pid: e.pointerId, cy: e.clientY, sy: window.scrollY, y: e.clientY, raf: 0 };
  li.classList.add('lift'); ol.classList.add('dragging'); try { h.setPointerCapture(e.pointerId); } catch (er) {}
  if (navigator.vibrate) try { navigator.vibrate(8); } catch (er) {}
  const loop = () => { if (!rvd) return; const m = 90, v = rvd.y > innerHeight - m - 70 ? 9 : rvd.y < m + 40 ? -9 : 0; if (v) { window.scrollBy(0, v); rvdMove(); } rvd.raf = requestAnimationFrame(loop); };
  rvd.raf = requestAnimationFrame(loop);
}, { passive: false });
document.addEventListener('pointermove', e => { if (!rvd || e.pointerId !== rvd.pid) return; e.preventDefault(); rvd.y = e.clientY; rvdMove(); }, { passive: false });
function rvdSlots(order, d = rvd) { const out = []; let y = d.Y[0]; order.forEach((k, j) => { if (j === 5) y += d.G; out[k] = y; y += d.H[k] + d.GAP; }); return out; }
function rvdMove() {
  const d = rvd, i = d.i0, want = d.Y[i] + (d.y - d.cy) + (window.scrollY - d.sy), mid = want + d.H[i] / 2;
  const rest = d.order.filter(k => k !== i), cur = rvdSlots(d.order);
  let j = 0; for (const k of rest) { if (cur[k] + d.H[k] / 2 < mid) j++; }
  const order = [...rest.slice(0, j), i, ...rest.slice(j)];
  if (order.join() !== d.order.join()) { d.order = order; if (navigator.vibrate) try { navigator.vibrate(4); } catch (er) {} }
  const slot = rvdSlots(d.order);
  d.lis.forEach((li, k) => { const n = d.order.indexOf(k); $('.cv-n', li).textContent = n + 1; li.classList.toggle('in5', n < 5);
    if (k !== i) li.style.transform = `translateY(${slot[k] - d.Y[k]}px)`; });
  d.li.style.transform = `translateY(${want - d.Y[i]}px) scale(1.03)`;
  const last = d.order[Math.min(5, d.order.length) - 1], z = $('.rvd-zone', d.ol), bz = $('.rvd-beyond', d.ol);
  if (z) z.style.height = (slot[last] + d.H[last] - d.Y[0] + 20) + 'px';
  if (bz && d.order[5] != null) bz.style.top = (slot[d.order[5]] - 34) + 'px';
}
const rvdDrop = e => {
  const d = rvd; if (!d || (e && e.pointerId !== d.pid)) return; rvd = null; cancelAnimationFrame(d.raf);
  const slot = rvdSlots(d.order, d), i = d.i0; d.li.classList.remove('lift'); d.li.classList.add('settle');
  d.li.style.transform = `translateY(${slot[i] - d.Y[i]}px)`;
  setTimeout(() => {
    d.ol.classList.add('still'); d.order.forEach(k => d.ol.appendChild(d.lis[k])); d.lis.forEach(li => { li.style.transform = ''; li.classList.remove('settle'); });
    rvdLayout(d.ol); void d.ol.offsetWidth; d.ol.classList.remove('still', 'dragging');
    const ids = d.order.map(k => d.lis[k].dataset.id); if (d.order.some((k, j) => k !== j)) { track('river_reorder', { circle: +d.ol.dataset.pos }); g5Save(+d.ol.dataset.pos, ids); }
  }, 300);
};
document.addEventListener('pointerup', rvdDrop); document.addEventListener('pointercancel', rvdDrop);
function riverView() {
  const mode = S.riverMode, list = active();
  let body;
  /* a branch sits as high as the highest priority flowing within it */
  const best = c => Math.min(c.priority ?? 999, ...kids(c.id).map(best)), byBest = (a, b) => best(a) - best(b);
  const walk = c => `<div>${row(c)}${kids(c.id).length ? `<div class="kids">${kids(c.id).sort(byBest).map(walk).join('')}</div>` : ''}</div>`;
  if (mode === 'circles' && S.riverCircle >= 4) {
    body = `<div class="rvf45" style="--c:${COL[S.riverCircle]}">${c45Html(S.riverCircle)}</div>`;
  } else if (mode === 'circles' && S.riverCircle) {
    /* v1.141: one circle picked: its goals in order, each with a grip. The top five sit together in a lit frame; drag one in from
       below and the one it replaces slides down out of the frame. What else flows in the circle is listed after, quieter */
    const pos = S.riverCircle, ranked = goalsOf(pos), ids = new Set(ranked.map(c => c.id));
    const more = list.filter(c => (c.circles || []).includes(pos) && !ids.has(c.id)).sort((a, b) => (a.priority ?? 999) - (b.priority ?? 999));
    const grip = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></svg>';
    const item = (c, i) => `<li class="cv-li5 rvd-i${i < 5 ? ' in5' : ''}" data-id="${c.id}"${i === 5 ? ' style="margin-top:44px"' : ''}><button type="button" data-act="open" data-id="${c.id}"><i class="cv-row-art" aria-hidden="true" style="background-image:url(stage/app/img/kumara.webp)"></i><span class="cv-n">${i + 1}</span><span class="cv-row-t"><b>${wordWrap(esc(c.title))}</b>${c.priority ? `<small class="rvf-p">Overall #${c.priority}</small>` : ''}</span></button><span class="rvd-h" aria-hidden="true">${grip}</span></li>`;
    body = ranked.length ? `<div class="rvd-wrap" style="--c:${COL[pos]}"><p class="rvd-k"><span>✦</span> Your top 5</p>
      <ol class="rvd" data-pos="${pos}"><i class="rvd-zone" aria-hidden="true"></i>${ranked.length > 5 ? '<i class="rvd-beyond" aria-hidden="true">Beyond your top 5</i>' : ''}${ranked.map(item).join('')}</ol></div>`
      : `<button class="dash" data-act="new-current" data-circle="${pos}">+ A goal in ${esc(cname(pos))}</button>`;
    setTimeout(() => rvdLayout($('.rvd')), 0);
    if (more.length) body += `<h2 class="h2 rvd-more">Also flowing in ${esc(cname(pos))}</h2><div class="list">${more.map(c => row(c)).join('')}</div>`;
  } else if (mode === 'circles') {
    /* each circle in turn: its number, its vision’s headline (or an invitation to write one), then what flows in it */
    const tops = list.filter(isTop);
    body = [1, 2, 3, 4, 5].map(pos => {
      /* the circle’s statement, the same one the Lake shows: its headline (who I am), else who I am, else the river scene */
      const c = circle(pos) || {}, hl = ((c.deep || {}).headline || {}).text, v = (hl || c.vision_lake || c.vision_river || c.vision || '').trim();
      const head = v ? (hl || c.vision_lake ? v : (v.split(/(?<=[.!?])\s/)[0] || v)).slice(0, 240) : '';
      const mine = tops.filter(x => (x.circles || [])[0] === pos).sort((a, b) => byGoal(a, b) && (a.goal_rank != null || b.goal_rank != null) ? byGoal(a, b) : byBest(a, b));   // ranked goals first, in their order
      return `<div class="rc" style="--c:${COL[pos]}"><div class="rc-h"><span class="rc-n">${pos}</span><b>${esc(cname(pos))}</b><button class="act" data-act="new-current" data-circle="${pos}">+ Add</button></div>
        ${head ? `<button class="rc-v" data-act="vision" data-pos="${pos}">${esc(head)}</button>`
          : `<button class="rc-v empty" data-act="vision" data-pos="${pos}"><span class="plus">+</span>Write your ${esc(cname(pos))} vision</button>`}
        ${mine.length ? `<div class="list tree">${mine.map(walk).join('')}</div>` : ''}</div>`; }).join('');
    const loose = tops.filter(x => !(x.circles || []).length).sort(byBest);
    if (loose.length) body += `<h2 class="h2">Not in a circle yet</h2><div class="list tree">${loose.map(walk).join('')}</div>`;
  } else {
    /* the top five priorities in order, each with everything nested in it; then all the rest, quieter */
    const five = list.filter(c => c.priority >= 1 && c.priority <= 5).sort((a, b) => a.priority - b.priority);
    const shown = new Set(), mark = c => { shown.add(c.id); kids(c.id).forEach(mark); };
    five.forEach(mark);
    body = sharedHtml() + apprHtml() + five.map(c => `<div class="rc" style="--c:${COL[(c.circles || [])[0]] || '#e0458f'}"><div class="rc-h"><span class="rc-n">${c.priority}</span><b>Priority ${c.priority}</b></div>
      <div class="list tree">${walk(c)}</div></div>`).join('');
    const rest = list.filter(c => !shown.has(c.id)), inRest = new Set(rest.map(c => c.id));
    const walkR = c => { const k = kids(c.id).filter(x => inRest.has(x.id)).sort(byBest);
      return `<div>${row(c)}${k.length ? `<div class="kids">${k.map(walkR).join('')}</div>` : ''}</div>`; };
    const roots = rest.filter(c => !c.parent_id || !inRest.has(c.parent_id)).sort(byBest);
    if (roots.length) body += `<h2 class="h2">Everything else</h2><p class="sec-sub" style="margin-top:-6px">Still flowing, at a lower level of importance.</p><div class="list tree rest">${roots.map(walkR).join('')}</div>`;
  }
  if (false) {
    const t = today(), m = ymd(addDays(new Date(), 31)), q = ymd(addDays(new Date(), 92));
    const groups = [['Past the date', c => c.target_date && c.target_date < t], ['This month', c => c.target_date && c.target_date >= t && c.target_date <= m],
      ['The next three months', c => c.target_date && c.target_date > m && c.target_date <= q], ['Later', c => c.target_date && c.target_date > q], ['No date yet', c => !c.target_date]];
    body = groups.map(([n, f]) => { const g = list.filter(f).sort((a, b) => String(a.target_date).localeCompare(String(b.target_date)) || (a.priority ?? 999) - (b.priority ?? 999));
      return g.length ? `<h2 class="h2">${n}</h2><div class="list">${g.map(c => row(c)).join('')}</div>` : ''; }).join('');
  }
  const arrived = S.currents.filter(c => c.status === 'complete');
  const empty = !S.currents.length && !(S.approvals || []).some(a => a.status === 'waiting' || a.status === 'notes' || a.status === 'later') && !(S.shared || []).length;
  if (empty) return `<div><header class="phead" style="background-position:15% 58%"><div class="ttl"><p class="pk">Your River</p><h1>The River</h1><p>Everything you’re working toward, flowing from where you are to where you want to&nbsp;be.</p></div></header>
    <section class="sec">${sellHtml({ line: 'Your River holds what you want, in the order it matters. Start with one thing you’d love to&nbsp;have.' })}</section></div>`;
  return `<div><header class="phead" style="background-position:15% 58%"><div class="ttl"><p class="pk">Your River</p><h1>The River</h1><p>${mode === 'circles' ? 'Everything you’re working toward, circle by&nbsp;circle.' : 'Everything you’re working toward, by what matters&nbsp;most.'}</p></div></header>
    <section class="sec"><div class="seg seg-sl" data-i="${S.segFrom ?? (mode === 'circles' ? 0 : 1)}"><i class="seg-thumb" aria-hidden="true"></i><button class="${mode === 'circles' ? 'on' : ''}" data-act="river-mode" data-mode="circles">Circles</button><button class="${mode !== 'circles' ? 'on' : ''}" data-act="river-mode" data-mode="nested">Priorities</button></div>
    ${mode === 'circles' ? `<div class="rvc2${S.rvcJust ? ' just' : ''}" role="group" aria-label="Show one circle">${[1, 2, 3, 4, 5].map(p => `<button type="button" class="ring${S.riverCircle === p ? ' sel' : ''}" data-act="river-circle" data-pos="${p}" style="--c:${COL[p]}" aria-pressed="${S.riverCircle === p}"><span class="o">${p}</span><b>${esc(cname(p))}</b></button>`).join('')}</div>${S.riverCircle ? `<p class="rvc-note">${S.riverCircle < 4 ? `Everything in ${esc(cname(S.riverCircle))}, in its order. ` : ''}Tap ${esc(cname(S.riverCircle))} again to see all five circles.</p>` : ''}` : ''}
    <div class="rv-body${S.segFrom != null ? ' swap ' + (mode === 'circles' ? 'from-r' : 'from-l') : ''}">${body || '<p class="empty-note">Nothing in the river yet.</p>'}</div>
    <button class="dash" style="margin-top:14px" data-act="new-current">+ A new current</button>
    ${arrived.length ? `<h2 class="h2">Arrived</h2><div class="list">${arrived.map(c => row(c, { sub: false })).join('')}</div>` : ''}</section></div>`;
}

/* ---------- needs your approval: things the assistant sends (a video, a draft) wait at the top of Priorities until decided.
   Only rows in the approvals table for this person show, so for everyone else there is nothing at all.
   Once decided they stay findable: sent back with notes, they wait in their own short list, and every one shows on its current ---------- */
async function attLoad(data) {
  if (store.kind !== 'cloud') { S.attachOK = true; return data.current_attachments || []; }
  try { const { data: rows, error } = await client.from('current_attachments').select('*'); S.attachOK = !error; return error ? [] : rows || []; }
  catch (e) { S.attachOK = false; return []; }
}
async function apprLoad(data) {
  if (store.kind !== 'cloud') return data.approvals || [];
  try { const { data: rows, error } = await client.from('approvals').select('*').order('created_at', { ascending: false }); return error ? [] : rows || []; }
  catch (e) { return []; }
}
const apprIcon = k => k === 'doc'
  ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/></svg>'
  : '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';
const APPR_STATE = { waiting: 'Waiting for your approval', notes: 'Notes sent · waiting for changes', approved: 'Good to publish' };
const apprName = a => a.title || (a.kind === 'doc' ? 'A draft' : 'A video');
const apprTag = a => a.tag || ({ doc: 'Draft', video: 'Video', mystica: 'Note to Mystica' })[a.kind] || 'For you';   // what kind of thing it is, at a glance
const apprFields = a => (Array.isArray(a.fields) && a.fields.length ? a.fields : null);   // text to copy into another tool (Suno, ManyChat…)
const apprSent = () => (S.approvals || []).filter(a => a.status === 'notes').sort((x, y) => String(y.decided_at || y.created_at).localeCompare(String(x.decided_at || x.created_at)));
function apprRow(a, sub) { const c = a.current_id && byId(a.current_id), n = (apprOpts(a) || []).length; if (!sub && !c && n) sub = `${n} versions to choose from`;
  const what = sub || a.ask || (c && c.title);
  return `<button class="ap-row" data-appr="open" data-id="${a.id}"><span class="ap-ic">${apprIcon(a.kind)}</span><span class="t"><span class="ap-tag">${esc(apprTag(a))}</span>${esc(apprName(a))}${what ? `<small>${esc(what)}</small>` : ''}</span><span class="chev">›</span></button>`; }
function apprHtml() {
  const list = (S.approvals || []).filter(a => a.status === 'waiting'), sent = apprSent(), later = (S.approvals || []).filter(a => a.status === 'later').length;
  if (!list.length && !sent.length && !later) return '';
  return `<div class="ap-group"><div class="rb-entry"><span><b>${list.length}/${RB_MAX}</b> waiting${later ? ` · ${later} for later` : ''}</span><button type="button" class="rb-entry-go" data-rb="open">Board view ›</button></div>${rbOverHtml(list.length)}
    ${list.length ? `<h2 class="h2">Needs your approval</h2><div class="list">${list.map(a => apprRow(a)).join('')}</div>` : ''}
    ${sent.length ? `<button class="ap-sent" data-appr="sent"><span>Sent back with notes</span><b>${sent.length}</b><span class="chev">›</span></button>` : ''}</div>`;
}
function apprSentSheet() {
  const sent = apprSent();
  openSheet(`<div class="ap"><p class="eyebrow">Sent back with notes</p><h2>Waiting for changes</h2><p class="lede">I’m working on these. Each one is also on its current.</p></div>
    <div class="list">${sent.map(a => apprRow(a, 'Your notes are with me; a new version comes back here')).join('') || '<p class="empty-note">Nothing waiting.</p>'}</div>
    <div class="btns"><button class="btn primary" data-act="close">Done</button></div>`, null, { roomy: true });
}
const apprOpts = a => (Array.isArray(a.options) && a.options.length ? a.options : null);
async function apprSrc(a, k) {
  const o = k != null && apprOpts(a) ? apprOpts(a)[+k] : null, p = o ? o.media_path : a.media_path;
  if (store.kind !== 'cloud') return p || a.url || '';
  return signedSrc('review', p);
}
function apprOptPane(a, k) { const o = apprOpts(a)[k];
  return `${attTile({ kind: 'video', src: `appr:${a.id}#${k}`, big: true, title: `${apprName(a)}, ${o.key}` })}${o.note ? `<p class="ap-optn">${esc(o.note)}</p>` : ''}`; }
function apprSheet(a) {
  const c = a.current_id && byId(a.current_id), doc = a.kind === 'doc', st = a.status || 'waiting', opts = apprOpts(a);
  let k = opts ? Math.max(0, opts.findIndex(o => o.key === a.choice)) : 0;
  const okText = () => opts ? (st === 'approved' && opts[k].key === a.choice ? `Still ${opts[k].key}` : `Choose ${opts[k].key}`) : (st === 'approved' ? 'Still good to publish' : 'Good to publish');
  const flds = apprFields(a);
  openSheet(`<div class="ap"><p class="eyebrow"><span class="ap-tag">${esc(apprTag(a))}</span>${st === 'waiting' ? 'Needs your approval' : APPR_STATE[st] || ''}</p><h2>${esc(a.title || '')}</h2>${a.ask ? `<p class="ap-ask">${esc(a.ask)}</p>` : ''}${c ? `<button class="ap-cur" data-act="open" data-id="${c.id}">${esc(c.title)} ›</button>` : ''}</div>
    ${flds ? `<div class="ap-flds">${flds.map((f, i) => `<div class="ap-fld"><div class="ap-fh"><b>${esc(f.label || '')}</b><button type="button" class="ap-copy" data-copy="${i}">Copy</button></div><pre>${esc(f.text || '')}</pre></div>`).join('')}</div>`
      : doc ? `<a class="btn primary ap-open" href="${esc(a.url || '#')}" target="_blank" rel="noopener">Open the draft</a>`
      : `${opts ? `<div class="ap-opts" role="radiogroup" aria-label="Versions">${opts.map((o, i) => `<button type="button" class="ap-opt${i === k ? ' on' : ''}" role="radio" aria-checked="${i === k}" data-opt="${i}"><b>${esc(o.key)}</b><span>${esc(o.label || '')}</span></button>`).join('')}</div>
    <div class="ap-optv">${apprOptPane(a, k)}</div>` : attTile({ kind: 'video', src: 'appr:' + a.id, big: true, title: apprName(a) })}
    ${field({ name: 'caption', label: 'Caption', ph: 'The words that go with it', value: a.caption || '', tall: true })}`}
    <button class="btn primary ap-ok" data-appr="ok" data-id="${a.id}">${okText()}</button>
    ${field({ name: 'notes', label: st === 'notes' ? 'Your notes' : 'Notes', ph: 'What would you change?', value: a.notes || '', tall: true })}
    <div class="btns"><button class="btn ap-back" data-act="close">Back</button><button class="btn" data-appr="notes" data-id="${a.id}">${st === 'notes' ? 'Send new notes' : 'Send notes'}</button></div>
    <button type="button" class="ap-del" data-appr="del" data-id="${a.id}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/></svg>Remove from my River</button>`);
  $$('[data-appr]', card).forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));   // keep the keyboard up while typing
  const cap = $('[name="caption"]', card);
  if (cap) { let t; const save = () => { clearTimeout(t); const v = cap.value.trim(); if (v !== (a.caption || '')) patch('approvals', a, { caption: v }).catch(() => {}); };
    cap.addEventListener('input', () => { clearTimeout(t); t = setTimeout(save, 900); }); cap.addEventListener('blur', save); }
  if (opts) $$('.ap-opt', card).forEach(b => b.addEventListener('click', () => { const i = +b.dataset.opt; if (i === k) return; k = i;
    $$('.ap-opt', card).forEach(x => { const on = +x.dataset.opt === k; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
    const v = $('.ap-optv', card); v.innerHTML = apprOptPane(a, k); v.classList.remove('in'); void v.offsetWidth; v.classList.add('in'); attPaint(v);
    $('.ap-ok', card).textContent = okText(); card.dataset.choice = opts[k].key; }));
  if (opts) card.dataset.choice = opts[k].key; else delete card.dataset.choice;
  if (flds) $$('.ap-copy', card).forEach(b => b.addEventListener('click', async () => { const f = flds[+b.dataset.copy];
    try { await navigator.clipboard.writeText(f.text || ''); } catch (e) { const r = document.createRange(); r.selectNodeContents(b.closest('.ap-fld').querySelector('pre')); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); document.execCommand('copy'); sel.removeAllRanges(); }
    $$('.ap-copy', card).forEach(x => { x.classList.remove('done'); x.textContent = 'Copy'; }); b.classList.add('done'); b.textContent = 'Copied'; }));
  attPaint(card);
}
/* v1.146: remove an item, with a gentle “let it float away?” check first. It closes (kept in the record), never deleted. */
function apprDelAsk(a) {
  const d = document.createElement('div'); d.className = 'ap-dl';
  d.innerHTML = `<div class="ap-dl-card" role="alertdialog" aria-modal="true" aria-labelledby="ap-dl-t">
    <div class="ap-dl-river" aria-hidden="true"><span class="w w1"></span><span class="w w2"></span><span class="w w3"></span><span class="boat">${apprIcon(a.kind)}</span></div>
    <h2 id="ap-dl-t">Let this one float away?</h2><p><b>${esc(apprName(a))}</b> leaves your River. I’ll keep a note of it, so nothing is lost.</p>
    <div class="ap-dl-btns"><button type="button" class="btn" data-dl="keep">Keep it</button><button type="button" class="btn primary" data-dl="go">Let it go</button></div></div>`;
  document.body.appendChild(d); requestAnimationFrame(() => d.classList.add('in'));
  const close = () => { d.classList.remove('in'); setTimeout(() => d.remove(), 300); };
  d.addEventListener('click', async e => {
    const b = e.target.closest('[data-dl]'); if (!b) { if (e.target === d) close(); return; }
    if (b.dataset.dl === 'keep') return close();
    b.disabled = true; d.classList.add('going');
    try { await patch('approvals', a, { status: 'closed', decided_at: nowIso(), notes: ((a.notes || '') + (a.notes ? ' — ' : '') + 'Removed by you from the River.') }); } catch (err) { b.disabled = false; d.classList.remove('going'); return; }
    setTimeout(() => { close(); closeSheet(); render(); toast('Floated away. Your River is a little lighter.'); }, 900);
  });
  setTimeout(() => $('[data-dl="keep"]', d)?.focus(), 60);
}
async function apprDecide(a, status) {
  const notes = smart(val('notes')).trim(), cap = $('[name="caption"]', card);
  if (status === 'notes' && !notes) return need('notes', 'Write a note first.');
  const ch = { status, decided_at: nowIso() }; if (notes) ch.notes = notes; if (cap) ch.caption = cap.value.trim();
  if (apprOpts(a) && card.dataset.choice) ch.choice = card.dataset.choice;   // with notes it records the one he was looking at
  try { await patch('approvals', a, ch); } catch (e) { return; }   // the row stays in S.approvals with its new status, so it stays findable
  if (status === 'notes') { closeSheet(true); render(); apprSheet(a); toast('Notes sent. It stays here, under Notes sent, while I work on it.'); return; }
  closeSheet(); render(); toast(status === 'approved' ? (ch.choice ? `${ch.choice} it is. I’ll take it from here.` : 'Good to publish. I’ll take it from here.') : 'Notes sent. You’ll find it under Sent back with notes.');
}
document.addEventListener('click', e => {
  const el = e.target.closest('[data-appr]');
  if (el) { if (el.dataset.appr === 'sent') return apprSentSheet();
    const a = (S.approvals || []).find(x => x.id === el.dataset.id); if (!a) return;
    if (el.dataset.appr === 'open') return apprSheet(a);
    if (el.dataset.appr === 'del') return apprDelAsk(a);
    if (el.disabled) return; el.disabled = true;
    return apprDecide(a, el.dataset.appr === 'ok' ? 'approved' : 'notes').finally(() => { el.disabled = false; }); }
});

/* ---------- v1.149: the River as a board. Five things waiting at most (it's a game); everything else has a place:
   Later (the backlog), Waiting (the five), Notes sent (with me, being changed) and Done (approved, or let go, in the last two weeks).
   Drag a card between columns on a computer; on a phone, Move opens a short menu. Moving one to Later frees a place ---------- */
const RB_COLS = [['later', 'Later', 'For another day. Moving one here frees a place.'], ['waiting', 'Waiting', 'Your five. Look at these first.'], ['notes', 'Notes sent', 'With me, being changed.'], ['done', 'Done', 'Approved or let go, the last two weeks.']];
const RB_MAX = 5;
const rbCol = a => a.status === 'approved' || a.status === 'closed' ? 'done' : (a.status || 'waiting');
const rbWhen = a => a.decided_at || a.created_at;
function rbList(col) {
  const since = Date.now() - 14 * 864e5;
  return (S.approvals || []).filter(a => rbCol(a) === col && (col !== 'done' || new Date(rbWhen(a)).getTime() > since))
    .sort((x, y) => String(col === 'waiting' ? x.created_at : rbWhen(y)).localeCompare(String(col === 'waiting' ? y.created_at : rbWhen(x))));
}
const rbWaiting = () => (S.approvals || []).filter(a => a.status === 'waiting');
function rbOverHtml(n = rbWaiting().length) {
  if (n <= RB_MAX) return '';
  return `<div class="rb-alert" role="alert"><b>${n} waiting. Your River holds ${RB_MAX}.</b><span>Move ${n - RB_MAX === 1 ? 'one' : n - RB_MAX} to Later, or decide on ${n - RB_MAX === 1 ? 'one' : 'some'}, to bring it back to ${RB_MAX}.</span></div>`;
}
function rbCard(a) {
  const c = a.current_id && byId(a.current_id), col = rbCol(a), d = rbWhen(a);
  const when = d ? new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(d)) : '';
  return `<div class="rb-card${a.status === 'closed' ? ' closed' : ''}" draggable="true" data-id="${a.id}"><button type="button" class="rb-open" data-rb="item" data-id="${a.id}">
    <span class="ap-tag">${esc(apprTag(a))}</span><b>${esc(apprName(a))}</b>${c ? `<small>${esc(c.title)}</small>` : a.ask ? `<small>${esc(a.ask)}</small>` : ''}
    <span class="rb-meta">${a.status === 'closed' ? 'Let go' : a.status === 'approved' ? 'Approved' : ''}${when ? `${a.status === 'closed' || a.status === 'approved' ? ' · ' : ''}${when}` : ''}</span></button>
    <button type="button" class="rb-move" data-rb="move" data-id="${a.id}" aria-label="Move ${esc(apprName(a))}">Move</button></div>`;
}
function rbHtml() {
  const n = rbWaiting().length;
  return `<div class="rb-top"><button type="button" class="pill back rb-x" data-rb="close">‹ Back</button><div class="rb-ttl"><p class="pk">Your River</p><h2>The board</h2></div><span class="rb-score${n > RB_MAX ? ' over' : ''}" aria-label="${n} of ${RB_MAX} waiting">${n}/${RB_MAX}</span></div>
    <p class="rb-lede">Never more than five things waiting. Everything else has a place.</p>${rbOverHtml(n)}
    <div class="rb-cols">${RB_COLS.map(([k, name, sub]) => { const list = rbList(k), over = k === 'waiting' && list.length > RB_MAX;
      return `<section class="rb-col${over ? ' over' : ''}" data-col="${k}"><header><b>${name}</b><span class="rb-n">${k === 'waiting' ? `${list.length}/${RB_MAX}` : list.length}</span><small>${sub}</small></header>
        <div class="rb-drop">${list.map(rbCard).join('') || `<p class="rb-empty">${k === 'waiting' ? 'Nothing waiting. Lovely.' : 'Nothing here.'}</p>`}${k === 'waiting' && list.length < RB_MAX && list.length ? `<p class="rb-free">${RB_MAX - list.length} free ${RB_MAX - list.length === 1 ? 'place' : 'places'}</p>` : ''}</div></section>`; }).join('')}</div>`;
}
let rbPop = null;
function rbOpen() {
  if ($('.rb')) return; track('river_board_open');
  const d = document.createElement('div'); d.className = 'rb'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'The River board');
  d.innerHTML = rbHtml(); document.body.appendChild(d); document.documentElement.classList.add('rb-on');
  requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('in')));
  rbPop = ovOpen(() => { rbPop = null; rbClose(true); });
  const w = $('.rb-col[data-col="waiting"]', d); if (w && innerWidth < 760) $('.rb-cols', d).scrollLeft = w.offsetLeft - 16;
}
function rbPaint() { const d = $('.rb'); if (!d) return; const cols = $('.rb-cols', d), x = cols ? cols.scrollLeft : 0; d.innerHTML = rbHtml(); const c2 = $('.rb-cols', d); if (c2) c2.scrollLeft = x; }
function rbClose(fromPop) { const d = $('.rb'); if (!d) return; if (!fromPop && rbPop) { const p = rbPop; rbPop = null; p(); }
  document.documentElement.classList.remove('rb-on'); d.classList.remove('in'); setTimeout(() => d.remove(), 320); render(); }
async function rbMove(a, col) {
  if (!a || rbCol(a) === col) return;
  const status = col === 'done' ? 'approved' : col, ch = { status, decided_at: col === 'waiting' ? null : nowIso() };
  const was = rbCol(a);
  try { await patch('approvals', a, ch); } catch (e) { return; }
  track('river_board_move', { from: was, to: col });
  rbPaint(); if (!$('.rb')) render();
  const n = rbWaiting().length;
  toast(col === 'later' ? (was === 'waiting' ? (n >= RB_MAX ? `Moved to Later. Still ${n} waiting.` : `Moved to Later. ${RB_MAX - n} free ${RB_MAX - n === 1 ? 'place' : 'places'} in your five.`) : 'Moved to Later.')
    : col === 'waiting' ? (n > RB_MAX ? `That makes ${n}. Your River holds ${RB_MAX}: move one to Later.` : `Waiting: ${n} of ${RB_MAX}.`)
    : col === 'notes' ? 'Moved to Notes sent.' : 'Done. Nicely played.');
}
function rbMoveMenu(a, btn) {
  $$('.rb-menu').forEach(m => m.remove());
  const m = document.createElement('div'); m.className = 'rb-menu'; m.setAttribute('role', 'menu');
  const here = rbCol(a), n = rbWaiting().length;
  m.innerHTML = `<p>Move to</p>${RB_COLS.filter(([k]) => k !== here).map(([k, name]) => `<button type="button" role="menuitem" data-rbto="${k}">${name}${k === 'waiting' ? `<small>${n >= RB_MAX ? `Full: ${n}/${RB_MAX}` : `${n}/${RB_MAX}`}</small>` : ''}</button>`).join('')}<button type="button" class="rb-menu-x" data-rbto="">Cancel</button>`;
  document.body.appendChild(m);
  const r = btn.getBoundingClientRect(), mh = m.offsetHeight, top = r.bottom + 6 + mh > innerHeight - 10 ? r.top - 6 - mh : r.bottom + 6;
  m.style.top = Math.max(10, top) + 'px'; m.style.left = Math.max(10, Math.min(innerWidth - m.offsetWidth - 10, r.right - m.offsetWidth)) + 'px';
  requestAnimationFrame(() => m.classList.add('in'));
  const off = e => { if (!m.contains(e.target)) { m.remove(); document.removeEventListener('pointerdown', off, true); } };
  setTimeout(() => document.addEventListener('pointerdown', off, true), 0);
  m.addEventListener('click', e => { const b = e.target.closest('[data-rbto]'); if (!b) return; m.remove(); document.removeEventListener('pointerdown', off, true); if (b.dataset.rbto) rbMove(a, b.dataset.rbto); });
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-rb]'); if (!b) return; const k = b.dataset.rb, a = b.dataset.id && (S.approvals || []).find(x => x.id === b.dataset.id);
  if (k === 'open') return rbOpen();
  if (k === 'close') return rbClose();
  if (k === 'item' && a) return apprSheet(a);
  if (k === 'move' && a) return rbMoveMenu(a, b);
});
/* a computer: drag a card onto a column */
document.addEventListener('dragstart', e => { const c = e.target.closest && e.target.closest('.rb-card'); if (!c) return; e.dataTransfer.setData('text/plain', c.dataset.id); e.dataTransfer.effectAllowed = 'move'; c.classList.add('dragging'); });
document.addEventListener('dragend', e => { const c = e.target.closest && e.target.closest('.rb-card'); if (c) c.classList.remove('dragging'); $$('.rb-col.hover').forEach(x => x.classList.remove('hover')); });
document.addEventListener('dragover', e => { const col = e.target.closest && e.target.closest('.rb-col'); if (!col) return; e.preventDefault(); $$('.rb-col.hover').forEach(x => x !== col && x.classList.remove('hover')); col.classList.add('hover'); });
document.addEventListener('drop', e => { const col = e.target.closest && e.target.closest('.rb-col'); if (!col) return; e.preventDefault(); col.classList.remove('hover');
  const a = (S.approvals || []).find(x => x.id === e.dataTransfer.getData('text/plain')); if (a) rbMove(a, col.dataset.col); });

/* ---------- attachments: every current can hold videos, photos, files and links. Uploads go to a private bucket, one folder per person;
   a video plays full screen when tapped. Until the attachments table exists (supabase/033), uploads say so and links still work ---------- */
const ATT_MAX = 50 * 1024 * 1024;
const attOf = id => (S.current_attachments || []).filter(x => x.current_id === id).sort((x, y) => (x.position || 0) - (y.position || 0) || String(x.created_at).localeCompare(String(y.created_at)));
const attKind = mime => /^video\//.test(mime) ? 'video' : /^image\//.test(mime) ? 'image' : 'file';
const attSize = n => !n ? '' : n > 1e9 ? (n / 1e9).toFixed(1) + ' GB' : n > 1e6 ? Math.round(n / 1e6) + ' MB' : Math.max(1, Math.round(n / 1e3)) + ' KB';
/* a pasted link that can play inside the app: a video file, YouTube, Vimeo, Loom, or a Google Drive file */
function playable(url) {
  let u; try { u = new URL(url); } catch (e) { return null; }
  const h = u.hostname.replace(/^www\.|^m\./, ''), p = u.pathname;
  if (/\.(mp4|m4v|mov|webm)$/i.test(p)) return { kind: 'video', src: url, label: 'Video' };
  let id = h === 'youtu.be' ? p.slice(1) : h.endsWith('youtube.com') ? (u.searchParams.get('v') || (p.match(/^\/(?:shorts|embed|live)\/([\w-]+)/) || [])[1]) : '';
  if (id) return { kind: 'embed', src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`, label: 'YouTube video' };
  if (h.endsWith('vimeo.com') && (id = (p.match(/\/(\d{5,})/) || [])[1])) return { kind: 'embed', src: `https://player.vimeo.com/video/${id}?autoplay=1&playsinline=1`, label: 'Vimeo video' };
  if (h.endsWith('loom.com') && (id = (p.match(/\/share\/(\w+)/) || [])[1])) return { kind: 'embed', src: `https://www.loom.com/embed/${id}?autoplay=1`, label: 'Loom video' };
  if (h === 'drive.google.com' && (id = (p.match(/\/file\/d\/([\w-]+)/) || [])[1])) return { kind: 'embed', src: `https://drive.google.com/file/d/${id}/preview`, label: 'Google Drive', open: url };
  return null;
}
const signedCache = {};
async function signedSrc(bucket, path) {
  const k = bucket + '/' + path, hit = signedCache[k]; if (hit && hit.until > Date.now()) return hit.url;
  const { data, error } = await client.storage.from(bucket).createSignedUrl(path, 60 * 60 * 2); if (error) throw error;
  signedCache[k] = { url: data.signedUrl, until: Date.now() + 60 * 60 * 1000 }; return data.signedUrl;
}
const demoBlobs = {};   // in the demo, an upload lives in this tab until it reloads
async function attSrc(ref) {
  const [t, id] = [ref.slice(0, ref.indexOf(':')), ref.slice(ref.indexOf(':') + 1)];
  if (t === 'appr') { const [aid, k] = id.split('#'), a = (S.approvals || []).find(x => x.id === aid); return a ? apprSrc(a, k) : ''; }
  if (t === 'shr') { const [sid, k] = id.split('#'), r = (S.shared || []).find(x => x.share_id === sid); if (!r) return '';
    const o = k != null && Array.isArray(r.options) ? r.options[+k] : null; return signedSrc(r.bucket, o ? o.media_path : r.media_path); }
  if (t === 'att') { const r = (S.current_attachments || []).find(x => x.id === id); if (!r) return '';
    if (r.url) return r.url; if (store.kind !== 'cloud') return demoBlobs[r.id] || ''; return signedSrc('attachments', r.storage_path); }
  return id;   // 'url:…'
}
const PLAY = '<i class="att-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg></i>';
/* one tile: a still from the video (or the photo) that opens full screen */
function attTile({ kind, src, big = false, title = '' }) {
  return `<button class="att-th${big ? ' big' : ''}" data-act="att-view" data-src="${esc(src)}" data-kind="${kind}" data-title="${esc(title)}" aria-label="Play ${esc(title || 'the video')} full screen">
    ${kind === 'image' ? `<img alt="" data-attsrc="${esc(src)}">` : kind === 'video' ? `<video muted playsinline preload="metadata" data-attsrc="${esc(src)}"></video>` : ''}${kind === 'image' ? '' : PLAY}${big ? '<span class="att-hint">Tap to watch full screen</span>' : ''}</button>`;
}
const attCache = {};   // v1.147: sources already fetched, so a tap can go full screen straight away
function attPaint(root = document) {
  $$('[data-attsrc]:not([data-painted])', root).forEach(async m => { m.dataset.painted = '1';
    try { const u = await attSrc(m.dataset.attsrc); if (u) attCache[m.dataset.attsrc] = u; if (!u || !document.contains(m)) return; m.src = m.tagName === 'VIDEO' ? u + (u.includes('#') ? '' : '#t=0.1') : u; } catch (e) {} });
}
new MutationObserver(() => { if (document.querySelector('[data-attsrc]:not([data-painted])')) attPaint(); }).observe(document.documentElement, { childList: true, subtree: true });
function attachHtml(c) {
  const res = S.resources.filter(r => r.current_id === c.id).sort((x, y) => (x.position || 0) - (y.position || 0));
  const aps = (S.approvals || []).filter(a => a.current_id === c.id && a.status !== 'closed'), atts = attOf(c.id);
  const line = (thumb, title, sub, more, tap) => `<div class="link att">${thumb}<${tap ? 'button' : 'span'} class="t"${tap || ''}><b>${esc(title)}</b><span>${esc(sub)}</span></${tap ? 'button' : 'span'}>${more || ''}</div>`;
  const rows = [
    ...aps.map(a => a.kind === 'doc'
      ? `<div class="link att"><span class="ic web">${apprIcon('doc')}</span><button class="t" data-appr="open" data-id="${a.id}"><b>${esc(apprName(a))}</b><span>${esc(APPR_STATE[a.status] || '')}</span></button></div>`
      : line(attTile({ kind: 'video', src: 'appr:' + a.id, title: apprName(a) }), apprName(a), APPR_STATE[a.status] || 'Video', `<button class="more" data-appr="open" data-id="${a.id}" aria-label="Notes and caption">⋯</button>`,
        ` data-act="att-view" data-src="appr:${a.id}" data-kind="video" data-title="${esc(apprName(a))}"`)),
    ...atts.map(r => { const sub = [r.kind === 'video' ? 'Video' : r.kind === 'image' ? 'Photo' : 'File', attSize(r.size_bytes)].filter(Boolean).join(' · '), more = `<button class="more" data-act="att-more" data-id="${r.id}" aria-label="Options">⋯</button>`;
      if (r.kind === 'video' || r.kind === 'image') return line(attTile({ kind: r.kind, src: 'att:' + r.id, title: r.title }), r.title || sub, sub, more, ` data-act="att-view" data-src="att:${r.id}" data-kind="${r.kind}" data-title="${esc(r.title || '')}"`);
      return line(`<span class="ic web">${apprIcon('doc')}</span>`, r.title || 'File', sub, more, ` data-act="att-file" data-id="${r.id}"`); }),
    ...res.map(r => { const pv = playable(r.url);
      if (pv) return line(`<button class="att-th" data-act="att-view" data-src="url:${esc(r.url)}" data-kind="link" data-title="${esc(r.title || '')}" aria-label="Play full screen">${PLAY}</button>`, r.title || pv.label, pv.label + ' · plays here', `<button class="more" data-act="link-more" data-id="${r.id}" aria-label="Link options">⋯</button>`, ` data-act="att-view" data-src="url:${esc(r.url)}" data-kind="link" data-title="${esc(r.title || '')}"`);
      const [kind, ic, web] = linkIcon(r.url);
      return `<div class="link"><a href="${esc(r.url)}" target="_blank" rel="noopener" style="display:flex;align-items:center;gap:12px;flex:1;min-width:0;text-decoration:none"><span class="ic${web ? ' web' : ''}">${ic}</span><span class="t"><b>${esc(r.title || kind)}</b><span>${esc(kind)} ↗</span></span></a><button class="more" data-act="link-more" data-id="${r.id}" aria-label="Link options">⋯</button></div>`; })];
  return `<h2 class="h2">Attachments<button class="act" data-act="att-new" data-id="${c.id}">+ Add</button></h2>
    ${rows.join('')}${rows.length ? '' : `<button class="dash" data-act="att-new" data-id="${c.id}">+ Add a video, photo, link or file</button>`}`;
}
function attachSheet(c) {
  const can = S.attachOK !== false;
  const pick = (accept, ic, b, small) => can
    ? `<label class="choice att-pick"><input type="file" name="f" accept="${accept}"><span class="ci">${ic}</span><span><b>${b}</b><small>${small}</small></span></label>`
    : `<div class="choice off"><span class="ci">${ic}</span><span><b>${b}</b><small>Uploading turns on soon. For now, paste a link.</small></span></div>`;
  openSheet(`<p class="eyebrow">${esc(c.title)}</p><h2>Add an attachment</h2><p class="lede">Anything that belongs with this current. A video plays full screen when you tap it.</p>
    <div class="choices">
      ${pick('video/*', apprIcon('video'), 'A video from your phone', 'Up to 50 MB')}
      ${pick('image/*,application/pdf,.doc,.docx,.key,.pages,.ppt,.pptx,.xls,.xlsx,.txt,.zip', svgI('<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M20.5 16l-5-5-8.5 8"/>'), 'A photo or a file', 'From your photos or files')}
      <button class="choice" data-act="new-link" data-id="${c.id}"><span class="ci">${svgI('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>')}</span><span><b>Paste a link</b><small>YouTube, Vimeo and Drive videos play here too</small></span></button>
    </div><div class="att-up" hidden><p class="att-name"></p><div class="att-bar"><i></i></div><p class="att-pct">Getting ready…</p></div>
    <div class="btns"><button class="btn ap-back" data-act="close">Back</button></div>`);
  $$('input[type="file"]', card).forEach(inp => inp.addEventListener('change', () => { const f = inp.files && inp.files[0]; if (f) attUpload(c, f); }));
}
/* the upload itself: one request with real progress, so a big video shows how far along it is */
function putFile(path, f, onPct) {
  return new Promise(async (ok, no) => {
    const { data } = await client.auth.getSession(), tok = data && data.session && data.session.access_token; if (!tok) return no(new Error('Please sign in again.'));
    const x = new XMLHttpRequest(); x.open('POST', `${SB_URL}/storage/v1/object/attachments/${path.split('/').map(encodeURIComponent).join('/')}`);
    x.setRequestHeader('Authorization', 'Bearer ' + tok); x.setRequestHeader('apikey', SB_KEY); x.setRequestHeader('Content-Type', f.type || 'application/octet-stream'); x.setRequestHeader('x-upsert', 'false');
    x.upload.onprogress = e => e.lengthComputable && onPct(e.loaded / e.total);
    x.onload = () => x.status < 300 ? ok() : no(new Error((() => { try { return JSON.parse(x.responseText).message; } catch (e) { return 'The upload didn’t go through.'; } })()));
    x.onerror = () => no(new Error('The connection dropped. Try again on Wi-Fi.')); x.send(f);
  });
}
async function attUpload(c, f) {
  if (f.size > ATT_MAX) return toast('That one is over 50 MB. Paste a link to it instead, like Google Drive or YouTube.');
  const up = $('.att-up', card), bar = $('.att-bar i', card), pct = $('.att-pct', card); if (!up) return;
  $('.choices', card).hidden = true; up.hidden = false; $('.att-name', card).textContent = f.name;
  const kind = attKind(f.type || ''), title = one(f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ')) || (kind === 'video' ? 'Video' : 'File');
  const show = k => { bar.style.width = Math.round(k * 100) + '%'; pct.textContent = k < 1 ? `Uploading… ${Math.round(k * 100)}%` : 'Saving…'; };
  try {
    const row = { current_id: c.id, kind, title, mime: f.type || null, size_bytes: f.size, position: attOf(c.id).length };
    if (store.kind === 'cloud') {
      const path = `${S.user.id}/${c.id}/${Date.now()}-${f.name.replace(/[^\w.-]+/g, '-').slice(-80)}`;
      await putFile(path, f, show); row.storage_path = path;
      try { await insert('current_attachments', row); } catch (e) { client.storage.from('attachments').remove([path]); throw e; }
    } else { show(1); const r = await insert('current_attachments', row); demoBlobs[r.id] = URL.createObjectURL(f); }
    track('attachment_added', { kind }); closeSheet(); render(); toast(kind === 'video' ? 'Added. Tap it to watch full screen.' : 'Added.');
  } catch (e) { pct.textContent = 'Couldn’t upload that. ' + (e.message || ''); $('.choices', card).hidden = false; }
}
function attMore(r) {
  openSheet(`<p class="eyebrow">${r.kind === 'video' ? 'Video' : r.kind === 'image' ? 'Photo' : 'File'}</p><h2>${esc(r.title || '')}</h2>${field({ name: 'title', label: 'Name', value: r.title || '', input: true })}
    <div class="choices" style="margin-top:6px"><button class="choice" data-act="att-remove" data-id="${r.id}"><span class="ci danger">×</span><span><b class="danger">Remove from this current</b><small>Deletes the uploaded file too.</small></span></button></div>${btns()}`,
  async () => { const t = one(val('title')); if (t && t !== r.title) await patch('current_attachments', r, { title: t }); });
}
async function attRemove(r) {
  await removeRow('current_attachments', r);
  if (store.kind === 'cloud' && r.storage_path) client.storage.from('attachments').remove([r.storage_path]).catch(() => {});
}
async function attFile(r) { try { const u = await attSrc('att:' + r.id); if (u) window.open(u, '_blank', 'noopener'); } catch (e) { toast('Couldn’t open that file.'); } }

/* ---------- full screen: a video, a photo or an embedded player over everything. Back is pink; a swipe down closes it too ---------- */
let mv = null;
async function viewOpen(ref, kind, title, from) {
  if (mv) viewClose(true);
  const box = document.createElement('div'); box.className = 'mv'; mv = box;
  const r = from && from.getBoundingClientRect();
  if (r) { box.style.setProperty('--ox', (r.left + r.width / 2) + 'px'); box.style.setProperty('--oy', (r.top + r.height / 2) + 'px'); }
  const pv = ref.startsWith('url:') ? playable(ref.slice(4)) : null;
  box.innerHTML = `<div class="mv-bar"><button class="pill back mv-x" type="button" aria-label="Close">‹ Back</button>${title ? `<b class="mv-t">${esc(title)}</b>` : '<b class="mv-t"></b>'}${pv && pv.open ? `<a class="mv-ext" href="${esc(pv.open)}" target="_blank" rel="noopener">Open ↗</a>` : ''}</div>
    <div class="mv-stage"><p class="mv-wait">Loading…</p></div>`;
  document.body.appendChild(box); document.documentElement.classList.add('mv-open');
  dimBars(true); requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add('in')));
  const stage = $('.mv-stage', box), wait = $('.mv-wait', box);
  try {
    const now = !pv && kind === 'video' ? attCache[ref] : null;   // v1.147: known already, so the tap itself goes full screen
    if (now) { const v = document.createElement('video'); v.setAttribute('playsinline', ''); v.controls = true; v.autoplay = true; v.preload = 'auto'; v.src = now; stage.appendChild(v); fbMount(box, v, ref); v.play().catch(() => {}); goFull(box, v); }
    let src = now || (pv ? pv.src : await attSrc(ref)); if (!src) throw new Error();
    if (mv !== box) return;
    if (pv && pv.kind === 'embed') stage.insertAdjacentHTML('beforeend', `<iframe src="${esc(src)}" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen title="${esc(title || 'Video')}"></iframe>`);
    else if (kind === 'image') stage.insertAdjacentHTML('beforeend', `<img alt="" src="${esc(src)}">`);
    else if (now) {}
    else { const v = document.createElement('video'); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.controls = true; v.autoplay = true; v.preload = 'auto'; v.src = src; stage.appendChild(v);
      fbMount(box, v, ref); v.play().catch(() => {}); goFull(box, v); }
    const m = $('video, img, iframe', stage) || stage.lastElementChild; m.addEventListener(m.tagName === 'VIDEO' ? 'loadeddata' : 'load', () => { wait.hidden = true; }, { once: true });
    track('attachment_view', { kind });
  } catch (e) { wait.textContent = 'Couldn’t load it. Go back and try again.'; }
  $('.mv-x', box).addEventListener('click', () => viewClose());
  /* swipe down to close: the picture follows the finger, and lets go past a short distance */
  let y0 = null, dy = 0;
  box.addEventListener('touchstart', e => { if (e.touches.length !== 1 || e.target.closest('.mv-bar, .fb-ctl, .fb-pop, .fb-panel, .vc')) return; y0 = e.touches[0].clientY; dy = 0; }, { passive: true });
  box.addEventListener('touchmove', e => { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); if (dy > 8) { box.classList.add('drag'); box.style.setProperty('--dy', dy + 'px'); } }, { passive: true });
  box.addEventListener('touchend', () => { if (y0 == null) return; y0 = null; box.classList.remove('drag'); if (dy > 110) viewClose(); else box.style.setProperty('--dy', '0px'); });
}
/* v1.147: a tap opens the video truly full screen (no hunting for the small icon); leaving full screen closes the viewer too */
function goFull(box, v, again) {
  try {
    const rq = box.requestFullscreen || box.webkitRequestFullscreen;
    if (rq) { const p = rq.call(box); if (p && p.catch) p.catch(() => iosFull(v)); }
    else iosFull(v);
  } catch (e) { iosFull(v); }
  if (again) return;   // v1.150: listeners are already in place
  /* leaving full screen closes the viewer, unless it stepped out on purpose (to write a note, or the small button) */
  const off = () => { if (document.fullscreenElement || document.webkitFullscreenElement) return; if (box._stay) { box._stay = false; return; } if (mv === box) viewClose(); };
  box.addEventListener('fullscreenchange', off); box.addEventListener('webkitfullscreenchange', off);
  v.addEventListener('webkitendfullscreen', () => { if (box._stay) { box._stay = false; return; } if (mv === box) viewClose(); });
}
function iosFull(v) {   // iPhone: only the video itself can go full screen
  if (!v.webkitEnterFullscreen) return;
  try { v.webkitEnterFullscreen(); } catch (e) { v.addEventListener('loadedmetadata', () => { try { v.webkitEnterFullscreen(); } catch (_) {} }, { once: true }); }
}
function viewClose(now) {
  const box = mv; if (!box) return; mv = null;
  try { if (document.fullscreenElement) document.exitFullscreen(); else if (document.webkitFullscreenElement) document.webkitExitFullscreen(); } catch (e) {}
  const v = $('video', box); if (v) { v.pause(); }
  dimBars(false); document.documentElement.classList.remove('mv-open');
  if (now) return box.remove();
  box.classList.remove('in'); box.classList.add('out'); setTimeout(() => box.remove(), 380);
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && mv) { e.stopImmediatePropagation(); viewClose(); } }, true);

/* ---------- v1.150: a video is a place for feedback. Tap anywhere while it plays: it pauses, and a small card offers Type or Talk
   for a note at that moment. Notes sit as marks on the scrubber (tap one to jump there), and stay with the item after notes are sent.
   The owner can invite someone by email to watch and add their own notes; each sees the other’s.
   Until supabase/042_media_notes.sql has run, notes are kept on this phone and invites wait to be turned on ---------- */
const MN_LOCAL = 'mm-media-notes';
const mnLocal = () => { try { return JSON.parse(localStorage.getItem(MN_LOCAL) || '[]'); } catch (e) { return []; } };
const mnLocalSave = a => { try { localStorage.setItem(MN_LOCAL, JSON.stringify(a.slice(-400))); } catch (e) {} };
const fmtT = t => { t = Math.max(0, Math.floor(+t || 0)); return `${Math.floor(t / 60)}:${pad(t % 60)}`; };
const meName = () => { const m = (S.user && S.user.user_metadata) || {}; return m.name || m.full_name || (S.user && S.user.email ? S.user.email.split('@')[0] : 'You'); };
/* which item a viewer ref points at, and whether notes can live on it */
function mnKey(ref) {
  const i = ref.indexOf(':'), t = ref.slice(0, i), id = ref.slice(i + 1);
  if (t === 'appr') { const [aid, k] = id.split('#'), a = (S.approvals || []).find(x => x.id === aid); if (!a) return null;
    const o = k != null && apprOpts(a) ? apprOpts(a)[+k] : null; return { approval_id: aid, attachment_id: null, part: o ? o.key : null, mine: true, item: a }; }
  if (t === 'att') return (S.current_attachments || []).some(x => x.id === id) ? { approval_id: null, attachment_id: id, part: null, mine: true } : null;
  if (t === 'shr') { const [sid, k] = id.split('#'), r = (S.shared || []).find(x => x.share_id === sid); if (!r) return null;
    const o = k != null && Array.isArray(r.options) ? r.options[+k] : null; return { approval_id: r.approval_id, attachment_id: r.attachment_id, part: o ? o.key : null, mine: false, shared: r }; }
  return null;
}
const mnSame = (n, k) => (k.approval_id ? n.approval_id === k.approval_id : n.attachment_id === k.attachment_id) && (n.part || null) === (k.part || null);
S.media_notes = []; S.mnOK = null; S.shared = [];
async function mnLoad(k) {
  let rows = [];
  if (store && store.kind === 'cloud' && S.mnOK !== false) {
    try { let q = client.from('media_notes').select('*').order('t_seconds');
      q = k.approval_id ? q.eq('approval_id', k.approval_id) : q.eq('attachment_id', k.attachment_id);
      const { data, error } = await q; if (error) throw error; S.mnOK = true; rows = data || []; }
    catch (e) { S.mnOK = false; }
  }
  const local = mnLocal().filter(n => mnSame({ part: null, ...n }, { ...k, part: n.part || null }));
  S.media_notes = [...S.media_notes.filter(n => !(k.approval_id ? n.approval_id === k.approval_id : n.attachment_id === k.attachment_id)), ...rows, ...local];
  return mnOf(k);
}
const mnOf = k => S.media_notes.filter(n => mnSame(n, k)).sort((a, b) => a.t_seconds - b.t_seconds || String(a.created_at).localeCompare(String(b.created_at)));
async function mnAdd(k, t, body, via) {
  const row = { approval_id: k.approval_id, attachment_id: k.attachment_id, part: k.part, t_seconds: Math.round(t * 10) / 10, body: smart(body).trim(), author: meName(), via };
  if (store && store.kind === 'cloud' && S.mnOK !== false) {
    try { const { data, error } = await client.from('media_notes').insert(row).select().single(); if (error) throw error; S.mnOK = true; S.media_notes.push(data); return data; }
    catch (e) { S.mnOK = false; }
  }
  const r = { id: uid(), created_at: nowIso(), user_id: S.user ? S.user.id : 'me', local: true, ...row }; const all = mnLocal(); all.push(r); mnLocalSave(all); S.media_notes.push(r); return r;
}
async function mnRemove(n) {
  if (n.local) mnLocalSave(mnLocal().filter(x => x.id !== n.id));
  else try { await client.from('media_notes').delete().eq('id', n.id); } catch (e) { return; }
  S.media_notes = S.media_notes.filter(x => x.id !== n.id);
}
const mnWho = n => !n.user_id || n.local || (S.user && n.user_id === S.user.id) ? 'You' : (n.author || 'Someone');
/* the viewer’s own controls: a tap layer, play, a scrubber with a mark for every note, and the little note card */
function fbMount(box, v, ref) {
  const k = mnKey(ref); if (!k) return; box.classList.add('fb'); box._fb = { k, v };
  v.controls = false;
  const bar = $('.mv-bar', box);
  bar.insertAdjacentHTML('beforeend', `<button type="button" class="fb-pill" data-fb="list" aria-label="Notes"><span>Notes</span><b class="fb-count">0</b></button>${k.mine && store && store.kind === 'cloud' ? '<button type="button" class="fb-pill" data-fb="share">Share</button>' : ''}`);
  $('.mv-stage', box).insertAdjacentHTML('beforeend', `<button type="button" class="fb-tap" aria-label="Pause and leave a note here"></button><p class="fb-hint">Tap anywhere to pause and leave a note</p>`);
  box.insertAdjacentHTML('beforeend', `<div class="fb-ctl"><button type="button" class="fb-play" data-fb="play" aria-label="Play"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path class="fb-i-play" d="M8 5.5v13l11-6.5z"/><path class="fb-i-pause" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg></button>
    <div class="fb-track" role="slider" aria-label="Seek" aria-valuemin="0" tabindex="0"><i class="fb-fill"></i><div class="fb-mks"></div></div><span class="fb-time">0:00</span>
    ${document.fullscreenEnabled || v.webkitEnterFullscreen ? '<button type="button" class="fb-fs" data-fb="fs" aria-label="Full screen"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>' : ''}</div>`);
  const track = $('.fb-track', box), fill = $('.fb-fill', box), time = $('.fb-time', box);
  const paint = () => { const d = v.duration || 0, t = v.currentTime || 0; fill.style.width = d ? (t / d * 100) + '%' : '0'; time.textContent = fmtT(t) + (d ? ' / ' + fmtT(d) : ''); box.classList.toggle('playing', !v.paused); };
  ['timeupdate', 'play', 'pause', 'loadedmetadata', 'seeked'].forEach(ev => v.addEventListener(ev, paint));
  v.addEventListener('loadedmetadata', () => fbMarks(box));
  const seekAt = x => { const r = track.getBoundingClientRect(), d = v.duration || 0; if (!d) return; v.currentTime = Math.max(0, Math.min(d, (x - r.left) / r.width * d)); paint(); };
  let drag = false;
  track.addEventListener('pointerdown', e => { if (e.target.closest('.fb-mk')) return; drag = true; try { track.setPointerCapture(e.pointerId); } catch (er) {} seekAt(e.clientX); });
  track.addEventListener('pointermove', e => { if (drag) seekAt(e.clientX); });
  track.addEventListener('pointerup', () => { drag = false; });
  track.addEventListener('keydown', e => { if (e.key === 'ArrowRight') v.currentTime += 5; if (e.key === 'ArrowLeft') v.currentTime -= 5; });
  $('.fb-tap', box).addEventListener('click', () => { if ($('.fb-pop', box)) return fbPopClose(box); if ($('.fb-panel', box)) return fbPanelClose(box); if (!v.paused && !v.ended) { v.pause(); fbPop(box, v.currentTime); } else v.play().catch(() => {}); });
  box.addEventListener('click', e => { const b = e.target.closest('[data-fb]'); if (!b || !box.contains(b)) return; const a = b.dataset.fb;
    if (a === 'play') { if (v.paused) { fbPopClose(box); v.play().catch(() => {}); } else { v.pause(); fbPop(box, v.currentTime); } }
    else if (a === 'fs') { if (document.fullscreenElement || document.webkitFullscreenElement) { box._stay = true; (document.exitFullscreen || document.webkitExitFullscreen).call(document); } else goFull(box, v, true); }
    else if (a === 'list') fbList(box); else if (a === 'share') fbShare(box);
    else if (a === 'mk') { const n = S.media_notes.find(x => x.id === b.dataset.id); if (n) { v.pause(); v.currentTime = n.t_seconds; fbPop(box, n.t_seconds, n); } } });
  /* iPhone: only the video itself goes full screen, and nothing of ours shows over it. Pausing there steps out of full screen
     and opens the note card at that moment, so a pause is always a chance to leave a note */
  v.addEventListener('pause', () => { if (v.ended || !v.webkitDisplayingFullscreen) return; box._stay = true; const t = v.currentTime; try { v.webkitExitFullscreen(); } catch (e) {} setTimeout(() => fbPop(box, t), 350); });
  setTimeout(() => box.classList.add('hinted'), 3200);
  mnLoad(k).then(() => fbMarks(box));
  paint();
}
function fbMarks(box) {
  const f = box._fb; if (!f) return; const list = mnOf(f.k), d = f.v.duration || 0, mk = $('.fb-mks', box);
  $('.fb-count', box).textContent = list.length; $('.fb-pill[data-fb=list]', box).classList.toggle('has', !!list.length);
  if (mk) mk.innerHTML = d ? list.map(n => `<button type="button" class="fb-mk${mnWho(n) === 'You' ? '' : ' them'}" data-fb="mk" data-id="${n.id}" style="left:${Math.min(100, n.t_seconds / d * 100)}%" aria-label="Note at ${fmtT(n.t_seconds)}"></button>`).join('') : '';
}
function fbPop(box, t, note) {
  fbPopClose(box, true); fbPanelClose(box); const f = box._fb; if (!f) return;
  const near = note ? [note] : mnOf(f.k).filter(n => Math.abs(n.t_seconds - t) < 1.5);
  const p = document.createElement('div'); p.className = 'fb-pop'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'A note at ' + fmtT(t));
  p.innerHTML = `<div class="fb-pop-h"><span class="fb-at">${fmtT(t)}</span><b>${note ? 'A note here' : 'Leave a note here?'}</b><button type="button" class="fb-x" data-p="close" aria-label="Close">×</button></div>
    ${near.length ? `<div class="fb-near">${near.map(n => `<p><small>${esc(mnWho(n))}${n.via === 'talk' ? ' · spoken' : ''}</small>${esc(n.body)}</p>`).join('')}</div>` : ''}
    <div class="fb-two"><button type="button" class="fb-opt" data-p="type"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M7 10h.01M11 10h.01M15 10h.01M8 14h8"/></svg>Type</button>
    <button type="button" class="fb-opt talk" data-p="talk"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>Talk</button></div>
    <button type="button" class="fb-resume" data-p="resume">Keep watching</button>`;
  box.appendChild(p); requestAnimationFrame(() => p.classList.add('in'));
  const save = async (text, via) => { text = String(text || '').trim(); if (!text) return; await mnAdd(f.k, t, text, via); fbMarks(box); fbPopClose(box); track('media_note', { via });
    fbToast(box, S.mnOK === false && store && store.kind === 'cloud' ? `Saved at ${fmtT(t)}, on this phone for now` : `Saved at ${fmtT(t)}`); };
  p.addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });
  p.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; const a = b.dataset.p;
    if (a === 'close') return fbPopClose(box);
    if (a === 'resume') { fbPopClose(box); f.v.play().catch(() => {}); return; }
    if (a === 'type') { p.classList.add('typing'); $('.fb-two', p).outerHTML = `<div class="fbox tall"><textarea name="fbnote" rows="3" placeholder="What do you notice here?"></textarea></div><p class="fb-err" aria-live="polite"></p><div class="fb-btns"><button type="button" class="btn" data-p="back">Back</button><button type="button" class="btn primary" data-p="save">Save note</button></div>`;
      const r = $('.fb-resume', p); if (r) r.hidden = true; const ta = $('textarea', p); ta.addEventListener('input', () => { $('.fb-err', p).textContent = ''; $('.fbox', p).classList.remove('bad'); }); return; }
    if (a === 'back') { const keep = fbPopClose; keep(box, true); return fbPop(box, t, note); }
    if (a === 'save') { const ta = $('textarea', p); if (!ta.value.trim()) { const bx = $('.fbox', p); bx.classList.remove('bad'); void bx.offsetWidth; bx.classList.add('bad'); $('.fb-err', p).textContent = 'Write a few words first.'; return; } b.disabled = true; return save(ta.value, 'type'); }
    if (a === 'talk') {
      if (window.VoiceCapture) { VoiceCapture.open({ title: 'A note at ' + fmtT(t), prompt: 'What do you notice here?', placeholder: 'Say what you’d change…', onDone: text => save(text, 'talk'), onBack: () => {} });
        const vc = $('body > .vc'); const fs = document.fullscreenElement || document.webkitFullscreenElement; if (vc && fs) fs.appendChild(vc); return; }
      toast('Speaking isn’t available here. Type it instead.'); } });
}
function fbPopClose(box, now) { $$('.fb-pop', box).forEach(p => { if (now) return p.remove(); p.classList.remove('in'); setTimeout(() => p.remove(), 200); }); }
function fbToast(box, msg) { const t = document.createElement('p'); t.className = 'fb-toast'; t.textContent = msg; box.appendChild(t); requestAnimationFrame(() => t.classList.add('in')); setTimeout(() => { t.classList.remove('in'); setTimeout(() => t.remove(), 300); }, 2200); }
function fbPanel(box, html) { fbPopClose(box, true); fbPanelClose(box, true); const p = document.createElement('div'); p.className = 'fb-panel'; p.innerHTML = html; box.appendChild(p); requestAnimationFrame(() => p.classList.add('in')); return p; }
function fbPanelClose(box, now) { $$('.fb-panel', box).forEach(p => { if (now) return p.remove(); p.classList.remove('in'); setTimeout(() => p.remove(), 250); }); }
function fbList(box) {
  const f = box._fb; f.v.pause(); const list = mnOf(f.k), a = f.k.item;
  const p = fbPanel(box, `<div class="fb-ph"><button type="button" class="pill back" data-l="back">‹ Back</button><b>Notes · ${list.length}</b></div>
    <div class="fb-notes">${list.map(n => `<div class="fb-n"><button type="button" class="fb-n-go" data-l="go" data-id="${n.id}"><span class="fb-at">${fmtT(n.t_seconds)}</span><span><small>${esc(mnWho(n))}${n.via === 'talk' ? ' · spoken' : ''}</small>${esc(n.body)}</span></button>${mnWho(n) === 'You' ? `<button type="button" class="fb-n-x" data-l="del" data-id="${n.id}" aria-label="Remove this note">×</button>` : ''}</div>`).join('') || '<p class="fb-empty">No notes yet. Tap the video while it plays to leave one at that moment.</p>'}</div>
    ${a && list.length && f.k.mine ? `<button type="button" class="btn primary fb-send" data-l="send">${a.status === 'notes' ? 'Send my notes again' : 'Send my notes'}</button><p class="fb-sub">Your notes go to me with their times. The item stays in your River.</p>` : ''}`);
  p.addEventListener('click', async e => { const b = e.target.closest('[data-l]'); if (!b) return; const k = b.dataset.l;
    if (k === 'back') return fbPanelClose(box);
    if (k === 'go') { const n = S.media_notes.find(x => x.id === b.dataset.id); if (n) { fbPanelClose(box); f.v.currentTime = n.t_seconds; fbPop(box, n.t_seconds, n); } return; }
    if (k === 'del') { const n = S.media_notes.find(x => x.id === b.dataset.id); if (n) { await mnRemove(n); fbMarks(box); fbList(box); } return; }
    if (k === 'send') { b.disabled = true; const lines = mnOf(f.k).map(n => `${fmtT(n.t_seconds)}${n.part ? ' (' + n.part + ')' : ''} · ${mnWho(n)}: ${n.body}`).join('\n');
      try { await patch('approvals', a, { status: 'notes', decided_at: nowIso(), notes: lines }); } catch (er) { b.disabled = false; return; }
      track('media_notes_sent', { n: mnOf(f.k).length }); render(); fbPanelClose(box); fbToast(box, 'Notes sent. It stays in your River, under Notes sent.'); } });
}
/* sharing: invite someone by email to watch this and add notes. The invite is kept; the link goes by the owner’s own messages
   until invite emails are switched on (they need a small server function) */
async function fbShare(box) {
  const f = box._fb; f.v.pause(); let list = [], ok = true;
  try { let q = client.from('media_shares').select('*').neq('status', 'removed').order('created_at');
    q = f.k.approval_id ? q.eq('approval_id', f.k.approval_id) : q.eq('attachment_id', f.k.attachment_id); const { data, error } = await q; if (error) throw error; list = data || []; } catch (e) { ok = false; }
  const link = s => `${location.origin}${location.pathname}?share=${s.token}`;
  const p = fbPanel(box, `<div class="fb-ph"><button type="button" class="pill back" data-s="back">‹ Back</button><b>Share</b></div>
    <p class="fb-lede">Invite someone to watch this and leave their notes. You’ll see each other’s.</p>
    ${ok ? `<form class="fb-inv" novalidate><div class="fbox"><input name="email" type="email" inputmode="email" autocomplete="email" placeholder="Their email" style="padding-right:15px"></div><p class="fb-err" aria-live="polite"></p><button type="submit" class="btn primary">Invite</button></form>
      <div class="fb-invs">${list.map(s => `<div class="fb-inv-r"><span><b>${esc(s.email)}</b><small>${s.status === 'accepted' ? 'Watching' : 'Invited'}</small></span><button type="button" class="fb-pill" data-s="copy" data-l="${esc(link(s))}">Copy link</button><button type="button" class="fb-n-x" data-s="rm" data-id="${s.id}" aria-label="Remove ${esc(s.email)}">×</button></div>`).join('')}</div>`
      : '<p class="fb-empty">Sharing turns on soon. Your notes still save.</p>'}`);
  p.addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });
  p.addEventListener('click', async e => { const b = e.target.closest('[data-s]'); if (!b) return; const k = b.dataset.s;
    if (k === 'back') return fbPanelClose(box);
    if (k === 'copy') { const u = b.dataset.l; if (navigator.share && matchMedia('(pointer: coarse)').matches) { navigator.share({ title: 'Watch this with me', text: 'I’d love your notes on this. Tap anywhere on the video to leave one.', url: u }).catch(() => {}); return; }
      try { await navigator.clipboard.writeText(u); b.textContent = 'Copied'; } catch (er) { prompt('Copy this link', u); } return; }
    if (k === 'rm') { try { await client.from('media_shares').update({ status: 'removed' }).eq('id', b.dataset.id); } catch (er) {} return fbShare(box); } });
  const form = $('.fb-inv', p);
  if (form) { form.email.addEventListener('input', () => { $('.fb-err', p).textContent = ''; $('.fbox', form).classList.remove('bad'); });
    form.addEventListener('submit', async e => { e.preventDefault(); const email = form.email.value.trim().toLowerCase(), bx = $('.fbox', form);
      if (!/^\S+@\S+\.\S+$/.test(email)) { bx.classList.remove('bad'); void bx.offsetWidth; bx.classList.add('bad'); $('.fb-err', p).textContent = 'That email doesn’t look quite right.'; return; }
      const btn = $('button[type=submit]', form); btn.disabled = true;
      try { const { error } = await client.from('media_shares').insert({ approval_id: f.k.approval_id, attachment_id: f.k.attachment_id, email }); if (error) throw error; track('media_share'); fbShare(box); }
      catch (er) { btn.disabled = false; $('.fb-err', p).textContent = 'Couldn’t invite them just now. ' + (er.message || ''); } }); }
}
/* the invitee: what’s been shared with them, in their River, and the link that brings them there */
async function sharedLoad() {
  if (!store || store.kind !== 'cloud') return;
  const tok = qs.get('share');
  try { if (tok) { await client.rpc('media_share_accept', { p_token: tok }); history.replaceState(history.state, '', location.pathname); }
    const { data, error } = await client.rpc('media_shared'); if (!error) S.shared = data || []; } catch (e) {}
  if (tok && S.shared.length) { S.tab = 'river'; S.riverMode = 'nested'; render(); }
}
function sharedHtml() {
  if (!(S.shared || []).length) return '';
  return `<div class="ap-group"><h2 class="h2">Shared with you</h2><div class="list">${S.shared.map(r => `<button class="ap-row" data-act="att-view" data-src="shr:${r.share_id}" data-kind="video" data-title="${esc(r.title || '')}"><span class="ap-ic">${apprIcon('video')}</span><span class="t">${r.tag ? `<span class="ap-tag">${esc(r.tag)}</span>` : ''}${esc(r.title || 'A video')}<small>From ${esc(r.owner_name || 'a friend')} · tap to watch and leave notes</small></span><span class="chev">›</span></button>`).join('')}</div></div>`;
}

/* ---------- v1.151: a current keeps its updates. Open it, change a few things (maybe add a drop): that's one update, numbered
   from 1. While you change things, a bar at the bottom lists what you've changed; leaving the current (or Done) saves the update.
   Every field keeps its history. A note for Mystica (not live, cheaper than a call) waits for her; her proposed changes come back
   to review, what you had above and her proposal below. Until supabase/043 has run, updates are kept on this phone ---------- */
const CU_LOCAL = 'mm-cur-updates';
const CU_F = { title: 'The name', b_text: 'Where I’m going', a_text: 'Where I am', b_river: 'Who I am', a_river: 'Who I was', b_lake: 'Kumara · how it feels to have it', a_lake: 'Aramuk · the feeling in the way', them: 'Who it’s for', target_date: 'By when', practice: 'What I do' };
const CU_KEY = ['b_text', 'a_text', 'b_river', 'a_river', 'b_lake', 'a_lake', 'them', 'target_date'];
const cuTxt = (k, v) => { if (v == null || v === '') return ''; if (k === 'target_date') return fmtDate(v); const s = String(v); return /^(a|b)_text$/.test(k) ? s.split('\n')[0] : s; };
S.cur_updates = []; S.cuOK = null;
const cuLocal = () => { try { return JSON.parse(localStorage.getItem(CU_LOCAL) || '[]'); } catch (e) { return []; } };
const cuLocalSave = a => { try { localStorage.setItem(CU_LOCAL, JSON.stringify(a.slice(-600))); } catch (e) {} };
async function cuLoad() {
  let rows = [];
  if (store && store.kind === 'cloud') { try { const { data, error } = await client.from('current_updates').select('*').order('created_at'); if (error) throw error; S.cuOK = true; rows = data || []; } catch (e) { S.cuOK = false; } }
  S.cur_updates = [...rows, ...cuLocal()];
}
const cuOf = (id, kind) => S.cur_updates.filter(u => u.current_id === id && (!kind || u.kind === kind)).sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)));
const cuN = c => 1 + cuOf(c.id, 'edit').length;
async function cuSave(row) {
  row = { created_at: nowIso(), changes: {}, drops: [], ...row };
  if (store && store.kind === 'cloud' && S.cuOK !== false) { try { const { data, error } = await client.from('current_updates').insert(row).select().single(); if (error) throw error; S.cuOK = true; S.cur_updates.push(data); return data; } catch (e) { S.cuOK = false; } }
  const r = { id: uid(), local: true, ...row }; const all = cuLocal(); all.push(r); cuLocalSave(all); S.cur_updates.push(r); return r;
}
async function cuPatch(u, ch) {
  Object.assign(u, ch);
  if (u.local) { const all = cuLocal(), i = all.findIndex(x => x.id === u.id); if (i >= 0) { all[i] = u; cuLocalSave(all); } return; }
  try { await client.from('current_updates').update(ch).eq('id', u.id); } catch (e) {}
}
/* the update in progress: what changed since the current was opened */
let us = null, usSkip = false;
function usTrack(row, changes, before) {
  if (usSkip || !row || row.id !== S.detail || row.kind === 'life') return;
  const ks = Object.keys(changes).filter(k => CU_F[k]); if (!ks.length) return;
  if (!us || us.cid !== row.id) us = { cid: row.id, fields: {}, drops: [] };
  ks.forEach(k => { const f = us.fields[k] || (us.fields[k] = { from: before[k] ?? null }); f.to = changes[k] ?? null; if (cuTxt(k, f.from) === cuTxt(k, f.to)) delete us.fields[k]; });
  ubPaint();
}
function usDrop(row) { if (!row || !S.detail || row.current_id !== S.detail) return; if (!us || us.cid !== S.detail) us = { cid: S.detail, fields: {}, drops: [] }; us.drops.push(row.title || 'A drop'); ubPaint(); }
const usCount = () => us ? Object.keys(us.fields).length + us.drops.length : 0;
async function usCommit(quiet) {
  const u = us; us = null; ubPaint(); if (!u || !(Object.keys(u.fields).length + u.drops.length)) return;
  const c = byId(u.cid); if (!c) return; const n = cuN(c) + 1;
  await cuSave({ current_id: u.cid, kind: 'edit', n, changes: u.fields, drops: u.drops, status: 'done' });
  track('current_update', { n, fields: Object.keys(u.fields).length, drops: u.drops.length });
  if (!quiet) toast(`Saved as update ${n}.`); if (S.detail === u.cid) { const v = $('.cu-ver'); if (v) v.textContent = 'Update ' + n; }
}
function ubPaint() {
  let b = $('#ub'); const n = usCount();
  if (!n || !S.detail || !us || us.cid !== S.detail) { if (b) { b.classList.remove('in'); setTimeout(() => { if (!b.classList.contains('in')) b.remove(); }, 260); } document.documentElement.classList.remove('ub-on'); return; }
  const c = byId(us.cid); if (!c) return;
  if (!b) { b = document.createElement('div'); b.id = 'ub'; b.className = 'ub'; document.body.appendChild(b); }
  const names = [...Object.keys(us.fields).map(k => CU_F[k]), ...us.drops.map(t => `+ ${t}`)];
  b.innerHTML = `<div class="ub-in"><div class="ub-t"><small>Update ${cuN(c) + 1} · ${n} ${n === 1 ? 'change' : 'changes'}</small><span>${names.map(esc).join(' · ')}</span></div><button type="button" class="ub-go" data-cu="commit">Done</button></div>`;
  document.documentElement.classList.add('ub-on'); requestAnimationFrame(() => b.classList.add('in'));
}
/* the full-screen layers: a note for Mystica, the history, and her proposals */
let cuEl = null, cuPop = null;
function cuLayer(html, cls = '') {
  cuClose(true); const d = document.createElement('div'); d.className = 'cul ' + cls; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.innerHTML = html; cuEl = d;
  document.body.appendChild(d); document.documentElement.classList.add('cul-on'); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('in')));
  if (!cuPop) cuPop = ovOpen(() => { cuPop = null; cuClose(true, true); });
  return d;
}
function cuClose(now, fromPop) {
  const d = cuEl; if (!d) return; cuEl = null;
  if (!fromPop && !now && cuPop) { const p = cuPop; cuPop = null; p(); }
  document.documentElement.classList.remove('cul-on'); if (now) { d.remove(); } else { d.classList.remove('in'); setTimeout(() => d.remove(), 300); }
  if (!now || fromPop) setTimeout(() => { if (S.detail) { const y = scrollY; render(); scrollTo(0, y); } }, 0);
}
const cuBack = (label = 'Back') => `<button type="button" class="pill back cu-back" data-cu="close">‹ ${label}</button>`;
/* where you were when you last updated: the key fields, with when they last changed */
function cuWhere(c) {
  const last = cuOf(c.id, 'edit').pop(), when = last ? new Date(last.created_at) : c.updated_at ? new Date(c.updated_at) : null;
  const rows = CU_KEY.map(k => [k, cuTxt(k, c[k])]).filter(([, v]) => v);
  return `<div class="cu-where"><p class="cu-k">Where you were${when ? ` · ${new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(when)}` : ''}</p>
    ${rows.length ? rows.map(([k, v]) => `<div class="cu-f"><small>${CU_F[k]}</small><p>${esc(v)}</p></div>`).join('') : '<p class="cu-none">Nothing written in this current yet. Just say where it’s at.</p>'}</div>`;
}
function cuNote(c) {
  const d = cuLayer(`<div class="cu-top">${cuBack()}<p class="cu-tk">A note for Mystica · not live</p></div>
    <div class="cu-body"><h2 class="cu-h">What’s happening with <em>${esc(c.title)}</em>?</h2>
    <p class="cu-lede">Talk or type an update, as much or as little as you like. I’ll read it, and come back with changes for you to look over.</p>
    ${cuWhere(c)}
    <div class="fbox tall cu-box"><textarea name="cunote" rows="5" placeholder="Where it’s at, what’s changed, what you want next…"></textarea></div><p class="cu-err" aria-live="polite"></p></div>
    <div class="cu-foot"><button type="button" class="btn cu-talk" data-cu="talk"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>Talk</button><button type="button" class="btn primary" data-cu="send">Send to Mystica</button></div>`, 'cu-note');
  d._c = c; d._via = 'type'; const ta = $('textarea', d); ta.addEventListener('input', () => { grow(ta); $('.cu-err', d).textContent = ''; $('.cu-box', d).classList.remove('bad'); });
}
function cuHist(c, field) {
  const edits = cuOf(c.id, 'edit');
  if (field) {
    const vals = []; edits.forEach(u => { const f = (u.changes || {})[field]; if (f) vals.push({ at: u.created_at, n: u.n, from: f.from, to: f.to }); });
    if (/^(a|b)_text$/.test(field)) (c[field.slice(0, 1) + '_history'] || []).forEach(h => { if (h.head && !vals.some(v => cuTxt(field, v.to) === h.head || cuTxt(field, v.from) === h.head)) vals.push({ at: h.at, n: null, to: h.head }); });
    vals.sort((a, b) => String(b.at).localeCompare(String(a.at)));
    const now = cuTxt(field, c[field]);
    return cuLayer(`<div class="cu-top"><button type="button" class="pill back cu-back" data-cu="hist" data-id="${c.id}">‹ Back</button><p class="cu-tk">History</p></div>
      <div class="cu-body"><h2 class="cu-h">${CU_F[field]}</h2>
      <div class="cu-tl"><div class="cu-tli now"><small>Now</small><p>${now ? esc(now) : '<i>Empty</i>'}</p></div>
      ${vals.filter(v => cuTxt(field, v.to) !== now || v.from != null).map(v => `<div class="cu-tli"><small>${new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(v.at))}${v.n ? ` · update ${v.n}` : ''}</small>${v.from != null && cuTxt(field, v.from) ? `<p class="was">${esc(cuTxt(field, v.from))}</p>` : ''}<p>${cuTxt(field, v.to) ? esc(cuTxt(field, v.to)) : '<i>Cleared</i>'}</p></div>`).join('') || '<p class="cu-none">No earlier versions yet. Each change from now on is kept here.</p>'}</div></div>`, 'cu-h1');
  }
  const notes = cuOf(c.id, 'note');
  const ups = [...edits, ...notes].sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  const d = cuLayer(`<div class="cu-top">${cuBack()}<p class="cu-tk">${esc(c.title)}</p></div>
    <div class="cu-body"><h2 class="cu-h">Update <em>${cuN(c)}</em></h2><p class="cu-lede">Every time you open this current and change it, that’s an update. Tap a field to see its history.</p>
    <div class="cu-fields">${Object.keys(CU_F).filter(k => c[k] != null && c[k] !== '' || edits.some(u => (u.changes || {})[k])).map(k => { const m = edits.filter(u => (u.changes || {})[k]).length;
      return `<button type="button" class="cu-fl" data-cu="field" data-k="${k}"><span><small>${CU_F[k]}</small><b>${esc(cuTxt(k, c[k])) || '<i>Empty</i>'}</b></span><em>${m ? `${m} ${m === 1 ? 'change' : 'changes'}` : 'History'} ›</em></button>`; }).join('')}</div>
    <h3 class="cu-h3">All updates</h3>
    <div class="cu-ups">${ups.map(u => u.kind === 'note' ? `<div class="cu-up note"><span class="cu-un">✎</span><span><b>A note for Mystica</b><small>${new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(u.created_at))} · ${u.status === 'pending' ? 'waiting for her' : 'read'}</small><p>${esc(u.body || '')}</p></span></div>`
      : `<div class="cu-up"><span class="cu-un">${u.n || ''}</span><span><b>${Object.keys(u.changes || {}).map(k => CU_F[k]).concat((u.drops || []).map(t => '+ ' + t)).map(esc).join(' · ') || 'Changes'}</b><small>${new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(u.created_at))}</small></span></div>`).join('')}<div class="cu-up first"><span class="cu-un">1</span><span><b>It began</b><small>${c.created_at ? new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(c.created_at)) : ''}</small></span></div></div></div>`, 'cu-hist');
  d._c = c;
}
/* Mystica's proposals: each field she'd change, then one at a time, full screen, yours above and hers below */
const cuProps = c => cuOf(c.id, 'proposal').filter(u => u.status === 'proposed');
const cuOpenFields = u => Object.keys(u.changes || {}).filter(k => CU_F[k] && !(u.changes[k] || {}).decision);
function cuReview(c) {
  const ps = cuProps(c); if (!ps.length) return cuClose();
  const d = cuLayer(`<div class="cu-top">${cuBack()}<p class="cu-tk">From Mystica</p></div>
    <div class="cu-body"><h2 class="cu-h">Changes I’d suggest for <em>${esc(c.title)}</em></h2>${ps.map(u => u.reply ? `<p class="cu-reply">${esc(u.reply)}</p>` : '').join('')}
    <p class="cu-lede">Tap one to see what you had beside what I’m proposing.</p>
    <div class="cu-props">${ps.map(u => cuOpenFields(u).map(k => `<button type="button" class="cu-prop" data-cu="prop" data-id="${u.id}" data-k="${k}"><small>${CU_F[k]}</small><span class="was">${esc(cuTxt(k, c[k])) || '<i>Empty</i>'}</span><span class="new">${esc(cuTxt(k, u.changes[k].to))}</span><em>Look ›</em></button>`).join('')).join('')}</div></div>`, 'cu-rev');
  d._c = c;
}
function cuProp(c, u, k) {
  const ch = u.changes[k], mine = cuTxt(k, c[k]), prop = cuTxt(k, ch.to);
  const d = cuLayer(`<div class="cu-top"><button type="button" class="pill back cu-back" data-cu="review">‹ Back</button><p class="cu-tk">${CU_F[k]}</p></div>
    <div class="cu-body cu-cmp"><div class="cu-mine"><p class="cu-k">What you had</p><p class="cu-big">${mine ? esc(mine) : '<i>Empty</i>'}</p></div>
    <div class="cu-arrow" aria-hidden="true">↓</div>
    <div class="cu-theirs"><p class="cu-k">Mystica’s proposal</p><p class="cu-big" data-prop>${esc(prop)}</p></div></div>
    <div class="cu-foot three"><button type="button" class="btn" data-cu="keep">Keep mine</button><button type="button" class="btn" data-cu="edit">Edit</button><button type="button" class="btn primary" data-cu="accept">Accept</button></div>`, 'cu-p1');
  d._c = c; d._u = u; d._k = k;
}
async function cuDecide(d, decision, text) {
  const c = d._c, u = d._u, k = d._k;
  if (decision !== 'kept') {
    let v = text != null ? text : u.changes[k].to; if (k !== 'target_date') v = smart(v).trim();
    if (/^(a|b)_text$/.test(k)) await setHead(c, k.slice(0, 1), v); else await patch('currents', c, { [k]: v });
  }
  u.changes = { ...u.changes, [k]: { ...u.changes[k], decision } };
  const left = cuOpenFields(u).length; await cuPatch(u, { changes: u.changes, ...(left ? {} : { status: 'reviewed', processed_at: nowIso() }) });
  track('proposal_decide', { decision });
  if (cuProps(c).length) cuReview(c); else { cuClose(); toast(decision === 'kept' ? 'Kept yours. All reviewed.' : 'All reviewed. Your current is up to date.'); }
}
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-cu]'); if (!b) return; const k = b.dataset.cu, d = cuEl, c = (d && d._c) || (b.dataset.id && byId(b.dataset.id)) || byId(S.detail);
  if (k === 'commit') return usCommit();
  if (k === 'close') return cuClose();
  if (!c) return;
  if (k === 'note') return cuNote(c);
  if (k === 'hist') return cuHist(c);
  if (k === 'field') return cuHist(c, b.dataset.k);
  if (k === 'review') return cuReview(c);
  if (k === 'prop') { const u = S.cur_updates.find(x => x.id === b.dataset.id); if (u) cuProp(c, u, b.dataset.k); return; }
  if (k === 'keep') return cuDecide(d, 'kept');
  if (k === 'accept') { b.disabled = true; return cuDecide(d, 'accepted'); }
  if (k === 'edit') { const p = $('[data-prop]', d); if (!p || d.classList.contains('editing')) return; d.classList.add('editing');
    p.outerHTML = `<div class="fbox tall cu-box"><textarea name="cuedit" rows="4">${esc(p.textContent)}</textarea></div>`; grow($('textarea', d));
    $('.cu-foot', d).className = 'cu-foot'; $('.cu-foot', d).innerHTML = `<button type="button" class="btn" data-cu="review">Back</button><button type="button" class="btn primary" data-cu="edited">Save mine</button>`; return; }
  if (k === 'edited') { const t = $('textarea', d).value.trim(); if (!t) { $('.cu-box', d).classList.add('bad'); return; } b.disabled = true; return cuDecide(d, 'edited', t); }
  if (k === 'talk') { if (!window.VoiceCapture) return toast('Speaking isn’t available here. Type it instead.'); const ta = $('textarea', d);
    VoiceCapture.open({ title: 'A note for Mystica', prompt: `What’s happening with ${c.title}?`, initial: ta.value, placeholder: 'Just talk it through…', onDone: t => { ta.value = t; grow(ta); d._via = 'talk'; ta.closest('.fbox').classList.add('glow'); setTimeout(() => ta.closest('.fbox').classList.remove('glow'), 900); } }); return; }
  if (k === 'send') { const ta = $('textarea', d), t = smart(ta.value).trim();
    if (!t) { const bx = $('.cu-box', d); bx.classList.remove('bad'); void bx.offsetWidth; bx.classList.add('bad'); $('.cu-err', d).textContent = 'Say or type a few words first.'; return; }
    b.disabled = true; await cuSave({ current_id: c.id, kind: 'note', n: cuN(c), body: t, via: d._via, status: 'pending' });
    track('current_note', { via: d._via }); cuClose(); toast(S.cuOK === false && store && store.kind === 'cloud' ? 'Saved on this phone. It reaches Mystica once notes are switched on.' : 'Sent. Mystica will come back with changes to look over.'); }
});
document.addEventListener('mousedown', e => { if (e.target.closest('.cul .cu-foot button')) e.preventDefault(); });
/* on the current's page: its update number, the two ways to talk to Mystica about it, and anything she's waiting on or proposing */
function cuBlock(c) {
  const ps = cuProps(c), pend = cuOf(c.id, 'note').filter(u => u.status === 'pending');
  const n = ps.reduce((s, u) => s + cuOpenFields(u).length, 0);
  return `${n ? `<button type="button" class="cu-banner" data-cu="review"><b>Mystica proposed ${n} ${n === 1 ? 'change' : 'changes'}</b><span>Look them over ›</span></button>` : ''}
    <div class="cu-two"><button type="button" class="cu-btn note" data-cu="note"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg><span><b>Leave Mystica a note</b><small>Talk or type an update</small></span></button>
    <button type="button" class="cu-btn live" data-act="talk">${TK_STAR}<span><b>Talk live</b><small>A conversation</small></span></button></div>
    ${pend.length ? `<p class="cu-pend">${pend.length === 1 ? 'Your note is' : `${pend.length} notes are`} waiting for Mystica.</p>` : ''}`;
}

/* ---------- v1.152 (stage only): the Lake, five by five. A design prototype of Mystic's model: the Lake has 5 circles, each runs
   off into its own river, each river holds 5 currents, each current up to 5 supporting currents, and drops are the actions.
   One current in each circle is its top priority, and the aim is to keep the five circles in balance. It reads your real
   currents; choosing and reordering here is kept on this phone only, so nothing in your Lake changes ---------- */
const L5_KEY = 'mm-l5-order';
const L5_SAY = ['I am…', 'My relationships are…', 'My work in the world is…', 'What I leave behind is…', 'My purpose right now is…'];
const L5_ASK = ['A state of being, about you', 'How it is with the people in your life', 'What you make and offer', 'What lasts after you', 'Why you’re here, right now'];
let l5Order = (() => { try { return JSON.parse(localStorage.getItem(L5_KEY) || '{}'); } catch (e) { return {}; } })();
const l5Save = () => { try { localStorage.setItem(L5_KEY, JSON.stringify(l5Order)); } catch (e) {} };
function l5Five(pos) {   // the circle's five currents, in the order chosen here (else the Lake's own order)
  const all = goalsOf(pos), ids = (l5Order[pos] || []).filter(id => all.some(c => c.id === id));
  return [...ids.map(byId), ...all.filter(c => !ids.includes(c.id))].slice(0, 5);
}
const l5Label = pos => { const c = l5Five(pos)[0]; if (c) return c.title; const t = intentText(pos); return t || ''; };
/* attention: drops done in the last two weeks and drops still open, in each circle's currents and their supporting ones */
function l5Energy(pos) {
  const since = Date.now() - 14 * 864e5, ids = new Set(); const walk = c => { ids.add(c.id); kids(c.id).forEach(walk); };
  active().filter(c => (c.circles || [])[0] === pos).forEach(walk);
  const done = S.drops.filter(d => ids.has(d.current_id) && d.done_at && new Date(d.done_at).getTime() > since).length;
  const open = S.drops.filter(d => ids.has(d.current_id) && isOpen(d)).length;
  return done * 2 + open + (l5Five(pos).length ? 1 : 0);
}
function l5Balance() {
  const e = [1, 2, 3, 4, 5].map(l5Energy), max = Math.max(1, ...e), v = e.map(x => x / max);
  const mean = v.reduce((a, b) => a + b, 0) / 5, spread = Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / 5);
  const lo = v.indexOf(Math.min(...v)), hi = v.indexOf(Math.max(...v));
  const say = !e.some(Boolean) ? 'Nothing moving yet. Pick a top priority in each circle to begin.' : spread < .18 ? 'Beautifully balanced. Every circle is getting some of you.'
    : `Leaning toward ${cname(hi + 1)}. ${cname(lo + 1)} could use a little of you.`;
  return { v, say, lo: lo + 1 };
}
function l5Radar(v) {
  const C = 110, R = 80, pt = (i, r) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; return [C + Math.cos(a) * r, C + Math.sin(a) * r]; };
  const ring = k => [0, 1, 2, 3, 4].map(i => pt(i, R * k).map(n => n.toFixed(1)).join(',')).join(' ');
  const shape = v.map((x, i) => pt(i, R * (.12 + .88 * x)).map(n => n.toFixed(1)).join(',')).join(' ');
  return `<svg viewBox="0 0 220 220" class="l5-radar" aria-hidden="true">${[1, .66, .33].map(k => `<polygon points="${ring(k)}" fill="none" stroke="rgba(255,255,255,.12)"/>`).join('')}
    <polygon points="${shape}" fill="rgba(237,36,142,.28)" stroke="#ED248E" stroke-width="2.5" stroke-linejoin="round"/>
    ${[0, 1, 2, 3, 4].map(i => { const [x, y] = pt(i, R + 18); const [dx, dy] = pt(i, R * (.12 + .88 * v[i])); return `<circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="5" fill="${COL[i + 1]}" stroke="#0c1424" stroke-width="2"/><text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle" font-size="12" fill="rgba(255,255,255,.75)" font-family="Jost,sans-serif">${i + 1}</text>`; }).join('')}</svg>`;
}
/* the map: the lake in the middle, five rivers running out of it, each carrying its circle's top priority */
function l5Map() {
  const P = [[160, 38], [290, 128], [246, 280], [74, 280], [30, 128]];
  return `<svg viewBox="0 0 320 320" class="l5-map" role="group" aria-label="The Lake and its five rivers">
    <defs><radialGradient id="l5w" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#84CFCA"/><stop offset=".7" stop-color="#3f7f9a"/><stop offset="1" stop-color="#1d3c5c"/></radialGradient></defs>
    ${P.map(([x, y], i) => `<path d="M160 160 Q ${(160 + x) / 2 + (i % 2 ? 24 : -24)} ${(160 + y) / 2 + (i % 2 ? -18 : 18)} ${x} ${y}" fill="none" stroke="${COL[i + 1]}" stroke-width="10" stroke-linecap="round" opacity=".55"/><path d="M160 160 Q ${(160 + x) / 2 + (i % 2 ? 24 : -24)} ${(160 + y) / 2 + (i % 2 ? -18 : 18)} ${x} ${y}" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 7" class="l5-flow" opacity=".7"/>`).join('')}
    <circle cx="160" cy="160" r="54" fill="url(#l5w)" stroke="#fff" stroke-width="3"/><text x="160" y="156" text-anchor="middle" font-family="Fraunces,serif" font-size="17" fill="#fff">The Lake</text><text x="160" y="176" text-anchor="middle" font-family="Jost,sans-serif" font-size="11" fill="rgba(255,255,255,.8)">5 circles</text>
    ${P.map(([x, y], i) => `<g class="l5-node" data-l5="circle" data-pos="${i + 1}" role="button" tabindex="0" aria-label="Circle ${i + 1}, ${esc(cname(i + 1))}"><circle cx="${x}" cy="${y}" r="24" fill="${COL[i + 1]}" stroke="#fff" stroke-width="3"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-family="Jost,sans-serif" font-weight="600" font-size="17" fill="#2a1f3d">${i + 1}</text></g>`).join('')}</svg>`;
}
function l5Home() {
  const b = l5Balance();
  return `<div class="cu-top"><button type="button" class="pill back cu-back" data-l5="close">‹ Back</button><p class="cu-tk">Prototype · stage only</p></div>
    <div class="cu-body l5"><h2 class="cu-h">The Lake, <em>five by five</em></h2><p class="cu-lede">Five circles, each running off into its own river. Each river holds five currents, and one of them is your top priority right now.</p>
    ${l5Map()}
    <h3 class="cu-h3">Your top 5</h3><p class="l5-sub">One from each circle. Tap a circle to choose.</p>
    <ol class="l5-top">${[1, 2, 3, 4, 5].map(p => { const t = l5Label(p); return `<li style="--c:${COL[p]}"><button type="button" data-l5="circle" data-pos="${p}"><span class="l5-n">${p}</span><span class="l5-t"><small>${esc(cname(p))} · ${L5_SAY[p - 1]}</small><b>${t ? esc(t) : `<i>Choose a top priority</i>`}</b></span><span class="cv-go" aria-hidden="true">›</span></button></li>`; }).join('')}</ol>
    <h3 class="cu-h3">Balance</h3><div class="l5-bal">${l5Radar(b.v)}<p>${esc(b.say)}</p></div>
    <p class="l5-note">A prototype: choosing and reordering here stays on this phone. Nothing in your Lake changes.</p></div>`;
}
function l5River(pos) {
  const five = l5Five(pos), all = goalsOf(pos);
  const slot = (c, i) => c ? `<li class="l5-cur${i === 0 ? ' l5-first' : ''}" style="--c:${COL[pos]}"><div class="l5-ch"><span class="l5-n">${i + 1}</span><button type="button" class="l5-ct" data-l5="open" data-id="${c.id}"><b>${esc(c.title)}</b>${i === 0 ? '<small>Top priority in this circle</small>' : ''}</button>
      <span class="l5-mv"><button type="button" data-l5="up" data-id="${c.id}" aria-label="Move up"${i === 0 ? ' disabled' : ''}>↑</button><button type="button" data-l5="down" data-id="${c.id}" aria-label="Move down"${i === five.length - 1 ? ' disabled' : ''}>↓</button></span></div>
      ${i ? `<button type="button" class="l5-make" data-l5="top" data-id="${c.id}">Make this the top priority</button>` : ''}
      ${(() => { const k = kids(c.id).slice(0, 5), d = dropsOf(c.id).length; return `<div class="l5-sup">${k.map(x => `<button type="button" data-l5="open" data-id="${x.id}">${esc(x.title)}<small>${dropsOf(x.id).length} drops</small></button>`).join('')}${Array.from({ length: 5 - k.length }, () => '<span class="l5-empty" aria-hidden="true"></span>').join('')}</div><p class="l5-meta">${k.length} of 5 supporting currents · ${d} ${d === 1 ? 'drop' : 'drops'} in motion</p>`; })()}</li>`
    : `<li class="l5-cur open"><div class="l5-ch"><span class="l5-n">${i + 1}</span><span class="l5-ct"><i>${L5_ASK[pos - 1]}</i></span></div></li>`;
  return `<div class="cu-top"><button type="button" class="pill back cu-back" data-l5="home">‹ Back</button><p class="cu-tk">Circle ${pos} · ${esc(cname(pos))}</p></div>
    <div class="cu-body l5"><h2 class="cu-h" style="--c:${COL[pos]}">The river of <em style="color:${COL[pos]}">${esc(cname(pos))}</em></h2><p class="cu-lede">${L5_SAY[pos - 1]} Five currents, in order. The first is your top priority here.</p>
    <ol class="l5-river">${[0, 1, 2, 3, 4].map(i => slot(five[i], i)).join('')}</ol>
    ${all.length > 5 ? `<p class="l5-note">${all.length - 5} more ${all.length - 5 === 1 ? 'current flows' : 'currents flow'} in ${esc(cname(pos))} beyond these five. In this model, a river holds five.</p>` : ''}
    <p class="l5-note">A prototype: the order here stays on this phone.</p></div>`;
}
let l5At = 0;
function l5Open(pos = 0) {
  l5At = pos; const d = cuLayer(pos ? l5River(pos) : l5Home(), 'l5-layer'); d._l5 = true; track('lake5_open', { pos });
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-l5]'); if (!b) return; const k = b.dataset.l5;
  if (k === 'open-proto') { if ($('#menu')) closeMenu(true); return l5Open(0); }
  if (k === 'close') return cuClose();
  if (k === 'home') return l5Open(0);
  if (k === 'circle') return l5Open(+b.dataset.pos);
  if (k === 'open') { cuClose(); return setTimeout(() => openCurrent(b.dataset.id), 320); }
  const ids = l5Five(l5At).map(c => c.id), i = ids.indexOf(b.dataset.id); if (i < 0) return;
  if (k === 'up' && i > 0) [ids[i - 1], ids[i]] = [ids[i], ids[i - 1]];
  if (k === 'down' && i < ids.length - 1) [ids[i + 1], ids[i]] = [ids[i], ids[i + 1]];
  if (k === 'top') { ids.splice(i, 1); ids.unshift(b.dataset.id); toast('Top priority in ' + cname(l5At) + '.'); }
  l5Order[l5At] = ids; l5Save(); const y = $('.cu-body', cuEl) ? $('.cu-body', cuEl).scrollTop : 0; l5Open(l5At); const bd = $('.cu-body', cuEl); if (bd) bd.scrollTop = y;
});
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('.l5-node')) { e.preventDefault(); e.target.closest('.l5-node').dispatchEvent(new MouseEvent('click', { bubbles: true })); } });

function todayView() {
  const t = today(), open = S.drops.filter(isOpen);
  const now = open.filter(d => occursOn(d, t)), waiting = open.filter(d => !d.repeats && d.scheduled_on && d.scheduled_on < t && !d.done_at);
  const doneToday = S.drops.filter(d => d.repeats ? doneOn(d, t) : d.done_at && ymd(new Date(d.done_at)) === t);
  const later = []; for (let i = 1; i <= 6; i++) { const k = ymd(addDays(new Date(), i)); open.forEach(d => { if (!d.repeats && occursOn(d, k)) later.push(d); }); }
  const dayName = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date());
  const head = `<header class="phead" style="background-position:50% 50%"><div class="ttl"><p class="pk">${dayName}</p><h1>Today</h1><p>The few small steps you’re taking today. Small is&nbsp;plenty.</p></div></header>`;
  if (!S.drops.length) return `<div>${head}<section class="sec">${sellHtml({ line: active().length ? 'Drops are the small actions that move you forward. Add one for&nbsp;today.' : 'Today is for small steps toward what you want. First, name one thing you&nbsp;want.', act: active().length ? 'new-drop' : 'new-current' })}</section></div>`;
  return `<div>${head}
    <section class="sec">
    ${now.filter(d => !doneOn(d)).length ? `<div class="list">${impFirst(now.filter(d => !doneOn(d))).map(d => dropRow(d)).join('')}</div>` : `<p class="empty-note">Nothing placed on today yet.</p>`}
    <button class="dash" style="margin-top:12px" data-act="place-today">+ Bring a drop into today</button>
    ${waiting.length ? `<h2 class="h2">Still waiting<span class="stepbadge">${waiting.length}</span></h2><p class="sec-sub" style="margin-top:-6px">From earlier days. Tap one to bring it into today, or set it down.</p><div class="list">${waiting.map(d => dropRow(d)).join('')}</div>` : ''}
    ${doneToday.length ? `<h2 class="h2">Done today</h2><div class="list">${doneToday.map(d => dropRow(d)).join('')}</div>` : ''}
    ${later.length ? `<h2 class="h2">This week</h2><div class="list">${later.map(d => dropRow(d)).join('')}</div>` : ''}
    </section></div>`;
}

function dropsView() {
  const open = S.drops.filter(d => isOpen(d) && !(d.repeats && doneOn(d)));
  const lane = (n, list) => list.length ? `<h2 class="h2">${n}<span class="stepbadge">${list.length}</span></h2><div class="list">${list.map(d => dropRow(d)).join('')}</div>` : '';
  /* drops that move no current yet sit at the very top, asking to be given one */
  const loose = impFirst(open.filter(d => !d.current_id)), placed = open.filter(d => d.current_id), rest = placed.filter(d => !isImp(d));
  const looseLane = loose.length ? `<div class="loose"><h2 class="h2">No current yet<span class="stepbadge">${loose.length}</span></h2>
    <p class="sec-sub">Every drop flows best inside a current. Tap one to give it a current, or create a new current for it.</p>
    <div class="list">${loose.map(d => dropRow(d)).join('')}</div>
    <button class="dash" data-act="new-current">+ Create a current</button></div>` : '';
  const body = looseLane + lane('Important', placed.filter(isImp)) + STEPS.map((s, i) => lane(s, rest.filter(d => d.step === i + 1))).join('') + lane('Not placed yet', rest.filter(d => !d.step));
  const dh = `<header class="phead" style="background-position:85% 42%"><div class="ttl"><p class="pk">Your drops</p><h1>Drops</h1><p>Every action you’re taking, by where it is in the&nbsp;flow.</p></div></header>`;
  if (!S.drops.length) return `<div>${dh}<section class="sec">${sellHtml({ line: 'A drop is one small action. Drop by drop, a current carries you where you want to&nbsp;go.', act: active().length ? 'new-drop' : 'new-current' })}</section></div>`;
  return `<div>${dh}
    <section class="sec">${body || '<p class="empty-note">No drops yet.</p>'}<button class="dash" style="margin-top:14px" data-act="new-drop">+ A new drop</button></section></div>`;
}

/* the five stages, painted: seed, sapling, branch, tree and timber in a row on one hill, each named beneath */
const GROW_X = { seed: 13, sapling: 30, branch: 43, tree: 63, stump: 87 };
/* the five stages, labelled where they stand in the Trees header painting */
const growLabels = () => `<div class="grow-lab" aria-hidden="true">${Object.keys(GROWTH).map(g => `<span style="left:${GROW_X[g]}%">${GROWTH[g]}</span>`).join('')}</div>`;
/* the Seeds page lives in seeds.js (v1.94.0); this is the old Trees list, kept only in case seeds.js hasn’t loaded */
function ripplesView() {
  if (window.MMSeeds) { const v = MMSeeds.view(); return S.ripples.length ? v : v.replace('</header>', `</header><section class="sec sell-sec">${sellHtml({ line: 'Seeds are your ideas. Plant one, tend it, and watch the ones that matter&nbsp;grow.', act: 'new-ripple' })}</section>`); }
  const list = S.ripples.slice().sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  return `<div><header class="phead trees-head" role="img" aria-label="A seed, a sapling, a young branching tree, a full tree and a cut log in a row on a hill">${growLabels()}<div class="ttl"><h1>Trees</h1><p>Every idea starts as a seed. Plant it here, tend it, and watch the ones that matter grow into trees.</p></div></header>
    <section class="sec"><div class="glass catch" id="catch">${field({ name: 'idea', ph: 'Plant an idea…' })}<div class="btns" style="margin-top:10px"><button class="btn primary" data-act="add-ripple">Plant it</button></div></div>
    ${list.length ? `<div class="list" style="margin-top:16px">${list.map(r => { const cur = byId(r.current_id);
      return `<button class="rip" data-act="ripple" data-id="${r.id}"><span class="gico">${GICON[r.growth] || GICON.seed}</span><span class="t">${esc(r.text)}<small>${GROWTH[r.growth] || 'Seed'}${cur ? ' · ' + esc(cur.title) : ''}</small></span></button>`; }).join('')}</div>`
      : `<p class="empty-note" style="margin-top:10px">Seed, sapling, branch, tree, timber. Each idea grows at its own pace, and timber is one you’ve cut down to build with later.</p>`}</section></div>`;
}

/* what seeds.js reads and saves through, so a seed’s saves are the app’s own */
window.MMSeedsApi = () => ({ S, esc, one, fmtDate, ymd, nowIso, COL, GROWTH, GICON, cname, byId, active, field, openSheet, closeSheet, need, val, patch, insert, removeRow, toast, stopMic, track });

function crumbsOf(c) {
  const up = id => S.currents.find(x => x.id === id);
  const path = []; let p = c.parent_id && up(c.parent_id), guard = 0;
  while (p && guard++ < 20) { path.unshift(p); p = p.parent_id && up(p.parent_id); }
  const circ = (c.circles || []).length ? cname(c.circles[0]) : '';
  const bits = [circ ? `<button data-act="go-circle" data-pos="${c.circles[0]}">${esc(circ)}</button>` : '', ...path.map(x => `<button data-act="open" data-id="${x.id}">${esc(x.title)}</button>`)].filter(Boolean);
  return bits.length ? `<div class="crumbs">${bits.join(' › ')}</div>` : '';
}
/* v1.95.0: a current’s number, right under its name. One tap shows every number with the current that holds it; picking one puts
   this current there and moves the others down (or up) one, so #1 pushes everything else down */
function rankBtn(c) {
  if (c.kind === 'life' || c.status === 'complete') return '';
  return c.priority
    ? `<button class="rank-btn on" data-act="rank" data-id="${c.id}" aria-label="Priority number ${c.priority}. Change it"><b>#${c.priority}</b><span>Change number</span></button>`
    : `<button class="rank-btn" data-act="rank" data-id="${c.id}"><b>#</b><span>Give it a number</span></button>`;
}
function rankSheet(c) {
  const list = ranked().filter(x => x.id !== c.id), n = list.length + 1;
  const rows = Array.from({ length: n }, (_, i) => { const k = i + 1, here = list[i], mine = c.priority === k;
    return `<button class="rank-row${mine ? ' on' : ''}" data-act="rank-set" data-id="${c.id}" data-n="${k}"><b>#${k}</b><span>${mine ? 'Where it is now' : here ? `${esc(here.title)}<small>moves to #${k + 1}</small>` : 'At the end'}</span></button>`; }).join('');
  openSheet(`<p class="eyebrow">${esc(c.title)}</p><h2>Give it a number</h2><p class="lede">Pick where it goes. The ones below it move down&nbsp;one.</p>
    <div class="rank-list">${rows}</div>${c.priority ? `<button class="btn rank-none" data-act="rank-set" data-id="${c.id}" data-n="0">No number</button>` : ''}`);
}

/* v1.95.0: Details, a small document inside a current (under Attachments): headings, body text, bulleted and numbered lists,
   bold, italic, a quote and a divider. Saved as clean HTML in currents.details; only those tags survive, on save and on show */
const DOC_TAGS = { H1: 'h2', H2: 'h2', H3: 'h3', H4: 'h3', P: 'p', DIV: 'p', UL: 'ul', OL: 'ol', LI: 'li', B: 'b', STRONG: 'b', I: 'i', EM: 'i', BLOCKQUOTE: 'blockquote', HR: 'hr', BR: 'br', A: 'a' };
function docClean(html) {
  const src = document.createElement('template'); src.innerHTML = String(html || '');
  const walk = (from, to) => [...from.childNodes].forEach(n => {
    if (n.nodeType === 3) { to.appendChild(document.createTextNode(smart(n.nodeValue))); return; }
    if (n.nodeType !== 1) return;
    const tag = DOC_TAGS[n.tagName];
    if (!tag) { if (!/^(SCRIPT|STYLE|IFRAME|OBJECT|SVG|IMG|VIDEO)$/.test(n.tagName)) walk(n, to); return; }
    const el = document.createElement(tag);
    if (tag === 'a') { const h = n.getAttribute('href') || ''; if (!/^(https?:|mailto:)/i.test(h)) { walk(n, to); return; } el.href = h; el.target = '_blank'; el.rel = 'noopener'; }
    to.appendChild(el); if (tag !== 'hr' && tag !== 'br') walk(n, el);
  });
  const out = document.createElement('div'); walk(src.content, out);
  [...out.querySelectorAll('p,h2,h3,li,blockquote')].forEach(e => { if (!e.textContent.trim() && !e.querySelector('hr')) e.parentNode.removeChild(e); });
  return out.innerHTML.replace(/(<br>)+(<\/(p|li|h2|h3|blockquote)>)/g, '$2').trim();
}
function detailsHtml(c) {
  const d = docClean(c.details);
  return `<h2 class="h2">Details${d ? `<button class="act" data-act="details" data-id="${c.id}">Edit</button>` : ''}</h2>
    ${d ? `<div class="doc glass" data-act="details" data-id="${c.id}" role="button" tabindex="0" aria-label="Edit the details">${d}</div>`
        : `<button class="dash" data-act="details" data-id="${c.id}">+ Write the details: notes, plans, anything longer</button>`}`;
}
const DOC_TOOLS = [['h2', 'Heading'], ['h3', 'Subheading'], ['p', 'Body'], ['ul', '• List'], ['ol', '1. List'], ['b', '<b>B</b>'], ['i', '<i>I</i>'], ['blockquote', '“ Quote'], ['hr', '— Line']];
function detailsSheet(c) {
  openSheet(`<p class="eyebrow">${esc(c.title)}</p><h2>Details</h2>
    <div class="doc-tools" role="toolbar" aria-label="Formatting">${DOC_TOOLS.map(([k, l]) => `<button type="button" data-doc="${k}">${l}</button>`).join('')}</div>
    <div class="doc doc-ed" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Details" data-ph="Write here. Use the buttons above for headings and lists.">${docClean(c.details) || '<p><br></p>'}</div>
    ${btns()}`, async () => {
      const html = docClean($('.doc-ed', card).innerHTML);
      if (html !== (c.details || '')) await patch('currents', c, { details: html || null });
      render();
    }, { roomy: true });
  const ed = $('.doc-ed', card);
  $$('.doc-tools button, .btns button', card).forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));   // the keyboard stays up
  $$('.doc-tools button', card).forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.doc;
    if (document.activeElement !== ed) { ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); }
    if (k === 'ul') document.execCommand('insertUnorderedList');
    else if (k === 'ol') document.execCommand('insertOrderedList');
    else if (k === 'b') document.execCommand('bold');
    else if (k === 'i') document.execCommand('italic');
    else if (k === 'hr') document.execCommand('insertHorizontalRule');
    else {
      const inList = document.queryCommandState('insertUnorderedList') ? 'insertUnorderedList' : document.queryCommandState('insertOrderedList') ? 'insertOrderedList' : '';
      if (inList) document.execCommand(inList);
      document.execCommand('formatBlock', false, '<' + k + '>');
    }
  }));
}
function currentView(c) {
  const b = head(c, 'b'), a = head(c, 'a'), drops = dropsOf(c.id), loose = drops.filter(d => !d.step);
  const ch = kids(c.id), rel = related(c.id), rips = S.ripples.filter(r => r.current_id === c.id);
  const facts = [...(c.circles || []).map(p => `<span class="fact"><span class="dot" style="--c:${COL[p]}"></span>${esc(cname(p))}</span>`),
    c.target_date ? `<span class="fact when">By ${fmtDate(c.target_date)}</span>` : '',
    c.status === 'complete' ? '<span class="fact">Arrived</span>' : ''].filter(Boolean).join('');
  const lane = (label, list, step) => `<div class="step${list.length ? ' has' : ''}"><b>${label}</b>${impFirst(list).map(d => `<button class="drop${doneOn(d) ? ' done' : ''}${isImp(d) ? ' imp' : ''}" data-act="drop" data-id="${d.id}">${isImp(d) ? '<i class="impstar" aria-label="Important">★</i>' : ''}${esc(d.title)}</button>`).join('')}<button class="plus" data-act="new-drop" data-current="${c.id}" data-step="${step}">+ Add</button></div>`;
  return `<div><header class="phead tall"><div class="bar"><button class="pill back" data-act="back">‹ Back</button><button class="pill" data-act="edit" data-id="${c.id}">Edit</button></div>
    <div class="ttl">${crumbsOf(c)}<h1 class="cur-h1" data-act="title-edit" data-id="${c.id}" role="button" tabindex="0" aria-label="Edit the name: ${esc(c.title)}">${esc(c.title)}</h1>${rankBtn(c)}<button type="button" class="cu-ver" data-cu="hist" data-id="${c.id}">Update ${cuN(c)}</button></div></header>
    <section class="sec">${keepHtml(c)}<div class="glass abig">
      <button class="pt b" data-act="ab" data-id="${c.id}"><i>B</i><div><small>Where I’m going</small><p class="${b ? '' : 'empty'}">${b ? esc(b) : 'Tap to write where you’re going'}</p></div></button>
      <div class="mid"><span></span><em>the current between</em></div>
      <button class="pt a" data-act="ab" data-id="${c.id}"><i>A</i><div><small>Where I am</small><p class="${a ? '' : 'empty'}">${a ? esc(a) : 'Tap to write where you are'}</p></div></button>
    </div>${cuBlock(c)}${isTop(c) && (c.circles || []).length ? rlTiles(c) : ''}${(c.them || '').trim() ? `<div class="cur-them"><small>Who it’s for</small><p>${esc(c.them)}</p></div>` : ''}${facts ? `<div class="facts">${facts}</div>` : ''}
    ${attachHtml(c)}
    ${detailsHtml(c)}
    ${keepOf(c.id).length ? '' : `<button class="dash" data-act="keep-new" data-id="${c.id}" style="margin-top:8px">★ Keep something close, like allergies or a doctor’s number</button>`}
    <h2 class="h2">In motion<button class="act" data-act="new-drop" data-current="${c.id}">+ Drop</button></h2>
    <div class="steps">${loose.length ? lane('Not placed', loose, '') : ''}${STEPS.map((s, i) => lane(s, drops.filter(d => d.step === i + 1), i + 1)).join('')}</div>
    <h2 class="h2">Within this current<button class="act" data-act="new-current" data-parent="${c.id}">+ Add</button></h2>
    ${ch.length ? `<div class="list">${ch.map(x => row(x)).join('')}</div>` : `<button class="dash" data-act="new-current" data-parent="${c.id}">+ A current within this one</button>`}
    <h2 class="h2">Related currents<button class="act" data-act="relate" data-id="${c.id}">+ Link</button></h2>
    ${rel.length ? `<div class="list">${rel.map(x => row(x, { sub: false })).join('')}</div>` : '<p class="empty-note">None linked yet.</p>'}
    ${rips.length ? `<h2 class="h2">Seeds</h2><div class="list">${rips.map(r => `<button class="rip" data-act="ripple" data-id="${r.id}"><span class="gico">${GICON[r.growth] || GICON.seed}</span><span class="t">${esc(r.title || r.text)}<small>${GROWTH[r.growth] || 'Seed'}</small></span></button>`).join('')}</div>` : ''}
    </section></div>`;
}

/* v1.93.7: every goal holds its River and its Lake, the same sides the lake’s card shows when it’s a circle’s #1: River (Who I am,
   Who I was) and Lake (Kumara, Aramuk). Each a tap to edit the same field (labels and questions are drafts for Mystic) */
function rlTiles(c) {
  const pos = (c.circles || [])[0] || 1;
  const tile = (k, lab, w, ask, tone) => `<button class="rl-tile ${tone}" type="button" data-act="rl-edit" data-k="${k}" data-id="${c.id}"><small>${lab}</small><p class="${w ? '' : 'empty'}">${wordWrap(esc(w || ask))}</p>${PEN}</button>`;
  return `<div class="rl-tiles"><h3 class="rl-h river">River</h3>`
    + tile('river', 'Who I am', String(c.b_river || '').trim(), RIVER_ASK, 'river')
    + tile('river_was', 'Who I was', wasText(wasView(c, pos)), 'Who were you before this?', 'was')
    + `<h3 class="rl-h lake">Lake</h3>`
    + tile('lake', 'Kumara', String(c.b_lake || '').trim(), 'How does it feel to already have it?', 'lake')
    + tile('aramuk', 'Aramuk', String(c.a_lake || '').trim(), 'What feeling stands in the way? (optional)', 'aramuk') + `</div>`;
}

/* ---------- one circle’s own journey, shaped by Neville Goddard’s teaching: know what you want, feel why,
   step into the scene where it’s already true, become the one who has it, meet what’s in the way, and take one step from the end ---------- */
const CF_WANT = {
  1: [['Energy that lasts all day', 'I want energy that lasts all day.'], ['Time that’s truly mine', 'I want time that’s truly mine.'], ['Peace in my own mind', 'I want peace in my own mind.'], ['A body I love living in', 'I want a body I love living in.'], ['To do what lights me up', 'I want to do what lights me up.']],
  2: [['Deep closeness with my family', 'I want deep closeness with my family.'], ['A partner who truly sees me', 'I want a partner who truly sees me.'], ['Friends who feel like home', 'I want friends who feel like home.'], ['More time with the people I love', 'I want more time with the people I love.'], ['To be fully present with my kids', 'I want to be fully present with my kids.']],
  3: [['To be paid well for work I love', 'I want to be paid well for work I love.'], ['Work that changes lives', 'I want my work to change lives.'], ['Freedom over my time', 'I want freedom over my time.'], ['A thriving business', 'I want a thriving business.'], ['To be known for my gifts', 'I want to be known for my gifts.']],
  4: [['People living better because of me', 'I want people living better because of me.'], ['A family that feels my love long after', 'I want my family to feel my love long after I’m gone.'], ['Something that outlives me', 'I want to build something that outlives me.'], ['To give generously', 'I want to give generously.'], ['A name that stands for kindness', 'I want my name to stand for kindness.']],
  5: [['To know why I’m here', 'I want to know why I’m here.'], ['To live my calling every day', 'I want to live my calling every day.'], ['To feel guided', 'I want to feel guided.'], ['To use my gifts fully', 'I want to use my gifts fully.'], ['Peace that I’m on my path', 'I want to know I’m on my path.']] };
const CF_WHY = [['More time with my family', 'More time with my family.'], ['Freedom', 'Freedom to choose how I live.'], ['Peace of mind', 'Peace of mind.'], ['To feel fully alive', 'To feel fully alive.'], ['To give more', 'To give more to the people I love.'], ['Adventure', 'Adventure, and room to explore.']];
const CF_WHY_Q = ['Why do you want that?', 'And what would that make possible?', 'And what would that open up for the people you love?'];
/* what Mystica brings to each page when they go deeper: her question, three answers to tap, and the form her words take there */
const CF_DEEP = [null,
  { key: 'old', f: 'old', label: 'Who you’ve been', prompt: 'Before now, what were you carrying that felt heavy?', opts: ['Too much, honestly', 'Everyone else’s needs', 'A lot of worry'], form: 'past tense, starting with “I used to”' },
  { key: 'want', f: 'want', label: 'What you want', prompt: 'If you had this, what would it mean to you?', opts: ['I’d finally feel free', 'I’d know I’m enough', 'I could breathe again'], form: 'starting with “I want”' },
  { key: 'why', f: 'why', label: 'Why it matters', prompt: 'When did you first start wanting this?', opts: ['When I was a kid', 'After something hard', 'I’ve always wanted it'], form: 'one short reason, in their words' },
  { key: 'scene', f: 'scene', label: 'Step into it', prompt: 'Picture it already happening. What do you see?', opts: ['People I love, laughing', 'Me, feeling calm', 'Me, proud of myself'], form: 'present tense, a moment that’s already happening' },
  { key: 'new', f: 'new', label: 'Who you are now', prompt: 'Picture yourself there. How does it feel?', opts: ['Light', 'Strong', 'Like myself, finally'], form: 'present tense, starting with “I am” or “I’m”' },
  { key: 'block', f: 'truth', label: 'What’s in the way', prompt: 'Do you know where that doubt comes from?', opts: ['Maybe my childhood', 'I’m not sure', 'I’d rather not today'], form: 'what the them who already has it would say to that voice' },
  { key: 'step', f: 'step', label: 'One step', prompt: 'What would make this first step easier?', opts: ['Doing it with someone', 'Starting small', 'Making it fun'], form: 'one small action this week' },
  { key: 'reveal', f: '', label: 'Who you’re becoming', prompt: 'Looking at all of it, what do you notice?', opts: ['I’ve come a long way', 'I’m stronger than I knew', 'I’m ready'], form: '' }];
const CF_BLOCK = ['I don’t deserve it', 'Wanting this is selfish', 'I’ll be too much', 'It isn’t safe to have it', 'I have to earn it first', 'It’s too late for me'];
function circleFlow(pos) {
  if (!pos || $('.cflow')) return;
  const ci = circle(pos); if (!ci) return visionSheet(pos);
  const nm = esc(cname(pos)), c = COL[pos], ask = CIRC_ASK[pos - 1];
  const ck = '<i class="ck" aria-hidden="true"><svg viewBox="0 0 16 16" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5l3 3 6-7"/></svg></i>';
  const say = (f, list) => list.map(([t, s]) => `<button type="button" class="qchip sug" data-cf="say" data-f="${f}" data-s="${esc(s)}">${ck}${esc(t)}</button>`).join('');
  const sug = k => (SELF_SUG[pos] || SELF_SUG[1])[k].map(t => [t, SUG_SAY[t] || t]);
  const TKM = '<button class="tk-mini" type="button" data-cf="talk" aria-label="Talk it through with Mystica"><img class="tk-ico" src="stage/app/img/mystica-icon-88.webp" alt="" width="22" height="22"></button>';
  const btns = (next, need, skip, tk = TKM) => `<div class="btns"><button class="btn" type="button" data-cf="back">Back</button>${tk}<button class="btn primary" type="button" data-cf="next"${need ? ` data-need="${need}"` : ''}${skip ? ' data-skip' : ''}>${next}</button></div>`;
  /* v1.93.4: on a step with a field, talk it through is attached to the field (her face at its start), and not between Back and Next */
  const askF = o => `<div class="askbox">${field(o)}<button type="button" class="vg-btn tk-row" data-cf="talk" aria-label="Talk it through with Mystica"><img class="tk-ico" src="stage/app/img/mystica-icon-88.webp" alt="" width="28" height="28"><span>Or talk it through</span></button></div>`;
  const fbtns = (next, need, skip) => btns(next, need, skip, '');
  const k = (t) => `<small class="cf-k"><i></i>${nm} · ${t}</small>`;
  const bg = (img, y) => `<div class="bg"><div class="pic-bg" style="background-image:url(img/${img}.webp);--y:${y}px"></div></div>`;
  const STEPS = [
    `<div class="bg">${lakeSvg(pos, { view: TOUR_VIEW2 })}</div><small class="cf-k"><i></i>Circle ${pos} · ${nm}</small><h1>Who are you becoming <em>${ask}?</em></h1>
      <p>Let’s paint the life you want here so clearly it feels like it already exists.</p>${btns('Let’s begin')}`,
    `${bg('w-today', -70)}${k('Who you’ve been')}<h1>Who have you <em>been?</em></h1>
      <p>Honour the version of you that got you here. How did the old you show up?</p><div class="sugs">${say('old', sug('old'))}</div>${askF({ name: 'old', ph: 'I used to…', tone: 'a', mic: false })}${fbtns('Next', 'old')}`,
    `${bg('w-ease', -40)}${k('What you want')}<h1>What do you <em>really want?</em></h1>
      <p>Let yourself want it fully. Don’t worry about how yet.</p><div class="sugs">${say('want', CF_WANT[pos] || CF_WANT[1])}</div>${askF({ name: 'want', ph: 'I want…', tone: 'lk', mic: false })}${fbtns('Next', 'want')}`,
    `${bg('w-ease', -40)}${k('Why it matters')}<h1 class="cf-whyq">${CF_WHY_Q[0]}</h1>
      <div class="cf-echo"></div><div class="sugs">${say('why', CF_WHY)}</div>${askF({ name: 'why', ph: 'Because…', tone: 'lk', mic: false })}${fbtns('Next', 'why')}`,
    `${bg('w-trees', -150)}${k('Step into it')}<h1>Now, live it <em>as if it’s done.</em></h1>
      <p>Picture one moment that could only happen if it were already true. Where are you? Who’s with you? What do you hear them say?</p>
      ${askF({ name: 'scene', ph: 'I’m sitting with…', tone: 'lk', mic: false })}<p class="cf-how">There are a hundred ways it could come together. The how isn’t yours to carry.</p>${fbtns('Next', 'scene')}`,
    `${bg('w-trees', -150)}${k('Who you are now')}<h1>Who are you, <em>living this?</em></h1>
      <p>Say it as if it’s already true.</p><div class="sugs">${say('new', sug('new'))}</div>${askF({ name: 'new', ph: 'I am…', tone: 'lk', mic: false })}${fbtns('Next', 'new')}`,
    `${bg('w-today', -70)}${k('What’s in the way')}<h1>What part of you <em>doesn’t believe it yet?</em></h1>
      <p>Most of us carry a quiet voice that says we can’t have this. Tap any you hear.</p>
      <div class="sugs">${CF_BLOCK.map(t => `<button type="button" class="qchip sug" data-cf="pick" data-s="${esc(t)}">${ck}${esc(t)}</button>`).join('')}</div>
      <p class="cf-sub">What would the you who already has this say to that part?</p>${askF({ name: 'truth', ph: 'I’d say…', tone: 'lk', mic: false })}${fbtns('Next', '', true)}`,
    `${bg('w-ease', -40)}${k('One step')}<h1>One step <em>from the end.</em></h1>
      <p>Not to make it happen, but to live as if it already has. What’s one thing the you who has this would do this week?</p>
      ${askF({ name: 'step', ph: 'This week I’ll…', tone: 'lk', mic: false })}${fbtns('Next', '', true)}`,
    `<div class="bg">${lakeSvg(pos, { view: TOUR_VIEW })}</div><h1>This is who you’re becoming <em>${ask}.</em></h1>
      <p class="cf-known">In the Mystic Method app, ${CIRC_KNOWN[pos - 1]} <b>${nm}</b>.</p>
      <div class="glass pcard first selfcard cf-card"></div>
      <div class="btns"><button class="btn" type="button" data-cf="back">Back</button>${TKM}<button class="btn primary" type="button" data-cf="save">I’m ready</button></div>`];
  const LAST = STEPS.length - 1, WHY = 3;
  /* at the foot of every page, an invitation to go deeper with Mystica; she travels the whole journey with them */
  const deepBar = () => window.MysticaMoment ? `<button type="button" class="cf-deep" data-cf="deep"><i class="cf-orb" aria-hidden="true"></i><span><b>Go deeper</b><small>Talk anything through with Mystica</small></span><b class="go" aria-hidden="true">›</b></button>` : '';
  const box = document.createElement('div'); box.className = 'tour cflow'; box.style.setProperty('--cc', c);
  box.innerHTML = STEPS.map((h, i) => `<section class="slide${i ? '' : ' on'}" data-i="${i}">${h}</section>`).join('');
  const thread = {};
  document.body.appendChild(box); document.documentElement.classList.add('locked'); nav.hidden = true; fab.hidden = true;
  $$('textarea', box).forEach(grow); track('circle_flow_open', { circle: pos });
  let at = 0; const whys = [], blocks = [];
  const val = n => (($(`[name="${n}"]`, box) || {}).value || '').trim();
  const row = (label, text, cls = '') => text ? `<div class="cf-row ${cls}"><i>${label}</i><span>${esc(text)}</span></div>` : '';
  const paintWhy = () => { const q = $('.cf-whyq', box), e = $('.cf-echo', box);
    softText(q, CF_WHY_Q[Math.min(whys.length, CF_WHY_Q.length - 1)]);
    e.innerHTML = whys.map(w => `<span>${esc(w)}</span>`).join('');
    $$('[data-f=why]', box).forEach(x => x.classList.remove('on')); q.closest('.slide').scrollTo({ top: 0, behavior: 'smooth' }); };
  const go = i => { at = Math.max(0, Math.min(LAST, i));
    $$('.slide', box).forEach(sl => { const n = +sl.dataset.i; sl.classList.toggle('on', n === at); sl.classList.toggle('past', n < at); });
    const cur = $(`.slide[data-i="${at}"]`, box); if (cur) cur.scrollTop = 0;
    if (at === LAST) $('.cf-card', box).innerHTML = row('The picture', one(val('scene')), 'big') + row('What I want', one(val('want'))) + row('Why it matters', whys.join(' '))
      + row('Who I am now', one(val('new')), 'new') + row('Who I’ve been', one(val('old')), 'old')
      + row('What I’m letting go of', blocks.join(' · ')) + row('What I know now', one(val('truth'))) + row('My first step', one(val('step')), 'step');
    track('circle_flow_step', { circle: pos, step: at }); };
  const close = () => { box.classList.add('out'); document.documentElement.classList.remove('locked'); nav.hidden = false; fab.hidden = S.tab === 'lake' && !S.detail; setTimeout(() => box.remove(), 600); };
  requestAnimationFrame(() => box.classList.add('in'));
  box.addEventListener('input', e => { if (e.target.tagName === 'TEXTAREA') grow(e.target); });
  box._talk = () => { const stp = CF_DEEP[at] || { key: 'intro', label: 'Getting started', prompt: `What made you start with “${CIRC_SHORT[pos - 1]}”?`, opts: ['It’s where I feel stuck', 'It matters most to me', 'I’m just curious'] };
    return { key: `cf${pos}-${stp.key}`, label: stp.label, prompt: stp.prompt, opts: stp.opts, next: stp.next || '', form: stp.f ? stp.form : '',
      screen: `a guided journey for the circle about ${CIRC_SHORT[pos - 1].toLowerCase()}, on the step “${stp.label}”, which asks: “${$('.slide.on h1', box) ? $('.slide.on h1', box).textContent : ''}”.`,
      answers: { 'who they’ve been': val('old'), 'what they want': val('want'), 'why it matters': whys.concat(val('why') ? [val('why')] : []), 'the moment lived as if it’s done': val('scene'),
        'who they are, living it': val('new'), 'what doesn’t believe it yet': blocks, 'what they know now': val('truth'), 'their first step': val('step') },
      fill: stp.f ? text => { const ta = $(`[name="${stp.f}"]`, box); if (!ta) return; ta.value = text; grow(ta); ta.closest('.field') && ta.closest('.field').classList.add('glow'); } : null }; };
  box.addEventListener('click', async e => {
    const b = e.target.closest('[data-cf]'); if (!b) return; const t = b.dataset.cf;
    if (t === 'talk') return openTalk();
    if (t === 'back') {
      if (at === WHY && whys.length) { const ta = $('[name=why]', box); ta.value = whys.pop(); grow(ta); return paintWhy(); }   // back through the why answers one at a time
      return at ? go(at - 1) : (track('circle_flow_close', { circle: pos, step: 0 }), close()); }
    if (t === 'say') { const ta = $(`[name="${b.dataset.f}"]`, box), line = b.dataset.s, on = !b.classList.contains('on'); b.classList.toggle('on', on);
      const parts = ta.value.split(/(?<=[.!?])\s+/).map(x => x.trim()).filter(Boolean).filter(x => x.replace(/[.!?]$/, '') !== line.replace(/[.!?]$/, ''));
      if (on) parts.push(/[.!?]$/.test(line) ? line : line + '.'); ta.value = parts.join(' '); grow(ta); track('circle_flow_chip', { circle: pos, f: b.dataset.f }); return; }
    if (t === 'deep') { const stp = CF_DEEP[at] || CF_DEEP[1];
      track('circle_flow_deep', { circle: pos, step: stp.key, resumed: !!(thread.msgs && thread.msgs.length) });
      return MysticaMoment.open({ mode: 'deep', thread, step: stp, buy: VG_BUY, ctx: { pos },
        getCtx: () => ({ pos, area: AREAS[pos - 1][0] + ': ' + AREAS[pos - 1][1], step: { q: $('.slide.on h1', box) ? $('.slide.on h1', box).textContent : '', form: stp.form },
          answers: { 'who they’ve been': val('old'), 'what they want': val('want'), 'why it matters': whys.concat(val('why') ? [val('why')] : []), 'the moment lived as if it’s done': val('scene'),
            'who they are, living it': val('new'), 'what doesn’t believe it yet': blocks, 'what they know now': val('truth'), 'their first step': val('step') } }),
        onUse: text => { if (!stp.f) return; const ta = $(`[name="${stp.f}"]`, box); if (!ta) return; ta.value = text; grow(ta); ta.closest('.field') && ta.closest('.field').classList.add('glow'); } }); }
    if (t === 'pick') { const on = !b.classList.contains('on'); b.classList.toggle('on', on); const i = blocks.indexOf(b.dataset.s);
      if (on && i < 0) blocks.push(b.dataset.s); if (!on && i >= 0) blocks.splice(i, 1); track('circle_flow_block', { circle: pos }); return; }
    if (t === 'next') {
      if (b.dataset.need && !val(b.dataset.need)) { const ta = $(`[name="${b.dataset.need}"]`, box), f = ta.closest('.field'); ta.focus(); if (f) { f.classList.add('nudge'); setTimeout(() => f.classList.remove('nudge'), 900); } return; }
      if (at === WHY) { whys.push(one(val('why'))); const ta = $('[name=why]', box); ta.value = ''; grow(ta);
        if (whys.length < CF_WHY_Q.length) return paintWhy(); }   // three rounds of why, each one opening the picture wider
      return go(at + 1); }
    if (t === 'save') { b.disabled = true;
      const deep = { ...(ci.deep || {}), want: one(val('want')), why: whys, scene: one(val('scene')), blocks, truth: one(val('truth')), step: one(val('step')), at: nowIso() };
      const up = { updated_at: nowIso(), deep };
      if (val('old')) up.old_self = one(val('old')); if (val('new')) up.vision_lake = one(val('new')); if (val('scene')) up.vision_river = one(val('scene'));
      try { await patch('circles', ci, up); if (deep.step) await insert('drops', { title: deep.step, current_id: null, position: 0, notes: '', priority: 0 }); }
      catch (er) { b.disabled = false; return; }
      track('circle_flow_saved', { circle: pos, step: !!deep.step, blocks: blocks.length }); close();
      S.circle = null; selectCircle(pos); }
  });
}

/* ---------- Circle 1 (Self): five ways they’ve grown, from who they were to who they are now, and one headline ----------
   Circle 1 is what the whole app centres on, so while it’s empty the lake waits on it with an invitation.
   They name five pairs (who I was → who I am, said as true today), by talking with Mystica or on their own,
   and Mystica turns the five into one headline for who they are now. Kept in circles.deep (jsonb, no new columns):
     deep.five      [{ was, am }] × 5
     deep.headline  { text, by: 'mystica' | 'me', n, at }   (the text is also saved as vision_lake, who they are)
   Every word here is a draft for Mystic to change. */
const fiveOf = () => { const d = (circle(1) || {}).deep || {}; return Array.isArray(d.five) ? d.five.filter(x => x && (x.was || x.am)) : []; };
const hlOf = () => ((circle(1) || {}).deep || {}).headline || null;
const ICON_REDO = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg>';
/* the empty Circle 1: a clear call-out that this is where everything begins */
const oneEmpty = () => `<div class="c-empty c-one" style="--c:${COL[1]}"><span class="c1-tag">Start here</span>
  <h2 class="c1-h">Everything begins <em>with you.</em></h2>
  <p class="c1-p">Your other circles grow from this one. Name five ways you’ve grown, from who you were to who you are now.</p>
  <button class="ce-talk tk-color" type="button" data-act="five" data-talk="1">${TK_STAR}<span>Talk it through with Mystica</span></button>
  <button class="ce-self" type="button" data-act="five">I’ll write them myself</button></div>`;
/* the headline, shown a little differently each time the app opens: three looks, and one of the five pairs beneath */
/* the headline alone, with a small pencil in the corner. Its look changes a little each time the app opens (plain, a quote, or leaning left) */
const HL_LOOK = ['v0', 'v1', 'v2'];
const hlOpen = (() => { let n = 0; try { n = (+localStorage.getItem('mm-hl-open') || 0) + 1; localStorage.setItem('mm-hl-open', String(n)); } catch (e) {} return n; })();
const hlBy = h => h && h.by === 'me' ? 'Your words, from Mystica’s draft' : h && h.ai === false ? 'Made from your own words' : 'Written by Mystica · AI';   // ai false: Mystica couldn’t answer, so it was mixed from their lines
const PEN = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/></svg>';
const CHECK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const hlLen = t => { const n = String(t || '').length; return n > 150 ? ' longer' : n > 90 ? ' long' : ''; };
function oneCap() {
  const h = hlOf(), c = circle(1) || {};
  const top = `<small class="cap-k" style="--c:${COL[1]}"><i></i>Circle 1 · ${esc(cname(1))}</small>`;
  /* v1.93.7: no switch above the card; who they were (the headline of who they were, the five lines, old_self) shows in the
     #1 goal’s River tab, on its Who I was side, until the goal has its own (wasView) */
  const tg = topGoal(1); if (tg) return top + goalCapHtml(1, shownGoal(1));   // their #1 goal, in place of the headline (v1.92.0)
  const text = (h && h.text) || (c.vision_lake || '').trim();
  return top + lkCard({ pos: 1, edit: 'Edit your headline', words: text });
}
/* Mystica writes the headline (supabase/functions/mystica-headline): their five in, one present-tense line out.
   With a previous headline she writes a different take. If she can’t answer, the headline is made from their own
   “who I am” lines instead (remixHeadline), so they’re never left waiting */
const HL_FN = SB_URL + '/functions/v1/mystica-headline';
async function writeHeadline(five, n = 0, previous = '') {
  try {
    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 15000);
    const r = await fetch(HL_FN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal,
      body: JSON.stringify({ five: five.map(p => ({ was: p.was || '', am: p.am || '' })), previous }) });
    clearTimeout(tm); const j = await r.json();
    if (r.ok && j.headline) { track('headline_ai', { n }); return { text: one(j.headline), ai: true }; }
  } catch (e) { console.error(e); }
  track('headline_fallback', { n }); return { text: remixHeadline(five, n), ai: false };
}
function remixHeadline(five, n = 0) {
  const am = five.map(x => one(x.am || '').replace(/[.!?]+$/, '')).filter(Boolean)
    .map(t => /^i(\s|’)/i.test(t) ? 'I' + t.slice(1) : 'I’m ' + t.charAt(0).toLowerCase() + t.slice(1));
  if (!am.length) return '';
  const k = am.length, pick = j => am[(n * 2 + j) % k];
  if (k === 1) return pick(0) + '.';
  const three = k > 2 && (pick(0) + pick(1) + pick(2)).length <= 72;   // three short lines, or two longer ones
  const forms = [() => three ? `${pick(0)}, ${pick(1)} and ${pick(2)}.` : `${pick(0)} and ${pick(1)}.`, () => `${pick(0)} and ${pick(1)}.`, () => `Today, ${pick(0)} and ${pick(1)}.`];
  return forms[n % forms.length]();
}
async function saveHeadline(text, by, n) {
  const ci = circle(1); if (!ci) return;
  const headline = { text: one(text), by, n: n || 0, at: nowIso() };
  await patch('circles', ci, { deep: { ...(ci.deep || {}), headline }, vision_lake: headline.text, updated_at: nowIso() });
}
function headlineSheet() {
  const h = hlOf() || {};
  openSheet(`<p class="eyebrow">${esc(cname(1))} · who I am</p><h2>Your headline</h2>
    <p class="lede">Mystica wrote this from your five. Make it yours.</p>
    ${field({ name: 'hl', value: h.text || (circle(1) || {}).vision_lake || '', ph: 'I am…', tone: 'lk', mic: false })}
    <button class="hl-five" type="button" data-act="five">Change my five</button>${btns()}`,
  async () => { const t = one(val('hl')); if (!t) return need('hl', 'Add a few words first.'); if (t === h.text) return; await saveHeadline(t, 'me', h.n); });
}
/* the guided five: an opening, five pairs, the five together, then Mystica’s headline. Every step has Back */
function fiveFlow({ talk = false } = {}) {
  if ($('.cflow')) return; const ci = circle(1); if (!ci) return;
  const prev = fiveOf(), pairs = [0, 1, 2, 3, 4].map(i => ({ was: (prev[i] || {}).was || '', am: (prev[i] || {}).am || '' }));
  const nm = esc(cname(1)), h0 = hlOf();
  const TKM = `<button class="tk-mini" type="button" data-ff="talk" aria-label="Talk it through with Mystica">${TK_STAR}</button>`;
  const back = '<button class="btn ff-back" type="button" data-ff="back">Back</button>';
  const dots = i => `<span class="ff-dots" aria-label="${i} of 5">${[1, 2, 3, 4, 5].map(k => `<i class="${k < i ? 'done' : k === i ? 'on' : ''}"></i>`).join('')}</span>`;
  const HQ = ['One way <em>you’ve grown.</em>', 'Another way <em>you’ve grown.</em>', 'A third way <em>you’ve grown.</em>', 'A fourth. <em>Keep going.</em>', 'And <em>the fifth.</em>'];
  const STEPS = [
    `<div class="bg">${lakeSvg(1, { view: TOUR_VIEW2 })}</div><small class="cf-k"><i></i>Circle 1 · ${nm}</small><h1>Who you were. <em>Who you are.</em></h1>
      <p>Name five ways you’ve grown. For each one: who you were then, and who you are now. Not who you’re becoming. Who you already are.</p>
      <button class="ce-talk tk-color ff-talk" type="button" data-ff="talk">${TK_STAR}<span>Talk it through with Mystica</span></button>
      <div class="btns">${back}<button class="btn primary" type="button" data-ff="next">I’ll write them myself</button></div>`,
    ...pairs.map((p, i) => `<div class="bg"><div class="pic-bg" style="background-image:url(img/${['w-today', 'w-ease', 'w-trees', 'w-ease', 'w-today'][i]}.webp);--y:${[-70, -40, -150, -40, -70][i]}px"></div></div>
      <small class="cf-k"><i></i>${nm} · ${i + 1} of 5 ${dots(i + 1)}</small><h1>${HQ[i]}</h1><p>Who you were, and who you are today.</p>
      ${field({ name: 'was' + i, label: 'Who I was', value: p.was, ph: 'I was…', tone: 'a', mic: false })}<div class="ff-arrow" aria-hidden="true">↓</div>
      ${field({ name: 'am' + i, label: 'Who I am now', value: p.am, ph: 'I am…', tone: 'lk', mic: false })}
      <div class="btns">${back}${TKM}<button class="btn primary" type="button" data-ff="next" data-i="${i}">${i < 4 ? 'Next' : 'See all five'}</button></div>`),
    `<div class="bg">${lakeSvg(1, { view: TOUR_VIEW })}</div><small class="cf-k"><i></i>${nm} · your five</small><h1>Look how <em>far you’ve come.</em></h1>
      <div class="ff-list"></div><div class="btns">${back}<button class="btn primary" type="button" data-ff="next">Show me who I am</button></div>`,
    `<div class="bg">${lakeSvg(1, { view: TOUR_VIEW })}</div><small class="cf-k"><i></i>${nm} · who I am</small><h1>This is <em>who you are.</em></h1>
      <div class="ff-mix" aria-hidden="true"></div><p class="ff-mixing" role="status"></p>
      <div class="ff-hl"><button class="ed-pen" type="button" data-ff="edit" aria-label="Edit your headline">${PEN}</button><p class="ff-hl-t"></p>
        <div class="fbox lk ff-hl-ed" hidden><textarea name="hl" rows="2" placeholder="I am…"></textarea></div>
        <div class="ff-hl-foot"><span class="ff-by">${hlBy(null)}</span><button class="ff-redo" type="button" data-ff="redo">${ICON_REDO}<span>Refresh</span></button></div></div>
      <div class="btns">${back}<button class="btn primary" type="button" data-ff="save">Keep it</button></div>`];
  const REVIEW = 6, HL = 7, LAST = HL;
  const box = document.createElement('div'); box.className = 'tour cflow fiveflow'; box.style.setProperty('--cc', COL[1]);
  box.innerHTML = STEPS.map((x, i) => `<section class="slide${i ? '' : ' on'}" data-i="${i}">${x}</section>`).join('');
  document.body.appendChild(box); document.documentElement.classList.add('locked'); nav.hidden = true; fab.hidden = true;
  $$('textarea', box).forEach(grow); track('five_open', { talk, refill: prev.length });
  /* buttons beside the fields keep the keyboard up while they type (forms on phones, rule 2) */
  $$('.btns button, .ed-pen, .ff-redo', box).forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));
  let at = 0, hl = h0 ? { ...h0 } : null, hlFor = h0 ? JSON.stringify(prev) : '';
  const v = n => (($(`[name="${n}"]`, box) || {}).value || '').trim();
  const read = () => pairs.forEach((p, i) => { p.was = one(v('was' + i)); p.am = one(v('am' + i)); });
  const full = p => p.was && p.am, nextOpen = () => pairs.findIndex(p => !full(p));
  const paintHl = () => { const t = $('.ff-hl-t', box); if (!hl) return; wordSwap(t, esc(hl.text), 1, ''); softText($('.ff-by', box), hlBy(hl)); };
  /* while she writes, their five “who I am” lines swirl together above the card and melt into one; then the headline arrives */
  const makeHl = async (n, lead = 0) => { const card = $('.ff-hl', box); if (card.classList.contains('busy')) return; card.classList.add('busy');
    const was = hl && hl.text, mixed = mix(lead), res = await writeHeadline(pairs, n, n ? (was || '') : '');
    await mixed; card.classList.remove('busy'); box.classList.remove('mixing'); softText($('.ff-mixing', box), '');
    hl = { text: res.text, by: 'mystica', n, ai: res.ai }; hlFor = JSON.stringify(pairs); paintHl(); };
  const mix = (lead = 0) => { if (CALM()) lead = 0; const m = $('.ff-mix', box), calm = CALM(), lines = pairs.map(p => p.am).filter(Boolean);
    box.classList.add('mixing'); softText($('.ff-mixing', box), 'Mixing your five…');
    m.innerHTML = lines.map(t => `<span>${esc(t.length > 34 ? t.slice(0, 32).replace(/\s+\S*$/, '') + '…' : t)}</span>`).join('') + '<i class="ff-core"></i>';
    const D = calm ? 1200 : 2400;   // lead: wait for the step to arrive, so they see the five before they mix
    $$('span', m).forEach((sp, i) => { const a0 = i * 72 - 90, R = 92, ry = .5;
      const at = (u, r, op, bl) => { const a = (a0 + u * 320) * Math.PI / 180; return { transform: `translate(-50%,-50%) translate(${Math.cos(a) * r}px,${Math.sin(a) * r * ry}px) scale(${.75 + r / R * .25})`, opacity: op, filter: `blur(${bl}px)` }; };
      sp.animate(calm ? [{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: 1, offset: .7 }, { opacity: 0 }]
        : [at(0, R * 1.1, 0, 4), at(.15, R, 1, 0), at(.55, R * .7, 1, 0), at(.85, R * .2, .8, 2), at(1, 0, 0, 8)],
        { duration: D, delay: lead + (calm ? 0 : i * 60), easing: 'cubic-bezier(.45,0,.35,1)', fill: 'both' }); });
    const core = $('.ff-core', m); core.animate(calm ? [{ opacity: 0 }, { opacity: 0 }] : [{ opacity: 0, transform: 'translate(-50%,-50%) scale(.2)' }, { opacity: 0, offset: .6 }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1.3)', offset: .9 }, { opacity: 0, transform: 'translate(-50%,-50%) scale(2.2)' }], { duration: D + 300, delay: lead, fill: 'both' });
    return new Promise(z => setTimeout(z, lead + D + (calm ? 0 : 300))); };
  const go = i => { read(); at = Math.max(0, Math.min(LAST, i));
    $$('.slide', box).forEach(sl => { const n = +sl.dataset.i; sl.classList.toggle('on', n === at); sl.classList.toggle('past', n < at); });
    const cur = $(`.slide[data-i="${at}"]`, box); if (cur) cur.scrollTop = 0; box.scrollLeft = 0;
    if (at === REVIEW) $('.ff-list', box).innerHTML = pairs.map((p, k) => `<button type="button" class="ff-pair" data-ff="edit-pair" data-i="${k}"><span class="was">${esc(p.was)}</span><i aria-hidden="true">→</i><span class="am">${esc(p.am)}</span></button>`).join('');
    if (at === HL) { if (!hl || hlFor !== JSON.stringify(pairs)) makeHl(hl ? (hl.n || 0) + 1 : 0, 900); else paintHl(); }
    track('five_step', { step: at }); };
  const close = () => { box.classList.add('out'); document.documentElement.classList.remove('locked'); nav.hidden = false; fab.hidden = S.tab === 'lake' && !S.detail; setTimeout(() => box.remove(), 600); };
  /* a missing answer: the field glows pink with a small nudge and a note; focus stays where it is (rule 3) */
  const nudge = name => { const f = $(`[name="${name}"]`, box).closest('.field'); f.classList.remove('ff-miss'); void f.offsetWidth; f.classList.add('ff-miss');
    if (!(f.nextElementSibling && f.nextElementSibling.classList.contains('ff-err'))) f.insertAdjacentHTML('afterend', '<p class="ff-err">Add a few words here.</p>'); };
  box.addEventListener('input', e => { if (e.target.tagName !== 'TEXTAREA') return; grow(e.target); const f = e.target.closest('.field');
    if (f) { f.classList.remove('ff-miss'); const n = f.nextElementSibling; if (n && n.classList.contains('ff-err')) n.remove(); } });
  requestAnimationFrame(() => box.classList.add('in'));
  /* talking it through: Mystica asks about one change at a time; each pair she offers lands in the next open pair */
  const split = t => { t = one(t); let parts = t.split(/\s*(?:→|->)\s*/);
    if (parts.length < 2) { const s = t.split(/(?<=[.!?])\s+/); parts = s.length > 1 ? [s[0], s.slice(1).join(' ')] : /^i (was|used to)\b/i.test(t) ? [t, ''] : ['', t]; }
    const am = parts.slice(1).join(' ').replace(/^(and )?(now|today),?\s+/i, '').trim();
    return { was: parts[0].trim(), am: am ? am.charAt(0).toUpperCase() + am.slice(1) : '' }; };
  box._talk = () => { read(); const done = pairs.filter(full);
    return { key: 'five', label: 'Who you were, who you are', prompt: 'What’s one way you’ve changed?', opts: ['I’m kinder to myself', 'I speak up more', 'I slow down more'], next: 'And who were you before that change?',
      form: 'one pair as two short sentences: first who they were (“I was…” or “I used to…”), then who they are now, true today, in the present tense (“Now I’m…”). Not who they’re becoming',
      screen: `a guided step in the circle about themselves, where they name five ways they’ve grown: for each, who they were and who they are now, as it’s true today. They have ${done.length} of 5 so far. Ask about one change at a time, and when they’ve described one, offer it back as a pair.`,
      answers: Object.fromEntries(pairs.map((p, k) => [`pair ${k + 1}`, full(p) ? `${p.was} → ${p.am}` : ''])),
      fill: text => { read(); const k = Math.max(0, nextOpen()), pr = split(text);
        ['was', 'am'].forEach(f => { if (!pr[f]) return; const ta = $(`[name="${f + k}"]`, box); ta.value = pr[f]; grow(ta); const fb = ta.closest('.fbox'); if (fb) { fb.classList.add('glow'); setTimeout(() => fb.classList.remove('glow'), 1600); } });
        read(); const n = pairs.filter(full).length; track('five_talk_pair', { n });
        if (n >= 5) { setTimeout(() => go(REVIEW), 300); return; }
        go(nextOpen() + 1);
        return { keep: true, say: `That’s ${n} of 5. What’s another way you’ve changed?`, opts: ['How I treat myself', 'How I show up for others', 'How I handle hard days'] }; } }; };
  box._self = () => go(Math.max(0, nextOpen()) + 1);
  box.addEventListener('click', async e => {
    const b = e.target.closest('[data-ff]'); if (!b) return; const t = b.dataset.ff;
    if (t === 'talk') return openTalk();
    if (t === 'back') { if (at === HL && !$('.ff-hl-ed', box).hidden) return toggleEd(false); return at ? go(at - 1) : (track('five_close', { step: 0 }), close()); }
    if (t === 'edit-pair') return go(+b.dataset.i + 1);
    if (t === 'next') {
      if (b.dataset.i != null) { const i = +b.dataset.i, miss = ['was' + i, 'am' + i].filter(n => !v(n)); if (miss.length) return miss.forEach(nudge); }
      return go(at === 0 ? 1 : at + 1); }
    if (t === 'edit') return toggleEd($('.ff-hl-ed', box).hidden);
    if (t === 'redo') { if ($('.ff-hl', box).classList.contains('busy')) return; toggleEd(false, true); return makeHl((hl ? hl.n || 0 : 0) + 1); }
    if (t === 'save') { if (!$('.ff-hl-ed', box).hidden) toggleEd(false); if (!hl || !hl.text) return; b.disabled = true; read();
      const deep = { ...(ci.deep || {}), five: pairs.map(p => ({ was: p.was, am: p.am })), headline: { ...hl, at: nowIso() } };
      try { await patch('circles', ci, { deep, vision_lake: hl.text, updated_at: nowIso() }); } catch (er) { b.disabled = false; return; }
      track('five_saved', { by: hl.by, refreshes: hl.n || 0 }); close(); S.circle = null; selectCircle(1); }
  });
  /* editing the headline in place: the words turn into a field, and back again with their changes */
  function toggleEd(on, discard) { const ed = $('.ff-hl-ed', box), ta = $('textarea', ed), p = $('.ff-hl-t', box), eb = $('[data-ff="edit"]', box);
    if (on) { if (!hl) return; ta.value = hl.text; ed.hidden = false; p.hidden = true; grow(ta); eb.innerHTML = CHECK; eb.setAttribute('aria-label', 'Done'); eb.classList.add('on'); return; }
    if (!discard && hl && one(ta.value) && one(ta.value) !== hl.text) hl = { ...hl, text: one(ta.value), by: 'me' };
    ed.hidden = true; p.hidden = false; eb.innerHTML = PEN; eb.setAttribute('aria-label', 'Edit your headline'); eb.classList.remove('on'); paintHl(); }
  if (prev.length >= 5) go(REVIEW);
  if (talk) setTimeout(() => openTalk(), 650);
}

/* ---------- goals, circle by circle (v1.92.0) ----------
   A goal is a top-level current in a circle (its first circle); currents.goal_rank is its place there, 1 being the circle’s
   #1 goal, which the lake shows. Separate from priority, which ranks every current across all circles.
   Five gentle prompts, one for each step of the Mystic Method, each one skippable; then they drag their goals into order.
   The first five are the circle’s Level 5 goals; any after them sit on the next level down (Level 25).
   Every word here is a draft for Mystic to change. */
const byGoal = (a, b) => (a.goal_rank == null) - (b.goal_rank == null) || (a.goal_rank ?? 0) - (b.goal_rank ?? 0)
  || (a.priority == null) - (b.priority == null) || (a.priority ?? 0) - (b.priority ?? 0) || String(a.created_at).localeCompare(String(b.created_at));
const goalsOf = pos => active().filter(c => isTop(c) && (c.circles || [])[0] === pos).sort(byGoal);
const topGoal = pos => { const g = goalsOf(pos)[0]; return g && g.goal_rank != null ? g : null; };
/* what each circle holds, in a line (circle 2 tries on how people see you, alongside the people you love) */
const GOAL_AREA = ['You: your body, your mind, your heart, and how you treat yourself.',
  'The people closest to you, and how the people around you see you.',
  'Your work, and what it creates in the world.',
  'What you’ll leave behind, and who it lives on in.',
  'Why you’re here, and how you live it.'];
/* one prompt for each step (Clarify, Visualize, Feel, Follow, Enjoy): a question, and a line to make it easy */
const GOAL_Q = [
  [['What do you want most <em>for yourself?</em>', 'Say it as if it’s already true. Big or small, both count.'],
   ['Picture yourself a year from now. <em>What do you see?</em>', 'How you look, how you spend your days, how you carry yourself.'],
   ['How do you want to <em>feel, day to day?</em>', 'A goal can be a feeling, like “I’m at peace with myself.”'],
   ['What do you want to <em>keep doing for yourself?</em>', 'A practice, a habit, a promise you make to you.'],
   ['What would you love <em>to enjoy more?</em>', 'Rest, play, adventure. Whatever lights you up.']],
  [['What do you want with <em>the people closest to you?</em>', 'A partner, your family, your friends. Say it as if it’s already true.'],
   ['How do you want the people around you <em>to see you?</em>', 'When they think of you, what do you hope comes to mind?'],
   ['How do you want to feel <em>when you’re together?</em>', 'Close, trusted, at ease, full of laughter.'],
   ['What do you want to <em>keep showing up for?</em>', 'The way you love, listen and keep your word.'],
   ['What would you love <em>to share with them?</em>', 'Moments, trips, traditions, a table full of people.']],
  [['What do you want your work <em>to create?</em>', 'Say it as if it’s already true.'],
   ['Picture your work reaching the people it’s for. <em>What’s happening?</em>', 'Who it reaches, what changes for them, what it brings you.'],
   ['How do you want to <em>feel about your work?</em>', 'Proud, free, lit up, at ease.'],
   ['What do you want to <em>build or practise?</em>', 'A skill, a rhythm, a way of working.'],
   ['What part of your work would you love <em>to do more of?</em>', 'The part you’d do even if no one paid you.']],
  [['What would you love <em>to leave behind?</em>', 'Say it as if it’s already true.'],
   ['Picture the people living better because of you. <em>Who are they?</em>', 'Family, friends, people you’ll never meet.'],
   ['What do you want people to feel <em>when they remember you?</em>', 'Loved, believed in, braver.'],
   ['What do you want <em>to give, again and again?</em>', 'Your time, your care, your gifts.'],
   ['What would you love <em>to pass on?</em>', 'A lesson, a tradition, something you made.']],
  [['What do you feel <em>you’re here to do?</em>', 'It doesn’t have to be certain. A hunch is enough.'],
   ['When you’re living your purpose, <em>what does a day look like?</em>', 'Where you are, who you’re with, what you’re doing.'],
   ['How do you want to feel <em>about your path?</em>', 'Guided, sure, at peace with where it leads.'],
   ['What would help you live it <em>every day?</em>', 'A practice, a choice, a way of starting the day.'],
   ['What brings you <em>the deepest joy?</em>', 'The moments you feel most like you.']]];
const GRIP = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>';
/* the lake’s words for a circle with a #1 goal: the goal itself, in their words */
/* a circle with words but no goals yet: a small invitation beneath its words */
/* v1.93.3: once they’ve done something here (words, or any goals) it’s a quiet “Update”; only a truly empty circle asks the question (drafts for Mystic) */
const ctaLabel = pos => named(pos) || goalsOf(pos).length ? 'Update' : 'What do you want here?';
const goalInvite = pos => `<button class="g-inv" type="button" data-act="goals" data-pos="${pos}" style="--c:${COL[pos]}">${ctaLabel(pos)}<b aria-hidden="true">›</b></button>`;
/* v1.93.2: the lake’s words sit in one card (the v1.85 look Mystic prefers): left-aligned serif, a round pencil in its top right corner.
   Mystica’s button goes in the card’s foot (.lk-ask, assist.js) in every state; “My #1 goal” stays a plain label */
/* v1.93.4: Mystica is a clear call to action in the same place in every state of the card (its foot, on the left), and the
   quiet action (“Update ›”, “Add it ›”) sits on the right. assist.js puts her button in .lk-ask; view says what she’s about */
const lkFoot = (pos, view, right, id) => `<div class="lk-foot"><span class="lk-ask" data-view="${view}" data-pos="${pos}"${id ? ` data-id="${id}"` : ''}></span>${right || ''}</div>`;
/* v1.93.5: the pencil in the card’s top right corner, in every state, opens a quick window to edit that one thing (with the way
   into the goals flow for the whole circle); the foot holds Mystica’s “Update”, to rethink the circle with her. The words are a
   tap away too; long words show three lines and a quiet “More” */
const lkCard = ({ pos, edit, label, words, sub, was, empty, view, id, body }) => { const v = (view || (was ? 'was' : 'am')) + (empty ? '-empty' : '');
  return `<div class="hl v2 lk-card${was ? ' was' : ''}${empty ? ' empty' : ''}${body ? ' lk-was5' : ''}" style="--c:${COL[pos]}"><button class="ed-pen" type="button" data-act="qedit" data-pos="${pos}" data-v="${v}"${id ? ` data-id="${id}"` : ''} aria-label="${edit || 'Edit'}">${PEN}</button>${label ? `<small class="g1-k"><span>${label}</span></small>` : ''}${body || `<button class="hl-t${hlLen(words)}" type="button" data-act="qedit" data-pos="${pos}" data-v="${v}"${id ? ` data-id="${id}"` : ''}>${wordWrap(esc(words))}</button>`}<button class="lk-more" type="button" data-more>More<b aria-hidden="true">⌄</b></button>${sub ? `<span class="feel">${wordWrap(esc(sub))}</span>` : ''}${lkFoot(pos, v, '', id)}</div>`; };
/* the quick edit: one field for the one thing on the card, Save in pink, Cancel; and, quieter, the goals flow for the whole circle.
   Circle 1’s five lines of who they were keep their own editor (the five) */
function quickEdit(el) {
  const pos = +el.dataset.pos || S.circle || 1, v = el.dataset.v || 'am', c = circle(pos); if (!c) return;
  const nm = esc(cname(pos)), more = `<button class="qe-flow" type="button" data-act="goals" data-pos="${pos}">${TK_STAR}<span>Rethink all my goals, step by step</span><b aria-hidden="true">›</b></button>`;
  if (RL_FIELD[v]) { const g = byId(el.dataset.id) || topGoal(pos); if (!g) return goalsFlow(pos);
    return rlSheet(g, v, `${nm} · ${v === 'lake' || v === 'aramuk' ? 'Lake' : 'River'}`, more, pos); }
  if (v === 'goal') { const g = byId(el.dataset.id) || topGoal(pos); if (!g) return goalsFlow(pos);
    return openSheet(`<p class="eyebrow">${nm} · my #1 goal</p><h2>Your #1 goal</h2>${field({ name: 'g', label: 'In your words', value: g.title, ph: 'I…', tone: 'lk', mic: false })}${btns()}${more}`,
      async () => { const t = one(val('g')); if (!t) return false; await patch('currents', g, { title: t }); }); }
  if (v.startsWith('was')) { const hw = ((c.deep || {}).headline_was || {}).text;
    if (pos === 1 && hw && !(c.old_self || '').trim()) { closeSheet(true); return fiveFlow({}); }
    return openSheet(`<p class="eyebrow">${nm} · who I was</p><h2>Who were you before this journey?</h2><p class="lede">Name it, so you can see how far you’ve come.</p>
      ${field({ name: 'old', label: 'Who I was', value: c.old_self || '', ph: 'I was someone who…', tone: 'a', mic: false })}${btns()}${more}`,
      async () => { await patch('circles', c, { old_self: one(val('old')), updated_at: nowIso() }); }); }
  if (pos === 1 && fiveOf().length) return headlineSheet();
  const nw = (c.vision_lake || '').trim(), rv = (c.vision_river || c.vision || '').trim(), onRiver = !nw && rv;
  return openSheet(`<p class="eyebrow">${nm} · who I am</p><h2>Who are you becoming?</h2><p class="lede">Say it as if it’s already true.</p>
    ${field({ name: 'am', label: 'Who I am', value: nw || rv, ph: 'I’m someone who…', tone: 'lk', mic: false })}${btns()}${more}`,
    async () => { const t = one(val('am')); await patch('circles', c, onRiver ? { vision_river: t, vision: t, updated_at: nowIso() } : { vision_lake: t, updated_at: nowIso() }); });
}
/* v1.93.7: one side of a goal’s River or Lake: one field, Save in pink, Cancel. Saved, the card comes back on the same tab and the
   same side. Used from the lake’s card and from the goal’s own page. The questions and labels are drafts for Mystic */
function rlSheet(g, k, eyebrow, more = '', pos = (g.circles || [])[0] || S.circle || 1) {
  const q = rlQ(g, k, pos);
  const now = k === 'river_was' ? String(g.a_river || '').trim() || wasText(wasView(g, pos)) : String(g[RL_FIELD[k]] || '');
  return openSheet(`<p class="eyebrow">${eyebrow}</p><h2>${q.h}</h2><p class="lede">${q.lede || esc(g.title)}</p>
    ${field({ name: 'rl', label: q.label, value: now, ph: q.ph, tone: q.tone, mic: false })}${btns()}${more}`,
    async () => { await patch('currents', g, { [RL_FIELD[k]]: one(val('rl')) }); S.cardTab = q.tab; S.side = { ...(S.side || {}), [q.tab]: q.side }; });
}
/* an empty circle that has begun invites them to name who they are (a draft for Mystic) */
const AM_EMPTY = 'Who are you becoming? Say it as if it’s already true.';
const addIt = (pos, act) => `<button class="g-inv" type="button" data-act="${act}" data-pos="${pos}" style="--c:${COL[pos]}">Add it<b aria-hidden="true">›</b></button>`;
/* v1.93.7: the #1 goal’s card. Goal (the default) is compact, with one state. River and Lake open the card taller (the painting
   holds still), each with one line that introduces it and two sides in a small switch:
   - River, your identity, from point A to point B: Who I am (b_river, already having it) / Who I was (a_river; until the goal has
     its own, whatever the circle’s Who I was showed: the headline of who they were, the five lines, old_self, so nothing written
     is lost). The same two in every circle, whoever else the goal is about.
   - Lake, how it feels: Kumara (b_lake, the feeling you’re creating) / Aramuk (a_lake, the feeling in the way, optional).
   Every goal holds all of it (any goal can become #1), in columns it already had (supabase/002_a_to_b.sql). Her “Update” stays in
   the foot on every tab; the pencil edits the side showing; an empty side asks a soft question, and a tap opens its quick edit.
   ALL the words here (intros, side names, labels, questions) are drafts for Mystic to rewrite */
const GTABS = [['goal', 'Goal'], ['river', 'River'], ['lake', 'Lake']];
const RL_FIELD = { river: 'b_river', river_was: 'a_river', lake: 'b_lake', aramuk: 'a_lake' };
const RIVER_ASK = 'Who are you, already having this?';   // a draft for Mystic
/* Who I was: the goal’s own a_river; until it has one, what the circle’s Who I was used to show */
function wasView(g, pos) {
  const a = String(g.a_river || '').trim(); if (a) return { text: a };
  const c = circle(pos) || {}, hw = pos === 1 && (((c.deep || {}).headline_was) || {}).text, lead = (c.old_self || '').trim();
  if (hw) return { text: hw };
  const five = pos === 1 ? fiveOf().map(x => (x.was || '').trim()).filter(Boolean) : [];
  if (five.length) return { lead, five };
  return lead ? { text: lead } : {};
}
const wasText = w => w.text || w.lead || (w.five || []).join(' ') || '';
/* the questions and labels for each side’s quick edit (drafts for Mystic) */
function rlQ(g, k, pos) {
  return ({
    river: { h: RIVER_ASK, label: 'River · Who I am', ph: 'I’m someone who…', tone: 'b', tab: 'river', side: 'one' },
    river_was: { h: 'Who were you before this?', lede: 'Name it, so you can see how far you’ve come.', label: 'River · Who I was', ph: 'I was someone who…', tone: 'a', tab: 'river', side: 'two' },
    lake: { h: 'How does it feel to already have it?', label: 'Lake · Kumara', ph: 'It feels…', tone: 'lk', tab: 'lake', side: 'one' },
    aramuk: { h: 'What feeling stands in the way?', lede: 'Optional. Naming it helps you see it, and move through it.', label: 'Lake · Aramuk', ph: 'The feeling in the way is…', tone: 'a', tab: 'lake', side: 'two' } })[k];
}
const GT_INTRO = {   // drafts for Mystic
  river: 'Your river is your story: who you were, and who you’re becoming.',
  lake: 'Your lake is how it feels.' };
/* the lake’s line names only the side showing, in that side’s colour (Mystic, v1.93.7; drafts) */
const LAKE_SAY = { one: 'Kumara is the feeling you’re creating.', two: 'Aramuk is the feeling that stands in the way.' };
const gtSay = (t, s) => t === 'lake' ? `<span class="gt-say ${s}">${LAKE_SAY[s]}</span>` : '';
const gtTab = () => (GTABS.some(t => t[0] === S.cardTab) ? S.cardTab : 'goal');
const gtSide = t => ((S.side || {})[t] === 'two' ? 'two' : 'one');
const gtNames = t => t === 'lake' ? ['Kumara', 'Aramuk'] : ['Who I am', 'Who I was'];
/* which field the pencil edits: the side showing */
const gtKey = t => t === 'goal' ? 'goal' : t === 'lake' ? (gtSide(t) === 'two' ? 'aramuk' : 'lake') : (gtSide(t) === 'two' ? 'river_was' : 'river');
const gtEdit = k => ({ goal: 'Edit your #1 goal', river: 'Edit who I am', river_was: 'Edit who I was', lake: 'Edit Kumara', aramuk: 'Edit Aramuk' })[k] || 'Edit';
const qa = (pos, g, k) => `data-act="qedit" data-pos="${pos}" data-v="${k}" data-id="${g.id}"`;
/* one side’s words: a tap opens the goal’s own page (Mystic, v1.93.7); its soft question, when empty, opens the quick edit */
const gtOpen = g => `data-act="open" data-id="${g.id}"`;
const gtOne = (pos, g, k, w, ask) => `<button class="hl-t it${w ? hlLen(w) : ' ask'}" type="button" ${w ? gtOpen(g) : qa(pos, g, k)}>${wordWrap(esc(w || ask))}</button>`;
function gtWas(pos, g) { const w = wasView(g, pos);
  if (w.five) return `<button class="gt-was5" type="button" ${gtOpen(g)}>${w.lead ? `<span class="hl-t was5-lead">${wordWrap(esc(w.lead))}</span>` : ''}<ul class="was5">${w.five.map(x => `<li>${esc(x)}</li>`).join('')}</ul></button>`;
  return gtOne(pos, g, 'river_was', w.text || '', 'Who were you before this?'); }
function gtSideHtml(pos, g, t) {
  const s = gtSide(t);
  if (t === 'lake') return s === 'two' ? gtOne(pos, g, 'aramuk', String(g.a_lake || '').trim(), 'What feeling stands in the way? (optional)')
    : gtOne(pos, g, 'lake', String(g.b_lake || '').trim(), 'How does it feel to already have it?');
  return s === 'two' ? gtWas(pos, g) : gtOne(pos, g, 'river', String(g.b_river || '').trim(), RIVER_ASK);
}
const gtBody = (pos, g, t) => {
  if (t === 'goal') return `${gpHtml(pos, g)}<button class="hl-t${hlLen(g.title || '')}" type="button" ${gtOpen(g)}>${wordWrap(esc(g.title || ''))}</button>`;
  const s = gtSide(t), nm = gtNames(t);
  /* v1.93.9: the line that introduces River or Lake sits on a small painting of it (the River tab’s own river; the lake scene, already loaded) */
  return `<div class="gt-ban ${t}"><img src="img/${t === 'river' ? 'river' : 'lake'}.webp" alt="" loading="lazy" decoding="async"><p class="gt-intro">${GT_INTRO[t]}${t === 'lake' ? ` <span class="gt-sayb">${gtSay(t, s)}</span>` : ''}</p></div><div class="gt-row"><div class="gt-sides" role="group" aria-label="${nm.join(' or ')}" data-s="${s}"><i class="gs-th" aria-hidden="true"></i>${nm.map((n, i) => { const k = i ? 'two' : 'one';
    return `<button class="gs-b" type="button" data-act="gside" data-s="${k}" aria-pressed="${k === s}">${esc(n)}</button>`; }).join('')}</div></div><div class="gt-side">${gtSideHtml(pos, g, t)}</div>`; };
const goalCapHtml = (pos, g) => { const t = gtTab(), k = gtKey(t);
  return `<div class="hl v2 lk-card lk-tabs" data-tab="${t}" data-side="${gtSide(t)}" data-id="${g.id}" style="--c:${COL[pos]}"><button class="ed-pen" type="button" ${qa(pos, g, k)} aria-label="${gtEdit(k)}">${PEN}</button>`
    + `<div class="gt-tabs" role="tablist" aria-label="My #1 goal"><i class="gt-th" aria-hidden="true"></i>${GTABS.map(([x, n]) => `<button class="gt-b" type="button" role="tab" data-act="gtab" data-t="${x}" aria-selected="${x === t}">${n}</button>`).join('')}</div>`
    + `<div class="gt-body" role="tabpanel">${gtBody(pos, g, t)}</div><button class="lk-more" type="button" data-more>More<b aria-hidden="true">⌄</b></button>${lkFoot(pos, 'goal', `<button class="lk-open" type="button" ${gtOpen(g)} aria-label="Open this goal">Open<b aria-hidden="true">›</b></button>`, g.id)}</div>`; };
/* v1.93.7: which goal the card shows. “#1 ⌄” on the Goal tab opens the circle’s top five by rank; choosing one swaps it into the
   card to view and edit (the pencil, River, Lake, Open and Update all act on it). It never changes ranks and is never kept:
   a new circle, the lake opened again, or a reload are back on #1 (Mystic) */
const gpList = pos => goalsOf(pos).slice(0, 5);
const shownGoal = pos => { const l = gpList(pos); return l[S.goalIdx || 0] || topGoal(pos) || l[0]; };
const gpHtml = (pos, g) => { const i = Math.max(0, gpList(pos).indexOf(g));
  return `<div class="gt-pick"><button class="gp-b" type="button" data-act="gpick" aria-haspopup="listbox" aria-expanded="false" aria-label="Goal #${i + 1}: see your top five goals here">#${i + 1}<i aria-hidden="true"></i></button></div>`; };
function gpOpen(btn) {
  const cap = $('#lakecap'), cardEl = btn.closest('.lk-tabs'); if (!cap || !cardEl) return;
  if ($('body > .gp-menu')) return gpClose();
  const pos = S.circle || 1, l = gpList(pos), cur = cardEl.dataset.id;
  const m = document.createElement('div'); m.className = 'gp-menu'; m.setAttribute('role', 'listbox'); m.setAttribute('aria-label', 'Your top goals here');
  /* always five places: a goal’s name to swap it in, or “Define” to find it with Kūm (a draft for Mystic) */
  m.innerHTML = [0, 1, 2, 3, 4].map(i => { const x = l[i];
    return x ? `<button class="gp-o" type="button" role="option" data-act="gpick-go" data-i="${i}" aria-selected="${x.id === cur}"><b>#${i + 1}</b><span>${esc(x.title)}</span></button>`
      : `<div class="gp-o gp-empty"><b>#${i + 1}</b><button class="gp-def" type="button" data-act="gpick-def" data-rank="${i + 1}" aria-label="Define goal #${i + 1} with Kūm">Define</button></div>`; }).join('');
  /* v1.93.10: on the top layer (in the body, fixed), so the circles and the peek never cover it; under the #1 trigger, kept above
     the tab bar, scrolling inside itself if the screen is short */
  const br = btn.getBoundingClientRect(), nav = $('#nav'), floor = nav && !nav.hidden ? nav.getBoundingClientRect().top - 8 : innerHeight - 8;
  const top = Math.round(br.bottom - 4); m.style.top = top + 'px'; m.style.left = Math.max(8, Math.round(br.left - 6)) + 'px';
  m.style.maxHeight = Math.max(120, floor - top) + 'px';
  m.style.width = Math.min(300, innerWidth - parseInt(m.style.left, 10) - 8) + 'px';
  document.body.appendChild(m); btn.setAttribute('aria-expanded', 'true');
  if (!CALM()) m.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.2,.7,.3,1)' });
  /* the phone’s Back closes it too: it takes a history entry, like the app’s other overlays */
  m._back = window.mmOv ? window.mmOv(() => gpClose()) : null;   // its closer is safe from Back or Escape alike (ovOpen)
}
function gpClose(fromBack) {
  const m = $('body > .gp-menu'); if (!m) return; m.remove();
  $$('#lakecap .gp-b[aria-expanded], #lakecap .t5[aria-expanded]').forEach(b => b.setAttribute('aria-expanded', 'false'));
  if (!fromBack && m._back) m._back();
}
function gpGo(el) {
  const i = +el.dataset.i, pos = S.circle || 1, g = gpList(pos)[i], cardEl = $('#lakecap .lk-tabs'); gpClose(); if (!g || !cardEl) return;
  if (cardEl.dataset.id === g.id) return;
  S.goalIdx = i; const t = document.createElement('template'); t.innerHTML = goalCapHtml(pos, g); const fresh = t.content.firstElementChild;
  cardEl.replaceWith(fresh); const body = $('.gt-body', fresh);
  if (body && !CALM()) body.animate([{ opacity: 0, filter: 'blur(3px)' }, { opacity: 1, filter: 'blur(0px)' }], { duration: 220, easing: 'cubic-bezier(.2,.7,.3,1)' });
}
document.addEventListener('click', e => { if ($('body > .gp-menu:not(.qm):not(.qm-out)') && !e.target.closest('.gp-menu, .gp-b')) { e.preventDefault(); e.stopPropagation(); gpClose(); } }, true);
window.addEventListener('scroll', () => { if ($('body > .gp-menu')) gpClose(); }, { passive: true });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('body > .gp-menu')) { e.preventDefault(); gpClose(); } });
/* words that cross over in place: a quick fade out, the new words in with a soft focus */
/* v1.93.12: changing sides (Who I am ⇄ Who I was, Kumara ⇄ Aramuk). The words being left drift ~16px toward the side they belong to
   and fade (160ms, ease-in); the new words come from the other side and fade in (220ms, ease-out, ~60ms later), already in their
   side’s colour, so the colour crosses over with them; the underline slides (240ms, no overshoot) and the card’s height tweens at
   the same time. Reduced motion: a plain 120ms crossfade */
const SIDE_OUT = 'cubic-bezier(.4,0,1,1)', SIDE_IN = 'cubic-bezier(0,0,.2,1)';
function sideSlide(cardEl, side, html, dir) {
  $$(':scope > .gt-sghost', cardEl).forEach(n => n.remove()); (side._a || []).forEach(a => a.cancel());
  const cr = cardEl.getBoundingClientRect(), sr = side.getBoundingClientRect();
  const ghost = side.cloneNode(true); ghost.classList.add('gt-sghost'); ghost.setAttribute('aria-hidden', 'true'); ghost.inert = true;
  Object.assign(ghost.style, { position: 'absolute', margin: '0', pointerEvents: 'none', zIndex: '0', top: (sr.top - cr.top - cardEl.clientTop) + 'px', left: (sr.left - cr.left - cardEl.clientLeft) + 'px', width: sr.width + 'px', height: sr.height + 'px' });
  cardEl.appendChild(ghost); side.innerHTML = html;
  const calm = CALM();
  const out = ghost.animate(calm ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 16}px)` }],
    { duration: calm ? 120 : 160, easing: SIDE_OUT, fill: 'forwards' });
  out.onfinish = () => ghost.remove(); setTimeout(() => ghost.remove(), 500);
  side._a = [side.animate(calm ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: `translateX(${dir * 16}px)` }, { opacity: 1, transform: 'none' }],
    { duration: calm ? 120 : 220, delay: calm ? 0 : 60, easing: SIDE_IN, fill: 'backwards' })];
}
/* the banner’s coloured sentence changes the same way, in place (it sits inside a line of text, so out, then in) */
function saySlide(say, html, dir) {
  (say._a || []).forEach(a => a.cancel()); const calm = CALM();
  say.style.display = 'inline-block';
  const out = say.animate(calm ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 16}px)` }], { duration: calm ? 60 : 160, easing: SIDE_OUT, fill: 'forwards' });
  say._a = [out];
  out.onfinish = () => { say.innerHTML = html; out.cancel();
    say._a = [say.animate(calm ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: `translateX(${dir * 16}px)` }, { opacity: 1, transform: 'none' }], { duration: calm ? 60 : 220, easing: SIDE_IN, fill: 'backwards' })];
    say._a[0].onfinish = () => { say.style.display = ''; }; };
}
function gtSwap(box, html) {
  const clamp = () => $$('.hl-t', box).forEach(x => x.classList.toggle('clamped', x.scrollHeight > x.clientHeight + 2));
  (box._a || []).forEach(a => a.cancel());
  if (CALM()) { box.innerHTML = html; return clamp(); }
  const out = box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 90, easing: 'ease-in', fill: 'forwards' }); box._a = [out];
  out.onfinish = () => { box.innerHTML = html; clamp(); out.cancel(); box._a = [box.animate([{ opacity: 0, filter: 'blur(3px)' }, { opacity: 1, filter: 'blur(0px)' }], { duration: 170, easing: 'cubic-bezier(.2,.7,.3,1)' })]; };
}
const gtPen = cardEl => { const k = gtKey(gtTab()), pen = $('.ed-pen', cardEl); pen.dataset.v = k; pen.setAttribute('aria-label', gtEdit(k)); };
/* switching tabs (v1.93.9): the thumb slides and the card grows (River, Lake) or settles back (Goal) while the content crosses over
   as one piece: the old content, held exactly where it was, fades and drifts ~10px away; the new drifts in from the other side
   (toward where the tab is), its switch and words a beat later, once the height has nearly settled. Nothing reflows in between,
   so the words never jump. ~300ms, one easing; reduced motion: at once */
const GT_E = 'cubic-bezier(.25,.8,.3,1)';
function gtSlide(cardEl, html, dir) {
  const body = $('.gt-body', cardEl);
  $$(':scope > .gt-ghost', cardEl).forEach(n => n.remove()); (body._a || []).forEach(a => a.cancel());
  const clamp = () => $$('.hl-t', body).forEach(x => x.classList.toggle('clamped', x.scrollHeight > x.clientHeight + 2));
  if (CALM()) { body.innerHTML = html; return clamp(); }
  const ghost = body.cloneNode(true); ghost.className = 'gt-body gt-ghost'; ghost.removeAttribute('role'); ghost.setAttribute('aria-hidden', 'true'); ghost.inert = true;
  Object.assign(ghost.style, { top: body.offsetTop + 'px', left: body.offsetLeft + 'px', width: body.offsetWidth + 'px', height: body.offsetHeight + 'px' });
  cardEl.appendChild(ghost);
  body.innerHTML = html; clamp();
  const out = ghost.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 10}px)` }], { duration: 110, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
  out.onfinish = () => ghost.remove(); setTimeout(() => ghost.remove(), 600);
  body._a = [body.animate([{ opacity: 0, transform: `translateX(${dir * 10}px)` }, { opacity: 1, transform: 'none' }], { duration: 280, delay: 80, easing: GT_E, fill: 'backwards' }),
    ...$$(':scope > .lk-more', cardEl).map(n => n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, delay: 160, easing: GT_E, fill: 'backwards' })),
    ...$$(':scope > .gt-row, :scope > .gt-side', body).map((n, i) => n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, delay: 150 + i * 40, easing: GT_E, fill: 'backwards' }))];
}
/* v1.93.11: on River and Lake the card is as tall as what’s in it (up to the room above the rings); its height glides from where it
   was to where the new content puts it, together with the slide */
function cardHold(cardEl) { const h0 = cardEl.offsetHeight; clearTimeout(cardEl._ft); cardEl.style.height = h0 + 'px'; cardEl.classList.add('tw'); return h0; }   // .tw: the action row holds to the card’s bottom while it tweens
function cardFlip(cardEl, h0) {
  const clamp = () => $$('.gt-body .hl-t', cardEl).forEach(x => { if (!x.classList.contains('full')) x.classList.toggle('clamped', x.scrollHeight > x.clientHeight + 2); });
  cardEl.style.height = ''; cardEl.classList.remove('tw'); clamp(); const h1 = cardEl.offsetHeight; cardEl.classList.add('tw');   // words that need “More” are found at the card’s new size, not mid-glide
  const settle = () => { cardEl.style.height = ''; cardEl.classList.remove('tw'); clamp(); };
  if (CALM() || Math.abs(h1 - h0) < 1) return settle();
  cardEl.style.height = h0 + 'px'; void cardEl.offsetHeight; cardEl.style.height = h1 + 'px';
  cardEl._ft = setTimeout(settle, 320);
}
function goalTab(el) {
  const t = el.dataset.t, cardEl = el.closest('.lk-tabs'); if (!cardEl || cardEl.dataset.tab === t) return;
  S.cardTab = t; const g = byId(cardEl.dataset.id), pos = S.circle || 1; if (!g) return refreshLake();
  const h0 = cardHold(cardEl);
  const ix = k => GTABS.findIndex(x => x[0] === k), dir = ix(t) > ix(cardEl.dataset.tab) ? 1 : -1;
  cardEl.dataset.tab = t; cardEl.dataset.side = gtSide(t);
  $$('.gt-b', cardEl).forEach(b => b.setAttribute('aria-selected', b.dataset.t === t));
  gtPen(cardEl); gtSlide(cardEl, gtBody(pos, g, t), dir); cardFlip(cardEl, h0);
}
/* switching sides inside River or Lake: the small thumb slides and only that side’s words change */
function goalSide(el) {
  const cardEl = el.closest('.lk-tabs'), t = gtTab(), s = el.dataset.s; if (!cardEl || t === 'goal' || gtSide(t) === s) return;
  const g = byId(cardEl.dataset.id), pos = S.circle || 1; if (!g) return refreshLake();
  S.side = { ...(S.side || {}), [t]: s }; cardEl.dataset.side = s;
  const sw = $('.gt-sides', cardEl); sw.dataset.s = s; $$('.gs-b', sw).forEach(b => b.setAttribute('aria-pressed', b.dataset.s === s));
  const h0 = cardHold(cardEl), side = $('.gt-side', cardEl), dir = s === 'two' ? 1 : -1;
  gtPen(cardEl); sideSlide(cardEl, side, gtSideHtml(pos, g, t), dir); cardFlip(cardEl, h0);
  const say = $('.gt-sayb', cardEl); if (say) saySlide(say, gtSay(t, s), dir);
}
/* beneath the circles (v1.93.2): Your circles. Each one opens to its top five goals (its Level 5), each a tap from its own page;
   one open at a time (v1.93.8). v1.93.12: the open one is the circle shown at the top, each time the sheet comes up; one they open
   themselves while it’s up stays open until the sheet goes back down. No Mystica icon here: she’s on the lake’s card */
let g5Man = null;   // [p] or [] chosen by hand while the sheet is up
const g5Open = () => g5Man || [S.circle || 1];
try { localStorage.removeItem('mm-g5-open'); } catch (e) {}   // the old remembered circle
/* the sheet starting up: open the circle shown at the top (closing the others); once it’s up, bring that row into view if it’s low */
function g5Follow(phase) {
  if (phase === 'down') { g5Man = null; g5Follow.due = false; return; }
  if (phase === 'rise') { g5Man = null; g5Follow.due = true; const p = S.circle || 1;
    $$('#app .g5-c').forEach(b => { const on = +b.dataset.pos === p; if (b.classList.contains('on') === on) return; b.classList.toggle('on', on);
      b.querySelector('.g5-r').setAttribute('aria-expanded', on); b.querySelector('.g5-p').toggleAttribute('inert', !on); });
    return; }
  if (phase === 'up' && g5Follow.due) { g5Follow.due = false; clearTimeout(g5Follow.t);
    g5Follow.t = setTimeout(() => { if (g5Man) return; const row = $(`#app .g5-c[data-pos="${S.circle || 1}"]`); if (!row) return;
      const r = row.getBoundingClientRect(), room = innerHeight - (navH.h || 80) - 16;
      if (r.top > innerHeight * .5 || (r.bottom > room && r.top > 140)) window.scrollBy({ top: r.top - 120, behavior: CALM() ? 'auto' : 'smooth' }); }, 380); }
}
/* v1.93.3: the top five can be put in order right here (a grip to drag by, and up and down buttons; forms on phones, rule 15); each saves at once */
const g5Head = p => { const g = topGoal(p), all = goalsOf(p);
  /* open, the list beneath shows the #1 goal, so the row says how many instead of repeating it (v1.93.4) */
  return g ? `<b class="g5-top">${esc(g.title)}</b><span class="g5-onl">${all.length === 1 ? 'Your #1 goal' : `Your top ${Math.min(5, all.length)}`}</span>` : p === 1 && !all.length ? '<b>Start here</b>' : all.length ? `<span>${all.length === 1 ? 'One goal' : `${all.length} goals`}, not in order yet</span>` : '<span>No goals here yet</span>'; };
function g5Panel(p) {
  const all = goalsOf(p), top5 = all.slice(0, 5), many = top5.length > 1;
  if (!top5.length) return `<button class="g5-inv" type="button" data-act="goals" data-pos="${p}">${named(p) ? 'Update' : p === 1 ? 'What do you want for yourself?' : `What do you want ${CIRC_IN[p - 1]}?`}<b aria-hidden="true">›</b></button>`
    + `<button class="g5-a g5-kum" type="button" data-act="kum-new" data-pos="${p}">Or find it with Kūm</button>`;   // v1.93.7, a draft for Mystic
  return `<ol class="g5-gs${many ? ' can-move' : ''}" data-pos="${p}">${top5.map((x, i) => `<li class="g5-i" data-id="${x.id}">${many ? `<span class="g5-h" aria-hidden="true">${GRIP}</span>` : ''}<button class="g5-g" type="button" data-act="open" data-id="${x.id}"><span class="g5-gn">${i + 1}</span><span class="g5-gt">${esc(x.title)}</span></button>${many ? `<span class="g5-ud"><button type="button" data-act="g5-mv" data-d="-1" aria-label="Move up"${i ? '' : ' disabled'}>↑</button><button type="button" data-act="g5-mv" data-d="1" aria-label="Move down"${i < top5.length - 1 ? '' : ' disabled'}>↓</button></span>` : ''}</li>`).join('')}</ol>
    <div class="g5-acts"><button class="g5-a" type="button" data-act="goals" data-pos="${p}">Add or change goals</button>${all.length > 5 ? `<button class="g5-a more" type="button" data-act="goals" data-pos="${p}" data-rank="1">See all ${all.length}</button>` : ''}</div>`;
}
function goalsHtml(sel) {
  const open = g5Open();
  return `<div class="g5"><h2 class="h2">Your circles</h2><p class="sec-sub">Open a circle to see its top five goals. Drag to change the order, or tap a goal to go into it.</p>
    <div class="g5-list">${[1, 2, 3, 4, 5].map(p => { const on = open.includes(p), first = p === 1 && !goalsOf(p).length;
      return `<div class="g5-c${on ? ' on' : ''}${p === sel ? ' sel' : ''}${first ? ' first' : ''}" data-pos="${p}" style="--c:${COL[p]}"><button class="g5-r" type="button" data-act="g5-tog" data-pos="${p}" aria-expanded="${on}" aria-controls="g5p-${p}"><span class="g5-n">${p}</span><span class="g5-t"><small>${esc(cname(p))}</small>${g5Head(p)}</span><span class="g5-chev" aria-hidden="true"></span></button>
        <div class="g5-p" id="g5p-${p}" role="region" aria-label="${esc(cname(p))}: top goals"${on ? '' : ' inert'}><div class="g5-pi">${g5Panel(p)}</div></div></div>`; }).join('')}</div></div>`;
}
function g5Toggle(btn) {
  const box = btn.closest('.g5-c'), on = !box.classList.contains('on'), p = +btn.dataset.pos, panel = box.querySelector('.g5-p');
  /* v1.93.8: one circle open at a time; opening another closes the one that was open */
  if (on) $$('.g5-c.on').forEach(o => { if (o === box) return; o.classList.remove('on'); o.querySelector('.g5-r').setAttribute('aria-expanded', 'false'); o.querySelector('.g5-p').setAttribute('inert', ''); });
  box.classList.toggle('on', on); btn.setAttribute('aria-expanded', on); panel.toggleAttribute('inert', !on);
  g5Man = on ? [p] : [];
}
/* a new order for a circle’s top five: everything after them keeps its place; the ranks save at once, and the lake follows its #1 */
async function g5Save(p, ids, focus) {
  const all = goalsOf(p), was = (topGoal(p) || {}).id, top = ids.map(id => all.find(c => c.id === id)).filter(Boolean), order = [...top, ...all.filter(c => !ids.includes(c.id))];
  try { for (const [i, c] of order.entries()) if (c.goal_rank !== i + 1) await patch('currents', c, { goal_rank: i + 1 }); } catch (e) { return; }
  track('goals_reorder_inline', { circle: p });
  const box = $(`.g5-c[data-pos="${p}"]`); if (box) { $('.g5-pi', box).innerHTML = g5Panel(p); $('.g5-t', box).innerHTML = `<small>${esc(cname(p))}</small>${g5Head(p)}`;
    if (focus) { const b = $(`.g5-i[data-id="${focus.id}"] [data-d="${focus.d}"]`, box); if (b && !b.disabled) b.focus({ preventScroll: true }); else { const g = $(`.g5-i[data-id="${focus.id}"] .g5-g`, box); if (g) g.focus({ preventScroll: true }); } } }
  if (S.circle === p && (topGoal(p) || {}).id !== was && $('#lakecap')) crossfade($('#lakecap'), `<div class="cap-l">${capHtml()}</div>`);
  toast('Saved', 1400);
}
function g5Move(btn) { const li = btn.closest('.g5-i'), ol = li.closest('.g5-gs'), ids = $$('.g5-i', ol).map(x => x.dataset.id), i = ids.indexOf(li.dataset.id), j = i + +btn.dataset.d;
  if (j < 0 || j >= ids.length) return; [ids[i], ids[j]] = [ids[j], ids[i]]; g5Save(+ol.dataset.pos, ids, { id: li.dataset.id, d: btn.dataset.d }); }
/* drag by the grip: the neighbours slide past the one held, so the phone never lets go of the finger */
let g5Drag = null;
document.addEventListener('pointerdown', e => { const h = e.target.closest && e.target.closest('#app .g5-h'); if (!h || g5Drag) return; const li = h.closest('.g5-i'); e.preventDefault();
  g5Drag = { li, ol: li.closest('.g5-gs'), id: e.pointerId, y0: e.clientY, top0: li.offsetTop, ids0: $$('.g5-i', li.parentElement).map(x => x.dataset.id).join() }; li.classList.add('drag'); });
document.addEventListener('pointermove', e => { if (!g5Drag || e.pointerId !== g5Drag.id) return; e.preventDefault();
  const { li, ol } = g5Drag, want = g5Drag.top0 + (e.clientY - g5Drag.y0), prev = li.previousElementSibling, next = li.nextElementSibling;
  if (prev && want < prev.offsetTop + prev.offsetHeight / 2) ol.insertBefore(prev, li.nextSibling);
  else if (next && want + li.offsetHeight > next.offsetTop + next.offsetHeight / 2) ol.insertBefore(next, li);
  li.style.transform = `translateY(${want - li.offsetTop}px)`; }, { passive: false });
const g5Drop = e => { if (!g5Drag || (e && e.pointerId !== g5Drag.id)) return; const { li, ol, ids0 } = g5Drag; g5Drag = null; li.classList.remove('drag'); li.style.transform = '';
  const ids = $$('.g5-i', ol).map(x => x.dataset.id); if (ids.join() !== ids0) g5Save(+ol.dataset.pos, ids); };
document.addEventListener('pointerup', g5Drop); document.addEventListener('pointercancel', g5Drop);
function goalsFlow(pos, { rank = false } = {}) {
  if (!pos || $('.cflow')) return;
  const RANK = 6, nm = esc(cname(pos)), have = goalsOf(pos), PICS = ['w-today', 'w-ease', 'w-trees', 'w-ease', 'w-today'], YS = [-70, -40, -150, -40, -70];
  const back = '<button class="btn gf-back" type="button" data-gf="back">Back</button>', y0 = window.scrollY, startAt = rank ? RANK : 0;
  const dots = i => `<span class="ff-dots" aria-hidden="true">${[1, 2, 3, 4, 5].map(k => `<i class="${k < i ? 'done' : k === i ? 'on' : ''}"></i>`).join('')}</span>`;
  const gField = (s, k) => field({ name: `g${s}_${k}`, ph: 'In a few words…', tone: 'lk' });
  const slides = [
    `<div class="bg">${lakeSvg(pos, { view: TOUR_VIEW2 })}</div><small class="cf-k"><i></i>Circle ${pos} · ${nm}</small><h1>What do you want <em>${CIRC_ASK[pos - 1]}?</em></h1>
      <p>${GOAL_AREA[pos - 1]}</p>
      <p>${have.length ? `You’ve named ${have.length === 1 ? 'one goal' : have.length + ' goals'} here. Five short questions can help you find more, or go straight to putting them in order.` : 'Five short questions, one for each step of the Mystic Method. Write down anything that comes to you, and skip whatever doesn’t. There are no wrong answers.'}</p>
      ${have.length ? `<button class="ce-self gf-skipto" type="button" data-gf="to-rank">See my goals</button>` : ''}
      <div class="btns">${back}<button class="btn primary" type="button" data-gf="next">Let’s begin</button></div>`,
    ...GOAL_Q[pos - 1].map(([q, help], s) => `<div class="bg"><div class="pic-bg" style="background-image:url(img/${PICS[s]}.webp);--y:${YS[s]}px"></div></div>
      <small class="cf-k"><i></i>${nm} · ${STEPS[s]} ${dots(s + 1)}</small><h1>${q}</h1><p>${help}</p>
      <div class="gf-fields" data-s="${s}">${gField(s, 0)}</div><button class="gf-more" type="button" data-gf="more" data-s="${s}">+ Another one</button>
      <div class="btns">${back}<button class="btn primary" type="button" data-gf="next" data-s="${s}">Skip for now</button></div>`),
    `<div class="bg">${lakeSvg(pos, { view: TOUR_VIEW })}</div><small class="cf-k"><i></i>${nm} · your goals</small><h1>Which matter <em>most?</em></h1>
      <p>If you could only have five here, which would they be? Drag them into order. Your top one shows on your lake.</p>
      <button class="gr-mys" type="button" data-gf="mystica" hidden><img src="stage/app/img/mystica-icon-132.webp" alt="" width="44" height="44"><span><b>Help me prioritize</b><small>Mystica asks, two at a time: would you rather…</small></span></button>
      <ol class="gr-list"></ol>
      <div class="gr-add">${field({ name: 'gadd', ph: 'Add another goal…', tone: 'lk' })}<button class="btn small gr-addb" type="button" data-gf="add">Add</button></div>
      <div class="btns">${back}<button class="btn primary" type="button" data-gf="save">Save my goals</button></div>`];
  const box = document.createElement('div'); box.className = 'tour cflow goalflow'; box.style.setProperty('--cc', COL[pos]);
  box.innerHTML = slides.map((x, i) => `<section class="slide${i === startAt ? ' on' : i < startAt ? ' past' : ''}" data-i="${i}">${x}</section>`).join('') + '<button class="gf-x" type="button" data-gf="close" aria-label="Close">×</button>';
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', `Your goals in ${cname(pos)}`);
  document.body.appendChild(box); document.documentElement.classList.add('locked'); nav.hidden = true; fab.hidden = true;
  $$('textarea', box).forEach(grow); track('goals_open', { circle: pos, have: have.length, rank });
  /* buttons keep the keyboard up while they type (forms on phones, rule 2) */
  box.addEventListener('mousedown', e => { if (e.target.closest('.btns button, .gf-more, .gr-addb, .gr-ud button, .gr-x')) e.preventDefault(); });
  let at = 0, order = [], nAdd = 0; const added = {};
  const v = n => one((($(`[name="${n}"]`, box) || {}).value || ''));
  /* everything named so far: their goals already here, what they wrote on each step, and what they added while ranking */
  const items = () => { const m = new Map();
    have.forEach(c => m.set(c.id, { k: c.id, t: c.title, c }));
    $$('.gf-fields textarea', box).forEach(ta => { const t = one(ta.value); if (t) m.set('f:' + ta.name, { k: 'f:' + ta.name, t, field: ta.name }); });
    Object.entries(added).forEach(([k, t]) => m.set(k, { k, t, added: true }));
    return m; };
  const sync = () => { const m = items(); order = order.filter(k => m.has(k)); m.forEach((_, k) => { if (!order.includes(k)) order.push(k); }); return m; };
  const paintRank = () => { const m = sync(), ol = $('.gr-list', box);
    ol.innerHTML = order.length ? order.map((k, i) => { const it = m.get(k);
      return `${i === 0 ? '<li class="gr-lv">Level 5 · your top five</li>' : i === 5 ? '<li class="gr-lv">Level 25 · the next level down</li>' : ''}<li class="gr-i${i === 0 ? ' gr-top' : ''}" data-k="${esc(k)}">
        <span class="gr-h" aria-hidden="true">${GRIP}</span><span class="gr-n">${i + 1}</span><span class="gr-t">${esc(it.t)}</span>
        <span class="gr-ud"><button type="button" data-gf="up" aria-label="Move up"${i ? '' : ' disabled'}>↑</button><button type="button" data-gf="down" aria-label="Move down"${i < order.length - 1 ? '' : ' disabled'}>↓</button></span>
        ${it.c ? '' : `<button type="button" class="gr-x" data-gf="x" aria-label="Remove">×</button>`}</li>`; }).join('')
      : '<li class="gr-none">Nothing here yet, and that’s okay. Add one below, or come back any time.</li>';
    const mb = $('.gr-mys', box); if (mb) mb.hidden = !(order.length > 1 && window.MysticaRank); };
  const label = s => { const b = $(`[data-gf="next"][data-s="${s}"]`, box); if (b) b.textContent = $$(`.gf-fields[data-s="${s}"] textarea`, box).some(t => t.value.trim()) ? 'Next' : 'Skip for now'; };
  const go = i => { at = Math.max(0, Math.min(RANK, i));
    $$('.slide', box).forEach(sl => { const n = +sl.dataset.i; sl.classList.toggle('on', n === at); sl.classList.toggle('past', n < at); });
    const cur = $(`.slide[data-i="${at}"]`, box); if (cur) cur.scrollTop = 0; box.scrollLeft = 0;
    if (at === RANK) paintRank();
    track('goals_step', { circle: pos, step: at }); };
  let shut = false;
  const close = () => { if (shut) return; shut = true; release(); if (window.MysticaRank && MysticaRank.isOpen()) MysticaRank.close();
    box.classList.add('out'); document.documentElement.classList.remove('locked'); nav.hidden = false; fab.hidden = S.tab === 'lake' && !S.detail; if (box._off) box._off(); setTimeout(() => box.remove(), 600);
    window.scrollTo(0, y0); requestAnimationFrame(() => window.scrollTo(0, y0)); };
  const release = ovOpen(() => close());
  box.addEventListener('input', e => { if (e.target.tagName !== 'TEXTAREA') return; grow(e.target); const f = e.target.closest('.gf-fields'); if (f) label(f.dataset.s); });
  const move = (k, d) => { const i = order.indexOf(k), j = i + d; if (i < 0 || j < 0 || j >= order.length) return; [order[i], order[j]] = [order[j], order[i]]; paintRank();
    const b = $(`.gr-i[data-k="${CSS.escape(k)}"] [data-gf="${d < 0 ? 'up' : 'down'}"]`, box); if (b && !b.disabled) b.focus({ preventScroll: true }); };
  const addOne = () => { const ta = $('[name="gadd"]', box), t = one(ta.value); if (!t) return; added['a:' + (++nAdd)] = t; ta.value = ''; grow(ta); paintRank(); track('goals_add', { circle: pos }); };
  box.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && e.target.name === 'gadd') { e.preventDefault(); addOne(); } });
  requestAnimationFrame(() => box.classList.add('in'));
  box.addEventListener('click', async e => {
    const b = e.target.closest('[data-gf]'); if (!b) return; const t = b.dataset.gf;
    if (t === 'back') return at > startAt ? go(at - 1) : (track('goals_close', { circle: pos }), close());
    if (t === 'close') return track('goals_close', { circle: pos }), close();
    if (t === 'next') return go(at + 1);
    if (t === 'to-rank') return go(RANK);
    if (t === 'more') { const wrap = $(`.gf-fields[data-s="${b.dataset.s}"]`, box), typing = document.activeElement && wrap.contains(document.activeElement);
      wrap.insertAdjacentHTML('beforeend', gField(b.dataset.s, wrap.children.length)); const ta = wrap.lastElementChild.querySelector('textarea'); grow(ta);
      if (typing) ta.focus();   // the keyboard is already up: carry the cursor into the new line (rule 1’s exception)
      return; }
    if (t === 'up' || t === 'down') return move(b.closest('.gr-i').dataset.k, t === 'up' ? -1 : 1);
    if (t === 'x') { const k = b.closest('.gr-i').dataset.k;
      if (k.startsWith('a:')) delete added[k]; else if (k.startsWith('f:')) { const ta = $(`[name="${k.slice(2)}"]`, box); if (ta) { ta.value = ''; grow(ta); label(ta.closest('.gf-fields').dataset.s); } }
      return paintRank(); }
    if (t === 'add') return addOne();
    /* Mystica helps them choose, two at a time (mystica-rank.js); the order she finds is saved the same way as a drag */
    if (t === 'mystica') { addOne(); const m = sync(); if (order.length < 2 || !window.MysticaRank) return;
      track('goals_mystica', { circle: pos, n: order.length });
      return MysticaRank.open({ items: order.map(k => ({ id: k, title: m.get(k).t })), label: `Circle ${pos} · ${cname(pos)}`, color: COL[pos],
        onSave: ids => { order = ids.filter(k => m.has(k)); paintRank(); const sv = $('[data-gf="save"]', box); if (sv) sv.click(); } }); }
    if (t === 'save') { addOne(); const m = sync(); b.disabled = true;
      try { for (const [i, k] of order.entries()) { const it = m.get(k), r = i + 1;
          if (it.c) { if (it.c.goal_rank !== r) await patch('currents', it.c, { goal_rank: r }); }
          else await insert('currents', { title: it.t, circles: [pos], parent_id: null, status: 'active', priority: null, goal_rank: r, shifts: [], a_text: '', b_text: '', a_history: [], b_history: [] }); } }
      catch (er) { b.disabled = false; return; }
      track('goals_saved', { circle: pos, n: order.length }); close();
      if (S.tab !== 'lake' || S.detail) { S.tab = 'lake'; S.detail = null; S.circle = pos; render(); } else if (S.circle === pos) { refreshLake(); setTimeout(() => window.scrollTo(0, y0), 60); } else { S.circle = null; selectCircle(pos); }
      if (order.length) toast('Your goals are saved.');
      return; }
  });
  /* drag to reorder: the grip follows the finger (touch or mouse), and the others make room as it passes them */
  let drag = null;
  const list = $('.gr-list', box);
  list.addEventListener('pointerdown', e => { const h = e.target.closest('.gr-h'); if (!h || drag) return; const li = h.closest('.gr-i'); e.preventDefault();
    drag = { li, id: e.pointerId, y0: e.clientY, top0: li.offsetTop }; li.classList.add('drag'); h.setPointerCapture && h.setPointerCapture(e.pointerId); });
  const onMove = e => { if (!drag || e.pointerId !== drag.id) return; e.preventDefault();
    const { li } = drag, want = drag.top0 + (e.clientY - drag.y0), sib = (n, d) => { let x = n[d]; while (x && !x.classList.contains('gr-i')) x = x[d]; return x; };
    const prev = sib(li, 'previousElementSibling'), next = sib(li, 'nextElementSibling');
    /* the neighbour moves, not the one being dragged, so the finger keeps hold of it */
    if (prev && want < prev.offsetTop + prev.offsetHeight / 2) list.insertBefore(prev, li.nextSibling);
    else if (next && want + li.offsetHeight > next.offsetTop + next.offsetHeight / 2) list.insertBefore(next, li);
    li.style.transform = `translateY(${want - li.offsetTop}px)`; };
  document.addEventListener('pointermove', onMove, { passive: false });
  const drop = e => { if (!drag || (e && e.pointerId !== drag.id)) return; const { li } = drag; drag = null; li.classList.remove('drag'); li.style.transform = '';
    const ks = $$('.gr-i', list).map(x => x.dataset.k); if (ks.join() !== order.join()) { order = ks; track('goals_drag', { circle: pos }); } paintRank(); };
  document.addEventListener('pointerup', drop); document.addEventListener('pointercancel', drop);
  box._off = () => { document.removeEventListener('pointermove', onMove); document.removeEventListener('pointerup', drop); document.removeEventListener('pointercancel', drop); };
  if (rank) { at = RANK; paintRank(); }
}

/* ---------- circle selection: one smooth change, nothing re-rendered above ---------- */
let capTimer = 0;
function selectCircle(pos) {
  if (S.circle === pos) return; const from = S.circle || 0; S.circle = pos; S.cardTab = 'goal'; S.side = { river: 'one', lake: 'one' }; S.goalIdx = 0;
  $$('#hero .ring-hl').forEach(g => { g.classList.toggle('on', +g.dataset.ring === S.circle); g.classList.toggle('under', !!S.circle && +g.dataset.ring < S.circle); }); moveBadge(S.circle);
  $$('#hero .ring, #shbar .ring').forEach(r => { const on = +r.dataset.pos === S.circle; r.classList.toggle('sel', on); r.setAttribute('aria-pressed', on); });
  const dir = pos > from ? 1 : -1;
  circleSwap($('#lakecap'), `<div class="cap-l">${capHtml()}</div>`, dir); lakeRipple(pos); ringSettle($(`#hero .ring[data-pos="${pos}"]`));
  if (document.documentElement.classList.contains('sh-full') && !CALM()) slideSwap($('#below'), belowHtml(), dir); else crossfade($('#below'), belowHtml());
}
function slideSwap(box, html, dir) {
  if (!box || !box.animate) { if (box) box.innerHTML = html; return; }
  const out = box.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 36}px)` }], { duration: 170, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
  out.onfinish = () => { box.innerHTML = html; out.cancel();
    box.animate([{ opacity: 0, transform: `translateX(${dir * 44}px)` }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.16,1,.3,1)' });
    $$('.cv-li5', box).forEach((li, i) => li.animate([{ opacity: 0, transform: `translateX(${dir * 26}px)` }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 60 + i * 45, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' })); };
}
/* switching circles: the words on the lake sink back into the water while the next circle’s words rise out of it,
   drifting in from the side the circle moved toward (up the numbers from the right, back down from the left), one
   after another. The lake ripples in the new circle’s colour and the chosen circle settles into place.
   Every step can be interrupted: words still leaving fade out quickly, so fast taps never leave two cards */
const CX_OUT = 'cubic-bezier(.16,1,.3,1)', CX_IN = 'cubic-bezier(.3,.1,.6,.9)';
const cxDrop = n => n && n.parentNode && n.parentNode.removeChild(n);
function sinkOut(nodes, host, dir, top = 0) {
  $$(':scope > .cx-old', host).forEach(l => { const o = +getComputedStyle(l).opacity; (l._a || []).forEach(a => a.pause());
    l.animate([{ opacity: o }, { opacity: 0 }], { duration: 120, fill: 'forwards' }).onfinish = () => cxDrop(l); setTimeout(() => cxDrop(l), 400); });
  if (!nodes.some(n => n.nodeType === 1)) return nodes.forEach(cxDrop);
  const l = document.createElement('div'); l.className = 'cx-old'; l.setAttribute('aria-hidden', 'true'); l.style.top = top + 'px';
  l.append(...nodes); host.insertBefore(l, host.firstChild);
  const a = l.animate(CALM() ? [{ opacity: 1 }, { opacity: 0 }] : [
    { opacity: 1, transform: 'none', filter: 'blur(0px)' },
    { opacity: 0, transform: `translate(${-dir * 18}px,16px) scale(.965)`, filter: 'blur(7px)' }],
    { duration: CALM() ? 200 : 340, easing: CX_IN, fill: 'forwards' });
  l._a = [a]; a.onfinish = () => cxDrop(l); setTimeout(() => cxDrop(l), 1000);
}
function riseIn(nodes, dir) {
  const calm = CALM();
  nodes.forEach(n => { [n, ...n.querySelectorAll('.hl,.c-empty')].forEach(x => (x.style.animation = 'none'));   // this movement replaces their own entrance
    n.animate(calm ? [{ opacity: 0 }, { opacity: 1 }] : [
      { opacity: 0, transform: `translate(${dir * 22}px,18px)`, filter: 'blur(8px)' },
      { opacity: 1, transform: 'none', filter: 'none', offset: .6 }, { opacity: 1, transform: 'none', filter: 'none' }],
      { duration: calm ? 260 : 600, delay: calm ? 60 : 80, easing: CX_OUT, fill: 'backwards' }); });
  if (calm) return;
  /* the name, then the words one by one, then what can be tapped */
  nodes.flatMap(n => $$('.cap-k,.w,.pen,.ce-say,.ce-talk,.ce-self,.was5 li,.hl-foot,.nudge', n)).forEach((p, i) =>
    p.animate([{ opacity: 0, transform: 'translateY(.5em)' }, { opacity: 1, transform: 'none' }],
      { duration: 400, delay: 120 + Math.min(i, 12) * 16, easing: CX_OUT, fill: 'backwards' }));
}
function circleSwap(box, html, dir) {
  if (!box) return; $$('.xf-old', box).forEach(cxDrop); clearTimeout(box._xf); box.style.height = '';
  sinkOut([...box.childNodes].filter(n => !(n.classList && n.classList.contains('cx-old'))), box, dir);
  const t = document.createElement('template'); t.innerHTML = html; const fresh = [...t.content.children];
  box.append(t.content); riseIn(fresh, dir);
}
/* a ring of light spreads across the lake in the chosen circle’s colour, and the water glows with it for a moment */
function lakeRipple(pos) {
  const svg = $('#hero svg.scene'), r = LV.r[pos - 1]; if (!svg || !r || CALM()) return;
  const [rx, ry, cy] = r, c = COL[pos], badge = $('.ring-n', svg);
  $$('.cx-rip', svg).slice(0, -1).forEach(cxDrop);
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'cx-rip');
  g.innerHTML = `<ellipse cx="${LV.cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}"/><ellipse cx="${LV.cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${c}" stroke-width="16"/><ellipse cx="${LV.cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="#fff6e4" stroke-width="3"/>`;
  svg.insertBefore(g, badge || null);
  const [gl, st, ln] = g.children;
  gl.animate([{ opacity: 0, transform: 'scale(.92)' }, { opacity: .32, transform: 'scale(1)', offset: .3 }, { opacity: 0, transform: 'scale(1.05)' }], { duration: 950, easing: 'ease-out', fill: 'both' });
  st.animate([{ opacity: .75, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.22)' }], { duration: 900, easing: CX_OUT, fill: 'both' });
  const a = ln.animate([{ opacity: 0, transform: 'scale(1)' }, { opacity: .9, transform: 'scale(1.04)', offset: .2 }, { opacity: 0, transform: 'scale(1.32)' }], { duration: 1000, delay: 80, easing: CX_OUT, fill: 'both' });
  a.onfinish = () => cxDrop(g); setTimeout(() => cxDrop(g), 1400);
}
/* the chosen circle dips, swells and settles, and a soft halo leaves it */
function ringSettle(btn) {
  if (!btn || CALM()) return; const o = $('.o', btn); if (!o) return;
  if (o._cx) o._cx.cancel();
  o._cx = o.animate([{ transform: 'scale(.92)' }, { transform: 'scale(1.2)', offset: .4 }, { transform: 'scale(1.09)', offset: .72 }, { transform: 'scale(1.12)' }], { duration: 620, easing: 'cubic-bezier(.33,0,.2,1)' });
  const h = document.createElement('i'); h.className = 'cx-halo'; h.setAttribute('aria-hidden', 'true'); btn.appendChild(h);
  h.animate([{ opacity: .85, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.8)' }], { duration: 700, easing: CX_OUT, fill: 'both' }).onfinish = () => cxDrop(h);
  setTimeout(() => cxDrop(h), 1000);
}
/* on the Lake, swiping across the circles steps between them with the same transition as a tap:
   right moves toward 5, left toward 1; with none chosen, right starts at 1 and left at 5 */
(() => { let x0 = null, y0 = 0, swiped = false;
  document.addEventListener('touchstart', e => { x0 = (S.tab === 'lake' && !S.detail && e.target.closest('#hero')) ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; swiped = false; }, { passive: true });
  document.addEventListener('touchend', e => { if (x0 == null) return; const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const cur = S.circle, to = cur ? Math.min(5, Math.max(1, cur + (dx > 0 ? 1 : -1))) : (dx > 0 ? 1 : 5);
    swiped = true; if (to !== cur) selectCircle(to); }, { passive: true });
  document.addEventListener('click', e => { if (swiped && e.target.closest('#hero')) { e.stopPropagation(); e.preventDefault(); swiped = false; } }, true);   // a swipe that ends on a circle isn’t also a tap
})();
function refreshLake() { if (document.querySelector('body > .gp-menu')) gpClose(); if (S.tab === 'lake' && !S.detail && $('#lakecap')) { crossfade($('#lakecap'), `<div class="cap-l">${capHtml()}</div>`); crossfade($('#below'), belowHtml()); } else render(); }
/* old and new layers overlap and cross over in one motion: nothing pops in afterwards */
function crossfade(box, html) {
  $$('.xf-old', box).forEach(n => n.parentNode.removeChild(n));
  const h0 = box.offsetHeight;
  const old = document.createElement('div'); old.className = 'xf-old';
  old.append(...box.childNodes); box.innerHTML = html;
  box.style.height = ''; const h1 = box.offsetHeight;   // the new content’s own height, before the old layer joins it
  const fresh = [...box.children]; box.prepend(old);
  fresh.forEach(n => n.classList.add('xf-in'));
  /* the box glides from the old height to the new one, so nothing below it jumps */
  if (box.id !== 'lakecap') { box.classList.add('xf-box'); box.style.height = h0 + 'px'; box.offsetHeight; box.style.height = h1 + 'px'; } else box.style.height = '';   // the caption floats: a clip there would cut its glow into a box
  requestAnimationFrame(() => requestAnimationFrame(() => { old.classList.add('out'); fresh.forEach(n => n.classList.remove('xf-in')); }));
  clearTimeout(box._xf); box._xf = setTimeout(() => { old.parentNode && old.parentNode.removeChild(old); box.style.height = ''; box.classList.remove('xf-box'); }, 620);
}

/* ---------- navigation ---------- */
function openCurrent(id, push = true) {
  navDir = 'fwd'; S.detail = id; if (push) history.pushState({ detail: id, tab: S.tab }, ''); render();
}
/* full-screen flows take a history entry (v1.93.3), so the phone’s back gesture or Escape closes the one on top and leaves them
   exactly where they were; their own Back and Close buttons step the history back too. No dead ends */
const OV = []; let ovSkip = 0;
function ovOpen(close) { const ent = { close }; OV.push(ent); history.pushState({ ...(history.state || {}), ov: OV.length }, '');
  return () => { const i = OV.indexOf(ent); if (i < 0) return; OV.splice(i, 1); ovSkip++; history.back(); }; }
window.mmOv = ovOpen;
document.addEventListener('keydown', e => { if (e.key === 'Escape' && OV.length) { e.preventDefault(); e.stopImmediatePropagation(); OV[OV.length - 1].close(); } }, true);
window.addEventListener('popstate', e => { if (cfSkipPop) { cfSkipPop = false; return; } if (ovSkip) { ovSkip--; return; } if (OV.length) { OV.pop().close(); return; }
  const st = e.state || {}; navDir = 'back'; render.back = true; setTimeout(() => (render.back = false), 400); S.detail = st.detail || null; if (st.tab) S.tab = st.tab; closeSheet(true); render(); });

/* ---------- the modal ---------- */
let sheetSave = null;
const vv = window.visualViewport;
let kbGuess = +(localStorage.getItem('mm-kb') || 0);
function fitOv() {
  if (ov.hidden) return;
  const h = vv ? vv.height : innerHeight, top = vv ? vv.offsetTop : 0, kb = innerHeight - h;
  if (kb > 120) { kbGuess = kb; try { localStorage.setItem('mm-kb', String(kb | 0)); } catch (e) {} }
  const cur = parseFloat(ov.style.height) || innerHeight;
  if (Math.abs(cur - h) > 14 || kb < 60) ov.style.height = h + 'px';
  ov.style.top = (kb < 60 ? 0 : top) + 'px';   // with the keyboard down it sits at the top, whatever Safari last reported
  keepVisible();
}
function keepVisible() {
  const el = document.activeElement; if (!el || !card.contains(el) || !el.matches('textarea,input,select')) return;
  setTimeout(() => { const r = el.getBoundingClientRect(), cr = card.getBoundingClientRect();
    if (r.bottom > cr.bottom - 16) card.scrollTo({ top: card.scrollTop + r.bottom - cr.bottom + 28, behavior: 'smooth' });
    else if (r.top < cr.top + 16) card.scrollTo({ top: card.scrollTop - (cr.top - r.top) - 28, behavior: 'smooth' }); }, 60);
}
function fitTour() {
  if (tour.hidden || !vv) return;
  const h = vv.height, kb = innerHeight - h;
  if (kb > 120) { kbGuess = kb; try { localStorage.setItem('mm-kb', String(kb | 0)); } catch (e) {} }
  const cur = parseFloat(tour.style.height) || innerHeight;
  if (Math.abs(cur - h) > 14 || kb < 60) tour.style.height = h + 'px';
  tour.style.top = (kb < 60 ? 0 : vv.offsetTop) + 'px';
  if (kb < 60 && scrollY) scrollTo(0, 0);
}
/* when a field lets go, the keyboard goes down: Safari doesn’t always say so, so settle back to the top ourselves */
document.addEventListener('focusout', e => e.target && e.target.matches && e.target.matches('textarea,input') && setTimeout(() => {   // only a field letting go (v1.93.3: a button being replaced no longer scrolls the page to the top)
 const a = document.activeElement; if (a && a.matches('textarea,input')) return;
  if (!tour.hidden) { tour.style.top = '0px'; tour.style.height = ''; } if (!ov.hidden) { ov.style.top = '0px'; ov.style.height = ''; } if (scrollY) scrollTo(0, 0); fitOv(); fitTour(); }, 350));
if (vv) { vv.addEventListener('resize', () => { fitOv(); fitTour(); }); vv.addEventListener('scroll', () => { fitOv(); fitTour(); }); }
card.addEventListener('focusin', e => {
  if (!e.target.matches('textarea,input')) return;
  if (kbGuess && vv && innerHeight - vv.height < 60) ov.style.height = (innerHeight - kbGuess) + 'px';
  keepVisible();
});
/* buttons in the modal don’t take focus out of a field, so the keyboard stays up */
card.addEventListener('mousedown', e => { if (e.target.closest('button') && document.activeElement && document.activeElement.matches('textarea,input')) e.preventDefault(); });
card.addEventListener('input', e => { if (e.target.matches('textarea')) grow(e.target); const n = e.target.closest('.field') && e.target.closest('.field').nextElementSibling; if (n && n.classList.contains('err')) n.remove(); });
const grow = ta => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; };

let lastTap = null;
document.addEventListener('pointerdown', e => { lastTap = e.target.closest('button,a') || null; }, true);
function openSheet(html, save, opts = {}) {
  stopMic();
  card.innerHTML = `<button class="x" data-act="close" aria-label="Close">×</button>${html}`;
  card.classList.toggle('roomy', !!opts.roomy);
  setTimeout(() => vpPrefetch(card), 350);   // v1.93.13: her voice prompts, ready before the mic is tapped
  [...card.children].forEach((n, i) => n.style.setProperty('--d', Math.min(i, 8) * 45 + 'ms'));
  const from = lastTap && document.contains(lastTap) && !card.contains(lastTap) ? lastTap.getBoundingClientRect() : null;
  if (from) {
    const cx = from.left + from.width / 2, cy = from.top + from.height / 2;
    card.style.setProperty('--fx', (cx - innerWidth / 2) * 0.35 + 'px'); card.style.setProperty('--fy', (cy - innerHeight / 2) * 0.35 + 'px');
  } else { card.style.setProperty('--fx', '0px'); card.style.setProperty('--fy', '14px'); }
  sheetSave = save || null;
  ov.hidden = false; ov.style.height = (vv ? vv.height : innerHeight) + 'px'; ov.style.top = (vv ? vv.offsetTop : 0) + 'px';
  document.documentElement.classList.add('locked');
  card.scrollTop = 0;
  $$('textarea', card).forEach(grow);
  if (!ov.dataset.dim) { ov.dataset.dim = '1'; dimBars(true); }
  requestAnimationFrame(() => requestAnimationFrame(() => ov.classList.add('in')));
}
/* the phone’s own bars (behind the notch, and Safari’s bar) take the page’s tint: dim it with the overlay, then bring it back */
const TINT = { base: '#f1e9d8', dim: '#4d4a47' };
let tintN = 0;
/* the phone’s bars ease to the new tint over the same time as the shade, instead of snapping */
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
let tintNow = hx('#0c1424'), tintRaf = 0;   /* the page opens on the dark of the loading screen, then eases to paper */
function dimBars(on) { tintN = Math.max(0, tintN + (on ? 1 : -1)); tintTo(tintN ? TINT.dim : TINT.base, tintN ? 700 : 500); }
function tintTo(hex, dur) { const m = document.querySelector('meta[name="theme-color"]'); if (!m) return;
  const from = tintNow.slice(), to = hx(hex), t0 = performance.now();
  cancelAnimationFrame(tintRaf);
  const step = now => { const k = Math.min(1, (now - t0) / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    tintNow = from.map((v, i) => Math.round(v + (to[i] - v) * e));
    m.setAttribute('content', '#' + tintNow.map(v => v.toString(16).padStart(2, '0')).join(''));
    if (k < 1) tintRaf = requestAnimationFrame(step); };
  tintRaf = requestAnimationFrame(step); }
function closeSheet(now) {
  if (ov.dataset.dim) { delete ov.dataset.dim; dimBars(false); }
  if (ov.hidden) return;
  stopMic();
  const el = document.activeElement; if (el && card.contains(el)) el.blur();
  ov.classList.remove('in'); sheetSave = null;
  document.documentElement.classList.remove('locked');
  if (now) { ov.hidden = true; return; }
  setTimeout(() => { if (!ov.classList.contains('in')) ov.hidden = true; }, 320);
}
function need(name, msg) {
  const el = $(`[name="${name}"]`, card), box = el.closest('.fbox');
  box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); box.style.borderColor = 'var(--pink)';
  const f = el.closest('.field'); if (!(f.nextElementSibling && f.nextElementSibling.classList.contains('err')))
    f.insertAdjacentHTML('afterend', `<p class="micnote err" style="color:#ffb3d6">${msg}</p>`);
  return false;
}
const val = n => { const el = $(`[name="${n}"]`, card); return el ? el.value : ''; };
const btns = (label = 'Save') => `<div class="btns"><button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="save">${label}</button></div>`;

/* ---------- speaking into a field: the mic opens the full-frame voice capture (voice.js), the same listening as Mystica’s,
   and the words come back into the field when they tap Done ---------- */
function stopMic() { if (window.VoiceCapture && VoiceCapture.isOpen()) VoiceCapture.close(true); }
/* v1.93.12: the voice screen always says what to talk about, in a few plain words. A field can carry its own question and starters
   (field({ q, starters })); otherwise its label finds them here, and its placeholder, when it begins a sentence (“I’m someone who…”),
   becomes a starter. The screen never shows the long question: Mystica turns it (with the goal and the circle) into one short, spoken
   prompt, cached per field and goal; while she thinks a soft shimmer shows, and if she’s slow (1.2s) or can’t, the simple line below
   shows instead. All questions, simple lines and starters here are DRAFT COPY for Mystic */
const VQ = {   // label: [the full question (what Mystica works from), the simple line (draft fallback), starters]
  'A · Where I am': ['Where are you with this right now? What’s true today?', 'Where are you with this today?', ['Right now I…', 'What’s true is…']],
  'B · Where I’m going': ['Where are you going? Say it as if it’s already true.', 'Describe it as if it’s already true.', ['I am…', 'I have…', 'Every day I…']],
  'River · What’s happening': ['When it’s true, what’s happening around you?', 'What’s happening around you now?', ['I see…', 'Around me…']],
  'River · What’s happening when it’s true': ['When it’s true, what’s happening around you?', 'What’s happening around you now?', ['I see…', 'Around me…']],
  'Lake · Who you’re being': ['Who are you, already having it? How does it feel?', 'Describe the you who already has this.', ['I’m someone who…', 'It feels…']],
  'New self · Who I’m becoming': ['Who are you becoming here?', 'Describe who you’re becoming.', ['I’m becoming someone who…']],
  'Old self · Who I’ve been': ['Who have you been until now?', 'Who have you been until now?', ['I’ve been someone who…']],
  'Who I was': ['Who were you before this?', 'Who were you before this?', ['I was someone who…']],
  'Who I am': ['Who are you, already having this?', 'Describe the you who already has this.', ['I’m someone who…']],
  'Action': ['What’s the next step you can take?', 'What’s one small next step?', ['I’ll…', 'Today I…']],
  'What to remember': ['What do you want to remember?', 'What do you want to remember?', []],
  'Caption': ['What words go with it?', 'What words go with it?', []],
  'Name': ['What would you call it?', 'Name it in a few words.', []]
};
const VP_KEY = 'mm-vprompt';
const vpCache = () => { try { return JSON.parse(sessionStorage.getItem(VP_KEY) || '{}'); } catch (e) { return {}; } };
/* one short spoken prompt from Mystica (the assist endpoint her drawer already uses): ≤10 words, second person, no quotes */
function vpClean(t) { t = String(t || '').replace(/[“”"‘’']/g, m => (m === '’' || m === "'" ? '’' : '')).replace(/\s+/g, ' ').trim();
  t = (t.match(/^[^.?!]*[.?!]?/) || [''])[0].trim(); const n = t.split(' ').filter(Boolean).length;
  if (/Mystica|^I(’m| am)? (not|can|cannot|can’t)|voice recorder|full question/i.test(t)) return '';   // she declined or talked about the task: use the simple line
  return n >= 3 && n <= 12 ? t : ''; }
/* v1.93.13: one request per field and goal at a time (a prefetch and the screen share it); one that failed isn’t asked again this visit */
const vpBusy = {}, vpFailed = new Set();
function vpAsk(key, { label, question, goal, circle }) {
  const MC = window.MysticaCore; if (!MC || !MC.ask || vpFailed.has(key)) return null;
  if (vpBusy[key]) return vpBusy[key];
  return (vpBusy[key] = MC.ask('assist', { task: 'talk', ctx: { screen: 'The full-screen voice capture for one field', item: { kind: 'goal', title: goal || '' }, known: [], admin: false },
    messages: [{ role: 'user', text: `I’m about to speak my answer for “${label || 'my words'}”${circle ? ` (my ${circle} circle)` : ''}${goal ? `, about my goal “${goal}”` : ''}. The full question is: “${question}”. Ask me one simple, plain question to get me talking, at most 12 words, that weaves in a few words of my goal (shortened, in your words: you, your) and this field’s angle. For example, for “My wife trusts me” and Who I am: How do you show up for her, now she trusts you? Reply with only that question, no quotation marks.` }] })
    .then(j => { const t = vpClean(MC.curly ? MC.curly(j && j.say) : j && j.say); if (t) { const c = vpCache(); c[key] = t; try { sessionStorage.setItem(VP_KEY, JSON.stringify(c)); } catch (e) {} } return t; })
    .catch(() => '').then(t => { delete vpBusy[key]; if (!t) vpFailed.add(key); return t; }));
}
/* v1.93.13: ask Mystica ahead, so her prompt is ready the first time the voice screen opens: when a sheet or page with voice
   fields appears (the first few), and when a field is first touched */
function vpPrefetch(root, max = 4) {
  if (!root || !window.MysticaCore) return;
  [...root.querySelectorAll('.field .mic')].slice(0, max).forEach(btn => { const box = btn.closest('.fbox'), f = btn.closest('.field'), ta = box && box.querySelector('textarea,input');
    if (!ta || !f || f._vp) return; f._vp = 1; const a = voiceAsk(f, ta); if (a.ask) a.ask(); });
}
document.addEventListener('focusin', e => { const f = e.target.closest && e.target.closest('.field'); if (f && f.querySelector('.mic')) vpPrefetch(f, 1); });
document.addEventListener('pointerdown', e => { const f = e.target.closest && e.target.closest('.field'); if (f && f.querySelector('.mic')) vpPrefetch(f, 1); }, { passive: true });
/* the goal, turned to “you” and kept short, for the simple lines: “My wife trusts me” → “your wife trusts you”;
   “1,000 paying customers in 2026” → “you have 1,000 paying customers in 2026”. Too long: no fragment */
function goalBit(goal) {
  let g = String(goal || '').replace(/[.!?”“"]+/g, '').trim(); if (!g) return '';
  if (g.split(/\s+/).length > 8) g = g.split(/,|;| – | — /)[0].trim();   // long: its first clause (“Our home is calm, warm…” → “Our home is calm”)
  const sw = { i: 'you', 'i’m': 'you’re', "i'm": 'you’re', me: 'you', my: 'your', mine: 'yours', myself: 'yourself', am: 'are', we: 'you', our: 'your', us: 'you', 'we’re': 'you’re' };
  const clause = /^(i|my|we|our)\b/i.test(g) || /\b(is|are|am|was|have|has|feel|feels|love|loves|trust|trusts|know|knows|live|lives|’s|'s)\b/i.test(g);
  g = g.split(/\s+/).map((w, i) => { const k = w.toLowerCase(); return sw[k] ? sw[k] : i === 0 && !/^[A-Z]{2,}|^\d/.test(w) ? w.charAt(0).toLowerCase() + w.slice(1) : w; }).join(' ');
  if (!clause) g = 'you have ' + g;
  return g.split(' ').length <= 8 ? g : '';
}
/* simple lines by the field’s angle, with the goal woven in (DRAFT COPY for Mystic) */
const VF = {
  am: b => b ? `Who are you now that ${b}?` : 'Describe the you who already has this.',
  was: b => b ? `Who were you before ${b}?` : 'Who were you before this?',
  b: b => b ? `What does life look like now that ${b}?` : 'Describe it as if it’s already true.',
  a: b => b ? `Where are you today, before ${b}?` : 'Where are you with this today?',
  river: b => b ? `What’s happening around you now that ${b}?` : 'What’s happening around you now?',
  feel: b => b ? `How does it feel now that ${b}?` : 'How does it feel, in a few words?',
  step: b => b ? `What’s one small step so that ${b}?` : 'What’s one small next step?'
};
const VF_OF = { 'A · Where I am': 'a', 'B · Where I’m going': 'b', 'River · What’s happening': 'river', 'River · What’s happening when it’s true': 'river',
  'Lake · Who you’re being': 'am', 'New self · Who I’m becoming': 'am', 'Who I am': 'am', 'Old self · Who I’ve been': 'was', 'Who I was': 'was', 'Action': 'step' };
function voiceAsk(f, ta) {
  const lab = f && f.querySelector(':scope > span'), label = lab ? lab.textContent.trim() : '', d = VQ[label] || [];
  let st = null; try { st = f && f.dataset.st ? JSON.parse(f.dataset.st) : null; } catch (e) {}
  const ph = (ta && ta.placeholder || '').trim(), phSt = /…$/.test(ph) && !/^Tap to|^Optional|already true…$|^What’s|^What /.test(ph) ? [ph] : [];   // a placeholder that begins a sentence
  const isName = label === 'Name' && ph === 'It’s already true…';
  const question = (f && f.dataset.q) || (isName ? 'What’s flowing? Name it as if it’s already true.' : d[0]) || (label ? `What would you like to say for “${label}”?` : 'What would you like to say?');
  const starters = (st || [...phSt, ...(d[2] || [])]).filter((x, i, a) => x && a.indexOf(x) === i).slice(0, 3);
  const cur = S.detail && byId(S.detail), h2 = $('#card h2'), goal = cur ? cur.title : h2 ? h2.textContent.trim() : '', circle = cur && (cur.circles || [])[0] ? cname(cur.circles[0]) : S.circle ? cname(S.circle) : '';
  const vf = VF[VF_OF[label]], fallback = isName ? 'Name it as if it’s already true.' : vf ? vf(goalBit(goal)) : d[1] || 'Say it in your own words.';   // draft copy for Mystic
  const key = [label, goal].join('|'), hit = vpCache()[key];
  const short = label.replace(/^[A-Z] · |^(River|Lake|New self|Old self) · /, '');
  return { title: short || label, prompt: hit || '', fallback, ask: hit ? null : () => vpAsk(key, { label, question, goal, circle }), starters, context: { goal, question } };   // context: for the tidy afterwards
}
function micTap(btn) {
  const ta = btn.closest('.fbox').querySelector('textarea,input'), f = btn.closest('.field');
  if (!ta || !window.VoiceCapture) return;
  VoiceCapture.open({ ...voiceAsk(f, ta), field: ta, initial: ta.value,
    onDone: t => { if (!ta.isConnected || t === ta.value.trim()) return;
      ta.value = smart(t); if (ta.tagName === 'TEXTAREA') grow(ta);
      ta.dispatchEvent(new Event('input', { bubbles: true }));   // anything listening to the field (saving a caption, clearing a note) hears it
      const box = ta.closest('.fbox'); box.classList.remove('vc-landed'); void box.offsetWidth; box.classList.add('vc-landed'); } });
}

/* ---------- sheets ---------- */
function visionSheet(pos) {
  const c = circle(pos), name = cname(pos);
  openSheet(`<p class="eyebrow">${esc(name)} · who you’re becoming</p><h2>Who are you becoming in ${esc(name)}?</h2>
    <p class="lede">Name who you’ve been, and who you’re becoming. Write the new you as if it’s already true.</p>
    <div class="vis">${lakeSvg(pos, { view: RING_VIEW })}</div>
    ${field({ name: 'lake', label: 'New self · Who I’m becoming', value: c.vision_lake || '', ph: 'I’m becoming someone who…', tone: 'lk' })}
    ${field({ name: 'old', label: 'Old self · Who I’ve been', value: c.old_self || '', ph: 'I’ve been someone who…', tone: 'a' })}
    ${field({ name: 'river', label: 'River · What’s happening when it’s true', value: c.vision_river || c.vision || '', ph: 'What’s happening, what you see…', tone: 'b' })}${btns()}`,
  async () => { const r = one(val('river')), l = one(val('lake')), o = one(val('old'));
    await patch('circles', c, { vision_river: r, vision_lake: l, old_self: o, vision: r, updated_at: nowIso() }); }, { roomy: true });
}
/* who they were, on its own (v1.93.3): saved, the lake shows it in the Who I was view */
function oldSheet(pos) {
  const c = circle(pos), name = cname(pos);
  openSheet(`<p class="eyebrow">${esc(name)} · who you were</p><h2>Who were you before this journey?</h2>
    <p class="lede">Name it, so you can see how far you’ve come.</p>
    ${field({ name: 'old', label: 'Who I was', value: c.old_self || '', ph: 'I was someone who…', tone: 'a' })}${btns()}`,
  async () => { await patch('circles', c, { old_self: one(val('old')), updated_at: nowIso() }); });
}
function journeySheet() {
  const l = S.life;
  openSheet(`<p class="eyebrow">The lake</p><h2>Where is your whole life flowing?</h2>
    <p class="lede">One line for the life you’re moving toward, across all 5 circles. Write it as if it’s already true.</p>
    <div class="vis">${lakeSvg(null, { view: RING_VIEW, all: true })}</div>
    ${field({ name: 'b', value: l ? head(l, 'b') : '', ph: 'Tap to write, or tap the mic and speak…', tone: 'b' })}${btns()}`,
  async () => { let life = S.life;
    if (!life) life = await insert('currents', { title: 'My journey', kind: 'life', shifts: [], a_text: '', b_text: '', a_history: [], b_history: [] });
    await setHead(life, 'b', val('b')); }, { roomy: true });
}
function feelingsSheet(pos) {
  const c = circle(pos), on = new Set(c.feelings || []), all = [...new Set([...FEELS, ...on])];
  openSheet(`<p class="eyebrow">${esc(cname(pos))}</p><h2>How do you want to feel here?</h2>
    <p class="lede">Choose what calls to you, or add your own.</p>
    <div class="chips" data-group="feel" style="--c:${COL[pos]}">${all.map(f => `<button type="button" class="chip${on.has(f) ? ' on' : ''}" data-act="chip" data-v="${esc(f)}">${esc(f)}</button>`).join('')}</div>
    ${field({ name: 'own', ph: 'Another feeling…', input: true })}${btns()}`,
  async () => { const list = $$('[data-group="feel"] .chip.on', card).map(x => x.dataset.v); const own = one(val('own'));
    if (own) own.split(/,\s*/).forEach(x => { const t = x.charAt(0).toUpperCase() + x.slice(1); if (t && !list.includes(t)) list.push(t); });
    await patch('circles', c, { feelings: list, updated_at: nowIso() }); });
}
function abSheet(c) {
  openSheet(`<p class="eyebrow">${esc(c.title)}</p><h2>From A to B</h2>
    <p class="lede">Accept where you are. That’s what gives you the power to move.</p>
    <div class="vis river"></div>
    ${field({ name: 'b', label: 'B · Where I’m going', value: head(c, 'b'), ph: 'As if it’s already true…', tone: 'b' })}
    ${field({ name: 'a', label: 'A · Where I am', value: head(c, 'a'), ph: 'What’s true right now…', tone: 'a' })}${btns()}`,
  async () => { await setHead(c, 'b', val('b')); await setHead(c, 'a', val('a')); }, { roomy: true });
}
/* v1.93.11: the goal’s name edits where it is. A tap turns it into a field in the same type, Save (pink) and Cancel under it; Enter saves,
   Escape or Back puts it back as it was. It saves the way the Edit sheet does (patch on currents.title). Forms on phones: the field is
   the name’s own size (well over 16px, so no zoom), the buttons keep the keyboard up, and the field stays in view above the keyboard */
function titleEdit(h1) {
  const c = byId(h1.dataset.id); if (!c || h1.hidden) return;
  const box = document.createElement('div'); box.className = 'tt-edit';
  box.innerHTML = `<textarea class="tt-ta" rows="1" maxlength="240" enterkeyhint="done" aria-label="The goal’s name"></textarea>
    <div class="tt-btns"><button class="btn" type="button" data-tt="cancel">Cancel</button><button class="btn primary" type="button" data-tt="save">Save</button></div>`;
  const ta = box.querySelector('textarea'); ta.value = c.title;
  const cs = getComputedStyle(h1); ta.style.fontSize = cs.fontSize; ta.style.lineHeight = cs.lineHeight;
  h1.hidden = true; h1.after(box);
  const grow = () => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; }; grow();
  ta.focus(); const n = ta.value.length; ta.setSelectionRange(n, n);   // inside their tap, so the keyboard opens
  const inView = () => { if (vv && vv.height < innerHeight - 120) { const r = box.getBoundingClientRect(), room = vv.height + vv.offsetTop; if (r.bottom > room - 12 || r.top < 70) window.scrollBy({ top: r.bottom - room + 24, behavior: CALM() ? 'auto' : 'smooth' }); } };
  vv && vv.addEventListener('resize', inView); setTimeout(inView, 350);
  let done = false;
  const back = window.mmOv ? window.mmOv(() => finish(false)) : null;   // its closer is safe from Back or Escape alike (ovOpen)
  async function finish(save, fromBack) {
    if (done) return;
    if (save) { const t = one(ta.value); if (!t) { ta.classList.remove('nudge'); void ta.offsetWidth; ta.classList.add('nudge'); return; }
      if (t !== c.title) { try { await patch('currents', c, { title: t }); } catch (e) { return; } toast('Saved.'); } }
    done = true; vv && vv.removeEventListener('resize', inView);
    if (!fromBack && back) back();
    h1.textContent = c.title; h1.setAttribute('aria-label', 'Edit the name: ' + c.title); h1.hidden = false; box.remove(); h1.focus({ preventScroll: true });
  }
  ta.addEventListener('input', () => { ta.classList.remove('nudge'); grow(); });
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); finish(true); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(false); } });
  box.querySelectorAll('button').forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));
  box.addEventListener('click', e => { const b = e.target.closest('[data-tt]'); if (b) finish(b.dataset.tt === 'save'); });
}
document.addEventListener('keydown', e => { const h = e.target.closest && e.target.closest('.cur-h1[data-act=title-edit]'); if (h && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); titleEdit(h); } });
function currentSheet(c, preset = {}) {
  const isNew = !c, cur = c || { title: '', circles: preset.circles || [], parent_id: preset.parent || null, priority: null, target_date: null };
  const n = ranked().filter(x => x.id !== cur.id).length + 1;
  const rankOpts = ['<option value="">Not in the top list</option>', ...Array.from({ length: n }, (_, i) => `<option value="${i + 1}" ${cur.priority === i + 1 ? 'selected' : ''}>#${i + 1}${i < 5 ? ' · in the current' : ''}</option>`)].join('');
  openSheet(`<p class="eyebrow">${isNew ? 'A new current' : 'Edit'}</p><h2>${isNew ? 'What’s flowing?' : esc(cur.title)}</h2>
    ${isNew ? '<p class="lede">Name it as if it’s already true.</p>' : ''}
    ${field({ name: 'title', label: 'Name', value: cur.title, ph: 'It’s already true…' })}
    ${isNew ? field({ name: 'b', label: 'B · Where I’m going', ph: 'Optional, you can add it later', tone: 'b' }) + field({ name: 'a', label: 'A · Where I am', ph: 'Optional', tone: 'a' }) : ''}
    <div class="field"><span>Circles</span>${circleChips(cur.circles || [])}</div>
    <label class="field"><span>Within</span><div class="fbox"><select name="parent">${currentOptions(cur.parent_id, isNew ? new Set() : descendants(cur.id))}</select></div></label>
    <label class="field"><span>Place</span><div class="fbox"><select name="rank">${rankOpts}</select></div></label>
    <label class="field"><span>When do you want it to arrive?</span><div class="fbox"><input name="date" type="date" value="${cur.target_date || ''}" style="padding-right:15px"></div></label>
    ${btns(isNew ? 'Start this current' : 'Save')}
    ${isNew ? '' : `<div class="btns" style="margin-top:10px"><button class="btn" data-act="complete" data-id="${cur.id}">${cur.status === 'complete' ? 'Back into the river' : 'It’s arrived'}</button></div>`}
    ${!isNew && cur.goal_rank != null && isTop(cur) ? `<button class="g-fresh" type="button" data-act="fresh" data-id="${cur.id}">Start fresh in this slot</button>` : ''}`,
  async () => {
    const title = one(val('title')); if (!title) return need('title', 'Give it a name first.');
    const changes = { title, circles: chipVals(card, 'circles'), parent_id: val('parent') || (S.life && cur.parent_id === S.life.id ? S.life.id : null), target_date: val('date') || null };
    const r = val('rank') ? +val('rank') : null;
    if (isNew) {
      const made = await insert('currents', { ...changes, status: 'active', shifts: [], a_text: '', b_text: '', a_history: [], b_history: [] });
      if (one(val('b'))) await setHead(made, 'b', val('b')); if (one(val('a'))) await setHead(made, 'a', val('a'));
      if (r) await setRank(made, r);
      return { open: made.id };
    }
    await patch('currents', c, changes); if (r !== c.priority) await setRank(c, r);
  });
}
function dropSheet(d, preset = {}) {
  const isNew = !d, cur = d || { title: '', current_id: preset.current || null, step: preset.step || null, scheduled_on: preset.day || null };
  openSheet(`<p class="eyebrow">${isNew ? 'A new drop' : 'Drop'}</p><h2>${isNew ? 'What’s the action?' : esc(cur.title)}</h2>
    ${field({ name: 'title', label: 'Action', value: cur.title, ph: 'Tap to write, or speak it…' })}
    <label class="field"><span>Current <small class="opt">optional</small></span><div class="fbox"><select name="cur"><option value="">No current (it stands on its own)</option>${currentOptions(cur.current_id).replace('<option value="">Not within another current</option>', '')}</select></div></label>
    <div class="field"><span>Where is it in the flow?</span>${stepChips(cur.step)}</div>
    <label class="field"><span>Day</span><div class="fbox"><input name="day" type="date" value="${cur.scheduled_on || ''}" style="padding-right:15px"></div></label>
    <label class="imptog"><input type="checkbox" name="imp"${isImp(cur) ? ' checked' : ''}><i>★</i><span><b>Important</b><small>Shows first, wherever your drops are</small></span></label>
    ${field({ name: 'url', label: 'Linked file', value: cur.url || '', ph: 'Paste a link to a doc, folder or page', input: true, type: 'url', mic: false, mode: 'url' })}
    ${cur.url ? `<a class="dfile" href="${esc(cur.url)}" target="_blank" rel="noopener"><span class="ci">${linkIcon(cur.url)[1]}</span><span><b>Open</b><small>${esc(linkIcon(cur.url)[0])}</small></span></a>` : ''}
    ${btns(isNew ? 'Add the drop' : 'Save')}
    ${isNew ? '' : `<div class="btns" style="margin-top:10px"><button class="btn" data-act="tick" data-id="${d.id}" data-close>${doneOn(d) ? 'Not done yet' : 'Done'}</button><button class="btn" data-act="set-down" data-id="${d.id}">Set it down</button></div>`}`,
  async () => {
    const title = one(val('title')); if (!title) return need('title', 'Write the action first.');
    const current_id = val('cur') || null;   // a drop can move a current, or stand on its own
    let url = val('url').trim(); if (url && !/^https?:\/\//i.test(url)) url = 'https://' + url;
    if (url) { try { new URL(url); } catch (e) { return need('url', 'That doesn’t look like a link.'); } }
    const changes = { title, current_id, step: chipVals(card, 'step')[0] || null, scheduled_on: val('day') || null, url: url || null, priority: $('[name=imp]', card).checked ? 1 : null };
    if (isNew) await insert('drops', { ...changes, position: dropsOf(current_id).length, notes: '' }); else await patch('drops', d, changes);
  });
}
/* ---------- keep close: the few things you always need on hand (a child’s allergies, a doctor’s number).
   Private to your login; the text and a small copy of the photo also stay on this phone, so they open with no signal ---------- */
const KEEP_KEY = 'mm-keep';
function keepAll() { if (S.keep_close.length || store) return S.keep_close; try { return JSON.parse(localStorage.getItem(KEEP_KEY) || '[]'); } catch (e) { return []; } }
const keepOf = id => keepAll().filter(k => k.current_id === id).sort((a, b) => (a.position || 0) - (b.position || 0));
function keepCache(save) { if (!save || !store || store.kind !== 'cloud') return; try { localStorage.setItem(KEEP_KEY, JSON.stringify(S.keep_close.map(({ id, current_id, title, body, photo_path, position }) => ({ id, current_id, title, body, photo_path, position })))); } catch (e) {}
  S.keep_close.forEach(k => k.photo_path && keepImg(k.photo_path)); }
const keepImgs = {};
async function keepImg(path) {
  if (!path) return '';
  if (path.startsWith('data:')) return path;
  const key = 'mm-keep-img:' + path; if (keepImgs[path]) return keepImgs[path];
  try { const hit = localStorage.getItem(key); if (hit) return (keepImgs[path] = hit); } catch (e) {}
  if (!client) return '';
  try { const { data } = await client.storage.from('keep-close').download(path); if (!data) return '';
    const url = await shrinkImg(data, 1400, .82); keepImgs[path] = url; try { localStorage.setItem(key, url); } catch (e) {} return url; } catch (e) { return ''; }
}
function shrinkImg(blob, max, q) { return new Promise((ok, no) => { const im = new Image(), u = URL.createObjectURL(blob);
  im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', q)); }; im.onerror = no; im.src = u; }); }
function keepCard(k, withCur) { const cur = withCur && byId(k.current_id);
  return `<div class="keep-card"><div class="keep-top"><b>${esc(k.title || 'Keep close')}</b><button class="act" data-act="keep-edit" data-id="${k.id}">Edit</button></div>
    ${cur ? `<small class="keep-cur">${esc(cur.title)}</small>` : ''}${k.body ? `<p class="keep-body">${esc(k.body)}</p>` : ''}
    ${k.photo_path ? `<button class="keep-ph" data-act="keep-photo" data-id="${k.id}" aria-label="Open the photo"><img alt="" data-keep="${esc(k.photo_path)}"></button>` : ''}</div>`; }
function keepHtml(c) { const ks = keepOf(c.id); if (!ks.length) return '';
  return `<div class="keep"><h2 class="h2" style="margin-top:4px">★ Keep close<button class="act" data-act="keep-new" data-id="${c.id}">+ Add</button></h2>${ks.map(k => keepCard(k)).join('')}</div>`; }
function keepPaint(root = document) { $$('img[data-keep]', root).forEach(async im => { const u = await keepImg(im.dataset.keep); if (u) im.src = u; }); }
new MutationObserver(() => { if (document.querySelector('img[data-keep]:not([src])')) keepPaint(); }).observe(document.documentElement, { childList: true, subtree: true });
function keepAllSheet() { const ks = keepAll();
  openSheet(`<p class="eyebrow">Always on hand</p><h2>Keep close</h2>${ks.map(k => keepCard(k, true)).join('')}<div class="btns"><button class="btn primary" data-act="close">Done</button></div>`, null, { roomy: true }); }
async function keepPhotoSheet(k) { openSheet(`<p class="eyebrow">${esc(k.title || 'Keep close')}</p><img class="keep-full" alt="" data-keep="${esc(k.photo_path)}"><div class="btns"><button class="btn primary" data-act="close">Done</button></div>`, null, { roomy: true }); }
function keepSheet(c, k) {
  const isNew = !k;
  openSheet(`<p class="eyebrow">${esc(c ? c.title : 'Keep close')}</p><h2>${isNew ? 'Keep something close' : 'Keep close'}</h2><p class="lede">For the things you need on hand at all times. Only you can see this.</p>
    ${field({ name: 'title', label: 'Name', ph: 'Like: Food allergies', value: k ? k.title : '', input: true })}
    ${field({ name: 'body', label: 'What to remember', ph: 'Write it the way you’d need to read it in a hurry', value: k ? k.body : '', tall: true })}
    <label class="keep-file"><input type="file" name="photo" accept="image/*"><span>${k && k.photo_path ? '↻ Replace the photo' : '+ Add a photo'}</span><small class="keep-fname"></small></label>
    ${k ? `<div class="choices" style="margin-top:6px"><button class="choice" data-act="keep-remove" data-id="${k.id}"><span class="ci danger">×</span><span><b class="danger">Remove</b><small>Takes it off this current and this phone.</small></span></button></div>` : ''}${btns(isNew ? 'Keep it close' : 'Save')}`,
  async () => { const title = one(val('title')), body = smart(val('body')).trim(), f = ($('[name="photo"]', card) || {}).files?.[0];
    if (!title && !body && !f) return need('title', 'Give it a name first.');
    let row = k; const changes = { title, body };
    if (isNew) row = await insert('keep_close', { ...changes, current_id: c ? c.id : null, position: c ? keepOf(c.id).length : 0 }); else await patch('keep_close', k, changes);
    if (f) { const small = await shrinkImg(f, 2000, .85);
      if (store.kind === 'cloud') { const path = `${S.user.id}/${row.id}-${Date.now()}.jpg`, blob = await (await fetch(small)).blob();
        const { error } = await client.storage.from('keep-close').upload(path, blob, { contentType: 'image/jpeg', upsert: true }); if (error) { toast('Couldn’t save the photo. ' + error.message); }
        else { if (row.photo_path) client.storage.from('keep-close').remove([row.photo_path]); await patch('keep_close', row, { photo_path: path }); } }
      else await patch('keep_close', row, { photo_path: small }); }
    keepCache(true); });
  const inp = $('[name="photo"]', card); if (inp) inp.onchange = () => { const n = $('.keep-fname', card); if (n) n.textContent = inp.files[0] ? inp.files[0].name : ''; };
}
function linkSheet(c) {
  openSheet(`<p class="eyebrow">${esc(c.title)}</p><h2>Add a link</h2><p class="lede">A doc, a folder, a page, a video: anything that belongs with this current. A YouTube, Vimeo or Drive video plays right here.</p>
    ${field({ name: 'url', label: 'Link', ph: 'Paste the link', input: true, type: 'url', mic: false, mode: 'url' })}
    ${field({ name: 'title', label: 'Name', ph: 'What is it?', input: true })}${btns('Add the link')}`,
  async () => { let url = val('url').trim(); if (!url) return need('url', 'Paste a link first.'); if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
    try { new URL(url); } catch (e) { return need('url', 'That doesn’t look like a link.'); }
    await insert('resources', { current_id: c.id, url, title: one(val('title')) || linkIcon(url)[0], position: S.resources.filter(r => r.current_id === c.id).length }); });
}
function linkMore(r) {
  openSheet(`<p class="eyebrow">Link</p><h2>${esc(r.title)}</h2>${field({ name: 'title', label: 'Name', value: r.title, input: true })}
    <div class="choices" style="margin-top:6px"><a class="choice" href="${esc(r.url)}" target="_blank" rel="noopener"><span class="ci">${linkIcon(r.url)[1]}</span><span><b>Open</b><small>${esc(linkIcon(r.url)[0])}</small></span></a>
    <button class="choice" data-act="link-remove" data-id="${r.id}"><span class="ci danger">×</span><span><b class="danger">Remove from this current</b><small>The document itself stays where it is.</small></span></button></div>${btns()}`,
  async () => { const t = one(val('title')); if (t && t !== r.title) await patch('resources', r, { title: t }); });
}
function relateSheet(c) {
  const have = new Set(related(c.id).map(x => x.id)); have.add(c.id);
  const opts = active().filter(x => !have.has(x.id));
  openSheet(`<p class="eyebrow">${esc(c.title)}</p><h2>Link a related current</h2>
    ${opts.length ? `<div class="list pick">${opts.map(x => `<button class="row" data-act="relate-pick" data-from="${c.id}" data-id="${x.id}" style="--c:${firstCol(x)}"><span class="dot"></span><span class="t">${esc(x.title)}</span></button>`).join('')}</div>` : '<p class="lede">Every current is already linked.</p>'}`);
}
function rippleSheet(r) {
  openSheet(`<p class="eyebrow">Trees</p><h2>How is this idea growing?</h2>
    ${field({ name: 'text', value: r.text })}
    <div class="growths">${Object.keys(GROWTH).map(g => `<button type="button" class="gopt${r.growth === g ? ' on' : ''}" data-act="growth" data-g="${g}">${GICON[g]}${GROWTH[g]}</button>`).join('')}</div>
    <label class="field"><span>Belongs with</span><div class="fbox"><select name="cur"><option value="">No current yet</option>${currentOptions(r.current_id).replace('<option value="">Not within another current</option>', '')}</select></div></label>
    ${btns()}
    <div class="btns" style="margin-top:10px"><button class="btn" data-act="ripple-current" data-id="${r.id}">Make it a current</button><button class="btn" data-act="ripple-remove" data-id="${r.id}"><span class="danger">Let it go</span></button></div>`,
  async () => { const text = one(val('text')); if (!text) return need('text', 'Write the idea first.');
    await patch('ripples', r, { text, growth: ($('.gopt.on', card) || {}).dataset?.g || r.growth, current_id: val('cur') || null }); });
}
function addSheet() {
  const c = S.detail && byId(S.detail);
  openSheet(`<p class="eyebrow">Add</p><h2>What’s arriving?</h2><div class="choices">
    <button class="choice" data-act="new-current" ${c ? `data-parent="${c.id}"` : S.circle && S.tab === 'lake' ? `data-circle="${S.circle}"` : ''}><span class="ci">${ICON.river}</span><span><b>A current</b><small>${c ? 'Within ' + esc(c.title) : 'Something you’re moving toward'}</small></span></button>
    <button class="choice" data-act="new-drop" ${c ? `data-current="${c.id}"` : ''} ${S.tab === 'today' && !c ? `data-day="${today()}"` : ''}><span class="ci">${ICON.drops}</span><span><b>A drop</b><small>An action that moves a current</small></span></button>
    <button class="choice" data-act="new-ripple"><span class="ci"><img src="img/nav-seeds.png" alt="" width="24" height="24"></span><span><b>An idea</b><small>A seed, to come back to and grow at its own pace</small></span></button></div>`);
}
function placeTodaySheet() {
  const t = today(), open = S.drops.filter(d => isOpen(d) && !d.repeats && d.scheduled_on !== t);
  openSheet(`<p class="eyebrow">Today</p><h2>Bring a drop into today</h2>
    ${open.length ? `<div class="list pick">${open.map(d => { const cur = byId(d.current_id); return `<button class="row" data-act="place" data-id="${d.id}" style="--c:${cur ? firstCol(cur) : 'var(--b)'}"><span class="dot"></span><span class="t">${esc(d.title)}${cur ? `<small>${esc(cur.title)}</small>` : ''}</span></button>`; }).join('')}</div>` : '<p class="lede">Every drop is already placed.</p>'}
    <div class="btns"><button class="btn primary" data-act="new-drop" data-day="${t}">+ A new drop for today</button></div>`);
}
/* ---------- you: the Meadow’s avatar, its avatar maker and its feedback sheet, shared ---------- */
let avMod = null;
const loadAv = () => avMod || (avMod = import('./learn/avatar.js?v=2'));
function meFace() {
  const a = S.avatar;
  if (a && a.photo) return `<img src="${esc(a.photo)}" alt="">`;
  if (a && S.avSvg) return S.avSvg;
  /* v1.100: until the avatar arrives, the face from last time, so the top bar doesn’t swap an initial for a face */
  try { const c = JSON.parse(localStorage.getItem('mm-me-face') || 'null'); if (c && S.user && c.u === S.user.id && !S.avReady) return c.h; } catch (e) {}
  return `<span class="me-init">${esc(((S.user && S.user.email) || 'M')[0].toUpperCase())}</span>`;
}
async function loadAvatar() {
  if (!client || !S.user) return;
  try { const { data } = await client.from('profiles').select('avatar, role').eq('user_id', S.user.id).maybeSingle(); S.avatar = (data && data.avatar) || null; S.role = (data && data.role) || null; if (S.role === 'admin') markMe(); } catch (e) { S.avatar = null; }
  await paintMe();
}
async function paintMe() {
  S.avSvg = null;
  if (S.avatar && !S.avatar.photo) { try { const m = await loadAv(); S.avSvg = m.avatarSvg(S.avatar); } catch (e) { console.error(e); } }
  S.avReady = true; const h = meFace();
  try { if (S.user) localStorage.setItem('mm-me-face', JSON.stringify({ u: S.user.id, h })); } catch (e) {}
  $$('.me, .menu-me .face').forEach(el => { if (el.innerHTML !== h) el.innerHTML = h; });
  hdrShow();
}
/* v1.100: the top bar appears once, whole: after its fonts, Mystica’s face and your avatar are ready (1.2 s at most) */
function hdrShow() { if (hdr.classList.contains('hdr-wait') && hdr._ready) hdr.classList.remove('hdr-wait'); }
function hdrPrime() {
  if (hdr._primed) return; hdr._primed = true; hdr.classList.add('hdr-wait');
  const imgs = [...hdr.querySelectorAll('img')].map(i => i.decode ? i.decode().catch(() => {}) : Promise.resolve());
  const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  const face = new Promise(r => { if (S.avReady || !S.user) return r(); const t = setInterval(() => { if (S.avReady) { clearInterval(t); r(); } }, 60); setTimeout(() => { clearInterval(t); r(); }, 1200); });
  Promise.race([Promise.all([...imgs, fonts, face]), new Promise(r => setTimeout(r, 1200))]).then(() => { hdr._ready = true; hdrShow(); });
}
/* the Meadow’s own sheet, opened over the app in a clear frame, so it’s the very same code */
/* while the menu is open, the avatar maker loads out of sight, so Edit opens it straight away */
function warmAvatar() {
  if (!S.user || $('#meadowFrame')) return;
  const fr = document.createElement('iframe'); fr.id = 'meadowFrame'; fr.className = 'mf pre'; fr.title = 'Your avatar'; fr.tabIndex = -1; fr.setAttribute('aria-hidden', 'true');
  fr.dataset.kind = 'avatar'; fr.src = 'learn/?embed=avatar&pre'; document.body.appendChild(fr); }
function openMeadow(kind) {
  if (!S.user) { closeMenu(true); toast('Sign in to send feedback.'); return; }
  let fr = $('#meadowFrame');
  if (fr && fr.classList.contains('pre')) {
    if (kind === 'avatar') {
      closeMenu();   // the menu swings away on its hinge while the maker rises in its place
      const shade = document.createElement('div'); shade.className = 'mf-shade' + (fr.dataset.warm ? ' ready' : ''); document.body.appendChild(shade);
      fr.classList.remove('pre'); fr.removeAttribute('aria-hidden'); fr.tabIndex = 0;
      document.documentElement.classList.add('locked'); dimBars(true); requestAnimationFrame(() => shade.classList.add('in'));
      fr.dataset.want = '1'; if (fr.dataset.warm) fr.contentWindow.postMessage({ mm: true, show: true }, location.origin); return;
    }
    fr.parentNode.removeChild(fr); fr = null;
  }
  closeMenu(true);
  if (fr) return;
  const shade = document.createElement('div'); shade.className = 'mf-shade'; document.body.appendChild(shade);
  fr = document.createElement('iframe'); fr.id = 'meadowFrame'; fr.className = 'mf'; fr.title = kind === 'avatar' ? 'Your avatar' : 'Feedback';
  fr.src = `learn/?embed=${kind}`; document.body.appendChild(fr);
  document.documentElement.classList.add('locked');
  dimBars(true); requestAnimationFrame(() => shade.classList.add('in'));
}
function closeMeadow() {
  const fr = $('#meadowFrame'), sh = $('.mf-shade'); if (!fr) return; dimBars(false);
  const sm = window.__mmStoryMusic; if (sm) { try { sm.pause(); } catch (e) {} window.__mmStoryMusic = null; }
  fr.classList.remove('in'); if (sh) sh.classList.remove('in');
  if (tour.hidden) document.documentElement.classList.remove('locked');
  setTimeout(() => { fr.parentNode && fr.parentNode.removeChild(fr); sh && sh.parentNode && sh.parentNode.removeChild(sh); }, 320);
}
window.addEventListener('message', e => {
  if (e.origin !== location.origin || !e.data || !e.data.mm) return;
  if (e.data.warm) { const fr = $('#meadowFrame'); if (fr) { fr.dataset.warm = '1'; if (fr.dataset.want) fr.contentWindow.postMessage({ mm: true, show: true }, location.origin); const sh = $('.mf-shade'); if (sh && fr.dataset.want) sh.classList.add('ready'); } }
  if (e.data.ready) { const fr = $('#meadowFrame'); if (fr && !fr.classList.contains('pre')) fr.classList.add('in'); const sh = $('.mf-shade'); if (sh) sh.classList.add('ready'); }
  if ('avatar' in e.data) { S.avatar = e.data.avatar; paintMe(); }
  if (e.data.story === 'begin') { closeMeadow(); setTimeout(() => storyBegin(storyCtx), 200); }
  if (e.data.close) closeMeadow();
});

/* the menu drops from your avatar, nearly the width of the screen; the avatar turns into a close */
function openMenu() {
  const me = $('.me'); if (!me) return;
  if ($('#menu')) return closeMenu();
  const r = me.getBoundingClientRect();
  const m = document.createElement('div'); m.id = 'menu';
  const email = S.user ? S.user.email || '' : isGuest() ? 'Kept on this phone for now' : 'Demo';
  m.innerHTML = `<div class="menu-bg" data-act="menu-close"></div>
    <div class="menu-sw"><i class="menu-tab" aria-hidden="true" style="top:${r.top - 7}px;right:${Math.max(10, innerWidth - r.right - 7)}px;width:${r.width + 14}px;height:${r.bottom + 12 - (r.top - 7) + 2}px"></i>
    <button class="menu-x" data-act="menu-close" aria-label="Close menu" style="top:${r.top}px;left:${r.left}px;width:${r.width}px;height:${r.height}px"><span></span></button>
    <div class="menu-card" role="menu" style="top:${r.bottom + 12}px">
      <div class="menu-me"><button class="face-wrap" data-act="edit-avatar" aria-label="Edit your avatar"><span class="face">${meFace()}</span><i class="face-ed" aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg></i></button><span><b>Your account</b><small>${esc(email)}</small></span></div>
      <button class="mi" data-act="feedback" role="menuitem"><img src="img/menu-feedback.png" alt=""><span><b>Feedback</b><small>What’s working, what isn’t, what you’d love</small></span></button>
      <a class="mi" href="learn/" target="_blank" rel="noopener" role="menuitem"><img src="img/menu-meadow.png" alt=""><span><b>The Meadow</b><small>Your courses and meditations</small></span></a>
      <button class="mi" data-door="how" role="menuitem"><img src="img/menu-tour.png" alt=""><span><b>How it works</b><small>The Mystic Method in five frames</small></span></button>
      ${/staging/.test(VERSION) && store ? `<button class="mi" data-l5="open-proto" role="menuitem"><img src="img/menu-tour.png" alt=""><span><b>The Lake, five by five</b><small>A prototype, on stage only</small></span></button>` : ''}
      ${NUX_CAN ? `<button class="mi" data-nux="open" role="menuitem"><img src="img/menu-tour.png" alt=""><span><b>See it as a new user</b><small>From the very first screen. Your account stays as it is</small></span></button>` : ''}
      ${isGuest() ? `<button class="mi mi-save" data-door="signin" role="menuitem"><img src="img/menu-signout.png" alt=""><span><b>Keep your Lake</b><small>Sign in with your email, open it anywhere</small></span></button>` : ''}
      ${S.user ? `<button class="mi" data-act="sign-out" role="menuitem"><img src="img/menu-signout.png" alt=""><span><b>Sign out</b></span></button>` : ''}
      <p class="menu-ver">Mystic Method ${VERSION}</p>
    </div></div>`;
  document.body.appendChild(m);
  /* the card hangs from a nail at the avatar: both pieces pivot around its centre */
  const nx = r.left + r.width / 2, ny = r.top + r.height / 2;
  m.querySelector('.menu-sw').style.transformOrigin = `${nx}px ${ny}px`;
  me.classList.add('hide'); me.setAttribute('aria-expanded', 'true');
  dimBars(true); requestAnimationFrame(() => requestAnimationFrame(() => m.classList.add('in')));
  setTimeout(warmAvatar, 300);
}
function closeMenu(now) {
  const m = $('#menu'); if (!m) return;
  /* the avatar stays hidden until the menu has swung all the way off its nail, so there is only ever one pin */
  const me = $('.me'); if (me) me.setAttribute('aria-expanded', 'false');
  m.classList.remove('in'); m.classList.add('out'); dimBars(false);
  if (now) { if (me) me.classList.remove('hide'); m.parentNode.removeChild(m); return; }
  setTimeout(() => { if (me) me.classList.remove('hide'); m.parentNode && m.parentNode.removeChild(m); }, 500);
}

/* ---------- taps ---------- */
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const a = el.dataset.act, id = el.dataset.id;
  switch (a) {
    case 'close': return closeSheet();
    case 'save': {
      if (!sheetSave || el.disabled) return;
      stopMic(false); el.disabled = true;
      let res; try { res = await sheetSave(); } catch (err) { el.disabled = false; return; }
      el.disabled = false; if (res === false) return;
      closeSheet(); if (res && res.open) openCurrent(res.open); else refreshLake();
      return;
    }
    case 'mic': return micTap(el);
    case 'chip': {
      const g = el.parentElement; if (el.hasAttribute('data-one')) $$('.chip', g).forEach(x => x !== el && x.classList.remove('on'));
      el.classList.toggle('on'); return;
    }
    case 'growth': $$('.gopt', card).forEach(x => x.classList.toggle('on', x === el)); return;
    case 'tab': { cvClose(true); } { const ti = k => TABS.findIndex(t => t[0] === k), from = ti(S.tab), to = ti(el.dataset.tab); if (!S.detail && to !== from) navDir = to > from ? 'right' : 'left'; } S.tab = el.dataset.tab; S.detail = null; if (S.tab === 'lake') { S.circle = null; S.goalIdx = 0; } history.replaceState({ tab: S.tab }, ''); return render();
    case 'circle': return selectCircle(+el.dataset.pos);
    case 'talk-circle': if (+el.dataset.pos === 1 && !named(1)) return fiveFlow({ talk: true }); return openTalk();
    case 'go-circle': S.tab = 'lake'; S.circle = +el.dataset.pos; S.detail = null; history.pushState({ tab: 'lake' }, ''); return render();
    case 'open': closeSheet(true); return openCurrent(id);
    case 'back': if (history.state && history.state.detail) return history.back(); S.detail = null; return render();
    case 'vision': return visionSheet(+el.dataset.pos || S.circle);
    case 'old-edit': return oldSheet(+el.dataset.pos || S.circle);
    case 'nudge': { const pos = +el.dataset.pos; selectCircle(pos); return setTimeout(() => pos === 1 ? fiveFlow() : circleFlow(pos), 450); }
    case 'five': closeSheet(true); return fiveFlow({ talk: el.dataset.talk === '1' });
    case 'hl-edit': return headlineSheet();
    case 'qedit': return quickEdit(el);
    case 'gtab': gpClose(); return goalTab(el);
    case 'gpick': return gpOpen(el);
    case 'gpick-go': return gpGo(el);
    case 't5': return t5Open(el);
    case 't5-go': return t5Go(el);
    case 't5-undo': return t5Undo();
    case 'gpick-def': gpClose(true); return kumGo('', S.circle || 1, +el.dataset.rank);
    case 'gside': return goalSide(el);
    case 'kum-new': return kumGo('', +el.dataset.pos);
    case 'rl-edit': { const g = byId(id); return g && rlSheet(g, el.dataset.k, /^(lake|aramuk)$/.test(el.dataset.k) ? 'Lake' : 'River'); }
    case 'sheet-up': return sheetUp();
    case 'sh-close': return shGo(0);
    case 'cflow': return circleFlow(+el.dataset.pos || S.circle);
    case 'g5-tog': return g5Toggle(el);
    case 'g5-mv': return g5Move(el);
    case 'goals': closeSheet(true); return goalsFlow(+el.dataset.pos || S.circle || 1, { rank: el.dataset.rank === '1' });
    case 'talk': return openTalk();
    case 'journey': return journeySheet();
    case 'feelings': return feelingsSheet(S.circle);
    case 'cview': closeSheet(true); return cvOpen(+el.dataset.pos || S.circle || 1);
    case 'cv-close': return cvClose();
    case 'cv-tab': { if (el.dataset.k === cvTab) return; cvTab = el.dataset.k; try { localStorage.setItem('mm-cv-tab', cvTab); } catch (e) {} cvSwap('tab'); track('cv_tab', { tab: cvTab }); return; }
    case 'cv-side': { if (el.dataset.k === cvSide) return; cvSide = el.dataset.k; try { localStorage.setItem('mm-cv-side', cvSide); } catch (e) {} cvSwap('side'); track('cv_side', { side: cvSide }); return; }
    case 'cv-ctab': { const card = el.closest('.cv-card'), g = byId(el.dataset.id), k = el.dataset.k; if (!card || !g || card.dataset.k === k) return;
      cvCardTab[g.id] = k; card.dataset.k = k; const ct = $('.cv-ct', card); ct.style.setProperty('--i', Object.keys(CV_TABS).indexOf(k));
      $$('.cv-ctb', ct).forEach(b => { const on = b.dataset.k === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
      $$('.cv-card-art b', card).forEach(b => b.classList.toggle('on', b.classList.contains(k)));
      const body = $('.cv-cb', card); if (CALM()) body.innerHTML = cvCardBody(g, k); else { body.classList.add('cv-out'); setTimeout(() => { body.innerHTML = cvCardBody(g, k); body.classList.remove('cv-out'); }, 170); }
      track('cv_card_tab', { tab: k }); return; }
    case 'cv-int': { cvOpenInt = !cvOpenInt; const r = el.closest('.cv-introw'); r && r.classList.toggle('open', cvOpenInt); el.setAttribute('aria-expanded', cvOpenInt); return; }
    case 'cv-info': { cvInfo = !cvInfo; el.classList.toggle('open', cvInfo); el.setAttribute('aria-expanded', cvInfo); return; }
    case 'cv-open': { cvClose(true); return openCurrent(id); }
    case 'cf-open': return cfOpen(id);
    case 'cv-qw': return cvQPop(el);
    /* closing the menu steps the history back first; what opens next waits for that, so Back isn’t spent on it */
    case 'q-tag': { const p = +el.dataset.pos, q = el.dataset.q; cvQClose(); setTimeout(() => qTagSheet(p, q), 160); return; }
    case 'q-go': { const p = +el.dataset.pos; cvQClose(); setTimeout(() => { if (!cvPos) { closeSheet(true); cvOpen(p); setTimeout(() => cfOpen(id), 450); } else cfOpen(id); }, 160); return; }
    case 'cf-edit': return cfEdit(el);
    case 'cf-ed-x': return cfEdDone();
    case 'cf-ed-ok': return cfEdSave(el.closest('.cf-ed'));
    case 'cf-info-x': case 'cf-info': { const box = $('#cflip'), w = box && $('.cf-infow', box), g = byId(cfId); if (!w || !g) return;
      cfInfoOn = a === 'cf-info'; try { localStorage.setItem('mm-cf-info', cfInfoOn ? '1' : '0'); } catch (e) {}
      $('.cf-i', box).classList.toggle('off', cfInfoOn);
      if (cfInfoOn) { w.innerHTML = cfInfoHtml(cvCardTab[g.id] || 'kumara'); !CALM() && w.firstChild.animate && w.firstChild.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
      else { const n = w.firstChild; if (!n) return; if (CALM() || !n.animate) w.innerHTML = ''; else n.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-8px)' }], { duration: 220, fill: 'forwards' }).onfinish = () => { w.innerHTML = ''; }; }
      track('cf_info', { on: cfInfoOn }); return; }
    case 'cf-close': return cfClose();
    case 'home-cf': cfHome = S.circle; return cfOpen(id);
    case 'cf-flip': { if (Date.now() - cfSwiped < 400) return; if (el.classList.contains('cf3d') && el.classList.contains('editing')) return; if ($('#cflip .cf3d.editing')) return; if (el.classList.contains('cf3d') && e && e.target.closest('.cf-say')) return;
      cfSide = cfSide === 'b' ? 'a' : 'b'; const box = $('#cflip'); if (!box) return;
      $('.cf3d', box).classList.toggle('flipped', cfSide === 'a');
      const fl = $('.cf-fl', box);
      setTimeout(() => { fl.textContent = cfSide === 'b' ? 'Old self' : 'New self'; $('.cf-flip', box).classList.toggle('a', cfSide === 'a'); }, 250);
      track('cf_flip', { side: cfSide }); return; }
    case 'cf-tab': { const g = byId(cfId), k = el.dataset.k, box = $('#cflip'); if (!g || !box || (cvCardTab[g.id] || 'kumara') === k) return;
      cvCardTab[g.id] = k; const tb = $('.cf-tabs', box); tb.style.setProperty('--i', Object.keys(CV_TABS).indexOf(k));
      $$('.cv-ctb', tb).forEach(b => { const on = b.dataset.k === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
      const iw = $('.cf-infow .cf-info', box); if (iw) { const nw = document.createElement('div'); nw.innerHTML = cfInfoHtml(k); const ni = nw.firstChild; iw.replaceWith(ni); !CALM() && ni.animate && ni.animate([{ opacity: .3 }, { opacity: 1 }], { duration: 380 }); }
      const card = $('.cf3d', box);
      if (CALM() || !card.animate) { card.innerHTML = cfFace(g, k, 'b') + cfFace(g, k, 'a'); }
      else { $$('.cf-face.gone', card).forEach(f => f.remove());
        const old = [...card.children]; old.forEach(f => { f.classList.add('gone'); const t = $('.cf-txt', f); t && t.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }); });
        card.insertAdjacentHTML('beforeend', cfFace(g, k, 'b') + cfFace(g, k, 'a'));
        [...card.children].filter(f => !f.classList.contains('gone')).forEach(f => { f.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 520, easing: 'ease' });
          const t = $('.cf-txt', f); t && t.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 160, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }); });
        setTimeout(() => old.forEach(f => f.remove()), 540); }
      track('cf_tab', { tab: k }); return; }
    case 'q-edit': return qualSheet(+el.dataset.pos);
    case 'qchip': { const g = el.parentElement; if (!el.classList.contains('on') && $$('.chip.on', g).length >= 5) { toast('Up to five words', 1600); return; } el.classList.toggle('on'); return; }
    case 'st-edit': return stmtSheet(+el.dataset.pos);
    case 'hdb': { const g = byId(id); return g && hdbSheet(g); }
    case 'cv-into': { closeSheet(true); const box = $('#cview'); if (box) { box.classList.remove('in'); document.documentElement.classList.remove('locked'); cvPos = 0; } S.detail = el.dataset.id; history.pushState({ tab: S.tab, detail: S.detail }, ''); return render(); }
    case 'mlam': return mlamSheet();
    case 'ab': return abSheet(byId(id));
    case 'edit': return currentSheet(byId(id));
    case 'fresh': return freshAsk(byId(id));
    case 'kum-discard': kumPendClear(); track('kum_pending_discard', {}); return closeSheet();
    case 'title-edit': return titleEdit(el);
    case 'new-current': return currentSheet(null, { circles: el.dataset.circle ? [+el.dataset.circle] : el.dataset.parent ? (byId(el.dataset.parent) || {}).circles : [], parent: el.dataset.parent || null });
    case 'new-drop': return dropSheet(null, { current: el.dataset.current || null, step: el.dataset.step ? +el.dataset.step : null, day: el.dataset.day || null });
    case 'new-ripple': closeSheet(true); S.tab = 'ripples'; S.detail = null; render(); if (window.MMSeeds) setTimeout(MMSeeds.plant, 380); return;
    case 'drop': return dropSheet(S.drops.find(d => d.id === id));
    case 'new-link': return linkSheet(byId(id));
    case 'att-new': return attachSheet(byId(id));
    case 'details': return detailsSheet(byId(id));
    case 'rank': return rankSheet(byId(id));
    case 'rank-set': { const c = byId(id), n = +el.dataset.n || null; await setRank(c, n); closeSheet(); render();
      toast(n ? (n === 1 ? 'Now #1. Everything else moved down one.' : `Now #${n}.`) : 'No number now.'); return; }
    case 'att-view': return viewOpen(el.dataset.src, el.dataset.kind, el.dataset.title, el.closest('.link') || el);
    case 'att-more': return attMore(S.current_attachments.find(r => r.id === id));
    case 'att-remove': { const r = S.current_attachments.find(x => x.id === id); if (r) await attRemove(r); closeSheet(); return render(); }
    case 'att-file': return attFile(S.current_attachments.find(r => r.id === id));
    case 'keep-new': return keepSheet(byId(id), null);
    case 'keep-edit': { const k = keepAll().find(x => x.id === id); return keepSheet(byId(k.current_id), k); }
    case 'keep-all': return keepAllSheet();
    case 'keep-photo': return keepPhotoSheet(keepAll().find(x => x.id === id));
    case 'keep-remove': { const k = S.keep_close.find(x => x.id === id); if (k) await removeRow('keep_close', k); keepCache(true); closeSheet(); return render(); }
    case 'link-more': return linkMore(S.resources.find(r => r.id === id));
    case 'link-remove': { const r = S.resources.find(x => x.id === id); await removeRow('resources', r); closeSheet(); return render(); }
    case 'relate': return relateSheet(byId(id));
    case 'relate-pick': await insert('links', { from_id: el.dataset.from, to_id: id, kind: 'related' }); closeSheet(); return render();
    case 'river-circle': { const p = +el.dataset.pos; S.riverCircle = S.riverCircle === p ? null : p; track('river_circle', { circle: S.riverCircle || 0 }); S.rvcJust = true; render(); S.rvcJust = false; return; }
    case 'river-mode': { if (S.riverMode === el.dataset.mode) return;
      /* the highlight slides across, and the list eases in from that side */
      S.segFrom = S.riverMode === 'circles' ? 0 : 1; S.riverMode = el.dataset.mode; render(); S.segFrom = null;
      const sg = $('.seg.seg-sl'); if (sg) requestAnimationFrame(() => requestAnimationFrame(() => (sg.dataset.i = S.riverMode === 'circles' ? 0 : 1)));
      return; }
    case 'tick': {
      const d = S.drops.find(x => x.id === id); if (!d) return;
      if (d.repeats) { const k = today(), list = d.done_dates || []; await patch('drops', d, { done_dates: list.includes(k) ? list.filter(x => x !== k) : [...list, k] }); }
      else await patch('drops', d, { done_at: d.done_at ? null : nowIso() });
      if (el.hasAttribute('data-close')) closeSheet();
      if (!ov.hidden && !el.hasAttribute('data-close')) return;
      await wait(doneOn(d) ? 260 : 0); return render();
    }
    case 'set-down': { const d = S.drops.find(x => x.id === id); await patch('drops', d, { set_down_at: nowIso() }); closeSheet(); return render(); }
    case 'place': { const d = S.drops.find(x => x.id === id); await patch('drops', d, { scheduled_on: today() }); closeSheet(); return render(); }
    case 'place-today': return placeTodaySheet();
    case 'complete': { const c = byId(id), done = c.status !== 'complete'; if (done) await setRank(c, null); await patch('currents', c, { status: done ? 'complete' : 'active' }); closeSheet(); toast(done ? 'It’s arrived.' : 'Back in the river.'); return render(); }
    case 'add-ripple': {
      const ta = $('#catch textarea'), text = one(ta.value); if (!text) { const b = ta.closest('.fbox'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; }
      stopMic(); await insert('ripples', { text, growth: 'seed', current_id: null }); ta.value = ''; ta.blur(); return render();
    }
    case 'ripple': return window.MMSeeds ? MMSeeds.open(id) : rippleSheet(S.ripples.find(r => r.id === id));
    case 'ripple-current': {
      const r = S.ripples.find(x => x.id === id);
      const made = await insert('currents', { title: r.title || r.text, circles: r.current_id ? (byId(r.current_id) || {}).circles || [] : [], parent_id: r.current_id || null, status: 'active', shifts: [], a_text: '', b_text: '', a_history: [], b_history: [] });
      await patch('ripples', r, { growth: 'tree', current_id: made.id }); closeSheet(true); return openCurrent(made.id);
    }
    case 'ripple-remove': { const r = S.ripples.find(x => x.id === id); await removeRow('ripples', r); closeSheet(); return render(); }
    case 'me': return openMenu();
    case 'menu-close': return closeMenu();
    case 'feedback': return openMeadow('feedback');
    case 'edit-avatar': return openMeadow('avatar');
    case 'sign-out': closeMenu(true); return openSheet(`<p class="eyebrow">Your account</p><h2>Sign out?</h2><p class="lede">Everything stays saved. Come back anytime with a link to your email.</p>
      <div class="btns"><button class="btn" data-act="close">Stay</button><button class="btn primary" data-act="sign-out-yes">Sign out</button></div>`);
    case 'sign-out-yes': try { localStorage.removeItem(GUEST_KEY); } catch (e) {} if (NUX) MMNux.signOut(); el.disabled = true; el.textContent = 'Signing out…'; await client.auth.signOut(); closeSheet(true); location.reload(); return;
    case 'replay-tour': closeSheet(true); closeMenu(true); return openTour(true);
  }
});
fab.addEventListener('click', addSheet);
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeSheet(); closeMenu(); brandOff(); } });
/* tapping the logo: a small window unfolds from it with what Midlife Mystic is about, in Mystic’s own words
   (from midlife-mystic.com), a way to learn more and a way to close */
const ABOUT_URL = 'https://midlife-mystic.com/about/';
function brandOn(btn) {
  if ($('.bpop')) return brandOff();
  const r = btn.getBoundingClientRect(), w = Math.min(340, innerWidth - 32), left = Math.max(16, Math.min(r.left, innerWidth - w - 16));
  const box = document.createElement('div'); box.className = 'bpop'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'About Midlife Mystic');
  box.style.cssText = `top:${Math.round(r.bottom + 12)}px;max-height:${Math.round(innerHeight - r.bottom - 28)}px;left:${Math.round(left)}px;width:${w}px;--tip:${Math.round(r.left - left + Math.min(28, r.width / 2))}px`;
  box.innerHTML = `<div class="bp-art" aria-hidden="true"></div>
    <div class="bp-in"><small>from The Midlife Mystic</small><h3>Become who you <em class="bp-sq">already are.<svg viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true"><path d="M3 9 C 30 2, 50 13, 80 7 S 140 2, 197 8"/></svg></em></h3>
    <p>The journey you’re on, at its highest level, is a journey of becoming who you really and already are.</p>
    <p class="bp-q"><i class="bp-tape" aria-hidden="true"></i>Every river finds its way home <em>to the lake.</em><span>~ Mystic</span></p>
    <button type="button" class="kcard bp-story" data-story="${tourSigned ? 'app' : 'welcome'}" aria-label="Play the story of Kumara"><img src="learn/img/story/lake.webp" alt=""><span><b>The story of Kumara</b><small>4 min · sound on</small></span><i class="bp-play" aria-hidden="true"></i></button>
    <div class="bp-btns"><a class="btn primary" href="${ABOUT_URL}" target="_blank" rel="noopener" data-bp="more">Learn more</a><button class="btn" type="button" data-bp="close">Close</button></div></div>`;
  document.body.appendChild(box); btn.setAttribute('aria-expanded', 'true'); brandOn.btn = btn;
  requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add('in')));
  if (window.mmTrack) mmTrack('brand_about_open');
}
function brandOff() { const box = $('.bpop'); if (!box) return; if (brandOn.btn) brandOn.btn.setAttribute('aria-expanded', 'false');
  box.classList.remove('in'); box.classList.add('out'); setTimeout(() => box.parentNode && box.parentNode.removeChild(box), 320); }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-brand]'); if (b) { e.stopPropagation(); return brandOn(b); }
  if (e.target.closest('.bpop .kcard')) { if (window.mmTrack) mmTrack('brand_about_story'); setTimeout(brandOff, 300); return; }
  const x = e.target.closest('[data-bp]'); if (x) { if (x.dataset.bp === 'more' && window.mmTrack) mmTrack('brand_about_more'); return brandOff(); }
  if ($('.bpop') && !e.target.closest('.bpop')) brandOff();
}, true);
addEventListener('resize', brandOff);
/* the + steps aside while the lake’s rings are on screen */
/* the header stays on every page: it slips away as you scroll down, and comes back the moment you scroll up */
let lastY = 0;
function onScroll() {
  const y = Math.max(0, window.scrollY), d = y - lastY;
  if (Math.abs(d) > 6) {
    const down = d > 0 && y > 80 && !$('#menu');
    hdr.classList.toggle('away', down);
    /* the tab bar slips away while you read down the page, and returns the moment you scroll back up, or after a short pause */
    document.documentElement.classList.toggle('bars-away', down);
    lastY = y;
  }
  clearTimeout(onScroll.rest); onScroll.rest = setTimeout(() => document.documentElement.classList.remove('bars-away'), 1300);
  hdr.classList.toggle('solid', y > 12);
  const hero = $('#hero'); document.documentElement.classList.toggle('on-lake-top', !!hero && S.tab === 'lake' && !S.detail && window.scrollY < hero.offsetHeight - 260);
  lakeSheet();
}
window.addEventListener('scroll', onScroll, { passive: true });
/* v1.93.4: the lake stays where it is and Your circles rises over it like a sheet. The lake is sticky (lake.css); as the sheet
   rises the lake dims and settles back a little, read from the scroll position once a frame (transform and opacity only).
   Native scrolling throughout. Under the sheet the lake takes no taps; with reduced motion it only dims */
let lsRaf = 0;
function lakeSheet() { if (!lsRaf) lsRaf = requestAnimationFrame(lakeSheetNow); }
function lakeSheetNow() {
  lsRaf = 0; navH();
  const hero = document.querySelector('#app #hero'), sh = hero && document.querySelector('#app #lksheet');
  if (!sh) { document.documentElement.classList.remove('lk-on'); document.documentElement.style.setProperty('--shp', '0'); return shFull(false); }
  if (!hero._ro && window.ResizeObserver) { hero._ro = new ResizeObserver(() => fitLake(hero)); hero._ro.observe(hero); const cap = hero.querySelector('#lakecap'); if (cap) hero._ro.observe(cap); fitLake(hero);
    /* v1.93.6: the card keeps its size now, so new words don’t resize anything: look for words that need “More” whenever they change */
    if (cap) new MutationObserver(() => fitLake(hero)).observe(cap, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-tab'] }); }
  const vh = window.innerHeight, top = Math.min(0, vh - hero.offsetHeight);
  if (hero._top !== top) { hero._top = top; hero.style.setProperty('--hero-top', top + 'px'); }
  const st = sh.getBoundingClientRect().top, rest = st + shEffY(), end = 70, p = Math.min(1, Math.max(0, (rest - st) / Math.max(1, rest - end)));
  const p0 = lakeSheetNow.p || 0; lakeSheetNow.p = p;   // kept across renders, so a re-render with the sheet up isn’t a new rise
  if (p0 === 0 && p > 0) g5Follow('rise'); else if (p === 0 && p0 > 0) g5Follow('down');
  if (hero._p === p) return; hero._p = p;   // v1.93.12: Your circles opens on the circle at the top
  const calm = CALM(), s = calm ? 1 : 1 - 0.04 * p;
  hero.style.opacity = (1 - 0.65 * p).toFixed(3);
  hero.style.transform = p && !calm ? `scale(${s.toFixed(4)})` : '';
  hero.classList.toggle('lk-under', p > 0.85);
  document.documentElement.style.setProperty('--shp', p.toFixed(4)); document.documentElement.classList.add('lk-on');
  const up = p > 0.9; shFull(p > 0.01); if (sh.classList.contains('up') !== up) { sh.classList.toggle('up', up); const pk = sh.querySelector('.lk-peek'); if (pk) pk.setAttribute('aria-expanded', up); if (up) g5Follow('up'); }
  if (p > 0.97) hero.setAttribute('inert', ''); else hero.removeAttribute('inert');
}
addEventListener('resize', lakeSheet);
/* v1.133: let go of the sheet part way and it finishes the move by itself: on up to the full screen if you were pulling it up, back
   down to the lake if you were pulling it down. Only an eased scroll, so native scrolling is untouched while a finger is down */
let shTouch = false, shDir = 0, shPrevY = 0, shIdle = 0, shAnim = null;
/* v1.135: the moment a finger lets go, the sheet decides where it belongs and glides there; the phone's own coasting is stopped, so it
   never drifts on. The glide moves the sheet itself (a transform the phone animates off the main thread, so it stays smooth), and
   only at the end does the page's scroll catch up, in the same frame, so nothing jumps */
/* v1.136: on a phone the sheet follows the finger itself between the lake and the full screen, so the phone never adds its own
   coasting there: let go and it glides to where the flick was heading. Taps are untouched, and inside a long list of goals the
   phone scrolls as usual */
let shDrag = null;
addEventListener('touchstart', e => {
  shTouch = true; clearTimeout(shIdle); shDrag = null;
  if (e.touches.length !== 1 || shAnim || S.tab !== 'lake' || S.detail || !$('#lksheet') || document.querySelector('#cflip.in, #cview.in, body > .gp-menu, #ov:not([hidden])')) return;
  const t = shTarget(), y = window.scrollY; if (!t || y > t + 2) return;
  const y0 = e.touches[0].clientY; shDrag = { y0, s0: y, t, on: false, pts: [[performance.now(), y0]] };
}, { passive: true });
addEventListener('touchmove', e => {
  const d = shDrag; if (!d) return;
  const cy = e.touches[0].clientY, dy = d.y0 - cy;   // positive: the finger moves up, the sheet rises
  /* v1.138: take the drag from its very first move: once the phone starts its own scroll it can't be stopped, and its coasting
     fights the glide (the jumping past the top) */
  if (!d.on) {
    if (d.s0 >= d.t - 2 && dy > 0) { shDrag = null; return; }   // full screen, scrolling on into the list: the phone's own scroll
    if (!e.cancelable) { shDrag = null; return; }
    d.on = true;
  }
  if (e.cancelable) e.preventDefault();
  let to = d.s0 + (d.y0 - cy);
  if (to > d.t) to = d.t + (to - d.t) * 0.25;   // a little give past the top, no more
  window.scrollTo(0, Math.max(0, to));
  d.pts.push([performance.now(), cy]); if (d.pts.length > 6) d.pts.shift();
}, { passive: false });
addEventListener('touchend', () => {
  shTouch = false; const d = shDrag; shDrag = null;
  if (d && d.on) {
    const a = d.pts[0], b = d.pts[d.pts.length - 1], v = (a[1] - b[1]) / Math.max(1, b[0] - a[0]);   // px per ms, positive when flicking up
    const y = window.scrollY, to = v > 0.25 ? d.t : v < -0.25 ? 0 : y > d.t * 0.45 ? d.t : 0;
    return shGo(to);
  }
  if (!shRelease()) shSettleSoon();
}, { passive: true });
addEventListener('touchcancel', () => { shTouch = false; const d = shDrag; shDrag = null; if (d && d.on) shGo(window.scrollY > d.t * 0.45 ? d.t : 0); }, { passive: true });
addEventListener('scroll', () => { const y = window.scrollY; if (Math.abs(y - shPrevY) > 1) shDir = y > shPrevY ? 1 : -1; shPrevY = y; if (!shAnim && !shTouch) shSettleSoon(); }, { passive: true });
function shSettleSoon() { clearTimeout(shIdle); shIdle = setTimeout(() => shRelease(), 120); }
function shEffY() { const a = shAnim; if (!a || !a._d) return window.scrollY; const k = a.effect && a.effect.getComputedTiming().progress; return a._y0 + a._d * (k == null ? 1 : k); }
function shTarget() { const sh = $('#lksheet'); return sh ? Math.max(0, sh.getBoundingClientRect().top + window.scrollY - 70) : 0; }
/* where the sheet belongs now: the lake (0), the full screen (t), or, when the five are short, back down to t if pushed past it */
function shWhere() {
  if (S.tab !== 'lake' || S.detail || !$('#lksheet') || document.querySelector('#cflip.in, #cview.in, body > .gp-menu')) return null;
  const y = window.scrollY, t = shTarget(); if (!t) return null;
  if (y > 2 && y < t - 2) return shDir < 0 && y < t * 0.9 ? 0 : t;
  if (y > t + 2) {
    const v = $('#below .ver'), bar = $('#shbar .sh-rings'), room = innerHeight - (bar ? bar.offsetHeight + 22 : 110);
    if (v) { const over = v.getBoundingClientRect().bottom + (y - t) - room; if (over <= 0) return t; if (y > t + over + 2) return t + over; }
  }
  return null;
}
function shRelease() { if (shTouch || shAnim) return false; const to = shWhere(); if (to == null) return false; shGo(to); return true; }
function shGo(to) {
  const sh = $('#lksheet'), h = document.documentElement; if (!sh) return;
  if (shAnim) { shAnim.cancel(); shAnim = null; }
  h.style.overflow = 'hidden';   // stops the phone coasting on
  const y0 = window.scrollY, d = to - y0;
  if (Math.abs(d) < 2 || CALM() || !sh.animate) { window.scrollTo(0, to); h.style.overflow = ''; lakeSheet(); return; }
  const T = Math.round(Math.min(520, 320 + Math.abs(d) * 0.3));
  const an = sh.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${-d}px)` }], { duration: T, easing: 'cubic-bezier(.22,.9,.25,1)', fill: 'forwards' });
  shAnim = an; an._y0 = y0; an._d = d;
  const tick = () => { if (shAnim !== an) return; lakeSheetNow(); requestAnimationFrame(tick); };   // the lake dims and the bars move along with it
  requestAnimationFrame(tick);
  an.onfinish = () => { if (shAnim !== an) return; window.scrollTo(0, to); an.cancel(); shAnim = null; h.style.overflow = ''; shPrevY = window.scrollY; lakeSheetNow(); };
}
/* v1.130: once the top five are all the way up they become their own full screen: the header slides away, the tab bar gives way
   to a bar of the five circles (a tap swaps the circle), and a close button takes the sheet back down to the lake */
function shFull(on) {
  const h = document.documentElement; on = !!on && S.tab === 'lake' && !S.detail;
  if (h.classList.contains('sh-full') === on) return;
  h.classList.toggle('sh-full', on);
  let bar = document.getElementById('shbar');
  if (on) {
    if (!bar) { bar = document.createElement('div'); bar.id = 'shbar'; document.body.appendChild(bar); }
    bar.innerHTML = `<div class="sh-top"><button class="sh-x" type="button" data-act="sh-close" aria-label="Close, back to the lake"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
      <div class="sh-rings" role="group" aria-label="Your circles">${[1, 2, 3, 4, 5].map(p => `<button class="ring${S.circle === p ? ' sel' : ''}" type="button" data-act="circle" data-pos="${p}" style="--c:${COL[p]}" aria-pressed="${S.circle === p}" aria-label="Circle ${p}, ${esc(cname(p))}"><span class="o">${p}</span><b>${esc(cname(p))}</b></button>`).join('')}</div>`;
    requestAnimationFrame(() => bar.classList.add('in'));
  } else if (bar) { bar.classList.remove('in'); setTimeout(() => { if (!h.classList.contains('sh-full')) bar.remove(); }, 380); }
}
/* v1.93.6: the peek (“Your circles”) is a real button too: a tap brings the sheet up, and from up there takes it back down */
function sheetUp() {
  const sh = $('#lksheet'); if (!sh) return;
  const target = shTarget(), up = window.scrollY > target - 40;
  shGo(up ? 0 : target);
}
/* the tab bar’s real height, so the sheet’s peek sits exactly above it on every phone */
function navH() { const h = nav.offsetHeight; if (h && h !== navH.h) { navH.h = h; document.documentElement.style.setProperty('--nav-h', h + 'px'); } }
addEventListener('resize', () => navH());
/* v1.93.5: the painted rings always show below the card. The painting is drawn with “slice”, so where its rings land depends on
   the screen; when the card reaches them, the painting zooms in from its top edge (up to 1.45×) until they sit just below it.
   Long words: three lines, then a soft fade and “More” (marked here, so the fade only shows when something is hidden) */
function fitLake(hero) {
  if (!hero.isConnected) return;
  const cap = hero.querySelector('#lakecap'), svg = hero.querySelector(':scope > svg.scene'); if (!cap || !svg) return;
  /* v1.93.6: locked. The zoom is worked out from the room the card is given (.lk-ref, lake.css), never from the words in it, so the
     painting sits in exactly the same place for every circle and every state (Who I am, Who I was, empty, five lines) */
  const W = hero.offsetWidth, H = hero.offsetHeight, s = Math.max(W / 1152, H / 2064), oy = (H - 2064 * s) / 2, ring0 = oy + 930 * s;
  const ref = hero.querySelector(':scope > .lk-ref'), room = ref ? ref.offsetHeight : cap.offsetHeight;
  const want = cap.offsetTop + room + 6, k = Math.min(1.45, Math.max(1, want / Math.max(1, ring0)));
  if (Math.abs((svg._k || 1) - k) > 0.004) { svg._k = k; svg.style.transform = k > 1 ? `scale(${k.toFixed(3)})` : ''; }
  clearTimeout(fitLake.t); fitLake.t = setTimeout(() => cap.querySelectorAll('.lk-card .hl-t:not(.was5-lead), .lk-card .was5').forEach(t => {   // after the words have risen into place
    if (!t.classList.contains('full')) t.classList.toggle('clamped', t.scrollHeight > t.clientHeight + 2); }), 900);
}
/* long words on the lake’s card show three lines; the first tap on them opens the rest, the next does what it always did */
document.addEventListener('click', e => { const m = e.target.closest && e.target.closest('#lakecap .lk-more'); if (!m) return; const t = m.closest('.lk-card').querySelector('.clamped');
  if (t) { t.classList.add('full'); t.classList.remove('clamped'); } e.stopPropagation(); }, true);
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#lakecap .lk-card .hl-t');
  if (!t || t.classList.contains('full') || t.scrollHeight <= t.clientHeight + 2) return;
  e.preventDefault(); e.stopPropagation(); t.classList.add('full'); t.classList.remove('clamped'); }, true);

/* change a line of text without a jump: it fades out, changes, and fades back */
/* nothing on screen jumps: when something changes size, everything around it glides to its new place */
const CALM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function glide(scope, fn) {
  if (!scope || CALM()) return fn();
  const kids = [...scope.children].filter(k => k.getClientRects().length), y0 = kids.map(k => k.getBoundingClientRect().top);
  fn();
  kids.forEach((k, i) => { if (!k.getClientRects().length) return; const dy = y0[i] - k.getBoundingClientRect().top; if (Math.abs(dy) < 1) return;
    k.animate([{ translate: `0 ${dy}px` }, { translate: '0 0' }], { duration: 460, easing: 'cubic-bezier(.16,1,.3,1)' }); });
}
const glideScope = el => el && (el.closest('.slide, .sheet .card, .vg-body') || el.parentNode);
/* showing or hiding a part: it fades and settles, and its neighbours make room smoothly */
function softShow(el, on) {
  if (!el) return; if (on ? (!el.hidden && !el._hiding) : (el.hidden && !el._hiding)) return;
  clearTimeout(el._sh); if (el._fade) { el._fade.cancel(); el._fade = null; }
  if (on) { el._hiding = false; glide(glideScope(el), () => (el.hidden = false));
    if (!CALM()) el.animate([{ opacity: 0, transform: 'translateY(8px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.16,1,.3,1)' }); return; }
  el._hiding = true; if (CALM()) { el.hidden = true; el._hiding = false; return; }
  el._fade = el.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.98)' }], { duration: 200, fill: 'forwards' });
  el._sh = setTimeout(() => { glide(glideScope(el), () => (el.hidden = true)); if (el._fade) el._fade.cancel(); el._fade = null; el._hiding = false; }, 200);
}
/* new content in a list: what was already there stays, what’s new fades in, and the rest glides */
function setHtml(el, html) {
  if (!el || el.innerHTML === html) return;
  const was = new Set([...el.children].map(c => c.textContent)), seen = el.getClientRects().length && was.size;
  glide(glideScope(el), () => (el.innerHTML = html));
  if (seen && !CALM()) [...el.children].forEach((c, n) => { if (!was.has(c.textContent)) c.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 340, delay: Math.min(n, 8) * 25, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }); });
}
function softText(el, t) { if (!el || el.textContent === t) return; if (!el.textContent) { el.textContent = t; el.classList.remove('soft-in'); el.offsetWidth; el.classList.add('soft-in'); return; }
  el.classList.add('soft-out'); clearTimeout(el._st); el._st = setTimeout(() => { glide(glideScope(el), () => (el.textContent = t)); el.classList.remove('soft-out'); el.classList.remove('soft-in'); el.offsetWidth; el.classList.add('soft-in'); }, 160); }
function softHtml(el, h) { if (!el || el.innerHTML === h) return; if (CALM()) { el.innerHTML = h; return; }
  el.classList.add('soft-out'); clearTimeout(el._st); el._st = setTimeout(() => { glide(glideScope(el), () => (el.innerHTML = h)); el.classList.remove('soft-out', 'soft-in'); el.offsetWidth; el.classList.add('soft-in'); }, 160); }
/* the circles step: the line about each circle swaps word by word. The old words blur and drift away, the new ones
   rise out of a blur one after another, coming from the side the circle moved toward, and the bold phrase takes its
   circle’s colour with an underline that sweeps in */
function wordWrap(h) {
  const t = document.createElement('template'); t.innerHTML = h;
  const walk = n => [...n.childNodes].forEach(c => { if (c.nodeType === 3) { const f = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) f.appendChild(document.createTextNode(w)); else { const s = document.createElement('span'); s.className = 'w'; s.textContent = w; f.appendChild(s); } });
      c.replaceWith(f); } else walk(c); });
  walk(t.content); const d = document.createElement('div'); d.appendChild(t.content); return d.innerHTML;
}
function wordSwap(el, h, dir, col, onSwap) {
  if (!el) return; const html = wordWrap(h); el.style.setProperty('--cc', col);
  if (CALM()) { if (onSwap) onSwap(); el.innerHTML = html; return; }
  clearTimeout(el._ws); (el._wa || []).forEach(a => a.cancel());
  const old = [...el.querySelectorAll('.w')];
  el._wa = old.map((w, i) => w.animate([{ opacity: 1, filter: 'blur(0)', transform: 'none' }, { opacity: 0, filter: 'blur(6px)', transform: `translateY(${-dir * 12}px) scale(.96)` }],
    { duration: 220, delay: i * 14, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' }));
  el._ws = setTimeout(() => {
    el.classList.remove('sweep'); if (onSwap) onSwap(); glide(glideScope(el), () => (el.innerHTML = html)); el.offsetWidth; el.classList.add('sweep');
    el._wa = [...el.querySelectorAll('.w')].map((w, i) => w.animate([{ opacity: 0, filter: 'blur(8px)', transform: `translateY(${dir * 16}px) rotateX(${dir * 50}deg)` }, { opacity: 1, filter: 'blur(0)', transform: 'none' }],
      { duration: 560, delay: i * 38, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
  }, old.length ? 220 + old.length * 14 : 0);
}
/* v1.93.12: a toast stays long enough to read (6s at least, ~60ms a character, up to 10s), waits while it’s touched or hovered,
   and goes with a tap on it or its × */
function toast(msg, ms = 0) { const t = $('#toast'); clearTimeout(toast.t); clearTimeout(toast.h);
  t.innerHTML = `<span class="tt-m">${esc(msg)}</span><button class="tt-x" type="button" aria-label="Close">×</button>`; t.hidden = false;
  if (!t._wired) { t._wired = true;
    const hold = () => { clearTimeout(toast.t); }, go = () => { if (!t.hidden && t.classList.contains('in')) toast.t = setTimeout(toastOff, 2500); };
    t.addEventListener('pointerenter', hold); t.addEventListener('pointerdown', hold); t.addEventListener('pointerleave', go);
    t.addEventListener('click', () => toastOff()); }
  requestAnimationFrame(() => requestAnimationFrame(() => t.classList.add('in')));
  toast.t = setTimeout(toastOff, Math.max(ms, 6000, Math.min(10000, String(msg).length * 60))); }
function circToast(k) {
  $$('.ctoast').forEach(fadeToast);
  const t = document.createElement('div'); t.className = 'toast ctoast'; t.setAttribute('role', 'status'); t.style.setProperty('--c', COL[k]);
  t.textContent = `You’ll learn more about Circle ${k} later.`; document.body.appendChild(t);
  requestAnimationFrame(() => requestAnimationFrame(() => t.classList.add('in')));
  t._t = setTimeout(() => fadeToast(t), 1600);
}
function fadeToast(t) { clearTimeout(t._t); t.classList.remove('in'); setTimeout(() => t.parentNode && t.parentNode.removeChild(t), 450); }
function toastOff() { $$('.ctoast').forEach(fadeToast); const t = $('#toast'); clearTimeout(toast.t); clearTimeout(toast.h); if (t.hidden) return; t.classList.remove('in'); toast.h = setTimeout(() => (t.hidden = true), 420); }

/* ---------- welcome tour (new people) ---------- */
/* ---------- the Kumara story: one card, used anywhere; it opens the story full screen (the Meadow’s own player, so a change there shows everywhere) ---------- */
const storyCard = (ctx = 'welcome') => `<button type="button" class="kcard" data-story="${ctx}" aria-label="Play the story of Kumara">
  <span class="kc-pic"><img src="learn/img/story/lake.webp" alt=""><img class="kc-b" src="learn/img/story/onward.webp" alt=""></span>
  <span class="kc-play" aria-hidden="true"><i></i></span><span class="kc-t"><b>The story of Kumara</b><small>4 min · sound on</small></span></button>`;
let storyCtx = '';
function openStoryFull(ctx) {
  if ($('#meadowFrame')) return;
  storyCtx = ctx; stopMic && stopMic();
  /* sound on the first tap: phones only let sound start inside the tap itself, and the player is in a frame that never sees the tap.
     So the story’s track starts right here, in the tap, and the frame takes this same element over (learn.js storyEmbed) */
  try { const a = window.__mmStoryMusic = new Audio('/learn/audio/kumara-story-mix.mp3?v=4'); a.preload = 'auto';
    const pr = a.play(); if (pr && pr.then) pr.then(() => { if (!a._taken) { a.pause(); a.currentTime = 0; } }, () => {}); } catch (e) {}
  const shade = document.createElement('div'); shade.className = 'mf-shade story'; document.body.appendChild(shade);
  const fr = document.createElement('iframe'); fr.id = 'meadowFrame'; fr.className = 'mf story'; fr.title = 'The story of Kumara'; fr.allow = 'autoplay';
  fr.src = `stage/app/learn/?embed=story&end=${encodeURIComponent(ctx)}`; document.body.appendChild(fr);
  document.documentElement.classList.add('locked'); dimBars(true); requestAnimationFrame(() => shade.classList.add('in'));
}
/* where the story’s end button leads, by where it was opened */
function storyBegin(ctx) { /* back to the frame they were on: the story closes, nothing else moves */ }
document.addEventListener('click', e => { const k = e.target.closest('.kcard[data-story]'); if (k && tourSwiped) { e.stopPropagation(); e.preventDefault(); tourSwiped = false; return; } if (k) { e.stopPropagation(); openStoryFull(k.dataset.story); } }, true);
/* the welcome opens on a question, then walks them by the hand through one circle: who they’ve been, who they’re becoming */
const SELF_AREAS = [1, 2, 3];   // Me, My relationships, My work in the world (AREAS below); the other two circles are met inside
const SELF_SUG = {
  1: { old: ['Running on empty', 'Putting myself last', 'Waiting to feel ready', 'Hard on myself', 'Living in my head'],
       new: ['At home in my body', 'Trusting myself', 'Rested and clear', 'Kind to myself', 'Doing what lights me up'] },
  2: { old: ['Keeping the peace at my own cost', 'Saying yes when I mean no', 'Holding back what I feel', 'Shrinking around certain people', 'Trying to earn approval'],
       new: ['Honest and close', 'Valued for who I am', 'Saying what I mean', 'Respected and trusted', 'Surrounded by the right people'] },
  3: { old: ['Believing my impact is small', 'Playing small', 'Waiting for permission', 'Busy but not fulfilled', 'Hiding my real gifts'],
       new: ['Having a bigger impact than I imagined', 'Trusting that my work matters', 'Sharing my gifts boldly', 'Leading from who I am', 'Paid well for my gifts'] },
  4: { old: ['Never thinking about what I’d leave', 'Living for the next thing', 'Leaving love unsaid', 'Putting off what matters most', 'Worried I won’t matter'],
       new: ['Living what I want to be remembered for', 'Saying the love out loud', 'Building something that lasts', 'A light for the people after me', 'At peace with my story'] },
  5: { old: ['Unsure why I’m here', 'Living someone else’s plan', 'Ignoring the quiet calling', 'Drifting', 'Waiting for a sign'],
       new: ['Living my purpose', 'Following the calling', 'Doing what I was born to do', 'Guided from within', 'Knowing why I’m here'] } };
const SUG_SAY = {
  'Never thinking about what I’d leave': 'I used to never think about what I’d leave behind', 'Living for the next thing': 'I used to live for the next thing', 'Leaving love unsaid': 'I used to leave love unsaid', 'Putting off what matters most': 'I used to put off what matters most', 'Worried I won’t matter': 'I used to worry I wouldn’t matter',
  'Living what I want to be remembered for': 'I’m living what I want to be remembered for', 'Saying the love out loud': 'I say the love out loud', 'Building something that lasts': 'I’m building something that lasts', 'A light for the people after me': 'I’m a light for the people who come after me', 'At peace with my story': 'I’m at peace with my story',
  'Unsure why I’m here': 'I used to be unsure why I was here', 'Living someone else’s plan': 'I used to live someone else’s plan', 'Ignoring the quiet calling': 'I used to ignore the quiet calling', 'Drifting': 'I used to drift', 'Waiting for a sign': 'I used to wait for a sign',
  'Living my purpose': 'I’m living my purpose', 'Following the calling': 'I follow the calling', 'Doing what I was born to do': 'I’m doing what I was born to do', 'Guided from within': 'I’m guided from within', 'Knowing why I’m here': 'I know why I’m here',
  'Running on empty': 'I used to run on empty', 'Putting myself last': 'I used to put myself last', 'Waiting to feel ready': 'I used to wait to feel ready', 'Hard on myself': 'I used to be hard on myself', 'Living in my head': 'I used to live in my head',
  'Keeping the peace at my own cost': 'I used to keep the peace at my own cost', 'Saying yes when I mean no': 'I used to say yes when I meant no', 'Holding back what I feel': 'I used to hold back what I felt', 'Shrinking around certain people': 'I used to shrink around certain people', 'Trying to earn approval': 'I used to try to earn approval',
  'Believing my impact is small': 'I used to believe my impact was small', 'Playing small': 'I used to play small', 'Waiting for permission': 'I used to wait for permission', 'Busy but not fulfilled': 'I used to be busy but not fulfilled', 'Hiding my real gifts': 'I used to hide my real gifts',
  'At home in my body': 'I’m at home in my body', 'Trusting myself': 'I trust myself', 'Rested and clear': 'I’m rested and clear', 'Kind to myself': 'I’m kind to myself', 'Doing what lights me up': 'I’m doing what lights me up',
  'Honest and close': 'I’m honest and close', 'Valued for who I am': 'I’m valued for who I am', 'Saying what I mean': 'I say what I mean', 'Respected and trusted': 'I’m respected and trusted', 'Surrounded by the right people': 'I’m surrounded by the right people',
  'Having a bigger impact than I imagined': 'I’m having a bigger impact than I imagined', 'Trusting that my work matters': 'I trust that my work matters', 'Sharing my gifts boldly': 'I share my gifts boldly', 'Leading from who I am': 'I lead from who I am', 'Paid well for my gifts': 'I’m paid well for my gifts' };
const sugChips = (k, pos) => (SELF_SUG[pos] || SELF_SUG[1])[k].map(t => `<button type="button" class="qchip sug" data-tour="sug" data-f="${k}" data-s="${esc(t)}"><i class="ck" aria-hidden="true"><svg viewBox="0 0 16 16" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5l3 3 6-7"/></svg></i>${esc(t)}</button>`).join('');
/* the voice guide, coming January 2027: a button beside the words, and a page that tells them about it */
const MYSTICA = (() => { const q = new URLSearchParams(location.search).get('mystica'); if (q != null) { try { localStorage.setItem('mm-mystica', q || '1'); } catch (e) {} } try { return localStorage.getItem('mm-mystica'); } catch (e) { return q; } })();
const VG_BUY = 'https://buy.stripe.com/9B67sL5GVaLSaK7djb7ok0c';
/* v1.93.4: talk it through, once per screen. On a step with a field it’s attached to the field, with her face at its start
   (the mic inside the field stays for speaking into it); the paper foot then shows Next alone (footFor) */
const vgBtn = () => `<button type="button" class="vg-btn tk-row" data-tour="vguide" aria-label="Talk it through with Mystica"><img class="tk-ico" src="stage/app/img/mystica-icon-88.webp" alt="" width="28" height="28"><span>Or talk it through</span></button>`;
const OFFER_END = new Date(2026, 11, 28);   // the founding price ends Sunday, December 27 (local time)
function offerHtml() { const open = Date.now() < OFFER_END; return `<div class="qposter vgp offer" aria-hidden="true"><div class="qp-in"><button class="qp-x" type="button" data-tour="of-close" aria-label="Close">×</button><div class="vg-body">
  <small class="vg-k">${open ? 'Founding offer · ends December 27' : 'Founding offer'}</small><h2>Everyone needs someone <em>in their corner.</em></h2>
  <p class="vg-lead">We all go further with someone cheering us on: someone who believes in our biggest vision, and helps us build it. Most of us don’t have that person. That’s why we made Mystica.</p>
  <div class="mys-row"><div class="mys" aria-hidden="true"><i class="mys-orb"></i><i class="mys-s s1">✦</i><i class="mys-s s2">✧</i><i class="mys-s s3">✦</i><i class="mys-s s4">✧</i></div>
  <p><b>Mystica</b> is your biggest cheerleader and guide. Bring her your boldest ideas, and she’ll help you make them bigger, then make them real.</p></div>
  <div class="stack"><div><span>The Mystic Method course</span><s>$500</s></div><div><span>A full year with Mystica, from January 2027</span><s>$600</s></div><div class="tot"><span>Founding price${open ? ', this week only' : ''}</span><b>$50</b></div></div>
  <a class="btn primary" href="${VG_BUY}" target="_blank" rel="noopener" data-tour="of-buy">Claim it for $50</a>
  <button class="btn ghost of-later" type="button" data-tour="of-close">Maybe later</button>
</div></div></div>`; }
function reditHtml() { return `<div class="qposter vgp redit" aria-hidden="true"><div class="qp-in"><button class="qp-x" type="button" data-tour="re-close" aria-label="Close">×</button><div class="vg-body">
  <small class="vg-k re-k">Who I’m becoming</small><h2 class="re-h">Say <em>more.</em></h2>
  <p class="re-p">Change it, or keep going. The more clearly you see it, the more real it becomes.</p>
  <div class="askbox">${field({ name: 're', ph: '', tone: 'lk', tall: true })}<button type="button" class="vg-btn" data-tour="vguide"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 3l2.4 5.6L20 11l-5.6 2.4L12 19l-2.4-5.6L4 11l5.6-2.4z"/></svg><span>Make it even bigger with Mystica</span><em>Soon</em></button></div>
  <div class="btns"><button class="btn" type="button" data-tour="re-close">Back</button><button class="btn primary" type="button" data-tour="re-save">Save</button></div>
</div></div></div>`; }
/* “Or talk it through”: they’re mid-sentence about themselves and short of words. Meet them right there:
   a little scene plays on its own (someone just as stuck, Mystica asking the one question that opens it up),
   then the invitation. Few words, big orb, one pink button, and an easy way back to writing. */
function vgHtml() { return `<div class="qposter vgp" data-ctx="old" aria-hidden="true"><div class="qp-in"><button class="qp-x" type="button" data-tour="vg-close" aria-label="Close">×</button><div class="vg-body">
  <div class="mys-row solo"><div class="mys" aria-hidden="true"><i class="mys-orb"></i><i class="mys-s s1">✦</i><i class="mys-s s2">✧</i><i class="mys-s s3">✦</i><i class="mys-s s4">✧</i></div></div>
  <h2>Lost for words? <em>Talk it through.</em></h2>
  <div class="vg-scene">
    <div class="chat c-old"><p class="u">I don’t know… I’ve just been busy.</p><p class="m">Busy doing what, and mostly for who?</p><p class="u">Honestly? Taking care of everyone but me.</p></div>
    <div class="chat c-new"><p class="u">I just want to feel more alive.</p><p class="m">Picture a day you feel that way. What are you doing?</p><p class="u">Making things. Out loud, with people.</p></div>
  </div>
  <p class="vg-lead"><b>Mystica</b> listens, asks the right question, and helps you find your words. Then she cheers you on as you live them.</p>
  <div class="vg-offer"><small class="vg-k">Arriving January · Founding offer</small><p>Your first year for $50, with the Mystic Method course included.</p>
  <a class="btn primary" href="${VG_BUY}" target="_blank" rel="noopener" data-tour="vg-buy">Pre-order for $50</a></div>
  <form class="vg-form" novalidate><p>Or get a note when she arrives.</p><div class="vg-row"><div class="fbox"><input name="email" type="email" inputmode="email" autocomplete="email" placeholder="Your email"></div><button class="btn" type="submit">Notify me</button></div><p class="micnote"></p></form>
  <button class="vg-keep" type="button" data-tour="vg-close">Keep writing</button>
</div></div></div>`; }
/* tapping a chip: a check slips in, the chip swells and settles, and its neighbours spring over to make room */
function chipFlip(b, on) {
  const w = b.parentNode, kids = [...w.children], r0 = kids.map(k => k.getBoundingClientRect());
  b.classList.toggle('on', on);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !b.animate) return;
  /* like jelly beans on a shelf: neighbours on the same row nudge along; one pushed off the end
     doesn't fly across the screen, it simply tips onto the start of the next row */
  const r1 = kids.map(k => k.getBoundingClientRect()), ease = 'cubic-bezier(.2,.7,.3,1)';
  kids.forEach((k, i) => { const dx = r0[i].left - r1[i].left, dy = r0[i].top - r1[i].top;
    if (k === b) k.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'scale(1.04)', offset: .5 }, { transform: 'none' }], { duration: 300, easing: ease });
    else if (Math.abs(dy) > 4) k.animate([{ transform: `translate(-14px,${dy > 0 ? -6 : 6}px)`, opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 280, easing: ease });
    else if (dx) k.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], { duration: 260, easing: ease }); });
}
const gBtns = (next, need) => `<div class="btns"><button class="btn" type="button" data-tour="g-back">Back</button><button class="btn primary" type="button" data-tour="g-next"${need ? ` data-need="${need}"` : ''}>${next}</button></div>`;
const FEELS_UP = ['Excited', 'Hopeful', 'Calm', 'Grateful', 'Inspired'], FEELS_DOWN = ['Nervous', 'Tired', 'Stuck', 'Overwhelmed', 'Sad'];
/* one for each circle, in plain words (the circles aren’t named yet): me, my relationships, my work in the world, what I leave behind, why I’m here */
const OKAY = ['Growing into who I’m becoming', 'The people I love', 'Something I’m creating', 'Making a difference', 'Living my purpose', 'Not sure'];
let tourFeel = [];
/* each hope points at an area they can begin in: making a difference grows through their work, living their purpose through who they are */
const HOPE_AREA = [1, 2, 3, 3, 1];
/* how the Mystic Method helps with each hope, said simply */
const HOPE_HELP = ['See who you’ve been and who you’re becoming, then take one small step a day toward them.',
  'Picture the relationships you long for, and grow toward them one loving step at a time.',
  'Give what you’re creating a clear vision, and a next step you can take today.',
  'Get clear on the difference you want to make, and the small steps that get you there.',
  'Get clear on what you’re here for, and start living it in small ways every day.'];
const HOPE_SAY = ['growing into who you’re becoming', 'the people you love', 'something you’re creating', 'making a difference', 'living your purpose'];
const GOAL_PH = ['e.g. Feel strong in my body again', 'e.g. A weekly date night', 'e.g. Finish what I’m making', 'e.g. Mentor someone starting out', 'e.g. Share my story'];
/* the page after ‘hopeful’ answers it: their life in 5 circles, the ones they’re hopeful about open, each with how the app helps and room for a goal */
function paintArea() { const w = $('.wants:not(.hopes)', tour), hw = $('.hopes', tour); if (!w || !hw) return;
  const idx = $$('[data-tour="okay"].on', tour).map(x => OKAY.indexOf(x.dataset.v)).filter(i => i >= 0 && i < 5), hit = idx.map(i => i + 1);
  const h = $('.area-h', tour), q = $('.area-p', tour), k = $('.area-k', tour), btns = $('.btns', w.closest('.slide'));
  w.hidden = !!idx.length; hw.hidden = !idx.length;
  const nx = $('[data-tour="hope-next"]', btns);
  if (!idx.length) { if (nx) nx.remove(); k.textContent = 'Where to begin'; h.innerHTML = 'Where are you most drawn <em>to grow right now?</em>'; q.textContent = 'Choose the one that calls to you most.'; return; }
  if (!nx) btns.insertAdjacentHTML('beforeend', '<button class="btn primary" type="button" data-tour="hope-next">Next</button>');
  const say = idx.map(i => HOPE_SAY[i]);
  k.textContent = 'What’s working';
  h.innerHTML = 'Follow what’s <em>working.</em>';
  q.textContent = `What’s working is your compass, even when the rest isn’t. Your life has 5 circles: ${idx.length === 1 ? 'the one that’s working is' : 'the ones that are working are'} open. Add a goal if one comes to mind.`;
  const kept = {}; $$('[name^="goal"]', hw).forEach(x => { kept[x.name] = x.value; });   // their goals stay if they come back
  hw.innerHTML = [1, 2, 3, 4, 5].map(c => { const open = hit.includes(c), g = kept['goal' + c] || '';
    return `<div class="cbox${open ? ' open hoped' : ''}" style="--c:${COL[c]}"><button type="button" class="cb-h" data-tour="cbox" aria-expanded="${open}"><span class="o">${c}</span><span class="cb-n"><small>Circle ${c}</small><b>${CIRC_SHORT[c - 1]}</b></span></button>
      <div class="cb-b"><em class="hope-t">${OKAY[c - 1]}</em><p>${HOPE_HELP[c - 1]}</p><button type="button" class="cb-add" data-tour="cb-add"${g ? ' hidden' : ''}>+ Add a goal</button><div class="cb-f"${g ? '' : ' hidden'}>${field({ name: 'goal' + c, ph: GOAL_PH[c - 1], value: g, input: true, mic: false })}</div></div></div>`; }).join(''); }
const F_AREA = 2, F_CIRC = 3, F_REVEAL = 6;
const AREA_IN = ['In my own life', 'In my relationships', 'In my work in the world'];
const CIRC_LIVES = ['<b>Your personal goals</b> live', '<b>Your relationships</b> live', '<b>The impact you want to have on the world</b> lives'];
const CIRC_SHORT = ['Me', 'My relationships', 'My work in the world', 'What I leave behind', 'Why I’m here'];
/* the lake painting behind is the diagram, as on the app’s home screen: its rings light with the chosen circle */
const circDia = () => `<div class="cdia"><span class="cbadge">Circle 1 · Self</span><div class="crow">${[1, 2, 3, 4, 5].map(k => `<button type="button" class="ring cpick" data-tour="circ" data-pos="${k}" style="--c:${COL[k]}" aria-label="Circle ${k}, ${esc(NAMES[k - 1])}"><span class="o">${k}</span></button>`).join('')}</div>
  <p class="cnote" hidden></p></div>`;
function paintCirc(peek) { const k = peek || tourCirc || 1; softText($('.cbadge', tour), `Circle ${k} · ${NAMES[k - 1]}`); $('.cbadge', tour) && $('.cbadge', tour).style.setProperty('--c', COL[k]); $$('.cpick', tour).forEach(c => c.classList.toggle('sel', +c.dataset.pos === (peek || tourCirc)));
  $$('#tourLake .ring-hl').forEach(g => { g.classList.toggle('on', +g.dataset.ring === (peek || tourCirc)); g.classList.toggle('under', +g.dataset.ring < (peek || tourCirc)); }); }
const SLIDES = [
  () => `<div class="bg"><div class="pic-bg" style="background-image:url(img/w-ease.webp);--y:-40px"></div></div><small>Welcome</small><h1>How do you feel<br><em>right now?</em></h1>
    <div class="msay"><img class="msay-face" src="stage/app/img/mystica-icon-132.webp" alt="" width="44" height="44"><p>Before anything else, I’d love to know how you are. Tap any that fit. There’s no wrong&nbsp;answer.</p></div>
    <div class="sugs feels">${[...FEELS_UP, ...FEELS_DOWN, 'Not sure'].map(f => `<button type="button" class="qchip" data-tour="feel" data-v="${f}"><i class="ck" aria-hidden="true"><svg viewBox="0 0 16 16" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5l3 3 6-7"/></svg></i>${f}</button>`).join('')}</div>
    <div class="btns"><button class="btn" type="button" data-tour="g-back">Back</button></div>`,
  () => `<div class="bg"><div class="river-bg"></div></div><small class="ok-k">Thank you</small><h1 class="ok-h">That’s worth <em>noticing.</em></h1>
    <div class="msay"><img class="msay-face" src="stage/app/img/mystica-icon-132.webp" alt="" width="44" height="44"><p class="ok-p">Alongside it, what’s working for you right now, even a little?</p></div>
    <div class="sugs okays">${OKAY.map(f => `<button type="button" class="qchip" data-tour="okay" data-v="${f}"><i class="ck" aria-hidden="true"><svg viewBox="0 0 16 16" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5l3 3 6-7"/></svg></i>${f}</button>`).join('')}</div>${gBtns('Next')}`,
  () => `<div class="bg"><div class="pic-bg" style="background-image:url(img/w-ease.webp);--y:-40px"></div></div><small class="area-k">Where to begin</small><h1 class="area-h">Where are you most drawn <em>to grow right now?</em></h1>
    <div class="msay"><img class="msay-face" src="stage/app/img/mystica-icon-132.webp" alt="" width="44" height="44"><p class="area-p">Choose the one that calls to you most.</p></div>
    <div class="wants">${SELF_AREAS.map(k => { const [n, d, ic] = AREAS[k - 1]; return `<button type="button" class="want clar area" data-tour="area" data-pos="${k}" style="--c:${COL[k]}"><i><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ic}</svg></i><span><b>${n}</b><small>${d}</small></span><b class="go" aria-hidden="true">›</b></button>`; }).join('')}</div><div class="wants hopes" hidden></div>
    <div class="btns"><button class="btn" type="button" data-tour="g-back">Back</button></div>`,
  () => `<div class="bg" id="tourLake">${lakeSvg(1, { view: TOUR_VIEW2 })}</div>${circDia()}<small>The 5 circles</small><h1>Grow your whole life, <em>not just one part.</em></h1>
    <div class="msay"><img class="msay-face" src="stage/app/img/mystica-icon-132.webp" alt="" width="44" height="44"><p><span class="t-circ" style="--cc:${COL[1]}">${wordWrap(CIRC_LIVES[0])}</span> inside one of 5 circles. I’ll help you grow a vision for all 5, so your whole life moves forward&nbsp;together.</p></div>${gBtns('Next')}`,
  pos => `<div class="bg"><div class="pic-bg" style="background-image:url(img/w-today.webp);--y:-70px"></div></div><small>Your old self</small><h1>Who have you <em>been?</em></h1>
    <div class="msay"><img class="msay-face" src="stage/app/img/mystica-icon-132.webp" alt="" width="44" height="44"><p>One of the hardest parts of growth can be letting go of who we used to be. How did the old you show&nbsp;up?</p></div>
    <div class="sugs" data-f="old"></div><div class="askbox">${field({ name: 'old', ph: 'I used to…', tone: 'a' })}${vgBtn()}</div>${gBtns('Next', 'old')}`,
  pos => `<div class="bg"><div class="pic-bg" style="background-image:url(img/w-trees.webp);--y:-150px"></div></div><small>Your new self</small><h1>Who are you <em>becoming?</em></h1>
    <div class="msay"><img class="msay-face" src="stage/app/img/mystica-icon-132.webp" alt="" width="44" height="44"><p>Say it as if it’s already true. That’s how we do it back&nbsp;home.</p></div>
    <div class="sugs" data-f="new"></div><div class="askbox">${field({ name: 'new', ph: 'I’m becoming someone who…', tone: 'lk' })}${vgBtn()}</div>${gBtns('Next', 'new')}`,
  () => `<div class="bg">${lakeSvg(null, { view: TOUR_VIEW, all: true })}</div><small>Where you’re growing</small><h1>This is who <em>you’re becoming.</em></h1>
    <div class="msay"><img class="msay-face" src="stage/app/img/mystica-icon-132.webp" alt="" width="44" height="44"><p>I can see it already. This is who you came here to&nbsp;be.</p></div>
    <div class="glass pcard first selfcard"><h3 class="t-area">In my own life</h3><button type="button" class="self-old" data-tour="r-edit" data-f="old"><i>Who I’ve been</i><span class="r-old"></span></button><button type="button" class="self-new" data-tour="r-edit" data-f="new"><i>Who I’m becoming</i><span class="r-new"></span></button><p class="r-hint">Tap either one to change it or say more.</p></div>
    <div class="btns"><button class="btn" type="button" data-tour="g-back">Back</button><button class="btn primary" type="button" data-tour="g-save">I’m ready</button></div>`,
];
const ADS = SLIDES.length;   // the frames people swipe through; after these comes their first current

/* ---------- people to look up to (portraits are public domain or Creative Commons, from Wikimedia Commons) ---------- */
const HEROES = [
  ['mandela', 'Nelson Mandela', 'Walked out of prison to lead a nation', ['Forgiveness', 'Patience', 'Courage', 'Leadership', 'Dignity'], [['justice', 'Mandela gave his life to justice and freedom.'], ['learning', 'Mandela studied for his law degree from prison.'], ['sport', 'Mandela trained as a boxer when he was young.']]],
  ['gandhi', 'Mahatma Gandhi', 'Led India to freedom without violence', ['Peace', 'Simplicity', 'Conviction', 'Self-discipline', 'Humility'], [['adventure', 'Gandhi walked 240 miles to the sea in the Salt March.'], ['spirit', 'Gandhi held prayer meetings almost every day.'], ['justice', 'Gandhi stood up to an empire without raising a hand.']]],
  ['mlk', 'Martin Luther King Jr.', 'Dreamed out loud, and moved a nation', ['Vision', 'Eloquence', 'Courage', 'Faith', 'Hope'], [['writing', 'King’s words still move millions of people.'], ['spirit', 'King was a minister before he was a leader.'], ['justice', 'King marched for civil rights, and won them.']]],
  ['tubman', 'Harriet Tubman', 'Led dozens of people to freedom', ['Bravery', 'Determination', 'Faith', 'Selflessness', 'Resourcefulness'], [['nature', 'Tubman found her way through forests by the stars.'], ['helping', 'Tubman nursed wounded soldiers in the Civil War.'], ['justice', 'Tubman risked her life again and again for others’ freedom.']]],
  ['kahlo', 'Frida Kahlo', 'Painted her own life, boldly', ['Authenticity', 'Passion', 'Resilience', 'Boldness', 'Creativity'], [['art', 'Kahlo painted herself again and again, in bold colour.'], ['design', 'Kahlo’s clothes and colours were part of her art.'], ['history', 'Kahlo filled her home with the ancient art of Mexico.']]],
  ['picasso', 'Pablo Picasso', 'Kept reinventing what art could be', ['Creativity', 'Fearlessness', 'Playfulness', 'Productivity', 'Originality'], [['art', 'Picasso made art every day of his long life.'], ['design', 'Picasso also made thousands of ceramics.']]],
  ['vangogh', 'Vincent van Gogh', 'Painted the world as he felt it', ['Devotion', 'Sensitivity', 'Persistence', 'Wonder', 'Honesty'], [['art', 'Van Gogh painted around 900 paintings in ten years.'], ['nature', 'Van Gogh painted wheat fields, sunflowers and starry skies.'], ['writing', 'Van Gogh wrote hundreds of letters to his brother.']]],
  ['curie', 'Marie Curie', 'The first person to win two Nobel Prizes', ['Curiosity', 'Perseverance', 'Brilliance', 'Focus', 'Courage'], [['science', 'Curie discovered two new elements.'], ['helping', 'Curie drove X-ray vans to the front lines in WWI.'], ['learning', 'Curie moved to Paris to study when women rarely could.']]],
  ['einstein', 'Albert Einstein', 'Imagined new laws of nature', ['Imagination', 'Curiosity', 'Playfulness', 'Independence', 'Wonder'], [['science', 'Einstein changed how we understand time and space.'], ['music', 'Einstein played the violin his whole life.'], ['adventure', 'Einstein loved sailing his little boat.']]],
  ['tesla', 'Nikola Tesla', 'Invented the future in his mind', ['Vision', 'Ingenuity', 'Focus', 'Ambition', 'Imagination'], [['science', 'Tesla’s ideas still power the world.'], ['design', 'Tesla pictured his inventions in his mind before building them.']]],
  ['earhart', 'Amelia Earhart', 'First woman to fly solo across the Atlantic', ['Adventure', 'Courage', 'Independence', 'Ambition', 'Freedom'], [['adventure', 'Earhart flew where no woman had flown before.'], ['travel', 'Earhart set out to fly around the whole world.']]],
  ['keller', 'Helen Keller', 'Couldn’t see or hear, and inspired the world', ['Resilience', 'Optimism', 'Determination', 'Curiosity', 'Compassion'], [['learning', 'Keller was the first deafblind person to earn a degree.'], ['writing', 'Keller wrote books that are still read today.'], ['helping', 'Keller spent her life helping others who were blind.']]],
  ['angelou', 'Maya Angelou', 'Turned her life into poetry', ['Wisdom', 'Grace', 'Strength', 'Honesty', 'Joy'], [['writing', 'Angelou wrote poems and stories that changed lives.'], ['film', 'Angelou was also a dancer, singer and actor.'], ['travel', 'Angelou lived in Egypt and Ghana.']]],
  ['oprah', 'Oprah Winfrey', 'Built an empire on listening', ['Empathy', 'Generosity', 'Confidence', 'Authenticity', 'Ambition'], [['learning', 'Oprah’s book club got millions of people reading.'], ['business', 'Oprah built her own media company.'], ['helping', 'Oprah opened a school for girls in South Africa.']]],
  ['jobs', 'Steve Jobs', 'Made technology beautiful', ['Vision', 'Taste', 'Boldness', 'Focus', 'Simplicity'], [['design', 'Jobs cared about how every detail looked and felt.'], ['business', 'Jobs started Apple in a garage.'], ['spirit', 'Jobs travelled to India and practised Zen meditation.']]],
  ['ali', 'Muhammad Ali', 'The Greatest, in and out of the ring', ['Confidence', 'Conviction', 'Charisma', 'Courage', 'Heart'], [['sport', 'Ali was heavyweight champion of the world three times.'], ['writing', 'Ali made up rhymes to predict his fights.'], ['justice', 'Ali stood by his beliefs, whatever it cost him.']]],
  ['serena', 'Serena Williams', 'Won 23 Grand Slam singles titles', ['Power', 'Discipline', 'Confidence', 'Resilience', 'Excellence'], [['sport', 'Serena is one of the greatest athletes of all time.'], ['design', 'Serena designs her own fashion line.'], ['business', 'Serena started a fund that invests in new companies.']]],
  ['goodall', 'Jane Goodall', 'Lived among chimpanzees and changed science', ['Patience', 'Compassion', 'Curiosity', 'Courage', 'Hope'], [['nature', 'Goodall spent years in the forests of Tanzania.'], ['science', 'Goodall discovered that chimpanzees make tools.'], ['travel', 'Goodall left England for Africa at 26.']]],
  ['dalai', 'The Dalai Lama', 'Teaches compassion with a laugh', ['Compassion', 'Joy', 'Peace', 'Humility', 'Wisdom'], [['spirit', 'The Dalai Lama meditates for hours every morning.'], ['science', 'The Dalai Lama loves talking with scientists about the mind.'], ['learning', 'The Dalai Lama has studied all his life.']]],
  ['marley', 'Bob Marley', 'Sang the world toward love', ['Love', 'Freedom', 'Soul', 'Unity', 'Faith'], [['music', 'Marley’s songs still bring people together.'], ['sport', 'Marley loved playing football.'], ['spirit', 'Marley’s faith ran through everything he sang.']]],
  ['davinci', 'Leonardo da Vinci', 'Painter, inventor, endlessly curious', ['Curiosity', 'Mastery', 'Imagination', 'Observation', 'Range'], [['art', 'Da Vinci painted the Mona Lisa.'], ['science', 'Da Vinci filled notebooks with machines and anatomy.'], ['nature', 'Da Vinci studied birds to dream up flying machines.']]],
  ['hepburn', 'Audrey Hepburn', 'A film star who gave her later life to children', ['Grace', 'Kindness', 'Elegance', 'Generosity', 'Humility'], [['film', 'Hepburn won an Oscar for her first starring role.'], ['helping', 'Hepburn travelled the world for UNICEF.'], ['design', 'Hepburn’s style still inspires designers.']]],
  ['armstrong', 'Neil Armstrong', 'First person to walk on the Moon', ['Calm', 'Courage', 'Humility', 'Precision', 'Adventure'], [['space', 'Armstrong was the first to step onto the Moon.'], ['adventure', 'Armstrong was a test pilot before he was an astronaut.'], ['science', 'Armstrong was an engineer at heart.']]],
  ['malala', 'Malala Yousafzai', 'Spoke up for girls’ education, and won the Nobel at 17', ['Courage', 'Hope', 'Conviction', 'Voice', 'Resilience'], [['learning', 'Malala fought for every girl’s right to go to school.'], ['writing', 'Malala told her story in her book, I Am Malala.'], ['justice', 'Malala became the youngest Nobel Peace Prize winner.']]],
  ['thoreau', 'Henry David Thoreau', 'Lived simply in the woods, and wrote about it', ['Simplicity', 'Independence', 'Presence', 'Conviction', 'Wonder'], [['nature', 'Thoreau lived for two years in a cabin by Walden Pond.'], ['writing', 'Thoreau wrote Walden about what he learned there.'], ['spirit', 'Thoreau went to the woods to live deliberately.']]],
];
const HERO_CRED = {"mandela": "South Africa The Good News, CC BY 2.0", "gandhi": "Elliott & Fry, Public domain", "mlk": "Dick DeMarsico, Public domain", "tubman": "Horatio Seymour Squyer, Public domain", "kahlo": "Guillermo Kahlo, Public domain", "picasso": "Unknown, Public domain", "vangogh": "Vincent van Gogh, Public domain", "curie": "Henri Manuel, Public domain", "einstein": "Orren Jack Turner, Princeton, N.J, Public domain", "tesla": "Napoleon Sarony, Public domain", "earhart": "Underwood & Underwood, Public domain", "keller": "Unknown, Public domain", "angelou": "Clinton Library, Public domain", "oprah": "aphrodite-in-nyc (Flickr), CC BY 2.0", "jobs": "Matthew Yohe, CC BY-SA 3.0", "ali": "Ira Rosenberg, Public domain", "serena": "Edwin Martinez, CC BY 2.0", "goodall": "U.S. Department of State from United States, Public domain", "dalai": "Luca Galuzzi (Lucag), CC BY-SA 2.5", "marley": "Eddie Mallin, CC BY 2.0", "davinci": "Leonardo da Vinci, Public domain", "hepburn": "Paramount-photo by Bud Fraker, Public domain", "armstrong": "Unknown, Public domain", "malala": "Russell Watkins/Department for International Development, CC BY 2.0", "thoreau": "Benjamin D. Maxham, Public domain"};
/* what each interest can become: something to go and see, to learn, to make, to read. The circle it lives in comes along. */
const INTERESTS = {
  art: ['Art', 1, [['Make', 'Paint or draw something you’re proud to hang'], ['Be', 'Show your work in a gallery'], ['Learn', 'Take a class in the medium you love'], ['Make', 'Fill a sketchbook from cover to cover'], ['Go', 'See the Louvre and the Musée d’Orsay in Paris']]],
  love: ['Love', 2, [['Be', 'Share my life with someone who truly sees me'], ['Be', 'Fall in love again with the person I’m with'], ['Make', 'Build a marriage that feels like home'], ['Be', 'Love without holding back'], ['Read', 'Read All About Love by bell hooks']]],
  family: ['Family', 2, [['Make', 'Raise a family full of laughter'], ['Be', 'Be the parent I always wanted'], ['Make', 'Bring the family together every year'], ['Be', 'Heal things with someone I love'], ['Go', 'Take the whole family somewhere unforgettable']]],
  home: ['Home', 1, [['Make', 'Live in a home that feels like me'], ['Go', 'Live by the ocean'], ['Make', 'Build a house with my own hands'], ['Be', 'Put down roots in a place I love'], ['Make', 'Turn my home into a place people gather']]],
  health: ['Health', 1, [['Be', 'Feel strong and alive in my body'], ['Be', 'Wake up rested and full of energy'], ['Be', 'Move every day in a way I enjoy'], ['Make', 'Cook food that makes me feel good'], ['Be', 'Feel at peace in my own skin']]],
  art: ['Art', 1, [['Go', 'Spend a week painting in Provence, where Van Gogh painted'], ['Learn', 'Take a painting class and finish your first canvas'], ['Go', 'Wander the Louvre and the Musée d’Orsay in Paris'], ['Make', 'Create a piece of art that hangs in your home'], ['Read', 'Read Big Magic by Elizabeth Gilbert']]],
  music: ['Music', 1, [['Learn', 'Learn to play the instrument you’ve always loved'], ['Go', 'Go to Vienna, the city of Mozart and Beethoven'], ['Make', 'Write and record a song of your own'], ['Be', 'Sing or play in front of people'], ['Read', 'Read This Is Your Brain on Music by Daniel Levitin']]],
  science: ['Science', 1, [['Go', 'Visit CERN in Geneva, where scientists study the tiniest things in the universe'], ['Learn', 'Take a course in the science that fascinates you'], ['Go', 'Travel to see a total solar eclipse'], ['Make', 'Build or invent something that solves a real problem'], ['Read', 'Read A Short History of Nearly Everything by Bill Bryson']]],
  nature: ['Nature', 1, [['Go', 'Walk among the giant redwoods of California'], ['Go', 'See the Northern Lights in Norway or Iceland'], ['Make', 'Grow a garden that feeds you'], ['Be', 'Help protect a wild place you love'], ['Read', 'Read Braiding Sweetgrass by Robin Wall Kimmerer']]],
  adventure: ['Adventure', 1, [['Go', 'Hike to Machu Picchu in Peru'], ['Learn', 'Learn to sail, or to fly a plane'], ['Go', 'Trek to Everest Base Camp in Nepal'], ['Be', 'Take a long road trip with no fixed plan'], ['Read', 'Read Into Thin Air by Jon Krakauer']]],
  travel: ['Travel', 1, [['Be', 'Spend a month living in another country'], ['Go', 'Explore the temples and gardens of Kyoto, Japan'], ['Learn', 'Learn a language well enough to make friends in it'], ['Go', 'Set foot on every continent'], ['Read', 'Read The Art of Travel by Alain de Botton']]],
  writing: ['Writing', 1, [['Make', 'Write a book'], ['Be', 'Keep a journal every day for a year'], ['Be', 'Share your story with an audience'], ['Go', 'Spend a week at a writing retreat'], ['Read', 'Read Bird by Bird by Anne Lamott']]],
  spirit: ['Spirit', 5, [['Go', 'Spend a week at a silent meditation retreat'], ['Go', 'Visit Bodh Gaya in India, where the Buddha is said to have awakened'], ['Be', 'Build a daily practice that grounds you'], ['Go', 'Walk the Camino de Santiago in Spain'], ['Read', 'Read The Untethered Soul by Michael Singer']]],
  justice: ['Justice', 3, [['Be', 'Start or join a cause you believe in'], ['Go', 'Visit the National Museum of African American History and Culture in Washington, D.C.'], ['Be', 'Mentor someone who needs a champion'], ['Be', 'Speak up, in public, for something that matters to you'], ['Read', 'Read Long Walk to Freedom by Nelson Mandela']]],
  sport: ['Sport', 1, [['Be', 'Train for and run a marathon'], ['Learn', 'Learn a martial art'], ['Be', 'Get into the best shape of your life'], ['Go', 'Watch the Olympics or a World Cup in person'], ['Read', 'Read Open by Andre Agassi']]],
  business: ['Business', 3, [['Make', 'Start a business doing something you love'], ['Make', 'Earn your first dollar from your own idea'], ['Be', 'Build work that gives you freedom with your time'], ['Learn', 'Find a mentor who’s done what you want to do'], ['Read', 'Read The $100 Startup by Chris Guillebeau']]],
  design: ['Design', 1, [['Make', 'Design your dream home'], ['Learn', 'Learn to design and make your own clothes'], ['Go', 'Visit Milan during Design Week'], ['Make', 'Create something people love to use'], ['Read', 'Read The Design of Everyday Things by Don Norman']]],
  learning: ['Learning', 1, [['Learn', 'Go back to school for something you love'], ['Learn', 'Master one subject deeply'], ['Be', 'Teach what you know to others'], ['Learn', 'Learn something new every month for a year'], ['Read', 'Read Mindset by Carol Dweck']]],
  helping: ['Helping', 3, [['Go', 'Volunteer abroad for a cause you care about'], ['Learn', 'Train in a way of healing people'], ['Make', 'Start a project that helps your community'], ['Be', 'Give generously to something you believe in'], ['Read', 'Read Man’s Search for Meaning by Viktor Frankl']]],
  space: ['Space', 1, [['Go', 'See the Milky Way from a true dark-sky place'], ['Go', 'Watch a rocket launch at Kennedy Space Center'], ['Learn', 'Get a telescope and learn the night sky'], ['Be', 'Float in a zero-gravity flight'], ['Read', 'Read Cosmos by Carl Sagan']]],
  film: ['Film and stage', 1, [['Make', 'Make a short film'], ['Be', 'Act in a play'], ['Go', 'Go to the Cannes Film Festival'], ['Learn', 'Take an acting or improv class'], ['Read', 'Read In the Blink of an Eye by Walter Murch']]],
  history: ['History', 1, [['Go', 'Walk through the Roman Forum in Rome'], ['Go', 'Stand before the pyramids of Giza'], ['Learn', 'Trace your own family’s story back through history'], ['Go', 'Explore the ancient city of Petra in Jordan'], ['Read', 'Read Sapiens by Yuval Noah Harari']]],
};
const INT_FILL = { travel: 'Most of the people we admire went somewhere new.', history: 'Every life you admire is part of a bigger story.', learning: 'Every one of them kept learning.', nature: 'So many of them found peace outdoors.', business: 'Many of them built something of their own.' };
const TAG_IC = { Go: '<path d="M12 21s-6-5.3-6-11a6 6 0 0 1 12 0c0 5.7-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>', Learn: '<path d="M3 8l9-4 9 4-9 4z"/><path d="M7 10v5c0 1.5 2.2 3 5 3s5-1.5 5-3v-5"/>',
  Make: '<path d="M14.5 4.5l5 5L9 20H4v-5z"/><path d="M12 7l5 5"/>', Read: '<path d="M4 5c3-1 5-1 8 1 3-2 5-2 8-1v14c-3-1-5-1-8 1-3-2-5-2-8-1z"/><path d="M12 6v14"/>', Be: '<path d="M12 3l2.4 5.6 6 .5-4.6 4 1.4 5.9L12 16l-5.2 3 1.4-5.9-4.6-4 6-.5z"/>' };
const svgI = (d, w = 20) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
let heroShown = [], heroPick = [], qualPick = [], tourInt = '', tourDream = '';
/* the dream step: the kinds of dream to tap, what they picked, and which of its three parts is showing */
const DREAM_KINDS = ['music', 'art', 'writing', 'business', 'love', 'family', 'home', 'health', 'travel', 'adventure', 'nature', 'spirit', 'helping', 'learning', 'design', 'film', 'sport', 'science', 'space', 'justice'];
let dCats = [], dPicks = [], dPh = 0;
function dreamShow(ph) { dPh = ph; $$('.dph', tour).forEach(d => d.classList.toggle('on', +d.dataset.ph === ph));
  if (ph === 1) { const w = $('.dopts', tour); w.innerHTML = dCats.flatMap(k => INTERESTS[k][2].filter(([t]) => t !== 'Read').map(([t, d]) => [k, t, d])).map(([k, t, d], n) =>
      `<button type="button" class="want clar area dream${dPicks.includes(d) ? ' on' : ''}" data-tour="dopt" data-d="${esc(d)}" style="--c:${COL[n % 5 + 1]}"><i>${svgI(TAG_IC[t] || TAG_IC.Be, 19)}</i><span><b>${esc(d)}</b></span><b class="tick" aria-hidden="true">${svgI('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 15)}</b></button>`).join(''); }
  if (ph === 2) { const c = $('.dchosen', tour); setHtml(c, dPicks.map(d => `<span>${esc(d)}</span>`).join('')); }
  dreamNext(); const sl = $('.slide.on', tour); if (sl) sl.scrollTo({ top: 0, behavior: 'smooth' }); }
function dreamNext() { const nx = $('[data-tour="dnext"]', tour); if (!nx) return;
  nx.disabled = dPh === 0 ? !dCats.length : dPh === 1 ? !dPicks.length : false;
  softText(nx, dPh === 2 && !tval('dream') ? 'Skip' : 'Next');
  const c = $('.dcount', tour); if (c) softText(c, dPicks.length ? `${dPicks.length} chosen. Choose any others that fit.` : 'Choose any that fit.'); }
/* what they dream of, in their words if they wrote some, else the first thing they picked */
const dreamText = () => tval('dream') || dPicks[0] || '';
const heroBy = k => HEROES.find(h => h[0] === k);
const HERO_SHORT = { davinci: 'Leonardo', mlk: 'Dr. King', dalai: 'Dalai Lama', vangogh: 'Van Gogh', oprah: 'Oprah', serena: 'Serena', malala: 'Malala', gandhi: 'Gandhi' };
const heroShort = k => HERO_SHORT[k] || heroBy(k)[1].split(' ').slice(-1)[0];
function heroDeal() { const out = HEROES.filter(h => !heroShown.includes(h[0]) && !heroPick.includes(h[0])); for (let i = out.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [out[i], out[j]] = [out[j], out[i]]; }
  heroShown = out.slice(0, 5).map(h => h[0]); }
const heroTile = (k, n) => { const h = heroBy(k); return `<button type="button" class="hface${heroPick.includes(k) ? ' on' : ''}" data-tour="hero" data-k="${k}" style="--n:${n}"><span class="hp"><img src="img/heroes/${k}.webp" alt="" loading="eager"><b class="tick">${svgI('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 16)}</b></span><b class="hn">${h[1]}</b><small class="hc">${h[2]}</small></button>`; };
function paintHeroes(spin) { const g = $('.heroes', tour); if (!g) return;
  const tiles = $$('.hface:not(.roll)', g);
  if (!spin || tiles.length !== 5) { g.innerHTML = heroShown.map(heroTile).join('') + `<button type="button" class="hface roll" data-tour="roll" aria-label="Show me other people"><span class="hp"><i class="dice">${svgI('<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 3.5V8h4.5"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 20.5V16h-4.5"/>', 28)}</i></span><b class="hn">Show me others</b><small class="hc">New faces</small></button>`; return paintPills(); }
  if (g.classList.contains('spinning')) return;
  g.classList.add('spinning'); const roll = $('.roll', g); roll.classList.remove('rolling'); void roll.offsetWidth; roll.classList.add('rolling');
  const ready = Promise.race([Promise.all(heroShown.map(k => new Promise(ok => { const i = new Image(); i.onload = i.onerror = () => (i.decode ? i.decode().catch(() => {}).then(ok) : ok()); i.src = `img/heroes/${k}.webp`; }))), new Promise(ok => setTimeout(ok, 700))]);
  ready.then(() => { tiles.forEach((t, n) => {
    setTimeout(() => t.classList.add('swap'), n * 70);
    setTimeout(() => { const k = heroShown[n], h = heroBy(k); t.dataset.k = k; t.classList.toggle('on', heroPick.includes(k)); $('img', t).src = `img/heroes/${k}.webp`; $('.hn', t).textContent = h[1]; $('.hc', t).textContent = h[2];
      t.classList.remove('swap'); }, 300 + n * 70); });
    setTimeout(() => g.classList.remove('spinning'), 800 + tiles.length * 70); }); }
function paintPills() { const w = $('.hpills', tour); if (!w) return;
  setHtml(w, heroPick.map(k => `<span class="hpill"><img src="img/heroes/${k}.webp" alt=""><b>${heroShort(k)}</b><button type="button" data-tour="unhero" data-k="${k}" aria-label="Remove ${heroBy(k)[1]}">${svgI('<path d="M7 7l10 10M17 7L7 17"/>', 12)}</button></span>`).join(''));
  const sl = w.closest('.slide'); if (sl) sl.classList.toggle('picked', heroPick.length > 0);
  heroCount();
  const nx = $('.slide.on [data-tour="f-next"][data-heroes]', tour) || $('[data-heroes]', tour); if (nx) nx.disabled = !heroPick.length; }
const HERO_COUNT = ['Choose up to 3', 'Choose up to 2 more', 'Choose 1 more', 'Those are your 3. Tap one to change it.'];
function heroCount(full) { const c = $('.hcount', tour); if (!c) return;
  softText(c, full ? 'You can choose 3. Tap one of yours to make room.' : HERO_COUNT[heroPick.length]);
  c.classList.toggle('warn', !!full); clearTimeout(heroCount.t); if (full) heroCount.t = setTimeout(() => heroCount(), 2600); }
function paintQuals() { const w = $('.quals', tour); if (!w) return;
  w.innerHTML = heroPick.map(k => { const h = heroBy(k); return `<div class="qrow"><div class="qwho"><img src="img/heroes/${k}.webp" alt=""><b>${h[1]}</b></div><div class="qchips">${h[3].map(q => `<button type="button" class="qchip${qualPick.includes(q) ? ' on' : ''}" data-tour="qual" data-q="${q}">${q}</button>`).join('')}</div></div>`; }).join('');
  paintQualCount(); }
function paintQualCount() { const c = $('.qcount', tour); if (c) softText(c, qualPick.length ? `${qualPick.length} of 5 chosen` : 'Choose up to 5');
  $$('.qchip', tour).forEach(b => { b.classList.toggle('on', qualPick.includes(b.dataset.q)); b.classList.toggle('full', qualPick.length >= 5 && !qualPick.includes(b.dataset.q)); });
  const nx = $('[data-quals]', tour); if (nx) nx.disabled = !qualPick.length; }
function paintMirror() { const w = $('.mirror', tour); if (w) setHtml(w, qualPick.map((q, n) => `<span style="--n:${n}">${q}</span>`).join('')); }
function interestPool() { const seen = new Set(), out = [];
  heroPick.forEach(k => heroBy(k)[4].forEach(([i, f]) => { if (!seen.has(i) && INTERESTS[i]) { seen.add(i); out.push([i, f]); } }));
  const pick = out.slice(0, 5); for (const i of Object.keys(INT_FILL)) { if (pick.length >= 5) break; if (!seen.has(i)) { seen.add(i); pick.push([i, INT_FILL[i]]); } } return pick; }
function paintInterests() { const w = $('.ints', tour); if (!w) return;
  w.innerHTML = interestPool().map(([i, f], n) => `<button type="button" class="want clar area" data-tour="int" data-i="${i}" style="--c:${COL[n + 1]}"><span><b>${INTERESTS[i][0]}</b><small>${f}</small></span><b class="go" aria-hidden="true">›</b></button>`).join(''); }
function paintDreams() { const w = $('.dreams', tour), it = INTERESTS[tourInt]; if (!w || !it) return;
  const lab = $('.dr-lab', tour); if (lab) lab.textContent = it[0].toLowerCase();
  w.innerHTML = it[2].map(([t, d], n) => `<button type="button" class="want clar area dream" data-tour="dream" data-d="${esc(d)}" style="--c:${COL[n + 1]}"><i>${svgI(TAG_IC[t] || TAG_IC.Be, 19)}</i><span><b>${esc(d)}</b></span><b class="go" aria-hidden="true">›</b></button>`).join(''); }

/* ---------- after Get started: a gentle way into what they want, shaped by how clear they already are ---------- */
const CLARITY = [['clear', 'I know exactly what I want', '#f0c46a', '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/>'],
  ['some', 'I have a feeling, but it’s fuzzy', '#5fd3c4', '<path d="M7 18h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.2 11 3.5 3.5 0 0 0 7 18z"/><path d="M12 2v2M4.9 4.9l1.4 1.4M19.1 4.9l-1.4 1.4"/>'],
  ['none', 'Honestly, I’m not sure yet', '#c49bff', '<path d="M12 21c0-5 0-8-3-11"/><path d="M12 14c0-4 2-7 7-8-1 5-4 7-7 8z"/><path d="M9 10C9 6.5 7 4.5 3.5 4 4 7.5 6 9.5 9 10z"/>']];
/* what each circle is about, said the way people say it (the circle names come later, inside the app) */
const AREAS = [
  ['Me', 'How I feel, my health, my growth', '<path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z"/>'],
  ['My relationships', 'Personal and professional', '<circle cx="8.5" cy="8" r="3"/><circle cx="16" cy="9" r="2.5"/><path d="M3 20c0-3.3 2.5-6 5.5-6s5.5 2.7 5.5 6M14 14.3c.6-.2 1.3-.3 2-.3 2.8 0 5 2.4 5 5.5"/>'],
  ['My work in the world', 'The impact I’m here to have', '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>'],
  ['What I leave behind', 'How I want to be remembered', '<path d="M3 18h18M6 18a6 6 0 0 1 12 0"/><path d="M12 6V4M5.6 8.6 4.2 7.2M18.4 8.6l1.4-1.4"/>'],
  ['Why I’m here', 'My purpose, the thing I was born to do', '<path d="M12 3l2.4 5.6 6 .5-4.6 4 1.4 5.9L12 16l-5.2 3 1.4-5.9-4.6-4 6-.5z"/>']];
const PICK_H = { clear: 'What is this dream <em>about?</em>', some: 'Where does it feel <em>clearest?</em>', none: 'Where would you like <em>to begin?</em>' };
let tourClar = '', tourCirc = 0;
/* the steps each answer walks through (offsets into FLOW) */
const FPATH = { clear: [0, 1, 2, 8, 9, 10, 11], some: [0, 1, 8, 9, 10, 11], none: [0, 1, 3, 4, 5, 6, 7, 9, 10, 11] };
const flowPath = () => [ADS];
const FLOW = [
  signed => `<div class="bg">${lakeSvg(null, { view: TOUR_VIEW, all: true })}</div><small>Your lake</small><h1>Save what <em>you wrote.</em></h1>
    ${signed ? `<div class="btns"><button class="btn" type="button" data-tour="f-back">Back</button><button class="btn primary" data-tour="f-save">Add it to my lake</button></div>`
    : `<form id="tourForm" novalidate><div class="msay"><img class="msay-face" src="stage/app/img/mystica-icon-132.webp" alt="" width="44" height="44"><p class="f-lede">Enter your email and I’ll send you a link to sign in. No password, nothing to download. Your answers are saved to your account, and your other 4 circles will be ready when you&nbsp;are.</p></div>
    <div class="fbox"><input name="email" type="email" inputmode="email" autocomplete="email" placeholder="Your email" style="padding-right:15px"></div>
    <label class="mini-opt"><input type="checkbox" name="mini"><span>Yes, help me get clear on 2027 with the free 5-day email course.</span></label>
    <p class="micnote" id="tourNote" style="min-height:24px"></p><div class="btns" style="margin-top:6px"><button class="btn" type="button" data-tour="f-back">Back</button><button class="btn primary" type="submit">Save and step in</button></div></form>`}`,
];
/* the earlier guided flow (clarity, dream, heroes), kept for when it returns inside the app */
const FLOW_DREAM = [
  () => `<div class="bg"><div class="pic-bg" style="background-image:url(img/w-ease.webp)"></div></div><small>Welcome</small><h1>Let’s start <em>with you.</em></h1>
    <p>There’s nothing to get right here. For the next few minutes, imagine anything is possible: no limits, and no need to know how it would happen.</p>
    <div class="btns"><button class="btn primary" data-tour="f-next">I’m in</button></div>`,
  () => `<div class="bg">${lakeSvg(null, { view: TOUR_VIEW, all: true })}</div><small>A gentle question</small><h1>How clear are you on <em>what you want?</em></h1>
    <p>Wherever you are is the perfect place to begin.</p>
    <div class="wants">${CLARITY.map(([k, n, c, ic]) => `<button type="button" class="want clar" data-tour="clar" data-v="${k}" style="--c:${c}"><i><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ic}</svg></i><span>${n}</span><b class="go" aria-hidden="true">›</b></button>`).join('')}</div>
    <div class="btns"><button class="btn" data-tour="f-back">Back</button></div>`,
  () => `<div class="bg"><div class="river-bg"></div></div><small>Your dream</small>
    <div class="dsteps">
      <div class="dph on" data-ph="0"><h1>What does it <em>involve?</em></h1><p>The big one, maybe the one you’ve carried since you were a kid. Tap everything it touches.</p>
        <div class="dcats">${DREAM_KINDS.map(k => `<button type="button" class="qchip" data-tour="dcat" data-k="${k}">${INTERESTS[k][0]}</button>`).join('')}</div></div>
      <div class="dph" data-ph="1"><h1>Which of these <em>feel like it?</em></h1><p class="dcount">Choose any that fit.</p><div class="wants dopts"></div></div>
      <div class="dph" data-ph="2"><h1>Anything <em>to add?</em></h1><p>Say it the way you would if you knew it was going to happen. Or skip this, and keep going.</p>
        <div class="dchosen"></div>${field({ name: 'dream', ph: 'My dream is…', tone: 'b', tall: true })}</div>
    </div>
    <div class="btns"><button class="btn" data-tour="dback">Back</button><button class="btn primary" data-tour="dnext" disabled>Next</button></div>`,
  () => `<div class="bg">${lakeSvg(1, { view: TOUR_VIEW })}</div><small>Let’s find it together</small><div class="hpills"></div>
    <div class="hhead"><h1>Who do you <em>look up to?</em></h1><p>Choose up to 3 people who inspire you.</p></div>
    <div class="heroes"></div><p class="hcount">Choose up to 3</p>
    <div class="btns"><button class="btn" data-tour="f-back">Back</button><button class="btn primary" data-tour="f-next" data-heroes>Next</button></div>
    <details class="credits"><summary>Photo credits</summary><p>${HEROES.map(h => `${h[1]}: ${esc(HERO_CRED[h[0]] || '')}`).join(' · ')}. All via Wikimedia Commons.</p></details>`,
  () => `<div class="bg">${lakeSvg(1, { view: TOUR_VIEW })}</div><small>Your people</small><h1>What do you <em>admire about them?</em></h1>
    <p class="qcount">Choose up to 5</p>
    <div class="quals"></div>
    <div class="btns"><button class="btn" data-tour="f-back">Back</button><button class="btn primary" data-tour="f-next" data-quals>Next</button></div>`,
  () => `<div class="bg">${lakeSvg(null, { view: TOUR_VIEW, all: true })}</div><small>Something to know</small><h1>That’s <em>in you,</em> too.</h1>
    <div class="mirror"></div>
    <p>What we admire in someone else is a part of us, waiting to come alive. You’re more like them than you know.</p>
    <div class="btns"><button class="btn" data-tour="f-back">Back</button><button class="btn primary" data-tour="f-next">Keep going</button></div>`,
  () => `<div class="bg"><div class="pic-bg" style="background-image:url(img/w-ease.webp)"></div></div><small>Just for fun</small><h1>What sounds <em>like fun?</em></h1>
    <p>Things the people you chose loved. Choose the one that lights you up.</p>
    <div class="wants ints"></div>
    <div class="btns"><button class="btn" data-tour="f-back">Back</button></div>`,
  () => `<div class="bg"><div class="river-bg"></div></div><small>Try one on</small><h1>What would make <em>you smile?</em></h1>
    <p>A few dreams that start with <span class="dr-lab"></span>. Choose one. You can change it any time.</p>
    <div class="wants dreams"></div>
    <div class="btns"><button class="btn" data-tour="f-back">Back</button></div>`,
  () => `<div class="bg">${lakeSvg(null, { view: TOUR_VIEW, all: true })}</div><small>Your life</small><h1 class="pick-h">Where would you like <em>to begin?</em></h1>
    <p>Choose the one that feels closest. There’s no wrong answer, and you can come back to the others anytime.</p>
    <div class="wants">${AREAS.map(([n, d, ic], k) => `<button type="button" class="want clar area" data-tour="circ" data-pos="${k + 1}" style="--c:${COL[k + 1]}"><i><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ic}</svg></i><span><b>${n}</b><small>${d}</small></span><b class="go" aria-hidden="true">›</b></button>`).join('')}</div>
    <div class="btns"><button class="btn" data-tour="f-back">Back</button></div>`,
  () => `<div class="bg"><div class="river-bg"></div></div><small class="b-k">Where you’re going</small><h1>Picture it, <em>already true.</em></h1>
    <p class="echo"></p>
    ${field({ name: 'b', label: 'River · What’s happening', ph: 'What’s happening around you?', tone: 'b' })}
    ${field({ name: 'lake', label: 'Lake · Who you’re being', ph: 'Who are you, and how does it feel?', tone: 'lk' })}
    <div class="btns"><button class="btn" data-tour="f-back">Back</button><button class="btn primary" data-tour="f-next" data-need="b">Next</button></div>`,
  () => `<div class="bg"><div class="river-bg" style="background-position:30% center"></div></div><small>Where you are</small><h1>And today, <em>honestly?</em></h1>
    <p>No judgement. Seeing clearly where you are is what gives you the power to move.</p>
    ${field({ name: 'a', ph: 'What’s true right now…', tone: 'a' })}
    <div class="btns"><button class="btn" data-tour="f-back">Back</button><button class="btn primary" data-tour="f-next" data-need="a">Next</button></div>`,
  signed => `<div class="bg">${lakeSvg(1, { view: TOUR_VIEW, all: true })}</div><small>Your first current</small><h1>Now it’s <em>flowing.</em></h1>
    <div class="glass pcard first"><h3 class="f-title"></h3><div class="ab"><div class="abrow b"><i>B</i><span class="f-b"></span></div><div class="abgap"></div><div class="abrow a"><i>A</i><span class="f-a"></span></div></div><p class="f-lk"></p></div>
    ${signed ? `<div class="btns"><button class="btn primary" data-tour="f-save">Add it to my lake</button></div>`
    : `<form id="tourForm" novalidate><p class="f-lede">Save it, and step into your lake. The rest of your circles will be waiting whenever you’re ready. We’ll email you a link: no password, nothing to download.</p>
    <div class="fbox"><input name="email" type="email" inputmode="email" autocomplete="email" placeholder="Your email" style="padding-right:15px"></div>
    <p class="micnote" id="tourNote" style="min-height:24px"></p><div class="btns" style="margin-top:6px"><button class="btn primary" type="submit">Save and step in</button></div></form>`}`,
];

/* swipe-up posters: one line from someone remarkable, each set like its own poster. *Stars* mark the words to lift */
const QUOTES = [
  ['thoreau', 'Henry David Thoreau', 'Walden, 1854', 'If one advances confidently in the *direction of his dreams,* and endeavors to live the life which he has imagined, he will meet with a success unexpected in common hours.', 'frame'],
  ['vangogh', 'Vincent van Gogh', 'Letter to his brother Theo, 1881', 'What would life be if we had no *courage* to attempt anything?', 'big'],
  ['keller', 'Helen Keller', 'The Open Door, 1957', 'Life is either a *daring adventure* or nothing.', 'stack'],
  ['einstein', 'Albert Einstein', '1929', '*Imagination* is more important than knowledge.', 'dark'],
  ['jobs', 'Steve Jobs', 'Stanford, 2005', 'Your time is limited, so don’t waste it *living someone else’s life.*', 'pink'],
  ['mandela', 'Nelson Mandela', 'Long Walk to Freedom, 1994', 'I learned that courage was not the absence of fear, but the *triumph over it.*', 'center'],
  ['kahlo', 'Frida Kahlo', 'Her diary, 1953', 'Feet, what do I need you for when I have *wings to fly?*', 'big'],
  ['angelou', 'Maya Angelou', 'I Know Why the Caged Bird Sings, 1969', 'There is no greater agony than bearing an *untold story* inside you.', 'dark'],
  ['gandhi', 'Mahatma Gandhi', '1913', 'If we could *change ourselves,* the tendencies in the world would also change.', 'frame'],
  ['mlk', 'Martin Luther King Jr.', 'Oberlin College, 1964', 'The time is always right to *do what is right.*', 'stack'],
  ['picasso', 'Pablo Picasso', '', 'Every child is an artist. The problem is how to *remain an artist* once we grow up.', 'center'],
  ['armstrong', 'Neil Armstrong', 'The Moon, 1969', 'That’s one small step for a man, *one giant leap* for mankind.', 'dark'],
  ['malala', 'Malala Yousafzai', 'United Nations, 2013', 'One child, one teacher, one book, one pen can *change the world.*', 'pink'],
  ['marley', 'Bob Marley', 'Redemption Song, 1980', 'None but ourselves can *free our minds.*', 'stack'],
  ['goodall', 'Jane Goodall', '', 'What you do makes a difference, and you have to decide *what kind of difference* you want to make.', 'frame']];
let qDeck = [], qAt = -1;
const qLift = t => esc(t).replace(/\*([^*]+)\*/g, '<em>$1</em>');
function posterHtml() { return `<div class="qposter" aria-hidden="true"><div class="qp-in"><button class="qp-x" type="button" data-tour="p-close" aria-label="Close">×</button><div class="qp-art"></div>
  <div class="qp-foot"><button class="btn primary" type="button" data-tour="p-next">Another</button><p class="qp-ver">${VERSION}</p></div></div></div>`; }
function paintPoster(swap) {
  if (!$('.qposter:not(.vgp)', tour)) return;
  if (!qDeck.length) { qDeck = QUOTES.map((_, i) => i).sort(() => Math.random() - .5); if (qDeck[0] === qAt) qDeck.push(qDeck.shift()); }
  qAt = qDeck.shift(); const [k, name, src, text, look] = QUOTES[qAt], art = $('.qp-art', tour), box = $('.qposter:not(.vgp)', tour); if (!art) return;
  const html = `<figure class="qp q-${look}"><img class="qp-face" src="img/heroes/${k}.webp" alt=""><blockquote>${qLift(text)}</blockquote><figcaption><b>${esc(name)}</b>${src ? `<span>${esc(src)}</span>` : ''}</figcaption><small class="qp-cred">Photo: ${esc(HERO_CRED[k] || '')}</small></figure>`;
  box.className = box.className.replace(/\s*look-\w+/g, '') + ' look-' + look;
  if (swap) { art.classList.add('swap'); setTimeout(() => { art.innerHTML = html; art.classList.remove('swap'); }, 280); } else art.innerHTML = html;
}
function openPoster() { const box = $('.qposter:not(.vgp)', tour); if (!box) return; paintPoster(false); box.setAttribute('aria-hidden', 'false'); requestAnimationFrame(() => box.classList.add('up')); }
function closePoster() { $$('.vgp.up', tour).forEach(v => { v.classList.remove('up'); v.setAttribute('aria-hidden', 'true'); }); const box = $('.qposter:not(.vgp)', tour); if (!box) return; box.classList.remove('up'); box.setAttribute('aria-hidden', 'true'); }

const FIRST_KEY = 'mm-first-current';
const firstGet = () => { try { return JSON.parse(localStorage.getItem(FIRST_KEY) || 'null'); } catch (e) { return null; } };
const firstSet = v => { try { v ? localStorage.setItem(FIRST_KEY, JSON.stringify(v)) : localStorage.removeItem(FIRST_KEY); } catch (e) {} };
const firstTitle = w => { const t = one(w).replace(/[.!]+$/, ''); return /^to /i.test(t) ? 'I ' + t.slice(3).replace(/^(feel|wake|trust|have)\b/i, m => m.toLowerCase()) : t; };
/* after the email link, or straight away when they’re already in: the first current lands in Self */
async function plantFirst(f) {
  if (!f || !f.want || !store) return null;
  const title = firstTitle(f.want);
  let c = S.currents.find(x => x.title === title);
  if (!c) {
    const pos = +f.circle || 1;
    c = await insert('currents', { title, circles: [pos], status: 'active', shifts: [], a_text: '', b_text: '', a_history: [], b_history: [] });
    const ci = circle(pos); if (f.lake && ci && !(ci.vision_lake || '').trim()) { try { await patch('circles', ci, { vision_lake: one(f.lake), updated_at: nowIso() }); } catch (e) { console.error(e); } }
    if (f.b) await setHead(c, 'b', f.b); if (f.a) await setHead(c, 'a', f.a);
    if (!ranked().length) await setRank(c, 1);
  }
  firstSet(null); return c;
}
/* after the email link, or straight away when they’re already in: who they’ve been and who they’re becoming land in their circle */
async function plantSelf(f) {
  if (!f || !(f.new || f.old) || !store) return null;
  const pos = +f.circle || 1, ci = circle(pos); if (!ci) return null;
  const up = { updated_at: nowIso() };
  if (f.new && !(ci.vision_lake || '').trim()) up.vision_lake = one(f.new);
  if (f.old && !(ci.old_self || '').trim()) up.old_self = one(f.old);
  await patch('circles', ci, up);
  for (const [c, g] of Object.entries(f.goals || {})) { const title = one(g).replace(/[.!]+$/, '');
    if (title && !S.currents.some(x => x.title === title)) await insert('currents', { title, circles: [+c], status: 'active', shifts: [], a_text: '', b_text: '', a_history: [], b_history: [] }); }
  firstSet(null); return ci;
}
let tourAt = 0, tourSigned = false, tourCycle = 0;
function openTour(signed) {
  tourSigned = !!signed; tourAt = 0; tourClar = ''; tourCirc = 1; tourFeel = []; heroShown = []; heroPick = []; qualPick = []; tourInt = ''; tourDream = ''; dCats = []; dPicks = []; dPh = 0;
  tour.innerHTML = `<div class="tour-hdr"><div class="top"><button type="button" class="brand" data-brand aria-haspopup="dialog" aria-expanded="false">Mystic <b>Method</b></button>${tourSigned ? '' : '<button class="tour-in" data-tour="signin">Sign in</button>'}</div></div>${SLIDES.map((f, i) => `<section class="slide" data-i="${i}">${f(tourSigned)}</section>`).join('')}${FLOW.map((f, i) => `<section class="slide fl" data-i="${ADS + i}">${f(tourSigned)}</section>`).join('')}<div class="tour-foot"><button class="grab" type="button" data-tour="poster" aria-label="Something to lift you"><i></i></button><button class="tk-foot" type="button" data-tour="talk" aria-label="Talk it through with Mystica"><img class="tk-ico" src="stage/app/img/mystica-icon-88.webp" alt="" width="22" height="22"><span>talk it through</span></button><button class="btn primary" type="button" data-tour="feel-next">Next</button></div>${posterHtml()}${reditHtml()}${vgHtml()}${offerHtml()}${tourSigned ? '' : `<section class="slide fl sign" data-i="${ADS + FLOW.length}"><div class="bg"><i class="sign-bg"></i></div><small>Sign in</small><h1>Step <em>in.</em></h1>
    <form class="signForm" novalidate><p class="f-lede">Enter your email and I’ll send you a link. No password needed.</p>
    <div class="fbox"><input name="email" type="email" inputmode="email" autocomplete="email" placeholder="Your email" style="padding-right:15px"></div>
    <p class="micnote" style="min-height:24px"></p><div class="btns" style="margin-top:6px"><button class="btn" type="button" data-tour="signback">Back</button><button class="btn primary" type="submit">Send my link</button></div></form></section>`}`;
  $$('textarea', tour).forEach(grow);
  tour.hidden = false; nav.hidden = true; fab.hidden = true; hdr.hidden = true; document.documentElement.classList.add('locked');
  if (signed) tourLeaveable();
  buildSheet();   // laid out once the welcome is showing, so on a computer the paintings are cut to its narrow column, not the whole window
  tourGo(0);
  introOpen(0);   // Mystica tells them where they’ve landed, then hands over to the first question
}
/* Mystica’s welcome (mystica-intro.js), over the first question. Back on her first panel leaves (or, signed in, closes the welcome) */
function introOpen(at) {
  if (!window.MysticaIntro || qs.has('nointro')) return;
  MysticaIntro.open({ at, signed: tourSigned, onDone: () => {},
    onBack: () => { if (tourSigned) return closeTour(); if (history.length > 1) history.back(); else location.href = '/build/'; } });
}
const tourLast = () => ADS + FLOW.length - 1;
/* one canvas: every welcome frame’s painting laid side by side on a single sheet, and after them one long river
   painting for the steps that follow. The sheet slides as you go, the paintings overlap across soft seams, and the
   words move over it, so the whole welcome reads as one picture you travel across */
const SHEET_F = 90, tourW = () => tour.clientWidth || innerWidth, sheetFW = () => tourW() * 2.6;
function buildSheet() {
  const old = $('.wsheet', tour); if (old) old.outerHTML = '';
  const W = tourW(), sh = document.createElement('div'); sh.className = 'wsheet'; sh.setAttribute('aria-hidden', 'true');
  sh.innerHTML = $$('.slide:not(.fl):not(.ws)', tour).map((sl, i) => `<div class="slide ws${i % 2 ? '' : ' kb2'}${(sl.querySelector('[style*=w-trees]') ? ' wide' : '')}" style="left:${i * W - SHEET_F}px;width:${W + 2 * SHEET_F}px">${(sl.querySelector('.bg') || {}).outerHTML || ''}</div>`).join('')
    + `<div class="ws wsf" style="left:${ADS * W - SHEET_F}px;width:${sheetFW() + 2 * SHEET_F}px"><div class="wsl" style="width:${W + 2 * SHEET_F + 120}px"><i></i></div></div>`;
  tour.prepend(sh); tour.classList.add('sheeted'); }
function sheetX(at) {
  const W = tourW(); if (at < ADS) return at * W;
  const path = flowPath(), k = path.indexOf(at), n = Math.max(...Object.values(FPATH).map(f => f.length)), u = at > tourLast() ? 1 : k < 0 ? 0 : Math.min(1, k / (n - 1));   // the same step always sits at the same place, whichever answer they give
  return ADS * W + (sheetFW() - W) * u; }
function placeSheet(x, now) { const sh = $('.wsheet', tour); if (!sh) return; sh.classList.toggle('drag', !!now); sh.style.transform = `translate3d(${-Math.round(x)}px,0,0)`; }
addEventListener('resize', () => { if (!tour.hidden && $('.wsheet', tour)) { buildSheet(); placeSheet(sheetX(tourAt), true); } });
let tourFrom = 0;
function tourGo(i) {
  const prevAt = tourAt, SIGN = tourLast() + 1;
  tourAt = Math.max(0, Math.min(tourLast() + (tourSigned ? 0 : 1), i));
  if (tourAt !== prevAt) { track('tour_step', { frame: tourAt, from: prevAt }); toastOff(); }   // moving on clears a note from the last step
  const signMove = tourAt === SIGN || prevAt === SIGN;   // Step in fades over the frame you were on: nothing else moves
  const tin = $('.tour-in', tour); if (tin) tin.classList.toggle('gone', tourAt === tourLast() + 1);
  $$('.t-area', tour).forEach(n => n.textContent = AREA_IN[(tourCirc || 1) - 1]);
  $$('.t-circ', tour).forEach(n => { n.innerHTML = wordWrap(CIRC_LIVES[(tourCirc || 1) - 1]); n.style.setProperty('--cc', COL[tourCirc || 1]); }); wordSwap.k = tourCirc || 1;
  if (tourAt === F_AREA && prevAt < F_AREA) paintArea();
  if (tourAt === F_REVEAL) { $('.r-old', tour).textContent = one(tval('old')); $('.r-new', tour).textContent = one(tval('new')); }
  $$('.slide:not(.ws)', tour).forEach(s => { const k = +s.dataset.i; s.classList.toggle('on', k === tourAt); if (!signMove) s.classList.toggle('past', k < tourAt); });
  if (tourAt < ADS) placeSheet(sheetX(tourAt));   // saving and signing in sit on the painting they came from
  const ft = $('.tour-foot', tour); if (ft) { footFor(ft); $$('.dots button', ft).forEach((b, k) => b.classList.toggle('on', k === tourAt));
    ft.classList.toggle('last', tourAt === ADS - 1); }
  clearInterval(tourCycle);
  if (tourAt === F_CIRC) { paintCirc(); const n = $('.cnote', tour); if (n) n.hidden = true; }
  if (tourAt === F_CIRC) $$('#tourLake .ring-hl').forEach(g => { g.classList.toggle('on', +g.dataset.ring === tourCirc); g.classList.toggle('under', +g.dataset.ring < tourCirc); });
}
/* the paper foot stays on every step, so the quotes are always a drag away: its button carries this step’s own main button,
   and pressing it presses that one, so every step keeps its own logic. */
function footFor(ft) {
  const sl = $(`.slide[data-i="${tourAt}"]`, tour), fb = $('.tour-foot > .btn', ft);
  if (tourAt === 0) { fb.dataset.tour = 'feel-next'; fb.hidden = false; ft.classList.remove('gone', 'solo'); softText(fb, 'Next'); tour.classList.add('footed'); return; }
  $$('.slide .btns .btn.primary', tour).forEach(x => x.classList.add('infoot'));   // every step's own button stays tucked away from the start, so none flashes in as a step arrives
  const own = sl && ($('.btns .btn.primary', sl) || $('button[type=submit].primary', sl));
  /* steps without a bottom button (tapping a choice moves you on) have no foot at all */
  tour.classList.add('footed'); ft.classList.remove('gone'); ft.classList.toggle('solo', !own); fb.hidden = !own;
  ft.classList.toggle('no-talk', !!(own && sl && $('.askbox .tk-row', sl)));   // talk it through is on the field here: once per screen
  if (own) { own.classList.add('infoot'); fb.dataset.tour = 'foot-next'; softText(fb, own.textContent.trim()); }
}
/* v1.93.5: the welcome opened again from the menu can always be left: a Close in the corner over every panel and step (her
   intro included), Escape, and the phone’s back gesture. It goes back to exactly the screen and place they came from, and
   nothing is saved or changed. A first visit has no Close: a brand-new person shouldn’t land on an empty app by accident */
let tourPop = null, tourY = 0;
let tourMet = null;
function tourLeaveable() {
  tourY = window.scrollY; try { tourMet = localStorage.getItem('mm-met-mystica'); } catch (e) {}
  let x = document.getElementById('tourX');
  if (!x) { x = document.createElement('button'); x.id = 'tourX'; x.type = 'button'; x.className = 'tour-x'; x.setAttribute('aria-label', 'Close the welcome'); x.innerHTML = '<span aria-hidden="true">×</span>';
    x.addEventListener('click', () => leaveTour()); document.body.appendChild(x); }
  x.hidden = false;
  tourPop = ovOpen(() => leaveTour(true));
}
function leaveTour(fromHistory) {
  if (!fromHistory && tourPop) tourPop(); tourPop = null;
  track('welcome_replay_close', { at: tourAt });
  try { if (tourMet == null) localStorage.removeItem('mm-met-mystica'); } catch (e) {}   // left early: as if it never opened
  const y = tourY; closeTour(); requestAnimationFrame(() => window.scrollTo(0, y)); setTimeout(() => window.scrollTo(0, y), 80);
}
function closeTour() { const tx = document.getElementById('tourX'); if (tx) tx.hidden = true; if (tourPop) { const p = tourPop; tourPop = null; p(); } clearInterval(tourCycle); if (window.MysticaIntro) MysticaIntro.close(); document.documentElement.classList.remove('locked'); if (store) render();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { tour.hidden = true; return; }
  tour.classList.add('leaving'); setTimeout(() => { tour.hidden = true; tour.classList.remove('leaving'); }, 560); }
/* while they type, the paper foot steps aside and the step’s own button comes back beside the field */
tour.addEventListener('focusin', e => { if (e.target.matches('textarea,input') && e.target.closest('.slide') && matchMedia('(pointer: coarse)').matches) tour.classList.add('typing'); });   // phones only: a computer has no keyboard to make room for
/* a tap on the step's own button while typing must land: the keyboard closing can't tuck that button away mid-tap */
let tapBtnAt = 0;
tour.addEventListener('pointerdown', e => { if (e.target.closest('.slide .btns button, .slide form button')) tapBtnAt = Date.now(); }, true);
const untype = () => { const a = document.activeElement; if (a && a.matches('textarea,input') && tour.contains(a)) return;
  if (Date.now() - tapBtnAt < 700) return setTimeout(untype, 250); tour.classList.remove('typing'); };
tour.addEventListener('focusout', () => setTimeout(untype, 120));
tour.addEventListener('focusin', e => { if (e.target.matches('input') && kbGuess && vv && innerHeight - vv.height < 60) tour.style.height = (innerHeight - kbGuess) + 'px'; });
tour.addEventListener('mousedown', e => { if (e.target.closest('button,label.mini-opt') && document.activeElement && document.activeElement.matches('input')) e.preventDefault(); });
const tval = n => (($(`[name="${n}"]`, tour) || {}).value || '').trim();
const tourAnswers = () => ({ want: '', b: '', a: '', lake: '', old: tval('old'), new: tval('new'), circle: tourCirc || 1,
  goals: Object.fromEntries([1, 2, 3, 4, 5].map(c => [c, one(tval('goal' + c) || '')]).filter(([, g]) => g)) });
tour.addEventListener('input', e => { if (e.target.matches('textarea')) grow(e.target); if (e.target.name === 'dream') dreamNext(); });
tour.addEventListener('click', async e => {
  const b = e.target.closest('[data-tour]'); if (!b) return;
  const t = b.dataset.tour;
  if (t === 'start') { stopMic(); return tourGo(ADS); }
  if (t === 'circ') { const k = +b.dataset.pos, n = $('.cnote', tour);
    if (k <= 3) { toastOff(); tourCirc = k; softShow(n, false); paintCirc(); $$('.t-area', tour).forEach(x => softText(x, AREA_IN[k - 1])); const dir = k >= (wordSwap.k || 1) ? 1 : -1; wordSwap.k = k; $$('.t-circ', tour).forEach(x => wordSwap(x, CIRC_LIVES[k - 1], dir, COL[k]));
      $$('[data-tour="area"]', tour).forEach(x => x.classList.toggle('on', +x.dataset.pos === k));
      $$('#tourLake .ring-hl').forEach(g => { g.classList.toggle('on', +g.dataset.ring === k); g.classList.toggle('under', +g.dataset.ring < k); }); return; }
    /* the two deepest circles grow out of the first three: we start closer to home, and they wait inside */
    b.blur(); circToast(k); return; }   // nothing changes: their circle stays chosen
  if (t === 'area') { tourCirc = +b.dataset.pos; $$('[data-tour="area"]', tour).forEach(x => x.classList.toggle('on', x === b));
    $$('.sugs[data-f]', tour).forEach(w => setHtml(w, sugChips(w.dataset.f, tourCirc)));
    ['old', 'new'].forEach(n => { const ta = $(`[name="${n}"]`, tour); if (ta && ta.dataset.area && ta.dataset.area !== String(tourCirc)) { ta.value = ''; grow(ta); } if (ta) ta.dataset.area = tourCirc; });
    return setTimeout(() => tourGo(F_CIRC), 260); }
  if (t === 'cbox') { const bx = b.closest('.cbox'), on = !bx.classList.contains('open'); bx.classList.toggle('open', on); b.setAttribute('aria-expanded', on); return; }
  if (t === 'cb-add') { const f = $('.cb-f', b.closest('.cbox')); b.hidden = true; f.hidden = false; return; }   /* no focus from code (forms-on-phones rule 1): they tap into it */
  if (t === 'hope-next') { const hit = $$('[data-tour="okay"].on', tour).map(x => OKAY.indexOf(x.dataset.v)).filter(i => i >= 0 && i < 5);
    /* the journey begins in the first circle they’re hopeful about that it can begin in */
    tourCirc = (hit.map(i => i + 1).find(c => c <= 3)) || HOPE_AREA[hit[0]] || 1;
    $$('.sugs[data-f]', tour).forEach(w => setHtml(w, sugChips(w.dataset.f, tourCirc)));
    ['old', 'new'].forEach(n => { const ta = $(`[name="${n}"]`, tour); if (ta && ta.dataset.area && ta.dataset.area !== String(tourCirc)) { ta.value = ''; grow(ta); } if (ta) ta.dataset.area = tourCirc; });
    stopMic(); if (document.activeElement) document.activeElement.blur(); return tourGo(F_CIRC); }
  if (t === 'talk') { stopMic(); if (document.activeElement) document.activeElement.blur(); return openTalk(); }
  if (t === 'g-back') { stopMic(); if (tourAt === 0) return introOpen(window.MysticaIntro ? MysticaIntro.last : 0); return tourGo(tourAt - 1); }
  if (t === 'g-next') { const el = b.dataset.need ? $(`[name="${b.dataset.need}"]`, tour) : null;
    if (el && !one(el.value)) { const box = el.closest('.fbox'); box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); return; }
    stopMic(); if (document.activeElement) document.activeElement.blur(); return tourGo(tourAt + 1); }
  if (t === 'g-save') return tourGo(ADS);
  if (t === 'feel' || t === 'okay') { chipFlip(b, !b.classList.contains('on')); if (t === 'feel') tourFeel = $$('[data-tour="feel"].on', tour).map(x => x.dataset.v);
    /* ‘Not sure’ stands alone: choosing it clears the others, and choosing another clears it */
    if (t === 'feel' || t === 'okay') { const ns = b.dataset.v === 'Not sure';
      $$(`[data-tour="${t}"].on`, tour).forEach(x => { if (x !== b && (ns || x.dataset.v === 'Not sure')) x.classList.toggle('on', false); });
      if (t === 'feel') tourFeel = $$('[data-tour="feel"].on', tour).map(x => x.dataset.v); }
    return; }
  if (t === 'feel-next') { if (!tourFeel.length) { const w = $('.feels', tour); w.classList.remove('shake'); void w.offsetWidth; w.classList.add('shake'); return; }
    /* the reply follows how many they chose (five levels), and whether the feelings lean light or heavy */
    const named = tourFeel.filter(f => f !== 'Not sure'), n = named.length, light = tourFeel.filter(f => FEELS_UP.includes(f)).length > tourFeel.filter(f => FEELS_DOWN.includes(f)).length;   // an even mix gets the gentler reply
    const lvl = n === 1 ? 0 : n <= 3 ? 1 : n <= 5 ? 2 : n <= 8 ? 3 : 4;
    /* every reply turns toward what’s ahead: what they’re excited and hopeful about */
    const REPLY = [
      [['Beautiful', 'Hold on to <em>that feeling.</em>', 'It’s the energy we’ll build from. What’s working for you right now, even a little?'],
       ['Thank you for being honest', 'Wherever you are is <em>a fine place to start.</em>', 'You don’t have to feel better to begin. What’s working for you right now, even a little?']],
      [['Beautiful', 'A good mix <em>to begin with.</em>', 'We’re always feeling more than one thing at once, and you’re carrying some lovely ones. What’s working for you right now, even a little?'],
       ['Thank you', 'We all feel many things <em>at once.</em>', 'Every one of your feelings belongs. What’s working for you right now, even a little?']],
      [['Beautiful', 'So much is <em>alive in you.</em>', 'Most of us carry many feelings at once, all the time. Yours are leaning toward the light. What’s working for you right now, even a little?'],
       ['Thank you', 'So much is <em>moving through you.</em>', 'That’s more common than you might think: most of us carry many feelings at once. Every one of them belongs. What’s working for you right now, even a little?']],
      [['Thank you', 'You’re feeling <em>a lot right now.</em>', 'That’s very human, and there’s real light in it. What’s working for you right now, even a little?'],
       ['Thank you', 'That’s a lot <em>to hold.</em>', 'Thank you for letting yourself notice it all. You don’t have to sort it out first. What’s working for you right now, even a little?']],
      [['Thank you', 'All of it, <em>all at once.</em>', 'That’s honest, and more human than you might think. Even with everything, the light is winning. What’s working for you right now, even a little?'],
       ['Thank you', 'All of it, <em>all at once.</em>', 'That’s honest, and more human than you might think. Every feeling belongs here. What’s working for you right now, even a little?']]];
    /* they only chose ‘Not sure’: meet that, gently */
    let [k, h, q] = n ? REPLY[lvl][light ? 0 : 1] : ['Not sure', 'Not knowing is <em>a feeling too.</em>', 'It often means something is shifting underneath. You don’t need a name for it to begin. Is anything working for you right now, even a little?'];
    /* answer what they actually chose: their feelings, named back to them (up to four) */
    if (n) k = n <= 4 ? named.join(' · ') : named.slice(0, 3).join(' · ') + ` · and ${n - 3} more`;
    $('.ok-k', tour).textContent = k; $('.ok-h', tour).innerHTML = h; $('.ok-p', tour).textContent = q; return tourGo(1); }
  /* a suggestion goes into their words, or comes back out; they can write around it */
  if (t === 'sug') { const ta = $(`[name="${b.dataset.f}"]`, tour), ph = SUG_SAY[b.dataset.s] || b.dataset.s;   // short on the chip; in the field, who they’ve been in the past tense and who they’re becoming as already true if (!ta) return;
    const parts = ta.value.split(/\.\s*/).map(x => x.trim()).filter(Boolean), at = parts.findIndex(x => x.toLowerCase() === ph.toLowerCase());
    if (at >= 0) parts.splice(at, 1); else parts.push(ph);
    ta.value = parts.length ? parts.join('. ') + '.' : ''; grow(ta); chipFlip(b, at < 0);
    const box = ta.closest('.fbox'); box.classList.add('glow'); setTimeout(() => box.classList.remove('glow'), 700); return; }
  if (t === 'poster') return openPoster();
  /* Mystica, live (beta): on behind ?mystica while her voice is being connected; ?mystica=preview shows the experience without it */
  if (t === 'vguide' && MYSTICA) { stopMic(); if (document.activeElement) document.activeElement.blur();
    $$('.vgp.up', tour).forEach(v => { v.classList.toggle('up', false); v.setAttribute('aria-hidden', 'true'); });
    window.Mystica && Mystica.open({ preview: MYSTICA === 'preview', token: async () => { const { data } = await client.auth.getSession(); return data.session && data.session.access_token; },
      onSave: () => { toast('Save your answers first, then Mystica is ready for you.'); tourGo(ADS); } }); return; }
  /* “Or talk it through”: a Mystica moment shaped by this step and by what they’ve chosen so far */
  if (t === 'vguide' && window.MysticaMoment) { stopMic(); if (document.activeElement) document.activeElement.blur();
    const re = b.closest('.redit'), f = re ? re.dataset.f : ($('textarea[name=old]', b.closest('.slide') || tour) && b.closest('.slide') && $('textarea[name=old]', b.closest('.slide')) ? 'old' : 'new');
    const ta = re ? $('[name=re]', re) : $(`[name="${f}"]`, tour), k = tourCirc || 1;
    MysticaMoment.open({ mode: re && f === 'new' ? 'bigger' : f, buy: VG_BUY,
      ctx: { pos: k, area: AREAS[k - 1][0] + ': ' + AREAS[k - 1][1], feelings: tourFeel, hopes: $$('[data-tour="okay"].on', tour).map(x => x.dataset.v),
        picked: $$(`.slide.on [data-tour="sug"].on`, tour).map(x => x.dataset.s), current: ta ? ta.value.trim() : '', old: f === 'new' ? tval('old') : '' },
      onUse: text => { if (!ta) return; ta.value = text; grow(ta); ta.dispatchEvent(new Event('input', { bubbles: true }));
        const box = ta.closest('.fbox'); if (box) { box.classList.add('glow'); setTimeout(() => box.classList.remove('glow'), 900); } } });
    return; }
  if (t === 'vguide') { const v = $('.vgp:not(.redit)', tour); v.dataset.ctx = !b.closest('.redit') && b.closest('.slide') && $('textarea[name=old]', b.closest('.slide')) ? 'old' : 'new'; const sc = $('.vg-body', v); if (sc) sc.scrollTop = 0; stopMic(); if (document.activeElement) document.activeElement.blur(); v.setAttribute('aria-hidden', 'false'); requestAnimationFrame(() => v.classList.add('up')); if (window.mmTrack) mmTrack('voice_guide_open'); return; }
  /* the reveal: tap a line to change it or say more; Mystica can help it grow */
  if (t === 'r-edit') { const f = b.dataset.f, v = $('.redit', tour), ta = $('[name="re"]', v); v.dataset.f = f;
    $('.re-k', v).textContent = f === 'old' ? 'Who I’ve been' : 'Who I’m becoming';
    $('.re-h', v).innerHTML = f === 'old' ? 'Say <em>more.</em>' : 'Make it <em>bigger.</em>';
    $('.re-p', v).textContent = f === 'old' ? 'Change it, or keep going. Honour the version of you that got you here.' : 'Change it, or keep going. The more clearly you see it, the more real it becomes.';
    $('.redit .vg-btn', tour).hidden = f === 'old';
    ta.value = tval(f); ta.placeholder = f === 'old' ? 'I’ve been someone who…' : 'I’m becoming someone who…';
    v.setAttribute('aria-hidden', 'false'); requestAnimationFrame(() => v.classList.add('up')); return; }
  if (t === 're-close' || t === 're-save') { const v = $('.redit', tour), f = v.dataset.f; stopMic(); if (document.activeElement) document.activeElement.blur();
    if (t === 're-save') { const nv = $('[name="re"]', v).value.trim(), src = $(`[name="${f}"]`, tour);
      if (nv && src) { src.value = nv; softText($(f === 'old' ? '.r-old' : '.r-new', tour), one(nv)); } }
    v.classList.remove('up'); v.setAttribute('aria-hidden', 'true'); return; }
  if (t === 'foot-next') { const own = $(`.slide[data-i="${tourAt}"] .infoot`, tour); if (own) own.click(); return; }
  if (t === 'of-close') { const v = $('.offer', tour); v.classList.remove('up'); v.setAttribute('aria-hidden', 'true'); return; }
  if (t === 'vg-close') { const v = $('.vgp:not(.redit)', tour); v.classList.remove('up'); v.setAttribute('aria-hidden', 'true'); return; }
  if (t === 'of-buy') { if (window.mmTrack) mmTrack('offer_claim_click'); return; }
  if (t === 'vg-buy') { if (window.mmTrack) mmTrack('voice_guide_preorder_click'); return; }
  if (t === 'p-next') return paintPoster(true);
  if (t === 'p-close') return closePoster();
  /* the welcome frames are walked one by one: Next, and on the last frame it turns into Get started */
  if (t === 'wnext') { if (tourAt < ADS - 1) return tourGo(tourAt + 1); stopMic(); return tourGo(ADS); }
  if (t === 'signin') { stopMic(); tourFrom = tourAt; return tourGo(tourLast() + 1); }
  if (t === 'signback') return tourGo(tourFrom);   // back to the frame they came from, not the first one
  if (t === 'go') return tourGo(+b.dataset.i);
  if (t === 'done') return closeTour();
  if (t === 'want') { $$('.want', tour).forEach(x => x.classList.toggle('on', x === b)); const ta = $('[name="want"]', tour); ta.value = b.textContent; grow(ta); ta.closest('.fbox').classList.add('glow'); setTimeout(() => ta.closest('.fbox').classList.remove('glow'), 900); return; }
  if (t === 'clar') { tourClar = b.dataset.v; $$('[data-tour="clar"]', tour).forEach(x => x.classList.toggle('on', x === b)); stopMic(); return setTimeout(() => tourGo(flowPath()[2]), 260); }
  if (t === 'circ') { tourCirc = +b.dataset.pos; $$('[data-tour="circ"]', tour).forEach(x => x.classList.toggle('on', x === b)); return setTimeout(() => tourGo(ADS + 9), 260); }
  if (t === 'hero') { const k = b.dataset.k, at = heroPick.indexOf(k);
    if (at >= 0) heroPick.splice(at, 1); else if (heroPick.length < 3) heroPick.push(k); else { b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope');
      $$('.hpill', tour).forEach(x => { x.classList.remove('nudge'); void x.offsetWidth; x.classList.add('nudge'); }); return heroCount(true); }
    b.classList.toggle('on', heroPick.includes(k)); qualPick = qualPick.filter(q => heroPick.some(h => heroBy(h)[3].includes(q))); return paintPills(); }
  if (t === 'unhero') { heroPick = heroPick.filter(k => k !== b.dataset.k); $$('.hface', tour).forEach(x => x.classList.toggle('on', heroPick.includes(x.dataset.k))); qualPick = qualPick.filter(q => heroPick.some(h => heroBy(h)[3].includes(q))); return paintPills(); }
  if (t === 'dcat') { const k = b.dataset.k, at = dCats.indexOf(k); if (at >= 0) dCats.splice(at, 1); else dCats.push(k);
    b.classList.toggle('on', at < 0); dPicks = dPicks.filter(d => dCats.some(c => INTERESTS[c][2].some(x => x[1] === d))); return dreamNext(); }
  if (t === 'dopt') { const d = b.dataset.d, at = dPicks.indexOf(d); if (at >= 0) dPicks.splice(at, 1); else dPicks.push(d); b.classList.toggle('on', at < 0); return dreamNext(); }
  if (t === 'dnext') { if (b.disabled) return; if (dPh < 2) return dreamShow(dPh + 1); stopMic(); return tourGo(flowPath()[3]); }
  if (t === 'dback') { if (dPh > 0) return dreamShow(dPh - 1); return tourGo(flowPath()[1]); }
  if (t === 'roll') { heroDeal(); return paintHeroes(true); }
  if (t === 'qual') { const q = b.dataset.q, at = qualPick.indexOf(q); if (at >= 0) qualPick.splice(at, 1); else if (qualPick.length < 5) qualPick.push(q); return paintQualCount(); }
  if (t === 'int') { tourInt = b.dataset.i; tourCirc = INTERESTS[tourInt][1]; $$('[data-tour="int"]', tour).forEach(x => x.classList.toggle('on', x === b)); return setTimeout(() => tourGo(ADS + 7), 260); }
  if (t === 'dream') { tourDream = b.dataset.d; $$('[data-tour="dream"]', tour).forEach(x => x.classList.toggle('on', x === b)); return setTimeout(() => tourGo(ADS + 9), 260); }
  if (t === 'f-back') { stopMic(); const pa = flowPath(), k = pa.indexOf(tourAt); return tourGo(k > 0 ? pa[k - 1] : tourAt - 1); }
  if (t === 'f-next') { const el = b.dataset.need ? $(`[name="${b.dataset.need}"]`, tour) : null;
    if (el && !one(el.value)) { const box = el.closest('.fbox'); box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); return; }
    stopMic(); if (document.activeElement) document.activeElement.blur(); const pa = flowPath(), k = pa.indexOf(tourAt); return tourGo(k >= 0 && k < pa.length - 1 ? pa[k + 1] : tourAt + 1); }
  if (t === 'f-save') { b.disabled = true; const f = tourAnswers(); await plantSelf(f).catch(() => null); closeTour(); S.tab = 'lake'; S.circle = f.circle; render(); toast('Your first circle is in your lake.'); }
});
tour.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, email = f.email.value.trim(), back = f.classList.contains('signForm'), noteEl = f.querySelector('.micnote');
  if (f.classList.contains('vg-form')) { const bx = f.querySelector('.fbox');
    if (!/^\S+@\S+\.\S+$/.test(email)) { bx.classList.remove('shake'); void bx.offsetWidth; bx.classList.add('shake'); bx.style.borderColor = 'var(--pink)'; softText(noteEl, 'That email doesn’t look quite right.'); return; }
    const d = new FormData(); d.append('email_address', email); d.append('fields[signup_source]', 'mm_voice_guide_waitlist'); const url = 'https://app.kit.com/forms/10309781/subscriptions';
    fetch(url, { method: 'POST', headers: { Accept: 'application/json' }, body: d }).catch(() => fetch(url, { method: 'POST', mode: 'no-cors', body: d })).catch(() => {});
    setHtml(f, `<p class="f-sent">You’re on the list. We’ll email ${esc(email)} when Mystica arrives.</p>`); return; }
  const note = { set textContent(t) { softText(noteEl, t); } };
  if (!/^\S+@\S+\.\S+$/.test(email)) { const b = f.querySelector('.fbox'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); b.style.borderColor = 'var(--pink)'; note.textContent = 'That email doesn’t look quite right.'; return; }
  const btn = f.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'Sending…';
  const first = back ? { want: '', b: '', a: '', lake: '', circle: 1 } : tourAnswers(); if (!back) firstSet({ ...first, at: Date.now() });
  if (!back && f.mini && f.mini.checked) { const d = new FormData(); d.append('email_address', email); d.append('fields[signup_source]', 'mm_app_welcome'); const url = 'https://app.kit.com/forms/10309781/subscriptions';
    fetch(url, { method: 'POST', headers: { Accept: 'application/json' }, body: d }).catch(() => fetch(url, { method: 'POST', mode: 'no-cors', body: d })).catch(() => {}); }
  const { error } = await client.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname, data: { mm_first: { want: one(first.want), b: one(first.b), a: one(first.a), lake: one(first.lake || ''), old: one(first.old || ''), new: one(first.new || ''), circle: first.circle || 1 } } } });
  btn.disabled = false;
  if (error) { btn.textContent = back ? 'Send my link' : 'Save and step in'; note.textContent = 'Couldn’t send it. ' + error.message; return; }
  f.outerHTML = back ? `<p class="f-sent">Your link is on its way to ${esc(email)}. Open it on this phone and you’ll arrive in your lake.</p>` : `<p class="f-sent">Your link is on its way to ${esc(email)}. Open it on this phone, and who you’re becoming will be waiting in your lake.</p>`;
  if (NUX) { const sent = $('.f-sent', tour); if (sent) sent.insertAdjacentHTML('afterend', nuxLink(email)); }
  { const ft = $('.tour-foot', tour); if (ft && !back) { footFor(ft); const sl = $('.slide.on', tour); softHtml(sl && $('h1', sl), 'Check <em>your email.</em>'); } }   // the link is sent: no button left to press, so the paper foot steps away and the note stands alone
  /* the offer comes only after they’ve felt what Mystica gives them. If they haven’t talked with her yet, the wait for
     their email becomes the invitation: make who they’re becoming even bigger, with her */
  const showOffer = (ms = 1600) => setTimeout(() => { const v = $('.offer', tour); if (!v) return; v.setAttribute('aria-hidden', 'false'); v.classList.add('up'); if (window.mmTrack) mmTrack('offer_shown'); }, ms);
  if (!back && window.MysticaMoment && !MysticaMoment.met()) {
    const sent = $('.f-sent', tour), nw = one(tval('new'));
    if (sent && nw) { sent.insertAdjacentHTML('afterend', `<button type="button" class="mm-wait" data-tour="mm-wait"><i class="mm-wait-orb" aria-hidden="true"></i><span><b>While you wait, dream it bigger</b><small>Two minutes with Mystica, our guide</small></span></button>`);
      $('.mm-wait', tour).addEventListener('click', () => { if (window.mmTrack) mmTrack('mm_wait_open');
        MysticaMoment.open({ mode: 'bigger', buy: VG_BUY, ctx: { pos: tourCirc || 1, area: AREAS[(tourCirc || 1) - 1][0] + ': ' + AREAS[(tourCirc || 1) - 1][1], feelings: tourFeel, hopes: [], picked: [], current: nw, old: one(tval('old')) },
          onUse: text => { const ta = $('[name=new]', tour); if (ta) ta.value = text; },
          onClose: ({ met }) => { if (met) showOffer(500); } }); }); }
  } else if (!back) showOffer();
});
/* swipe up on the paper at the foot of the first frame (or tap it): a quote poster rises; swipe it down to put it away */
(() => { let y0 = null, inP = null, dy = 0, top0 = 0;
  const sc = el => el.closest('.vg-body') && el.closest('.vg-body').scrollHeight > el.closest('.vg-body').clientHeight ? el.closest('.vg-body') : el.closest('.qp-in');
  /* any sheet that rose (a quote, Mystica, the edit sheet, the offer) follows the finger down and closes past a short pull */
  tour.addEventListener('touchstart', e => { inP = e.target.closest('.qposter.up'); dy = 0;
    const box = inP && sc(e.target); top0 = box ? box.scrollTop : 0;
    y0 = e.target.closest('.tour-foot') || inP ? e.touches[0].clientY : null;
    if (inP && e.target.closest('textarea')) y0 = null; }, { passive: true });
  tour.addEventListener('touchmove', e => { if (y0 == null || !inP || top0 > 0) return; dy = Math.max(0, e.touches[0].clientY - y0);
    const card = $('.qp-in', inP); if (card) { card.style.transition = 'none'; card.style.transform = dy ? `translateY(${dy * .9}px)` : ''; } }, { passive: true });
  tour.addEventListener('touchend', e => { if (y0 == null) return; const d = e.changedTouches[0].clientY - y0, box = inP; y0 = null;
    if (!box) { if (d < -24) openPoster(); return; }
    const card = $('.qp-in', box); if (card) { card.style.transition = ''; card.style.transform = ''; }
    if (top0 > 0 || d < 70) return;
    const x = $('[data-tour=vg-close],[data-tour=re-close],[data-tour=of-close]', box);
    if (x) x.click(); else closePoster(); }, { passive: true });
})();
let tourSwiped = false;   /* a swipe that starts on the story card moves the frames, and doesn’t open the story */
/* swiping the welcome: the words follow the finger and fade, while the next frame dissolves in underneath, all drawn once per frame */
(() => { let x0 = null, y0 = 0, dx = 0, raf = 0, nb = null, lock = '';
  const W = () => tour.clientWidth || 390;
  const cur = () => $(`.slide[data-i="${tourAt}"]`, tour);
  const paint = () => { raf = 0; const s = cur(); if (!s) return;
    const dir = dx < 0 ? 1 : -1, k = tourAt + dir, edge = k < 0 || k > ADS - 1, p = Math.min(1, Math.abs(dx) / (W() * .8));
    const n = edge ? null : $(`.slide[data-i="${k}"]`, tour);
    if (nb && nb !== n) { nb.classList.remove('peek'); nb.style.removeProperty('--p'); nb.style.removeProperty('--side'); }
    nb = n; const mv = dx * (edge ? .25 : .85);
    s.classList.add('drag'); s.style.setProperty('--dx', mv + 'px'); s.style.setProperty('--p', edge ? 0 : p);
    placeSheet(sheetX(tourAt) - mv, true);
    if (n) { n.classList.add('peek'); n.style.setProperty('--p', p); n.style.setProperty('--side', dir); n.style.setProperty('--px', ((dir * W() + mv) * 1.15).toFixed(1) + 'px'); } };
  const clear = cancel => { const s = cur(); if (s) { s.classList.remove('drag'); s.style.removeProperty('--dx'); s.style.removeProperty('--p'); }
    placeSheet(sheetX(tourAt));
    if (nb) { const n = nb; nb = null; n.classList.remove('peek'); if (cancel) { n.classList.add('unpeek'); setTimeout(() => n.classList.remove('unpeek'), 450); } n.style.removeProperty('--p'); n.style.removeProperty('--side'); n.style.removeProperty('--px'); } };
  tour.addEventListener('touchstart', e => { tourSwiped = false; lock = ''; dx = 0;
    x0 = null; y0 = e.touches[0].clientY; }, { passive: true });   // the welcome is guided now: each step moves on with its own buttons
  tour.addEventListener('touchmove', e => { if (x0 == null) return; const t = e.touches[0], ddx = t.clientX - x0, ddy = t.clientY - y0;
    if (!lock) { if (Math.abs(ddx) < 6 && Math.abs(ddy) < 6) return; lock = Math.abs(ddx) > Math.abs(ddy) ? 'x' : 'y'; }
    if (lock !== 'x') return;
    dx = ddx; if (Math.abs(dx) > 8) tourSwiped = true; if (!raf) raf = requestAnimationFrame(paint); }, { passive: true });
  tour.addEventListener('touchcancel', () => { x0 = null; cancelAnimationFrame(raf); raf = 0; clear(true); }, { passive: true });
  tour.addEventListener('touchend', () => { if (x0 == null) return; x0 = null; cancelAnimationFrame(raf); raf = 0;
    const go = lock === 'x' && Math.abs(dx) > 50, k = tourAt + (dx < 0 ? 1 : -1), ok = go && k >= 0 && k <= ADS - 1;
    clear(!ok); if (ok) tourGo(k); }, { passive: true });
})();

/* ---------- start ---------- */
const qs = new URLSearchParams(location.search);
/* the first arrival: hold the wordmark until fonts and pictures are in, then lift it away and let the lake rise in, in order */
const BOOT_IMGS = ['img/lake.webp','img/w-ease.webp','img/w-trees.webp','img/w-today.webp', 'img/grain-paper.svg', 'img/torn-b.svg', 'img/torn-t.svg', 'img/lens.png', ...['lake', 'river', 'today', 'drops', 'seeds'].map(n => `img/nav-${n}.png`)];
const pics = () => Promise.all(BOOT_IMGS.map(src => new Promise(ok => { const i = new Image(); i.onload = i.onerror = () => (i.decode ? i.decode().catch(() => {}).then(ok) : ok()); i.src = src; })));
const settle = (p, ms) => Promise.race([p, new Promise(ok => setTimeout(ok, ms))]);
const assets = settle(Promise.all([document.fonts ? document.fonts.ready : null, pics()]), 3500);
let booted = false;
async function reveal(work) {
  if (booted) return work && work();
  booted = true;
  /* the loader is already on the page in its own layer: never move it, or its rings restart mid-swell */
  const html = document.documentElement, boot = document.getElementById('boot') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'boot' }));
  if (!boot.querySelector('.loading')) { const ld = app.querySelector('.loading'); if (ld) boot.appendChild(ld); }
  html.classList.add('booting', 'boot-in'); document.getElementById('hdr').classList.add('calm');
  await assets;
  if (work) await work();
  await new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok)));
  html.classList.remove('booting'); boot.classList.add('gone'); tintTo(TINT.base, 900);
  /* hand over without replaying anything: the page’s own entrance already happened under the boot one */
  setTimeout(() => { boot.remove(); $$('#app > .view').forEach(n => n.classList.remove('view')); html.classList.remove('boot-in'); }, 1900);
}
async function start() {
  if (!document.querySelector('.loading')) app.innerHTML = '<div class="loading"><div class="lring"><i></i><i></i><i></i><i></i><i></i></div><p>Mystic <b>Method</b></p></div>';
  if (qs.has('demo')) { store = demoStore(); await reload(); await reveal(() => render()); if (qs.has('tour')) openTour(true); kumHandoff(); return; }
  client = supabase.createClient(SB_URL, SB_KEY, { auth: { flowType: 'implicit', persistSession: true, detectSessionInUrl: true } });
  let started = false;
  const onSession = async session => {
    if (!session) { if (S.user) return; let g = false; try { g = localStorage.getItem(GUEST_KEY) === '1'; } catch (e) {}
      if (g && !qs.has('door') && !qs.has('share')) { store = guestStore(); await reload(); await reveal(() => render()); return; }
      store = null; await reveal(() => { app.innerHTML = ''; doorOpen(); }); return; }
    if (started && S.user && S.user.id === session.user.id) return;
    started = true; S.user = session.user; store = session.user.nux ? guestStore('mm-v2-nux-acct', 'nux') : supaStore(client); window.__mmSigned = true; track('signed_in');
    if (location.hash.includes('access_token')) history.replaceState(null, '', location.pathname + location.search);
    try { await reload(); } catch (e) { console.error(e); await reveal(() => { app.innerHTML = '<div class="loading"><p>Couldn’t load your lake. Pull down to try again.</p></div>'; }); return; }
    if (!tour.hidden && !tourSigned) closeTour();
    doorClose(); howClose(); sharedLoad();
    { const n = await guestImport().catch(() => 0); if (n) setTimeout(() => toast('What you made on this phone is in your account now.'), 1200); }
    await reveal(async () => { render(); await settle(loadAvatar(), 1500); }); if (qs.has('tour')) openTour(true);
    kumHandoff();   // what came back from Kūm with Mystica (v1.93.7)
    const f = firstGet() || (session.user.user_metadata || {}).mm_first;
    if (f && (f.new || f.old)) { try { const ci = await plantSelf(f); if (ci) { S.tab = 'lake'; S.circle = +f.circle || 1; render(); toast('Who you’re becoming is in your lake.'); } } catch (e) { console.error(e); } }
    else if (f && f.want && !S.currents.length) { try { const c = await plantFirst(f); if (c) { openCurrent(c.id); toast('Your first current is flowing.'); } } catch (e) { console.error(e); } }
    else if (f) firstSet(null);
    if (!session.user.nux && (session.user.user_metadata || {}).mm_first) client.auth.updateUser({ data: { mm_first: null } }).catch(() => {});   // their words live only in their own rows
  };
  if (NUX && MMNux.user()) { onSession({ user: MMNux.user() }); return; }   // the pretend account, kept only in the sandbox
  client.auth.onAuthStateChange((_e, s) => setTimeout(() => onSession(s), 0));
}
/* arriving from the journey page’s third step: a full-screen word that echoes the card, then the welcome */
if (['visionary', 'artist'].includes(qs.get('from'))) {
  const o = document.createElement('div'); o.className = 'arrive';
  o.innerHTML = `<div class="arrive-in"><small>Step three</small><h1>Being the visionary you <em>came here to be</em></h1>
    <p>starts with getting clear on what you actually want.</p>
    <div class="btns"><button class="btn" type="button" data-arrive="back">Back</button><button class="btn primary" type="button" data-arrive="go">Begin</button></div></div>`;
  document.body.appendChild(o); requestAnimationFrame(() => o.classList.add('on'));
  o.addEventListener('click', e => { const b = e.target.closest('[data-arrive]'); if (!b) return;
    if (b.dataset.arrive === 'back') { if (history.length > 1) history.back(); else location.href = 'https://midlife-mystic.com/'; return; }
    o.classList.remove('on'); setTimeout(() => o.remove(), 700); });
}
/* ---------- Talk it through: Mystica, the companion on every screen ----------
   One button, always there: top right on the welcome and the circle journey (level with Back), bottom left in the app.
   It opens her drawer. One conversation travels everywhere and is kept: on this phone always, and in their account once
   they’ve signed in. She knows the screen they’re on and what they’ve shared, so she can help with what’s in front of them.
   Each screen gives her an opening question and three easy answers (talkScreen below). */
const TALK_KEY = 'mm-talk';
const TALK = (() => { try { const t = JSON.parse(localStorage.getItem(TALK_KEY) || 'null'); if (t && Array.isArray(t.msgs)) return { ...t, ai: true }; } catch (e) {} return {}; })();
let talkRemote = null, talkSaveT = 0;
function talkKeep(th) {
  const keep = { msgs: (th.msgs || []).slice(-80), turns: th.turns || 0, step: th.step || null, saveAsked: !!th.saveAsked };
  try { localStorage.setItem(TALK_KEY, JSON.stringify(keep)); } catch (e) {}
  if (!S.user || !client) return;
  clearTimeout(talkSaveT); talkSaveT = setTimeout(() => client.from('mystica_threads').upsert({ user_id: S.user.id, msgs: keep.msgs, updated_at: nowIso() }).then(() => {}, () => {}), 900);
}
/* signed in: the longer of the two conversations wins, so nothing is lost moving between phones */
async function talkLoad() {
  if (!S.user || !client || talkRemote === S.user.id) return; talkRemote = S.user.id;
  /* an admin reset (Meadow admin) starts her fresh on this phone too: her free minutes are offered again, the conversation starts over */
  if (window.MysticaCore && MysticaCore.balance.sync) await MysticaCore.balance.sync(() => {
    Object.assign(TALK, { msgs: [], turns: 0, step: null, saveAsked: false }); try { localStorage.removeItem(TALK_KEY); } catch (e) {} track('talk_reset', {}); });
  try { const { data } = await client.from('mystica_threads').select('msgs').eq('user_id', S.user.id).maybeSingle();
    const far = (data && Array.isArray(data.msgs)) ? data.msgs : [];
    if (far.length > (TALK.msgs || []).length) { TALK.msgs = far; TALK.turns = far.filter(m => m.role === 'user').length; TALK.saveAsked = true; talkKeep(TALK); }
    else if ((TALK.msgs || []).length) talkKeep(TALK);
  } catch (e) {}
}
/* what she knows about them: their own words from the welcome, and their lake once they’re in */
function talkKnown() {
  const k = [];
  if (!tour.hidden) {
    const feel = tourFeel.filter(f => f !== 'Not sure'); if (feel.length) k.push('How they feel today: ' + feel.join(', ') + '.');
    else if (tourFeel.includes('Not sure')) k.push('They weren’t sure how they feel today.');
    const work = $$('[data-tour="okay"].on', tour).map(x => x.dataset.v); if (work.length) k.push('What’s working for them, even a little: ' + work.join(', ') + '.');
    [1, 2, 3, 4, 5].forEach(c => { const g = tval('goal' + c); if (g) k.push(`A goal in ${CIRC_SHORT[c - 1].toLowerCase()}: “${g}”.`); });
    if (tval('old')) k.push(`Who they’ve been: “${one(tval('old'))}”.`); if (tval('new')) k.push(`Who they’re becoming: “${one(tval('new'))}”.`);
  }
  if (store && S.circles) {
    S.circles.forEach(c => { const n = CIRC_SHORT[c.position - 1].toLowerCase();
      if ((c.vision_lake || '').trim()) k.push(`Who they’re becoming in ${n}: “${one(c.vision_lake)}”.`);
      if ((c.old_self || '').trim()) k.push(`Who they’ve been in ${n}: “${one(c.old_self)}”.`); });
    (S.currents || []).filter(x => x.status === 'active').slice(0, 5).forEach(x => k.push(`Something they’re working toward: “${x.title}”.`));
  }
  return k.slice(0, 16);
}
/* the screen they’re on: what it’s for, her opening question, three easy answers, and where her words can go */
function talkScreen() {
  const cf = $('.cflow'); if (cf && cf._talk) return cf._talk();
  const fill = name => text => { const ta = $(`[name="${name}"]`, tour); if (!ta) return; ta.value = text; grow(ta); const bx = ta.closest('.fbox'); if (bx) { bx.classList.add('glow'); setTimeout(() => bx.classList.remove('glow'), 900); } };
  if (!tour.hidden) {
    const sl = $('.slide.on', tour), h = sl && $('h1', sl) ? $('h1', sl).textContent.trim() : '';
    const T = {
      /* opened from a step, she meets them where they are and offers help with it, never repeating the question on the screen (drafts) */
      0: { key: tourFeel.length ? 't-feel+' : 't-feel', label: 'How you feel', screen: 'the first screen of the welcome, asking how they feel right now, with feelings to tap.' + (tourFeel.length ? ' They tapped: ' + tourFeel.join(', ') + '.' : ''),
        prompt: tourFeel.length ? `${(tourFeel.length ? tourFeel.slice(0, 3).join(', ').toLowerCase() : '').replace(/^./, x => x.toUpperCase())}. Thank you for telling me. Want to say a little more about it?` : 'If none of those words quite fit, tell me in your own. What’s here for you?',
        opts: tourFeel.length ? ['Yes, let’s talk', 'It’s a lot right now', 'That about covers it'] : ['It’s hard to name', 'A bit of everything', 'I’m just tired'] },
      1: { key: 't-work', label: 'What’s working', screen: 'a screen asking what’s working in their life right now, even a little (themselves, the people they love, something they’re creating, making a difference, their purpose).', prompt: 'Even a small thing counts here. Want help spotting what’s working?', opts: ['Yes, help me look', 'Someone who’s there for me', 'It’s hard to see right now'] },
      2: { key: 't-circles', label: 'Your circles', screen: 'a screen showing their life in 5 circles (me, my relationships, my work in the world, what I leave behind, why I’m here), where they can add a goal to any circle.', prompt: 'Not sure which circle to start with? I can help you choose.', opts: ['Help me choose', 'I know which one', 'Tell me about the circles'] },
      3: { key: 't-five', label: 'The 5 circles', screen: 'a screen explaining that the app helps them grow a vision for all 5 circles of their life together.', prompt: 'All five grow together, like rings on a lake. Which one’s been asking for you lately?', opts: ['Me, honestly', 'The people I love', 'My work'] },
      4: { key: 't-old', label: 'Who you’ve been', screen: 'a screen asking who they’ve been: how the old them showed up.', form: 'past tense, starting with “I used to”', fill: fill('old'), prompt: 'This one can be tender. Want to find the words together?', opts: ['Yes, help me', 'I know, it’s just hard to write', 'Where do I start?'] },
      5: { key: 't-new', label: 'Who you’re becoming', screen: 'a screen asking who they’re becoming, said as if it’s already true.', form: 'present tense, as if it’s already true, starting with “I’m”', fill: fill('new'), prompt: 'Let’s dream it out loud. I’ll help you say it as if it’s already true.', opts: ['Yes, let’s', 'I’m not sure what I want', 'It feels too big'] },
      6: { key: 't-reveal', label: 'Who you’re becoming', screen: 'a screen showing who they’ve been beside who they’re becoming, in their own words.', prompt: 'Look at that. How does it feel, seeing them side by side?', opts: ['I’ve come further than I thought', 'It feels possible', 'It feels far away'] },
    }[tourAt];
    return T || { key: 't-save', label: 'Saving your words', screen: 'a screen where they can save what they wrote and sign in with just their email.', prompt: 'Your words are safe with me. Anything you’d like to know before you save them?', opts: ['Is it private?', 'Why my email?', 'I’m ready'] };
  }
  const c = S.circle ? circle(S.circle) : null, n = c ? CIRC_SHORT[c.position - 1].toLowerCase() : '';
  if (S.tab === 'lake' && c && !named(c.position)) return { key: 'a-empty' + c.position, label: cname(c.position),
    screen: `their lake, on the circle about ${n}, which they haven’t put into words yet. Help them find who they are becoming ${CIRC_ASK[c.position - 1]}, then offer it back as one sentence they can keep. Your first question here was “${CIRC_Q[c.position - 1][0]}”; once they answer it, your next question is simply “${CIRC_Q[c.position - 1][2]}” (in your own words, about what they said).`,
    form: 'present tense, as if it’s already true, starting with “I’m”', prompt: CIRC_Q[c.position - 1][0], opts: CIRC_Q[c.position - 1][1], next: CIRC_Q[c.position - 1][2],
    fill: async text => { try { await patch('circles', c, { vision_lake: one(text), updated_at: nowIso() }); if (S.tab === 'lake') crossfade($('#lakecap'), `<div class="cap-l">${capHtml()}</div>`); toast('Saved to ' + cname(c.position) + '.'); } catch (e) { console.error(e); toast('Couldn’t save that. Try again in a moment.'); } } };
  return {
    lake: { key: 'a-lake' + (S.circle || ''), label: c ? cname(c.position) : 'Your lake', screen: c ? `their lake, looking at the circle about ${n}: who they’ve been and who they’re becoming there.` : 'their lake: the 5 circles of their life.', prompt: c ? `What’s going well ${CIRC_IN[c.position - 1]} right now?` : 'What’s going well in your life right now?', opts: ['A few things, actually', 'Not much, honestly', 'One small thing'] },
    river: { key: 'a-river', label: 'Your river', screen: 'their river: the things they’re working toward, from where they are to where they want to be.', prompt: 'Which one of these matters most to you right now?', opts: ['The one I keep putting off', 'The one that excites me', 'I’m not sure anymore'] },
    today: { key: 'a-today', label: 'Today', screen: 'their today screen: what they’re focusing on today.', prompt: 'What would make today a good day?', opts: ['Getting one thing done', 'Feeling calm', 'Being kind to myself'] },
    drops: { key: 'a-drops', label: 'Your drops', screen: 'their drops: small next steps toward what they want.', prompt: 'What’s one small step you could take today?', opts: ['Something easy', 'The one I’ve been avoiding', 'I don’t know where to start'] },
    ripples: { key: 'a-trees', label: 'Your trees', screen: 'their trees: what’s growing from what they’ve done.', prompt: 'What’s something you’re proud of lately?', opts: ['That I kept going', 'Something small', 'It’s hard to say'] },
  }[S.tab] || { key: 'a-app', label: 'The Mystic Method', screen: 'the Mystic Method app.', prompt: 'What’s on your mind right now?', opts: ['How I’m feeling', 'Something I want', 'Something that’s hard'] };
}
/* her minutes, the free-minutes offer, $5 for 25 and her clock all live in the shared Mystica core (mystica-core/core.js):
   the same balance as the builder page. Here the app passes only who’s signed in, the screen, and what “on my own” does. */
if (window.MysticaCore) MysticaCore.setup({ who: () => ({ user: S.user, client }) });
function openTalk() {
  const timed = (S.user && tour.hidden) || qs.has('gate');   // her time counts in the app; the welcome stays as it is
  const pos = S.tab === 'lake' && S.circle && !named(S.circle) ? S.circle : 0;
  if (!window.MysticaCore) { if ($('.fiveflow')) return $('.fiveflow')._self(); if (pos) pos === 1 ? fiveFlow() : circleFlow(pos); return; }
  const ff = $('.fiveflow');
  return MysticaCore.talk({ timed, key: talkScreen().key, open: openTalkNow, self: ff ? ff._self : pos === 1 ? () => fiveFlow() : pos ? () => circleFlow(pos) : null });
}
const metHer = () => { try { return !!S.user || !!localStorage.getItem('mm-met-mystica') || !!localStorage.getItem('mm-talk'); } catch (e) { return !!S.user; } };
function openTalkNow() {
  if (!window.MysticaCore) return; const scr = talkScreen();
  track('talk_open', { screen: scr.key, resumed: !!(TALK.msgs && TALK.msgs.length) });
  MysticaCore.open({ mode: 'talk', thread: TALK, step: scr, met: metHer(), buy: VG_BUY, signed: !!S.user, ctx: { pos: S.circle || tourCirc || 1 },
    getCtx: () => { const s2 = talkScreen(); return { screen: s2.screen, step: { q: s2.q || (($('.slide.on h1', $('.cflow') || tour) || {}).innerText || '').replace(/\s+/g, ' '), form: s2.form || '' }, known: talkKnown(), answers: s2.answers || {} }; },
    onUse: scr.fill || null, onChange: talkKeep,
    onSave: async email => { if (!client) return { error: 'Not connected right now.' };
      const first = !tour.hidden ? tourAnswers() : null; if (first) firstSet({ ...first, at: Date.now() });
      const { error } = await client.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname, data: first ? { mm_first: { want: '', b: '', a: '', lake: '', old: one(first.old || ''), new: one(first.new || ''), circle: first.circle || 1 } } : {} } });
      return error ? { error: error.message } : { ok: true }; } });
}
/* ---------- v1.93.7: Kūm with Mystica, in the app, for a goal ----------
   Kūm lives beside the app (kum/, same site). Nothing travels in an address: going in, “Take me through Kūm” (her Update on the
   lake’s card) or “Find one with Kūm” (a circle with no goals yet) leaves the goal’s words so far in sessionStorage mm-kum-in
   ({ v: 2, current, circle, goal, river, was, lake, aramuk, next }; no current: Kūm starts fresh) and opens kum/. Coming back,
   Kūm leaves what came through in mm-kum-handoff ({ v: 2, src: 'kum-app', …, next, at }); once they’re in, a gentle sheet with her
   face offers to save it: each new understanding replaces the same field on the goal, empty ones are skipped so nothing is wiped,
   and the intuitive next action becomes the goal’s next step (a drop on that current, like every step), with its own tick.
   The words on the sheet are drafts for Mystic */
const KUM_IN = 'mm-kum-in', KUM_BACK = 'mm-kum-handoff';
const cut240 = t => one(String(t || '')).slice(0, 240);
/* v1.93.12: “Start fresh in this slot”: Kūm from its very beginning, with nothing filled in; nothing changes here until they save
   what came through, and then this same goal (its id, circle and place) becomes the new one. Closing Kūm or “Not now” leaves it as it was */
let kumFresh = null;
function freshAsk(g) {
  if (!g) return; const pos = (g.circles || [])[0] || S.circle || 1;
  openSheet(`<p class="eyebrow">${esc(cname(pos))} · #${g.goal_rank || 1}</p><h2>Start over with a new goal here?</h2>
    <p class="lede">When you save in Kūm, this goal is replaced.</p>${btns('Start fresh')}`.replace('data-act="close">Cancel', 'data-act="close">Keep it'), () => {   // drafts for Mystic
    kumFresh = { id: g.id, pos, rank: g.goal_rank || 1 };
    try { sessionStorage.setItem(KUM_IN, JSON.stringify({ v: 2, circle: pos, rank: kumFresh.rank, fresh: true, currentId: g.id })); } catch (e) {}
    track('kum_open', { circle: pos, fresh: true });
    setTimeout(kumOpen, 0); return true; });
}
function kumGo(id, pos, rank) {
  kumFresh = null;
  const g = id ? byId(id) : null; pos = +pos || (g && (g.circles || [])[0]) || S.circle || 1;
  /* no goal (an empty circle’s Update, an empty place in the #1 ⌄ list, “Or find it with Kūm”): Kūm from its beginning, to define the
     goal for that place (#rank, or the first free one); saving creates it there (v1.94.1) */
  if (!g) { if (!(+rank > 0)) { rank = 1; while (goalsOf(pos).some(c => c.goal_rank === rank)) rank++; }
    try { sessionStorage.setItem(KUM_IN, JSON.stringify({ v: 2, circle: pos, rank: +rank, fresh: true })); } catch (e) {}
    track('kum_open', { circle: pos, has_goal: false, rank: +rank }); return kumOpen(); }
  const w = g ? wasView(g, pos) : {};
  const d = { v: 2, current: g ? g.id : '', circle: pos, rank: g && g.goal_rank != null ? g.goal_rank : null, goal: cut240(g && g.title),   // v1.94.4: its own place, so Kūm says “My #2 goal” river: cut240(g && g.b_river), was: cut240(g && (g.a_river || wasText(w))),
    lake: cut240(g && g.b_lake), aramuk: cut240(g && g.a_lake), next: cut240(g && (dropsOf(g.id)[0] || {}).title) };
  try { sessionStorage.setItem(KUM_IN, JSON.stringify(d)); } catch (e) {}
  track('kum_open', { circle: pos, has_goal: !!g });
  kumOpen();
}
/* v1.93.10: Kūm opens over the app, presented the way Mystica’s drawer is (it rises from the bottom with its rounded top, the app dimmed
   behind; pull it down by its top, the phone’s Back, Escape or Close put it away), so the app never reloads. kum/ calls
   parent.MMKum.done(handoff) when it has words to save, parent.MMKum.close() from its first screen’s Back */
const kumUrl = () => new URL(/\/stage\/app\//.test(location.pathname) ? '/kum/' : 'kum/', location.origin + location.pathname).href + location.search;   // v1.125: staging has no copy of Kūm, so it uses the live one   // beside this page (stage/app/ too), whatever the <base>; ?demo travels with it
let kumEl = null;
function kumOpen() {
  if (kumEl) return;
  const el = kumEl = document.createElement('div'); el.className = 'mm-moment drawer kum-pres'; el._from = document.activeElement;
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Kūm with Mystica');
  el.innerHTML = `<div class="kp-top" aria-hidden="true"><i class="mc-grip"></i></div>
    <iframe src="${esc(kumUrl())}" allow="autoplay; microphone" title="Kūm"></iframe>`;
  document.body.appendChild(el);
  const html = document.documentElement; html.classList.add('kum-open'); html.classList.remove('kum-closing');
  const fit = () => { const h = vv ? vv.height : innerHeight, d = Math.round(Math.min(56, h * .07)); el.style.top = ((vv ? vv.offsetTop : 0) + d) + 'px'; el.style.height = (h - d) + 'px'; };
  fit(); el._fit = fit; vv && vv.addEventListener('resize', fit);
  /* pull it down by its top to put it away; let go early and it settles back */
  let y0 = null, dy = 0; const top = el.querySelector('.kp-top');
  top.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; dy = 0; }, { passive: true });
  top.addEventListener('touchmove', e => { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); el.style.transition = 'none'; el.style.transform = `translateY(${dy}px)`; }, { passive: true });
  top.addEventListener('touchend', () => { if (y0 == null) return; y0 = null; el.style.transition = ''; if (dy > 90) kumClose(); else el.style.transform = ''; }, { passive: true });
  el._back = window.mmOv ? window.mmOv(() => kumClose()) : null;
  /* Escape still puts it away while Kūm has the keyboard (same origin), unless Kūm handles it first */
  el.querySelector('iframe').addEventListener('load', e => { try { e.target.contentWindow.addEventListener('keydown', k => { if (k.key === 'Escape' && !k.defaultPrevented && kumEl === el) kumClose(); }); } catch (x) {} });
  requestAnimationFrame(() => requestAnimationFrame(() => { el.classList.add('up'); const f = el.querySelector('iframe'); f && f.focus(); }));
}
function kumClose(after) {
  const el = kumEl; if (!el) return; kumEl = null; if (!after) kumFresh = null;
  if (el._back) { const b = el._back; el._back = null; b(); }
  vv && vv.removeEventListener('resize', el._fit);
  const html = document.documentElement; html.classList.add('kum-closing');
  const from = el._from;
  const gone = () => { if (!el.parentNode) return; el.remove(); if (!kumEl) html.classList.remove('kum-open', 'kum-closing');
    if (after) after();
    const back = (from && from.isConnected && from) || $('#lakecap .mya-cta'); back && back.focus && back.focus({ preventScroll: true }); };
  if (CALM()) return gone();
  el.style.transition = ''; el.style.transform = ''; el.classList.remove('up');
  el.addEventListener('transitionend', e => { if (e.target === el && e.propertyName === 'transform') gone(); }); setTimeout(gone, 800);
}
window.MMKum = {
  done(h) { const k = h && typeof h === 'object' ? { ...h, src: 'kum-app' } : null; kumClose(() => k && kumHandoff(k)); },
  close() { kumClose(); }
};
const KUM_ROWS = [['goal', 'Goal', 'title'], ['river', 'Who I am', 'b_river'], ['was', 'Who I was', 'a_river'], ['lake', 'Kumara', 'b_lake'], ['aramuk', 'Aramuk', 'a_lake']];
/* v1.94.4: what came through in Kūm is never lost. Kūm keeps it in localStorage (mm-kum-pending) as soon as its card shows; the
   app clears it only once the save is confirmed, or when they choose to discard it. Until then every load (a refresh, coming
   back later) opens this review again. Saving an existing goal keeps its place: nothing here ever changes a goal_rank */
const KUM_PEND = 'mm-kum-pending';
const kumPend = () => { try { const p = JSON.parse(localStorage.getItem(KUM_PEND) || 'null'); return p && p.v === 2 && !p.saved ? p : null; } catch (e) { return null; } };
const kumPendClear = () => { try { localStorage.removeItem(KUM_PEND); } catch (e) {} };
function kumHandoff(given) {
  let k = given || null; if (!given) try { k = JSON.parse(sessionStorage.getItem(KUM_BACK) || 'null'); sessionStorage.removeItem(KUM_BACK); } catch (e) { console.warn('kum handoff', e); }
  if (!k) { const pd = kumPend(); if (pd) { k = { ...pd, src: 'kum-app' }; track('kum_pending_shown', { circle: +pd.circle || 0 }); } }
  try { sessionStorage.removeItem(KUM_BACK); } catch (e) {}
  if (!k || k.src !== 'kum-app') return;
  const fr = kumFresh && (!k.current || k.current === kumFresh.id) ? kumFresh : null; kumFresh = null;
  if (fr) { k = { ...k, current: fr.id, circle: fr.pos }; }
  /* v1.93.12: what was said aloud in Kūm comes tidied (voice.js’s instant pass: “FrustratedAngry annoyed” → “Frustrated, angry, annoyed.”);
     a goal and a step keep no full stop */
  const neat = (w, bare) => { let t = window.MMVoice ? window.MMVoice.clean(w) : w; if (bare && /[^.]\.$/.test(t) && !/[.!?…]$/.test(w)) t = t.slice(0, -1); return t; };
  const rows = KUM_ROWS.map(([key, lab, f]) => [key, lab, f, neat(one(String(k[key] || '')).slice(0, 600), key === 'goal')]).filter(r => r[3]);
  const next = neat(one(String(k.next || '')).slice(0, 200), true); if (!rows.length && !next) return;
  const g = k.current ? S.currents.find(c => c.id === k.current && isTop(c)) : null, pos = Math.min(5, Math.max(1, +k.circle || (g && (g.circles || [])[0]) || 1));
  if (!g && !rows.some(r => r[0] === 'goal')) rows.unshift(['goal', 'Goal', 'title', 'My goal']);
  if (fr && g && !rows.some(r => r[0] === 'goal')) return toast('Nothing came through for a new goal, so this one stays as it was.');   // draft
  track('kum_back', { circle: pos, found: !!g, n: rows.length, next: !!next });
  const list = `<dl class="kum-list">${rows.map(([, lab, , w]) => `<div><dt>${lab}</dt><dd>${wordWrap(esc(w))}</dd></div>`).join('')}${next ? `<label class="kum-next"><input type="checkbox" name="kumnext" checked><span><b>Next</b>${wordWrap(esc(next))}</span></label>` : ''}</dl>`;
  const head = `<div class="kum-say"><img src="img/mystica-face.webp" alt="Mystica" width="56" height="56"><p>${fr && g ? 'Here’s your new goal.' : 'Here’s what came through in Kūm.'}<small>${fr && g ? `Save it as #${g.goal_rank || fr.rank} in ${esc(cname(pos))}, in place of the old one.` : g ? 'Check it over, then save.' : +k.rank > 0 ? `Check it over, then save it as goal #${+k.rank} in ${esc(cname(pos))}.` : `Check it over, then save it as a new goal in ${esc(cname(pos))}.`}</small></p></div>`;   // draft copy for Mystic: they already chose to save in Kūm, so no question here
  openSheet(`<p class="eyebrow">${esc(cname(pos))} · Kūm with Mystica</p>${head}${list}${btns('Save to my goal')}<button class="g-fresh" type="button" data-act="kum-discard">Discard these words</button>`.replace('data-act="close">Cancel', 'data-act="close">Not now'), async () => {
    const up = {}; rows.forEach(([, , f, w]) => (up[f] = w));
    const step = next && $('#card input[name=kumnext]') && $('#card input[name=kumnext]').checked;
    let goal = g;
    if (goal && fr) {   // the same goal, made new: what Kūm gave, and every old word it didn’t give cleared (its steps stay)
      await patch('currents', goal, { title: up.title, b_river: up.b_river || '', a_river: up.a_river || '', b_lake: up.b_lake || '', a_lake: up.a_lake || '',
        description: '', feeling_want: '', feeling_in_way: '', a_short: '', b_short: '', a_items: null, b_items: null, a_text: '', b_text: '', a_history: [], b_history: [],
        shifts: [], target_date: null, them: '', updated_at: nowIso() });
      track('kum_fresh_saved', { circle: pos }); }
    else if (goal) { if (Object.keys(up).length) await patch('currents', goal, up); }
    else { const taken = r => goalsOf(pos).some(c => c.goal_rank === r);
      /* defined from an empty place in the #1 ⌄ list: that place, or the next free one if it was taken meanwhile */
      let rk = +k.rank > 0 ? +k.rank : goalsOf(pos).filter(c => c.goal_rank != null).length + 1; while (taken(rk)) rk++;
      goal = await insert('currents', { title: up.title, circles: [pos], parent_id: null, status: 'active', priority: null, goal_rank: rk, shifts: [], a_text: '', b_text: '', a_history: [], b_history: [],
        b_river: up.b_river || '', a_river: up.a_river || '', b_lake: up.b_lake || '', a_lake: up.a_lake || '' }); }
    /* the next action: the goal’s next step, at the top of its steps (a drop on that current, the way every step is kept) */
    if (step && !dropsOf(goal.id).some(d => one(d.title) === next)) {
      for (const d of dropsOf(goal.id)) await patch('drops', d, { position: (d.position || 0) + 1 });
      await insert('drops', { title: next, current_id: goal.id, position: 0, notes: '' }); }
    kumPendClear();   // saved (the writes above throw if the server refuses, and then it stays for next time)
    track('kum_saved', { circle: pos, new_goal: !g, n: rows.length, next: !!step });
    const at = gpList(pos).indexOf(goal); if (at < 0) return { open: goal.id };
    /* show it landed: the lake, on that circle, with the card on River (or Lake, if only the feeling came through) */
    const river = up.b_river || up.a_river, lake = up.b_lake || up.a_lake;
    S.tab = 'lake'; S.detail = null; S.circle = pos; S.goalIdx = at; S.cardTab = river ? 'river' : lake ? 'lake' : 'goal';
    S.side = { river: !up.b_river && up.a_river ? 'two' : 'one', lake: !up.b_lake && up.a_lake ? 'two' : 'one' };
    setTimeout(() => { render(); toast(step ? 'Saved from Kūm, with your next step.' : 'Saved from Kūm.'); }, 0);
    return true; });
}
/* Mystica as an assistant (assist.js): her badge, once on each page, and what she can do there. It reads and saves through
   the app’s own helpers, so her changes are the same saves the app makes (and the same rows, under the same rules) */
if (qs.has('demo') && qs.has('admin')) S.role = 'admin';
window.MMApp = { S, VERSION, byId, head, snap, ranked, active, dropsOf, circle, cname, named, fiveOf, hlOf, patch, setHead, insert, render,
  toast, track, talkKnown, one, nowIso, ymd, addDays, fmtDate, esc, STEPS, CIRC_SHORT, COL, VG_BUY, goalsFlow, topGoal,
  kumGo, client: () => client, isAdmin: () => S.role === 'admin', timed: () => (!!S.user && tour.hidden && S.role !== 'admin') || qs.has('gate'),
  demo: () => qs.has('demo'), busy: () => !tour.hidden || !!$('.cflow') || !!$('.fiveflow') || !ov.hidden };
/* signed in: bring their conversation with Mystica from their account */
setInterval(() => { if (S.user) talkLoad(); }, 1500);

/* v1.94.2: a phone keeps the app open for days (a home-screen app above all), running the version it first loaded. When it comes
   back to the front (and every half hour while open) the page asks for the current index.html; if it names a newer v2.js, the app
   reloads at the next calm moment: coming back to the front, or changing tab, with nothing open and nothing being typed */
const upd = { want: false, at: 0 };
const myKey = () => { const sc = [...document.scripts].find(x => /(^|\/)v2\.js\?v=/.test(x.getAttribute('src') || '')); const m = sc && sc.getAttribute('src').match(/v2\.js\?v=(\d+)/); return m ? m[1] : ''; };
async function updCheck() {
  if (upd.want || Date.now() - upd.at < 60000 || qs.has('demo') && !qs.has('upd')) return; upd.at = Date.now();
  try { const r = await fetch(location.pathname + '?u=' + Date.now(), { cache: 'no-store' }); if (!r.ok) return;
    const m = (await r.text()).match(/v2\.js\?v=(\d+)/), mine = myKey(); if (m && mine && m[1] !== mine && sessionStorage.getItem('mm-upd-to') !== m[1]) { upd.want = m[1]; track('update_ready', { from: mine, to: m[1] }); } } catch (e) {}
}
const updCalm = () => !(window.MMNux && MMNux.isOpen && MMNux.isOpen()) && ov.hidden && !kumEl && !$('.mm-moment') && !$('.vc') && !$('.cflow') && !$('.fiveflow') && tour.hidden && !(document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName));
function updReload(tab) { try { sessionStorage.setItem('mm-upd-to', upd.want); sessionStorage.setItem('mm-upd-tab', tab || S.tab); } catch (e) {} track('update_reload', { to: upd.want }); location.reload(); }   // once per new version: a stale copy can’t loop
function updNow() { if (upd.want && updCalm()) { updReload(); return true; } return false; }
document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (!updNow()) updCheck().then(() => { if (upd.want && performance.now() > 5000) updNow(); }); });
setInterval(() => { if (!document.hidden) updCheck(); }, 30 * 60 * 1000);
document.addEventListener('click', e => { if (upd.want && e.target.closest && e.target.closest('nav [data-act=tab]')) { if (updCalm()) { e.preventDefault(); e.stopImmediatePropagation(); updReload(e.target.closest('[data-tab]').dataset.tab); } } }, true);
try { const t = sessionStorage.getItem('mm-upd-tab'); if (t) { sessionStorage.removeItem('mm-upd-tab'); if (TABS.some(x => x[0] === t)) S.tab = t; } } catch (e) {}

/* ---------- v1.148: the front door. One page that says what the app is, Get started goes straight to the Lake (kept on this
   phone until they sign in), and How it works is five frames on paper. Every word here is a draft for Mystic to change. ---------- */
const SELL = 'The Mystic Method is an app that teaches you how to use your creativity to make money.';
const SELL_HTML = 'The Mystic Method is an app that teaches you how to use your creativity to <em>make&nbsp;money.</em>';
const GUEST_KEY = 'mm-guest', GUEST_DB = 'mm-v2-guest', GUEST_IMPORT = 'mm-guest-import';
function guestStore(KEY = GUEST_DB, kind = 'guest') {
  let db = null; try { db = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  db = db || {}; [...TABLES, 'current_attachments', 'approvals'].forEach(t => (db[t] = db[t] || []));
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} }; save();
  return { kind,
    async load() { return JSON.parse(JSON.stringify(db)); },
    async insert(t, row) { const r = { id: uid(), created_at: nowIso(), ...row }; (db[t] = db[t] || []).push(r); save(); return { ...r }; },
    async update(t, id, patch) { const r = (db[t] || []).find(x => x.id === id); if (r) Object.assign(r, patch); save(); },
    async remove(t, id) { db[t] = (db[t] || []).filter(x => x.id !== id); save(); } };
}
const isGuest = () => !!(store && store.kind === 'guest');
const guestHas = () => { try { const d = JSON.parse(localStorage.getItem(GUEST_DB) || 'null'); return !!(d && ((d.currents || []).length || (d.drops || []).length || (d.ripples || []).length || (d.circles || []).some(c => (c.feelings || []).length || (c.deep && c.deep.statement) || (c.vision_lake || '').trim()))); } catch (e) { return false; } };
/* what someone made before signing in comes with them into their account, once */
async function guestImport() {
  let d = null; try { if (localStorage.getItem(GUEST_IMPORT) !== '1') return 0; d = JSON.parse(localStorage.getItem(GUEST_DB) || 'null'); } catch (e) { return 0; }
  if (!d) return 0; let n = 0;
  for (const gc of d.circles || []) { const c = circle(gc.position); if (!c) continue; const up = {};
    ['vision_lake', 'old_self', 'vision_river', 'vision'].forEach(k => { if ((gc[k] || '').trim() && !(c[k] || '').trim()) up[k] = gc[k]; });
    if ((gc.feelings || []).length && !(c.feelings || []).length) up.feelings = gc.feelings;
    if (gc.deep && !c.deep) up.deep = gc.deep;
    if (Object.keys(up).length) { try { await patch('circles', c, up); n++; } catch (e) {} } }
  const map = {}, cur = (d.currents || []).filter(c => c.kind !== 'life'), keep = ['title', 'circles', 'status', 'a_text', 'b_text', 'priority', 'target_date', 'b_river', 'a_river', 'b_lake', 'a_lake', 'practice', 'goal_rank'];
  const depth = c => { let k = 0, p = c.parent_id; while (p && k < 9) { k++; p = (cur.find(x => x.id === p) || {}).parent_id; } return k; };
  for (const c of cur.slice().sort((a, b) => depth(a) - depth(b))) { const row = { shifts: [], a_history: [], b_history: [] };
    keep.forEach(k => { if (c[k] != null) row[k] = c[k]; }); if (c.parent_id && map[c.parent_id]) row.parent_id = map[c.parent_id];
    try { const r = await insert('currents', row); map[c.id] = r.id; n++; } catch (e) {} }
  for (const x of d.drops || []) { try { await insert('drops', { title: x.title, current_id: map[x.current_id] || null, step: x.step || null, position: x.position || 0, scheduled_on: x.scheduled_on || null }); n++; } catch (e) {} }
  for (const x of d.ripples || []) { try { await insert('ripples', { text: x.text, growth: x.growth || 'seed', current_id: map[x.current_id] || null }); n++; } catch (e) {} }
  try { localStorage.removeItem(GUEST_IMPORT); localStorage.removeItem(GUEST_DB); localStorage.removeItem(GUEST_KEY); } catch (e) {}
  return n;
}
/* the cut-out pictures: paper shapes with a white edge and a hard shadow, a little absurd, still calm enough to read over */
const CUT = `<defs><filter id="cutSh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="3" dy="4" stdDeviation="0" flood-color="#2a1f3d" flood-opacity=".28"/></filter>
  <pattern id="dots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="#2a1f3d" opacity=".16"/></pattern>
  <pattern id="dotsY" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="#c98b00" opacity=".35"/></pattern></defs>`;
const coin = (x, y, r = 20, cls = '') => `<g class="cut ${cls}" transform="translate(${x} ${y})"><circle r="${r}" fill="#F4EC4B" stroke="#fff" stroke-width="3"/><circle r="${r}" fill="url(#dotsY)"/><circle r="${r * .66}" fill="none" stroke="#c98b00" stroke-width="2" opacity=".6"/><text y="${r * .32}" text-anchor="middle" font-family="Fraunces,serif" font-size="${r * .95}" fill="#8a5a00">$</text></g>`;
const spring = (x1, y1, x2, y2) => { const n = 7, pts = []; for (let i = 0; i <= n; i++) { const t = i / n, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t, o = i % 2 ? 7 : -7; pts.push(`${(x + (i && i < n ? o : 0)).toFixed(1)},${y.toFixed(1)}`); } return `<polyline points="${pts.join(' ')}" fill="none" stroke="#2a1f3d" stroke-width="2.2" stroke-linejoin="round" opacity=".7"/>`; };
const HOW_ART = [
  /* a painter’s palette, its paint springing up as coins */
  `<svg viewBox="0 0 320 220" aria-hidden="true">${CUT}<circle cx="60" cy="40" r="26" fill="#F4EC4B" opacity=".5"/><g filter="url(#cutSh)">
    <g class="cut"><path d="M70 150c-10-42 30-78 86-78s98 28 96 60c-2 26-30 24-44 30-16 7-8 30-40 34-50 6-88-12-98-46z" fill="#4F297C" stroke="#fff" stroke-width="4"/><path d="M70 150c-10-42 30-78 86-78s98 28 96 60c-2 26-30 24-44 30-16 7-8 30-40 34-50 6-88-12-98-46z" fill="url(#dots)"/>
    <ellipse cx="186" cy="168" rx="14" ry="10" fill="#f6efdd"/><circle cx="110" cy="120" r="12" fill="#ED248E" stroke="#fff" stroke-width="2"/><circle cx="150" cy="100" r="11" fill="#F4EC4B" stroke="#fff" stroke-width="2"/><circle cx="196" cy="108" r="11" fill="#84CFCA" stroke="#fff" stroke-width="2"/><circle cx="120" cy="160" r="10" fill="#FEF1F8" stroke="#fff" stroke-width="2"/></g>
    <g class="cut tilt"><rect x="214" y="40" width="12" height="104" rx="5" transform="rotate(28 220 92)" fill="#c98b5a" stroke="#fff" stroke-width="3"/><path d="M250 30l14 6-10 20-12-6z" fill="#ED248E" stroke="#fff" stroke-width="3"/></g>
    <g class="bob b1">${spring(110, 112, 96, 46)}${coin(94, 38, 19)}</g><g class="bob b2">${spring(150, 92, 160, 22)}${coin(162, 20, 17)}</g><g class="bob b3">${spring(196, 100, 228, 40)}${coin(232, 34, 15)}</g></g></svg>`,
  /* a telescope on three legs, spotting what they want, floating among the stars */
  `<svg viewBox="0 0 320 220" aria-hidden="true">${CUT}<g filter="url(#cutSh)">
    <g class="cut"><path d="M92 200l30-64M122 136l4 66M122 136l-44 52" stroke="#2a1f3d" stroke-width="5" stroke-linecap="round"/><g transform="rotate(-28 120 130)"><rect x="60" y="114" width="120" height="30" rx="8" fill="#84CFCA" stroke="#fff" stroke-width="4"/><rect x="60" y="114" width="120" height="30" rx="8" fill="url(#dots)"/><rect x="170" y="108" width="22" height="42" rx="6" fill="#ED248E" stroke="#fff" stroke-width="3"/><rect x="40" y="120" width="24" height="18" rx="5" fill="#4F297C" stroke="#fff" stroke-width="3"/></g></g>
    <g class="bob b1">${coin(236, 52, 18)}</g>
    <g class="cut bob b2" transform="translate(276 110)"><path d="M0 8c-14-14-30 2-16 16L0 38l16-14C30 10 14-6 0 8z" fill="#ED248E" stroke="#fff" stroke-width="3"/></g>
    <g class="cut bob b3" transform="translate(196 22) rotate(18)"><rect x="-4" y="0" width="8" height="40" rx="3" fill="#c98b5a" stroke="#fff" stroke-width="2.5"/><path d="M-7 -14h14l-3 14h-8z" fill="#F4EC4B" stroke="#fff" stroke-width="2.5"/></g>
    <g class="cut bob b4" transform="translate(250 170)"><path d="M-18 14v-16l18-14 18 14v16z" fill="#FEF1F8" stroke="#fff" stroke-width="3"/><rect x="-5" y="2" width="10" height="12" fill="#4F297C"/></g>
    <g class="twinkle"><path d="M40 40l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#F4EC4B"/><path d="M290 30l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#84CFCA"/></g></g></svg>`,
  /* the five circles as paper rings on the water, a little boat on its way across */
  `<svg viewBox="0 0 320 220" aria-hidden="true">${CUT}<g filter="url(#cutSh)" class="rings5">
    ${[5, 4, 3, 2, 1].map(p => `<ellipse class="cut ring${p}" cx="160" cy="118" rx="${28 + p * 24}" ry="${10 + p * 14}" fill="${COL[p]}" stroke="#fff" stroke-width="3.5"/>`).join('')}
    <ellipse cx="160" cy="118" rx="28" ry="10" fill="url(#dots)"/>
    <g class="cut boat" transform="translate(112 150)"><path d="M-22 0h44l-8 12h-28z" fill="#ED248E" stroke="#fff" stroke-width="3"/><path d="M0 0v-30l18 24z" fill="#FEF1F8" stroke="#fff" stroke-width="2.5"/></g></g></svg>`,
  /* a toolbox flips open and Mystica springs out, ready to help */
  `<svg viewBox="0 0 320 220" aria-hidden="true">${CUT}<defs><clipPath id="myClip"><circle cx="0" cy="0" r="34"/></clipPath></defs><g filter="url(#cutSh)">
    <g class="bob b1">${spring(160, 132, 160, 76)}<g class="cut" transform="translate(160 56)"><circle r="37" fill="#fff"/><image href="stage/app/img/mystica-icon-132.webp" x="-34" y="-34" width="68" height="68" clip-path="url(#myClip)"/></g></g>
    <g class="cut"><path d="M86 136h148v64H86z" fill="#ED248E" stroke="#fff" stroke-width="4"/><path d="M86 136h148v64H86z" fill="url(#dots)"/><path d="M86 136l-14-34 150 0 12 34z" fill="#4F297C" stroke="#fff" stroke-width="4" class="lid"/><rect x="146" y="152" width="28" height="12" rx="4" fill="#F4EC4B" stroke="#fff" stroke-width="2.5"/></g>
    <g class="cut tilt" transform="translate(258 120) rotate(30)"><rect x="-4" y="-30" width="8" height="56" rx="3" fill="#84CFCA" stroke="#fff" stroke-width="2.5"/><circle cx="0" cy="-34" r="11" fill="none" stroke="#84CFCA" stroke-width="7"/></g>
    <g class="cut tilt2" transform="translate(56 112) rotate(-24)"><rect x="-5" y="-6" width="10" height="46" rx="3" fill="#c98b5a" stroke="#fff" stroke-width="2.5"/><rect x="-16" y="-20" width="32" height="16" rx="3" fill="#2a1f3d" stroke="#fff" stroke-width="2.5"/></g></g></svg>`,
  /* a heart under a little storm cloud; the cloud drifts off and the sun comes up */
  `<svg viewBox="0 0 320 220" aria-hidden="true">${CUT}<g filter="url(#cutSh)">
    <g class="sunup"><circle cx="160" cy="64" r="34" fill="#F4EC4B" stroke="#fff" stroke-width="4"/><circle cx="160" cy="64" r="34" fill="url(#dotsY)"/></g>
    <g class="cut heartb" transform="translate(160 142)"><path d="M0-10c-26-30-64 0-38 30L0 56l38-36C64-10 26-40 0-10z" fill="#ED248E" stroke="#fff" stroke-width="4"/><path d="M0-10c-26-30-64 0-38 30L0 56l38-36C64-10 26-40 0-10z" fill="url(#dots)"/><circle cx="-14" cy="6" r="3" fill="#2a1f3d"/><circle cx="14" cy="6" r="3" fill="#2a1f3d"/><path d="M-10 20q10 9 20 0" fill="none" stroke="#2a1f3d" stroke-width="3" stroke-linecap="round"/></g>
    <g class="cut cloud"><path d="M110 70c-20 0-22-26-2-28 4-18 30-22 40-6 14-10 36 0 32 18 16 4 12 24-4 24z" fill="#FEF1F8" stroke="#fff" stroke-width="4"/><path d="M122 84l-6 14M144 84l-6 14M166 84l-6 14" stroke="#84CFCA" stroke-width="4" stroke-linecap="round" class="rain"/></g></g></svg>`];
const HOW = [
  { k: 'The Mystic Method', h: 'A method for using your creativity to <em>make&nbsp;money</em>', p: 'You’ve probably done it many times already: a fix nobody else saw, a side project that paid, an idea that turned into something real.' },
  { k: 'What it does', h: 'It helps you find your most valuable&nbsp;opportunities', p: 'Use what you have to get more of what you want: more money, a growing business, new friends, a finished painting. Anything that helps you feel more like&nbsp;you.' },
  { k: 'One', h: 'Get really clear on what you&nbsp;want', p: 'Across the 5 circles of your life, so nothing that matters gets left&nbsp;behind.', more: true },
  { k: 'Two', h: 'Tools for the path, and a&nbsp;sidekick', p: 'When something’s in the way, there are tools for finding a creative way through it, including my sidekick, Mystica.' },
  { k: 'Three', h: 'A healthier relationship with your&nbsp;emotions', p: 'The thing that’s most often in the way isn’t a better strategy or more hard work. It’s the emotions we haven’t processed. The Mystic Method app is the only productivity tool that will actually help you form a healthier relationship with your&nbsp;emotions.' }];
const CIRC_WHAT = ['Me: who I am, and how I feel', 'My relationships: the people in my life', 'My work in the world: what I make and offer', 'What I leave behind', 'Why I’m here: my purpose right now'];
let howEl = null, howAt = 0, howPop = null;
function howOpen(at = 0) {
  if (howEl) return;
  track('how_open', { from: store ? store.kind : 'door' });
  const d = document.createElement('div'); d.className = 'how'; howEl = d; howAt = at;
  d.innerHTML = `<div class="how-card" role="dialog" aria-modal="true" aria-label="How it works">
    <div class="how-top"><button type="button" class="how-back" data-how="back"><span aria-hidden="true">‹</span> Back</button><div class="how-dots" aria-hidden="true">${HOW.map(() => '<i></i>').join('')}</div><span class="how-n"></span></div>
    <div class="how-track">${HOW.map((f, i) => `<section class="how-f" data-i="${i}" aria-hidden="true"><div class="how-art">${HOW_ART[i]}</div>
      <p class="how-k">${f.k}</p><h2>${f.h}</h2><p class="how-p">${f.p}</p>
      ${f.more ? `<button type="button" class="how-more" data-how="more" aria-expanded="false">What are the 5 circles? <span aria-hidden="true">›</span></button><ol class="how-circ" hidden>${CIRC_WHAT.map((t, k) => `<li style="--c:${COL[k + 1]}"><i>${k + 1}</i><span><b>${esc(NAMES[k])}</b>${esc(t)}</span></li>`).join('')}</ol>` : ''}</section>`).join('')}</div>
    <div class="how-foot"><button type="button" class="btn how-next" data-how="next">Next</button><button type="button" class="btn primary how-go" data-how="go">Get started</button></div></div>`;
  document.body.appendChild(d); document.documentElement.classList.add('how-open');
  howGo(at, true); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('in')));
  howPop = ovOpen(() => { howPop = null; howClose(true); });
  let x0 = null, y0 = 0;
  d.addEventListener('touchstart', e => { if (e.touches.length !== 1) return; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  d.addEventListener('touchend', e => { if (x0 == null) return; const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) { if (dx < 0 && howAt < HOW.length - 1) howGo(howAt + 1); else if (dx > 0 && howAt > 0) howGo(howAt - 1); } }, { passive: true });
  d.addEventListener('click', e => { const b = e.target.closest('[data-how]'); if (!b) { if (e.target === d) howClose(); return; }
    const k = b.dataset.how;
    if (k === 'back') return howAt ? howGo(howAt - 1) : howClose();
    if (k === 'next') return howGo(howAt + 1);
    if (k === 'go') { track('how_start', { frame: howAt }); howClose(); return doorStart(); }
    if (k === 'more') { const ol = b.nextElementSibling, open = ol.hidden; ol.hidden = !open; b.setAttribute('aria-expanded', open); b.classList.toggle('open', open); if (open) track('how_circles'); } });
}
function howGo(i, first) {
  const d = howEl; if (!d) return; const from = howAt; howAt = Math.max(0, Math.min(HOW.length - 1, i));
  if (!first && howAt !== from) track('how_frame', { frame: howAt });
  $$('.how-f', d).forEach(f => { const k = +f.dataset.i; f.classList.toggle('on', k === howAt); f.classList.toggle('past', k < howAt); f.setAttribute('aria-hidden', k !== howAt); });
  $$('.how-dots i', d).forEach((x, k) => x.classList.toggle('on', k <= howAt));
  $('.how-n', d).textContent = `${howAt + 1} of ${HOW.length}`;
  const last = howAt === HOW.length - 1; $('.how-next', d).hidden = last; d.classList.toggle('last', last);
}
function howClose(fromPop) {
  const d = howEl; if (!d) return; howEl = null;
  if (!fromPop && howPop) { const p = howPop; howPop = null; p(); }
  document.documentElement.classList.remove('how-open'); d.classList.remove('in'); d.classList.add('out'); setTimeout(() => d.remove(), 420);
}
/* Get started, from anywhere: without an account, the Lake opens on this phone; with one, it takes them to the Lake */
async function doorStart() {
  if (store) { closeSheet(true); S.detail = null; S.tab = 'lake'; S.circle = null; render(); return; }
  track('door_start'); try { localStorage.setItem(GUEST_KEY, '1'); } catch (e) {}
  store = guestStore(); await reload(); S.tab = 'lake'; S.circle = null; S.detail = null;
  render(); doorClose();
}
let doorEl = null;
function doorHtml() {
  return `<div class="door-top"><span class="door-brand">Mystic <b>Method</b></span><button type="button" class="door-in" data-door="signin">Sign in</button></div>
    <div class="door-main"><div class="door-art" aria-hidden="true"><div class="door-lake"><img src="img/lake.webp" alt=""></div>
      <svg class="door-cut" viewBox="0 0 320 240">${CUT}<g filter="url(#cutSh)"><g class="bob b1">${coin(262, 56, 22)}</g><g class="bob b2">${coin(54, 170, 16)}</g>
      <g class="cut tilt" transform="translate(262 178) rotate(34)"><rect x="-5" y="-40" width="10" height="70" rx="4" fill="#c98b5a" stroke="#fff" stroke-width="3"/><path d="M-9 -58h18l-4 18h-10z" fill="#ED248E" stroke="#fff" stroke-width="3"/></g>
      <g class="cut bob b3" transform="translate(48 50)"><path d="M0 -16l5 11 12 2-9 8 2 12-10-6-10 6 2-12-9-8 12-2z" fill="#F4EC4B" stroke="#fff" stroke-width="2.5"/></g></g></svg></div>
      <h1 class="door-h">${SELL_HTML}</h1>
      <p class="door-p">Get clear on what you want, find your best opportunities, and feel good on the way&nbsp;there.</p>
      <div class="door-btns"><button type="button" class="btn primary door-go" data-door="go">Get started</button><button type="button" class="btn door-how" data-door="how">How it works</button></div></div>`;
}
function doorOpen() {
  if (doorEl) return; track('door_view');
  const d = document.createElement('div'); d.className = 'door'; doorEl = d; d.innerHTML = doorHtml();
  if (qs.get('share')) $('.door-main', d).innerHTML = `<div class="door-art door-art-s" aria-hidden="true"><svg class="door-cut" viewBox="0 0 320 200">${CUT}<g filter="url(#cutSh)"><g class="cut" transform="translate(160 100)"><rect x="-92" y="-58" width="184" height="116" rx="14" fill="#4F297C" stroke="#fff" stroke-width="5"/><rect x="-92" y="-58" width="184" height="116" rx="14" fill="url(#dots)"/><path d="M-16 -26v52l44-26z" fill="#ED248E" stroke="#fff" stroke-width="3"/></g><g class="bob b1" transform="translate(262 40)"><rect x="-26" y="-16" width="52" height="30" rx="8" fill="#F4EC4B" stroke="#fff" stroke-width="3"/><path d="M-10 14l-6 12 14-12" fill="#F4EC4B" stroke="#fff" stroke-width="3"/></g></g></svg></div>`
    + SIGN_FORM('You’re invited').replace(/<h2 class="door-h2">[^<]*<\/h2>/, '<h2 class="door-h2">Watch it and leave your notes</h2>').replace(/<p class="door-lede">[^<]*<\/p>/, '<p class="door-lede">Someone would love your notes on a video. Sign in with the email the invite went to, and it’ll be waiting in your River.</p>').replace('data-door="sign-back">Back', 'data-door="sign-home">Back')
    + `<p class="door-sell">${SELL} <button type="button" data-door="how">How it works ›</button></p>`;
  document.body.appendChild(d); document.documentElement.classList.add('door-on'); nav.hidden = true; fab.hidden = true; hdr.hidden = true;
  requestAnimationFrame(() => d.classList.add('in'));
}
function doorClose() { const d = doorEl; if (!d) return; doorEl = null; document.documentElement.classList.remove('door-on'); d.classList.add('out'); setTimeout(() => d.remove(), 600); }
/* sign in: an email and a link, no password. From the door it takes over the page; inside the app it's a sheet */
const SIGN_FORM = back => `<form class="door-form" novalidate><p class="door-k">${back}</p><h2 class="door-h2">${isGuest() || guestHas() ? 'Keep your Lake' : 'Welcome back'}</h2>
  <p class="door-lede">${isGuest() || guestHas() ? 'Enter your email and I’ll send you a link. What you’ve made here comes with you, and you can open it on any phone.' : 'Enter your email and I’ll send you a link. No password needed.'}</p>
  <div class="fbox"><input name="email" type="email" inputmode="email" autocomplete="email" placeholder="Your email" style="padding-right:15px"></div><p class="door-note" aria-live="polite"></p>
  <div class="btns"><button type="button" class="btn" data-door="sign-back">Back</button><button type="submit" class="btn primary">Send my link</button></div></form>`;
function signIn() {
  if (doorEl) { const m = $('.door-main', doorEl); m.classList.add('swap'); setTimeout(() => { m.innerHTML = SIGN_FORM('Sign in'); m.classList.remove('swap'); }, 180); return; }
  openSheet(SIGN_FORM('Your account').replace('class="door-form"', 'class="door-form in-sheet"'));
}
document.addEventListener('mousedown', e => { if (e.target.closest('.door-form button')) e.preventDefault(); });   // the keyboard stays up
document.addEventListener('input', e => { const f = e.target.closest('.door-form'); if (f) { softText($('.door-note', f), ''); $('.fbox', f).classList.remove('bad'); } });
document.addEventListener('submit', async e => {
  const f = e.target.closest('.door-form'); if (!f) return; e.preventDefault();
  const email = f.email.value.trim(), note = $('.door-note', f), bx = $('.fbox', f);
  if (!/^\S+@\S+\.\S+$/.test(email)) { bx.classList.remove('bad'); void bx.offsetWidth; bx.classList.add('bad'); softText(note, 'That email doesn’t look quite right.'); return; }
  const b = $('button[type=submit]', f); b.disabled = true; b.textContent = 'Sending…';
  try { if (isGuest() || guestHas()) localStorage.setItem(GUEST_IMPORT, '1'); } catch (er) {}
  let error = null; try { ({ error } = await client.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname + (qs.get('share') ? '?share=' + encodeURIComponent(qs.get('share')) : '') } })); } catch (er) { error = er; }
  b.disabled = false; b.textContent = 'Send my link';
  if (error) { softText(note, 'Couldn’t send it. ' + (error.message || 'Try again in a moment.')); return; }
  track('door_link_sent', { guest: isGuest() });
  f.innerHTML = `<p class="door-k">Check your email</p><h2 class="door-h2">Your link is on its way</h2><p class="door-lede">It’s going to ${esc(email)}. Open it on this phone and you’ll arrive in your Lake.</p>${nuxLink(email)}<div class="btns"><button type="button" class="btn${NUX ? '' : ' primary'}" data-door="sign-back">Back</button></div>`;
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-door]'); if (!b) return; const k = b.dataset.door; if ($('#menu')) closeMenu(true);
  if (k === 'go') return doorStart();
  if (k === 'how') return howOpen(0);
  if (k === 'signin') return signIn();
  if (k === 'sign-home') { history.replaceState(null, '', location.pathname); qs.delete('share'); doorEl.innerHTML = doorHtml(); return; }
  if (k === 'sign-back') { if (doorEl && doorEl.contains(b)) { const m = $('.door-main', doorEl); m.classList.add('swap'); setTimeout(() => { doorEl.innerHTML = doorHtml(); }, 180); return; } return closeSheet(); }
});
/* an empty page says what the app is, with one clear thing to do next (act: the page's own Get started) */
function sellHtml({ line = '', act = 'new-current', attrs = '', label = 'Get started' } = {}) {
  return `<div class="sell"><p class="sell-k">Mystic Method</p><p class="sell-h">${SELL_HTML}</p>${line ? `<p class="sell-p">${line}</p>` : ''}
    <div class="sell-btns"><button type="button" class="btn primary" data-act="${act}"${attrs}>${label}</button><button type="button" class="sell-how" data-door="how">How it works</button></div></div>`;
}
const lakeEmpty = () => !active().length && ![1, 2, 3, 4, 5].some(p => named(p) || qualsOf(p).length || stmtOf(p));

/* v1.154: what’s new on staging, small and calm: a card at the bottom with up to three one-line notes, never in the way.
   Got it, ✕, Esc, a tap anywhere else or a swipe down put it away; left alone it folds into a tiny chip after a few seconds.
   v1.157: arriving, it’s only the chip (“v1.157 · what’s new”), which he can tap for the card. It waits for a quiet arrival:
   not under the stage invitation, the cookie question, the welcome tour, a sheet or the New user view (then next visit). */
const NOTES = {
  158: 'The stage invitation: one picture, one yes, more if you want it',
  157: 'Arriving is calm: the page first, news as a small chip',
  156: 'A stage drawer at the top: pull it down for notes',
  155: 'Home: your top five goals as dots; choose your #1',
  154: 'This note: smaller, calmer, out of your way',
  153: 'See the app as a new user, from the first screen',
  152: 'The Lake, five by five: a prototype in the menu',
  151: 'A current keeps its updates and their history',
  150: 'Pause a video to leave a note at that moment',
  149: 'The River is a board: Later, Waiting, Sent, Done',
  148: 'A one-page front door that says what the app is'
};
window.MMApp.NOTES = NOTES;   // v1.156: the stage drawer shows these too
const vMinor = s => { const m = /v?\d+\.(\d+)/.exec(s || ''); return m ? +m[1] : 0; };
function verNote() {
  if (!/staging/.test(VERSION) || NUX || (window.MMNux && MMNux.isOpen && MMNux.isOpen())) return;
  const H = document.documentElement.classList;
  if (H.contains('mmg-on') || H.contains('mmg-wait') || H.contains('nux-open') || !tour.hidden || !ov.hidden || $('#menu')) return;
  if (window.MMConsent && MMConsent.choice && !MMConsent.choice()) return;   // the cookie question is the one thing this visit
  const v = VERSION.replace(/\s*\(staging\)/, ''), K = 'mm-stage-ver', cur = vMinor(v);
  let seen = null; try { seen = localStorage.getItem(K); localStorage.setItem(K, v); } catch (e) { return; }
  if (seen === v) return;
  const from = seen && vMinor(seen) < cur ? vMinor(seen) : cur - 3;
  const notes = Object.keys(NOTES).map(Number).filter(n => n > from && n <= cur).sort((a, b) => b - a).map(n => NOTES[n]);
  if (!notes.length) notes.push('Small fixes');
  const li = t => `<li>${esc(t)}</li>`, more = notes.length - 3;
  const d = document.createElement('div'); d.className = 'vn';
  d.innerHTML = `<div class="vn-card" role="dialog" aria-modal="false" aria-labelledby="vn-t">
    <div class="vn-top"><p id="vn-t" class="vn-t">What’s new <span>${esc(v)}</span></p><button type="button" class="vn-x" aria-label="Close">✕</button></div>
    <ul class="vn-list">${notes.slice(0, 3).map(li).join('')}${more > 0 ? `<li class="vn-rest" hidden><ul>${notes.slice(3).map(li).join('')}</ul></li>` : ''}</ul>
    ${more > 0 ? `<button type="button" class="vn-more">+${more} more</button>` : ''}
    <div class="vn-acts">${NUX_CAN ? `<button type="button" class="vn-nux">See it as a new user</button>` : '<span></span>'}<button type="button" class="vn-ok">Got it</button></div></div>
    <div class="vn-chip" hidden><button type="button" class="vn-open">${esc(v)} · what’s new</button><button type="button" class="vn-cx" aria-label="Dismiss">✕</button></div>`;
  const card = $('.vn-card', d), chip = $('.vn-chip', d);
  let timer = 0, gone = false;
  const arm = () => { clearTimeout(timer); timer = setTimeout(fold, 9000); };
  const fold = () => { if (gone || card.hidden) return; card.classList.add('out'); setTimeout(() => { card.hidden = true; card.classList.remove('out'); chip.hidden = false; requestAnimationFrame(() => chip.classList.add('in')); }, 220); track('vn_fold'); };
  const unfold = () => { chip.classList.remove('in'); chip.hidden = true; card.hidden = false; card.style.transform = ''; arm(); };
  const close = how => { if (gone) return; gone = true; clearTimeout(timer); d.classList.remove('in'); chip.classList.remove('in');
    document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onOut, true); setTimeout(() => d.remove(), 240); if (how) track('vn_close', { how }); };
  const onKey = e => { if (e.key === 'Escape' && !card.hidden) close('esc'); };
  const onOut = e => { if (!card.hidden && !card.contains(e.target)) close('outside'); };
  d.addEventListener('click', e => { arm();
    if (e.target.closest('.vn-nux')) { close(); track('vn_nux'); return MMNux.enter({ from: 'version' }); }
    if (e.target.closest('.vn-ok')) return close('ok');
    if (e.target.closest('.vn-x')) return close('x');
    if (e.target.closest('.vn-cx')) return close('chip');
    if (e.target.closest('.vn-open')) return unfold();
    const m = e.target.closest('.vn-more'); if (m) { $('.vn-rest', d).hidden = false; m.remove(); } });
  ['pointerenter', 'focusin', 'touchstart'].forEach(t => card.addEventListener(t, () => clearTimeout(timer), { passive: true }));
  ['pointerleave', 'focusout'].forEach(t => card.addEventListener(t, arm));
  /* swipe it down to put it away */
  let y0 = null, dy = 0;
  card.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; dy = 0; card.style.transition = 'none'; }, { passive: true });
  card.addEventListener('touchmove', e => { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); card.style.transform = `translateY(${dy}px)`; }, { passive: true });
  card.addEventListener('touchend', () => { card.style.transition = ''; if (dy > 60) close('swipe'); else { card.style.transform = ''; arm(); } y0 = null; });
  document.addEventListener('keydown', onKey); document.addEventListener('pointerdown', onOut, true);
  card.hidden = true; chip.hidden = false;   // arriving: just the chip
  document.body.appendChild(d); requestAnimationFrame(() => { d.classList.add('in'); chip.classList.add('in'); });
}
/* the New user view from the menu, and the sandbox’s pretend “Open the link” (no email is sent there) */
function nuxLink(email) {
  return NUX ? `<div class="nux-link"><p>New user view: no email was sent. This opens the app as if ${esc(email)} had tapped the link.</p><button type="button" class="btn primary" data-nux="link" data-email="${esc(email)}">Open the link</button></div>` : '';
}
document.addEventListener('click', e => { const b = e.target.closest('[data-nux]'); if (!b) return;
  if (b.dataset.nux === 'open' && NUX_CAN) { if ($('#menu')) closeMenu(true); return MMNux.enter({ from: 'menu' }); }
  if (b.dataset.nux === 'link' && NUX) { b.disabled = true; b.textContent = 'Opening…'; return MMNux.signIn(b.dataset.email); } });
start();
setTimeout(verNote, 900);
})();
