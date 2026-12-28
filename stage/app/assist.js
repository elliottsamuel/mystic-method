/* Mystica, two ways.
   Tour guide: inside a flow (the welcome, a circle’s journey, Circle 1’s five), her part is set by the flow. That is the
   existing behaviour and lives in v2.js and mystica-core.
   Assistant (this file): her badge sits once on each page, on the thing that matters most there. A tap opens her drawer
   about that thing, with the two things she can most likely help with there, and “Something else”.
     a current (its page, and the top one on the River): go through the Mystic Method with it, or talk it through
     the lake: change the words of the circle you’re looking at, or talk it through
     a drop (Today, Drops): help starting it, finding it a home, or the day
     Trees: plant a new idea, or talk through your ideas
   The Mystic Method on a current walks its map, one stop at a time: where you are, where you’re going, by when, who it’s
   for, a next step. Whatever is filled in, she reads back and asks if it’s still true; whatever is empty, she asks about.
   Each change waits on a card (“Update it” / “Keep mine”) and is saved with the app’s own saves.
   For an admin, anything said to her that’s really a note about the app (“Claude, make this…”) goes into the same queue
   as notes on approvals (public.approvals, kind 'mystica', status 'notes'), and she says it’s noted.
   Her server (mystica-moment, mode 'assist') shapes words and replies; without it, she still works with written lines.
   Every word here is a draft for Mystic to change. */
