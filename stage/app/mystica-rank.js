/* Mystica helps you prioritize: “Would you rather…”, two goals at a time, like an optometrist switching lenses.
   MysticaRank.open({ items: [{ id, title }], label, color, onSave: async ids => {}, onClose })
   The order comes from an insertion sort that finds each goal’s place by halving (binary search), so there are few
   questions: 1 for 2 goals, at most 3 for 3, at most 11 for 6. Every answer is kept, so Back simply takes the last one away.
   At the end they see the order, can move any goal up or down, and save it; onSave gets the ids, #1 first.
   Every word here is a draft for Mystic to change. */
(function () {
  'use strict';
  const ICON = 'stage/app/img/mystica-icon-132.webp';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const curly = s => String(s).replace(/(^|[\s(\[{“‘—-])"/g, '$1“').replace(/"/g, '”').replace(/(^|[\s(\[{“‘—-])'/g, '$1‘').replace(/'/g, '’');
  const track = (e, p) => { try { window.mmTrack && window.mmTrack(e, p || {}); } catch (x) {} };
  const BACK = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  const UP = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>';
  const DOWN = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  let el = null, o = {}, items = [], answers = [], stage = 'hello', order = [], saving = false;

  /* replay every answer so far: either the next question, or the finished order. answers[k] is true when they’d rather
     have the goal being placed than the one it’s compared with */
  function replay() {
    const sorted = [items[0]]; let k = 0;
    for (let i = 1; i < items.length; i++) {
      let lo = 0, hi = sorted.length;
      while (lo < hi) { const mid = (lo + hi) >> 1;
        if (k >= answers.length) return { q: [items[i], sorted[mid]], asked: k };
        if (answers[k++]) hi = mid; else lo = mid + 1; }
      sorted.splice(lo, 0, items[i]);
    }
    return { done: sorted, asked: k };
  }
  /* the most questions this many goals can take (sum of ceil(log2(i + 1))), so the count never runs past it */
  const most = n => { let t = 0; for (let i = 1; i < n; i++) t += Math.ceil(Math.log2(i + 1)); return t; };

  function shell(inner) {
    return `<div class="myr-bg" aria-hidden="true"></div><div class="myr-in">${inner}</div>`;
  }
  function backBtn(a) { return `<button type="button" class="myr-back" data-myr="${a}">${BACK}<span>Back</span></button>`; }
  function hello() {
    return shell(`${backBtn('close')}
      <div class="myr-her"><img src="${ICON}" alt="" width="64" height="64"><p class="myr-bub">Let me help you prioritize your&nbsp;goals.<small>I’ll show you two at a time. Tap the one you’d rather have, if you could only have one of&nbsp;them.</small></p></div>
      <p class="myr-k">${esc(o.label || 'Your goals')} · ${items.length} goals · ${items.length === 2 ? 'one question' : `about ${Math.round(most(items.length) * .85)} questions`}</p>
      <div class="myr-btns"><button type="button" class="myr-go" data-myr="start">Let’s do it</button></div>`);
  }
  function question(r) {
    const [a, b] = r.q, n = r.asked + 1, m = most(items.length);
    return shell(`${backBtn('undo')}
      <div class="myr-her sm"><img src="${ICON}" alt="" width="44" height="44"><p class="myr-bub">Would you&nbsp;rather…</p></div>
      <div class="myr-pair">
        <button type="button" class="myr-pick" data-myr="pick" data-v="1"><b>${esc(curly(a.title))}</b><small>and not “${esc(curly(b.title))}”</small></button>
        <span class="myr-or" aria-hidden="true">or</span>
        <button type="button" class="myr-pick" data-myr="pick" data-v="0"><b>${esc(curly(b.title))}</b><small>and not “${esc(curly(a.title))}”</small></button>
      </div>
      <p class="myr-count">Question ${n} of ${n > m ? n : 'up to ' + m}</p>`);
  }
  function result() {
    return shell(`${backBtn('undo')}
      <div class="myr-her sm"><img src="${ICON}" alt="" width="44" height="44"><p class="myr-bub">Here’s what matters most to you,&nbsp;in&nbsp;order.<small>Move any of them if it doesn’t feel right.</small></p></div>
      <ol class="myr-list">${order.map((g, i) => `<li class="${i === 0 ? 'myr-first' : ''}"><span class="myr-n">${i + 1}</span><b>${esc(curly(g.title))}</b>
        <span class="myr-mv"><button type="button" data-myr="up" data-i="${i}" aria-label="Move up"${i === 0 ? ' disabled' : ''}>${UP}</button><button type="button" data-myr="down" data-i="${i}" aria-label="Move down"${i === order.length - 1 ? ' disabled' : ''}>${DOWN}</button></span></li>`).join('')}</ol>
      <div class="myr-btns"><button type="button" class="myr-go" data-myr="save">Save this order</button><button type="button" class="myr-again" data-myr="again">Ask me again</button></div>`);
  }
  function paint(anim) {
    if (!el) return;
    let html;
    if (stage === 'hello') html = hello();
    else { const r = replay(); if (r.done) { if (stage !== 'result') { order = r.done.slice(); stage = 'result'; track('wyr_done', { n: items.length, asked: r.asked }); } html = result(); } else { stage = 'q'; html = question(r); } }
    el.innerHTML = html; el.dataset.s = stage;
    if (anim) { const p = el.querySelector('.myr-pair, .myr-list, .myr-her'); if (p) { p.classList.remove(anim); void p.offsetWidth; p.classList.add(anim); } }
  }
  function open(opts) {
    o = opts || {}; items = (o.items || []).filter(x => x && x.id != null).map(x => ({ id: x.id, title: x.title || '' }));
    if (items.length < 2 || el) return;
    answers = []; stage = 'hello'; order = []; saving = false;
    el = document.createElement('div'); el.className = 'myr'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Mystica helps you prioritize');
    if (o.color) el.style.setProperty('--c', o.color);
    document.body.appendChild(el); el.addEventListener('click', onClick);
    document.documentElement.classList.add('myr-open');
    rel = window.mmOv ? window.mmOv(() => close()) : null;   // the phone’s back and Escape close her too (v1.93.3)
    paint(); requestAnimationFrame(() => el && el.classList.add('up')); track('wyr_open', { n: items.length });
  }
  let rel = null;
  function close() {
    const e = el; el = null; if (!e) return; document.documentElement.classList.remove('myr-open'); if (rel) { const r = rel; rel = null; r(); }
    e.classList.remove('up'); setTimeout(() => e.remove(), 450); if (o.onClose) o.onClose();
  }
  async function onClick(e) {
    const b = e.target.closest('[data-myr]'); if (!b || b.disabled) return; const a = b.dataset.myr;
    if (a === 'close') return close();
    if (a === 'start') { stage = 'q'; return paint('fwd'); }
    if (a === 'pick') { b.classList.add('chosen'); const v = b.dataset.v === '1'; setTimeout(() => { answers.push(v); paint('fwd'); }, 220); return; }
    if (a === 'undo') { if (stage === 'result') { stage = 'q'; answers.pop(); return paint('bwd'); } if (!answers.length) { stage = 'hello'; return paint('bwd'); } answers.pop(); return paint('bwd'); }
    if (a === 'again') { answers = []; stage = 'q'; track('wyr_again'); return paint('fwd'); }
    if (a === 'up' || a === 'down') { const i = +b.dataset.i, j = a === 'up' ? i - 1 : i + 1; if (j < 0 || j >= order.length) return;
      [order[i], order[j]] = [order[j], order[i]]; el.innerHTML = result(); const li = el.querySelectorAll('.myr-list li')[j]; if (li) li.classList.add('moved'); return; }
    if (a === 'save') { if (saving) return; saving = true; b.disabled = true; b.textContent = 'Saving…';
      try { if (o.onSave) await o.onSave(order.map(g => g.id)); track('wyr_save', { n: order.length }); close(); }
      catch (err) { console.error(err); saving = false; b.disabled = false; b.textContent = 'Try saving again'; } }
  }
  window.MysticaRank = { open, close, isOpen: () => !!el, _replay: () => replay(), _most: most };
})();
