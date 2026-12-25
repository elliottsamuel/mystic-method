/* River’s own dimension: a sketchbook in the middle of Kumara’s story.
   Rough ink drawings that draw themselves on, as placeholders for the final art (each has a pencil note saying what that art will be).
   Times (a → b) are seconds from the moment the sketch first appears, so one sketch can run across two lines of the story.
   mv: drift in viewBox units per second, for things that move (the runner, the comet, the boats). */

const INK = '#2b2347', PINK = '#e0458f', SEA = '#3fb4d8';
const P = (d, a, b, o = {}) => `<path class="ink" pathLength="1" d="${d}" data-a="${a}" data-b="${b}"${o.c ? ` stroke="${o.c}"` : ''}${o.w ? ` stroke-width="${o.w}"` : ''}${o.mv ? ` data-mv="${o.mv}"` : ''}/>`;
const W = (d, a, o = {}) => `<path class="wash" d="${d}" data-a="${a}" ${o.stroke ? `fill="none" stroke="${o.c || SEA}" stroke-width="${o.stroke}"` : `fill="${o.c || SEA}"`}${o.mv ? ` data-mv="${o.mv}"` : ''}/>`;
const T = (x, y, s, a, o = {}) => `<text class="lbl" x="${x}" y="${y}" data-a="${a}" transform="rotate(${o.r || 0} ${x} ${y})"${o.size ? ` font-size="${o.size}"` : ''}${o.c ? ` fill="${o.c}"` : ''}${o.mv ? ` data-mv="${o.mv}"` : ''}>${s}</text>`;
const G = (inner, a, mv) => `<g class="mover" data-a="${a}" data-mv="${mv}">${inner}</g>`;
const cube = (x, y, s, a, b) => P(`M${x} ${y}l${s / 2} ${-s / 4}l${s / 2} ${s / 4}l${-s / 2} ${s / 4}z M${x} ${y}v${s * .6}l${s / 2} ${s / 4}l${s / 2} ${-s / 4}v${-s * .6} M${x + s / 2} ${y + s / 4}v${s * .6}`, a, b);
const boat = (x, y, a, b) => P(`M${x - 15} ${y}h30l-7 9h-16z M${x} ${y}v-17l11 12z`, a, b);
const star = (x, y, a, s = 7) => P(`M${x - s} ${y}h${2 * s} M${x} ${y - s}v${2 * s} M${x - s * .6} ${y - s * .6}l${s * 1.2} ${s * 1.2} M${x + s * .6} ${y - s * .6}l${-s * 1.2} ${s * 1.2}`, a, a + .3, { w: 2.2 });

