/* Mystic Studios: day and night. The mode itself is set before the page paints (the small script in <head>);
   this file adds the switch, the day river and the graceful change between them. */
(function () {
  const root = document.documentElement, KEY = 'studio-mode', FADE = 1200;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const dark = matchMedia('(prefers-color-scheme: dark)'), light = matchMedia('(prefers-color-scheme: light)');
  const $ = s => document.querySelector(s);
  const btn = $('#mode-btn'), menu = $('#mode-menu'), layer = $('.river-day'), day = $('#river-day'), night = $('#river');
  const theme = document.querySelector('meta[name="theme-color"]');
  if (!btn || !menu || !layer || !day) return;

  let pref = 'auto';
  try { pref = localStorage.getItem(KEY) || 'auto'; } catch (_) {}
  if (!/^(auto|day|night)$/.test(pref)) pref = 'auto';

  function auto() {
    if (dark.matches) return 'night';
    if (light.matches) return 'day';
    const h = new Date().getHours();
    return h >= 7 && h < 19 ? 'day' : 'night';
  }
  const want = () => (pref === 'auto' ? auto() : pref);
  let waiting = false;
  const play = v => { const p = v.play(); if (p && p.catch) p.catch(() => {
    if (v !== day || waiting) return; waiting = true;   // Low Power Mode and friends: once more on the first touch
    const again = () => { waiting = false; removeEventListener('touchstart', again, true); removeEventListener('click', again, true); if (root.dataset.mode === 'day' && !still.matches) { const q = day.play(); if (q && q.catch) q.catch(() => {}); } };
    addEventListener('touchstart', again, { capture: true, passive: true, once: true }); addEventListener('click', again, { capture: true, once: true });
  }); };

  /* ---------- the day river, loaded the first time it’s needed ---------- */
  let still_ready = null;
  function shape() { return innerHeight >= innerWidth ? 'tall' : 'wide'; }
  function readyStill() {
    if (still_ready) return still_ready;
    layer.classList.add('ready');   // lets the CSS show the day still
    still_ready = new Promise(res => {
      const img = new Image(); img.onload = img.onerror = res; img.src = `img/river-day-${shape()}.jpg`;
      setTimeout(res, 900);          // never keep anyone waiting on a slow line
    });
    return still_ready;
  }
  function loadDay() {
    if (still.matches) { if (day.getAttribute('src')) { day.removeAttribute('src'); day.load(); } day.dataset.shape = ''; return; }
    const s = shape();
    if (day.dataset.shape === s) return;
    day.dataset.shape = s;
    day.classList.remove('on');
    day.poster = `img/river-day-${s}.jpg`;
    day.dataset.kind = webmOK ? 'webm' : 'mp4';
    day.preload = 'auto';
    day.src = `img/river-day-${s}.${day.dataset.kind}`;
    clearTimeout(stall);
    if (day.dataset.kind === 'webm') stall = setTimeout(() => { if (!day.classList.contains('on')) toMp4(); }, 4000);
  }
  /* muted and inline, set in code too, so iPhone lets it move; Safari gets the mp4 */
  day.muted = true; day.defaultMuted = true;
  day.setAttribute('muted', ''); day.setAttribute('playsinline', ''); day.setAttribute('webkit-playsinline', '');
  const safari = /^((?!chrome|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent) || /iP(hone|ad|od)/.test(navigator.userAgent);
  const webmOK = !safari && day.canPlayType('video/webm; codecs="vp9"') === 'probably';
  let stall = null;
  function toMp4() { const s = day.dataset.shape; if (!s || day.dataset.kind === 'mp4') return; day.dataset.kind = 'mp4'; day.src = `img/river-day-${s}.mp4`; if (root.dataset.mode === 'day') play(day); }
  day.addEventListener('error', () => { if (!still.matches) toMp4(); });
  day.addEventListener('playing', () => { clearTimeout(stall); day.playbackRate = 0.8; day.classList.add('on'); });   // a little slower than life, like the night

  /* ---------- apply a mode ---------- */
  let shiftT, restT;
  function paint(mode) {
    root.dataset.mode = mode;
    if (theme) theme.content = mode === 'day' ? '#FEF1F8' : '#0b0a22';
    btn.dataset.glyph = mode;
    btn.setAttribute('aria-label', `Day or night: ${pref === 'auto' ? 'Auto, ' : ''}${mode === 'day' ? 'Day' : 'Night'}`);
  }
  function rest() {   // only the river you can see keeps moving
    if (root.dataset.mode === 'day') { if (night) night.pause(); if (!still.matches && day.getAttribute('src')) play(day); }
    else { day.pause(); }
  }
  function wakeNight() {
    if (!night || still.matches) return;
    if (window.StudioRiver && StudioRiver.wake) StudioRiver.wake();
    else if (night.getAttribute('src')) play(night);
  }
  function apply(animate) {
    const mode = want();
    btn.dataset.glyph = mode;
    if (root.dataset.mode === mode) { paint(mode); return; }
    const calm = !animate || still.matches;
    const go = () => {
      if (want() !== mode) return;
      if (mode === 'day') { loadDay(); if (!still.matches) play(day); } else wakeNight();
      if (!calm) {
        root.classList.add('mode-shift');
        clearTimeout(shiftT); shiftT = setTimeout(() => root.classList.remove('mode-shift'), FADE + 150);
      }
      paint(mode);
      clearTimeout(restT); restT = setTimeout(rest, calm ? 0 : FADE + 100);
    };
    if (mode === 'day') readyStill().then(go); else go();
  }

  /* first paint: the head script already chose; settle the videos to match */
  if (root.dataset.mode === 'day') { readyStill(); loadDay(); if (!still.matches) play(day); }
  paint(root.dataset.mode || want());
  rest();

  /* auto follows the device as it changes */
  const onScheme = () => { if (pref === 'auto') apply(true); };
  [dark, light].forEach(q => q.addEventListener ? q.addEventListener('change', onScheme) : q.addListener(onScheme));
  setInterval(() => { if (pref === 'auto' && !dark.matches && !light.matches) apply(true); }, 5 * 60 * 1000);
  addEventListener('resize', () => { if (day.dataset.shape) { const was = day.dataset.shape; loadDay(); if (day.dataset.shape !== was && root.dataset.mode === 'day') play(day); } });
  still.addEventListener && still.addEventListener('change', () => { day.dataset.shape = ''; if (root.dataset.mode === 'day') { loadDay(); rest(); } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (pref === 'auto') apply(false); rest(); } });

  /* ---------- the little menu ---------- */
  const items = [...menu.querySelectorAll('[data-mode]')];
  function mark() { items.forEach(i => i.setAttribute('aria-checked', String(i.dataset.mode === pref))); }
  function openMenu() {
    if (!menu.hidden) return;
    mark();
    readyStill();                              // warm the day still while they choose
    menu.hidden = false; btn.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('up')));
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('keydown', key);
  }
  function closeMenu(refocus) {
    if (menu.hidden) return;
    menu.classList.remove('up'); btn.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', outside, true);
    document.removeEventListener('keydown', key);
    setTimeout(() => { if (!menu.classList.contains('up')) menu.hidden = true; }, still.matches ? 0 : 180);
    if (refocus) btn.focus({ preventScroll: true });
  }
  function outside(e) { if (!menu.contains(e.target) && !btn.contains(e.target)) closeMenu(false); }
  function key(e) {
    if (e.key === 'Escape') { e.preventDefault(); closeMenu(true); return; }
    const i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const n = i < 0 ? 0 : (i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length;
      items[n].focus();
    }
  }
  btn.addEventListener('click', () => {
    if (menu.hidden) { openMenu(); const cur = items.find(i => i.dataset.mode === pref); if (cur && matchMedia('(hover: hover)').matches) cur.focus({ preventScroll: true }); }
    else closeMenu(false);
  });
  items.forEach(i => i.addEventListener('click', () => {
    pref = i.dataset.mode;
    try { localStorage.setItem(KEY, pref); } catch (_) {}
    root.dataset.pref = pref;
    mark();
    closeMenu(true);
    apply(true);
  }));
  mark();
})();
