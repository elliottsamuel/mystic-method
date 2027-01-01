/* The stage drawer (v0.5, calm): one script tag on any stage page.
   <script src="/stage/drawer/drawer.js" data-project="Mystic Studios" data-version="v0.1" data-status="Beta · Open to collaborators"
     data-notes='[["v0.1","What changed",["A change","Another"]]]' data-working='["What’s being built"]' data-live="/" (or "auto": __stageAlias.live,
     else the path without /stage; leave it out when there’s no live version yet)
     data-reopen="version|never" data-defer-to=".vn" data-collab="no" data-app="mm"></script>
   - A control room, not a show: quiet, neutral, one line at the top (project, version, Beta), one pink thing (Share a thought) and a short
     list of rows. Anything secondary (what’s new, what stage is) stays folded until tapped.
   - Closed: the tiniest line at the top edge, there for whoever looks. Tap or pull it down to open; pull up, tap it, ✕, Esc or tap outside to close.
   - Open, a swipe that starts on the drawer or within about 120 px below its edge (an invisible catch zone) moves the drawer, so a swipe
     up just under it closes it. Only a swipe that starts further down scrolls the page.
   - It opens by itself once: on a page’s first visit, so people learn it’s there, and on the first visit to a new version (unless
     data-reopen="never"), with what’s new open at the top. Then only when they open it. Never while something else is speaking.
   - Share a thought opens the shared sheet (/stage/feedback/feedback.js): the page’s own skin when it has one (window.StageFeedback.open),
     otherwise the studio’s quiet skin. The drawer stays open under it, so closing the sheet returns to the drawer as it was.
   - If code ever closes it (StageDrawer.close()), it slides up and the tab pulses once, so they see where it went.
   - data-app="mm": the Mystic Method app, whose version and notes come from MMApp. Never runs inside the New user view. */