export const SKETCHES = {
  /* a door, standing alone, light spilling out */
  door: { note: 'final art: a door standing alone in a field, light spilling out', svg: [
    P('M50 650 Q200 664 350 648', 0, .4),
    W('M156 392h88v246h-88z', .9, { c: '#ffd27a' }),
    P('M150 650V384h100v266', .2, .8),
    P('M250 384l46 22v226l-46 18', .7, 1.1),
    P('M286 520a4 4 0 1 0 .1 0', 1.05, 1.15),
    P('M238 430l-60 -40 M236 500l-80 0 M238 570l-60 40', 1.1, 1.6, { c: '#d99a1c', w: 2.4 }),
    star(110, 360, 1.5), star(300, 330, 1.7, 5), star(80, 520, 1.9, 4) ].join('') },

  /* one river, shape-shifting as it goes */
  change: { note: 'final art: one river, shape-shifting every few seconds', svg: [
    W('M200 300C260 320 260 360 200 380S140 440 200 460', .9, { stroke: 18 }),
    P('M200 300C260 320 260 360 200 380S140 440 200 460', .1, .9),
    T(262, 372, 'wavy', .6, { r: -6 }),
    W('M200 460L250 485L150 510L250 535L150 560L200 580', 1.7, { stroke: 18 }),
    P('M200 460L250 485L150 510L250 535L150 560L200 580', .9, 1.7),
    T(62, 520, 'zig-zaggy', 1.4, { r: 4 }),
    W('M200 580c-60 10-80 30-80 30c30-30 50 20 20 20c-25 0-5-40 30-25c30 15 20 45-5 40c-25-5 5-45 40-25c30 20 10 45-10 35', 2.5, { stroke: 18 }),
    P('M200 580c-60 10-80 30-80 30c30-30 50 20 20 20c-25 0-5-40 30-25c30 15 20 45-5 40c-25-5 5-45 40-25c30 20 10 45-10 35', 1.7, 2.5),
    T(268, 612, 'loopy', 2.2, { r: -3 }),
    P('M235 640C330 650 320 725 280 725C245 725 245 685 275 685C295 685 295 708 278 706', 2.5, 3.0),
    T(330, 740, '?!', 2.9, { size: 40, c: PINK }) ].join('') },

  /* River turns up anywhere */
  things: { note: 'final art: the river in a teapot, a cloud, a tear, a fishbowl…', svg: [
    P('M75 425C75 380 145 380 145 425C145 445 75 445 75 425z M95 384Q110 372 125 384 M110 370a4 4 0 1 0 .1 0 M145 410Q170 400 176 380 M76 398C56 400 56 430 78 432', .1, .6),
    W('M177 384q4 10 0 18q-4 -8 0 -18z', .6), T(78, 478, 'a teapot', .5, { r: -3 }),
    P('M240 412C228 412 228 390 245 388C245 370 275 365 282 380C290 368 318 372 315 392C332 392 332 412 318 412z M255 425l-5 15 M280 428l-5 16 M305 425l-5 15', .65, 1.15),
    W('M240 412C228 412 228 390 245 388C245 370 275 365 282 380C290 368 318 372 315 392C332 392 332 412 318 412z', 1.1, { c: '#c9d6e8' }), T(250, 478, 'a cloud', 1.05, { r: 3 }),
    W('M110 545C90 580 85 600 110 615C135 600 130 580 110 545z', 1.6),
    P('M110 545C90 580 85 600 110 615C135 600 130 580 110 545z M100 590q3-3 6 0 M115 590q3-3 6 0 M103 601q7 5 14 0', 1.2, 1.7), T(82, 662, 'a tear', 1.6, { r: -4 }),
    P('M262 560C232 580 236 640 290 645C344 640 348 580 318 560 M262 560h56 M246 586Q290 594 334 586 M276 616c10-10 25-10 30 0c-5 10-20 10-30 0z M276 616l-8-6v12z M318 600a3 3 0 1 0 .1 0 M324 588a2 2 0 1 0 .1 0', 1.75, 2.3),
    W('M246 586Q290 594 334 586C340 620 320 642 290 645C260 642 240 620 246 586z', 2.2), T(244, 690, 'a fishbowl', 2.15, { r: 2 }) ].join('') },

  /* a raindrop in sneakers, overtaking a very polite snail */
  race: { note: 'final art: a raindrop in sneakers, overtaking a very polite snail', svg: [
    P('M20 640H380', 0, .3),
    G([P('M300 620c0-25 35-25 35 0c0 15-25 15-25 0c0-8 15-8 15 0 M282 640h62q6 0 1-8 M289 632l-8-20 M293 632v-22', .2, .9),
        W('M326 588q-6 9 0 11q6-2 0-11z', 1.4), T(268, 690, '(sorry, snail)', 2.4, { r: -3, size: 24 })].join(''), 0, '6,0'),
    G([W('M140 480C115 520 105 545 140 565C175 545 165 520 140 480z', 1.0),
        P('M140 480C115 520 105 545 140 565C175 545 165 520 140 480z M128 528l8 3 M147 531l8-3 M134 548q6 4 12 0 M130 565l-12 34 M150 565l16 30 M106 600q10-7 22 0v6h-24z M156 596q10-7 22 0v6h-24z M120 535l-22-16 M160 535l22-20', .4, 1.6),
        P('M58 498h34 M48 528h40 M62 558h36', 1.5, 1.9, { w: 2.4 }), T(30, 470, 'vroom!', 2.2, { r: -8, c: PINK, size: 32 })].join(''), .3, '58,0'),
    P('M368 640V520 M368 520h30v20h-30', 1.8, 2.3) ].join('') },

  /* a river threading through mountains of ice */
  ice: { note: 'final art: water threading through a glacier city, glowing blue', svg: [
    cube(60, 520, 110, .0, .6), cube(222, 500, 120, .2, .8), cube(120, 620, 110, .4, 1.0), cube(250, 626, 100, .6, 1.2), cube(160, 425, 90, .8, 1.3),
    W('M150 440l40-20l40 20l-40 20z M82 525l28-14l28 14l-28 14z', 1.3, { c: '#d8f1fb' }),
    T(36, 470, 'brrr', 1.0, { r: -10 }),
    W('M30 380C120 400 160 470 200 480S230 560 200 590S250 690 340 700', 2.4, { stroke: 20 }),
    P('M30 380C120 400 160 470 200 480S230 560 200 590S250 690 340 700', 1.4, 3.0, { c: '#1a7fa6' }),
    T(222, 580, 'squeeeeze', 2.2, { r: -18, c: '#1a7fa6' }) ].join('') },

  /* and out past the stars */
  stars: { note: 'final art: a river across deep space, planets made of water', svg: [
    star(60, 330, .1), star(340, 360, .3, 5), star(40, 640, .5, 4), star(360, 700, .7), star(210, 330, .9, 4), star(320, 470, 1.1, 3),
    G([W('M312 430a16 16 0 1 0 .1 0z', .8),
        P('M312 430a16 16 0 1 0 .1 0 M296 440C240 430 200 380 140 390 M298 450C250 450 200 420 150 430 M300 458C260 470 220 460 180 470', .2, 1.2, { c: '#1a7fa6' })].join(''), 0, '-14,10'),
    W('M120 520C95 560 88 590 120 610C152 590 145 560 120 520z', 1.6),
    P('M120 520C95 560 88 590 120 610C152 590 145 560 120 520z', 1.0, 1.7),
    W('M290 590C276 612 272 630 290 642C308 630 304 612 290 590z', 2.1),
    P('M290 590C276 612 272 630 290 642C308 630 304 612 290 590z M250 625C255 640 330 640 332 620', 1.6, 2.3),
    P('M200 690a28 28 0 1 0 .1 0 M188 712c8-8 20-8 24 0c-4 8-16 8-24 0z M188 712l-6-5v10z', 2.3, 2.9),
    T(236, 676, 'hi.', 2.9, { r: -6 }) ].join('') },

  /* River runs through every living thing */
  life: { note: 'final art: the same river running through a whale, a fern, a person', svg: [
    P('M60 440C80 390 220 380 260 430C280 455 250 475 200 478C140 482 80 470 60 440z M260 430l40-30l-5 40l15 30l-48-22 M96 432a3 3 0 1 0 .1 0 M150 392C150 370 135 360 125 350 M150 392C150 370 165 360 175 350 M150 392v-42', .1, 1.4),
    P('M90 452q15-8 30 0t30 0t30 0t30 0', 1.2, 1.6, { c: SEA, w: 4 }), T(300, 380, 'whale', 1.4, { r: 6 }),
    P('M110 740C110 680 100 640 120 600c10-15 30-5 20 8c-6 8-15 0-10-4 M108 700q-28-6-34-24 M110 680q26-8 32-28 M106 660q-26-6-30-22 M112 640q24-6 28-22', 1.3, 2.4),
    P('M112 735C112 690 104 650 118 610', 2.2, 2.6, { c: SEA, w: 4 }), T(30, 600, 'fern', 2.3, { r: -6 }),
    P('M290 582a18 18 0 1 0 .1 0 M290 618v72 M260 645h60 M290 690l-18 45 M290 690l18 45', 2.3, 3.3),
    P('M291 626q6 8 0 15t0 15t0 15', 3.1, 3.5, { c: SEA, w: 4 }), T(320, 600, 'you!', 3.3, { r: 8, c: PINK, size: 34 }) ].join('') },

  /* every thought in your head, on little paper boats (runs over two lines) */
  head: { note: 'final art: a river of thoughts, little paper boats bobbing along', svg: [
    P('M120 780C110 710 70 690 80 610C85 480 180 410 270 430C340 445 360 510 350 570L370 610L350 620C352 640 345 650 340 660C345 675 330 690 300 690C290 730 290 750 295 780', 0, 1.4),
    W('M96 590C140 500 230 490 260 530S322 580 336 470', 2.2, { stroke: 26 }),
    P('M96 590C140 500 230 490 260 530S322 580 336 470', 1.0, 2.2, { c: '#1a7fa6' }),
    boat(150, 530, 2.2, 2.5), T(112, 500, 'lunch?', 2.4, { r: -6, size: 24 }),
    boat(228, 508, 2.7, 3.0), T(96, 458, 'did I lock the door?', 2.9, { r: -5, size: 21 }),
    boat(262, 540, 3.8, 4.1), T(236, 590, 'a story', 4.0, { r: 3, size: 24 }),
    boat(322, 505, 4.5, 4.8), T(296, 470, 'a worry', 4.7, { r: -4, size: 22 }),
    boat(124, 562, 5.2, 5.5), T(92, 614, 'what if…', 5.4, { r: 4, size: 24 }),
    boat(196, 513, 5.9, 6.2), T(128, 692, 'I’m not enough', 6.1, { r: -2, size: 22 }),
    boat(300, 557, 6.6, 6.9), T(168, 646, 'what if it works?!', 6.8, { r: 3, size: 25, c: PINK }) ].join('') },

  /* a heartbeat that becomes a wave */
  pulse: { note: 'final art: a heartbeat that becomes a wave', svg: [
    W('M220 560C240 540 260 540 280 560S320 580 340 560S380 540 400 560', 2.0, { stroke: 18 }),
    P('M0 560H110L125 530L140 600L155 470L170 640L185 560H220C240 540 260 540 280 560S320 580 340 560S380 540 400 560', 0, 2.2),
    P('M200 420c-12-18-40-6-30 16c6 12 30 26 30 26s24-14 30-26c10-22-18-34-30-16z', 2.2, 2.8, { c: PINK }) ].join('') },

  /* Kumara on the bank, watching their thoughts float by (runs over two lines; the music has stopped) */
  bank: { note: 'final art: Kumara on the bank, watching their thoughts float by', svg: [
    W('M0 560C120 540 250 470 400 430V540C260 590 140 670 0 700z', .5, { c: '#bfe6f3' }),
    P('M0 560C120 540 250 470 400 430 M0 700C140 670 260 590 400 540', 0, 1.0),
    P('M210 800C240 700 300 650 400 630', .2, .8),
    G([boat(330, 500, 1.0, 1.3), boat(250, 545, 1.4, 1.7), boat(160, 600, 1.8, 2.1)].join(''), 1.0, '-16,9'),
    P('M300 662a14 14 0 1 0 .1 0 M300 676Q298 702 305 716 M305 716l30-3l5 28 M300 690l24 10', 1.0, 2.0, { c: PINK }),
    P('M340 640q4-10 10-4q6-6 10 4q-10 10-10 10q0 0-10-10z', 5.0, 5.6, { c: PINK, w: 2.4 }) ].join('') },
};

