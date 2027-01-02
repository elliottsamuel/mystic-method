/* The stage gate (v0.1): one script tag, early in the <head> of a stage page.
   <script src="/stage/gate/gate.js" data-share="studio"></script>   (data-share: the project’s key in shares.json)
   - Access is per project (shares.json “for”): climbers (any stage climber), invited (climbers this project is shared with)
     or mystic (Mystic only). Mystic sees everything.
   - Everyone else sees an invitation over the aurora lake: what stage climbing is, what Mystic is sharing with them, and one
     pink “Join the stage climbers” (sign in with the app’s own account, then ask to join). A climber without this project
     sees “Ask Mystic for access”; a Mystic-only page shows what they can open instead.
   - Who is who: the app’s Supabase session on this origin (localStorage), profiles.role = 'admin' for Mystic, and the
     tables in supabase/044 (not applied yet: until then they’re missing, so only admin counts as a climber).
   - View as (Mystic only): Friend first time (the friend link’s welcome), Friend coming back, Stage climber, Someone new, Signed in
     not let in yet, and You. Nothing is sent in a preview (html[data-mfb-preview] tells the feedback sheet), but nothing is lost
     either: a note left in a preview waits, with “Send as me” and “Back to me” (StageGate.hold). Kept in sessionStorage
     'mm-view-as' until he switches back or the session ends; a slim pill says so. The switch is “View as” in the stage drawer (or a small pill).
   - Not security: these are public static files. See README.md. */