(function () {
  'use strict';
  if (window.__stageDrawer) return; window.__stageDrawer = true;
  try { if (window.name === 'mm-nux' || window.parent !== window) return; } catch (e) { return; }
  const me = document.currentScript; if (!me) return;
  const BASE = me.src.replace(/[^/]*(\?.*)?$/, ''), ds = me.dataset;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const json = s => { try { return s ? JSON.parse(s) : null; } catch (e) { return null; } };
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const CATCH = 120;   // px below the open drawer that still belong to it
  /* 404.html can show a stage page at an alias address (/studio/stage shows /stage/studio/): both share one memory */
  const ALIAS = () => window.__stageAlias || null;
  const KEY = 'stage-drawer:' + ((ALIAS() && ALIAS().stage) || location.pathname);

  function cfg() {
    const c = { project: ds.project || document.title.replace(/^\[STAGING\]\s*/, ''), version: ds.version || '', status: ds.status || '',
      notes: json(ds.notes) || [], working: json(ds.working) || [], collab: ds.collab !== 'no', live: '' };
    if (ds.live === 'auto') c.live = (ALIAS() && ALIAS().live) || location.pathname.replace(/^\/stage(?=\/)/, '') || '/';
    else if (ds.live) c.live = ds.live;
    if (ds.app === 'mm' && window.MMApp) {
      const V = String(MMApp.VERSION || ''), major = (/v(\d+)\./.exec(V) || [, '1'])[1];
      c.version = V.replace(/\s*\(staging\)/, '') || c.version;
      if (MMApp.NOTES) c.notes = Object.keys(MMApp.NOTES).map(Number).sort((a, b) => b - a).map(n => ['v' + major + '.' + n, MMApp.NOTES[n]]);
    }
    return c;
  }

  function addHead() {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = BASE + 'drawer.css?v=7'; document.head.appendChild(l);
  }

  const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const CHEV = '<svg class="stg-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';

  /* ---------- the drawer ---------- */
  let C, root, panel, card, handle, catcher, state = 'closed', h = 0, cardH = 0, closeT = 0;

  function noteLi([v, t, list], i) {
    const more = i === 0 && Array.isArray(list) && list.length ? `<ul>${list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
    return `<li${i >= 1 ? ' hidden' : ''}><span class="stg-nv">${esc(v)}</span><span class="stg-nt">${esc(t)}${more}</span></li>`;
  }
  function cardHtml() {
    const v = C.version ? C.version.replace(/^v?/, 'v') : '';
    const beta = /beta/i.test(C.status) || !C.status;
    const latest = C.notes[0] ? C.notes[0][1] : '';
    const about = ds.app === 'mm' ? 'The stage version of the app: the next version, tried here before it goes live. Things may change, or&nbsp;break.'
      : 'Where new versions get tried before they go live. Things here may change, or&nbsp;break.';
    return `<div class="stg-in">
      <div class="stg-top"><p class="stg-name" id="stg-t" tabindex="-1"><b>${esc(C.project)}</b>${v ? `<span class="stg-v">${esc(v)}</span>` : ''}${beta ? '<span class="stg-beta">Beta</span>' : ''}</p>
        <button type="button" class="stg-x" data-stg="close" aria-label="Close">${X}</button></div>
      <p class="stg-ctx" hidden>${esc(ds.context || 'This is the stage: Mystic’s work before it’s out. Share a thought, or see what’s new.')}</p>
      <button type="button" class="stg-go" data-stg="share">Share a thought</button>
      <div class="stg-links">
        ${C.notes.length ? `<button type="button" class="stg-link" data-stg="notes" aria-expanded="false" aria-controls="stg-notes"><span class="stg-l">What’s new<small>${esc(latest)}</small></span>${CHEV}</button>
        <div class="stg-fold" id="stg-notes" hidden><ol class="stg-notes">${C.notes.map(noteLi).join('')}</ol>${C.notes.length > 1 ? '<button type="button" class="stg-more" data-stg="allnotes">Earlier versions</button>' : ''}</div>` : ''}
        ${C.live ? `<a class="stg-link" href="${esc(C.live)}"><span class="stg-l">Go to the live version</span>${CHEV}</a>` : ''}
        ${ds.app === 'mm' && window.MMNux ? `<button type="button" class="stg-link" data-stg="fresh"><span class="stg-l">Start fresh<small>See the new onboarding. Your real account stays as it&nbsp;is.</small></span>${CHEV}</button>` : ''}
        <button type="button" class="stg-link" data-stg="about" aria-expanded="false" aria-controls="stg-about"><span class="stg-l">What is stage?</span>${CHEV}</button>
        <div class="stg-fold" id="stg-about" hidden><p>${about}</p>${C.working.length ? `<p class="stg-k">Now building</p><ul class="stg-now">${C.working.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}${C.collab ? '<p>Share a thought: what works, what doesn’t, what you’d love to make together. It comes straight to&nbsp;Mystic.</p>' : ''}</div>
      </div>
    </div>`;
  }

  function build() {
    C = cfg();
    root = document.createElement('div'); root.className = 'stg anim';
    root.innerHTML = `<div class="stg-shade" data-stg="close"></div><div class="stg-catch" data-stg="close" aria-hidden="true"></div>
      <div class="stg-panel" id="stg-panel" role="region" aria-label="About this stage page">
        <div class="stg-card">${cardHtml()}</div>
        <button type="button" class="stg-handle" aria-controls="stg-panel" aria-expanded="false" aria-label="Stage: about this page"><span class="stg-grip" aria-hidden="true"></span></button>
      </div>`;
    document.body.appendChild(root);
    panel = root.querySelector('.stg-panel'); card = root.querySelector('.stg-card');
    handle = root.querySelector('.stg-handle'); catcher = root.querySelector('.stg-catch');
    measure();
    wire();
    /* fonts arriving (or a fold opening) change the card’s height: keep it snug */
    const snug = () => { if (drag && drag.moved) return; measure(); if (state !== 'closed') setH(cardH); };
    if (window.ResizeObserver) new ResizeObserver(snug).observe(card);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(snug);
  }
  function refresh() {   // the app’s version can change under us; rebuild the words when opening
    const n = cfg(); if (JSON.stringify(n) === JSON.stringify(C)) return;
    C = n; card.innerHTML = cardHtml();
  }
  function measure() { cardH = card.offsetHeight; }
  function setH(v) { h = v; root.style.setProperty('--h', v + 'px'); }
  function go(s, opts = {}) {
    if (s === 'full') s = 'half';   // one open state now; 'full' kept for callers
    clearTimeout(closeT);
    const was = state; state = s;
    root.classList.add('anim'); root.classList.toggle('closing', s === 'closed');
    if (s !== 'closed') { root.classList.add('open'); if (was === 'closed') refresh(); }
    root.classList.toggle('half', s === 'half');
    measure();
    document.documentElement.classList.toggle('stg-open', s !== 'closed');
    handle.setAttribute('aria-expanded', String(s !== 'closed'));
    handle.setAttribute('aria-label', s === 'closed' ? 'Stage: about this page' : 'Close the stage drawer');
    if (opts.instant) { root.classList.remove('anim'); setH(s === 'closed' ? 0 : cardH); }
    else requestAnimationFrame(() => setH(s === 'closed' ? 0 : cardH));
    if (s === 'closed') {
      closeT = setTimeout(() => {
        root.classList.remove('open', 'closing');
        if (opts.auto && was !== 'closed') { handle.classList.remove('stg-pulse'); void handle.offsetWidth; handle.classList.add('stg-pulse'); }   // closed by code: show where it went
      }, still.matches ? 10 : 320);
      if (root.contains(document.activeElement)) try { handle.focus({ preventScroll: true }); } catch (e) {}
      document.removeEventListener('keydown', onKey);
    } else {
      document.addEventListener('keydown', onKey);
      if (was === 'closed') { mark(); if (opts.focus) setTimeout(() => { try { root.querySelector('#stg-t').focus({ preventScroll: true }); } catch (e) {} }, 60); }
    }
  }
  function mark() { try { localStorage.setItem(KEY, C.version || '1'); } catch (e) {} }
  function onKey(e) {
    if (e.key !== 'Escape' || state === 'closed' || sheetOpen() || (window.VoiceCapture && VoiceCapture.isOpen && VoiceCapture.isOpen())) return;
    e.preventDefault(); go('closed');
  }

  /* ---------- pulling: the tab, the drawer itself, and the catch zone just below it ---------- */
  let drag = null, swallow = false;
  function down(e) {
    if (e.button > 0 || sheetOpen()) return;
    if (e.target.closest('input,textarea,.stg-fold')) return;   // the folds scroll on their own
    drag = { y0: e.clientY, h0: state === 'closed' ? 0 : h, moved: false, pts: [[e.clientY, e.timeStamp]], id: e.pointerId, el: e.currentTarget };
  }
  function move(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const dy = e.clientY - drag.y0;
    if (!drag.moved) {
      if (Math.abs(dy) < 6) return;
      drag.moved = true; measure(); root.classList.remove('anim', 'closing'); root.classList.add('open'); clearTimeout(closeT);
      if (state === 'closed') refresh();
      try { drag.el.setPointerCapture(drag.id); } catch (err) {}
    }
    let v = drag.h0 + dy; if (v > cardH) v = cardH + (v - cardH) * .2; if (v < 0) v = 0;
    setH(v); drag.pts.push([e.clientY, e.timeStamp]); if (drag.pts.length > 6) drag.pts.shift();
    e.preventDefault();
  }
  function up(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null; if (!d.moved) return;
    swallow = true; setTimeout(() => { swallow = false; }, 0);
    const a = d.pts[0], b = d.pts[d.pts.length - 1], vel = (b[0] - a[0]) / Math.max(16, b[1] - a[1]);   // px per ms
    const proj = h + vel * 220;
    go(vel < -0.3 || proj < cardH / 2 ? 'closed' : 'half');
  }

  function wire() {
    [handle, card, catcher].forEach(el => el.addEventListener('pointerdown', down));
    /* belt and braces for older phones: inside the catch zone the page never scrolls */
    catcher.addEventListener('touchmove', e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
    document.addEventListener('pointermove', move, { passive: false });
    document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
    root.addEventListener('click', e => {
      if (swallow) { e.preventDefault(); e.stopPropagation(); return; }
      if (e.target.closest('.stg-handle')) return go(state === 'closed' ? 'half' : 'closed', { focus: e.detail === 0 });
      const b = e.target.closest('[data-stg]'); if (!b) return;
      const act = b.dataset.stg;
      if (act === 'close') return go('closed');
      if (act === 'share') return share();
      if (act === 'fresh') { go('closed'); return window.MMNux && MMNux.enter({ from: 'drawer' }); }   // the New user view: a sandbox, the real account untouched
      if (act === 'notes' || act === 'about') {
        const n = root.querySelector('#' + b.getAttribute('aria-controls')), open = n.hidden;
        root.querySelectorAll('.stg-fold').forEach(f => { f.hidden = true; }); root.querySelectorAll('[aria-controls^="stg-"][data-stg]').forEach(x => x.setAttribute('aria-expanded', 'false'));
        n.hidden = !open; b.setAttribute('aria-expanded', String(open));
        measure(); if (state !== 'closed') setH(cardH); return;
      }
      if (act === 'allnotes') { b.parentNode.querySelectorAll('li[hidden]').forEach(li => { li.hidden = false; }); b.remove(); measure(); setH(cardH); }
    }, true);
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { measure(); if (state !== 'closed') { root.classList.remove('anim'); setH(cardH); } }, 120); });
  }

  /* ---------- Share a thought: the one shared sheet (/stage/feedback), in the page’s own skin or the studio’s quiet one ----------
     The drawer stays exactly where it was under the sheet, so closing the sheet hands him back to it. */
  const FB = BASE.replace(/drawer\/$/, 'feedback/') + 'feedback.js?v=6';
  const sheetOpen = () => !!(window.MysticFeedback && MysticFeedback.isOpen());
  function loadFeedback(done) {
    if (window.MysticFeedback) return done();
    let s = document.querySelector('script[data-mfb-js]');
    if (!s) { s = document.createElement('script'); s.src = FB; s.dataset.mfbJs = ''; document.head.appendChild(s); }
    s.addEventListener('load', done, { once: true });
  }
  function share() {
    if (window.StageFeedback && typeof StageFeedback.open === 'function' && !StageFeedback.__drawer) return StageFeedback.open({ from: 'stage-drawer' });
    loadFeedback(() => MysticFeedback.open({ skin: 'studio', project: C.project, version: C.version }));
  }
  if (!window.StageFeedback) window.StageFeedback = { __drawer: true, open: o => loadFeedback(() => MysticFeedback.open(Object.assign({ skin: 'studio', project: cfg().project, version: cfg().version }, o || {}))) };

  /* ---------- once: the first visit, and the first visit to a new version ----------
     The drawer opens by itself, so people learn the line at the top is there; on a new version, what’s new is open at the top.
     If something else is speaking (data-defer-to, the gate’s invitation, a friend’s welcome line, the New user view, a film), it waits. */
  function start() {
    addHead(); build();
    let seen = null; try { seen = localStorage.getItem(KEY); } catch (e) { return; }
    const first = ds.reopen === 'never' ? seen == null : seen !== (C.version || '1');
    if (!first) return;
    let tries = 0;
    const attempt = instant => {
      const H = document.documentElement;
      if (!instant && H.classList.contains('mmg-wait') && tries++ < 10) return setTimeout(attempt, 400);   // the gate is still deciding
      if (ds.deferTo) { try { if (document.querySelector(ds.deferTo)) return; } catch (e) {} }
      const welcome = document.querySelector('[data-stage-welcome]:not([hidden])');
      if (welcome || ['nux-open', 'mmg-on', 'mmg-wait', 'mfb-open', 'vp-open', 'sk-open', 'sn-open'].some(c => H.classList.contains(c)) || state !== 'closed') return;
      if (seen == null) { const c = root.querySelector('.stg-ctx'); if (c) { c.hidden = false; measure(); } }   // the first time: one plain line of what this is
      go('half', { instant });
      if (seen != null && C.notes.length) {   // a new version: what’s new, open at the top
        const b = root.querySelector('[data-stg="notes"]'), n = root.querySelector('#stg-notes');
        if (b && n) { n.hidden = false; b.setAttribute('aria-expanded', 'true'); measure(); setH(cardH); }
      }
    };
    /* behind the stage loader (stage/gate): decided before the page is shown, so it’s already open when the loader lifts and can
       never drop in late over a tap. A page without the loader waits a moment instead */
    if (window.StageLoader && !StageLoader.revealed) StageLoader.before(() => attempt(true));
    else setTimeout(attempt, 900);
  }
  window.StageDrawer = { open: s => go(s || 'half'), close: () => go('closed', { auto: true }), state: () => state };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