/* the paper, the boil (a hand-drawn wobble, redrawn a few times a second like a pencil test) and the pencil note */
export function sketchLayer() {
  const el = document.createElement('div'); el.className = 'st-sketch'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<svg viewBox="0 290 400 500" preserveAspectRatio="xMidYMid meet"><defs><filter id="st-boil" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="1"/><feDisplacementMap in="SourceGraphic" scale="3.2"/></filter></defs>
    <g class="sk" filter="url(#st-boil)" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"></g></svg><p class="st-note"></p>`;
  const g = el.querySelector('.sk'), turb = el.querySelector('feTurbulence'), note = el.querySelector('.st-note');
  let key = '', parts = [];
  return {
    el,
    /* show sketch k at time s (seconds since it first appeared) */
    set(k, s) {
      if (k !== key) { key = k; const sk = SKETCHES[k]; g.innerHTML = sk ? sk.svg : ''; note.textContent = sk ? '✎ ' + sk.note : '';
        parts = [...g.querySelectorAll('[data-a]')].map(e => ({ e, a: +e.dataset.a, b: e.dataset.b ? +e.dataset.b : +e.dataset.a + .5, ink: e.classList.contains('ink'), mv: e.dataset.mv ? e.dataset.mv.split(',').map(Number) : null })); }
      for (const p of parts) {
        const k2 = Math.max(0, Math.min(1, (s - p.a) / Math.max(.05, p.b - p.a)));
        if (p.ink) p.e.style.strokeDashoffset = 1 - k2;
        else if (!p.e.classList.contains('mover')) p.e.style.opacity = k2;
        if (p.mv) { const d = Math.max(0, s - p.a); p.e.setAttribute('transform', `translate(${(p.mv[0] * d).toFixed(1)} ${(p.mv[1] * d).toFixed(1)})` + (p.e.getAttribute('transform')?.match(/rotate\([^)]*\)/)?.[0] || '')); }
      }
      note.style.opacity = Math.max(0, Math.min(1, (s - 1.2) / .6)) * .9;
      turb.setAttribute('seed', 1 + Math.floor(s * 7) % 4);
    } };
}
