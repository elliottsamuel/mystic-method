/* Find your Mystic Message: in Circle 3 (the impact you have beyond your own circle), a small tag opens a few comic
   panels where Mystica tells them about it, then points to Mystic’s group program (Market Like a Mystic).
   MysticaMessage.open()  opens it from anywhere; the tag places itself in Circle 3 on the lake.
   It saves nothing. Every word here is a draft for Mystic to change. */
(function () {
  'use strict';
  const URL = 'https://marketlikeamystic.com/?utm_source=app&utm_campaign=circle3';
  const ICON = 'stage/app/img/mystica-icon-132.webp';
  const VIEWS = [
    { img: 'img/comic/you.webp', cap: 'Circle 3 · Your impact', say: 'Can I tell you a secret about the people who move the&nbsp;world?', sub: 'It was never really about the thing they&nbsp;did.', you: 'Tell me' },
    { img: 'img/comic/squint.webp', say: 'Gandhi wasn’t about politics. Sinatra wasn’t about&nbsp;singing.', sub: 'They stood for something that mattered, and they had the gift to share it. That’s what people felt.', you: 'So what was it?' },
    { img: 'img/comic/dream.webp', cap: 'Your Mystic Message', say: 'Everyone who moves people has one. <b>Including&nbsp;you.</b>', sub: 'It isn’t something you invent. It’s who you already are, your lake, shining through your&nbsp;work.', you: 'How do I find mine?' },
    { img: 'img/comic/hello.webp', say: 'That’s the adventure. And you don’t have to go&nbsp;alone.', sub: 'Your skills aren’t what make you valuable. Who you are is. Mystic guides a small group to find their Mystic Message, so their gifts reach the people waiting for&nbsp;them.', last: true },
  ];
  const BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  const track = (e, p) => { try { window.mmTrack && window.mmTrack(e, p || {}); } catch (x) {} };
  let el = null, at = 0, from = '';

  function view(i, dir) {
    const v = VIEWS[i];
    return `<div class="myi-art${dir < 0 ? ' back' : ''}"><img src="${v.img}" alt="" draggable="false"></div><i class="myi-dots" aria-hidden="true"></i>
      <div class="myi-top"><span class="myi-n" aria-label="${i + 1} of ${VIEWS.length}">${VIEWS.map((_, k) => `<i class="${k < i ? 'on' : k === i ? 'now' : ''}"></i>`).join('')}</span>
        <button type="button" class="mym-x" data-mym="close" aria-label="Close">×</button></div>
      <div class="myi-say" aria-live="polite">
        <button type="button" class="myi-back" data-mym="back">${BACK}<span>Back</span></button>
        ${v.cap ? `<p class="myi-cap">${v.cap}</p>` : ''}
        <p class="myi-bub">${v.say}${v.sub ? `<small>${v.sub}</small>` : ''}</p>
        <div class="myi-you">${v.last
          ? `<button type="button" class="myi-rep soft" data-mym="close">Maybe later</button><a class="myi-rep" href="${URL}" target="_blank" rel="noopener" data-mym="go">Find your Mystic&nbsp;Message</a>`
          : `<button type="button" class="myi-rep" data-mym="next">${v.you}</button>`}</div>
      </div>`;
  }
  function paint(dir) { if (!el) return; el.innerHTML = view(at, dir || 1); el.dataset.at = at; const n = VIEWS[at + 1]; if (n) { const im = new Image(); im.src = n.img; } }
  function open(src) {
    if (el) return; at = 0; from = src || '';
    el = document.createElement('div'); el.className = 'myi mym'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Find your Mystic Message');
    document.body.appendChild(el); el.addEventListener('click', onClick); document.documentElement.classList.add('locked');
    paint(1); requestAnimationFrame(() => el && el.classList.add('in')); track('mm_message_open', { from });
  }
  function close() {
    const e = el; el = null; if (!e) return; document.documentElement.classList.remove('locked');
    e.classList.add('leaving'); setTimeout(() => e.remove(), 500);
  }
  function onClick(e) {
    const b = e.target.closest('[data-mym]'); if (!b) return; const a = b.dataset.mym;
    if (a === 'go') { track('mm_message_click', { from }); return; }   // the link opens the page in a new tab
    if (a === 'close') { track('mm_message_close', { at }); return close(); }
    if (a === 'back') { if (at > 0) { at--; return paint(-1); } return close(); }
    if (a === 'next') { at++; track('mm_message_next', { at }); return paint(1); }
  }

  /* the tag: in Circle 3 on the lake, beneath the #1 goals (never crowding the circle’s #1 goal on the water) */
  const TAG = `<button type="button" class="mym-tag" data-mym-tag><img src="${ICON}" alt="" width="36" height="36"><span><b>Find your Mystic Message</b><small>How your impact reaches beyond your circle</small></span><i aria-hidden="true">›</i></button>`;
  function place() {
    const A = window.MMApp; if (!A || !A.S) return;
    const app = document.getElementById('app'), on = A.S.tab === 'lake' && +A.S.circle === 3 && !A.S.detail;
    const old = app && app.querySelector('.mym-tag');
    if (!on) { if (old) old.remove(); return; }
    const g5 = app.querySelector('#below .g5'); if (!g5 || (old && old.previousElementSibling === g5)) return;
    if (old) old.remove(); g5.insertAdjacentHTML('afterend', TAG);
  }
  document.addEventListener('click', e => { if (e.target.closest('[data-mym-tag]')) { e.preventDefault(); open('circle3'); } });
  const start = () => { const app = document.getElementById('app'); if (!app) return;
    let t = 0; new MutationObserver(() => { clearTimeout(t); t = setTimeout(place, 60); }).observe(app, { childList: true, subtree: true }); setInterval(place, 1500); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.MysticaMessage = { open, close, isOpen: () => !!el };
})();
