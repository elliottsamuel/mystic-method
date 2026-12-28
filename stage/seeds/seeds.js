/* Seeds (v1.94.0): the tab that was Trees. Every idea he talks through is a seed (a row in ripples), and each one can
   sit in one of five forests (the five circles), carry a few trees (free tags), and be linked to a current, or not.
   The list loads in with a soft rise, a few at a time; forests, trees, a current, search and two sorts narrow it.
   It reads and saves through the app’s own helpers (window.MMSeedsApi in v2.js), so its saves are the app’s saves. */
(() => {
'use strict';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
let A = null;
const api = () => A || (A = window.MMSeedsApi && window.MMSeedsApi());
const KEY = 'mm-seeds-f', PAGE = 14;
const F = Object.assign({ forest: 0, tree: '', cur: 'any', q: '', sort: 'new' }, (() => { try { return JSON.parse(sessionStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } })());
let shown = PAGE;
const keep = () => { try { const { q, ...rest } = F; sessionStorage.setItem(KEY, JSON.stringify(rest)); } catch (e) {} };
const RIVER = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 9c3 0 3 3 6 3s3-3 6-3 3 3 6 3M3 15c3 0 3 3 6 3s3-3 6-3 3 3 6 3" opacity=".9"/></svg>';
const BACK = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v4.4h-4.4"/></svg>';
const LENS = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>';

/* ---------- reading a seed ---------- */
const forestOf = r => r.forest || ((api().byId(r.current_id) || {}).circles || [])[0] || 0;
const treesOf = r => Array.isArray(r.trees) ? r.trees.filter(Boolean) : [];
const dayOf = r => r.created_at ? api().fmtDate(api().ymd(new Date(r.created_at))) : '';
/* a seed planted in a hurry has no name: its first sentence becomes the name, the rest the words under it */
function split(r) {
  const text = String(r.text || '').trim();
  if (r.title) return [r.title, text];
  const m = text.match(/^(.{12,90}?[.!?:…])\s+(.+)$/s);
  return m ? [m[1].replace(/[.:]$/, ''), m[2]] : [text, ''];
}
const allTrees = list => { const n = {}; list.forEach(r => treesOf(r).forEach(t => (n[t] = (n[t] || 0) + 1))); return Object.entries(n).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])); };
const retTxt = n => !n ? 'Tap each time it comes back to you' : n === 1 ? 'Once so far' : n + ' times so far';
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

/* ---------- which seeds show ---------- */
function filtered() {
  const { S, byId } = api(), q = F.q.trim().toLowerCase();
  let list = S.ripples.slice();
  if (F.forest) list = list.filter(r => forestOf(r) === F.forest);
  if (F.tree) list = list.filter(r => treesOf(r).includes(F.tree));
  if (F.cur === 'linked') list = list.filter(r => byId(r.current_id));
  else if (F.cur === 'none') list = list.filter(r => !byId(r.current_id));
  else if (F.cur !== 'any') list = list.filter(r => r.current_id === F.cur);
  if (q) list = list.filter(r => [r.title, r.text, ...treesOf(r), (byId(r.current_id) || {}).title].join(' ').toLowerCase().includes(q));
  const t = r => String(r.created_at || '');
  return list.sort(F.sort === 'back'
    ? (a, b) => (b.returns || 0) - (a.returns || 0) || String(b.returned_at || '').localeCompare(String(a.returned_at || '')) || t(b).localeCompare(t(a))
    : (a, b) => t(b).localeCompare(t(a)));
}

