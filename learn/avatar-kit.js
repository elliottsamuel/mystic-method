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
