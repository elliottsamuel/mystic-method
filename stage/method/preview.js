/* The Mystic Method · preview page. The Meadow screen, the reader and its settings, the bar that follows you, the motion.
   Every overlay has a Back, and the phone’s own back closes it too (one history entry per overlay).
   Motion: transform and opacity only on the page, one easing (cubic-bezier(.2,.8,.2,1)), and prefers-reduced-motion is respected. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
root.classList.add('js');

/* stars for the night scenes, scattered once */
$$('.stars').forEach(g => {
  const n = +g.dataset.n, h = +g.dataset.h; let out = '';
  for (let i = 0; i < n; i++) {
    const x = Math.random() * 1600, y = Math.random() * h, r = Math.random() < .12 ? 2.2 : Math.random() * 1.3 + .4;
    out += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="#fff" opacity="${(Math.random() * .6 + .3).toFixed(2)}"/>`;
  }
  g.innerHTML = out;
});

/* scroll reveals: each section’s pieces rise in once, a beat apart */
const reveal = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('section:not(.hero)').forEach(sec => {
  const parts = sec.classList.contains('wrap') ? [...sec.children] : [...sec.children].flatMap(c => c.classList.contains('wrap') ? [...c.children] : [c]);
  parts.forEach((el, i) => { el.classList.add('rv'); el.style.setProperty('--d', Math.min(i, 3) * .07 + 's'); reveal.observe(el); });
});
const mc = $('.mc'); if (mc) reveal.observe(mc);

/* overlays and history: opening one adds an entry, Back (ours or the phone’s) closes it */
let open = null;   // { close }
const show = (close) => { open = { close }; history.pushState({ mmOverlay: 1 }, ''); };
const back = () => { if (open) history.back(); };
addEventListener('popstate', () => { if (open) { const o = open; open = null; o.close(); } });
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (pop || drop) { closeTop(); return; } back(); });

/* segmented controls: the pill slides to the chosen one */
const segSet = (seg, btn) => {
  const bs = $$('button', seg), i = bs.indexOf(btn);
  seg.style.setProperty('--n', bs.length); seg.style.setProperty('--i', Math.max(i, 0));
  bs.forEach(b => { const on = b === btn; if (b.getAttribute('role') === 'tab') { b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); } else b.setAttribute('aria-checked', String(on)); });
};

/* the Meadow: settings cross-fade */
const stage = $('#stage');
$$('.scenes button').forEach(b => b.addEventListener('click', () => {
  stage.dataset.scene = b.dataset.scene;
  $$('.scenes button').forEach(x => x.setAttribute('aria-checked', String(x === b)));
}));

/* the screen: tap and it zooms out of the TV to fill the phone; Back zooms it home */
const tv = $('#tv'), screen = $('#screen'), vid = $('#vid'), fsBack = $('#fsBack'), vmsg = $('#vmsg');
let noVideo = false, zoomT = 0;
vid.addEventListener('error', () => { noVideo = true; vmsg.hidden = false; screen.classList.remove('playing'); });
vid.addEventListener('playing', () => screen.classList.add('playing'));
vid.addEventListener('pause', () => screen.classList.remove('playing'));
const play = () => { if (noVideo) { vmsg.hidden = false; return; } const p = vid.play(); if (p) p.catch(() => {}); };
const fitRect = () => {   // the biggest 16:9 box that fits the window, centred
  const W = innerWidth, H = innerHeight, w = Math.min(W, H * 16 / 9), h = w * 9 / 16;
  return { left: (W - w) / 2, top: (H - h) / 2, width: w, height: h };
};
const place = r => Object.assign(screen.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
const flipFrom = (from, to) => `translate(${from.left - to.left}px,${from.top - to.top}px) scale(${from.width / to.width})`;
const zoom = (fromT, done) => {   // animate from a transform back to none
  clearTimeout(zoomT); screen.classList.remove('zooming'); screen.style.transform = fromT;
  if (calm.matches) { screen.style.transform = ''; done && done(); return; }
  screen.getBoundingClientRect();
  screen.classList.add('zooming'); screen.style.transform = '';
  zoomT = setTimeout(() => { screen.classList.remove('zooming'); done && done(); }, 560);
};
const onResize = () => { if (screen.classList.contains('fs')) place(fitRect()); };
tv.addEventListener('click', () => {
  if (screen.classList.contains('fs')) return;
  const from = screen.getBoundingClientRect(), to = fitRect();
  tv.style.height = tv.offsetHeight + 'px';   // the TV keeps its shape while the screen is away
  root.classList.add('locked', 'tv-fs', 'tv-shade'); screen.classList.add('fs'); place(to);
  zoom(flipFrom(from, to), () => { if (!noVideo) vid.controls = true; });
  play(); show(closeFs); addEventListener('resize', onResize);
});
function closeFs() {
  removeEventListener('resize', onResize);
  vid.controls = false; vid.pause();
  root.classList.remove('tv-shade');
  const to = fitRect();
  // where the screen sits in the TV, measured with the screen put back for a moment
  screen.classList.remove('fs'); screen.style.cssText = ''; const home = screen.getBoundingClientRect();
  screen.classList.add('fs'); place(to);
  const end = () => { screen.classList.remove('fs', 'zooming'); screen.style.cssText = ''; tv.style.height = ''; root.classList.remove('locked', 'tv-fs'); tv.focus({ preventScroll: true }); };
  if (calm.matches) { end(); return; }
  screen.getBoundingClientRect();
  screen.classList.add('zooming'); screen.style.transform = flipFrom(home, to);
  clearTimeout(zoomT); zoomT = setTimeout(end, 560);
}
fsBack.addEventListener('click', back);

/* Watch, Listen, Read */
const note = $('#listenNote'), ftabs = $('.formats-tabs');
segSet(ftabs, $('[data-f=watch]', ftabs));
$$('button', ftabs).forEach(b => b.addEventListener('click', () => {
  if (b.dataset.f === 'read') { openReader(); return; }
  segSet(ftabs, b);
  const listen = b.dataset.f === 'listen';
  if (listen && note.hidden) { note.classList.add('enter'); note.hidden = false; note.getBoundingClientRect(); note.classList.remove('enter'); }
  else if (!listen) note.hidden = true;
}));

/* ---------------- the reader ---------------- */
const reader = $('#reader'), text = $('.r-text', reader), rScroll = $('#rScroll'), scrim = $('#rScrim');
const toc = $('#toc'), tocBtn = $('#tocBtn'), rtools = $('#rtools'), setBtn = $('#setBtn'), tocNote = $('#tocNote');
let opener = null, leaveT = 0;

/* settings, remembered */
const FONTS = {
  fraunces: { css: '"Fraunces",Georgia,serif' },
  literata: { css: '"Literata",Georgia,serif', href: 'https://fonts.googleapis.com/css2?family=Literata:ital,opsz,wght@0,7..72,400;1,7..72,400&display=swap' },
  jost: { css: '"Jost","Futura",system-ui,sans-serif' },
  atkinson: { css: '"Atkinson Hyperlegible",system-ui,sans-serif', href: 'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;1,400&display=swap' }
};
const SIZES = [16, 17.5, 19, 21, 23.5], LH = { snug: 1.5, comfy: 1.72, airy: 1.95 }, WIDTH = { narrow: '29em', comfortable: '34em', wide: '41em' };
const DEFAULTS = { font: 'fraunces', size: 2, lh: 'comfy', width: 'comfortable', theme: 'sepia' };
const S = Object.assign({}, DEFAULTS, store.get('mm-reader') || {});
if (!store.get('mm-reader')) { try { const t = localStorage.getItem('mm-reader-theme'); if (t && /^(light|sepia|dark)$/.test(t)) S.theme = t; } catch (e) {} }
const loaded = new Set(['fraunces', 'jost']);
const loadFont = (k) => {   // a font’s stylesheet is fetched the first time it’s needed
  const f = FONTS[k]; if (!f.href || loaded.has(k)) return Promise.resolve();
  loaded.add(k);
  return new Promise(res => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = f.href; l.onload = l.onerror = res; document.head.appendChild(l); })
    .then(() => document.fonts ? Promise.race([document.fonts.load(`400 1em ${f.css.split(',')[0]}`), new Promise(r => setTimeout(r, 1500))]) : null).catch(() => {});
};

/* keep the reading place while the text reflows (size, spacing, width ease over ~0.45s) */
let holdRaf = 0;
const holdPlace = () => {
  cancelAnimationFrame(holdRaf);
  const max = rScroll.scrollHeight - rScroll.clientHeight, ratio = max > 0 ? rScroll.scrollTop / max : 0, until = performance.now() + 520;
  const step = () => { rScroll.scrollTop = ratio * (rScroll.scrollHeight - rScroll.clientHeight); if (performance.now() < until) holdRaf = requestAnimationFrame(step); };
  holdRaf = requestAnimationFrame(step);
};

const paintSettings = () => {
  $$('.rs-fonts button').forEach(b => b.setAttribute('aria-checked', String(b.dataset.font === S.font)));
  $$('#sizeDots i').forEach((d, i) => { d.classList.toggle('on', i <= S.size); d.classList.toggle('at', i === S.size); });
  $('#sizeDots').setAttribute('aria-label', `Text size ${S.size + 1} of ${SIZES.length}`);
  $('#sizeDown').disabled = S.size === 0; $('#sizeUp').disabled = S.size === SIZES.length - 1;
  $$('.seg[data-key]', reader).forEach(seg => segSet(seg, $(`[data-v="${S[seg.dataset.key]}"]`, seg)));
  $$('.rs-themes button').forEach(b => b.setAttribute('aria-checked', String(b.dataset.t === S.theme)));
};
const applyLayout = () => {
  reader.style.setProperty('--rsize', SIZES[S.size] + 'px');
  reader.style.setProperty('--rlh', LH[S.lh]);
  reader.style.setProperty('--rw', WIDTH[S.width]);
};
const applyTheme = () => { reader.classList.remove('theme-light', 'theme-sepia', 'theme-blush', 'theme-dark'); reader.classList.add('theme-' + S.theme); };
let fontSeq = 0;
const applyFont = (animate) => {
  const k = S.font, seq = ++fontSeq;
  const swap = () => { if (seq !== fontSeq) return; reader.style.setProperty('--rfont', FONTS[k].css); text.className = text.className.replace(/\bf-\w+/g, '').trim() + ' f-' + k; };
  if (!animate || calm.matches) { loadFont(k).then(swap); return; }
  text.classList.add('swap');   // fade out, change, fade back in
  Promise.all([loadFont(k), new Promise(r => setTimeout(r, 230))]).then(() => { if (seq !== fontSeq) return; swap(); holdPlace(); requestAnimationFrame(() => text.classList.remove('swap')); });
};
const save = () => store.set('mm-reader', S);
applyTheme(); applyLayout(); applyFont(false); paintSettings();

$$('.rs-fonts button').forEach(b => b.addEventListener('click', () => { if (S.font === b.dataset.font) return; S.font = b.dataset.font; paintSettings(); applyFont(true); save(); }));
$('#sizeDown').addEventListener('click', () => { if (S.size > 0) { S.size--; holdPlace(); applyLayout(); paintSettings(); save(); } });
$('#sizeUp').addEventListener('click', () => { if (S.size < SIZES.length - 1) { S.size++; holdPlace(); applyLayout(); paintSettings(); save(); } });
$$('.seg[data-key]', reader).forEach(seg => $$('button', seg).forEach(b => b.addEventListener('click', () => { S[seg.dataset.key] = b.dataset.v; holdPlace(); applyLayout(); paintSettings(); save(); })));
$$('.rs-themes button').forEach(b => b.addEventListener('click', () => { S.theme = b.dataset.t; applyTheme(); paintSettings(); save(); }));
$('#rsReset').addEventListener('click', () => { const fontChanged = S.font !== DEFAULTS.font; Object.assign(S, DEFAULTS); holdPlace(); applyTheme(); applyLayout(); if (fontChanged) applyFont(true); paintSettings(); save(); });

/* Contents and the Aa toolbar slide down from under the bar, one at a time. Contents dims the page lightly;
   the toolbar doesn’t, so every change can be watched on the text. Each chip opens its own small drop-down. */
let drop = null, pop = null;
const btnFor = d => d === toc ? tocBtn : setBtn;
const POPW = { font: 250, size: 270, lh: 320, width: 340, theme: 300 };
function openDrop(d) {
  if (drop === d) { closeDrop(); return; }
  if (drop) { closePop(); drop.classList.remove('open'); drop.inert = true; btnFor(drop).setAttribute('aria-expanded', 'false'); }
  drop = d; d.inert = false; d.scrollTop = 0; d.classList.add('open'); btnFor(d).setAttribute('aria-expanded', 'true');
  scrim.classList.toggle('on', d === toc); reader.classList.toggle('tools-open', d === rtools);
  if (d === rtools) { loadFont('literata'); loadFont('atkinson'); }   // so each font’s name shows in its own face
}
function closeDrop() {
  if (!drop) return;
  closePop();
  drop.classList.remove('open'); drop.inert = true; btnFor(drop).setAttribute('aria-expanded', 'false'); scrim.classList.remove('on'); reader.classList.remove('tools-open');
  tocNote.classList.remove('on'); drop = null;
}
function openPop(chip) {
  const key = chip.dataset.pop, el = $('#pop-' + key);
  if (pop === el) { closePop(); return; }
  closePop();
  const tr = rtools.getBoundingClientRect(), cr = chip.getBoundingClientRect();
  const pw = Math.min(POPW[key], tr.width - 16), mid = cr.left - tr.left + cr.width / 2;
  const px = Math.max(8, Math.min(mid - pw / 2, tr.width - pw - 8));
  el.style.setProperty('--pw', pw + 'px'); el.style.setProperty('--px', px + 'px'); el.style.setProperty('--cx', (mid - px) + 'px');
  pop = el; el.inert = false; el.classList.add('open'); chip.setAttribute('aria-expanded', 'true');
}
function closePop() {
  if (!pop) return;
  pop.classList.remove('open'); pop.inert = true;
  $$('.chip[aria-expanded=true]', rtools).forEach(c => c.setAttribute('aria-expanded', 'false'));
  pop = null;
}
const closeTop = () => { if (pop) closePop(); else closeDrop(); };   // the drop-down first, then the toolbar
tocBtn.addEventListener('click', () => openDrop(toc));
setBtn.addEventListener('click', () => openDrop(rtools));
scrim.addEventListener('click', closeDrop);
$$('.chip[data-pop]', rtools).forEach(c => c.addEventListener('click', () => openPop(c)));
rtools.addEventListener('click', e => { if (pop && !e.target.closest('.r-pop, .chip')) closePop(); });
rScroll.addEventListener('click', () => { if (drop) closeTop(); });
$$('.toc button').forEach(b => b.addEventListener('click', () => {
  if (b.classList.contains('lock')) {   // not yet: a small nudge and a quiet line, never a dead end
    b.classList.remove('nudge'); b.getBoundingClientRect(); b.classList.add('nudge');
    tocNote.textContent = `${$('span', b).textContent} opens with the course.`; tocNote.classList.add('on');
    return;
  }
  closeDrop();
  text.classList.add('swap');   // turning to the chapter: a soft fade and back to its top
  setTimeout(() => { rScroll.scrollTop = 0; text.classList.remove('swap'); }, calm.matches ? 0 : 230);
}));

/* opening and closing the reader: it rises in and settles; leaving, it sinks away */
const closeReader = () => {
  closeDrop(); clearTimeout(leaveT);
  reader.classList.add('leaving'); reader.classList.remove('on');
  leaveT = setTimeout(() => { reader.hidden = true; reader.classList.remove('leaving'); root.classList.remove('locked'); if (opener) opener.focus({ preventScroll: true }); }, calm.matches ? 0 : 330);
};
function openReader() {
  clearTimeout(leaveT); opener = document.activeElement;
  reader.classList.remove('leaving'); reader.hidden = false; root.classList.add('locked');
  reader.getBoundingClientRect(); reader.classList.add('on');
  show(closeReader);
}
$('#openReader').addEventListener('click', openReader);
$('#readerBack').addEventListener('click', back);

/* the bar with the price follows you once the hero’s button has scrolled away, and steps aside at the offer
   and while the interview panel is in view (so it never covers Mystica’s questions) */
const bar = $('#bar'), heroBtn = $('.hero .btn'), offer = $('#offer');
let pastHero = false, atOffer = false, atTalk = false;
const paint = () => { const on = pastHero && !atOffer && !atTalk; bar.classList.toggle('on', on); bar.setAttribute('aria-hidden', String(!on)); $('a', bar).tabIndex = on ? 0 : -1; };
new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting && e.boundingClientRect.top < 0; paint(); }).observe(heroBtn);
new IntersectionObserver(([e]) => { atOffer = e.isIntersecting; paint(); }, { threshold: .25 }).observe(offer);
const talk = $('.talk-panel'); if (talk) new IntersectionObserver(([e]) => { atTalk = e.isIntersecting; paint(); }, { threshold: .4 }).observe(talk);
})();