/* ---------- the page ---------- */
function view() {
  const a = api(); if (!a) return '';
  return `<div><header class="phead trees-head sd-head" role="img" aria-label="A seed, a sapling and a tree on a hill at dusk"><div class="ttl"><h1>Seeds</h1><p>Every idea you’ve talked through, planted in one of five forests.</p></div></header>
    <section class="sec sd" id="sd">${inner()}</section></div>`;
}
function inner() {
  const { S, esc, COL, cname, byId } = api(), all = S.ripples;
  const plant = `<button class="btn primary sd-plant" data-act="sd-plant"><span aria-hidden="true">+</span> Plant a seed</button>`;
  if (!all.length) return `<div class="sd-empty"><img src="stage/seeds/img/nav-seeds.png" alt="" width="56" height="56"><p>Every idea you talk through lands here as a seed, ready to come back to.</p>${plant}</div>`;
  const n = p => all.filter(r => forestOf(r) === p).length;
  const forests = `<div class="sd-forests" role="group" aria-label="Forests">
    <button class="sd-f${!F.forest ? ' on' : ''}" data-act="sd-forest" data-v="0" aria-pressed="${!F.forest}"><b>All</b><small>${all.length}</small></button>
    ${[1, 2, 3, 4, 5].map(p => `<button class="sd-f${F.forest === p ? ' on' : ''}" data-act="sd-forest" data-v="${p}" style="--c:${COL[p]}" aria-pressed="${F.forest === p}"><i></i><b>${esc(cname(p))}</b><small>${n(p)}</small></button>`).join('')}</div>`;
  /* the five forests side by side, as one bar: a quiet picture of where his thinking grows, and where it’s still */
  const bal = `<div class="sd-bal" aria-hidden="true">${[1, 2, 3, 4, 5].map(p => `<i style="--c:${COL[p]};flex-grow:${n(p) || 0.0001}"></i>`).join('')}</div>`;
  const quiet = [1, 2, 3, 4, 5].filter(p => n(p) <= Math.max(1, Math.floor(all.length * 0.06))), top = [1, 2, 3, 4, 5].sort((x, y) => n(y) - n(x))[0];
  const note = !F.forest && all.length >= 6 && n(top) / all.length >= 0.5 && quiet.length
    ? `<p class="sd-note">Most of your seeds grow in ${esc(cname(top))}. ${quiet.length === 1 ? esc(cname(quiet[0])) + ' is' : quiet.map(cname).map(esc).join(quiet.length === 2 ? ' and ' : ', ').replace(/, ([^,]*)$/, ' and $1') + ' are'} still quiet.</p>` : '';
  const curLab = F.cur === 'any' ? 'Any current' : F.cur === 'linked' ? 'Linked to a current' : F.cur === 'none' ? 'Not linked' : ((byId(F.cur) || {}).title || 'Any current');
  const inForest = F.forest ? all.filter(r => forestOf(r) === F.forest) : all, trees = allTrees(inForest);
  const treeRow = `<div class="sd-trees" role="group" aria-label="Current and trees"><button class="sd-cur${F.cur !== 'any' ? ' on' : ''}" data-act="sd-curpick">${RIVER}<span>${esc(curLab)}</span><b aria-hidden="true">⌄</b></button>${trees.length ? '<i class="sd-sep" aria-hidden="true"></i>' : ''}${trees.map(([t, c]) => `<button class="sd-t${F.tree === t ? ' on' : ''}" data-act="sd-tree" data-v="${esc(t)}" aria-pressed="${F.tree === t}">${esc(t)}<small>${c}</small></button>`).join('')}</div>`;
  const search = `<div class="sd-top"><label class="sd-q">${LENS}<input type="search" name="sd-q" value="${esc(F.q)}" placeholder="Search" enterkeyhint="search" autocomplete="off" aria-label="Search your seeds"></label><button class="btn primary sd-plant sd-plant-s" data-act="sd-plant"><span aria-hidden="true">+</span> Plant a seed</button></div>`;
  return forests + bal + note + search + treeRow + `<div id="sd-out">${listHtml()}</div>`;
}
function listHtml() {
  const { esc } = api(), list = filtered(), any = F.forest || F.tree || F.cur !== 'any' || F.q.trim();
  const sort = `<div class="sd-sort" role="group" aria-label="Sort"><button data-act="sd-sort" data-v="new" aria-pressed="${F.sort === 'new'}" class="${F.sort === 'new' ? 'on' : ''}">Newest</button><button data-act="sd-sort" data-v="back" aria-pressed="${F.sort === 'back'}" class="${F.sort === 'back' ? 'on' : ''}">Returned to</button></div>`;
  const count = `<div class="sd-count"><p aria-live="polite">${plural(list.length, 'seed')}${any ? ` · <button class="sd-clear" data-act="sd-clear">Show all</button>` : ''}</p>${sort}</div>`;
  if (!list.length) return count + `<p class="empty-note sd-none">No seeds here yet.</p>`;
  return count + `<div class="sd-list" id="sd-list">${list.slice(0, shown).map((r, i) => cardHtml(r, i)).join('')}</div>${list.length > shown ? `<div class="sd-more" id="sd-more" aria-hidden="true"><i></i><i></i><i></i></div>` : ''}`;
}
function cardHtml(r, i) {
  const { esc, COL, cname, byId } = api(), f = forestOf(r), cur = byId(r.current_id), [t, b] = split(r), tr = treesOf(r);
  return `<button class="sd-card" data-act="sd-open" data-id="${r.id}" style="--c:${f ? COL[f] : 'rgba(238,241,247,.35)'};--i:${i % PAGE}">
    <span class="sd-k"><i></i>${f ? esc(cname(f)) : 'No forest yet'}${tr.length ? `<em>${tr.map(esc).join(' · ')}</em>` : ''}<time>${dayOf(r)}</time></span>
    <span class="sd-tt">${esc(t)}</span>${b ? `<span class="sd-b">${esc(b)}</span>` : ''}
    ${cur || r.returns ? `<span class="sd-ft">${cur ? `<span class="sd-c">${RIVER}<span>${esc(cur.title)}</span></span>` : '<span></span>'}${r.returns ? `<span class="sd-r" aria-label="Returned to ${plural(r.returns, 'time')}">${BACK}${r.returns}</span>` : ''}</span>` : ''}</button>`;
}