(function () {
  'use strict';
  if (window.__stageGate) return; window.__stageGate = true;
  try { if (window.name === 'mm-nux' || window.parent !== window) return; } catch (e) { return; }
  const me = document.currentScript; if (!me) return;
  const BASE = me.src.replace(/[^/]*(\?.*)?$/, ''), KEY = me.dataset.share || '';
  const SB_URL = 'https://gnxytgyakfpplgbwnbij.supabase.co', SB_KEY = 'sb_publishable_ZCNNbOQYQL9xx_wuzZUciA_BW7q6IH3';
  const TOKEN = 'sb-gnxytgyakfpplgbwnbij-auth-token', FORM = 'https://formspree.io/f/xzegdrar';
  /* View as, in the order he’ll reach for them, each saying what that person sees */
  const LEVELS = [['friend-new', 'Friend, first time', 'Opens your friend link for the first time: a warm welcome, then the page'],
    ['friend', 'Friend, coming back', 'Came in through your link before: straight to the page'],
    ['welcome', 'Let in, first visit', 'Just let in by you: a warm welcome first, then the page'],
    ['climber', 'Stage climber', 'Signed in, and let in by you'],
    ...(KEY === 'studio' ? [['collab', 'Tagged on a project', 'Let in, and tagged on a project with you: sees the notes you share there']] : []),
    ['visitor', 'Someone new', 'Not invited yet: sees the invitation'],
    ['signed', 'Signed in, not let in yet', 'Has an account: tells Mystic their name, to ask to join'],
    ['mystic', 'You', 'Everything, as you see it']];
  const NAME = Object.fromEntries(LEVELS.map(l => [l[0], l[1]]));
  const LS = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} },
    json(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  };
  /* View as lasts for this session only (this tab, until it’s closed), so a preview never carries over to the next visit */
  const VIEW = {
    get() { try { return sessionStorage.getItem('mm-view-as'); } catch (e) { return null; } },
    set(v) { try { v == null ? sessionStorage.removeItem('mm-view-as') : sessionStorage.setItem('mm-view-as', v); } catch (e) {} }
  };
  LS.set('mm-view-as', null);   // where it was kept before v0.31: an old preview ends here
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const H = document.documentElement, qs = new URLSearchParams(location.search);
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const here = () => (window.__stageAlias && window.__stageAlias.alias) || location.pathname;

  /* ---------- the loader: one for every stage page (v0.14) ----------
     From first paint, a calm loader covers the page: the place’s name on its own picture (the cached share image, or the script
     tag’s data-loader-image, else plain night), with one soft pulse. Behind it everything gets decided: who’s looking (this gate),
     the page’s own data and first pictures (pages add promises with StageLoader.wait(p)), and anything that must already be in
     place when it lifts (StageLoader.before(fn): the stage drawer opening on a first visit). Then one crossfade (~.4 s) to the
     finished page. At least 600 ms, so it never flashes; the page’s own waits get at most 4 s. Reduced motion: no pulse, one swap.
     patterns/arrival.md: a loader until the page is fully decided, then one reveal. */
  H.classList.add('mmg-wait', 'stg-loading');
  const hold = document.createElement('style');
  hold.textContent = 'html.mmg-wait body>*:not(.mmg):not(.mmg-as):not(.mmg-pick),html.stg-loading body>*{visibility:hidden!important}' +
    'html.stg-loading,html.stg-loading body{overflow:hidden}' +
    '.stg-loader{position:fixed;inset:0;z-index:2147483646;display:grid;place-items:center;padding:24px;background:#16111B center 60%/cover no-repeat;pointer-events:auto;' +
    'transition:opacity .4s ease}.stg-loader::before{content:"";position:absolute;inset:0;background:rgba(22,17,27,.45)}' +
    '.stg-loader b{position:relative;font:600 30px/1.2 Fraunces,Georgia,serif;letter-spacing:-.01em;text-align:center;white-space:nowrap;' +
    'opacity:.9;animation:stg-pulse 2.4s ease-in-out infinite}.stg-loader i{font-style:normal;color:#ED248E}.stg-loader em{font-weight:500;color:#F4EC4B}' +
    '@keyframes stg-pulse{50%{opacity:.55}}' +
    '.stg-loader.out{opacity:0;pointer-events:none}' +
    '@media (prefers-reduced-motion:reduce){.stg-loader b{animation:none}.stg-loader{transition:none}}';
  document.head.appendChild(hold);
  H.classList.remove('alias-wait');   // 404.html’s alias loader hands straight over to this one (same name, same picture)
  function makeLoader() {   // also put back up while a View as choice is re-decided (replay)
    const loaderEl = document.createElement('div'), cached = (LS.json('mm-stage-shares') || {}).pages || {}, c = cached[KEY] || {}, t = document.title.replace(/^\[STAGING\]\s*/, '');
    loaderEl.className = 'stg-loader'; loaderEl.setAttribute('aria-hidden', 'true');
    /* the name as the wordmark: the first word upright in pink, the rest in yellow italic (“mystic studios”) */
    const name = (me.dataset.loaderName || c.title || t || 'Mystic').trim().toLowerCase(), sp = name.indexOf(' ');
    loaderEl.innerHTML = '<b><i></i><em></em></b>';
    loaderEl.querySelector('i').textContent = sp > 0 ? name.slice(0, sp) : name;
    loaderEl.querySelector('em').textContent = sp > 0 ? name.slice(sp) : '';
    const img = c.image ? c[innerWidth > innerHeight && c.imageWide ? 'imageWide' : 'image'] : me.dataset.loaderImage;
    if (img) loaderEl.style.backgroundImage = `url("${img}")`;
    return loaderEl;
  }
  const loaderEl = makeLoader(); H.appendChild(loaderEl);
  const waits = [], befores = [], T0 = Date.now();
  let gateDone = false, revealed = false, domDone = document.readyState !== 'loading';
  document.addEventListener('DOMContentLoaded', () => { domDone = true; settle(); }, { once: true });
  let pageDone = false, pageT = null;
  function settle() {
    if (revealed || !gateDone || !domDone) return;
    if (!pageT) {   // the page’s own waits, from the moment the page and the gate are both there
      const all = () => Promise.all(waits.map(p => Promise.resolve(p).catch(() => {})));
      let n = -1; const loop = () => { if (n === waits.length) { pageDone = true; return settle(); } n = waits.length; all().then(loop); };
      pageT = setTimeout(() => { pageDone = true; settle(); }, Math.max(0, 4000 - (Date.now() - T0)));
      loop(); return;
    }
    if (!pageDone) return;
    const wait = 600 - (Date.now() - T0); if (wait > 0) return setTimeout(settle, wait);
    reveal();
  }
  function reveal() {
    if (revealed) return; revealed = true; clearTimeout(pageT);
    befores.splice(0).forEach(f => { try { f(); } catch (e) { console.error(e); } });
    H.classList.remove('stg-loading');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    requestAnimationFrame(() => { loaderEl.classList.add('out'); setTimeout(() => loaderEl.remove(), still ? 0 : 450); });
    try { document.dispatchEvent(new Event('stage:revealed')); } catch (e) {}
  }
  window.StageLoader = { wait: p => { if (!revealed) waits.push(p); return p; }, before: f => { if (revealed) f(); else befores.push(f); },
    get revealed() { return revealed; } };
  function unhold() {
    H.classList.remove('mmg-wait', 'alias-wait');
    gateDone = true; settle();
  }
  let sheet = null;
  const css = new Promise(ok => {
    const l = sheet = document.createElement('link'); l.rel = 'stylesheet'; l.href = BASE + 'gate.css?v=13';
    l.onload = l.onerror = ok; document.head.appendChild(l);
    if (!document.querySelector('link[href*="family=Fraunces"]')) {
      const f = document.createElement('link'); f.rel = 'stylesheet';
      f.href = 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;1,9..144,400&family=Jost:wght@400;500;600&display=swap';
      document.head.appendChild(f);
    }
  });
  const body = new Promise(ok => {   // as soon as <body> exists (not the whole page), so the gate needn’t wait for every script
    if (document.body) return ok();
    const mo = new MutationObserver(() => { if (document.body) { mo.disconnect(); ok(); } }); mo.observe(H, { childList: true });
    document.addEventListener('DOMContentLoaded', ok, { once: true });
  });
  /* who can see what: kept from the last visit, so the decision needn’t wait on the network; refreshed quietly */
  const sharesKept = LS.json('mm-stage-shares');
  const sharesNet = fetch(BASE + 'shares.json?v=' + Math.floor(Date.now() / 6e5)).then(r => r.json())
    .then(j => { LS.set('mm-stage-shares', JSON.stringify(j)); return j; }).catch(() => sharesKept || { pages: {} });
  const shares = sharesKept && sharesKept.pages ? Promise.resolve(sharesKept) : sharesNet;

  /* ---------- who is this ---------- */
  function fromHash() {   // just back from a sign-in link: the session is in the address until a client stores it
    const h = new URLSearchParams(location.hash.slice(1)), at = h.get('access_token'); if (!at) return null;
    try { const p = JSON.parse(atob(at.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return { access_token: at, expires_at: +h.get('expires_at') || p.exp, user: { id: p.sub, user_metadata: p.user_metadata || {} } }; } catch (e) { return null; }
  }
  function stored() { const s = LS.json(TOKEN), x = s && (s.currentSession || s); return x && x.access_token && x.user ? x : null; }
  const fresh = s => s && (s.expires_at || 0) * 1000 > Date.now() + 60000;
  let clientP = null;
  function client() {   // only when needed: to keep a session from a sign-in link, refresh an old one, or send a sign-in email.
    // In the app, the app’s own client reads sign-in links, so this one never does.
    return clientP || (clientP = new Promise((ok, no) => {
      const make = () => ok(window.supabase.createClient(SB_URL, SB_KEY, { auth: { flowType: 'implicit', persistSession: true, detectSessionInUrl: KEY !== 'app' } }));
      if (window.supabase && window.supabase.createClient) return make();
      const sc = document.createElement('script'); sc.src = '/vendor/supabase.js'; sc.onload = make; sc.onerror = no; document.head.appendChild(sc);
    }));
  }
  async function session() {
    let s = fromHash();
    if (s && KEY !== 'app') { try { const c = await client(); const { data } = await c.auth.getSession(); s = (data && data.session) || s; } catch (e) {} }
    return s || stored();
  }
  async function rest(path, tok, opt = {}) {
    const r = await fetch(SB_URL + '/rest/v1/' + path, { method: opt.method || 'GET', body: opt.body,
      headers: { apikey: SB_KEY, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json', Prefer: 'return=minimal' + (opt.prefer ? ',' + opt.prefer : '') } });
    if (!r.ok) throw new Error(String(r.status));
    return opt.method === 'POST' ? null : r.json();
  }
  const askedHere = uid => { const a = LS.json('mm-stage-asked'); return a && a.uid === uid ? a.projects || [] : []; };
  /* the first-visit welcome (supabase/050): kept here too, so a welcome never waits on the network; the server wins after a reset */
  const welcomedHere = uid => { const w = LS.json('mm-gate-welcomed'); return w && w.uid === uid ? +((w.projects || {})[KEY]) || 0 : 0; };
  function forget(uid, key) {   // Mystic reset this person’s first visit: what this device remembers about it yields
    const drop = (k, list) => { const v = LS.json(k); if (v && v.uid === uid && v[list]) { if (Array.isArray(v[list])) v[list] = v[list].filter(x => x !== key); else delete v[list][key]; LS.set(k, JSON.stringify(v)); } };
    drop('mm-gate-welcomed', 'projects'); drop('mm-stage-asked', 'projects'); drop('mm-gate-told', 'projects');
  }
  async function check(s) {
    const uid = s.user.id, tok = s.access_token, out = { uid, admin: false, climber: false, projects: [], asked: [], name: '', welcomes: null, t: Date.now() };
    const q = path => rest(path + '&user_id=eq.' + uid, tok);
    // the 044/050 tables; if one is missing it simply counts as nothing yet
    const [pr, cl, ac, rq, wl] = await Promise.allSettled([q('profiles?select=role'), q('stage_climbers?select=user_id'), q('stage_access?select=project'),
      q('stage_climber_requests?select=project,name'), q('stage_welcomes?select=project,welcomed_at,reset_at')]);
    if (pr.status === 'rejected' && pr.reason && pr.reason.message === '401') throw pr.reason;
    const ok = r => r.status === 'fulfilled' ? r.value : null;
    out.admin = !!(ok(pr) && ok(pr)[0] && ok(pr)[0].role === 'admin');
    out.climber = !!(ok(cl) && ok(cl).length) || out.admin;
    out.projects = (ok(ac) || []).map(r => r.project);
    out.asked = (ok(rq) || []).map(r => r.project || '');
    out.name = ((ok(rq) || []).map(r => r.name).filter(Boolean)[0] || '').slice(0, 80);
    if (ok(wl)) {
      out.welcomes = {};
      const seen = LS.json('mm-gate-reset') || {}, mine = seen.uid === uid ? seen.at || {} : {};
      ok(wl).forEach(r => {
        out.welcomes[r.project] = { w: r.welcomed_at ? Date.parse(r.welcomed_at) : 0, r: r.reset_at ? Date.parse(r.reset_at) : 0 };
        const at = out.welcomes[r.project].r; if (at && at > (mine[r.project] || 0)) { forget(uid, r.project); mine[r.project] = at; }
      });
      LS.set('mm-gate-reset', JSON.stringify({ uid, at: mine }));
    }
    out.asked = [...new Set(out.asked.concat(askedHere(uid)))];
    LS.set('mm-stage-pass', JSON.stringify(out));
    return out;
  }
  async function refreshed() { try { const c = await client(); const { data } = await c.auth.getSession(); return data && data.session; } catch (e) { return null; } }

  /* ---------- deciding ---------- */
  let real = null, S = null, page = null, P = {}, root = null, view = 'mystic';
  const preview = { asked: false };
  function level() {
    view = real && real.admin ? (VIEW.get() || 'mystic') : 'mystic';
    if (!NAME[view]) view = 'mystic';
    if (real && real.admin) return view;
    return !real ? 'visitor' : real.climber ? 'climber' : 'signed';
  }
  const projects = () => view === 'climber' || view === 'welcome' || view === 'collab' ? [KEY] : (real && real.projects) || [];   // “view as a climber” = someone this page is shared with
  function can(lv, p, key) {
    if (lv === 'mystic') return true;
    if (!p || p.for === 'mystic') return false;
    if (p.for === 'invited' && (lv === 'climber' || lv === 'signed') && projects().indexOf(key) >= 0) return true;   // let in through People (stage_access)
    return lv === 'climber' && p.for === 'climbers';
  }
  /* the first time someone who’s been let in opens a page that has a welcome (shares.json “welcome”), once per person (050) */
  function needsWelcome(lv) {
    if (!page || !page.welcome) return false;
    if (lv === 'welcome') return true;   // Mystic previewing it: every time, nothing kept
    if (!real || real.admin || view !== 'mystic' || (lv !== 'climber' && lv !== 'signed')) return false;
    const row = real.welcomes && real.welcomes[KEY], here = welcomedHere(real.uid);
    if (row && row.w) return false;
    return !(here && here > ((row && row.r) || 0));
  }
  const asked = () => view !== 'mystic' ? preview.asked : !!(real && real.asked && real.asked.indexOf(KEY) >= 0);
  /* friend links (shares.json “links”): ?with=friends lets this browser into those projects, no account, for 60 days */
  const FRIEND = 'mm-stage-friend', DAYS60 = 60 * 864e5;
  const friendOk = () => { const f = LS.json(FRIEND); return !!(f && f.until > Date.now() && (f.projects || []).indexOf(KEY) >= 0); };
  async function takeLink() {
    const w = qs.get('with'); if (!w) return;
    const u = new URL(location.href); u.searchParams.delete('with');
    try { history.replaceState(history.state, '', u.pathname + u.search + u.hash); } catch (e) {}   // the key doesn’t linger in the address
    let sh = await shares; if (!((sh.links || {})[w])) sh = await sharesNet;
    const list = (sh.links || {})[w]; if (!list) return;
    LS.set(FRIEND, JSON.stringify({ link: w, projects: list, until: Date.now() + DAYS60 }));
    try { sessionStorage.setItem('mm-stage-welcome', '1'); } catch (e) {}
  }
  const WELCOME = 'Welcome in. I’m sharing what I’m making. Tap any video and leave a note as you&nbsp;watch.';
  /* the friend link’s first visit: a preview always shows it on a first time, never on a coming back; for real, once (the visit
     the link was opened: a reload lands straight on the page) */
  function friendFirst() {
    let say = view === 'friend-new'; if (view === 'mystic') try { say = sessionStorage.getItem('mm-stage-welcome') === '1'; } catch (e) {}
    if (say) try { sessionStorage.removeItem('mm-stage-welcome'); } catch (e) {}
    return say;
  }
  function friendIn(say) {   // a page without a welcome screen: a quiet line on the page itself (a [data-stage-welcome] slot)
    H.classList.add('mmg-friend'); H.dataset.mfbFrom = 'friend-link';
    const slot = document.querySelector('[data-stage-welcome]');
    if (say && slot) { slot.innerHTML = WELCOME; slot.hidden = false; try { sessionStorage.removeItem('mm-stage-welcome'); } catch (e) {} }   // said once: a reload lands straight on the page
  }
  async function decide() {
    const lv = level();
    if (lv === 'mystic') {   // Mystic, as himself: the page at once, nothing in front of it
      close(); unhold(); await body; document.head.appendChild(sheet); mystic(lv); return;
    }
    const sh = await shares; P = sh.pages || {};
    page = P[KEY] || { title: document.title.replace(/^\[STAGING\]\s*/, ''), live: '/', for: 'invited' };
    await body;
    if (real && real.admin) { document.head.appendChild(sheet); mystic(lv); }
    const eff = lv === 'welcome' || lv === 'collab' ? 'climber' : lv;
    if (can(eff, page, KEY)) {
      if (needsWelcome(lv)) {   // loader, then the welcome, with the page already finished underneath it
        await css; document.head.appendChild(sheet); H.classList.add('mmg-on'); show('welcome', eff); unhold(); return;
      }
      close(); unhold(); return;
    }
    const linked = /^friend/.test(lv) ? Object.values(sh.links || {}).some(l => l.indexOf(KEY) >= 0) : friendOk();
    if (linked) {   // in through Mystic’s friend link: the first time, the page’s warm welcome (else one warm line); then the page
      const say = friendFirst();
      if (say && page.welcome) {
        H.classList.add('mmg-friend'); H.dataset.mfbFrom = 'friend-link';
        await css; document.head.appendChild(sheet); H.classList.add('mmg-on'); show('welcome', 'friend'); unhold(); return;
      }
      close(); unhold();
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => friendIn(say), { once: true }); else friendIn(say);
      return;
    }
    await css; document.head.appendChild(sheet);   // last in the head, so the page’s own styles can’t reach in
    H.classList.add('mmg-on');
    show(lv === 'climber' ? (page.for === 'mystic' ? 'mine' : 'ask') : 'invite', lv);
    unhold();
    const hush = () => { if (root) document.querySelectorAll('video,audio').forEach(m => { try { m.pause(); m.autoplay = false; } catch (e) {} }); };
    hush(); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { hush(); setTimeout(hush, 400); }, { once: true });
  }
  let usedLink = false, usedShown = false;
  (async function start() {
    if (local && qs.has('demo')) { real = { uid: 'demo', admin: qs.has('admin'), climber: true, projects: [KEY], asked: [] }; return decide(); }   // the app’s demo mode, on this computer only
    usedLink = /(^|&)error_code=/.test(location.hash.slice(1));   // a sign-in link that was already used, or ran out
    if (usedLink) try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) {}
    await takeLink();
    S = await session();
    if (!S) { real = null; return decide(); }
    const cached = LS.json('mm-stage-pass');
    let went = false; const go = () => { if (!went) { went = true; decide(); } };
    const sig = r => JSON.stringify(r && [r.admin, r.climber, r.projects, r.asked]);
    /* known: Mystic goes at once; anyone else waits up to 2.5 s behind the loader for the fresh check (their access, a reset) */
    if (cached && cached.uid === S.user.id) { real = cached; if (cached.admin) go(); else setTimeout(go, 2500); }
    const fallback = () => { if (!real) real = { uid: S.user.id, admin: false, climber: false, projects: [], asked: askedHere(S.user.id) }; go(); };
    const stop = setTimeout(fallback, 7000);
    try {
      if (!fresh(S)) S = (await refreshed()) || S;
      const now = await check(S); clearTimeout(stop);
      const was = sig(real); real = now;
      if (!went) go(); else if (was !== sig(now)) decide();
    } catch (e) { clearTimeout(stop); fallback(); }
  })();

  /* ---------- the screens ---------- */
  const GETS = ['See videos before they’re out, and say what you think', 'Try new software before anyone else', 'Help shape what I build next'];
  const HOW = ['Tap “I’m in” and add your email', 'Open the link I send, and tell me your name', 'I let you in. It’s free, with nothing to commit to'];
  function moreSteps() {
    if (Array.isArray(page.about) && page.about.length)   // full-frame screens about the place itself
      return page.about.map((a, i, all) => ({ next: 'Next', h: nb(a.h), body: a.p ? `<p class="mmg-lede">${nb(a.p)}</p>` : '', img: a.img, about: true, last: i === all.length - 1 }));
    const s = [];
    if (page.for !== 'mystic') s.push({ next: 'What I’m sharing', h: 'What I’m sharing with&nbsp;you', body: `<section class="mmg-share">${card(page, false)}</section>` });
    s.push({ next: 'What you get', h: 'What a stage climber&nbsp;gets', body: `<ul class="mmg-gets">${GETS.map(g => `<li>${nb(g)}</li>`).join('')}</ul>` });
    s.push({ next: 'How it works', h: 'How it&nbsp;works', body: `<ol class="mmg-how">${HOW.map(g => `<li>${nb(g)}</li>`).join('')}</ol>` });
    return s;
  }
  const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  const nb = t => esc(t).replace(/ (\S+)$/, '&nbsp;$1');   // no word left alone on the last line
  const card = (p, link) => `<${link ? `a href="${esc(p.open)}"` : 'div'} class="mmg-card">${p.poster ? `<img src="${esc(p.poster)}" alt="" width="72" height="96">` : ''}
    <span class="mmg-card-t"><b>${nb(p.title)}</b><span>${nb(p.line || '')}</span></span>${link ? '<i class="mmg-card-go" aria-hidden="true">→</i>' : ''}</${link ? 'a' : 'div'}>`;
  const openToMe = () => Object.keys(P).filter(k => k !== KEY && can('climber', P[k], k)).map(k => P[k]);
  const liveLink = () => page.live ? `<a class="mmg-q" href="${esc(page.live)}">Go to the live site</a>` : '';
  const listed = who => `<div class="mmg-listed" role="status"><b>${who}</b><span>I’ll let you in&nbsp;soon.</span>${view !== 'mystic' ? '<small>Preview: nothing was sent.</small>' : ''}</div>`;

  function screens(name, lv) {
    if (name === 'mine') {   // a climber on a page that’s Mystic’s alone
      const list = openToMe();
      return `<div class="mmg-top"><p class="mmg-eye"><i></i>Stage</p>
        <h1 id="mmg-h" tabindex="-1">This one’s just mine for&nbsp;now</h1>
        <p class="mmg-lede">${list.length ? 'Here’s what I’m sharing with you right&nbsp;now.' : 'I’ll share more with you&nbsp;soon.'}</p></div>
        <div class="mmg-bottom">${list.length ? `<section class="mmg-share">${list.map(p => card(p, true)).join('')}</section>` : ''}
        <div class="mmg-quiet">${liveLink()}</div></div>`;
    }
    if (name === 'ask') {   // a climber on a project that isn’t shared with them yet
      const list = openToMe();
      return `<div class="mmg-top"><p class="mmg-eye"><i></i>Stage</p>
        <h1 id="mmg-h" tabindex="-1">This one isn’t shared with you&nbsp;yet</h1>
        <p class="mmg-lede">You’re a stage climber. I share each project on its own, and this one is still just&nbsp;mine.</p></div>
        <div class="mmg-bottom"><section class="mmg-share">${card(page, false)}</section>
        ${asked() ? listed('I have your request.') : '<button type="button" class="mmg-go" data-g="join">Ask for access</button>'}
        ${list.length ? `<section class="mmg-share mmg-also"><h2>Open to you now</h2>${list.map(p => card(p, true)).join('')}</section>` : ''}
        <div class="mmg-quiet">${liveLink()}</div></div>`;
    }
    if (name === 'invite') {   // a billboard: the place, one line, one pink yes, and a quiet way to hear more
      return `<div class="mmg-bill">
        <h1 id="mmg-h" tabindex="-1">${(page.invite || 'Come see what I’m making').split('\n').map(nb).join('<br>')}</h1>
        <span class="mmg-badge">Beta</span>
        ${asked() ? listed('You’re on the list.') : '<button type="button" class="mmg-go" data-g="join">I’m in</button>'}
        <button type="button" class="mmg-more" data-g="more">Tell me more</button>
        ${lv === 'visitor' && !asked() ? '<button type="button" class="mmg-tiny" data-g="signin">Already in? Sign&nbsp;in</button>' : ''}</div>`;
    }
    if (name === 'welcome') {   // the first visit: one warm screen, then the page (words: shares.json “welcome”)
      const w = page.welcome, md = (S && S.user && S.user.user_metadata) || {};
      const first = /^friend/.test(lv) ? '' : ((real && real.name) || LS.get('mm-gate-name') || md.name || md.full_name || '').trim().split(/\s+/)[0];
      const h = first && w.hName ? w.hName.replace('{name}', first) : w.h;
      return `<div class="mmg-bill mmg-hello">
        <h1 id="mmg-h" tabindex="-1">${nb(h)}</h1>
        <span class="mmg-badge">Beta</span>
        ${w.p ? `<p class="mmg-lede">${nb(w.p)}</p>` : ''}
        <button type="button" class="mmg-go" data-g="enter">${esc(w.go || 'Come in')}</button></div>`;
    }
    if (/^more\d$/.test(name)) {   // Tell me more: one small thing per tap, each with a Back, and the same yes
      const all = moreSteps(), i = +name.slice(4), st = all[i], next = all[i + 1];
      if (st.about) return `<div class="mmg-step mmg-about"><button type="button" class="mmg-back" data-g="back">${ARROW}Back</button>
        <div class="mmg-about-t"><p class="mmg-eye">${i + 1} of ${all.length}</p><h1 id="mmg-h" tabindex="-1">${st.h}</h1>${st.body}</div>
        <div class="mmg-acts">${asked() ? '' : '<button type="button" class="mmg-go" data-g="join">I’m in</button>'}
        ${next ? `<button type="button" class="mmg-more" data-g="more" data-i="${i + 1}">Next</button>` : ''}</div></div>`;
      return `<div class="mmg-step mmg-more-step"><button type="button" class="mmg-back" data-g="back">${ARROW}Back</button>
        <p class="mmg-eye">${i + 1} of ${all.length}</p>
        <h1 id="mmg-h" tabindex="-1">${st.h}</h1>
        ${st.body}
        <div class="mmg-acts">${asked() ? '' : '<button type="button" class="mmg-go" data-g="join">I’m in</button>'}
        ${next ? `<button type="button" class="mmg-more" data-g="more" data-i="${i + 1}">${next.next}</button>` : ''}</div></div>`;
    }
    if (name === 'signin' || name === 'join-signin') {
      const join = name === 'join-signin';
      return `<div class="mmg-step"><button type="button" class="mmg-back" data-g="back">${ARROW}Back</button>
        <p class="mmg-eye"><i></i>${join ? 'Step 1 of 2' : 'Stage climbers'}</p>
        <h1 id="mmg-h" tabindex="-1">${join ? 'First, your account' : 'Welcome back'}</h1>
        <p class="mmg-lede">${usedLink ? 'That link was already used. Each one works once, so here’s a fresh&nbsp;one.' : 'I’ll email you a link to sign&nbsp;in.'}</p>
        <form class="mmg-form" data-form="email" novalidate>
          <label for="mmg-email">Your email</label>
          <div class="mmg-field"><input id="mmg-email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" enterkeyhint="send"></div>
          <p class="mmg-err" aria-live="polite"></p>
          <button type="submit" class="mmg-go">Email me a link</button>
        </form></div>`;
    }
    if (name === 'check') {
      return `<div class="mmg-step"><button type="button" class="mmg-back" data-g="back-email">${ARROW}Back</button>
        <p class="mmg-eye"><i></i>Almost there</p>
        <h1 id="mmg-h" tabindex="-1">Check your email</h1>
        <p class="mmg-lede">Tap the link I sent, and you’ll come right back&nbsp;here.</p>
        <p class="mmg-fine mmg-hint">Open it on this device, so you stay signed in&nbsp;here.</p>
        ${view !== 'mystic' ? '<p class="mmg-fine">Preview: no email was sent.</p><button type="button" class="mmg-more" data-g="tapped">Continue as if I tapped the&nbsp;link</button>' : ''}</div>`;
    }
    if (name === 'name') {
      const md = (S && S.user && S.user.user_metadata) || {}, nm = md.name || md.full_name || '';
      return `<div class="mmg-step"><button type="button" class="mmg-back" data-g="back">${ARROW}Back</button>
        <p class="mmg-eye"><i></i>${joined ? 'Step 2 of 2' : 'One last thing'}</p>
        <h1 id="mmg-h" tabindex="-1">What should I call&nbsp;you?</h1>
        <p class="mmg-lede">So I know who you&nbsp;are.</p>
        <form class="mmg-form" data-form="name" novalidate>
          <label for="mmg-name">Your name</label>
          <div class="mmg-field"><input id="mmg-name" type="text" autocomplete="name" autocapitalize="words" enterkeyhint="send" value="${esc(nm)}"></div>
          <p class="mmg-err" aria-live="polite"></p>
          <button type="submit" class="mmg-go">Join</button>
        </form></div>`;
    }
    if (name === 'wait') {   // joined, not added to a project yet: one calm screen, and a quiet way to tell him
      const told = toldHere();
      return `<div class="mmg-step"><button type="button" class="mmg-back" data-g="back">${ARROW}Back</button>
        <p class="mmg-eye"><i></i>You’re in</p>
        <h1 id="mmg-h" tabindex="-1">You haven’t been added to any projects&nbsp;yet</h1>
        <p class="mmg-lede">Let me know you’ve set up your account, and I’ll add&nbsp;you.</p>
        <div class="mmg-acts">${told ? '<p class="mmg-fine mmg-told">Sent. I’ll add you&nbsp;soon.</p>' : '<button type="button" class="mmg-go" data-g="tell">Let me know</button>'}
          <p class="mmg-err" aria-live="polite"></p></div></div>`;
    }
    return '';
  }
  const toldHere = () => { const t = LS.json('mm-gate-told'); return !!(t && real && t.uid === real.uid && (t.projects || []).indexOf(KEY) >= 0); };
  let cur = 'invite', home = 'invite', curLv = 'visitor', email = '', joined = false, trail = [];
  function show(name, lv) {
    if (lv) { curLv = lv; home = name; trail = []; }
    if (name === 'invite' && usedLink && !usedShown && curLv === 'visitor') { usedShown = true; trail = ['invite']; name = 'signin'; }   // straight to a fresh link
    /* signed in and not asked yet: straight to their name. Back from the sign-in link lands here too, whichever browser the email
       app opened it in (the mm-gate-join mark may not be there), so the invite never shows twice */
    if (name === 'invite' && curLv === 'signed' && (!nameFirst || (lv && (cur === 'name' || cur === 'wait')))) {
      nameFirst = true; trail = ['invite'];   // Back from here shows the invitation
      if (asked()) name = 'wait'; else { LS.set('mm-gate-join', null); joined = true; name = 'name'; }
    }
    if (!root) {
      root = document.createElement('div'); root.className = 'mmg'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'mmg-h');
      root.innerHTML = '<div class="mmg-sky" aria-hidden="true"></div><div class="mmg-scroll"><div class="mmg-col"></div></div>' + brand();
      const img = page.image || '/kum/img/sky-3.jpg';
      root.style.setProperty('--mmg-img', `url("${img}")`); root.style.setProperty('--mmg-img-wide', `url("${page.imageWide || img}")`);
      document.body.appendChild(root); wire();
    }
    const col = root.querySelector('.mmg-col'), first = !col.innerHTML, back = trail.length < depth;
    depth = trail.length; cur = name;
    const draw = () => {
      col.className = 'mmg-col is-' + name + (back ? ' mmg-rev' : ''); col.innerHTML = screens(name, curLv);
      const m = /^more(\d)$/.exec(name), st = m && moreSteps()[+m[1]], img = (st && st.img) || page.image || '/kum/img/sky-3.jpg';
      root.style.setProperty('--mmg-img', `url("${img}")`); root.style.setProperty('--mmg-img-wide', `url("${(st && st.img) || page.imageWide || img}")`);
      const open = name === 'invite' || name === 'welcome';
      root.classList.toggle('mmg-deep', !open && !(st && st.about)); root.classList.toggle('mmg-full', !!(st && st.about)); root.classList.toggle('mmg-branded', open || !!(st && st.about));
      if (!first) { void col.offsetWidth; col.classList.add('mmg-in'); root.querySelector('.mmg-scroll').scrollTop = 0; try { col.querySelector('#mmg-h').focus({ preventScroll: true }); } catch (e) {} }
      const em = col.querySelector('#mmg-email'); if (em && email) em.value = email;
    };
    /* the screen in view lifts away first (about a fifth of a second), so nothing ever jumps; a quick second tap just lands on the newest */
    clearTimeout(swap);
    if (first || CALM) return draw();
    col.classList.remove('mmg-in'); col.classList.toggle('mmg-rev', back); col.classList.add('mmg-out');
    swap = setTimeout(draw, 220);
  }
  let swap = 0, depth = 0, nameFirst = false; const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* the wordmark, the way Midlife Mystic writes its own name: the first word in pink, the avatar, the second in italic yellow */
  function brand() {
    const w = (page.title || 'Mystic Studios').split(' '), a = w.shift() || '', b = w.join(' ');
    return `<div class="mmg-brand" aria-label="${esc(page.title || 'Mystic Studios')}"><span class="mmg-lg-a">${esc(a.toLowerCase())}</span><img src="/img/midlife-mystic-avatar.jpg" alt="" width="40" height="40"><span class="mmg-lg-b">${esc(b.toLowerCase())}</span></div>`;
  }
  function close() { if (root) { root.remove(); root = null; } H.classList.remove('mmg-on'); }
  function nudge(form, msg) {
    const f = form.querySelector('.mmg-field'), e = form.querySelector('.mmg-err');
    f.classList.remove('bad'); void f.offsetWidth; f.classList.add('bad'); e.textContent = msg; e.classList.add('on');
  }
  function busy(form, on, label) { const b = form.querySelector('.mmg-go'); b.disabled = on; if (label) b.textContent = label; }
  function wire() {
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-g]'); if (!b) return; const g = b.dataset.g;
      const go = n => { trail.push(cur); show(n); };
      if (g === 'join') go(curLv === 'visitor' ? 'join-signin' : 'name');
      else if (g === 'signin') go('signin');
      else if (g === 'more') go('more' + (b.dataset.i || 0));
      else if (g === 'back') show(trail.length ? trail.pop() : home);
      else if (g === 'tapped') { joined = true; go('name'); }
      else if (g === 'tell') tell(b);
      else if (g === 'enter') enter();   // a preview carries on as the friend would, after the email link
      else if (g === 'back-email') show(LS.get('mm-gate-join') ? 'join-signin' : 'signin');
    });
    root.addEventListener('input', e => { const f = e.target.closest('.mmg-form'); if (f) { f.querySelector('.mmg-field').classList.remove('bad'); f.querySelector('.mmg-err').classList.remove('on'); } });
    root.addEventListener('mousedown', e => { if (e.target.closest('.mmg-form .mmg-go')) e.preventDefault(); });   // keep the keyboard up
    root.addEventListener('submit', async e => {
      e.preventDefault(); const form = e.target, kind = form.dataset.form;
      if (kind === 'email') {
        const v = form.querySelector('input').value.trim(); email = v;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return nudge(form, 'That email doesn’t look right yet.');
        if (cur === 'join-signin') LS.set('mm-gate-join', '1');
        if (view !== 'mystic') return show('check');
        busy(form, true, 'Sending…');
        try {
          const c = await client();
          const { error } = await c.auth.signInWithOtp({ email: v, options: { emailRedirectTo: location.origin + here() } });
          if (error) throw error; show('check');
        } catch (err) { busy(form, false, 'Email me a link'); nudge(form, 'Couldn’t send it just now. Try again in a moment.'); }
      } else if (kind === 'name') {
        const v = form.querySelector('input').value.trim();
        if (!v) return nudge(form, 'Add your name, so I know who’s asking.');
        if (view !== 'mystic') { preview.asked = true; trail = []; return show(home); }
        const label = form.querySelector('.mmg-go').textContent; busy(form, true, 'Sending…');
        const uid = real && real.uid, where = page.title + ' (' + here() + ')';
        let ok = false;
        try { if (S && fresh(S)) { await rest('stage_climber_requests', S.access_token, { method: 'POST', body: JSON.stringify({ user_id: uid, project: KEY, page: where, name: v.slice(0, 80) }) }); ok = true; } } catch (err) {}
        try {   // a note to Mystic either way: the user id only, no email (the account has it)
          const r = await fetch(FORM, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ _subject: 'Joined: ' + page.title, name: v, page: where, project: KEY, user_id: uid }) });
          ok = ok || r.ok;
        } catch (err) {}
        if (!ok) { busy(form, false, label); return nudge(form, 'Couldn’t send it just now. Try again in a moment.'); }
        const a = askedHere(uid); if (a.indexOf(KEY) < 0) a.push(KEY);
        LS.set('mm-stage-asked', JSON.stringify({ uid, projects: a })); LS.set('mm-gate-join', null);
        if (real) { real.asked = [...new Set((real.asked || []).concat(KEY))]; LS.set('mm-stage-pass', JSON.stringify(real)); }
        LS.set('mm-gate-name', v.slice(0, 80));
        trail = ['invite']; show(can(curLv, page, KEY) ? home : 'wait');
      }
    });
  }

  /* Come in: kept (here at once, and on the server for every device), then the welcome fades and the finished page is there */
  function enter() {
    if (view === 'mystic' && real && !real.admin) {
      const now = Date.now(), w = LS.json('mm-gate-welcomed'), list = w && w.uid === real.uid ? w.projects || {} : {};
      list[KEY] = now; LS.set('mm-gate-welcomed', JSON.stringify({ uid: real.uid, projects: list }));
      real.welcomes = Object.assign({}, real.welcomes, { [KEY]: { w: now, r: 0 } }); LS.set('mm-stage-pass', JSON.stringify(real));
      if (S && fresh(S)) rest('stage_welcomes', S.access_token, { method: 'POST', prefer: 'resolution=merge-duplicates',
        body: JSON.stringify({ user_id: real.uid, project: KEY, welcomed_at: new Date(now).toISOString() }) }).catch(() => {});
    }
    if (!root) return;
    const r = root; root = null; H.classList.remove('mmg-on');
    r.classList.add('mmg-leave'); setTimeout(() => r.remove(), CALM ? 0 : 700);
    try { document.dispatchEvent(new Event('stage:welcomed')); } catch (e) {}
  }

  /* “Let Mystic know”: a studio note he sees in People (kind joined), and an email heads-up */
  async function tell(btn) {
    if (view !== 'mystic') { btn.outerHTML = '<p class="mmg-fine mmg-told">Sent. I’ll add you&nbsp;soon. (A preview: nothing was&nbsp;sent.)</p>'; return; }
    btn.disabled = true; btn.textContent = 'Sending…';
    const nm = LS.get('mm-gate-name') || '', uid = real && real.uid, where = page.title + ' (' + here() + ')';
    let ok = false;
    try { if (S && fresh(S)) { await rest('studio_notes', S.access_token, { method: 'POST', body: JSON.stringify({ kind: 'joined', message: (nm || 'Someone') + ' has set up an account and would like to be added to ' + page.title + '.', name: nm || null, about: 'Joined: ' + page.title, page: location.href.slice(0, 500), came_from: 'gate' }) }); ok = true; } } catch (err) {}
    try { const r = await fetch(FORM, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ _subject: 'Joined: ' + page.title, name: nm, page: where, project: KEY, user_id: uid, message: 'Has set up an account. Add them in People.' }) }); ok = ok || r.ok; } catch (err) {}
    if (!ok) { btn.disabled = false; btn.textContent = 'Let me know'; const e = root.querySelector('.mmg-acts .mmg-err'); if (e) { e.textContent = 'Couldn’t send it just now. Try again in a moment.'; e.classList.add('on'); } return; }
    const t = LS.json('mm-gate-told') || {}; const list = t.uid === uid ? t.projects || [] : []; if (list.indexOf(KEY) < 0) list.push(KEY);
    LS.set('mm-gate-told', JSON.stringify({ uid, projects: list }));
    btn.outerHTML = '<p class="mmg-fine mmg-told">Sent. I’ll add you&nbsp;soon.</p>';
  }

  /* ---------- view as (Mystic only) ---------- */
  let pillEl = null, pickEl = null;
  function mystic(lv) {
    if (view !== 'mystic') H.dataset.mfbPreview = '1'; else delete H.dataset.mfbPreview;   // the feedback sheet sends nothing in a preview
    if (view !== 'mystic') {
      if (!pillEl) { pillEl = document.createElement('div'); pillEl.className = 'mmg-as'; H.appendChild(pillEl); H.classList.add('mmg-viewing'); }
      pillEl.innerHTML = `<button type="button" class="mmg-as-who" data-as="pick" aria-label="Viewing as ${esc(AS[lv] || NAME[lv])}. Switch"><span>Viewing as <b>${esc(AS[lv] || NAME[lv])}</b></span></button><button type="button" class="mmg-as-me" data-as="mystic">Back to me</button>`;
      pillEl.onclick = e => { const b = e.target.closest('[data-as]'); if (!b) return; b.dataset.as === 'pick' ? pick() : set('mystic'); };
    } else if (pillEl) { pillEl.remove(); pillEl = null; H.classList.remove('mmg-viewing'); }
    drawerSwitch();
  }
  const AS = { 'friend-new': 'a first-time friend', friend: 'a friend coming back', welcome: 'someone just let in', climber: 'a stage climber', collab: 'someone tagged on a project',
    visitor: 'someone new', signed: 'someone signed in' };
  /* a View as choice applies here and now, on whatever is open: the loader comes back up, the gate decides again as that person,
     and the right screen shows (the page underneath stays as it was, so “Back to me” returns to it). The choice is kept in
     localStorage, so every other stage page and every arrival is seen the same way until he switches back. */
  function set(v) {
    VIEW.set(v === 'mystic' ? null : v);
    if (pickEl) pickEl.dispatchEvent(new Event('mmg-off'));
    replay();
  }
  let replays = 0;
  async function replay() {
    if (!revealed) return decide();
    const n = ++replays, t0 = Date.now(), el = makeLoader(); H.appendChild(el); H.classList.add('stg-loading');
    try { if (window.StageDrawer && StageDrawer.state() !== 'closed') StageDrawer.close(); } catch (e) {}
    document.querySelectorAll('.mmg-hold').forEach(h => h.remove());
    close(); clearTimeout(swap); preview.asked = false; nameFirst = false; joined = false; trail = []; email = ''; depth = 0;
    H.classList.remove('mmg-friend'); delete H.dataset.mfbFrom;
    const slot = document.querySelector('[data-stage-welcome]'); if (slot) { slot.hidden = true; slot.innerHTML = ''; }
    try { document.dispatchEvent(new CustomEvent('stage:viewas', { detail: { view: VIEW.get() || 'mystic' } })); } catch (e) {}
    try { await decide(); } catch (e) { console.error(e); }
    if (root) document.querySelectorAll('video,audio').forEach(m => { try { m.pause(); } catch (e) {} });   // the screen in front is the thing now
    const wait = 600 - (Date.now() - t0); if (wait > 0) await new Promise(ok => setTimeout(ok, wait));
    if (n !== replays) return el.remove();   // a newer choice took over
    H.classList.remove('stg-loading');
    requestAnimationFrame(() => { el.classList.add('out'); setTimeout(() => el.remove(), CALM ? 0 : 450); });
    try { document.dispatchEvent(new Event('stage:replayed')); } catch (e) {}
  }
  function pick() {
    if (pickEl) return;
    pickEl = document.createElement('div'); pickEl.className = 'mmg-pick';
    pickEl.innerHTML = `<div class="mmg-pick-shade" data-p="close"></div>
      <section class="mmg-pick-card" role="dialog" aria-modal="true" aria-labelledby="mmg-pick-h">
        <h2 id="mmg-pick-h" tabindex="-1">View as</h2>
        <p>See this page exactly as they would. Nothing is sent while you&nbsp;look.</p>
        <div class="mmg-pick-list" role="radiogroup" aria-labelledby="mmg-pick-h">${LEVELS.map(([k, n, d]) => `<button type="button" role="radio" aria-checked="${k === view}" data-p="${k}"${k === 'mystic' ? ' class="mmg-pick-you"' : ''}><span><b>${n}</b><small>${nb(d)}</small></span><i aria-hidden="true"></i></button>`).join('')}</div>
        <button type="button" class="mmg-back" data-p="close">${ARROW}Back</button>
      </section>`;
    document.body.appendChild(pickEl);
    requestAnimationFrame(() => requestAnimationFrame(() => pickEl && pickEl.classList.add('in')));
    try { pickEl.querySelector('#mmg-pick-h').focus({ preventScroll: true }); } catch (e) {}
    const key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); off(); } };
    const off = () => { if (!pickEl) return; const el = pickEl; pickEl = null; el.classList.remove('in'); setTimeout(() => el.remove(), 260); document.removeEventListener('keydown', key, true); };
    document.addEventListener('keydown', key, true);
    pickEl.addEventListener('mmg-off', off);
    pickEl.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; const p = b.dataset.p; if (p === 'close' || p === view) return off(); set(p); });
  }
  let watched = false;
  function drawerSwitch() {   // a “View as” line in the stage drawer’s links (the drawer redraws its card, so keep putting it back)
    const add = () => (document.querySelectorAll('.stg-links').length && document.querySelectorAll('.mmg-own').forEach(o => o.remove()), document.querySelectorAll('.stg-links')).forEach(l => {   // the drawer came late: its line replaces the small pill
      let b = l.querySelector('.mmg-viewas');
      if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'stg-link mmg-viewas'; b.onclick = e => { e.stopPropagation(); pick(); }; l.appendChild(b); }
      const label = `View as: ${NAME[view]} <span aria-hidden="true">▾</span>`;   // read now: the view changes in place (v0.30)
      if (b.innerHTML !== label) b.innerHTML = label;
    });
    add(); if (watched) return; watched = true;
    new MutationObserver(add).observe(document.body, { childList: true, subtree: true });
    setTimeout(() => {   // no drawer on this page: a small pill of its own
      if (document.querySelector('.stg-links, .mmg-as')) return;
      const o = document.createElement('button'); o.type = 'button'; o.className = 'mmg-as mmg-own'; o.innerHTML = '<span>View as</span>'; o.onclick = pick; document.body.appendChild(o);
    }, 2500);
  }
  /* a note left while he views as someone else is never lost: it waits where it was written, with one tap to send it as himself
     (the preview marks are lifted just for that send) and one to go back to being himself, the note still there */
  function asMe(fn) {
    const fr = H.dataset.mfbFrom; delete H.dataset.mfbPreview; delete H.dataset.mfbFrom;
    const back = () => { if (view !== 'mystic') { H.dataset.mfbPreview = '1'; if (fr) H.dataset.mfbFrom = fr; } };
    let r; try { r = fn(); } catch (e) { back(); return Promise.reject(e); }
    return Promise.resolve(r).finally(back);
  }
  function holdNote(anchor, send) {
    if (!anchor || !anchor.parentNode) return null;
    let h = anchor.parentNode.querySelector(':scope > .mmg-hold');
    if (!h) { h = document.createElement('div'); h.className = 'mmg-hold'; h.setAttribute('role', 'status'); anchor.parentNode.insertBefore(h, anchor); }
    h.innerHTML = `<p>You’re viewing as ${esc(AS[view] || NAME[view] || 'someone else')}, so this hasn’t been sent. It’s still&nbsp;here.</p>
      <div class="mmg-hold-acts"><button type="button" class="mmg-hold-send">Send as me</button><button type="button" class="mmg-hold-me">Back to me</button></div>`;
    h.querySelector('.mmg-hold-send').onclick = async e => {
      const b = e.currentTarget; b.disabled = true; b.textContent = 'Sending…';
      try { await asMe(send); h.remove(); } catch (err) { b.disabled = false; b.textContent = 'Send as me'; }
    };
    h.querySelector('.mmg-hold-me').onclick = () => { h.remove(); set('mystic'); };
    try { h.scrollIntoView({ block: 'nearest', behavior: CALM ? 'auto' : 'smooth' }); } catch (e) {}
    return h;
  }
  window.StageGate = { viewAs: v => v ? set(v) : view, pick, hold: holdNote, asMe };
})();

