/* The stage drawer (v0.1): one script tag on any stage page.
   <script src="/stage/drawer/drawer.js" data-project="Mystic Studios" data-version="v0.1" data-status="Beta · Open to collaborators"
     data-notes='[["v0.1","What changed"]]' data-working='["What’s being built"]' data-live="/" (or "auto": __stageAlias.live, else the path
     without /stage; leave it out when there’s no live version yet)
     data-reopen="version|never" data-defer-to=".vn" data-collab="no" data-app="mm"></script>
   - Closed: a tiny pixel tab at the top. Tap or pull it down to open; pull up, tap the tab, ✕, Esc or tap outside to close.
   - Halfway: what staging is, the project, its version and status, Share a thought (the one pink thing), the live version, version notes.
   - All the way down: another universe, 8-bit: a dithered sky, version notes, what’s being built, how to jump in.
   - Never opens by itself. On a page’s first visit (and when its version changes, unless data-reopen="never") the tab glows softly
     for a few seconds with “v0.3 · new”, which he can tap.
   - Share a thought opens the shared sheet (/stage/feedback/feedback.js): the page’s own skin when it has one (window.StageFeedback.open),
     otherwise the retro skin. The drawer stays open under it, so closing the sheet returns to the drawer as it was.
   - It only closes when they close it. If code ever closes it (StageDrawer.close()), it slides up and the STAGE tab pulses, so they see where it went.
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

  /* ---------- styles and fonts ---------- */
  function addHead() {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = BASE + 'drawer.css?v=4'; document.head.appendChild(l);
    if (!document.querySelector('link[href*="Press+Start+2P"]')) {
      const f = document.createElement('link'); f.rel = 'stylesheet';
      f.href = 'https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323&display=swap'; document.head.appendChild(f);
    }
  }

  /* ---------- pixel art (original) ---------- */
  const px = (rows, pal, s = 2) => {   // rows of characters → crisp SVG rects
    let r = ''; rows.forEach((row, y) => [...row].forEach((ch, x) => { if (pal[ch]) r += `<rect x="${x * s}" y="${y * s}" width="${s}" height="${s}" fill="${pal[ch]}"/>`; }));
    return `<svg viewBox="0 0 ${rows[0].length * s} ${rows.length * s}" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
  };
  const COIN = px(['...oooo...', '..oyyyyo..', '.oyywyyyo.', 'oyywyyyyyo', 'oyywyssyyo', 'oyywyssyyo', 'oyywyssyyo', 'oyywyssyyo', 'oyyyyssyyo', 'oyyyyyyyyo', '.oyyyyyyo.', '..oyyyyo..', '...oooo...', '..........'],
    { o: '#7a4a10', y: '#F4EC4B', w: '#FEF1F8', s: '#c9a52a' });
  const BUBBLE = px(['.wwwwwww.', 'wwwwwwwww', 'ww.w.w.ww', 'wwwwwwwww', 'wwwwwwwww', '.wwwwwww.', '..ww.....', '.w.......'], { w: '#fff' });
  const XS = px(['x......x', '.x....x.', '..x..x..', '...xx...', '...xx...', '..x..x..', '.x....x.', 'x......x'], { x: 'currentColor' });

  /* ---------- the drawer ---------- */
  let C, root, panel, card, world, handle, sky, skyDrawn = false, state = 'closed', h = 0, vh = 0, cardH = 0, closeT = 0, lastFocus = null;

  function notesLi(list, n) {
    return list.map(([v, t], i) => `<li${i >= n ? ' hidden' : ''}><b>${esc(v)}</b>${esc(t)}</li>`).join('');
  }
  function cardHtml() {
    const more = C.notes.length > 4;
    return `<div class="stg-in">
      <div class="stg-row"><span class="stg-chip"><i></i>STAGE</span><button type="button" class="stg-x" data-stg="close" aria-label="Close">${XS}</button></div>
      <h2 class="stg-h" id="stg-t" tabindex="-1">You’re on stage</h2>
      <p class="stg-p">${ds.app === 'mm' ? 'This is the stage version of the app: the next version, tried here before it goes live. Things may change, or&nbsp;break.' : 'This is a staging server: where new versions get tried before they go live. Things here may change, or&nbsp;break.'}</p>
      <p class="stg-status"><i class="stg-dot" aria-hidden="true"></i><b>${esc(C.project)}${C.version ? ' ' + esc(C.version) : ''}</b>${C.status ? `<span>${esc(C.status)}</span>` : ''}</p>
      <button type="button" class="stg-go" data-stg="share">${BUBBLE}Share a thought</button>
      <div class="stg-links">${C.live ? `<a class="stg-link" href="${esc(C.live)}">Go to the live version <span aria-hidden="true">→</span></a>` : ''}${C.notes.length ? `<button type="button" class="stg-link" data-stg="notes" aria-expanded="false" aria-controls="stg-notes">Version notes <span class="stg-car" aria-hidden="true">▾</span></button>` : ''}</div>
      ${ds.app === 'mm' && window.MMNux ? `<div class="stg-fresh"><button type="button" class="stg-link" data-stg="fresh">Start fresh: see the new onboarding <span aria-hidden="true">→</span></button><small>Your real account stays as it&nbsp;is.</small></div>` : ''}
      ${C.notes.length ? `<div class="stg-notes" id="stg-notes" hidden><ul class="stg-list">${notesLi(C.notes.slice(0, 4), 4)}</ul>${more ? '<button type="button" class="stg-more" data-stg="full">ALL NOTES ▾</button>' : ''}</div>` : ''}
    </div><p class="stg-hint" aria-hidden="true">PULL FOR MORE</p>`;
  }
  function worldHtml() {
    const lvl = (C.version || 'v0.1').replace(/^v/, ''), more = C.notes.length > 5;
    return `<canvas class="stg-sky" aria-hidden="true"></canvas><div class="stg-stars" aria-hidden="true"></div>
      <div class="stg-scroll"><div class="stg-col">
        <div class="stg-title"><p class="stg-level"><span class="stg-coin">${COIN}</span>STAGE ${esc(lvl)}<span class="stg-coin">${COIN}</span></p>
          <h2 class="stg-big">${esc(C.project)}</h2>
          <p class="stg-tag">A world in the making. Come in, look around, tell me what you&nbsp;see<span class="stg-blink" aria-hidden="true">_</span></p></div>
        <section class="stg-win"><h3>WHAT IS THIS PLACE?</h3><p>Every page here has a twin on stage. This is where the next version gets built and tried, before it goes live. Things may change, or break. That’s part of the&nbsp;fun.</p></section>
        ${C.notes.length ? `<section class="stg-win"><h3>VERSION NOTES${C.version ? ` <b>${esc(C.version)}</b>` : ''}</h3><ul class="stg-list">${notesLi(C.notes, 5)}</ul>${more ? `<button type="button" class="stg-more" data-stg="allnotes">SHOW ALL ${C.notes.length} ▾</button>` : ''}</section>` : ''}
        ${C.working.length ? `<section class="stg-win"><h3>NOW BUILDING</h3><ul class="stg-list now">${C.working.map(t => `<li>${esc(t)}</li>`).join('')}</ul></section>` : ''}
        ${C.collab ? `<section class="stg-win"><h3>JUMP IN</h3><p>Like my work? Want to help shape what comes next? You don’t need an invitation. Share a thought: what works, what doesn’t, what you’d love to make together. It comes straight to&nbsp;me.</p><p class="stg-sig">— Mystic</p></section>`
          : `<section class="stg-win"><h3>JUST FOR MYSTIC</h3><p>This one is a private room. Share a thought to leave a note for later.</p></section>`}
      </div></div>
      ${hills()}<div class="stg-scan" aria-hidden="true"></div>`;
  }
  function hills() {   // stepped pixel hills, a brick ground and a little pennant, 960 wide so a computer sees a whole range
    const W = 960, step = (pts, fill) => `<path fill="${fill}" d="M0 120 ${pts} L${W} 120Z"/>`;
    const stairs = (base, amp, period, phase, off = 0) => { let d = ''; for (let x = 0; x <= W; x += 8) { const y = Math.round((base - amp * Math.max(0, Math.sin((x + phase) / period))) / 4) * 4 + off; d += `L${x} ${y} L${x + 8} ${y} `; } return d; };
    let bricks = ''; for (let x = 0; x < W; x += 16) { bricks += `<rect x="${x}" y="104" width="15" height="7" fill="#3a1a6a"/><rect x="${x + 8}" y="112" width="15" height="8" fill="#3a1a6a"/>`; }
    return `<svg class="stg-hills" viewBox="0 0 ${W} 120" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges" aria-hidden="true">
      ${step(stairs(92, 44, 34, 10), '#4F297C')}${step(stairs(100, 30, 22, 60), '#2d6f74')}${step(stairs(100, 26, 22, 60, 4), '#1f4f58')}
      <rect x="0" y="100" width="${W}" height="20" fill="#24104a"/>${bricks}<rect x="0" y="100" width="${W}" height="4" fill="#84CFCA"/>
      <rect x="572" y="60" width="4" height="40" fill="#FEF1F8"/><path d="M576 60h20l-6 6 6 6h-20z" fill="#ED248E"/><rect x="582" y="64" width="4" height="4" fill="#F4EC4B"/></svg>`;
  }

  /* a dithered 80s sky with a striped sun, drawn big-pixel on a canvas */
  function drawSky() {
    if (!sky) return;
    const W = world.clientWidth, H = world.clientHeight; if (!W || !H) return;
    const P = 4, w = Math.ceil(W / P), hh = Math.ceil(H / P); sky.width = w; sky.height = hh;
    const x = sky.getContext('2d'), img = x.createImageData(w, hh), d = img.data;
    const stops = [[12, 6, 32], [30, 14, 66], [79, 41, 124], [138, 42, 140], [237, 36, 142]], at = [0, .42, .7, .86, 1];
    const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const horizon = hh - Math.round(100 / P), sunX = w * .5, sunY = horizon - 2, sunR = Math.min(w * .28, hh * .2);
    for (let yy = 0; yy < hh; yy++) {
      const t = Math.min(1, yy / Math.max(1, horizon)); let i = 0; while (i < at.length - 2 && t > at[i + 1]) i++;
      const f = (t - at[i]) / (at[i + 1] - at[i]);
      for (let xx = 0; xx < w; xx++) {
        const th = (B[(yy % 4) * 4 + (xx % 4)] + .5) / 16; let c = f > th ? stops[i + 1] : stops[i];
        const dx = xx - sunX, dy = yy - sunY;
        if (dx * dx + dy * dy < sunR * sunR && yy < horizon) {   // the sun: yellow to pink, with bands cut in its lower half
          const st = (yy - (sunY - sunR)) / (sunR * 1); const band = st > .55 && Math.floor((yy - sunY + sunR) / 2) % Math.max(2, Math.round(6 - st * 4)) === 0;
          if (!band) c = st + (B[(yy % 4) * 4 + (xx % 4)] / 16 - .5) * .25 < .6 ? [244, 236, 75] : [237, 36, 142];
        }
        const k = (yy * w + xx) * 4; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255;
      }
    }
    x.putImageData(img, 0, 0);
    const stars = world.querySelector('.stg-stars'); let s = 7, r = () => (s = (s * 9301 + 49297) % 233280) / 233280, out = '';
    for (let i = 0; i < 26; i++) out += `<i class="${i % 6 === 0 ? 'b' : ''}" style="left:${(r() * 96 + 2).toFixed(1)}%;top:${(r() * 46 + 2).toFixed(1)}%;animation-delay:${(r() * 2.4).toFixed(2)}s"></i>`;
    stars.innerHTML = out; skyDrawn = true;
  }

  function build() {
    C = cfg();
    root = document.createElement('div'); root.className = 'stg anim';
    root.innerHTML = `<div class="stg-shade" data-stg="close"></div>
      <div class="stg-panel" id="stg-panel" role="region" aria-label="About this stage page">
        <div class="stg-world">${worldHtml()}</div>
        <div class="stg-card">${cardHtml()}</div>
        <button type="button" class="stg-handle" aria-controls="stg-panel" aria-expanded="false" aria-label="Stage: about this page"><span class="stg-lbl">STAGE${C.version ? ' <b class="stg-ver">' + esc(C.version.replace(/^v?/, 'v')) + '</b>' : ''}</span><span class="stg-grip" aria-hidden="true"><i></i><i></i><i></i></span><span class="stg-tri" aria-hidden="true"></span></button>
      </div>`;
    document.body.appendChild(root);
    panel = root.querySelector('.stg-panel'); card = root.querySelector('.stg-card'); world = root.querySelector('.stg-world');
    handle = root.querySelector('.stg-handle'); sky = root.querySelector('.stg-sky');
    measure();
    wire();
    /* fonts arriving (or notes opening) change the card’s height: keep the halfway point snug */
    const snug = () => { if (drag && drag.moved) return; measure(); if (state === 'half') setH(cardH); };
    if (window.ResizeObserver) new ResizeObserver(snug).observe(card);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(snug);
  }
  function refresh() {   // the app’s version can change under us; rebuild the words when opening
    const n = cfg(); if (JSON.stringify(n) === JSON.stringify(C)) return;
    C = n; card.innerHTML = cardHtml(); world.innerHTML = worldHtml(); sky = root.querySelector('.stg-sky'); skyDrawn = false;
  }
  function measure() { vh = panel.offsetHeight || innerHeight; cardH = card.offsetHeight; }
  function setH(v) {
    h = v; root.style.setProperty('--h', v + 'px');
    root.style.setProperty('--p', Math.max(0, Math.min(1, (v - cardH) / Math.max(1, vh - cardH))).toFixed(3));
  }
  function target(s) { return s === 'full' ? vh : s === 'half' ? cardH : 0; }
  function go(s, opts = {}) {
    clearTimeout(closeT);
    const was = state; state = s;
    root.classList.add('anim'); root.classList.toggle('closing', s === 'closed');
    if (s !== 'closed') { root.classList.add('open'); if (was === 'closed') refresh(); }
    root.classList.toggle('half', s === 'half'); root.classList.toggle('full', s === 'full');
    measure();
    document.documentElement.classList.toggle('stg-lock', s === 'full');
    document.documentElement.classList.toggle('stg-open', s !== 'closed');
    handle.setAttribute('aria-expanded', String(s !== 'closed'));
    handle.setAttribute('aria-label', s === 'closed' ? 'Stage: about this page' : 'Close the stage drawer');
    if (s === 'full' && !skyDrawn) requestAnimationFrame(drawSky);
    requestAnimationFrame(() => setH(target(s)));
    if (s === 'closed') {
      closeT = setTimeout(() => {
        root.classList.remove('open', 'closing');
        if (opts.auto && was !== 'closed') { handle.classList.remove('stg-pulse'); void handle.offsetWidth; handle.classList.add('stg-pulse'); }   // closed by code: show where it went
      }, still.matches ? 10 : 380);
      if (root.contains(document.activeElement)) try { handle.focus({ preventScroll: true }); } catch (e) {}
      document.removeEventListener('keydown', onKey);
    } else {
      document.addEventListener('keydown', onKey);
      if (was === 'closed') { mark(); if (opts.focus) { lastFocus = document.activeElement; setTimeout(() => { try { root.querySelector('#stg-t').focus({ preventScroll: true }); } catch (e) {} }, 60); } }
    }
  }
  function mark() { try { localStorage.setItem(KEY, C.version || '1'); } catch (e) {} }
  function onKey(e) {
    if (e.key !== 'Escape' || state === 'closed' || sheetOpen() || (window.VoiceCapture && VoiceCapture.isOpen && VoiceCapture.isOpen())) return;
    e.preventDefault(); go('closed');
  }

  /* ---------- pulling ---------- */
  let drag = null, swallow = false;
  function down(e) {
    if (e.button > 0 || sheetOpen()) return;
    if (e.target.closest('a,input,textarea,.stg-go,.stg-link,.stg-x,.stg-more')) return;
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
      if (!skyDrawn) drawSky();
    }
    let v = drag.h0 + dy; if (v > vh) v = vh + (v - vh) * .2; if (v < 0) v = 0;
    setH(v); drag.pts.push([e.clientY, e.timeStamp]); if (drag.pts.length > 6) drag.pts.shift();
    e.preventDefault();
  }
  function up(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null; if (!d.moved) return;
    swallow = true; setTimeout(() => { swallow = false; }, 0);
    const a = d.pts[0], b = d.pts[d.pts.length - 1], vel = (b[0] - a[0]) / Math.max(16, b[1] - a[1]);   // px per ms
    const proj = h + vel * 220;
    const snaps = [['closed', 0], ['half', cardH], ['full', vh]];
    let best = snaps[0]; snaps.forEach(s => { if (Math.abs(s[1] - proj) < Math.abs(best[1] - proj)) best = s; });
    go(best[0]);
  }

  function wire() {
    [handle, card].forEach(el => el.addEventListener('pointerdown', down));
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
      if (act === 'full') return go('full');
      if (act === 'notes') {
        const n = root.querySelector('#stg-notes'), open = n.hidden; n.hidden = !open; b.setAttribute('aria-expanded', String(open));
        measure(); if (state === 'half') setH(cardH); return;
      }
      if (act === 'allnotes') { b.closest('.stg-win').querySelectorAll('li[hidden]').forEach(li => { li.hidden = false; }); b.remove(); }
    }, true);
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { measure(); if (state !== 'closed') { root.classList.remove('anim'); setH(target(state)); } skyDrawn = false; if (state === 'full') drawSky(); }, 120); });
  }

  /* ---------- Share a thought: the one shared sheet (/stage/feedback), retro skin unless the page has its own ----------
     The drawer stays exactly where it was (open, at the same height) under the sheet, so closing the sheet hands him back to it. */
  const FB = BASE.replace(/drawer\/$/, 'feedback/') + 'feedback.js?v=2';
  const sheetOpen = () => !!(window.MysticFeedback && MysticFeedback.isOpen());
  function loadFeedback(done) {
    if (window.MysticFeedback) return done();
    let s = document.querySelector('script[data-mfb-js]');
    if (!s) { s = document.createElement('script'); s.src = FB; s.dataset.mfbJs = ''; document.head.appendChild(s); }
    s.addEventListener('load', done, { once: true });
  }
  function share() {   // the sheet puts focus back on Share a thought when it closes
    if (window.StageFeedback && typeof StageFeedback.open === 'function' && !StageFeedback.__drawer) return StageFeedback.open({ from: 'stage-drawer' });
    loadFeedback(() => MysticFeedback.open({ skin: 'retro', project: C.project, version: C.version }));
  }
  /* a page without its own sheet gets the retro one through the same alias */
  if (!window.StageFeedback) window.StageFeedback = { __drawer: true, open: o => loadFeedback(() => MysticFeedback.open(Object.assign({ skin: 'retro', project: cfg().project, version: cfg().version }, o || {}))) };

  /* ---------- a new version: a quiet glow on the tab, never the drawer itself ----------
     The drawer never opens by itself: arriving on a page, he sees the page. On a page’s first visit, and when its version
     changes (unless data-reopen="never": then only the very first visit), the STAGE tab glows softly for a few seconds and
     reads “v0.3 · new”. He can tap it to see what changed. Shown once; if something else is speaking (data-defer-to,
     the gate’s invitation, the New user view) it waits for the next visit. */
  function start() {
    addHead(); build();
    let seen = null; try { seen = localStorage.getItem(KEY); } catch (e) { return; }
    const first = ds.reopen === 'never' ? seen == null : seen !== (C.version || '1');
    if (!first) return;
    setTimeout(() => {
      const H = document.documentElement;
      if (ds.deferTo) { try { if (document.querySelector(ds.deferTo)) return; } catch (e) {} }
      if (H.classList.contains('nux-open') || H.classList.contains('mmg-friend') || H.classList.contains('mmg-on') || H.classList.contains('mmg-wait') || state !== 'closed') return;
      mark(); glow();
    }, 1200);
  }
  function glow() {
    const v = handle.querySelector('.stg-ver'); if (!v) return;
    const was = v.textContent; v.textContent = was + ' · new'; handle.classList.add('stg-new');
    handle.setAttribute('aria-label', 'Stage ' + was + ' is new: tap to see what changed');
    setTimeout(() => { handle.classList.remove('stg-new'); v.textContent = was; if (state === 'closed') handle.setAttribute('aria-label', 'Stage: about this page'); }, still.matches ? 8000 : 6500);
  }
  window.StageDrawer = { open: s => go(s || 'half'), close: () => go('closed', { auto: true }), state: () => state };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