/* ---------- painting what changed, without redrawing the page ---------- */
const here = () => $('#app #sd');
function paint(all) { const s = here(); if (!s) return; if (all) s.innerHTML = inner(); else { const o = $('#sd-out', s); if (o) o.innerHTML = listHtml(); } watch(); }
let io = null;
function watch() {
  if (io) io.disconnect(); const m = $('#app #sd-more'); if (!m || !('IntersectionObserver' in window)) return;
  io = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return;
    const list = filtered(), from = shown; shown += PAGE; const box = $('#app #sd-list'); if (!box) return;
    box.insertAdjacentHTML('beforeend', list.slice(from, shown).map((r, i) => cardHtml(r, i)).join(''));
    if (list.length <= shown) $('#app #sd-more').remove(); else watch(); }, { rootMargin: '200px' });
  io.observe(m);
}
/* the round + steps aside while the pink Plant a seed button is on screen, so there’s one way to plant at a time */
let pio = null, pel = null;
const plantSeen = on => document.documentElement.classList.toggle('sd-plant-vis', on);
function bindPlant() { const el = $('#app .sd-plant'); if (el === pel) return; pel = el; if (pio) pio.disconnect(); if (!el) return plantSeen(false);
  if (!('IntersectionObserver' in window)) return; pio = new IntersectionObserver(es => plantSeen(es[es.length - 1].isIntersecting), { rootMargin: '0px 0px -90px 0px' }); pio.observe(el); }
new MutationObserver(() => { if ($('#app #sd-more') && !$('#app #sd-more').dataset.w) { $('#app #sd-more').dataset.w = 1; watch(); } bindPlant(); }).observe(document.getElementById('app'), { childList: true, subtree: true });

