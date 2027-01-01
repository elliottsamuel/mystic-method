/* The stage drawer (v0.1): one script tag on any stage page.
   <script src="/stage/drawer/drawer.js" data-project="Mystic Studios" data-version="v0.1" data-status="Beta · Open to collaborators"
     data-notes='[["v0.1","What changed"]]' data-working='["What’s being built"]' data-live="/" (or "auto": __stageAlias.live, else the path
     without /stage; leave it out when there’s no live version yet)
     data-reopen="version|never" data-defer-to=".vn" data-collab="no" data-app="mm"></script>
   - Closed: a tiny pixel tab at the top. Tap or pull it down to open; pull up, tap the tab, ✕, Esc or tap outside to close.
   - Halfway: what staging is, the project, its version and status, Share a thought (the one pink thing), the live version, version notes.
   - All the way down: another universe, 8-bit: a dithered sky, version notes, what’s being built, how to jump in.
   - Opens by itself on a page’s first visit (and again when its version changes, unless data-reopen="never").
   - Share a thought uses the page’s own sheet when it has one (window.StageFeedback.open), otherwise its own.
   - data-app="mm": the Mystic Method app, whose version and notes come from MMApp. Never runs inside the New user view. */
(function () {
  'use strict';
  if (window.__stageDrawer) return; window.__stageDrawer = true;
  try { if (window.name === 'mm-nux' || window.parent !== window) return; } catch (e) { return; }
  const me = document.currentScript; if (!me) return;
  const BASE = me.src.replace(/[^/]*(\?.*)?$/, ''), ds = me.dataset, FORM = 'https://formspree.io/f/xzegdrar';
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
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = BASE + 'drawer.css?v=1'; document.head.appendChild(l);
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
      <p class="stg-p">This is a staging server: where new versions get tried before they go live. Things here may change, or&nbsp;break.</p>
      <p class="stg-status"><i class="stg-dot" aria-hidden="true"></i><b>${esc(C.project)}${C.version ? ' ' + esc(C.version) : ''}</b>${C.status ? `<span>${esc(C.status)}</span>` : ''}</p>
      <button type="button" class="stg-go" data-stg="share">${BUBBLE}Share a thought</button>
      <div class="stg-links">${C.live ? `<a class="stg-link" href="${esc(C.live)}">Go to the live version <span aria-hidden="true">→</span></a>` : ''}${C.notes.length ? `<button type="button" class="stg-link" data-stg="notes" aria-expanded="false" aria-controls="stg-notes">Version notes <span class="stg-car" aria-hidden="true">▾</span></button>` : ''}</div>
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
        <button type="button" class="stg-handle" aria-controls="stg-panel" aria-expanded="false" aria-label="Stage: about this page"><span class="stg-lbl">STAGE</span><span class="stg-grip" aria-hidden="true"><i></i><i></i><i></i></span><span class="stg-tri" aria-hidden="true"></span></button>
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
      closeT = setTimeout(() => { root.classList.remove('open', 'closing'); }, still.matches ? 10 : 380);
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
      if (act === 'full') return go('full');
      if (act === 'notes') {
        const n = root.querySelector('#stg-notes'), open = n.hidden; n.hidden = !open; b.setAttribute('aria-expanded', String(open));
        measure(); if (state === 'half') setH(cardH); return;
      }
      if (act === 'allnotes') { b.closest('.stg-win').querySelectorAll('li[hidden]').forEach(li => { li.hidden = false; }); b.remove(); }
    }, true);
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { measure(); if (state !== 'closed') { root.classList.remove('anim'); setH(target(state)); } skyDrawn = false; if (state === 'full') drawSky(); }, 120); });
  }

  /* ---------- Share a thought ---------- */
  function share() {
    go('closed');
    setTimeout(() => {
      if (window.StageFeedback && typeof StageFeedback.open === 'function') StageFeedback.open({ from: 'stage-drawer' });
      else openSheet();
    }, still.matches ? 0 : 240);
  }
  let sh = null, pushed = false, closing = false;
  const sheetOpen = () => !!(sh && !sh.wrap.hidden);
  function loadVoice(done) {
    if (window.VoiceCapture) return done();
    if (!document.querySelector('link[href*="voice.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/voice.css'; document.head.appendChild(l); }
    const s = document.createElement('script'); s.src = '/voice.js'; s.onload = done; s.onerror = () => {}; document.head.appendChild(s);
  }
  function buildSheet() {
    const w = document.createElement('div'); w.className = 'stgf'; w.hidden = true;
    w.innerHTML = `<div class="stgf-shade" data-f="close"></div>
      <section class="stgf-box" role="dialog" aria-modal="true" aria-labelledby="stgf-t">
        <button type="button" class="stgf-x" data-f="close" aria-label="Close">${XS}</button>
        <form novalidate>
          <h2 id="stgf-t">Share a thought</h2>
          <p class="stgf-sub">About ${esc(C.project)}, or anything at all. It comes straight to&nbsp;me.</p>
          <div class="stgf-head"><label for="stgf-msg">YOUR THOUGHT</label><button type="button" class="stgf-talk" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>Talk</button></div>
          <div class="stgf-field"><textarea id="stgf-msg" rows="5" placeholder="Type here…" autocomplete="off"></textarea></div>
          <p class="stgf-err" aria-live="polite"></p>
          <label for="stgf-name" class="stgf-lname">YOUR NAME <span>(optional)</span></label>
          <div class="stgf-field"><input id="stgf-name" type="text" autocomplete="name" autocapitalize="words" enterkeyhint="send"></div>
          <div class="stgf-foot"><button type="button" class="stgf-btn stgf-back" data-f="close">Back</button><button type="submit" class="stgf-btn stgf-send">Send</button></div>
        </form>
        <div class="stgf-thanks" hidden><span class="stgf-coin" style="display:inline-block">${COIN}</span><h2>Thank you!</h2><p class="stgf-sub">I’ll read every word.</p>
          <div class="stgf-foot"><button type="button" class="stgf-btn stgf-send" data-f="close">Done</button></div></div>
      </section>`;
    document.body.appendChild(w);
    const q = s => w.querySelector(s);
    sh = { wrap: w, form: q('form'), thanks: q('.stgf-thanks'), msg: q('#stgf-msg'), name: q('#stgf-name'), err: q('.stgf-err'), send: q('form .stgf-send'), talk: q('.stgf-talk'), box: q('.stgf-box') };
    try { sh.name.value = localStorage.getItem('confluence-name') || ''; } catch (e) {}
    w.addEventListener('click', e => { if (e.target.closest('[data-f="close"]')) closeSheet(); });
    /* buttons keep the keyboard up while typing (forms-on-phones rule 2) */
    w.addEventListener('mousedown', e => { const b = e.target.closest('button'); if (b && (document.activeElement === sh.msg || document.activeElement === sh.name)) e.preventDefault(); });
    sh.msg.addEventListener('input', clearErr);
    sh.talk.addEventListener('click', () => VoiceCapture.open({ title: 'Your thought', prompt: 'What’s on your mind?', initial: sh.msg.value, field: sh.msg,
      placeholder: 'Start talking. Your words show up here.', onDone: t => { sh.msg.value = t; clearErr(); } }));
    sh.form.addEventListener('submit', submit);
    if (window.visualViewport) {   // lift the sheet above the keyboard, one mover (rule 8, simplified)
      const vv = visualViewport, lift = () => { const kb = Math.max(0, innerHeight - vv.height - vv.offsetTop); w.style.setProperty('--kb', kb > 60 ? kb + 'px' : '0px'); };
      vv.addEventListener('resize', lift); vv.addEventListener('scroll', lift);
    }
    addEventListener('popstate', () => { if (sheetOpen()) closeSheet(true); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && sheetOpen() && !(window.VoiceCapture && VoiceCapture.isOpen && VoiceCapture.isOpen())) { e.preventDefault(); closeSheet(); } });
  }
  function clearErr() { sh.err.textContent = ''; sh.msg.parentNode.classList.remove('nudge'); }
  function nudge(t) { const f = sh.msg.parentNode; f.classList.remove('nudge'); void f.offsetWidth; f.classList.add('nudge'); sh.err.textContent = t; }
  function openSheet() {
    if (!sh) buildSheet();
    loadVoice(() => { if (window.VoiceCapture && VoiceCapture.can) sh.talk.hidden = false; });
    lastFocus = document.activeElement;
    sh.form.hidden = false; sh.thanks.hidden = true; clearErr();
    sh.wrap.hidden = false; document.documentElement.classList.add('stg-lock');
    requestAnimationFrame(() => requestAnimationFrame(() => sh.wrap.classList.add('up')));   // no focus moved into a field (rule 1)
    try { history.pushState({ stgf: 1 }, ''); pushed = true; } catch (e) { pushed = false; }
  }
  function closeSheet(fromHistory) {
    if (!sheetOpen() || closing) return; closing = true;
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    sh.wrap.classList.remove('up');
    setTimeout(() => { sh.wrap.hidden = true; closing = false; if (state !== 'full') document.documentElement.classList.remove('stg-lock');
      if (!sh.thanks.hidden) sh.msg.value = '';
      try { (lastFocus && lastFocus.focus ? lastFocus : handle).focus({ preventScroll: true }); } catch (e) {} }, 380);
    if (pushed && !fromHistory) { pushed = false; history.back(); } pushed = false;
  }
  function submit(e) {
    e.preventDefault();
    const message = sh.msg.value.trim(); if (!message) return nudge('Write or say a few words first.');
    const name = sh.name.value.trim(); try { localStorage.setItem('confluence-name', name); } catch (err) {}
    sh.send.disabled = true; sh.send.textContent = 'Sending…';
    fetch(FORM, { method: 'POST', headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ _subject: C.project + ' feedback', message, name, page: location.href, version: C.version }) })
      .then(r => { if (!r.ok) throw new Error(r.status); })
      .then(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); sh.form.hidden = true; sh.thanks.hidden = false; })
      .catch(() => nudge('That didn’t go through. Your words are still here: try again?'))
      .finally(() => { sh.send.disabled = false; sh.send.textContent = 'Send'; });
  }

  /* ---------- first visit: open by itself ---------- */
  function start() {
    addHead(); build();
    let seen = null; try { seen = localStorage.getItem(KEY); } catch (e) { return; }
    const first = ds.reopen === 'never' ? seen == null : seen !== (C.version || '1');
    if (!first) return;
    setTimeout(() => {
      if (ds.deferTo) { try { if (document.querySelector(ds.deferTo)) return; } catch (e) {} }   // something else is speaking: wait for the next visit
      if (document.documentElement.classList.contains('nux-open') || state !== 'closed') return;
      go('half');
    }, ds.deferTo ? 1500 : 650);
  }
  window.StageDrawer = { open: s => go(s || 'half'), close: () => go('closed'), state: () => state };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
