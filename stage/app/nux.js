/* v1.153 (stage only): New user view. See the whole app the way a brand-new person does, from the very first screen,
   without touching the real account.
   - On the real page, MMNux.enter() lays a full-screen layer over the app: a slim purple bar at the top (New user view ·
     version, Start over, Exit) and, under it, the app again in a frame named “mm-nux”. The real app keeps running underneath,
     so Exit is instant and leaves it exactly as it was.
   - Inside that frame, this file runs before anything else and gives the app its own storage (every key is kept under
     “mm-nux:” in this browser), so it finds no session, no guest Lake, nothing seen: a first visit. Nothing it does reaches
     the server: writes to Supabase (except Mystica’s replies) and to Kit are answered here and never sent. Signing up sends
     no email; “Open the link” signs in a pretend account whose Lake lives only in this sandbox.
   - Start over wipes the sandbox and opens it fresh. */
(() => {
  'use strict';
  const NAME = 'mm-nux', P = 'mm-nux:', OPEN = 'mm-nux-open', USER = 'mm-nux-user';
  const PASS = new Set(['mm-me', 'mm_dev', 'mm-kb']);   // kept real: “this is me” for reports, the device id, this phone’s keyboard height
  let inFrame = false; try { inFrame = window.name === NAME && window.parent !== window && !!window.parent.document; } catch (e) { inFrame = false; }

  /* ---------- inside the frame: a storage of its own, and no writes to the server ---------- */
  if (inFrame) {
    const realL = window.localStorage, realS = window.sessionStorage;
    const ns = real => {
      const mine = () => { const out = []; for (let i = 0; i < real.length; i++) { const k = real.key(i); if (k && k.startsWith(P)) out.push(k.slice(P.length)); }
        PASS.forEach(k => { if (real.getItem(k) != null) out.push(k); }); return out; };
      const rk = k => (PASS.has(String(k)) ? String(k) : P + k);
      const api = {
        getItem: k => real.getItem(rk(k)), setItem: (k, v) => real.setItem(rk(k), String(v)), removeItem: k => real.removeItem(rk(k)),
        key: i => mine()[i] ?? null, clear: () => mine().forEach(k => { if (!PASS.has(k)) real.removeItem(P + k); }),
        get length() { return mine().length; } };
      return new Proxy(api, {
        get: (t, k) => (k in api ? (typeof api[k] === 'function' ? api[k] : api.length) : typeof k === 'string' ? api.getItem(k) ?? undefined : undefined),
        set: (t, k, v) => { api.setItem(k, v); return true; },
        deleteProperty: (t, k) => { api.removeItem(k); return true; },
        has: (t, k) => k in api || (typeof k === 'string' && api.getItem(k) != null),
        ownKeys: () => mine(),
        getOwnPropertyDescriptor: (t, k) => (typeof k === 'string' && api.getItem(k) != null ? { value: api.getItem(k), writable: true, enumerable: true, configurable: true } : undefined) });
    };
    const L = ns(realL), S = ns(realS);
    let ok = false;
    try { Object.defineProperty(window, 'localStorage', { configurable: true, get: () => L });
      Object.defineProperty(window, 'sessionStorage', { configurable: true, get: () => S }); ok = window.localStorage === L && window.sessionStorage === S; } catch (e) { ok = false; }

    /* the network: reading is fine (with no session it reads nothing of anyone’s), writing is answered here */
    const blocked = (url, method) => {
      const m = String(method || 'GET').toUpperCase(); if (m === 'GET' || m === 'HEAD' || m === 'OPTIONS') return false;
      let u; try { u = new URL(url, location.href); } catch (e) { return false; }
      if (/\.supabase\.co$/.test(u.hostname)) return !/^\/functions\/v1\//.test(u.pathname);   // Mystica’s replies still come (they save nothing)
      return /(^|\.)kit\.com$/.test(u.hostname) || /(^|\.)convertkit\.com$/.test(u.hostname);
    };
    const faked = [];
    const realFetch = window.fetch.bind(window);
    window.fetch = (input, init = {}) => {
      const url = typeof input === 'string' ? input : input && input.url, method = init.method || (input && typeof input === 'object' && input.method) || 'GET';
      if (blocked(url, method)) { faked.push({ url: String(url).replace(/\?.*/, ''), method: String(method).toUpperCase() });
        const path = (() => { try { return new URL(url, location.href).pathname; } catch (e) { return ''; } })();
        const body = /\/rest\/v1\//.test(path) ? '[]' : '{}';
        return Promise.resolve(new Response(body, { status: 200, headers: { 'Content-Type': 'application/json' } })); }
      return realFetch(input, init);
    };
    const XO = XMLHttpRequest.prototype.open, XS = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open = function (m, u, ...rest) { this.__nux = blocked(u, m) ? { url: String(u), method: String(m).toUpperCase() } : null; return XO.call(this, m, u, ...rest); };
    XMLHttpRequest.prototype.send = function (b) { if (this.__nux) { faked.push(this.__nux); setTimeout(() => this.dispatchEvent(new ProgressEvent('error')), 0); return; } return XS.call(this, b); };
    if (navigator.sendBeacon) { const SB = navigator.sendBeacon.bind(navigator); navigator.sendBeacon = (u, d) => (blocked(u, 'POST') ? (faked.push({ url: String(u), method: 'BEACON' }), true) : SB(u, d)); }

    /* the bar lives on the real page, so the app here has no notch to clear; it still gets the real bottom inset (home bar) */
    try { const sb = window.parent.MMNux && window.parent.MMNux.safeB(); if (sb) document.documentElement.style.setProperty('--safe-b', sb + 'px'); } catch (e) {}

    window.MMNux = {
      on: true, ok, faked,
      user() { try { const u = JSON.parse(L.getItem(USER) || 'null'); return u && u.nux ? u : null; } catch (e) { return null; } },
      /* “Open the link”: a pretend account, kept only in this sandbox */
      signIn(email) { const id = 'nux-' + (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36));
        L.setItem(USER, JSON.stringify({ id, email: String(email || 'new@example.com'), nux: true, user_metadata: {}, created_at: new Date().toISOString() })); location.reload(); },
      signOut() { L.removeItem(USER); },
    };
    return;
  }

  /* ---------- on the real page: the layer, the bar, Exit and Start over ---------- */
  if (window.parent !== window) return;   // any other frame: nothing to do
  let wrap = null;
  const css = `.nux{position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;background:#0c1424}
.nux-bar{flex:none;box-sizing:content-box;height:28px;padding:env(safe-area-inset-top,0px) max(10px,env(safe-area-inset-right,0px)) 0 max(12px,env(safe-area-inset-left,0px));display:flex;align-items:center;gap:8px;background:#4F297C;color:#FEF1F8;font:500 12px/1 Jost,system-ui,sans-serif;letter-spacing:.02em;box-shadow:0 1px 0 rgba(0,0,0,.25);position:relative;z-index:1}
.nux-l{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nux-l b{font-weight:600}
.nux-bar button{position:relative;flex:none;height:22px;padding:0 10px;border:0;border-radius:999px;font:600 12px/22px Jost,system-ui,sans-serif;cursor:pointer;-webkit-tap-highlight-color:transparent}
.nux-bar button::after{content:"";position:absolute;inset:-8px -4px}
.nux-re{background:transparent;color:rgba(254,241,248,.8);text-decoration:underline;text-underline-offset:3px}
.nux-x{background:#ED248E;color:#fff}
.nux-f{flex:1;width:100%;border:0;display:block;background:#0c1424;opacity:1;transition:opacity .2s}
.nux-f.fresh{opacity:0}
html.nux-open,html.nux-open body{overflow:hidden}
.nux-probe{position:fixed;left:0;bottom:0;width:1px;height:env(safe-area-inset-bottom,0px);visibility:hidden;pointer-events:none}`;
  const addCss = () => { if (document.getElementById('nux-css')) return; const s = document.createElement('style'); s.id = 'nux-css'; s.textContent = css; (document.head || document.documentElement).appendChild(s); };
  const ver = () => { try { return String((window.MMApp && window.MMApp.VERSION) || '').replace(/\s*\(staging\)/, ''); } catch (e) { return ''; } };
  const safeB = () => { addCss(); const p = document.createElement('i'); p.className = 'nux-probe'; document.body.appendChild(p); const h = p.getBoundingClientRect().height; p.remove(); return Math.round(h); };
  const frameSrc = () => location.pathname;   // the app from its front door, no query (no ?demo, no share)
  const wipe = () => { for (const st of [localStorage, sessionStorage]) { const ks = []; for (let i = 0; i < st.length; i++) { const k = st.key(i); if (k && k.startsWith(P)) ks.push(k); } ks.forEach(k => st.removeItem(k)); } };
  const newFrame = () => { const f = document.createElement('iframe'); f.className = 'nux-f fresh'; f.name = NAME; f.title = 'New user view';
    f.setAttribute('allow', 'microphone; autoplay; fullscreen; clipboard-write'); f.src = frameSrc(); f.addEventListener('load', () => f.classList.remove('fresh')); return f; };
  function enter(opts = {}) {
    if (wrap) return; addCss();
    if (opts.fresh !== false && !opts.resume) wipe();   // every time it’s opened: brand new
    const v = ver();
    wrap = document.createElement('div'); wrap.className = 'nux'; wrap.setAttribute('role', 'region'); wrap.setAttribute('aria-label', 'New user view');
    wrap.innerHTML = `<div class="nux-bar"><span class="nux-l"><b>New user view</b>${v ? ' · ' + v : ''}</span><button type="button" class="nux-re">Start over</button><button type="button" class="nux-x">Exit</button></div>`;
    wrap.appendChild(newFrame());
    wrap.querySelector('.nux-x').addEventListener('click', exit);
    wrap.querySelector('.nux-re').addEventListener('click', reset);
    document.body.appendChild(wrap); document.documentElement.classList.add('nux-open');
    try { sessionStorage.setItem(OPEN, '1'); } catch (e) {}
    if (window.mmTrack) window.mmTrack('nux_open', { from: opts.from || 'menu' });
  }
  function exit() {
    if (!wrap) return; wrap.remove(); wrap = null; document.documentElement.classList.remove('nux-open');
    try { sessionStorage.removeItem(OPEN); } catch (e) {}
    if (window.mmTrack) window.mmTrack('nux_exit');
  }
  function reset() {
    if (!wrap) return; const old = wrap.querySelector('.nux-f'); old.remove(); wipe();   // the old page is gone before the wipe, so it can’t write back
    wrap.appendChild(newFrame()); if (window.mmTrack) window.mmTrack('nux_reset');
  }
  window.MMNux = { on: false, enter, exit, reset, safeB, isOpen: () => !!wrap };
  /* a reload while it’s open (an update, a pull to refresh) comes back to where it was */
  let reopen = false; try { reopen = sessionStorage.getItem(OPEN) === '1'; } catch (e) {}
  if (reopen) { const go = () => setTimeout(() => enter({ resume: true, from: 'reload' }), 0); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go(); }
})();