/* ---------- sheets ---------- */
const backBtn = (act = 'close', id = '') => `<button class="btn" data-act="${act}"${id ? ` data-id="${id}"` : ''}>‹ Back</button>`;
function open(id) {
  const a = api(), r = a.S.ripples.find(x => x.id === id); if (!r) return;
  const { esc, COL, cname, byId, GROWTH, GICON } = a, f = forestOf(r), cur = byId(r.current_id), [t, b] = split(r), tr = treesOf(r);
  a.openSheet(`<p class="eyebrow sd-eb" style="--c:${f ? COL[f] : 'var(--faint)'}"><i></i>${f ? esc(cname(f)) : 'Seed'} · ${dayOf(r)}</p>
    <h2 class="sd-h">${esc(t)}</h2>${b ? `<div class="sd-full">${b.split(/\n+/).map(p => `<p>${esc(p)}</p>`).join('')}</div>` : ''}
    <dl class="sd-meta">
      <div><dt>Current</dt><dd>${cur ? `<button class="sd-go" data-act="open" data-id="${cur.id}">${RIVER}<span>${esc(cur.title)}</span><b aria-hidden="true">›</b></button>` : '<span class="sd-dim">Not linked to a current</span>'}</dd></div>
      ${tr.length ? `<div><dt>Trees</dt><dd class="sd-tl">${tr.map(x => `<span>${esc(x)}</span>`).join('')}</dd></div>` : ''}
      <div><dt>Growth</dt><dd class="sd-gr">${GICON[r.growth] || GICON.seed}${GROWTH[r.growth] || 'Seed'}</dd></div>
    </dl>
    <button class="sd-ret" data-act="sd-return" data-id="${r.id}">${BACK}<span>I came back to this<small>${retTxt(r.returns)}</small></span></button>
    <div class="btns">${backBtn()}<button class="btn primary" data-act="sd-edit" data-id="${r.id}">Edit</button></div>`);
}
const forestChips = on => `<div class="chips sd-fc" data-group="sd-forest">${[1, 2, 3, 4, 5].map(p => `<button type="button" class="chip${on === p ? ' on' : ''}" data-act="sd-fchip" data-v="${p}" style="--c:${api().COL[p]}">${api().esc(api().cname(p))}</button>`).join('')}</div>`;
const curSelect = sel => { const { active, esc } = api(), list = active().filter(c => c.kind !== 'life');
  return `<label class="field"><span>Current <em class="opt">optional</em></span><div class="fbox"><select name="sd-cur"><option value="">Not linked to a current</option>${list.map(c => `<option value="${c.id}"${c.id === sel ? ' selected' : ''}>${esc(c.title)}</option>`).join('')}</select></div></label>`; };
