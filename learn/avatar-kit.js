/* The avatar maker’s choices, in one place: the Mystic Meadow (learn.js) and Kūm (midlife-mystic.com) both load this file,
   so changing a list here changes it everywhere. Five choices for each of five features, and five for each colour,
   picked to cover a wide range of people. The faces themselves are drawn by avatar.js (Lorelei, via DiceBear). */
export const AV_PARTS = [
  ['hair', 'Hair', ['variant04', 'variant39', 'variant24', 'variant40', 'variant26']],
  ['eyes', 'Eyes', ['variant01', 'variant04', 'variant10', 'variant15', 'variant21']],
  ['eyebrows', 'Brows', ['variant01', 'variant03', 'variant05', 'variant08', 'variant12']],
  ['mouth', 'Mouth', ['happy01', 'happy05', 'happy09', 'happy13', 'happy16']],
  ['extra', 'Extras', ['glasses', 'earrings', 'freckles', 'beard', 'flowers']]];
export const AV_EXTRA = { glasses: 'Glasses', earrings: 'Earrings', freckles: 'Freckles', beard: 'Beard', flowers: 'Flowers' };
export const AV_COLORS = {
  skin: ['Skin', ['f5d6c0', 'e0ac83', 'b97a4f', '8d5524', '5a3420']],
  hairC: ['Hair color', ['1f1512', '4a2c1c', '8a5a32', 'd8b26e', '9e9e9e']],
  bg: ['Background', ['ffb36b', 'ff7fb6', 'a795ff', '7fe0b4', '5cc8d8']] };
const rnd = a => a[Math.floor(Math.random() * a.length)];
/* the choices (one value per feature, plus colours) → the face avatar.js draws */
/* extras can be several at once: kept as one word joined by “+” (e.g. “glasses+beard”), or “none” */
export const extras = x => (x.extra || 'none').split('+').filter(e => e && e !== 'none');
const has = (x, e) => extras(x).includes(e);
export const face = x => ({ hair: x.hair, eyes: x.eyes, eyebrows: x.eyebrows, mouth: x.mouth, nose: x.nose || 'variant01', head: x.head || 'variant01',
  glasses: has(x, 'glasses') ? (x.glassesV || 'variant02') : null, earrings: has(x, 'earrings') ? (x.earringsV || 'variant01') : null,
  freckles: has(x, 'freckles'), hairAccessories: has(x, 'flowers') ? 'flowers' : null, beard: has(x, 'beard') ? (x.beardV || 'variant01') : null, skin: x.skin, hairC: x.hairC, bg: x.bg });
/* a random start */
export const shuffle = () => { const o = { head: rnd(['variant01', 'variant02', 'variant03', 'variant04']) };
  AV_PARTS.forEach(([k, , list]) => { o[k] = k === 'extra' ? (list.filter(() => Math.random() < .18).join('+') || 'none') : rnd(list); });
  Object.entries(AV_COLORS).forEach(([k, [, c]]) => { o[k] = rnd(c); }); return o; };
/* a saved face → choices again, keeping its own pieces so reopening the maker never changes it */
export const fromSaved = v => ({ ...v, extra: ['glasses', 'earrings', 'freckles', 'beard'].filter(e => v[e]).concat(v.hairAccessories ? ['flowers'] : []).join('+') || 'none',
  glassesV: v.glasses, earringsV: v.earrings, beardV: v.beard });

/* ---------- the choices, drawn: one row per feature, its label on the left and five round choices on the right ----------
   mountChoices(root, { draw, start, onChange }) fills root and returns { get, set }. draw(face) gives an avatar’s SVG
   (avatar.js’s avatarSvg). Each feature’s choices are little faces showing that choice; colours are swatches. Its look is
   in CSS added once below, so every page that uses it looks the same. */
const near = (list, hex) => { if (!hex) return list[0]; const v = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)), a = v(hex);
  return list.reduce((best, c) => { const d = v(c).reduce((s, x, i) => s + (x - a[i]) ** 2, 0); return d < best[1] ? [c, d] : best; }, [list[0], Infinity])[0]; };
/* any choices → exactly the five on offer for each (a face made before keeps its colours as near as they can be) */
export const fit5 = x => { const o = { ...x, head: x.head || 'variant01' };
  AV_PARTS.forEach(([k, , list]) => { if (k === 'extra') { o.extra = extras(o).filter(e => list.includes(e)).join('+') || 'none'; return; } if (!list.includes(o[k])) o[k] = list[0]; });
  Object.entries(AV_COLORS).forEach(([k, [, list]]) => { if (!list.includes(o[k])) o[k] = near(list, o[k]); }); delete o.glassesV; delete o.earringsV; delete o.beardV; return o; };
/* a feature’s choice on its own, not a whole face: draw the face with this choice and with others, keep only the shapes that
   belong to this choice, and frame them. Eyes and brows show one side only. Plain colours, so the choice reads by its shape. */
