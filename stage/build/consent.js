/* =====================================================================
   Mystic’s consent card: one small, shared piece for midlife-mystic.com,
   Mystica’s page (/build/) and the Mystic Method app. Same look, same words.

   Before anyone chooses (and after “No thanks”), PostHog runs cookieless:
   nothing is stored on their device and nothing is recorded. “Sounds good”
   turns on cookies and session recordings, with everything personal hidden
   before it leaves the device (each page passes its own masking).

   The choice is kept in localStorage “mm-consent” (yes / no), and is carried
   to the sister site on links (?mmc=1 / ?mmc=0), so people are asked once.

   Canonical copy: scale/midlife-mystic/consent/. The app and /build/ carry
   identical copies (mystic-method: consent.js, build/consent.js).
   Words are drafts for Mystic to change.

   Use:
     MMConsent.init({ pink, where, bottom: () => px, clear: () => bool })
     MMConsent.posthog({ maskTextSelector, blockSelector, maskAllText, props })   // pages without track.js
     MMConsent.ask()    // ask once, as soon as clear() allows (deferred while it doesn’t)
     MMConsent.open()   // the Privacy link: ask again
     any element with data-mm-privacy opens it too
   ===================================================================== */
(function () {
  if (window.MMConsent) return;
  var KEY = 'mm-consent';
  var PH_KEY = 'phc_mdjgWfGZWMyprfHCdDmA6xRMRrBnrfAeQSL5723iyooc', PH_HOST = 'https://us.i.posthog.com';
  var SISTERS = /(^|\.)(midlife-mystic\.com|mysticmethod\.com)$/;
  var opts = { pink: '', where: 'at the bottom of the page', bottom: function () { return 16; }, clear: function () { return true; } };
  var listeners = [], card = null, wanted = false, reopened = false, timer = 0, phWanted = null;

  /* ---------- the choice ---------- */
  function read() { try { var v = localStorage.getItem(KEY); return v === 'yes' || v === 'no' ? v : null; } catch (e) { return null; } }
  function write(v) { try { localStorage.setItem(KEY, v); localStorage.setItem(KEY + '-at', String(Date.now())); } catch (e) {} }
  /* carried from the sister site: ?mmc=1 or ?mmc=0 (only when nothing is chosen here yet), then taken off the address */
  try {
    var u = new URL(location.href), c = u.searchParams.get('mmc');
    if (c === '1' || c === '0') {
      if (!read()) write(c === '1' ? 'yes' : 'no');
      u.searchParams.delete('mmc'); history.replaceState(history.state, '', u.pathname + (u.search || '') + u.hash);
    }
  } catch (e) {}
  /* Mystic’s own phones carry mm-me=1 (?me sets it, ?me=0 clears it), so his visits can be filtered out */
  try { var m = new URLSearchParams(location.search).get('me'); if (m === '0') localStorage.removeItem('mm-me'); else if (m !== null) localStorage.setItem('mm-me', '1'); } catch (e) {}
  function isMe() { try { return localStorage.getItem('mm-me') === '1'; } catch (e) { return false; } }

  /* links to the sister site carry the choice, so it isn’t asked twice */
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]'), v = read(); if (!a || !v) return;
    try { var l = new URL(a.href, location.href); if (l.host === location.host || !SISTERS.test(l.hostname)) return;
      l.searchParams.set('mmc', v === 'yes' ? '1' : '0'); a.href = l.toString(); } catch (er) {}
  }, true);
  document.addEventListener('click', function (e) { var p = e.target && e.target.closest && e.target.closest('[data-mm-privacy]'); if (p) { e.preventDefault(); open(); } });

  /* ---------- PostHog: cookieless until “Sounds good” ---------- */
  function applyPH(inst) {
    var ph = inst && inst.__loaded ? inst : window.posthog; if (!ph || !ph.__loaded) return;
    var v = read();
    try {
      if (isMe()) ph.register({ is_mystic: true });
      if (v === 'yes') {
        if (!ph.has_opted_in_capturing()) ph.opt_in_capturing({ captureEventName: 'consent_given' });
        ph.startSessionRecording();
      } else if (v === 'no') {
        ph.stopSessionRecording();
        if (!ph.has_opted_out_capturing()) { ph.opt_out_capturing(); forget(); }
      }
    } catch (e) {}
  }
  /* after a “no”, nothing of PostHog’s stays on the device (its own yes/no note excepted) */
  function forget() {
    try { Object.keys(localStorage).forEach(function (k) { if (/^ph_/.test(k)) localStorage.removeItem(k); }); } catch (e) {}
    try { Object.keys(sessionStorage).forEach(function (k) { if (/^ph_/.test(k)) sessionStorage.removeItem(k); }); } catch (e) {}
    try { document.cookie.split(';').forEach(function (c) { var n = c.split('=')[0].trim(); if (/^ph_/.test(n)) { document.cookie = n + '=; Max-Age=0; path=/'; document.cookie = n + '=; Max-Age=0; path=/; domain=.' + location.hostname.split('.').slice(-2).join('.'); } }); } catch (e) {}
  }
  /* sign-in links carry tokens in the address (#access_token=…, ?code=…): they never leave the device */
  var SECRET_URL = /([#?&](access_token|refresh_token|provider_token|token|code|email|e)=)[^&#\s"]*/gi;
  function cleanUrl(v) { return typeof v === 'string' && /(access_token|refresh_token|provider_token|token|code|email|e)=/i.test(v) ? v.replace(SECRET_URL, '$1[hidden]') : v; }
  function scrub(ev) {
    if (!ev || !ev.properties) return ev;
    var p = ev.properties; for (var k in p) p[k] = cleanUrl(p[k]);
    if (ev.$set) for (var j in ev.$set) ev.$set[j] = cleanUrl(ev.$set[j]);
    if (ev.$set_once) for (var o in ev.$set_once) ev.$set_once[o] = cleanUrl(ev.$set_once[o]);
    var snap = p.$snapshot_data; if (Array.isArray(snap)) snap.forEach(function (x) { if (x && x.data && x.data.href) x.data.href = cleanUrl(x.data.href); });
    return ev;
  }
  /* attributes can carry words too (a chip’s data-pick echoes their answer, an aria-label can name them): in recordings, every
     data-* value is hidden except the few that only name an action, and so are labels, titles, alt text, placeholders, values,
     and any link or picture that points at their own uploads or carries a token */
  var SAFE_DATA = /^data-(a|act|tab|mmc|mm-privacy|ev)$/, WORDY = /^(aria-label|aria-valuetext|aria-description|title|alt|placeholder|value|label|content|srcdoc)$/;
  function maskAttr(name, value) {
    if (!value) return value;
    var stars = String(value).replace(/\S/g, '*');
    if (/^data-/.test(name) && !SAFE_DATA.test(name)) return stars;
    if (WORDY.test(name)) return stars;
    if (/^(src|srcset|href|style|poster)$/.test(name) && /(supabase\.co\/storage|blob:|access_token|refresh_token|[?&](code|token|email|e)=|mailto:|@)/i.test(value)) return name === 'style' ? '' : '#';
    return value;
  }
  /* the base settings every page shares; each page adds what to hide */
  function phConfig(o) {
    o = o || {};
    return {
      api_host: PH_HOST,
      cookieless_mode: 'on_reject',            // cookieless (server hash, nothing stored) until they say yes
      opt_out_capturing_by_default: true,      // no choice yet counts as “no” until they choose
      opt_out_capturing_persistence_type: 'localStorage',
      persistence: 'localStorage+cookie',      // only used once they’ve said yes
      person_profiles: 'identified_only',
      capture_pageview: true, capture_pageleave: true, autocapture: true,
      mask_all_text: !!o.maskAllText,          // autocapture never sends the words on what they tap
      mask_all_element_attributes: o.maskAllAttributes !== false,
      disable_session_recording: read() !== 'yes',
      enable_recording_console_log: false,
      before_send: scrub,
      session_recording: {
        maskAllInputs: true,
        maskTextSelector: o.maskTextSelector || undefined,
        blockSelector: o.blockSelector || undefined,
        blockClass: 'ph-no-capture',
        maskAttributeFn: o.maskAttributes === false ? undefined : maskAttr,
        recordHeaders: false, recordBody: false, captureCanvas: false,
      },
      loaded: function (ph) { applyPH(ph); },
    };
  }
  function loadPH(o) {
    if (window.posthog && window.posthog.__loaded) return applyPH();
    if (/^(localhost|127\.|0\.0\.0\.0)/.test(location.hostname) && !/[?&]ph_local\b/.test(location.search)) return;
    !function (t, e) { var o, n, p, r; e.__SV || (window.posthog && window.posthog.__loaded) || (window.posthog = e, e._i = [], e.init = function (i, s, a) { function g(t, e) { var o = e.split("."); 2 == o.length && (t = t[o[0]], e = o[1]), t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))) } } (p = t.createElement("script")).type = "text/javascript", p.crossOrigin = "anonymous", p.async = !0, p.src = s.api_host.replace(".i.posthog.com", "-assets.i.posthog.com") + "/static/array.js", (r = t.getElementsByTagName("script")[0]).parentNode.insertBefore(p, r); var u = e; for (void 0 !== a ? u = e[a] = [] : a = "posthog", u.people = u.people || [], u.toString = function (t) { var e = "posthog"; return "posthog" !== a && (e += "." + a), t || (e += " (stub)"), e }, u.people.toString = function () { return u.toString(1) + ".people (stub)" }, o = "init capture register register_once unregister opt_out_capturing has_opted_out_capturing opt_in_capturing reset set_config".split(" "), n = 0; n < o.length; n++)g(u, o[n]); e._i.push([i, s, a]) }, e.__SV = 1) }(document, window.posthog || []);
    window.posthog.init(PH_KEY, phConfig(o));
    var props = Object.assign({ site_env: /^\/stage\//.test(location.pathname) ? 'staging' : 'live' }, o.props || {});
    if (isMe()) props.is_mystic = true;
    window.posthog.register(props);
  }

  /* ---------- the card ---------- */
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function build() {
    var d = document.createElement('div');
    d.className = 'mmc'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-labelledby', 'mmc-t'); d.setAttribute('aria-describedby', 'mmc-b');
    if (opts.pink) d.style.setProperty('--mmc-pink', opts.pink);
    d.innerHTML =
      '<div class="mmc-in">' +
        '<button class="mmc-x" type="button" data-mmc="close" aria-label="Close" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        '<div class="mmc-main">' +
          '<h2 class="mmc-t" id="mmc-t">A little light, if you’ll allow&nbsp;it&nbsp;✨</h2>' +
          '<p class="mmc-b" id="mmc-b">With your okay, we use cookies to see how people move through these pages, so we can make them kinder and clearer. We never see what you type or what you share with&nbsp;Mystica.</p>' +
          '<button class="mmc-more" type="button" data-mmc="more">What this means</button>' +
        '</div>' +
        '<div class="mmc-note" hidden>' +
          '<h2 class="mmc-t">What this&nbsp;means</h2>' +
          '<p>If you say yes, we see a quiet replay of how people move through these pages: taps, scrolling, and which pages they visit. It shows us where things feel confusing, so we can make them&nbsp;gentler.</p>' +
          '<p>What we never see: anything you type, your conversations with Mystica, or payment details. Those are hidden on your device before anything is&nbsp;sent.</p>' +
          '<p>You can change your mind anytime with the Privacy link ' + esc(opts.where) + '.</p>' +
          '<p class="mmc-sig">~ Mystic</p>' +
          '<button class="mmc-more mmc-back" type="button" data-mmc="less"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Back</button>' +
        '</div>' +
        '<div class="mmc-btns"><button class="mmc-no" type="button" data-mmc="no">No thanks</button><button class="mmc-yes" type="button" data-mmc="yes">Sounds good</button></div>' +
      '</div>';
    d.addEventListener('click', function (e) {
      var b = e.target.closest('[data-mmc]'); if (!b) return;
      var a = b.getAttribute('data-mmc');
      if (a === 'more' || a === 'less') return note(a === 'more');
      if (a === 'close') return hide(true);
      choose(a);
    });
    /* buttons never take focus away from anything (forms on phones, rule 2) */
    d.addEventListener('mousedown', function (e) { if (e.target.closest('button')) e.preventDefault(); });
    return d;
  }
  /* the note grows in place, easing from one height to the other */
  function note(on) {
    var inr = card.querySelector('.mmc-in'), h0 = inr.offsetHeight;
    card.querySelector('.mmc-main').hidden = on; card.querySelector('.mmc-note').hidden = !on; card.classList.toggle('noted', on);
    var h1 = inr.offsetHeight;
    if (inr.animate && h0 !== h1) inr.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 320, easing: 'cubic-bezier(.3,.8,.3,1)' });
    track('consent_note_' + (on ? 'opened' : 'closed'));
  }
  /* while it shows, <html> carries .mmc-on and --mmc-h (the room it takes), so a page can make space for it */
  function place() { if (!card) return; var b = Math.max(8, +opts.bottom() || 0); card.style.setProperty('--mmc-bottom', b + 'px');
    document.documentElement.style.setProperty('--mmc-h', (card.querySelector('.mmc-in').offsetHeight + b + 12) + 'px'); }
  function show() {
    if (!card) { card = build(); document.body.appendChild(card); }
    card.querySelector('.mmc-x').hidden = !reopened;
    card.hidden = false; place(); document.documentElement.classList.add('mmc-on');
    requestAnimationFrame(function () { requestAnimationFrame(function () { card.classList.add('in'); }); });
    track(reopened ? 'consent_reopened' : 'consent_shown');
  }
  function hide(dismissed) {
    if (!card) return; var c = card; c.classList.remove('in'); c.classList.add('out'); document.documentElement.classList.remove('mmc-on');
    setTimeout(function () { c.classList.remove('out'); if (!c.classList.contains('in')) c.hidden = true; if (c.classList.contains('noted')) { c.querySelector('.mmc-main').hidden = false; c.querySelector('.mmc-note').hidden = true; c.classList.remove('noted'); } }, 420);
    if (dismissed) { wanted = false; reopened = false; }
  }
  function choose(v) {
    write(v); wanted = false; reopened = false; hide();
    track('consent_' + v);
    applyPH();
    listeners.forEach(function (fn) { try { fn(v); } catch (e) {} });
  }
  /* shown only while the page says it’s clear; tucked away if something needs the space, and back when it’s free */
  function tick() {
    clearTimeout(timer); if (!wanted) return;
    var ok = reopened; try { ok = ok || !!opts.clear(); } catch (e) {}   // asked for (the Privacy link): it shows wherever they are
    var showing = card && card.classList.contains('in');
    if (ok && !showing) show(); else if (!ok && showing) hide(); else if (showing) place();
    timer = setTimeout(tick, 700);
  }
  function ask() { if (read() || wanted) return; wanted = true; tick(); }
  function open() { reopened = true; wanted = true; track('consent_privacy_link'); show(); tick(); }
  function track(e) { try { if (window.posthog && window.posthog.capture) window.posthog.capture(e); } catch (er) {} }

  window.MMConsent = {
    init: function (o) { for (var k in o) opts[k] = o[k]; return this; },
    posthog: loadPH, applyPostHog: applyPH, config: phConfig,
    ask: ask, open: open, choice: read, isMe: isMe,
    on: function (fn) { listeners.push(fn); },
    /* is something the card would cover? true if any of these elements reaches into the bottom band it uses */
    covers: function (els, band) {
      band = band || (card && card.offsetHeight) || 230; var top = innerHeight - (+opts.bottom() || 0) - band;
      return [].some.call(els || [], function (el) { if (!el || !el.getClientRects().length) return false; var r = el.getBoundingClientRect(); return r.bottom > top && r.top < innerHeight && r.width > 0; });
    },
  };
  applyPH();   // loaded after PostHog (track.js pages): bring it in line with the choice now
})();