(() => {
'use strict';
const A = window.MMApp, MC = window.MysticaCore; if (!A || !MC) return;
const { S, esc } = A, app = document.getElementById('app');
const track = (e, p) => A.track(e, p || {});

/* ---------- her badge ---------- */
const SPARK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5c.7 5.6 3.4 8.3 9 9-5.6.7-8.3 3.4-9 9-.7-5.6-3.4-8.3-9-9 5.6-.7 8.3-3.4 9-9z"/></svg>';
const badgeHtml = label => `<button class="mya" type="button" data-mya aria-label="${esc(label)}"><i class="mya-face" aria-hidden="true"></i><i class="mya-spark">${SPARK}</i></button>`;
/* on the lake’s card: her face and a short label, as a real button (a draft for Mystic to rewrite) */
const ctaHtml = () => `<button class="mya mya-cta" type="button" data-mya aria-label="Update this circle with Mystica"><i class="mya-face" aria-hidden="true"></i><span>Update</span></button>`;
/* where she sits on each page, and what she’s about there */
function spot() {
  if (S.detail) { const c = A.byId(S.detail), el = app.querySelector('.abig'); return c && el ? { el, host: el, ctx: { kind: 'current', id: c.id, from: 'current' } } : null; }
  if (S.tab === 'lake') {
    if (app.querySelector('.c-empty')) return null;   // an empty circle already has her, inviting them in (tour guide)
    /* v1.93.4: the lake’s card keeps one place for her in every state (its foot, on the left): a clear button with her face
       and words, about what the card shows: their #1 goal, who they are, or who they were (filled or empty) */
    const ask = app.querySelector('#lakecap .lk-ask');
    if (ask && S.circle) { const v = ask.dataset.view || 'am', view = v.replace('-empty', '');
      return { el: ask, host: ask, slot: true, cta: true, ctx: { kind: 'circle', pos: S.circle, view, id: ask.dataset.id || '', empty: v.endsWith('-empty') } }; }
    const host = app.querySelector('#lakecap'), g = host && app.querySelector('#lakecap .g1-k');
    if (g && S.circle) return { el: g, host, lead: true, ctx: { kind: 'circle', pos: S.circle } };
    const words = app.querySelector('#lakecap .hl, #lakecap .state'), el = words && app.querySelector('#lakecap .cap-k');
    return el && host && S.circle ? { el, host, beside: true, ctx: { kind: 'circle', pos: S.circle } } : null;
  }
  /* screens that organize many things (River, Today, Drops): she lives in the top bar’s Talk only (patterns/mystica-icon.md).
     v1.94.1: on Seeds she sits beside the page’s title (outside its picture, which is one image to a screen reader) */
  if (S.tab === 'ripples') { const h = app.querySelector('.sd-head .ttl h1'), host = h && h.closest('.sd-head').parentElement; return h ? { el: h, host, beside: true, text: true, ctx: { kind: 'trees' } } : null; }
  if (['river', 'today', 'drops'].includes(S.tab)) return null;
  if (S.tab === 'river') {
    const top = A.ranked()[0], el = (top && app.querySelector(`.row[data-id="${top.id}"]`)) || app.querySelector('.row[data-act="open"]');
    return el ? { el, host: el.closest('.list') || el.parentElement, ctx: { kind: 'current', id: el.dataset.id, from: 'river' } } : null;
  }
  if (S.tab === 'today' || S.tab === 'drops') {
    const r = app.querySelector('.drow:not(.done)'), t = r && r.querySelector('.t[data-id]');
    return t ? { el: r, host: r.closest('.list') || r.parentElement, ctx: { kind: 'drop', id: t.dataset.id, from: S.tab } } : null;
  }
  return null;
}
let here = null;
function place() {
  const sp = spot(), old = [...document.querySelectorAll('#app .mya')];
  /* once per screen: when she’s tied to the focal element, the top bar’s Talk keeps its word but not her face */
  document.documentElement.classList.toggle('mya-focal', !!sp || !!app.querySelector('.ce-talk'));
  if (!sp) { old.forEach(b => b.remove()); here = null; return; }
  let b = old.find(x => x.parentElement === sp.host && x._for === sp.el);
  old.forEach(x => x !== b && x.remove());
  if (!b) { sp.host.insertAdjacentHTML('beforeend', sp.cta ? ctaHtml() : badgeHtml('Talk this through with Mystica')); b = sp.host.lastElementChild; b._for = sp.el; if (!sp.slot) sp.host.classList.add('mya-host'); }
  here = sp.ctx; b._ctx = sp.ctx;
  if (sp.slot) { b.classList.add('in'); b.style.top = b.style.left = ''; return; }   // in its slot, in the flow of the line
  /* the top right corner of the thing she’s about, a little over its edge */
  const hr = sp.host.getBoundingClientRect(), r = sp.el.getBoundingClientRect();
  if (!r.width) return;
  b.classList.toggle('sm', !!sp.lead);
  if (sp.lead) { const rg = document.createRange(); rg.selectNodeContents(sp.el); const t = rg.getBoundingClientRect();
    b.style.top = Math.round(t.top - hr.top + t.height / 2 - 17) + 'px'; b.style.left = Math.round(t.left - hr.left - 44) + 'px'; return; }
  if (sp.beside && sp.text) { const rg = document.createRange(); rg.selectNodeContents(sp.el); const t = rg.getBoundingClientRect();   // beside the words, not the block
    b.style.top = Math.round(t.top - hr.top + t.height / 2 - 21) + 'px'; b.style.left = Math.round(Math.min(t.right + 10, innerWidth - 50) - hr.left) + 'px'; return; }
  if (sp.beside) { b.style.top = Math.round(r.top - hr.top + r.height / 2 - 21) + 'px'; b.style.left = Math.round(r.right - hr.left + 10) + 'px'; return; }
  b.style.top = Math.round(r.top - hr.top - 15) + 'px'; b.style.left = Math.round(r.right - hr.left - 38) + 'px';
}
let placeT = 0; const soon = () => { clearTimeout(placeT); placeT = setTimeout(place, 80); };
new MutationObserver(ms => { if (ms.some(m => [...m.addedNodes, ...m.removedNodes].some(n => !(n.classList && n.classList.contains('mya'))))) soon(); }).observe(app, { childList: true, subtree: true });
addEventListener('resize', soon); setInterval(() => { if (document.querySelector('#app .mya') || spot()) place(); }, 1500);
/* v1.93.9: on a card showing a goal, her Update goes straight into Kūm for that goal (editing stays on the pencil; Talk it through
   stays in the top bar’s Talk). An empty card or slot still opens her as before */
document.addEventListener('click', e => { const b = e.target.closest('[data-mya]'); if (!b) return; e.preventDefault(); e.stopPropagation();
  const x = b._ctx || here || {};
  if (x.kind === 'circle' && x.view === 'goal' && !x.empty && x.id && A.byId(x.id) && A.kumGo) return A.kumGo(x.id, x.pos);
  if (x.kind === 'circle' && x.pos && A.kumGo && A.topGoal && !A.topGoal(x.pos)) return A.kumGo('', x.pos);   // v1.94.1: a circle with no goal yet: Kūm from the beginning, to define it
  openFor(b._ctx || here); }, true);

/* ---------- what she can do, by where she was opened ---------- */
const CHIP = (t, a) => ({ t, a });
const ELSE = CHIP('Something else', 'else');
function ctxOf(x) {
  if (!x) return null;
  if (x.kind === 'current') { const c = A.byId(x.id); if (!c) return null;
    return { x, c, key: 'as-c-' + c.id, label: c.title,
      prompt: x.from === 'river' ? 'This one matters most right now.\nWhat would you like to do?' : x.from === 'lake' ? 'Your #1 goal.\nWhat would you like to do with it?' : 'What would you like to do with this one?',
      opts: [CHIP('Go through the Mystic Method', 'method'), CHIP('Talk it through', 'talk'), ELSE] }; }
  if (x.kind === 'circle') { const ci = A.circle(x.pos); if (!ci) return null;
    /* who they were (v1.93.4): her own thread, and new words save as who they were */
    /* v1.93.5: from the lake’s card she opens as a chance to rethink the circle (inside a current she opens on the current) */
    const RE = CHIP('Rethink my goals', 'rethink'), TALK = CHIP('Talk it through', 'talk');
    if (x.view === 'was') return { x, ci, key: 'as-lw-' + x.pos, label: A.cname(x.pos) + ' · Who I was',
      prompt: x.empty ? 'Who were you before this journey? Want to find the words together?' : 'Want to look at who you were, and how far you’ve come?',
      opts: x.empty ? [CHIP('Find the words', 'words'), TALK, ELSE] : [CHIP('Reword who I was', 'words'), CHIP('See how far I’ve come', 'talk'), RE] };
    if (x.view === 'goal') { const g = A.byId(x.id) || A.topGoal(x.pos); x.goal = g ? g.id : '';
      return { x, ci, key: 'as-lg-' + x.pos, label: A.cname(x.pos), prompt: 'Let’s look at this circle together. Is this still the goal that matters most, or is something else asking to come first?',
        opts: [CHIP('Take me through Kūm', 'kum'), RE, TALK] }; }   // v1.93.7: Kūm first (a draft for Mystic)
    return { x, ci, key: 'as-l-' + x.pos, label: A.cname(x.pos), prompt: x.empty ? 'Who are you becoming here? Want to find the words together?' : 'Let’s look at this circle together. Do these words still feel like you?',
      opts: x.empty ? [CHIP('Find the words', 'words'), TALK, RE] : [CHIP('Reword this', 'words'), RE, TALK] }; }
  if (x.kind === 'drop') { const d = S.drops.find(y => y.id === x.id); if (!d) return null;
    const loose = !d.current_id;
    return { x, d, key: 'as-d-' + d.id, label: d.title, prompt: 'What would you like to do with this one?',
      opts: x.from === 'today' ? [CHIP('Help me start it', 'start'), CHIP('Talk about my day', 'day'), ELSE]
        : [loose ? CHIP('Find it a home', 'home') : CHIP('Help me start it', 'start'), CHIP('Talk it through', 'talk'), ELSE] }; }
  if (x.kind === 'trees') return { x, key: 'as-t', label: 'Your ideas', prompt: 'What would you like to do?', opts: [CHIP('Plant a new idea', 'plant'), CHIP('Talk through my ideas', 'talk'), ELSE] };
  return null;
}
const threads = {};
let T = null;   // what the open drawer is about
function openFor(x) {
  const t = ctxOf(x); if (!t) return;
  T = t; const th = threads[t.key] || (threads[t.key] = {}); T.th = th; th.run = th.run || {};
  /* opened again: in the middle of a walk (the Mystic Method, new words, a new idea) she picks up where they were;
     otherwise she asks her opening question again, and what came before is under “Earlier” */
  if (!['method', 'words', 'plant', 'home'].includes(th.run.m)) { th.step = null; th.run = {}; }
  track('assist_open', { kind: x.kind, from: x.from || x.kind, resumed: !!(th.msgs && th.msgs.length) });
  const go = () => MC.open({ mode: 'assist', thread: th, step: { key: t.key, label: t.label, prompt: t.prompt, opts: t.opts }, buy: A.VG_BUY, signed: !!S.user, ctx: { pos: 1 },
    onAct: a => act(a), onTurn: text => turn(text), onCard: (m, yes) => card(m, yes), onMap: i => askStop(i, ''), map: () => mapOf(), onChange: () => {} });
  MC.talk({ timed: A.timed(), key: t.key, open: go });
}
const R = () => T.th.run;
const reply = (say, x) => ({ say, x: { ai: 1, ...(x || {}) } });
const done = tn => { R().m = null; return reply('Anything else?', { ...(tn ? { tn } : {}), opts: [CHIP('Talk it through', 'talk'), CHIP('I’m done', 'close')] }); };

/* ---------- the Mystic Method on a current: its map ---------- */
const hasThem = c => 'them' in c || A.demo();
const STOPS = [
  { k: 'a', label: 'Where you are', has: c => A.head(c, 'a'), intro: 'You wrote:', ask: 'Where are you with this right now?', again: 'Where are you with it now?',
    opts: ['Just getting started', 'A bit stuck', 'Partway there'], form: 'where they are now: present tense, plain and honest, one short sentence' },
  { k: 'b', label: 'Where you’re going', has: c => A.head(c, 'b'), intro: 'You wrote:', ask: 'Picture it done. What’s true then?', again: 'Picture it done. What’s true now?',
    opts: ['I feel proud of it', 'It’s easy now', 'People love it'], form: 'where they’re going: present tense, as if it’s already true, one short sentence' },
  { k: 'date', label: 'By when', has: c => c.target_date ? A.fmtDate(c.target_date) : '', intro: 'You picked:', ask: 'When would you love this to be true?', again: 'When would you love it by?',
    dates: true, form: 'a date' },
  { k: 'them', label: 'Who it’s for', has: c => (c.them || '').trim(), intro: 'You wrote:', ask: 'Who else will feel it when this is true?', again: 'Who is it for now?',
    opts: ['My family', 'The people I help', 'Just me, really'], form: 'who it’s for, and what they want most, one short sentence', only: hasThem },
  { k: 'step', label: 'Next step', has: c => (A.dropsOf(c.id)[0] || {}).title || '', intro: 'Your next step:', ask: 'What’s one small step you could take this week?', again: 'What’s one more small step?',
    still: ['Want to add another?', 'That’s enough for now', 'Add another'], opts: ['Make one call', 'Write a first draft', 'Ask someone for help'], form: 'one small action they can take this week, starting with a verb' },
];
const stops = () => STOPS.filter(s => !s.only || s.only(T.c));
const DATES = [CHIP('In a month', 'date:31'), CHIP('In 3 months', 'date:92'), CHIP('By the end of the year', 'date:eoy')];
function mapOf() {
  if (!T || !T.c || R().m !== 'method') return null;
  return { stops: stops().map(s => ({ label: s.label, done: !!s.has(T.c) })), at: R().i };
}
function askStop(i, pre) {
  const list = stops(); if (!T.c) return null;
  /* what just happened (“Saved”) is a small line above her words, so each moment is one short question */
  const tn = pre ? { tn: pre } : {};
  if (i >= list.length) { R().m = null; track('assist_method_done', {}); return reply('That’s the whole map.\nThis one is clear now.', { ...tn, opts: [CHIP('Talk it through', 'talk'), CHIP('I’m done', 'close')] }); }
  Object.assign(R(), { m: 'method', i, sub: 'ask' });
  const s = list[i], v = s.has(T.c);
  if (v) { R().sub = 'check'; const [q, keep, change] = s.still || ['Is that still true?', 'Yes, still true', 'It’s changed'];
    return reply(`${s.intro} “${v}”\n${q}`, { ...tn, opts: [CHIP(keep, 'keep'), CHIP(change, 'change')] }); }
  return reply(s.ask, { ...tn, opts: s.dates ? DATES : s.opts });
}

/* ---------- her actions ---------- */
async function act(a) {
  const r = R();
  if (a === 'close') { setTimeout(() => MC.close(), 300); return reply('Okay. I’m here when you need me.'); }
  if (a === 'rethink') { const pos = T.x.pos; track('assist_rethink', { pos }); setTimeout(() => { MC.close(); setTimeout(() => A.goalsFlow(pos), 350); }, 500);
    return reply('Let’s look at all of them, one step at a time.'); }
  if (a === 'kum') { const pos = T.x.pos, id = T.x.goal; setTimeout(() => A.kumGo(id, pos), 450); return reply('Let’s go to the water.'); }   // v1.93.7 (a draft for Mystic)
  if (a === 'method') { track('assist_method', {}); return askStop(0, 'One step at a time'); }
  if (a === 'keep') return askStop(r.i + 1, 'Kept');
  if (a === 'change') { const s = stops()[r.i]; r.sub = 'ask'; return reply(s.again, { opts: s.dates ? DATES : s.opts }); }
  if (a.startsWith('date:')) { const v = a.slice(5), d = v === 'eoy' ? new Date(new Date().getFullYear(), 11, 31) : A.addDays(new Date(), +v); return dateCard(A.ymd(d)); }
  if (a === 'talk') { r.m = 'talk';
    const q = T.c ? 'What’s on your mind about it?' : T.ci ? 'What comes up when you read these words?' : T.d ? 'What’s on your mind about it?' : 'Which idea is on your mind?';
    return reply('Okay.\n' + q, { opts: T.c || T.d ? ['I feel stuck', 'I’m excited about it', 'I’m not sure it matters'] : T.ci ? ['It feels true', 'It feels far away', 'I’m not sure'] : null }); }
  if (a === 'else') { r.m = 'else'; return reply('Sure.\nWhat’s on your mind?'); }
  if (a === 'words') { r.m = 'words'; const now = circleWords();
    return reply((now ? `It says: “${now}”\n` : '') + 'What would you love it to say?', { opts: null }); }
  if (a === 'start') { r.m = 'talk'; r.k = 'start'; r.n = 0; return reply('Let’s make it easy.\nWhat’s the very first thing you’d do?', { opts: ['Open my notes', 'Set a timer', 'Tell someone'] }); }
  if (a === 'day') { r.m = 'talk'; r.k = 'day'; r.n = 0; return reply('What would make today feel good?', { opts: ['Getting this done', 'Feeling calm', 'Time for me'] }); }
  if (a === 'home') { const list = A.ranked().slice(0, 2); r.m = 'home';
    return reply('Which of these does it help most?', { opts: [...list.map(c => CHIP(c.title, 'home:' + c.id)), CHIP('None of these', 'home:none')] }); }
  if (a.startsWith('home:')) { const id = a.slice(5); if (id === 'none') return done('It stays on its own');
    const c = A.byId(id); return c ? reply('Put it here?', { card: { k: 'home', id, label: 'Where it goes', now: c.title, yes: 'Put it there', no: 'Not now', yesd: 'Moved', nod: 'Left as it was' } }) : null; }
  if (a === 'plant') { r.m = 'plant'; return reply('What’s the idea?', { opts: null }); }
  return null;
}

/* ---------- what they say ---------- */
const tidy = t => { t = A.one(t).replace(/^(um+|so|well|okay|ok)[, ]+/i, ''); t = t.charAt(0).toUpperCase() + t.slice(1); return t && !/[.!?”]$/.test(t) ? t + '.' : t; };
const ADMIN = /\b(claude|note for|note to|noted for|put it in the queue)\b|^(change|make|add|remove|fix|move|rename|swap|replace|shorten|i want (you|her|the app|this|it) to)\b/i;
async function turn(text) {
  const r = R(), s = r.m === 'method' ? stops()[r.i] : null, pend = pendingCard();
  /* an admin’s note about the app: written lines can only guess, her server decides when it can */
  const j = await ask(text, s, pend);
  const note = j ? j.note : (A.isAdmin() && ADMIN.test(text) ? text : null);
  if (note && A.isAdmin()) { await queue(note, text); return reply('Got it. I’ll pass that on.' + reAsk(s), { tn: 'Noted for Claude', opts: s && r.sub !== 'check' ? (s.dates ? DATES : s.opts) : s ? [CHIP('Yes, still true', 'keep'), CHIP('It’s changed', 'change')] : null }); }
  if (s) {
    if (s.k === 'them' && /\b(just me|only me|no one|nobody|myself)\b/i.test(text)) return askStop(r.i + 1, 'This one’s for you');
    if (s.dates) { const d = parseDate(text); return d ? dateCard(d) : reply('I didn’t catch a date.\nTap one of these.', { opts: DATES }); }
    const now = (j && j.update && j.update.text) || tidy(text);
    return reply(j && j.say ? j.say : 'Here it is in a few words.', { card: fieldCard(s, now) });
  }
  if (r.m === 'words') { const now = (j && j.update && j.update.text) || tidy(text), was = circleWords();
    return reply(j && j.say ? j.say : 'How about this?', { card: { k: 'words', label: A.cname(T.x.pos), was, now, yes: was ? 'Update it' : 'Save it', no: was ? 'Keep mine' : 'Not now' } }); }
  if (r.m === 'plant') return reply('Plant this one?', { card: { k: 'idea', label: 'A new seed', now: tidy(text), yes: 'Plant it', no: 'Not now', yesd: 'Planted', nod: 'Not planted' } });
  /* talking it through: her reply, and when what they said changes something here, the change waits on a card */
  if (j && j.say) {
    const u = j.update && T.c ? STOPS.find(x => x.k === j.update.field && (!x.only || x.only(T.c))) : null;
    if (u && j.update.text && u.k !== 'date') return reply(j.say, { card: fieldCard(u, j.update.text) });
    return reply(j.say, { opts: j.options || null });
  }
  /* without her server: a few written lines that fit what they chose, then the way out */
  const FALL = { start: [['That’s a good first step.\nWhen could you do it?', ['Right now', 'Later today', 'Tomorrow']]],
    day: [['That sounds good.\nWhat’s one thing that would help?', ['A short walk', 'One thing at a time', 'Asking for help']]],
    talk: [['Thank you for telling me.\nWhat matters most about that?'], ['That makes sense.\nWhat would help, even a little?'], ['I hear you.\nWhat would you love to happen next?']] }[r.k] ;
  const list = FALL || [['Thank you for telling me.\nWhat matters most about that?'], ['That makes sense.\nWhat would help, even a little?'], ['I hear you.\nWhat would you love to happen next?']];
  r.n = (r.n || 0) + 1;
  if (r.k && r.n > list.length) return done('You’ve got this');
  const [say, opts] = list[(r.n - 1) % list.length]; return reply(say, { opts: opts || null });
}
const reAsk = s => { if (!s) return '\nWhat else is on your mind?'; return '\n' + (R().sub === 'check' ? 'Is that still true?' : s.again || s.ask); };
const pendingCard = () => { const ms = (T.th.msgs || []); for (let i = ms.length - 1; i >= 0; i--) if (ms[i].role === 'assistant') return ms[i].card && !ms[i].card.done ? ms[i] : null; return null; };
function fieldCard(s, now) { const was = s.k === 'step' ? '' : s.has(T.c);
  return { k: s.k, label: s.label, was, now, yes: s.k === 'step' ? 'Add it' : was ? 'Update it' : 'Save it', no: was ? 'Keep mine' : 'Not now', yesd: s.k === 'step' ? 'Added' : 'Saved', nod: was ? 'Kept yours' : 'Not saved' }; }
function dateCard(v) { const was = T.c.target_date ? A.fmtDate(T.c.target_date) : '';
  return reply('Like this?', { card: { k: 'date', v, label: 'By when', was, now: A.fmtDate(v), yes: was ? 'Update it' : 'Save it', no: was ? 'Keep mine' : 'Not now', yesd: 'Saved', nod: was ? 'Kept yours' : 'Not saved' } }); }
function parseDate(t) {
  const m = t.toLowerCase().match(/(\d+|a|an|one|two|three|six)\s*(day|week|month|year)s?/), n = m ? ({ a: 1, an: 1, one: 1, two: 2, three: 3, six: 6 }[m[1]] || +m[1]) : 0;
  if (m) { const d = new Date(); if (m[2] === 'day') d.setDate(d.getDate() + n); if (m[2] === 'week') d.setDate(d.getDate() + 7 * n); if (m[2] === 'month') d.setMonth(d.getMonth() + n); if (m[2] === 'year') d.setFullYear(d.getFullYear() + n); return A.ymd(d); }
  if (/end of (the )?year/i.test(t)) return A.ymd(new Date(new Date().getFullYear(), 11, 31));
  let d = new Date(t); if (isNaN(d)) d = new Date(t + ' ' + new Date().getFullYear()); if (isNaN(d)) return null;
  if (d < new Date()) d.setFullYear(d.getFullYear() + 1); return A.ymd(d);
}
const wasOf = ci => ((((ci.deep || {}).headline_was) || {}).text || ci.old_self || '').trim();
const goalOf = () => T.x.view === 'goal' && T.x.goal ? A.byId(T.x.goal) : null;
const circleWords = () => { if (T.x.view === 'was') return wasOf(T.ci); const g = goalOf(); if (g) return g.title; const h = T.x.pos === 1 && A.fiveOf().length ? A.hlOf() : null; return ((h && h.text) || T.ci.vision_lake || T.ci.vision_river || T.ci.vision || '').trim(); };

/* ---------- a card: they decide ---------- */
async function card(m, yes) {
  const c = m.card; c.done = yes ? 'yes' : 'no'; track('assist_card', { k: c.k, yes });
  if (yes) { try { await save(c); } catch (e) { c.done = ''; return reply('That didn’t save.\nTry again in a moment?', { card: c }); } A.render(); }
  const r = R(), pre = yes ? (c.k === 'idea' ? 'Planted' : c.k === 'step' ? 'Added' : c.k === 'home' ? 'Moved' : 'Saved') : 'Kept as it was';
  if (r.m === 'method') return askStop(r.i + 1, pre);
  return done(pre);
}
async function save(c) {
  const cur = T.c;
  if (c.k === 'a' || c.k === 'b') return A.setHead(cur, c.k, c.now);
  if (c.k === 'date') return A.patch('currents', cur, { target_date: c.v });
  if (c.k === 'them') return A.patch('currents', cur, { them: c.now });
  if (c.k === 'step') return A.insert('drops', { title: c.now.replace(/\.$/, ''), current_id: cur.id, step: 4, position: A.dropsOf(cur.id).length, notes: '' });
  if (c.k === 'home') { const d = T.d; return A.patch('drops', d, { current_id: c.id }); }
  if (c.k === 'idea') return A.insert('ripples', { text: c.now.replace(/\.$/, ''), growth: 'seed', current_id: null });
  if (c.k === 'words' && goalOf()) return A.patch('currents', goalOf(), { title: c.now.replace(/\.$/, '') });
  if (c.k === 'words' && T.x.view === 'was') { const ci = T.ci, hw = (ci.deep || {}).headline_was, up = { old_self: c.now, updated_at: A.nowIso() };
    if (hw && hw.text) up.deep = { ...(ci.deep || {}), headline_was: { ...hw, text: c.now, by: 'me', at: A.nowIso() } };
    return A.patch('circles', ci, up); }
  if (c.k === 'words') { const ci = T.ci, up = { vision_lake: c.now, updated_at: A.nowIso() }, h = T.x.pos === 1 ? A.hlOf() : null;
    if (h) up.deep = { ...(ci.deep || {}), headline: { ...h, text: c.now, by: 'me', at: A.nowIso() } };
    return A.patch('circles', ci, up); }
}

/* ---------- her server ----------
   mystica-moment, mode 'assist': her reply in simple words, and when there’s something to save, the words for it
   ({ assist: true, say, options, update: { field, text }, note }). Until it’s deployed with that mode, she uses the
   written lines above (the old function answers another mode, without assist: true, so it’s set aside) */
let srv = null;
function about() {
  if (T.c) { const c = T.c; return { kind: 'current', title: c.title, fields: { a: A.head(c, 'a'), b: A.head(c, 'b'), date: c.target_date || '', them: hasThem(c) ? (c.them || '') : undefined, steps: A.dropsOf(c.id).slice(0, 5).map(d => d.title) } }; }
  if (T.ci) return { kind: 'circle', name: A.cname(T.x.pos), area: A.CIRC_SHORT[T.x.pos - 1], words: circleWords(), view: T.x.view === 'was' ? 'who they were' : 'who they are becoming' };
  if (T.d) { const cur = A.byId(T.d.current_id); return { kind: 'drop', title: T.d.title, current: cur ? cur.title : '' }; }
  return { kind: 'ideas', list: S.ripples.slice(0, 8).map(r => r.text) };
}
async function ask(text, s, pend) {
  if (srv === false) return null;
  const r = R(), task = s ? 'field' : r.m === 'words' ? 'field' : r.m === 'plant' ? 'none' : 'talk';
  if (task === 'none' && !A.isAdmin()) return null;
  const field = s ? { k: s.k, label: s.label, form: s.form, was: s.k === 'step' ? '' : s.has(T.c) } : r.m === 'words' ? (goalOf() ? { k: 'words', label: 'Their #1 goal here', form: 'a goal, present tense, as if it’s already true, short, starting with “I”', was: circleWords() } : T.x.view === 'was' ? { k: 'words', label: 'Who they were before', form: 'who they were before this journey: past tense, plain and kind, one short sentence, starting with “I was”', was: circleWords() } : { k: 'words', label: 'Who they are becoming here', form: 'present tense, as if it’s already true, starting with “I’m” or “I”', was: circleWords() }) : null;
  const body = { task, ctx: { screen: T.label, item: about(), field, revising: pend ? pend.card.now : '', known: A.talkKnown(), admin: A.isAdmin() },
    messages: (T.th.msgs || []).slice(-20).map(m => ({ role: m.role, text: m.text })) };
  try { const j = await MC.ask('assist', body); if (!j || !j.assist) { srv = false; return null; } srv = true;
    const cu = MC.curly; return { say: j.say ? cu(j.say) : '', options: Array.isArray(j.options) && j.options.length ? j.options.slice(0, 3).map(cu) : null,
      update: j.update && j.update.text ? { field: j.update.field, text: cu(j.update.text) } : null, note: j.note || null }; }
  catch (e) { return null; }
}

/* ---------- an admin’s notes: into the approvals queue, beside notes on videos and drafts ---------- */
async function queue(note, said) {
  const where = T.c ? `current “${T.c.title}”` : T.ci ? `the lake, ${A.cname(T.x.pos)}` : T.d ? `drop “${T.d.title}” (${T.x.from})` : 'Trees';
  const row = { kind: 'mystica', status: 'notes', title: 'Via Mystica: ' + A.one(note).slice(0, 70), notes: `${A.one(note)}\n\nSaid: “${A.one(said)}”\nWhere: ${where} · app ${A.VERSION}`,
    current_id: T.c ? T.c.id : null, decided_at: A.nowIso() };
  track('assist_admin_note', {});
  const cl = A.client();
  if (!cl || !S.user) { const q = JSON.parse(localStorage.getItem('mm-assist-notes') || '[]'); q.push({ ...row, created_at: A.nowIso() }); localStorage.setItem('mm-assist-notes', JSON.stringify(q)); return; }
  const { error } = await cl.from('approvals').insert({ ...row, user_id: S.user.id });
  if (error) console.warn('note not queued', error);
}
window.MMAssist = { open: openFor, place, spot: () => { const s = spot(); return s && s.ctx; } };
})();