function plant() {
  const a = api();
  a.openSheet(`<p class="eyebrow">Seeds</p><h2>What’s the idea?</h2>
    ${a.field({ name: 'sd-text', label: 'The idea', ph: 'Say it or write it…', tall: true })}
    <div class="field"><span>Forest <em class="opt">optional</em></span>${forestChips(F.forest || 0)}</div>
    ${curSelect(F.cur !== 'any' && F.cur !== 'linked' && F.cur !== 'none' ? F.cur : '')}
    <div class="btns">${backBtn()}<button class="btn primary" data-act="sd-plant-go">Plant it</button></div>`, null, { roomy: true });
}
function edit(id) {
  const a = api(), r = a.S.ripples.find(x => x.id === id); if (!r) return;
  const { esc, field, GROWTH, GICON, S } = a, mine = treesOf(r), known = allTrees(S.ripples).map(x => x[0]);
  const names = [...new Set([...mine, ...known])];
  a.openSheet(`<p class="eyebrow">Tend this seed</p><h2>${esc(split(r)[0])}</h2>
    ${field({ name: 'sd-title', label: 'Name <em class="opt">optional</em>', value: r.title || '', input: true, mic: false, ph: 'A few words to find it by' })}
    ${field({ name: 'sd-text', label: 'The idea', value: r.text, tall: true })}
    <div class="field"><span>Forest</span>${forestChips(forestOf(r))}</div>
    <div class="field"><span>Trees <em class="opt">optional</em></span><div class="chips sd-tc" data-group="sd-trees">${names.map(t => `<button type="button" class="chip${mine.includes(t) ? ' on' : ''}" data-act="chip" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div></div>
    ${field({ name: 'sd-newtree', value: '', input: true, mic: false, ph: '+ A new tree' })}
    ${curSelect(r.current_id || '')}
    <div class="field"><span>Growth</span><div class="growths">${Object.keys(GROWTH).map(g => `<button type="button" class="gopt${(r.growth || 'seed') === g ? ' on' : ''}" data-act="growth" data-g="${g}">${GICON[g]}${GROWTH[g]}</button>`).join('')}</div></div>
    <div class="btns">${backBtn('sd-open', r.id)}<button class="btn primary" data-act="sd-save" data-id="${r.id}">Save</button></div>
    <div class="btns sd-more-acts"><button class="btn" data-act="ripple-current" data-id="${r.id}">Make it a current</button><button class="btn" data-act="sd-del" data-id="${r.id}"><span class="danger">Let it go</span></button></div>`, null, { roomy: true });
}
function confirmDel(id) {
  const a = api(), r = a.S.ripples.find(x => x.id === id); if (!r) return;
  a.openSheet(`<p class="eyebrow">Seeds</p><h2>Let this seed go?</h2><p class="lede">“${a.esc(split(r)[0])}” leaves your seeds for good.</p>
    <div class="btns">${backBtn('sd-edit', r.id)}<button class="btn sd-danger" data-act="sd-del-yes" data-id="${r.id}">Let it go</button></div>`);
}
function curPick() {
  const { S, esc, byId, openSheet, COL } = api(), n = id => S.ripples.filter(r => r.current_id === id).length;
  const linked = [...new Set(S.ripples.map(r => r.current_id).filter(id => byId(id)))].map(byId).sort((x, y) => n(y.id) - n(x.id));
  const opt = (v, label, c, dot) => `<button class="row sd-pick${F.cur === v ? ' on' : ''}" data-act="sd-cur" data-v="${v}" style="--c:${dot || 'var(--b)'}"><span class="dot"></span><span class="t">${esc(label)}</span>${c != null ? `<span class="n">${c}</span>` : ''}</button>`;
  openSheet(`<p class="eyebrow">Seeds</p><h2>Seeds for which current?</h2>
    <div class="list pick">${opt('any', 'Any current, or none', S.ripples.length, 'rgba(238,241,247,.5)')}${opt('linked', 'Linked to a current', S.ripples.filter(r => byId(r.current_id)).length)}${opt('none', 'Not linked to a current', S.ripples.filter(r => !byId(r.current_id)).length, 'rgba(238,241,247,.25)')}</div>
    ${linked.length ? `<p class="sd-lab sd-lab2">Currents with seeds</p><div class="list pick">${linked.map(c => opt(c.id, c.title, n(c.id), COL[(c.circles || [])[0]])).join('')}</div>` : ''}
    <div class="btns">${backBtn()}</div>`);
}

/* ---------- saving ---------- */
const chosenForest = () => { const on = $('#card .sd-fc .chip.on'); return on ? +on.dataset.v : null; };
async function doPlant(btn) {
  const a = api(), text = a.one(a.val('sd-text')); if (!text) return a.need('sd-text', 'Write the idea first.');
  const cur = a.val('sd-cur') || null, forest = chosenForest() || (((a.byId(cur) || {}).circles || [])[0] || null);
  btn.disabled = true; a.stopMic();
  try { await a.insert('ripples', { text, current_id: cur, growth: 'seed', forest, trees: [] }); } catch (e) { btn.disabled = false; return; }
  a.closeSheet(); a.track('seed_planted', { forest: forest || 0, linked: !!cur });
  /* make sure the new seed shows: if a filter would hide it, show everything */
  if ((F.forest && F.forest !== forest) || F.tree || F.q || (F.cur !== 'any' && F.cur !== cur && !(F.cur === 'linked' && cur) && !(F.cur === 'none' && !cur))) Object.assign(F, { forest: 0, tree: '', cur: 'any', q: '' });
  F.sort = 'new'; shown = PAGE; keep(); paint(true); a.toast('Planted.');
}
async function doSave(id, btn) {
  const a = api(), r = a.S.ripples.find(x => x.id === id); if (!r) return;
  const text = a.one(a.val('sd-text')); if (!text) return a.need('sd-text', 'Write the idea first.');
  const extra = a.val('sd-newtree').split(',').map(s => a.one(s)).filter(Boolean);
  const trees = [...new Set([...$$('#card .sd-tc .chip.on').map(x => x.dataset.v), ...extra])];
  const g = ($('#card .gopt.on') || {}).dataset;
  btn.disabled = true; a.stopMic();
  try { await a.patch('ripples', r, { title: a.one(a.val('sd-title')) || null, text, forest: chosenForest(), trees, current_id: a.val('sd-cur') || null, growth: (g && g.g) || r.growth || 'seed' }); }
  catch (e) { btn.disabled = false; return; }
  paint(true); open(id); a.toast('Saved.');
}
async function doReturn(id, btn) {
  const a = api(), r = a.S.ripples.find(x => x.id === id); if (!r) return;
  btn.disabled = true;
  try { await a.patch('ripples', r, { returns: (r.returns || 0) + 1, returned_at: a.nowIso() }); } catch (e) { btn.disabled = false; return; }
  a.track('seed_returned'); btn.classList.add('done'); const s = $('small', btn); if (s) s.textContent = retTxt(r.returns);
  btn.disabled = false; paint(); }

/* ---------- taps ---------- */
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-act^="sd-"]'); if (!el || !api()) return;
  const act = el.dataset.act, id = el.dataset.id, v = el.dataset.v;
  switch (act) {
    case 'sd-plant': return plant();
    case 'sd-plant-go': return doPlant(el);
    case 'sd-forest': F.forest = +v; F.tree = ''; shown = PAGE; keep(); return paint(true);
    case 'sd-tree': F.tree = F.tree === v ? '' : v; shown = PAGE; keep(); return paint(true);
    case 'sd-sort': F.sort = v; shown = PAGE; keep(); return paint();
    case 'sd-curpick': return curPick();
    case 'sd-cur': F.cur = v; shown = PAGE; keep(); api().closeSheet(); return paint(true);
    case 'sd-clear': Object.assign(F, { forest: 0, tree: '', cur: 'any', q: '' }); shown = PAGE; keep(); return paint(true);
    case 'sd-open': return open(id);
    case 'sd-edit': return edit(id);
    case 'sd-save': return doSave(id, el);
    case 'sd-return': return doReturn(id, el);
    case 'sd-del': return confirmDel(id);
    case 'sd-del-yes': { const a = api(), r = a.S.ripples.find(x => x.id === id); if (!r) return; el.disabled = true;
      try { await a.removeRow('ripples', r); } catch (err) { el.disabled = false; return; }
      a.closeSheet(); paint(true); return a.toast('Let go.'); }
    case 'sd-fchip': { const was = el.classList.contains('on'); $$('.chip', el.parentElement).forEach(x => x.classList.remove('on')); if (!was) el.classList.add('on'); return; }
  }
});
/* typing in the search: only the list repaints, so the field (and the keyboard) stay put */
document.addEventListener('input', e => { if (e.target.name !== 'sd-q' || !e.target.closest('#app')) return; F.q = e.target.value; shown = PAGE; paint(); });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.name === 'sd-q') e.target.blur(); });
/* buttons inside a sheet keep the keyboard up while he’s typing (forms on phones, rule 2) */
document.getElementById('card').addEventListener('mousedown', e => { const f = document.activeElement;
  if (f && f.matches && f.matches('#card textarea, #card input') && e.target.closest('#card .chip, #card .gopt, #card [data-act^="sd-"]')) e.preventDefault(); });
/* on the Seeds page the + plants a seed straight away */
document.getElementById('fab').addEventListener('click', e => { const a = api(); if (a && a.S.tab === 'ripples' && !a.S.detail) { e.stopImmediatePropagation(); plant(); } }, true);


window.MMSeeds = { view, open, plant, VERSION: 'seeds 1' };
})();
