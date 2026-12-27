/* Mystica’s welcome: the app’s onboarding, told by her, comic-book style (as on her page, /build/).
   MysticaIntro.open({ at, signed, onDone, onBack })  shows her panels over the welcome; the last one hands over to
   its first question. Back on every panel: on the first one it calls onBack (leave, or close the welcome if signed in).
   MysticaIntro.ICON is her icon (the same one on every button that opens her).
   It saves nothing: every question that saves stays in the welcome itself (v2.js).
   Every word here is a draft for Mystic to change. */
(function () {
  'use strict';
  const ICON = 'stage/app/img/mystica-icon-132.webp', ICON_BIG = 'stage/app/img/mystica-icon-288.webp';
  const PANELS = [
    { img: 'img/comic/hello.webp', say: 'Hi, I’m <b>Mystica.</b> Welcome to my&nbsp;app.', sub: 'I’m so glad you found your way&nbsp;here.', you: 'Hi, Mystica!' },
    { img: 'stage/app/img/kumara.webp', fade: 'stage/app/img/kumara-story.webp', cap: 'Far, far from here…', say: 'This is <b>Kumara,</b> my home&nbsp;planet.', sub: 'On Kumara, everyone remembers who they really are. Would you like to hear its&nbsp;story?', you: 'Maybe later', story: true },
    { img: 'img/comic/ordinary.webp', say: 'Down here on Earth, it’s easy to&nbsp;forget.', sub: 'Busy days, other people’s plans, your light turned down to fit&nbsp;in.', you: 'That sounds familiar.' },
    { img: 'img/comic/you.webp', say: 'So I made this app to be a little piece of&nbsp;home.', sub: 'A place to become who you really are, and get done what you came here to do in the earth&nbsp;realm.', you: 'The earth realm?' },
    { img: 'img/comic/secret.webp', say: 'Between us, I don’t think you’re from around here <b>either.</b>', you: 'How did you know?' },
    { img: 'img/comic/stars.webp', cap: 'One more thing', icon: true, say: 'Whenever you see this, I’m only a tap&nbsp;away.', sub: 'Tap it any time you’d like me to swoop in and&nbsp;help.', you: 'Got it' },
    { img: 'img/comic/hello.webp', say: 'Let’s start <b>with you.</b>', sub: 'A few easy questions. There are no wrong answers, and I’ll be right&nbsp;here.', you: 'Let’s go', last: true },
  ];
  const BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  const track = (e, p) => { try { window.mmTrack && window.mmTrack(e, p || {}); } catch (x) {} };
  let el = null, at = 0, opts = {};

  function panel(i, dir) {
    const p = PANELS[i];
    return `<div class="myi-art${dir < 0 ? ' back' : ''}${p.fade ? ' fades' : ''}"><img src="${p.img}" alt="" draggable="false">${p.fade ? `<img class="myi-fade" src="${p.fade}" alt="" draggable="false">` : ''}</div><i class="myi-dots" aria-hidden="true"></i>
      <div class="myi-top"><span class="myi-n" aria-label="${i + 1} of ${PANELS.length}">${PANELS.map((_, k) => `<i class="${k < i ? 'on' : k === i ? 'now' : ''}"></i>`).join('')}</span></div>
      ${p.icon ? `<button type="button" class="myi-icon" data-myi="icon" aria-label="Mystica’s icon"><img src="${ICON_BIG}" alt="" width="132" height="132"><span class="myi-pop" aria-hidden="true">That’s me!</span></button>` : ''}
      <div class="myi-say" aria-live="polite">
        <button type="button" class="myi-back" data-myi="back">${BACK}<span>Back</span></button>
        ${p.cap ? `<p class="myi-cap">${p.cap}</p>` : ''}
        <p class="myi-bub">${p.say}${p.sub ? `<small>${p.sub}</small>` : ''}</p>
        <div class="myi-you">${p.story ? `<button type="button" class="myi-rep soft" data-myi="next">${p.you}</button><button type="button" class="myi-rep" data-myi="story">Yes, tell me<small>4 min · sound on</small></button>` : `<button type="button" class="myi-rep" data-myi="next">${p.you}</button>`}</div>
      </div>`;
  }
  function paint(dir) {
    if (!el) return; el.innerHTML = panel(at, dir || 1); el.dataset.at = at;
    const nx = PANELS[at + 1]; if (nx) [nx.img, nx.fade].filter(Boolean).forEach(u => { const im = new Image(); im.src = u; });   // the next picture is ready before they tap
    track('intro_step', { at });
  }
  function open(o) {
    try { localStorage.setItem('mm-met-mystica', '1'); } catch (e) {}   // she’s introduced herself: she never says “Hi, I’m Mystica” again
    opts = o || {}; at = Math.max(0, Math.min(PANELS.length - 1, opts.at || 0));
    if (!el) { el = document.createElement('div'); el.className = 'myi'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Mystica’s welcome');
      document.body.appendChild(el); el.addEventListener('click', onClick); }
    el.classList.remove('leaving'); paint(1); requestAnimationFrame(() => el && el.classList.add('in'));
    PANELS.forEach(p => [p.img, p.fade].filter(Boolean).forEach(u => { const im = new Image(); im.src = u; }));
  }
  function close(after) {
    const e = el; el = null; if (!e) return after && after();
    e.classList.add('leaving'); setTimeout(() => { e.remove(); }, 520); if (after) after();
  }
  function onClick(e) {
    const b = e.target.closest('[data-myi]'); if (!b) return; const a = b.dataset.myi;
    /* the story of Kumara, full screen in the app’s own player (v2.js opens any .kcard[data-story]); when it ends or is
       closed, she carries on with the next panel */
    if (a === 'story') { track('intro_story');
      const k = document.createElement('button'); k.type = 'button'; k.className = 'kcard'; k.dataset.story = 'welcome'; k.hidden = true; document.body.appendChild(k); k.click(); k.remove();
      if (!document.getElementById('meadowFrame')) { at++; return paint(1); }
      const mo = new MutationObserver(() => { if (document.getElementById('meadowFrame')) return; mo.disconnect(); if (el && at < PANELS.length - 1) { at++; paint(1); } });
      mo.observe(document.body, { childList: true }); return; }
    if (a === 'icon') { b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle'); track('intro_icon_tap'); return; }
    if (a === 'back') { if (at > 0) { at--; return paint(-1); } track('intro_back_out'); return close(opts.onBack); }
    if (a === 'next') { if (at < PANELS.length - 1) { at++; return paint(1); } track('intro_done'); return close(opts.onDone); }
  }
  window.MysticaIntro = { open, close, ICON, last: PANELS.length - 1, isOpen: () => !!el };
})();
