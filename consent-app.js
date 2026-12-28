/* The consent card and PostHog in the Mystic Method app (consent.js is the shared card, the same on the homepage and Mystica’s page).
   Cookieless until they say yes. With a yes, recordings show only the layout and their taps: every word on every screen is hidden
   (their goals, currents, who they were and who they’re becoming, names, emails, everything Mystica says), every field is masked,
   and her conversations, the voice capture and the Meadow aren’t recorded at all.
   The card waits until they’re on the Lake after the welcome, with nothing open, and rises just above the bottom bar.
   A Privacy line in the menu (under their picture) asks again. This file touches nothing in v2.js: it watches the page. */
(function () {
  if (!window.MMConsent) return;
  var me = document.currentScript && document.currentScript.src, dir = me ? me.replace(/consent-app\.js(\?.*)?$/, '') : '';
  var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = dir + 'consent.css' + (me && me.indexOf('?') > 0 ? me.slice(me.indexOf('?')) : ''); document.head.appendChild(l);

  MMConsent.posthog({ maskAllText: true, maskTextSelector: '*', props: { page: 'app' },
    blockSelector: 'iframe, #meadowFrame, .mys-call, .mm-moment, .mm-mo, .mm-card, .mm-save, .tk-gate, .tk-clock, .vc, .ph-no-capture' });

  var $ = function (s) { return document.querySelector(s); };
  var nav = $('#nav');
  var onLake = function () { var b = nav && nav.querySelector('button.on'); return !!(nav && !nav.hidden && b && b.getAttribute('data-tab') === 'lake'); };
  var busy = function () {
    var h = document.documentElement.classList;
    return h.contains('locked') || h.contains('mys-open') || h.contains('mv-open') || h.contains('kb') ||
      !$('#tour').hidden || !$('#ov').hidden || !!$('#menu') || !!$('#meadowFrame') ||
      !!document.querySelector('.mys-call, .mm-moment, .vc, .tk-gate, .myi, .myr, .page-old, dialog[open]');
  };
  MMConsent.init({ pink: '#ed248e', where: 'in the menu behind your picture at the top',
    /* v1.94.4: Mystic’s approved words for the app */
    note: ['If you say yes, we can see how people move through the app, so we can find what’s confusing and make it&nbsp;better.',
      'We never see what you type, your conversations with Mystica, or payment&nbsp;details.',
      'You can change your mind anytime under Privacy, behind your picture at the&nbsp;top.'],
    bottom: function () { return nav && !nav.hidden ? Math.round(innerHeight - nav.getBoundingClientRect().top) + 10 : 16; },
    clear: function () { return onLake() && !busy() && !MMConsent.covers(document.querySelectorAll('#fab:not([hidden])')); } });

  /* a natural pause: the Lake has been quietly on screen for a few seconds */
  var still = 0, t = setInterval(function () {
    if (MMConsent.choice()) return clearInterval(t);
    still = onLake() && !busy() ? still + 1 : 0;
    if (still >= 4) { clearInterval(t); MMConsent.ask(); }
  }, 1000);

  /* Privacy, in the menu that drops from their picture */
  new MutationObserver(function () {
    var card = $('#menu .menu-card'); if (!card || card.querySelector('.mi-priv')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'mi-priv mm-privacy'; b.setAttribute('data-mm-privacy', ''); b.textContent = 'Privacy';
    b.addEventListener('click', function () { var x = $('#menu .menu-x'); if (x) x.click(); });
    var ver = card.querySelector('.menu-ver'); card.insertBefore(b, ver || null);
  }).observe(document.body, { childList: true });
})();