/* ---------- StageTime: how long ago, one rule for every “Updated …” on the stage pages (Mystic’s rule, v0.16) ----------
   under a minute “just now” · under an hour “12 minutes ago” · under 5 hours “2 hours 14 minutes ago” (“2 hours ago” on the hour)
   · earlier today “today, 10:14 pm” · “yesterday, 10:14 pm” · 2 to 5 days “3 days ago” · after that the date, “Dec 24”, with the
   year when it isn’t this year. Local time. A date with no time (“2027-01-01”) is read as that day: “today”, “yesterday”, “3 days ago”.
   Mark it up as <time data-ago datetime="…">…</time> (data-ago="Updated " puts words before it) and it keeps itself current,
   refreshed every minute while the page is open; StageTime.ago(iso) gives the words alone. */
(function () {
  'use strict';
  const day = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const plural = (n, w) => n + '\u00a0' + w + (n === 1 ? '' : 's');
  function ago(iso, now) {
    if (!iso) return '';
    const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(iso), d = dateOnly ? new Date(iso + 'T12:00:00') : new Date(iso);
    if (isNaN(d)) return '';
    now = now || new Date();
    const days = Math.round((day(now) - day(d)) / 864e5);
    const clock = () => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).toLowerCase().replace(/\s+/g, '\u00a0');
    if (!dateOnly && (days <= 0 || (now - d >= 0 && now - d < 300 * 6e4))) {   // minutes and hours read the same across midnight
      const min = Math.max(0, Math.floor((now - d) / 6e4));
      if (min < 1) return 'just now';
      if (min < 60) return plural(min, 'minute') + ' ago';
      if (min < 300) return plural(Math.floor(min / 60), 'hour') + (min % 60 ? ' ' + plural(min % 60, 'minute') : '') + ' ago';
    }
    if (days <= 0) return dateOnly ? 'today' : 'today, ' + clock();
    if (days === 1) return dateOnly ? 'yesterday' : 'yesterday, ' + clock();
    if (days <= 5) return days + '\u00a0days ago';
    return d.toLocaleDateString([], d.getFullYear() === now.getFullYear() ? { month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric', year: 'numeric' });
  }
  function refresh(root) {
    const now = new Date();
    (root || document).querySelectorAll('time[data-ago]').forEach(t => {
      const w = ago(t.getAttribute('datetime'), now); if (!w) return;
      const s = t.dataset.ago + w; if (t.textContent !== s) t.textContent = s;
      if (!t.title) { const d = new Date(t.getAttribute('datetime')); if (!isNaN(d)) t.title = d.toLocaleString(); }
    });
  }
  /* every minute, on the minute; and at once when the page comes back into view */
  const tick = () => { refresh(); setTimeout(tick, 60000 - Date.now() % 60000 + 50); };
  setTimeout(tick, 60000 - Date.now() % 60000 + 50);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  window.StageTime = { ago, refresh };
  /* iPhone shows :active presses only once a page listens for touches */
  document.addEventListener('touchstart', () => {}, { passive: true });
})();
