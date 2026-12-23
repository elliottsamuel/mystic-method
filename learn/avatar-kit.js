/* The avatar maker’s choices, in one place: the Mystic Meadow (learn.js) and Kūm (midlife-mystic.com) both load this file,
   so changing a list here changes it everywhere. Five choices for each of five features, and five for each colour,
   picked to cover a wide range of people. The faces themselves are drawn by avatar.js (Lorelei, via DiceBear). */
export const AV_PARTS = [
  ['hair', 'Hair', ['variant04', 'variant39', 'variant24', 'variant40', 'variant26']],
  ['eyes', 'Eyes', ['variant01', 'variant04', 'variant10', 'variant15', 'variant21']],
  ['eyebrows', 'Brows', ['variant01', 'variant03', 'variant05', 'variant08', 'variant12']],
  ['mouth', 'Mouth', ['happy01', 'happy05', 'happy09', 'happy13', 'happy16']],
  ['extra', 'Extras', ['none', 'glasses', 'earrings', 'freckles', 'beard']]];
export const AV_EXTRA = { none: 'None', glasses: 'Glasses', earrings: 'Earrings', freckles: 'Freckles', beard: 'Beard' };
export const AV_COLORS = {
  skin: ['Skin', ['f5d6c0', 'e0ac83', 'b97a4f', '8d5524', '5a3420']],
  hairC: ['Hair color', ['1f1512', '4a2c1c', '8a5a32', 'd8b26e', '9e9e9e']],
  bg: ['Background', ['ffb36b', 'ff7fb6', 'a795ff', '7fe0b4', '5cc8d8']] };
const rnd = a => a[Math.floor(Math.random() * a.length)];
/* the choices (one value per feature, plus colours) → the face avatar.js draws */
export const face = x => ({ hair: x.hair, eyes: x.eyes, eyebrows: x.eyebrows, mouth: x.mouth, nose: x.nose || 'variant01', head: x.head || 'variant01',
  glasses: x.extra === 'glasses' ? (x.glassesV || 'variant02') : null, earrings: x.extra === 'earrings' ? (x.earringsV || 'variant01') : null,
  freckles: x.extra === 'freckles', beard: x.extra === 'beard' ? (x.beardV || 'variant01') : null, skin: x.skin, hairC: x.hairC, bg: x.bg });
/* a random start */
export const shuffle = () => { const o = { head: rnd(['variant01', 'variant02', 'variant03', 'variant04']) };
  AV_PARTS.forEach(([k, , list]) => { o[k] = k === 'extra' ? (Math.random() < .6 ? 'none' : rnd(list.slice(1))) : rnd(list); });
  Object.entries(AV_COLORS).forEach(([k, [, c]]) => { o[k] = rnd(c); }); return o; };
/* a saved face → choices again, keeping its own pieces so reopening the maker never changes it */
export const fromSaved = v => ({ ...v, extra: v.glasses ? 'glasses' : v.earrings ? 'earrings' : v.freckles ? 'freckles' : v.beard ? 'beard' : 'none',
  glassesV: v.glasses, earringsV: v.earrings, beardV: v.beard });

/* ---------- the choices, drawn: one row per feature, its label on the left and five round choices on the right ----------
   mountChoices(root, { draw, start, onChange }) fills root and returns { get, set }. draw(face) gives an avatar’s SVG
   (avatar.js’s avatarSvg). Each feature’s choices are little faces showing that choice; colours are swatches. Its look is
   in CSS added once below, so every page that uses it looks the same. */
const near = (list, hex) => { if (!hex) return list[0]; const v = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)), a = v(hex);
  return list.reduce((best, c) => { const d = v(c).reduce((s, x, i) => s + (x - a[i]) ** 2, 0); return d < best[1] ? [c, d] : best; }, [list[0], Infinity])[0]; };
/* any choices → exactly the five on offer for each (a face made before keeps its colours as near as they can be) */
export const fit5 = x => { const o = { ...x, head: x.head || 'variant01' };
  AV_PARTS.forEach(([k, , list]) => { if (!list.includes(o[k])) o[k] = list[0]; });
  Object.entries(AV_COLORS).forEach(([k, [, list]]) => { if (!list.includes(o[k])) o[k] = near(list, o[k]); }); delete o.glassesV; delete o.earringsV; delete o.beardV; return o; };