const BASE = { hair: 'variant04', eyes: 'variant01', eyebrows: 'variant01', mouth: 'happy01', extra: 'none', head: 'variant01', skin: 'f1d9c6', hairC: '5b4a63', bg: 'ffffff' };
const paths = svg => (svg.match(/<path [^>]*\/>/g) || []);
const partCache = {};
let ruler = null;
function partSvg(draw, k, v) {
  const key = k + v; if (partCache[key]) return partCache[key];
  const list = AV_PARTS.find(x => x[0] === k)[2], mine = paths(draw(face({ ...BASE, [k]: v })));
  const others = new Set((k === 'extra' ? ['none'] : list.filter(x => x !== v).slice(0, 2)).flatMap(o => paths(draw(face({ ...BASE, [k]: o })))));
  let keep = mine.filter(x => !others.has(x)).join('');
  if (!ruler) { ruler = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); ruler.setAttribute('style', 'position:absolute;left:-9999px;top:0;width:980px;height:980px;visibility:hidden'); document.body.append(ruler); }
  ruler.innerHTML = `<g>${keep}</g>`; let b = ruler.firstChild.getBBox();
  const x = b.x, y = b.y, h = b.height, w = k === 'eyes' || k === 'eyebrows' ? b.width * .46 : b.width;   /* one eye, one brow: the frame holds the left one */
  const side = Math.max(w, h) * (k === 'hair' ? 1.08 : 1.35) || 980, cx = x + w / 2, cy = y + h / 2;
  return (partCache[key] = `<svg viewBox="${cx - side / 2} ${cy - side / 2} ${side} ${side}" aria-hidden="true"><g>${keep}</g></svg>`); }
const CSS = `
.avk{display:grid;gap:12px}
.avk-g{padding:4px 12px;border-radius:18px;background:rgba(255,255,255,.035)}
.avk-row{display:grid;grid-template-columns:70px 1fr;align-items:center;gap:8px;padding:6px 0;border-top:1px solid rgba(244,237,227,.06)}
.avk-row:first-child{border-top:0}
.avk-row>span{font-size:.86rem;color:#BCB1C0}
.avk-row>div{display:grid;grid-template-columns:repeat(5,1fr);justify-items:center;gap:6px}
.avk-o{position:relative;width:38px;height:38px;padding:0;border:0;border-radius:50%;background:#241d2c;cursor:pointer;overflow:visible;-webkit-tap-highlight-color:transparent}
.avk-o svg{width:100%;height:100%;display:block;border-radius:50%}
.avk-o.pt{background:#a89bb3;transition:background .3s}
.avk-o.pt.on{background:#f4ede3}
.avk-o.pt svg{opacity:.8;transition:opacity .3s}.avk-o.pt.on svg{opacity:1}
.avk-o.pt svg{width:74%;height:74%;margin:13%;border-radius:0;overflow:hidden}
.avk-o.sw{width:32px;height:32px;background:var(--sw)}
.avk-o::after{content:"";position:absolute;inset:-4px;border-radius:50%;border:2px solid #FF4F9A;opacity:0;transform:scale(.8);transition:opacity .25s,transform .35s cubic-bezier(.2,.9,.25,1.3)}
.avk-o.on::after{opacity:1;transform:none}
.avk-o.pop{animation:avkPop .38s cubic-bezier(.2,.9,.25,1.3)}
@keyframes avkPop{0%{transform:scale(.82)}60%{transform:scale(1.08)}100%{transform:none}}
.avk-o:focus-visible{outline:2px solid #FFD43B;outline-offset:4px}
@media (prefers-reduced-motion:reduce){.avk-o.pop{animation:none}.avk-o::after{transition:opacity .2s}}`;
export function mountChoices(root, { draw, start, onChange = () => {} }) {
  if (!document.getElementById('avk-css')) { const st = document.createElement('style'); st.id = 'avk-css'; st.textContent = CSS; document.head.append(st); }
  let a = fit5(start);
  const isOn = (k, v) => k === 'extra' ? extras(a).includes(v) : a[k] === v;
  const paint = () => {
    root.innerHTML = `<div class="avk"><div class="avk-g">${AV_PARTS.map(([k, n, list]) => `<div class="avk-row" data-k="${k}"><span>${n}</span><div role="${k === 'extra' ? 'group' : 'radiogroup'}" aria-label="${n}">${list.map((v, i) =>
        `<button type="button" class="avk-o pt${isOn(k, v) ? ' on' : ''}" data-k="${k}" data-v="${v}" role="${k === 'extra' ? 'checkbox' : 'radio'}" aria-checked="${isOn(k, v)}" aria-label="${n} ${k === 'extra' ? AV_EXTRA[v] : i + 1}">${partSvg(draw, k, v)}</button>`).join('')}</div></div>`).join('')}</div><div class="avk-g">
      ${Object.entries(AV_COLORS).map(([k, [n, list]]) => `<div class="avk-row" data-k="${k}"><span>${n}</span><div role="radiogroup" aria-label="${n}">${list.map((c, i) =>
        `<button type="button" class="avk-o sw${a[k] === c ? ' on' : ''}" data-k="${k}" data-v="${c}" style="--sw:#${c}" role="radio" aria-checked="${a[k] === c}" aria-label="${n} ${i + 1}"></button>`).join('')}</div></div>`).join('')}</div></div>`; };
  /* a change redraws the little faces (they show the rest of the face as it is now) and the chosen one pops */
  const refresh = (k, v) => { root.querySelectorAll('.avk-o').forEach(b => { const on = isOn(b.dataset.k, b.dataset.v); b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    const b = root.querySelector(`.avk-o[data-k="${k}"][data-v="${v}"]`); if (b) { b.classList.remove('pop'); b.offsetWidth; b.classList.add('pop'); } };
  root.addEventListener('click', e => { const b = e.target.closest('.avk-o'); if (!b || !root.contains(b)) return; e.preventDefault();
    const { k, v } = b.dataset;
    if (k === 'extra') {   /* any mix of extras: a tap turns one on, another tap turns it off */
      const cur = extras(a), next = cur.includes(v) ? cur.filter(e => e !== v) : [...cur, v];
      a = { ...a, extra: next.join('+') || 'none' }; refresh(k, next.includes(v) ? v : null); onChange(a); return; }
    if (a[k] === v) return; a = { ...a, [k]: v }; refresh(k, v); onChange(a); });
  paint();
  return { get: () => a, set: x => { a = fit5(x); paint(); } };
}