const CSS = `
.avk{display:grid;gap:2px}
.avk-row{display:grid;grid-template-columns:74px 1fr;align-items:center;gap:8px;padding:6px 0;border-top:1px solid rgba(244,237,227,.06)}
.avk-row:first-child{border-top:0}
.avk-row>span{font-size:.86rem;color:#BCB1C0}
.avk-row>div{display:grid;grid-template-columns:repeat(5,1fr);justify-items:center;gap:6px}
.avk-o{position:relative;width:40px;height:40px;padding:0;border:0;border-radius:50%;background:#241d2c;cursor:pointer;overflow:visible;-webkit-tap-highlight-color:transparent}
.avk-o svg{width:100%;height:100%;display:block;border-radius:50%}
.avk-o.sw{width:34px;height:34px;background:var(--sw)}
.avk-o::after{content:"";position:absolute;inset:-4px;border-radius:50%;border:2px solid #FF4F9A;opacity:0;transform:scale(.8);transition:opacity .25s,transform .35s cubic-bezier(.2,.9,.25,1.3)}
.avk-o.on::after{opacity:1;transform:none}
.avk-o.pop{animation:avkPop .38s cubic-bezier(.2,.9,.25,1.3)}
@keyframes avkPop{0%{transform:scale(.82)}60%{transform:scale(1.08)}100%{transform:none}}
.avk-o:focus-visible{outline:2px solid #FFD43B;outline-offset:4px}
@media (prefers-reduced-motion:reduce){.avk-o.pop{animation:none}.avk-o::after{transition:opacity .2s}}`;
export function mountChoices(root, { draw, start, onChange = () => {} }) {
  if (!document.getElementById('avk-css')) { const st = document.createElement('style'); st.id = 'avk-css'; st.textContent = CSS; document.head.append(st); }
  let a = fit5(start);
  const thumb = (k, v) => draw(face({ ...a, [k]: v, bg: k === 'bg' ? v : a.bg }));
  const paint = () => {
    root.innerHTML = `<div class="avk">${AV_PARTS.map(([k, n, list]) => `<div class="avk-row" data-k="${k}"><span>${n}</span><div role="radiogroup" aria-label="${n}">${list.map((v, i) =>
        `<button type="button" class="avk-o${a[k] === v ? ' on' : ''}" data-k="${k}" data-v="${v}" role="radio" aria-checked="${a[k] === v}" aria-label="${n} ${k === 'extra' ? AV_EXTRA[v] : i + 1}">${thumb(k, v)}</button>`).join('')}</div></div>`).join('')}
      ${Object.entries(AV_COLORS).map(([k, [n, list]]) => `<div class="avk-row" data-k="${k}"><span>${n}</span><div role="radiogroup" aria-label="${n}">${list.map((c, i) =>
        `<button type="button" class="avk-o sw${a[k] === c ? ' on' : ''}" data-k="${k}" data-v="${c}" style="--sw:#${c}" role="radio" aria-checked="${a[k] === c}" aria-label="${n} ${i + 1}"></button>`).join('')}</div></div>`).join('')}</div>`; };
  /* a change redraws the little faces (they show the rest of the face as it is now) and the chosen one pops */
  const refresh = (k, v) => { AV_PARTS.forEach(([pk]) => root.querySelectorAll(`.avk-o[data-k="${pk}"]`).forEach(b => { b.innerHTML = thumb(pk, b.dataset.v); }));
    root.querySelectorAll('.avk-o').forEach(b => { const on = a[b.dataset.k] === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    const b = root.querySelector(`.avk-o[data-k="${k}"][data-v="${v}"]`); if (b) { b.classList.remove('pop'); b.offsetWidth; b.classList.add('pop'); } };
  root.addEventListener('click', e => { const b = e.target.closest('.avk-o'); if (!b || !root.contains(b)) return; e.preventDefault();
    const { k, v } = b.dataset; if (a[k] === v) return; a = { ...a, [k]: v }; refresh(k, v); onChange(a); });
  paint();
  return { get: () => a, set: x => { a = fit5(x); paint(); } };
}
