/* Mystic Studios: Mystic’s studio (v0.6). Everything comes from studio.json, so it’s easy to update.
   Home and welcome wear Kūm’s sky and type; the editing surfaces (cards, player, note sheet) stay quiet and neutral. */
(function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- the sky: Kūm’s lone tree under the aurora, drifting slowly (studio.css); nothing to load here ---------- */

  /* the veil deepens as you scroll down into the work */
  const top = $('.top');
  function onScroll() {
    const d = Math.min(1, scrollY / (innerHeight * 0.8));
    document.documentElement.style.setProperty('--deep', d.toFixed(3));
    top.classList.toggle('solid', scrollY > 8);   // anything under the header: a solid bar, so nothing reads through it
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- in flight and ideas ---------- */
  function steps(stages, stage) {
    const n = stages.indexOf(stage);
    return stages.map((s, i) => `<i class="${i < n ? 'done' : i === n ? 'now' : ''}"></i>`).join('');
  }
  /* how long ago: the stage’s one rule (StageTime in /stage/gate/gate.js), kept current every minute */
  const when = iso => (window.StageTime ? StageTime.ago(iso) : '');
  function render(data) {
    const stages = data.stages || ['Idea', 'Making', 'Review', 'Out'];
    /* in his order (rank: 1 first; anything unranked after), and never more than five in development at once */
    const rank = p => (typeof p.rank === 'number' ? p.rank : 1e6);
    const fl = (data.inFlight || []).map((p, i) => [p, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(x => x[0]).slice(0, data.maxInFlight || 5);
    /* v0.34: at a glance, the title, what changed in the latest cut, which cut and how fresh; a tap on the card opens the rest.
       A film with versions shows the one chosen (the same choice the player uses) */
    $('#flight-list').innerHTML = fl.map(f => cutV(f, verOf(f))).map((p, i) => `
      <li class="card" data-id="${esc(p.id)}">
        ${p.video ? `<button type="button" class="poster${p.poster ? '' : ' type'} playable" data-play="${esc(p.id)}" aria-label="Play ${esc(p.title)}, and leave notes as you watch">` : `<div class="poster${p.poster ? '' : ' type'}">`}${p.poster
          ? `<img src="${esc(p.poster)}" alt="${esc(p.alt)}" ${i < 2 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" width="540" height="960">`
          : '<span class="aa" aria-hidden="true">Aa<b>101</b></span>'}${p.video ? `<span class="play-glyph" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8.5 5.8v12.4a.8.8 0 0 0 1.2.7l9.6-6.2a.8.8 0 0 0 0-1.4L9.7 5.1a.8.8 0 0 0-1.2.7z"/></svg></span>${p.length ? `<span class="length">${esc(p.length)}</span>` : ''}</button>` : '</div>'}
        <div class="card-body c-body">
          <h3><button type="button" class="c-head" aria-expanded="false" aria-controls="cx-${esc(p.id)}"><span class="c-title">${esc(p.title)}</span><i class="c-chev" aria-hidden="true"></i></button></h3>
          ${latestOf(p) ? `<p class="c-what">${esc(latestOf(p))}</p>` : ''}
          <p class="c-meta">${metaHtml(p)}</p>
          ${p._v ? vselHtml(films[p.id] || p, 'card') : ''}
          <div class="c-live" hidden></div>
          <div class="c-more" id="cx-${esc(p.id)}" hidden><div class="c-more-in"></div></div>
        </div>
      </li>`).join('') + `
      <li class="card ask"><button type="button" class="ask-card" data-request>
        <span class="ask-plus" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 6v12M6 12h12"/></svg></span><b>Start new</b><span>Start or propose a new&nbsp;project</span></button></li>`;

    /* the first time a new cut’s line is seen, a soft light passes over it, once (mm-studio-shone, per cut) */
    let SHONE = {}; try { SHONE = JSON.parse(localStorage.getItem('mm-studio-shone') || '{}') || {}; } catch (_) {}
    fl.forEach(p => { if (!p.video || watched(p) || SHONE[p.id] === p.video) return;
      const w = document.querySelector(`#flight-list .card[data-id="${CSS.escape(p.id)}"] .c-what`); if (!w) return;
      w.classList.add('shine'); SHONE[p.id] = p.video; });
    try { localStorage.setItem('mm-studio-shone', JSON.stringify(SHONE)); } catch (_) {}
    renderComets(); applyStatus();
  }
  /* Grounded: projects being developed, not flying yet. Mystic’s own (studio.json), then the ones people start (Supabase: those he
     has shown, and your own from this device, marked “With Mystic” until he shows them). Each card has a poster and opens the project */
  let DATA = null, people = [];
  function renderComets() {
    if (!DATA) return;
    const seen = new Set(people.map(c => c.id));
    const extra = people.concat(localComets().filter(c => !seen.has(c.id)).map(c => Object.assign({}, c, { shown: false })))
      .map(c => ({ id: 'c-' + c.id, kicker: c.from_name ? 'From ' + c.from_name : 'A new project', title: c.title, line: c.line || '', step: c.step || STEPS[0], waiting: !c.shown,
        poster: SKIES[[...String(c.id)].reduce((a, ch) => a + ch.charCodeAt(0), 0) % SKIES.length], updated: c.created_at || c.created,
        ...(c.signed ? { video: c.signed, status: 'Added with the project' } : {}) }));
    extra.forEach(x => { items[x.id] = x; if (x.video) films[x.id] = x; });
    $('#idea-list').innerHTML = (DATA.ideas || []).concat(extra).map(x => `
      <li class="idea"><button type="button" class="idea-card" data-sketch="${esc(x.id)}" aria-label="${esc(x.title)}: open the project${filmOf(x) ? ', with a video' : ''}">
        <span class="idea-art"><img src="${esc(x.poster || SKIES[0])}" alt="" loading="lazy" decoding="async" width="720" height="900">${filmOf(x) ? `<span class="idea-play" aria-hidden="true">${PLAYI}</span>` : ''}</span>
        <span class="idea-txt">${x.kicker ? `<span class="kicker">${esc(x.kicker)}</span>` : ''}
        <b class="idea-t">${esc(x.title)}${fresh(x) ? '<i class="new-dot" title="Updated since you last looked"><span class="vh">, updated</span></i>' : ''}</b>
        ${x.line ? `<span class="idea-l">${esc(x.line)}</span>` : ''}
        <span class="idea-step">${x.waiting ? 'With Mystic' : esc(x.step || STEPS[0])}</span></span>
      </button></li>`).join('');
    if (typeof applyStatus === 'function' && DATA) applyStatus();
  }
  const SKIES = ['/kum/img/sky-1.jpg', '/kum/img/sky-2.jpg', '/kum/img/sky-3.jpg', '/kum/img/sky-4.jpg'];
  const PLAYI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.8v12.4a.8.8 0 0 0 1.2.7l9.6-6.2a.8.8 0 0 0 0-1.4L9.7 5.1a.8.8 0 0 0-1.2.7z"/></svg>';

  /* ---------- “Updated” markers (v0.17): per device, when each film or project was last seen. Anything whose `updated` is newer gets a
     tiny quiet dot; opening it clears it. The first visit ever badges nothing (it all starts as seen) ---------- */
  const SEEN_KEY = 'mm-studio-seen';
  let SEEN = null;
  try { SEEN = JSON.parse(localStorage.getItem(SEEN_KEY) || 'null'); } catch (_) {}
  const firstVisit = !SEEN || typeof SEEN !== 'object';
  if (firstVisit) SEEN = { _: new Date().toISOString() };
  const stamp = x => (x && (x.updated || x.created_at || x.created)) || '';
  function fresh(x) { const u = stamp(x); if (!u || firstVisit) return false; const s = SEEN[x.id] || SEEN._; return !!s && new Date(u) > new Date(s); }
  function seen(id) {
    const x = items[id]; if (!x) return;
    SEEN[id] = new Date().toISOString(); if (x.film) SEEN[x.film] = SEEN[id];
    try { localStorage.setItem(SEEN_KEY, JSON.stringify(SEEN)); } catch (_) {}
    document.querySelectorAll(`[data-play="${CSS.escape(id)}"] .new-dot, [data-sketch="${CSS.escape(id)}"] .new-dot, .card[data-id="${CSS.escape(id)}"] .new-dot`).forEach(d => d.remove());
    if (typeof applyStatus === 'function') applyStatus(true);   // a “New cut” reads as seen once it’s opened
  }
  /* on a first visit everything now on the page counts as seen, once it has drawn */
  const saveFirst = () => { if (firstVisit) try { localStorage.setItem(SEEN_KEY, JSON.stringify(SEEN)); } catch (_) {} };

  /* ---------- live status (v0.18): what’s being worked on right now (supabase/047_studio_status.sql, written by Claude’s sessions
     through reels/kit/studio_status.py). A quiet breathing dot on the card (“In revision · round 6”), and in the project a small
     “Now”: what’s happening, since when, and what we’re working through. “ready” reads “New cut” until it’s opened, then idle.
     Read every 30 s while the page is in view ---------- */
  const STATUS_URL = 'https://gnxytgyakfpplgbwnbij.supabase.co/rest/v1/studio_status?select=item,state,version,doing,questions,steps,started_at,updated_at';
  let STATUS = {};
  const WORDS = { revising: 'In revision', rendering: 'Rendering', waiting: 'Waiting', ready: 'New cut' };
  function statusOf(x) {   // a project’s own row, or the row of the film it plays
    if (!x) return null; const r = STATUS[x.id] || (x.film && STATUS[x.film]); if (!r || !WORDS[r.state]) return null;
    if (r.state === 'ready') { const s = SEEN[x.id] || (x.film && SEEN[x.film]) || SEEN._; if (firstVisit || (s && new Date(r.updated_at) <= new Date(s))) return null; }
    return r;
  }
  /* plain words (v0.22): “cut 6”, never “v6” or “round 6”. Watch now is the cut the play button plays (from its status line);
     Making next is the status row’s cut */
  const ORD = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10 };
  function numIn(t) {
    t = String(t || '').toLowerCase();
    const m = t.match(/\b(?:v|round |cut |version )(\d{1,2})\b/) || t.match(/\b(\d{1,2})(?:st|nd|rd|th)? cut\b/);
    if (m) return +m[1];
    const w = t.match(/\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth) cut\b/); return w ? ORD[w[1]] : 0;
  }
  const rowCut = r => numIn(r && (r.version || r.doing));
  function cutOf(p) {   // the cut that plays now
    if (!p._v && !p._cut) { const c = (Array.isArray(p.cuts) ? p.cuts : []).find(x => x && x.n && !x.version) || (Array.isArray(p.cuts) && p.cuts[0]); if (c && c.n && (!versOf(p) || !c.version)) return c.n; }
    if (p._cut) return p._cut.n;
    const own = numIn(p.status); if (own) return own;
    const r = STATUS[p.id]; const n = rowCut(r); if (!n) return 0;
    return r.state === 'ready' ? n : n > 1 ? n - 1 : 0;
  }
  /* v0.27: what you can watch now says how new it is (“13 minutes ago”, brighter while it’s under an hour old) and, until you’ve
     watched a fifth of it on this device, a small New. A cut is its video file, so each new cut starts unwatched */
  const WATCHED_KEY = 'mm-studio-watched';
  let WATCHED = null; try { WATCHED = JSON.parse(localStorage.getItem(WATCHED_KEY) || 'null'); } catch (_) {}
  const seedWatched = !WATCHED || typeof WATCHED !== 'object'; if (seedWatched) WATCHED = {};
  /* v0.28: a film can have versions (studio.json “versions”: id, label, video, poster, length, updated, note); the top-level video
     is the default. Which one plays is kept per film on this device (mm-studio-ver) */
  const versOf = p => (p && Array.isArray(p.versions) && p.versions.filter(v => v && v.id && v.video).length > 1 ? p.versions.filter(v => v && v.id && v.video) : null);
  let SELV = {}; try { SELV = JSON.parse(localStorage.getItem('mm-studio-ver') || '{}') || {}; } catch (_) {}
  function verOf(p, vid) { const vs = versOf(p); return vs ? vs.find(v => v.id === (vid || SELV[p.id])) || vs[0] : null; }
  const cutV = (p, v) => (v ? Object.assign({}, p, { video: v.video, poster: v.poster || p.poster, length: v.length || p.length, updated: v.updated || p.updated, status: v.note || p.status, _v: v }) : p);
  function pickVer(id, vid) { SELV[id] = vid; try { localStorage.setItem('mm-studio-ver', JSON.stringify(SELV)); } catch (_) {} }
  let WV = {}; try { WV = JSON.parse(localStorage.getItem('mm-studio-watched-v') || '{}') || {}; } catch (_) {}
  function watched(p) {
    if (!p || !p.video) return true;
    const vs = versOf(p); if (vs && !p._v) return vs.every(v => watched(cutV(p, v)));   // the card: New until every version is watched
    if (WATCHED[p.id] === p.video || WV[p.video]) return true;
    /* before v0.27 only opening was kept: a cut opened after it landed counts as watched, once */
    if (seedWatched && !firstVisit && SEEN[p.id] && stamp(p) && new Date(SEEN[p.id]) >= new Date(stamp(p))) { WATCHED[p.id] = p.video; return true; }
    return false;
  }
  function markWatched(id, url) {
    const p = items[id]; url = url || (p && p.video); if (!p || !url || WV[url]) return;
    WV[url] = 1; try { localStorage.setItem('mm-studio-watched-v', JSON.stringify(WV)); } catch (_) {}
    if (url === p.video) { WATCHED[id] = url; try { localStorage.setItem(WATCHED_KEY, JSON.stringify(WATCHED)); } catch (_) {} }
    if (typeof applyStatus === 'function') applyStatus(true);
  }
  const recent = iso => iso && Date.now() - new Date(iso) < 36e5;
  const watchHtml = p => {
    if (!p.video) return '<b>Coming</b> · the first cut is being made';
    const vs = versOf(p), u = vs ? vs.map(v => v.updated || p.updated).filter(Boolean).sort().pop() : stamp(p);
    const pv = vs ? cutV(p, verOf(p)) : p, bits = [cutOf(pv) ? `Cut ${cutOf(pv)}` : '', pv.length ? esc(pv.length) : ''].filter(Boolean);
    return `<span class="wn"><b>Watch now</b>${watched(p) ? '' : '<span class="unseen">New</span>'}${bits.length ? ' · ' + bits.join(' · ') : ''}</span>${u ? `<span class="age${recent(u) ? ' fresh' : ''}"><time data-ago="Updated " datetime="${esc(u)}">Updated ${esc(when(u))}</time></span>` : ''}`;
  };
  /* v0.33: what changed in the latest cut, in plain words (studio.json “latest”, else the newest cut’s or version’s note, else the
     status line without its code), and the cut history (“cuts”: n, note, updated, video if it’s still stored, length, version) */
  const cutsOf = p => (p && Array.isArray(p.cuts) ? p.cuts.filter(c => c && c.n) : []);
  function latestOf(p) {
    if (p._v) return p._v.note ? plainStatus(p._v.note) : '';
    if (p.latest) return p.latest;
    const c = cutsOf(p)[0]; if (c && c.note) return c.note;
    const vs = versOf(p); if (vs) { const v = vs.slice().sort((a, b) => String(b.updated || '').localeCompare(String(a.updated || '')))[0]; if (v.note) return plainStatus(v.note); }
    return p.status ? plainStatus(p.status) : '';
  }
  /* short, for the glance (“12 min ago”, “3 hours ago”, then the day and time); redrawn with the live status every 30 s */
  function shortAgo(iso) {
    const m = Math.round((Date.now() - new Date(iso)) / 6e4); if (!isFinite(m)) return '';
    if (m < 1) return 'just now'; if (m < 60) return m + ' min ago';
    const h = Math.round(m / 60); return h < 6 ? (h === 1 ? '1 hour ago' : h + ' hours ago') : when(iso);
  }
  function metaHtml(p) {
    if (!p.video) return 'The first cut is being made';
    const vs = versOf(p), u = p._v ? p.updated : vs ? vs.map(v => v.updated || p.updated).filter(Boolean).sort().pop() : stamp(p), n = cutOf(p);
    const what = vs && !p._v ? `${vs.length} versions` : n ? `Cut ${n}` : '';
    return `<span>${what}${u ? `${what ? ' · ' : ''}<time class="age${recent(u) ? ' fresh' : ''}" datetime="${esc(u)}">${esc(shortAgo(u))}</time>` : ''}</span>${watched(p) ? '' : '<span class="unseen">New</span>'}`;
  }
  function liveLine(r, p) {   // “Making cut 9: the ending reordered by hierarchy”
    let what = plainDoing(r.doing).replace(/^\((.*)\)$/, '$1'); if (r.state === 'rendering') what = what.replace(/^rendering\s+/i, '');
    return liveWords(r, p) + (what && WORKING[r.state] ? ': ' + what : '');
  }
  function liveHtml(r, p) {
    const st = stepsOf(r), d = st.filter(x => x.done).length;
    return `<p class="c-doing"><i aria-hidden="true"></i><span>${esc(liveLine(r, p))}</span></p>${st.length ? `<span class="work-bar${r.state === 'rendering' ? ' run' : ''}" role="progressbar" aria-label="Steps done" aria-valuemin="0" aria-valuemax="${st.length}" aria-valuenow="${d}"><i style="transform:scaleX(${(d / st.length).toFixed(3)})"></i></span>` : ''}`;
  }
  /* the card opened: what’s being made now and its steps, the versions, and the cuts so far as a strip of film, newest first */
  function moreHtml(p) {
    const r = statusOf(p), out = [];
    if (r && WORKING[r.state]) {
      const st = stepsOf(r), d = st.filter(x => x.done).length, since = r.started_at || r.updated_at;
      out.push(`<section class="c-sec"><h4 class="c-k">Now${st.length ? ` <small>${d} of ${st.length} steps</small>` : ''}</h4>
        ${since ? `<p class="c-since">Started <time data-ago="" datetime="${esc(since)}">${esc(fmtAgo(since))}</time></p>` : ''}
        ${st.length ? `<ol class="c-steps">${st.map(x => `<li class="${x.done ? 'done' : ''}"><i aria-hidden="true"></i><span>${esc(x.t)}</span></li>`).join('')}</ol>` : ''}</section>`);
    }
    /* versions are chosen with the card’s own control, right above */
    const cs = cutsOf(p);
    if (cs.length) out.push(`<section class="c-sec"><h4 class="c-k">Cuts so far</h4><ol class="c-reel c-cuts">${cs.map((c, i) => {
        const head = `<span class="c-fh"><b>Cut ${c.n}</b>${i === 0 ? ' · latest' : ''}${c.updated ? ` · <time datetime="${esc(c.updated)}">${esc(shortAgo(c.updated))}</time>` : ''}</span>${c.note ? `<span class="c-fn">${esc(c.note)}</span>` : ''}`;
        return `<li style="--i:${i}">${c.video ? `<button type="button" class="c-frame" data-cplay="${esc(p.id)}" data-cut="${c.n}">${head}<i class="c-fplay">${PLAYI}</i></button>` : `<div class="c-frame c-gone">${head}<span class="c-fg">Not kept</span></div>`}</li>`; }).join('')}</ol></section>`);
    out.push(`<button type="button" class="c-proj" data-sketch-open="${esc(p.id)}">Open the project</button>`);
    return out.join('');
  }
  const nextCut = (p, r) => Math.max(rowCut(r), (cutOf(p) || 0) + 1);
  /* a status line without its code: “Round 6: a real VHS channel” → “A real VHS channel” */
  const plainStatus = t => { t = String(t || '').replace(/^\s*(?:v\d+|round \d+|cut \d+|trailer v\d+|animatic v\d+)\s*[:·–-]\s*/i, '').trim(); return t.charAt(0).toUpperCase() + t.slice(1); };
  const plainDoing = t => String(t || '').replace(/^\s*(?:rendering\s+)?(?:[\w ]{0,30}?\s)?(?:v\d+|round \d+|cut \d+)\s*[:·–-]?\s*/i, '').trim();
  function liveWords(r, p) {
    const n = p ? nextCut(p, r) : rowCut(r), got = Math.max(rowCut(r), p ? cutOf(p) : 0);
    if (r.state === 'ready') return got ? `New · Cut ${got} is ready` : 'New cut ready';
    if (r.state === 'rendering') return n ? `Rendering cut ${n}` : 'Rendering';
    if (r.state === 'revising') return n ? `Making cut ${n}` : 'Making the next cut';
    return 'Waiting';
  }
  const liveTag = (r, p) => `<span class="live live-${r.state}"><i aria-hidden="true"></i>${esc(liveWords(r, p))}</span>`;
  /* v0.20: a card being worked on comes alive: a slow light travels around its edge (pink into purple), and under the title a live
     line says what’s happening, how far along (“4 of 6 done”) and since when, over a thin bar. Rendering runs a slow stripe through
     the bar. When the cut lands, the light settles into the updated dot */
  const WORKING = { revising: 1, rendering: 1 };
  const stepsOf = r => (Array.isArray(r.steps) ? r.steps.filter(x => x && x.t) : []);
  const lastAt = st => st.map(x => x.at).filter(Boolean).sort().pop();
  const PREV = {};
  function workHtml(r, p) {   // Making next: what’s coming, how far along, since when
    if (r.state === 'ready') return `${liveTag(r, p)}`;
    if (!WORKING[r.state]) return liveTag(r, p);
    const st = stepsOf(r), d = st.filter(x => x.done).length, since = r.started_at || r.updated_at, what = plainDoing(r.doing);
    const line = r.state === 'rendering' ? (what || 'almost there') : what;
    return `<span class="work-k">Making next</span><span class="work-doing">${esc(liveWords(r, p))}${line ? ' · ' + esc(line) : ''}</span>
      ${st.length ? `<span class="work-bar${r.state === 'rendering' ? ' run' : ''}" role="progressbar" aria-label="Steps done" aria-valuemin="0" aria-valuemax="${st.length}" aria-valuenow="${d}"><i style="transform:scaleX(${(d / st.length).toFixed(3)})"></i></span>` : ''}
      <span class="work-meta">${st.length ? (d >= st.length ? `<b>All ${st.length} steps done</b>` : `<b>On step ${d + 1} of ${st.length}</b>`) : ''}${since ? `${st.length ? ' · ' : ''}<time data-ago="started " datetime="${esc(since)}">started ${esc(fmtAgo(since))}</time>` : ''}</span>`;
  }
  function applyStatus(keepNow) {
    document.querySelectorAll('#idea-list .live').forEach(l => l.remove());
    document.querySelectorAll('#flight-list .card[data-id]').forEach(c => {
      const id = c.dataset.id, r = statusOf(items[id]), on = !!(r && WORKING[r.state]), was = PREV[id];
      if (c.querySelector('.c-body')) { liveCard(c, items[id] && cutV(items[id], verOf(items[id])), r); c.classList.toggle('working', on); c.classList.toggle('rendering', on && r.state === 'rendering'); c.classList.toggle('landed', !!(r && r.state === 'ready'));
        if (r && was && WORKING[was] && r.state === 'ready') settle(c); PREV[id] = r ? r.state : null; return; }
      let w = c.querySelector('.work'), m = c.querySelector('.meta');
      if (m && items[id]) { const wh = watchHtml(items[id]); if (m.innerHTML !== wh) m.innerHTML = wh; }
      m = c.querySelector('.status') || m;
      if (!r) { if (w) w.remove(); c.classList.remove('working', 'rendering'); PREV[id] = null; return; }
      if (!w && m) { m.insertAdjacentHTML('afterend', '<p class="work" aria-live="polite"></p>'); w = c.querySelector('.work'); }
      if (w) {   // updated in place, so the bar eases from where it was
        const bar = w.querySelector('.work-bar i'), nb = document.createElement('p'); nb.innerHTML = workHtml(r, items[id]);
        const nbar = nb.querySelector('.work-bar i');
        if (bar && nbar && w.querySelector('.work-bar').className === nb.querySelector('.work-bar').className) {
          const to = nbar.style.transform; w.querySelector('.work-bar').setAttribute('aria-valuenow', nb.querySelector('.work-bar').getAttribute('aria-valuenow'));
          [...w.childNodes].forEach(n => { if (!(n.classList && n.classList.contains('work-bar'))) n.remove(); });
          [...nb.childNodes].forEach(n => { if (!(n.classList && n.classList.contains('work-bar'))) w.insertBefore(n, w.querySelector('.work-bar')); });
          requestAnimationFrame(() => { bar.style.transform = to; });
        } else w.innerHTML = nb.innerHTML;
      }
      c.classList.toggle('working', on); c.classList.toggle('rendering', on && r.state === 'rendering');
      c.classList.toggle('landed', r.state === 'ready');
      if (was && WORKING[was] && r.state === 'ready') settle(c);   // the cut just landed, while he was looking
      PREV[id] = r.state;
    });
    watchArrivals();
    const n = document.querySelectorAll('#flight-list .card.working').length, fc = $('#flight-count');
    if (fc) fc.textContent = n ? `${n} being made now` : '';
    document.querySelectorAll('#idea-list .idea-card').forEach(c => { const r = statusOf(items[c.dataset.sketch]); const t = c.querySelector('.idea-txt'); if (r && t) t.insertAdjacentHTML('beforeend', liveTag(r, items[c.dataset.sketch])); });
    if (skId && !keepNow) renderNow(skId);
  }
  function liveCard(c, p, r) {   // the glance lines and the live line, updated in place (the bar eases from where it was)
    if (!p) return;
    const m = c.querySelector('.c-meta'), mh = metaHtml(p); if (m && m.innerHTML !== mh) m.innerHTML = mh;
    const l = c.querySelector('.c-live'), on = !!(r && WORKING[r.state]);
    if (!on) { if (!l.hidden) { l.hidden = true; l.innerHTML = ''; } }
    else {
      const nb = document.createElement('div'); nb.innerHTML = liveHtml(r, p);
      const bar = l.querySelector('.work-bar i'), nbar = nb.querySelector('.work-bar i');
      if (bar && nbar && l.querySelector('.work-bar').className === nb.querySelector('.work-bar').className) {
        const t = nbar.style.transform; l.querySelector('.c-doing').replaceWith(nb.querySelector('.c-doing')); requestAnimationFrame(() => { bar.style.transform = t; });
      } else l.innerHTML = nb.innerHTML;
      l.hidden = false;
    }
    if (c.classList.contains('open')) { const inn = c.querySelector('.c-more-in'), h = moreHtml(p); if (inn.dataset.h !== h) { inn.innerHTML = h; inn.dataset.h = h; } }
  }
  /* open and close a card in place: a soft spring down, the cuts unfolding frame by frame; tap again (or swipe down) to fold it */
  const SPRING = 'cubic-bezier(.2,1.15,.3,1)';
  function toggleCard(c, open) {
    const more = c.querySelector('.c-more'), head = c.querySelector('.c-head'), p0 = items[c.dataset.id]; if (!more || !p0) return; const p = cutV(p0, verOf(p0));
    open = open == null ? !c.classList.contains('open') : open;
    if (open === c.classList.contains('open')) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, inn = more.querySelector('.c-more-in');
    head.setAttribute('aria-expanded', String(open));
    if (open) {
      const h = moreHtml(p); inn.innerHTML = h; inn.dataset.h = h;
      more.hidden = false; c.classList.add('open');
      if (still) return;
      const to = more.scrollHeight; more.style.height = '0px'; void more.offsetHeight;
      more.style.transition = `height .52s ${SPRING}`; more.style.height = to + 'px';
      c.classList.add('unfold'); setTimeout(() => c.classList.remove('unfold'), 1200);
      more.addEventListener('transitionend', function f(e) { if (e.propertyName !== 'height') return; more.removeEventListener('transitionend', f); more.style.height = ''; more.style.transition = ''; });
    } else {
      c.classList.remove('open');
      if (still) { more.hidden = true; return; }
      more.style.height = more.scrollHeight + 'px'; void more.offsetHeight;
      more.style.transition = 'height .3s cubic-bezier(.4,0,.2,1)'; more.style.height = '0px';
      setTimeout(() => { if (!c.classList.contains('open')) { more.hidden = true; more.style.height = ''; more.style.transition = ''; } }, 320);
    }
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('#flight-list .c-body'); if (!b) return;
    const c = b.closest('.card');
    const pl = e.target.closest('[data-cplay]');
    if (pl) { const p = films[pl.dataset.cplay]; if (!p) return;
      if (pl.dataset.v) return openFilm(p.id, 0, pl.dataset.v);
      const cut = cutsOf(p).find(x => String(x.n) === pl.dataset.cut); if (!cut) return;
      if (cut.version) return openFilm(p.id, 0, cut.version);
      return openFilm(p.id, 0, undefined, cut.video === p.video ? null : cut); }
    const so = e.target.closest('[data-sketch-open]'); if (so) { skFrom = so.dataset.sketchOpen; return openSketch(so.dataset.sketchOpen, { from: c.querySelector('.poster img') }); }
    if (e.target.closest('.c-more') && !e.target.closest('.c-k')) return;   // inside what it opened: only its own controls do anything
    toggleCard(c);
  });
  /* swipe down on an open card folds it (a short, mostly vertical drag on the card’s words) */
  let cSwipe = null;
  document.addEventListener('touchstart', e => { const b = e.target.closest('#flight-list .card.open .c-body'); cSwipe = b && e.touches.length === 1 ? { c: b.closest('.card'), x: e.touches[0].clientX, y: e.touches[0].clientY, sy: scrollY } : null; }, { passive: true });
  document.addEventListener('touchend', e => { if (!cSwipe) return; const t = e.changedTouches[0], dx = t.clientX - cSwipe.x, dy = t.clientY - cSwipe.y;
    if (dy > 60 && Math.abs(dx) < dy * 0.5 && Math.abs(scrollY - cSwipe.sy) < 8) toggleCard(cSwipe.c, false); cSwipe = null; }, { passive: true });
  function settle(c) {
    c.classList.add('settling'); setTimeout(() => c.classList.remove('settling'), 1400);
    /* then the card lifts and pulses, twice, so a cut landing while he’s here is noticed */
    c.classList.remove('landing'); void c.offsetWidth; c.classList.add('landing'); setTimeout(() => c.classList.remove('landing'), 2600);
    pulsed(c.dataset.id, true);
    const h = c.querySelector('h3');
    if (h && !h.querySelector('.new-dot')) h.insertAdjacentHTML('beforeend', '<i class="new-dot pop" title="Updated since you last looked"><span class="vh">, updated</span></i>');
  }
  /* the first time he comes to a newly ready cut (on arrival, or scrolling the row), its card pulses once, softly; once per cut, per
     device (mm-studio-pulsed). Reduced motion: a soft highlight instead */
  const PULSE_KEY = 'mm-studio-pulsed';
  let PULSED = {}; try { PULSED = JSON.parse(localStorage.getItem(PULSE_KEY) || '{}') || {}; } catch (_) {}
  function newCut(id) {   // the mark of the cut that’s new to him, or ''
    const p = items[id]; if (!p) return '';
    const r = statusOf(p); if (r && r.state === 'ready') return 'r:' + r.updated_at;
    return fresh(p) ? 'u:' + stamp(p) : '';
  }
  function pulsed(id, mark) {
    const k = newCut(id); if (!k) return false; if (!mark) return PULSED[id] === k;
    PULSED[id] = k; try { localStorage.setItem(PULSE_KEY, JSON.stringify(PULSED)); } catch (_) {} return true;
  }
  const arriveIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting || e.intersectionRatio < 0.6) return;
    const c = e.target; arriveIO.unobserve(c);
    if (/\b(sk-open|vp-open|sn-open|mfb-open|stg-open|mmg-on)\b/.test(document.documentElement.className)) return;   // not under something else: next time
    if (c.classList.contains('landing') || !newCut(c.dataset.id) || pulsed(c.dataset.id)) return;   // just landed: that was its moment
    pulsed(c.dataset.id, true);
    setTimeout(() => { c.classList.remove('arrive'); void c.offsetWidth; c.classList.add('arrive'); setTimeout(() => c.classList.remove('arrive'), 1800); }, 250);
  }), { threshold: [0.6] }) : null;
  function watchArrivals() {
    if (!arriveIO || document.documentElement.classList.contains('mmg-wait')) return;
    document.querySelectorAll('#flight-list .card[data-id]').forEach(c => { if (newCut(c.dataset.id) && !pulsed(c.dataset.id)) arriveIO.observe(c); });
  }
  document.addEventListener('stage:welcomed', () => setTimeout(watchArrivals, 700));   // after the first-visit welcome fades
  /* View as changed while the page is open: what depends on who’s looking is drawn again (Mystic’s notes show only as himself) */
  document.addEventListener('stage:viewas', () => { if (skId && !sk.hidden) notesFor(skId); loadCollab(); });
  function renderNow(id) {
    const box = skCol.querySelector('.sk-now'); if (!box) return;
    const r = statusOf(items[id]); if (!r) { box.hidden = true; box.innerHTML = ''; return; }
    const qs = Array.isArray(r.questions) ? r.questions.filter(Boolean) : [], st = stepsOf(r), d = st.filter(x => x.done).length;
    const since = r.state === 'ready' ? r.updated_at : r.started_at || r.updated_at, last = lastAt(st);
    const was = new Set((box.dataset.done || '').split('\n').filter(Boolean)), fresh = box.dataset.for === id;
    box.hidden = false; box.dataset.for = id; box.dataset.done = st.filter(x => x.done).map(x => x.t).join('\n');
    box.classList.toggle('working', !!WORKING[r.state]);
    const p = items[id] || {}, what = plainDoing(r.doing);
    box.innerHTML = `<h3>${r.state === 'ready' ? 'Just landed' : 'Making next'}</h3><p class="sk-doing">${esc(liveWords(r, p))}${what && r.state !== 'ready' ? ' · ' + esc(what) : ''}</p>
      ${since ? `<p class="sk-since">${r.state === 'ready' ? 'Ready' : 'Started'} <time data-ago="" datetime="${esc(since)}">${esc(fmtAgo(since))}</time>${last && r.state !== 'ready' ? `. Last step done <time data-ago="" datetime="${esc(last)}">${esc(fmtAgo(last))}</time>` : ''}</p>` : ''}
      ${st.length ? `<h4>Steps for this cut <small>${d} of ${st.length} done</small></h4><span class="work-bar${r.state === 'rendering' ? ' run' : ''}"><i style="transform:scaleX(${(d / st.length).toFixed(3)})"></i></span>
        <ul class="sk-ticks">${st.map(x => `<li class="${x.done ? 'done' : ''}${x.done && fresh && !was.has(x.t) ? ' just' : ''}"><i aria-hidden="true"></i><span>${esc(x.t)}</span>${x.done && x.at ? `<time data-ago="" datetime="${esc(x.at)}">${esc(fmtAgo(x.at))}</time>` : ''}</li>`).join('')}</ul>` : ''}
      ${qs.length ? `<h4>What we’re working through</h4><ul class="sk-qs">${qs.map(q => `<li>${esc(q)}</li>`).join('')}</ul>` : ''}`;
  }
  let statusT = 0;
  function fetchStatus() {
    clearTimeout(statusT);
    const next = () => { statusT = setTimeout(() => { if (!document.hidden) fetchStatus(); }, 15000); };
    const st = fetch(STATUS_URL, { headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY }, cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null);
    return Promise.all([st, DATA ? fetchData() : null]).then(([a]) => {
      if (Array.isArray(a)) { STATUS = {}; a.forEach(x => { if (x && x.item) STATUS[x.item] = x; }); }
      applyStatus();
    }).catch(() => {}).then(next);
  }
  /* v0.23: studio.json too, so a new cut plays without a reload. Items keep their identity (the player holds them); the cards are
     redrawn only when something on them changed, with the row kept where it was */
  const CARD_KEYS = ['video', 'poster', 'status', 'length', 'updated', 'title', 'stage', 'step'];
  function fetchData() {
    return fetch('studio.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(d => {
      if (!d || !Array.isArray(d.inFlight)) return;
      let changed = JSON.stringify((d.inFlight || []).map(x => x.id)) !== JSON.stringify((DATA.inFlight || []).map(x => x.id));
      const merge = x => {
        const old = items[x.id];
        if (!old) { changed = true; return x; }
        if (CARD_KEYS.some(k => old[k] !== x[k]) || JSON.stringify(old.versions || null) !== JSON.stringify(x.versions || null)) changed = true;
        Object.keys(old).forEach(k => { if (!(k in x)) delete old[k]; }); Object.assign(old, x); return old;
      };
      d.inFlight = d.inFlight.map(merge); d.ideas = (d.ideas || []).map(merge);
      if (!changed) return;
      d.inFlight.forEach(p => { items[p.id] = p; if (p.video) films[p.id] = p; else delete films[p.id]; });
      d.ideas.forEach(x => { items[x.id] = x; if (x.video) films[x.id] = x; });
      const row = $('#flight-list'), sl = row ? row.scrollLeft : 0;
      DATA = d; render(d); if (row) row.scrollLeft = sl; coPaint();
      catchUp();
    }).catch(() => {});
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) fetchStatus(); });
  addEventListener('pageshow', e => { if (e.persisted) fetchStatus(); });   // back to a page the browser kept (bfcache): check at once
  addEventListener('focus', () => { if (DATA) fetchStatus(); });

  /* the film a project plays: its own video, or the one it points at (Scream one thing is the Graphic Design 101 animatic) */
  const filmOf = p => p ? (p.film && films[p.film] ? p.film : films[p.id] ? p.id : null) : null;
  let music = null, films = {}, items = {}, STEPS = ['Clarify', 'Visualize', 'Feel', 'Follow', 'Enjoy'];
  /* behind the stage loader: the films and the first two posters are ready before the page is shown */
  const firstPosters = () => Promise.all([...document.querySelectorAll('#flight-list img')].slice(0, 2).map(im => im.decode ? im.decode().catch(() => {}) : null));
  const ready = fetch('studio.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.json()).then(data => {
    (data.inFlight || []).forEach(p => { if (p.video) films[p.id] = p; items[p.id] = p; });
    (data.ideas || []).forEach(x => { items[x.id] = x; if (x.video) films[x.id] = x; });
    if (Array.isArray(data.steps) && data.steps.length) STEPS = data.steps;
    DATA = data; render(data); saveFirst(); reopenStart(); loadCollab();
    reopenSketch();
    if (window.MysticPlayer) music = MysticPlayer.mount($('#player'), { tracks: data.tracks || [], skin: 'pill', label: 'Music', album: 'Mystic Studios',
      artwork: [{ src: '/kum/img/sky-2.jpg', sizes: '900x1600', type: 'image/jpeg' }] });
  }).then(firstPosters).catch(() => { $('#flight-list').innerHTML = '<li class="card"><div class="card-body"><p>This didn’t load. Try the page again in a moment.</p></div></li>'; });
  ready.then(() => { let n = 0; const t = setInterval(() => { if (!document.documentElement.classList.contains('mmg-wait') || ++n > 30) { clearInterval(t); watchArrivals(); } }, 300); });
  if (window.StageLoader) { StageLoader.wait(ready); StageLoader.wait(ready.then(() => fetchComets())); StageLoader.wait(ready.then(() => fetchStatus())); }
  else { ready.then(() => fetchComets()); ready.then(() => fetchStatus()); }

  /* ---------- the screening room (v0.6): tap a poster or a title and the film fills the screen, in the page itself.
     The room is quiet: Back, the title and a hairline of progress, all stepping back while it plays. Tap the film and it pauses,
     with two choices right where the finger landed: Resume, or Leave a note (straight into speaking). ---------- */
  const vp = document.createElement('div');
  vp.className = 'vp'; vp.hidden = true;
  vp.setAttribute('role', 'dialog'); vp.setAttribute('aria-modal', 'true'); vp.setAttribute('aria-labelledby', 'vp-title');
  vp.innerHTML = `
    <div class="vp-glow" aria-hidden="true"></div>
    <div class="vp-bar">
      <button type="button" class="vp-back vp-x" aria-label="Close the video, back to the studio"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button>
      <div class="vp-meta"><p class="vp-stage"></p><h2 id="vp-title"></h2></div>
      <button type="button" class="vp-sketch" data-vp-sketch>Project</button>
    </div>
    <div class="vp-ver" hidden></div>
    <div class="vp-stagebox"><video class="vp-video" playsinline webkit-playsinline preload="metadata" disablepictureinpicture tabindex="-1"></video></div>
    <div class="vp-foot"><button type="button" class="vp-restart" data-vp="restart" aria-label="Start again from the beginning"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v3.6h3.6"/></svg></button><button type="button" class="vp-skip" data-back="5" aria-label="Back 5 seconds"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.2 12a6.8 6.8 0 1 0 2-4.8"/><path d="M5.2 4.6v3.2h3.2"/></svg><b>5</b></button><button type="button" class="vp-skip" data-back="15" aria-label="Back 15 seconds"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.2 12a6.8 6.8 0 1 0 2-4.8"/><path d="M5.2 4.6v3.2h3.2"/></svg><b>15</b></button>
      <span class="vp-time"><b class="vp-at">0:00</b> / <span class="vp-len">0:00</span></span>
      <span class="vp-track"><input class="vp-scrub" type="range" min="0" max="1000" value="0" step="1" aria-label="Where you are in the video"><span class="vp-marks" aria-hidden="true"></span></span></div>
    <button type="button" class="vp-cvp" data-cv="open" hidden></button>
    <i class="vp-tap" aria-hidden="true"></i>
    <div class="vp-pop" role="group" aria-label="Paused" hidden><div class="vp-pop-acts"><button type="button" data-vp="resume"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.8v12.4a.8.8 0 0 0 1.2.7l9.6-6.2a.8.8 0 0 0 0-1.4L9.7 5.1a.8.8 0 0 0-1.2.7z"/></svg><span>Resume</span></button><button type="button" data-vp="note"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.8 5.2l4 4L9 19H5v-4z"/><path d="M12.8 7.2l4 4"/></svg><span>Leave a note</span></button></div></div>
`;
  document.body.appendChild(vp);
  const film = vp.querySelector('video'), vpBack = vp.querySelector('.vp-back');
  const vpAt = vp.querySelector('.vp-at'), vpLen = vp.querySelector('.vp-len'), scrub = vp.querySelector('.vp-scrub');
  const pop = vp.querySelector('.vp-pop'), tapRing = vp.querySelector('.vp-tap');
  let vpFull = false, vpFocus = null, vpPushed = false, musicWas = false, vpClosing = false, noting = false;
  film.setAttribute('webkit-playsinline', '');

  function openFilm(id, at, vid, cut) {   // at: seconds to start from (a note’s moment); vid: which version (else the one picked); cut: an earlier cut
    const p = cut && films[id] ? Object.assign({}, films[id], { video: cut.video, length: cut.length || films[id].length, updated: cut.updated || films[id].updated, status: 'Cut ' + cut.n + ': ' + (cut.note || ''), versions: null, _cut: cut })
      : cutV(films[id], films[id] && verOf(films[id], vid)); if (!p || !vp.hidden) return;
    vpFocus = document.activeElement; seen(id);
    musicWas = !!(music && music.playing);
    if (musicWas) music.pause();
    vpLabel(p);
    vp.querySelector('#vp-title').textContent = p.title;
    vp.style.setProperty('--vp-poster', p.poster ? `url("${p.poster}")` : 'none');
    film.poster = p.poster || '';
    film.src = p.video;
    film.dataset.id = id; film.dataset.v = p._v ? p._v.id : ''; film.dataset.cut = p._cut ? p._cut.n : ''; vpVer(true); cvPaint();
    vpFresh(false);
    if (at > 0) film.addEventListener('loadedmetadata', () => { try { film.currentTime = Math.min(at, (film.duration || at + 1) - 0.5); } catch (_) {} }, { once: true });
    vpAt.textContent = '0:00'; vpLen.textContent = p.length || '0:00'; scrub.value = 0; unpop(true);
    front(vp);
    vp.hidden = false; vp.style.transform = ''; vp.style.opacity = '';
    document.documentElement.classList.add('vp-open');
    const go = film.play(); if (go && go.catch) go.catch(() => showPop(innerWidth / 2, innerHeight / 2));   // a tap is a gesture, so it plays with sound
    /* the real full screen where there is one (Android, computers), on the same tap; the whole page goes full screen so the note sheet
       still shows over the film. iPhone has none: there the room is a fixed layer over everything, edge to edge */
    const D = document.documentElement, fs = D.requestFullscreen || D.webkitRequestFullscreen;
    if (fs && !document.fullscreenElement && !document.webkitFullscreenElement && matchMedia('(pointer:coarse)').matches) {
      try { const r = fs.call(D, { navigationUI: 'hide' }); if (r && r.catch) r.catch(() => {}); vpFull = true; } catch (_) {}
    }
    requestAnimationFrame(() => requestAnimationFrame(() => vp.classList.add('on')));
    try { vpBack.focus({ preventScroll: true }); } catch (_) {}
    try { history.pushState({ film: id }, ''); vpPushed = true; } catch (_) { vpPushed = false; }
    document.addEventListener('keydown', vpKey, true);
  }
  /* v0.28: the player always says which cut is playing and how new it is (“Cut 5 · 12 minutes ago”), so a stale one is obvious */
  function vpLabel(p) {
    const u = stamp(p), c = cutOf(p);
    vp.querySelector('.vp-stage').innerHTML = ['Beta', p._v ? esc(p._v.label) : '', p._cut ? 'An earlier cut' : '', c ? 'Cut ' + c : '', u ? `<time data-ago="" datetime="${esc(u)}">${esc(when(u))}</time>` : ''].filter(Boolean).join(' · ');
  }
  /* a newer cut landed while this one is open: one quiet line offers it, nothing swaps under you */
  function vpFresh(p) {
    let l = vp.querySelector('.vp-fresh');
    if (!p) { if (l) l.remove(); return; }
    if (!l) { l = document.createElement('button'); l.type = 'button'; l.className = 'vp-fresh'; vp.appendChild(l); }
    const c = cutOf(p); l.innerHTML = `${c ? 'Cut ' + c : 'A new cut'} is ready · <b>Play it</b>`;
  }
  function vpSwap() {   // play the newest cut of the film that’s open, from the start
    const id = film.dataset.id, p = id && films[id]; if (!p) return;
    const q = cutV(p, verOf(p, film.dataset.v || undefined));
    film.src = q.video; film.dataset.v = q._v ? q._v.id : ''; film.poster = q.poster || ''; vpLabel(q); vpFresh(false); vpVer();
    vpAt.textContent = '0:00'; vpLen.textContent = q.length || '0:00'; scrub.value = 0; unpop(true);
    const go = film.play(); if (go && go.catch) go.catch(() => showPop(innerWidth / 2, innerHeight / 2));
  }
  vp.addEventListener('click', e => { if (e.target.closest('.vp-fresh')) { e.stopPropagation(); vpSwap(); } });
  /* after studio.json changes: the open player and project view catch up (the cards redraw themselves) */
  function catchUp() {
    const id = film.dataset.id;
    if (!vp.hidden && id && films[id]) {
      const q = cutV(films[id], verOf(films[id], film.dataset.v || undefined)), now = film.currentSrc || film.src;
      if (q.video && now && q.video !== now) {
        if (film.paused && !film.currentTime) vpSwap(); else vpFresh(q);   // not started yet: just load it; mid-watch: offer it
      } else vpFresh(false);
    }
    if (!sk.hidden && skId && items[skId]) {
      const p = items[skId], h = skCol.querySelector('.sk-hero'), html = heroHtml(p).trim();
      if (h) { const t = document.createElement('div'); t.innerHTML = html; const n = t.firstElementChild; if (n.outerHTML !== h.outerHTML.replace(' sk-swap', '')) h.replaceWith(n); }
      const vv = skCol.querySelector('.sk-vers'); if (vv) { const t = document.createElement('div'); t.innerHTML = versHtml(p).trim(); if (t.firstElementChild) vv.replaceWith(t.firstElementChild); }
    }
  }
  function closeFilm(fromHistory) {
    if (typeof cv !== 'undefined' && !cv.hidden) { cv.classList.remove('on'); vp.classList.remove('cv-open'); cv.hidden = true; }
    if (vp.hidden || vpClosing || noting) return;
    vpClosing = true;
    film.pause(); unpop(true);
    if (vpFull) { vpFull = false; const ex = document.exitFullscreen || document.webkitExitFullscreen; if ((document.fullscreenElement || document.webkitFullscreenElement) && ex) try { const r = ex.call(document); if (r && r.catch) r.catch(() => {}); } catch (_) {} }
    if (vp.style.transform) { vp.style.transform = 'translateY(60vh) scale(.92)'; vp.style.opacity = '0'; }   // a swipe carries it away
    vp.classList.remove('on');
    document.removeEventListener('keydown', vpKey, true);
    setTimeout(() => {
      vp.hidden = true; vpClosing = false;
      film.removeAttribute('src'); film.load();
      document.documentElement.classList.remove('vp-open'); setTimeout(() => { if (typeof watchArrivals === 'function') watchArrivals(); }, 400);
      if (musicWas && music) { musicWas = false; const r = music.play(); if (r && r.catch) r.catch(() => {}); }
      if (vpFocus && vpFocus.focus) try { vpFocus.focus({ preventScroll: true }); } catch (_) {}
    }, still.matches ? 10 : 380);
    if (vpPushed && !fromHistory) { vpPushed = false; history.back(); }
    vpPushed = false;
  }
  function vpKey(e) {
    if (noting || (window.MysticFeedback && MysticFeedback.isOpen()) || (window.VoiceCapture && VoiceCapture.isOpen && VoiceCapture.isOpen())
      || (!sk.hidden && +sk.style.zIndex > +vp.style.zIndex) || document.documentElement.classList.contains('mmg-on')) return;   // something is open over the film: its keys are its own
    if (e.key === 'Escape') { e.preventDefault(); const o = vp.querySelector('.vsel.open'); if (o) { vselOpen(o, false); return; } if (!pop.hidden) { unpop(); return; } closeFilm(); }
    else if ((e.key === ' ' || e.key === 'k') && !/^(BUTTON|INPUT)$/.test(e.target.tagName)) { e.preventDefault(); if (film.paused) play(); else { const r = film.getBoundingClientRect(); film.pause(); showPop(r.left + r.width / 2, r.top + r.height / 2); } }
  }
  vpBack.addEventListener('click', () => closeFilm());
  /* the note sheet sits on top of the film in history, so coming back to the film’s own entry isn’t a close */
  addEventListener('popstate', e => { if (!vp.hidden && !(e.state && e.state.film)) closeFilm(true); });

  /* tap the film: it pauses, and the two choices open from the spot the finger touched */
  function play() { unpop(); const r = film.play(); if (r && r.catch) r.catch(() => { if (!vp.hidden && film.paused) showPop(innerWidth / 2, innerHeight / 2); }); }
  function showPop(x, y) {
    const R = vp.getBoundingClientRect();
    tapRing.style.left = x - R.left + 'px'; tapRing.style.top = y - R.top + 'px';
    tapRing.classList.remove('on'); void tapRing.offsetWidth; tapRing.classList.add('on');
    pop.hidden = false; pop.classList.remove('on');
    const w = pop.offsetWidth, h = pop.offsetHeight, below = y - R.top + 18 + h < R.height - 24;
    const left = Math.max(12, Math.min(R.width - w - 12, x - R.left - w / 2));
    pop.style.left = left + 'px'; pop.style.top = (below ? y - R.top + 18 : y - R.top - 18 - h) + 'px';
    pop.style.setProperty('--ax', Math.max(14, Math.min(w - 14, x - R.left - left)) + 'px');   // the little pointer stays on the tap
    pop.classList.toggle('up', !below);
    pop.querySelector('[data-vp="resume"] span').textContent = film.ended ? 'Play again' : film.currentTime > 0.3 ? 'Resume' : 'Play';
    requestAnimationFrame(() => pop.classList.add('on'));
    vp.classList.add('paused');
  }
  /* ---------- v0.33: versions, one control for the card and the player (Mystic’s design). It always shows the version in use
     (“Popping words ▾”); a tap opens the list, each with its line and the current one marked; choosing one shows a play button
     beside it, and that tap is what plays it: from the beginning, at once. On the card, choosing also shows that version there
     (poster, line, cut) and is remembered (mm-studio-ver), so the card, the player and the project never disagree ---------- */
  const CHECKI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.5l4.2 4.2 8.8-9.4"/></svg>';
  function vselHtml(f, where) {
    const vs = versOf(f); if (!vs) return '';
    const cur = where === 'player' ? verOf(f, film.dataset.v || undefined) : verOf(f);
    return `<div class="vsel vsel-${where}" data-vsel="${esc(f.id)}" data-where="${where}">
      <button type="button" class="vsel-btn" aria-expanded="false" aria-haspopup="true"><span class="vsel-l">${esc(cur.label || cur.id)}</span><i class="vsel-car" aria-hidden="true"></i><span class="vsel-n">${vs.length} versions</span></button>
      <div class="vsel-menu" hidden><p class="vsel-k">Versions</p><ul role="listbox" aria-label="Versions">${vs.map(v => `<li class="vsel-row${v.id === cur.id ? ' cur' : ''}" data-v="${esc(v.id)}">
        <button type="button" class="vsel-opt" role="option" aria-selected="${v.id === cur.id}" data-vopt="${esc(v.id)}"><i class="vsel-ck">${CHECKI}</i><span><b>${esc(v.label || v.id)}</b>${v.id === cur.id && where === 'player' ? '<em>Playing</em>' : ''}${v.note ? `<small>${esc(plainStatus(v.note))}</small>` : ''}</span></button>
        <button type="button" class="vsel-play" data-vplay="${esc(v.id)}" aria-label="Play ${esc(v.label || v.id)} from the beginning" hidden>${PLAYI}</button></li>`).join('')}</ul></div></div>`;
  }
  function vpVer(intro) {   // the player’s control, and (every time a film with versions starts) a clear look at it for a moment
    const slot = vp.querySelector('.vp-ver'), f = films[film.dataset.id], h = f ? vselHtml(f, 'player') : '';
    slot.innerHTML = h; slot.hidden = !h;
    if (h) vp.style.setProperty('--vp-proj', (vp.querySelector('.vp-sketch').offsetWidth + 10) + 'px');
    if (h && intro) { vp.classList.add('vp-verintro'); awake(); clearTimeout(vpVer.t); vpVer.t = setTimeout(() => vp.classList.remove('vp-verintro'), 2500); }
  }
  function vselOpen(el, open) {
    const m = el.querySelector('.vsel-menu'), b = el.querySelector('.vsel-btn'); open = open == null ? m.hidden : open;
    m.hidden = !open; el.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open));
    if (!open) el.querySelectorAll('.vsel-row').forEach(r => { r.classList.remove('chosen'); r.querySelector('.vsel-play').hidden = true; });
    if (el.closest('.vp')) awake();
  }
  function vselChoose(el, vid) {
    el.querySelectorAll('.vsel-row').forEach(r => { const on = r.dataset.v === vid; r.classList.toggle('chosen', on); r.querySelector('.vsel-opt').setAttribute('aria-selected', String(on)); r.querySelector('.vsel-play').hidden = !on; });
    if (el.dataset.where === 'card') { const id = el.dataset.vsel; pickVer(id, vid); cardVer(id); }
  }
  function cardVer(id) {   // the card shows the chosen version: its poster (a crossfade), its line, its cut; the picker’s label follows
    const c = document.querySelector(`#flight-list .card[data-id="${CSS.escape(id)}"]`), f = films[id]; if (!c || !f) return;
    const q = cutV(f, verOf(f)), img = c.querySelector('.poster img');
    if (img && q.poster && img.getAttribute('src') !== q.poster) {
      const n = img.cloneNode(); n.src = q.poster; n.removeAttribute('fetchpriority'); n.classList.add('vsel-in'); img.after(n);
      const done = () => { img.remove(); n.classList.remove('vsel-in'); };
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) done(); else { requestAnimationFrame(() => n.classList.add('on')); setTimeout(done, 480); }
    }
    const w = c.querySelector('.c-what'); if (w) w.textContent = latestOf(q);
    const m = c.querySelector('.c-meta'); if (m) m.innerHTML = metaHtml(q);
    const x = c.querySelector('.c-more'); if (x && !x.hidden) x.querySelector('.c-more-in').innerHTML = moreHtml(q);
    const len = c.querySelector('.poster .length'); if (len && q.length) len.textContent = q.length;
    c.querySelectorAll('.vsel').forEach(el => { const v = verOf(f); el.querySelector('.vsel-l').textContent = v.label || v.id;
      el.querySelectorAll('.vsel-row').forEach(r => r.classList.toggle('cur', r.dataset.v === v.id)); });
  }
  /* the intentional switch in the player: stop this one, load the chosen one, play it from the start, say which it is at once */
  function playVer(vid) {
    const id = film.dataset.id, f = films[id], v = f && verOf(f, vid); if (!v) return;
    const q = cutV(f, v); pickVer(id, v.id);
    film.pause(); unpop(true); vpFresh(false);
    film.src = q.video; film.dataset.v = v.id; film.poster = q.poster || ''; film.load();
    vpLabel(q); vpVer(true); cardVer(id);
    vpAt.textContent = '0:00'; vpLen.textContent = q.length || '0:00'; scrub.value = 0;
    const again = () => { if (film.dataset.v !== v.id || !film.paused || vp.hidden) return; const r = film.play(); if (r && r.catch) r.catch(() => showPop(innerWidth / 2, innerHeight / 2)); };
    const r = film.play();   // inside the tap, so the phone lets it play; if it can’t yet, once it’s loaded
    if (r && r.catch) r.catch(() => film.addEventListener('canplay', again, { once: true }));
    if (!sk.hidden && skId && filmOf(items[skId]) === id) {   // the project view underneath follows
      skCol.querySelectorAll('.sk-vers [data-sk="ver"]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.v === v.id)));
      const h = skCol.querySelector('.sk-hero'); if (h) { const d = document.createElement('div'); d.innerHTML = heroHtml(items[skId]).trim(); h.replaceWith(d.firstElementChild); }
    }
  }
  document.addEventListener('click', e => {
    const el = e.target.closest('.vsel'); if (!el) { document.querySelectorAll('.vsel.open').forEach(o => vselOpen(o, false)); return; }
    e.stopPropagation();
    if (e.target.closest('.vsel-btn')) return vselOpen(el);
    const o = e.target.closest('[data-vopt]'); if (o) return vselChoose(el, o.dataset.vopt);
    const pl = e.target.closest('[data-vplay]'); if (!pl) return;
    vselOpen(el, false);
    if (el.dataset.where === 'player') return playVer(pl.dataset.vplay);
    pickVer(el.dataset.vsel, pl.dataset.vplay); openFilm(el.dataset.vsel, 0, pl.dataset.vplay);
  }, true);
  function unpop(now) { pop.classList.remove('on'); vp.classList.remove('paused'); tapRing.classList.remove('on'); if (now) pop.hidden = true; else setTimeout(() => { if (!pop.classList.contains('on')) pop.hidden = true; }, 220); }
  let tapAt = null;
  film.addEventListener('click', e => {
    if (swiped) { swiped = false; return; }
    if (film.paused) { if (!pop.hidden && pop.classList.contains('on')) return play(); film.pause(); return showPop(e.clientX, e.clientY); }
    film.pause(); showPop(e.clientX, e.clientY);
  });
  pop.addEventListener('click', e => {
    const b = e.target.closest('[data-vp]'); if (!b) return;
    if (b.dataset.vp === 'resume') { if (film.ended) film.currentTime = 0; return play(); }
    note();
  });
  /* start again: from the top, playing */
  vp.querySelector('.vp-restart').addEventListener('click', () => { try { film.currentTime = 0; } catch (_) {} play(); });
  /* back 5 or 15 seconds (Mystic’s note): stays paused if it was, so he can find the moment and leave a note */
  vp.querySelectorAll('.vp-skip').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); try { film.currentTime = Math.max(0, film.currentTime - +b.dataset.back); } catch (_) {} }));
  film.addEventListener('play', () => unpop());
  film.addEventListener('ended', () => { if (!vp.hidden && !noting) showPop(innerWidth / 2, innerHeight / 2); });

  /* swipe down to close: the room follows your finger, then lets go */
  let sy = null, sx = 0, dy = 0, swiped = false;
  vp.addEventListener('touchstart', e => {
    if (e.touches.length !== 1 || e.target.closest('.vp-foot,.vp-pop,.vp-bar,.cv,.vp-cvp,.vp-ver')) { sy = null; return; }
    const t = e.touches[0]; sy = t.clientY; sx = t.clientX; dy = 0; vp.style.transition = 'none';
  }, { passive: true });
  vp.addEventListener('touchmove', e => {
    if (sy == null) return;
    const t = e.touches[0]; dy = Math.max(0, t.clientY - sy);
    if (Math.abs(t.clientX - sx) > dy * 1.5 && dy < 20) { sy = null; vp.style.transform = ''; return; }
    vp.style.transform = `translateY(${dy}px) scale(${1 - Math.min(dy, 400) / 4000})`;
    vp.style.opacity = String(1 - Math.min(dy, 500) / 900);
  }, { passive: true });
  vp.addEventListener('touchend', () => {
    if (sy == null) return; sy = null; vp.style.transition = '';
    swiped = dy > 12;
    if (dy > 110) closeFilm(); else { vp.style.transform = ''; vp.style.opacity = ''; }
    setTimeout(() => { swiped = false; }, 400);
  });

  /* where it is: a hairline you can drag */
  const clock = t => { t = Math.max(0, Math.floor(t || 0)); const h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, s = String(t % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`; };
  let dragging = false;
  const tick = () => { vpAt.textContent = clock(film.currentTime); if (film.duration) { vpLen.textContent = clock(film.duration); if (!dragging) scrub.value = Math.round(film.currentTime / film.duration * 1000); } scrub.style.setProperty('--p', scrub.value / 10 + '%'); };
  ['timeupdate', 'seeked', 'loadedmetadata'].forEach(ev => film.addEventListener(ev, tick));
  film.addEventListener('loadedmetadata', () => cvPaint());
  /* watched: a fifth of the cut actually played (not skipped through) */
  film.addEventListener('timeupdate', () => {
    const id = film.dataset.id, d = film.duration; if (!id || !d || !isFinite(d)) return;
    let t = 0; for (let i = 0; i < film.played.length; i++) t += film.played.end(i) - film.played.start(i);
    if (t / d >= 0.2) markWatched(id, film.currentSrc || film.src);
  });
  scrub.addEventListener('input', () => { dragging = true; if (film.duration) film.currentTime = scrub.value / 1000 * film.duration; tick(); });
  scrub.addEventListener('change', () => { dragging = false; });

  /* ---------- a note at the moment it’s about: straight into speaking, then Send ---------- */
  function note() {
    const p = films[film.dataset.id]; if (!p || !window.MysticFeedback || noting) return;
    const t = film.currentTime || 0, at = clock(t);
    film.pause(); noting = true; unpop(true);
    vp.classList.add('noting');   // the frame stays, the controls step away: the sheet floats over where they were
    const v = film.dataset.v && verOf(p, film.dataset.v), oc = film.dataset.cut;
    sheet({ kind: 'note', about: `${p.title}${v ? ' (' + v.label + ')' : oc ? ' (cut ' + oc + ')' : ''} at ${at}`, talk: true, fields: { at, seconds: Math.floor(t), film: p.id, film_version: v ? v.id : oc ? 'cut-' + oc : '' }, sentLine: `Note sent at ${at}`,
      onClose: sent => {
        noting = false; vp.classList.remove('noting');
        if (vp.hidden) return;
        try { if (Math.abs(film.currentTime - t) > 0.25) film.currentTime = t; } catch (_) {}
        tick();
        if (sent) loadCollab();
        if (sent) return play();   // sent: straight back into the film, nothing in the way (a small line says it went)
        film.pause(); showPop(innerWidth / 2, innerHeight / 2);   // not sent: back where they were, paused, with Resume
      } });
  }

  /* the controls step back while the film plays, and come back on any tap, move or key */
  let idleT = null;
  const verOpen = () => !!vp.querySelector('.vsel.open');
  const awake = () => { vp.classList.remove('idle'); clearTimeout(idleT); if (!film.paused && !noting) idleT = setTimeout(() => { if (!film.paused && !noting && !vp.hidden && !verOpen()) vp.classList.add('idle'); else if (verOpen()) awake(); }, 2600); };
  ['play', 'pause', 'seeked'].forEach(ev => film.addEventListener(ev, awake));
  ['pointerdown', 'pointermove', 'keydown', 'touchstart'].forEach(ev => vp.addEventListener(ev, awake, { passive: true }));

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-play]');
    if (b) { e.preventDefault(); openFilm(b.dataset.play); }
  });

  /* ---------- feedback: the one shared sheet (/stage/feedback), in the studio’s own quiet skin ---------- */
  /* the version lives in one place: the stage drawer’s data-version (read late, since that script comes last) */
  const ver = () => (document.querySelector('script[data-project][data-version]') || { dataset: {} }).dataset.version || '';
  document.addEventListener('DOMContentLoaded', () => { const f = $('.foot .ver'); if (f && ver()) f.textContent = 'Mystic Studios ' + ver(); });
  /* every sheet in the studio: kept in Supabase (keepNote), quiet (a small line, not a thank-you page) */
  /* v0.29: a voice note (when dictation can’t have the mic) goes to the private uploads bucket, and the note points at it */
  async function upAudio(v) {
    const t = await freshToken(), x = session(), uid = x && x.user && x.user.id; if (!t || !uid) throw new Error('no session');
    const ext = /mp4|m4a|aac/.test(v.type) ? 'm4a' : /ogg/.test(v.type) ? 'ogg' : 'webm', path = `in/${uid}/note-${Date.now()}.${ext}`;
    const r = await fetch('https://gnxytgyakfpplgbwnbij.supabase.co/storage/v1/object/uploads/' + path, { method: 'POST', headers: { apikey: SB_KEY, Authorization: 'Bearer ' + t, 'Content-Type': v.type.split(';')[0] || 'audio/mp4' }, body: v.blob });
    if (!r.ok) throw new Error('upload ' + r.status); return path;
  }
  const sheet = o => window.MysticFeedback && MysticFeedback.open(Object.assign({ skin: 'studio', project: 'Mystic Studios', version: ver(), quiet: true, audio: canUpload(),
    save: async pl => { const audio = pl.voiceNote ? await upAudio(pl.voiceNote) : null;
      return keepNote({ kind: o.kind || 'thought', film: pl.film || null, seconds: pl.seconds != null ? +pl.seconds : null, about: pl.about || null, message: pl.message, name: pl.name || null, film_version: pl.film_version || null, parent_id: pl.parent_id || null, audio }); } }, o));
  const thought = about => sheet({ about: about || '' });
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-thought]');
    if (t) thought(t.dataset.thought);
    if (e.target.closest('[data-request]')) startNew();
    if (e.target.closest('[data-menu]')) { e.preventDefault(); return openMenu(); }
  });
  /* the stage drawer’s Share a thought opens this same sheet (one way in); onClose hands back to whatever opened it */
  window.StageFeedback = { open: o => sheet({ about: (o && o.about) || '', onClose: o && o.onClose }) };

  /* ---------- the sketch (v0.10): one calm page per project, video or grounded project. The brief, where it is on the way to release
     (Clarify → Visualize → Feel → Follow → Enjoy), a way into the video when there is one, and two quiet actions.
     Reached from a Grounded card, and from the player’s “Sketch”. It sits in history, so Back (and the browser’s back) returns. ---------- */
  let Z = 120;   // whichever layer opened last is on top (the film over a sketch, or a sketch over the film)
  const front = el => { el.style.zIndex = String(++Z); };
  const sk = document.createElement('div');
  sk.className = 'sk'; sk.hidden = true;
  sk.setAttribute('role', 'dialog'); sk.setAttribute('aria-modal', 'true'); sk.setAttribute('aria-labelledby', 'sk-title');
  sk.innerHTML = `
    <div class="sk-bar"><button type="button" class="vp-back sk-back" data-sk="back" aria-label="Back"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg>Back</button><p class="sk-lbl">Project</p></div>
    <div class="sk-scroll"><article class="sk-col"></article></div>`;
  document.body.appendChild(sk);
  const skCol = sk.querySelector('.sk-col');
  let skId = null, skFocus = null, skPushed = false;
  function where(step) {
    const n = Math.max(0, STEPS.indexOf(step || STEPS[0])), last = STEPS.length - 1;
    const bars = STEPS.map((s, i) => `<li class="${i < n ? 'done' : i === n ? 'now' : ''}"${i === n ? ' aria-current="step"' : ''}><i></i><span>${esc(s)}</span></li>`).join('');
    const line = (n >= last ? 'Out in the world. ' : `Step ${n + 1} of ${STEPS.length}. `) + `Every project moves through these five, from getting clear on it (${esc(STEPS[0])}) to it being out in the world (${esc(STEPS[last])}).`;
    return `<section class="sk-where" aria-labelledby="sk-where-t"><h3 id="sk-where-t">Where it is</h3><ol class="sk-steps">${bars}</ol><p class="sk-note">${line}</p></section>`;
  }
  function heroHtml(p) {
    const fid = filmOf(p), f = fid ? cutV(films[fid], verOf(films[fid])) : null;
    const poster = (f && f._v && f.poster) || p.poster || (f && f.poster) || SKIES[0];
    const status = (f && f.status) || p.status || '', upd = (f && f.updated) || p.updated;
    return f ? `<button type="button" class="sk-hero" data-sk="watch" aria-label="Watch ${esc(f.title || p.title)}${f.length ? ', ' + esc(f.length) : ''}">
        <img src="${esc(poster)}" alt="${esc(p.alt || f.alt || '')}" width="720" height="900" decoding="async"><span class="sk-play" aria-hidden="true">${PLAYI}</span>
        <span class="sk-cap"><b>Watch now${cutOf(f) ? ` · Cut ${cutOf(f)}` : ''}${f.length ? ` <small>${esc(f.length)}</small>` : ''}${watched(f) ? '' : '<span class="unseen">New</span>'}</b>${status && plainStatus(status) ? `<span>${esc(plainStatus(status))}</span>` : ''}${upd ? `<time${recent(upd) ? ' class="fresh"' : ''} datetime="${esc(upd)}" data-ago="Updated ">Updated ${esc(when(upd))}</time>` : ''}</span></button>`
      : `<figure class="sk-hero sk-still"><img src="${esc(poster)}" alt="${esc(p.alt || '')}" width="720" height="900" decoding="async">
        <figcaption class="sk-cap"><span>${esc(p.first || `No video yet. It’s at ${p.step || STEPS[0]}, the first words and pictures come next.`)}</span></figcaption></figure>`;
  }
  /* v0.28: a film with two versions: a quiet switch above the video, and “Which do you prefer?” under it */
  function versHtml(p) {
    const fid = filmOf(p), f = fid && films[fid], vs = versOf(f); if (!vs) return '';
    const cur = verOf(f).id;
    return `<div class="sk-vers" role="group" aria-label="Versions">${vs.map((v, i) => `<button type="button" data-sk="ver" data-v="${esc(v.id)}" aria-pressed="${v.id === cur}"><i>${String.fromCharCode(65 + i)}</i>${esc(v.label || 'Version ' + String.fromCharCode(65 + i))}${watched(cutV(f, v)) ? '' : '<span class="unseen-dot" aria-label="new"></span>'}</button>`).join('')}</div>`;
  }
  function preferHtml(p) {
    const fid = filmOf(p), f = fid && films[fid], vs = versOf(f); if (!vs) return '';
    const mine = PREF[fid], v = mine && vs.find(x => x.id === mine);
    return `<section class="sk-pref"><h3>Which do you prefer?</h3>
      <div class="sk-pref-c">${vs.map(x => `<button type="button" data-sk="prefer" data-v="${esc(x.id)}" aria-pressed="${x.id === mine}">${esc(x.label || x.id)}</button>`).join('')}</div>
      ${v ? `<p class="sk-pref-l">Thanks. You prefer ${esc(v.label || v.id)}.<button type="button" data-sk="why">Add a note about why</button></p>` : ''}</section>`;
  }
  /* the choice itself is kept at once (kind 'preference'); a note about why is optional, through the usual note sheet */
  function prefer(p, vid) {
    const fid = filmOf(p), f = films[fid], v = verOf(f, vid); if (!v || PREF[fid] === vid) return;
    PREF[fid] = vid; try { localStorage.setItem('mm-studio-pref', JSON.stringify(PREF)); } catch (_) {}
    const box = skCol.querySelector('.sk-pref'); if (box) { const t = document.createElement('div'); t.innerHTML = preferHtml(p).trim(); box.replaceWith(t.firstElementChild); }
    if (document.documentElement.dataset.mfbPreview) return;   // a preview sends nothing
    keepNote({ kind: 'preference', film: fid, film_version: vid, about: `${p.title}: which version`, message: `Prefers “${v.label || v.id}”`, name: known().name || null })
      .then(notify => { if (notify) fetch(FORM, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ _subject: 'Mystic Studios: a preference on ' + p.title, about: p.title, message: `Prefers “${v.label || v.id}”`, name: known().name || '' }) }).catch(() => {}); })
      .then(() => { if (skId === p.id) notesFor(p.id); }, () => {});
  }
  let PREF = {}; try { PREF = JSON.parse(localStorage.getItem('mm-studio-pref') || '{}') || {}; } catch (_) {}
  function sketchHtml(p) {
    const fid = filmOf(p), f = fid ? films[fid] : null, kicker = p.kicker || (f ? 'A video' : 'A project');
    const brief = p.brief || p.line || '', hero = versHtml(p) + heroHtml(p) + preferHtml(p);
    return `${hero}<p class="sk-kicker">${esc(kicker)}</p><h2 id="sk-title">${esc(p.title)}</h2>${brief ? `<p class="sk-brief">${esc(brief)}</p>` : ''}
      <section class="sk-now" aria-live="polite" hidden></section>
      ${where(p.step)}${p.next ? `<p class="sk-next"><b>Next</b> ${esc(p.next)}</p>` : ''}
      <div class="sk-acts"><button type="button" data-sk="note">Leave a note</button><button type="button" data-sk="idea">Add an idea</button></div>
      <section class="sk-co" aria-live="polite" hidden></section>
      <section class="sk-notes" aria-live="polite" hidden></section>`;
  }
  function openSketch(id, o = {}) {
    const p = items[id]; if (!p) return;
    if (!sk.hidden && skId === id) return;
    if (sk.hidden) skFocus = document.activeElement;
    skId = id; skCol.innerHTML = sketchHtml(p); sk.querySelector('.sk-scroll').scrollTop = 0; notesFor(id); coSketch(id, true); renderNow(id); seen(id);
    front(sk); sk.hidden = false;
    document.documentElement.classList.add('sk-open');
    setTimeout(() => { if (!sk.hidden) document.documentElement.classList.add('sk-lock'); }, 360);   // the page behind locks once the project is open (no relayout mid-motion)
    if (o.from) rise(o.from);
    requestAnimationFrame(() => requestAnimationFrame(() => sk.classList.add('on')));
    try { sk.querySelector('.sk-back').focus({ preventScroll: true }); } catch (_) {}
    if (o.push !== false) { try { history.pushState({ sketch: id, film: o.film || undefined }, ''); skPushed = true; } catch (_) { skPushed = false; } }
    else skPushed = true;   // a reload on a sketch: its history entry is already there
  }
  /* the poster grows from its card into the hero (one motion), then the words settle in. Reduced motion: the plain fade */
  const EASE = 'cubic-bezier(.2,.7,.2,1)';
  function rise(src) {
    const hero = skCol.querySelector('.sk-hero img'); if (!src || !hero || still.matches || !hero.animate) return;
    const a = src.getBoundingClientRect(), b = hero.getBoundingClientRect();
    if (!a.width || a.bottom < 0 || a.top > innerHeight || !b.width) return;
    const ghost = src.cloneNode(); ghost.removeAttribute('loading'); ghost.className = 'sk-ghost';
    Object.assign(ghost.style, { left: b.left + 'px', top: b.top + 'px', width: b.width + 'px', height: b.height + 'px' });
    document.body.appendChild(ghost); front(ghost);
    hero.style.visibility = 'hidden';
    const rest = [...skCol.children].filter(c => !c.classList.contains('sk-hero'));
    rest.forEach(c => { c.style.opacity = '0'; });
    const sx = a.width / b.width, sy = a.height / b.height;
    ghost.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${sx},${sy})` }, { transform: 'none' }],
      { duration: 340, easing: EASE }).onfinish = () => {
      hero.style.visibility = ''; ghost.remove();
      rest.forEach(c => { c.style.opacity = ''; c.animate && c.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: EASE }); });
    };
  }
  /* closing is the open in reverse: the hero shrinks back into its card while the page fades away (when that card is in view) */
  let skFrom = null;
  function fall(id) {
    const hero = skCol.querySelector('.sk-hero img'), card = document.querySelector(`[data-sketch="${CSS.escape(id)}"] img`);
    if (!hero || !card || still.matches || !hero.animate) return;
    const a = hero.getBoundingClientRect(), b = card.getBoundingClientRect();
    if (!a.width || !b.width || a.bottom < 0 || a.top > innerHeight || b.bottom < 0 || b.top > innerHeight) return;
    const ghost = hero.cloneNode(); ghost.className = 'sk-ghost';
    Object.assign(ghost.style, { left: b.left + 'px', top: b.top + 'px', width: b.width + 'px', height: b.height + 'px', borderRadius: '10px' });
    document.body.appendChild(ghost); front(ghost); hero.style.visibility = 'hidden'; card.style.visibility = 'hidden';
    ghost.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})` }, { transform: 'none' }],
      { duration: 300, easing: EASE }).onfinish = () => { card.style.visibility = ''; ghost.remove(); };
  }
  function closeSketch(fromHistory) {
    if (sk.hidden) return;
    if (skFrom && skFrom === skId) fall(skId);
    setTimeout(() => { if (typeof watchArrivals === 'function') watchArrivals(); }, 400);
    skFrom = null;
    sk.classList.remove('on'); skId = null;
    setTimeout(() => {
      if (skId) return;   // reopened meanwhile
      sk.hidden = true; document.documentElement.classList.remove('sk-open', 'sk-lock');
      if (skFocus && skFocus.focus && document.contains(skFocus)) try { skFocus.focus({ preventScroll: true }); } catch (_) {}
    }, still.matches ? 10 : 260);
    if (skPushed && !fromHistory) { skPushed = false; history.back(); }
    skPushed = false;
  }
  function reopenSketch() { const st = history.state; if (st && st.sketch && items[st.sketch]) openSketch(st.sketch, { push: false }); }
  addEventListener('popstate', e => {
    const st = e.state || {};
    if (st.mfb) return;   // the note sheet’s own entry
    if (st.sketch && items[st.sketch]) { if (skId !== st.sketch) openSketch(st.sketch, { push: false }); return; }
    closeSketch(true);
  });
  sk.addEventListener('click', e => {
    const b = e.target.closest('[data-sk]'); if (!b) return;
    const act = b.dataset.sk, p = items[skId]; if (!p && act !== 'back') return;
    if (act === 'back') return closeSketch();
    if (act === 'watch') {
      const fid = filmOf(p); if (!fid) return;
      const v = verOf(films[fid]), same = (!v || film.dataset.v === v.id) && (film.currentSrc || film.src) === cutV(films[fid], v).video;
      if (!vp.hidden && film.dataset.id === fid && same) return closeSketch();   // came from this film: back to it
      if (!vp.hidden) { closeFilm(); return setTimeout(() => openFilm(fid), 450); }   // the other version: the player starts again with it
      return openFilm(fid);
    }
    if (act === 'ver') {   // swap which version plays: the switch and the video change in place
      const fid = filmOf(p); pickVer(fid, b.dataset.v);
      skCol.querySelectorAll('.sk-vers [data-sk="ver"]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      const h = skCol.querySelector('.sk-hero'); if (h) { const t = document.createElement('div'); t.innerHTML = heroHtml(p).trim(); const n = t.firstElementChild; n.classList.add('sk-swap'); h.replaceWith(n); }
      return;
    }
    if (act === 'prefer') return prefer(p, b.dataset.v);
    if (act === 'why') { const fid = filmOf(p), f = films[fid], v = verOf(f, PREF[fid]);
      return sheet({ kind: 'preference', about: `${p.title} · prefers ${v.label || v.id}`, prompt: 'What makes it the one?', fields: { film: fid, film_version: v.id },
        onClose: sent => { if (sent && skId === p.id) notesFor(p.id); } }); }
    if (act === 'note' || act === 'idea') return sheet({ kind: act, about: `${p.title} · ${act}`, fields: { film: filmOf(p) || p.id },
      prompt: act === 'idea' ? 'What’s your idea for it?' : '', onClose: sent => { if (sent && skId === p.id) notesFor(p.id); if (sent) loadCollab(); } });
    if (act === 'at') { const at = +b.dataset.at || 0, fid = filmOf(p); if (!fid) return; if (!vp.hidden && film.dataset.id === fid) { closeSketch(); try { film.currentTime = at; } catch (_) {} return play(); } return openFilm(fid, at); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !sk.hidden && !(window.MysticFeedback && MysticFeedback.isOpen()) && (vp.hidden || +sk.style.zIndex > +vp.style.zIndex)) { e.preventDefault(); e.stopImmediatePropagation(); closeSketch(); } }, true);
  document.addEventListener('click', e => {
    const c = e.target.closest('[data-sketch]'); if (c) { skFrom = c.dataset.sketch; return openSketch(c.dataset.sketch, { from: c.querySelector('img') }); }
    if (e.target.closest('[data-vp-sketch]') && film.dataset.id) { film.pause(); openSketch(film.dataset.id, { film: film.dataset.id }); }
  });

  /* ---------- a tap on a sheet’s backdrop only closes the sheet ----------
     As the sheet fades, a second tap used to land on whatever was underneath (the View as pill, whose ✕ reloads the page, or the
     logo, a link home). For a moment after a backdrop tap, taps outside the sheet do nothing. */
  let guard = 0;
  addEventListener('click', e => {
    const t = e.target;
    if (t.closest && t.closest('.mfb-shade')) { guard = performance.now() + 700; return; }
    if (performance.now() < guard && !(t.closest && t.closest('.mfb-box'))) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);

  /* ---------- comets people start: Supabase (supabase/045_studio_comets.sql) and this device ---------- */
  const SB = 'https://gnxytgyakfpplgbwnbij.supabase.co/rest/v1/studio_comets', SB_KEY = 'sb_publishable_ZCNNbOQYQL9xx_wuzZUciA_BW7q6IH3';
  const MINE = 'mm-studio-comets';
  function localComets() { try { const a = JSON.parse(localStorage.getItem(MINE) || '[]'); return Array.isArray(a) ? a : []; } catch (_) { return []; } }
  function token() {   // the app’s own session on this origin, if it’s still fresh
    try {
      const s = JSON.parse(localStorage.getItem('sb-gnxytgyakfpplgbwnbij-auth-token') || 'null'), x = s && (s.currentSession || s);
      return x && x.access_token && (x.expires_at || 0) * 1000 > Date.now() + 60000 ? x : null;
    } catch (_) { return null; }
  }
  const sbHead = () => { const t = token(); return { apikey: SB_KEY, Authorization: 'Bearer ' + (t ? t.access_token : SB_KEY), 'Content-Type': 'application/json' }; };
  /* ---------- notes (v0.16): every note and thought is kept in Supabase (supabase/046_studio_notes.sql), where only Mystic can read
     them. Formspree (50 a month) is only a heads-up about notes from other people: Mystic’s own never email him. ---------- */
  const NOTES = 'https://gnxytgyakfpplgbwnbij.supabase.co/rest/v1/studio_notes', MYSTIC = '23b62bbe-f34e-4366-9b51-f272dde27dc3';
  function who() {   // the signed-in person on this device, fresh or not (it’s only used to tell whether it’s Mystic)
    try { const s = JSON.parse(localStorage.getItem('sb-gnxytgyakfpplgbwnbij-auth-token') || 'null'), x = s && (s.currentSession || s); return (x && x.user && x.user.id) || ''; } catch (_) { return ''; }
  }
  function isMystic() {
    const id = who(); if (!id) return false; if (id === MYSTIC) return true;
    try { const p = JSON.parse(localStorage.getItem('mm-stage-pass') || 'null'); return !!(p && p.admin && p.uid === id); } catch (_) { return false; }
  }
  function device() {   // a random id kept on this device, to tell one person’s notes apart; nothing personal
    try { let d = localStorage.getItem('mm-studio-device'); if (!d) { d = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2)); localStorage.setItem('mm-studio-device', d); } return d; } catch (_) { return null; }
  }
  /* resolves true when Mystic should also hear about it by email (someone else’s note), false for his own */
  function keepNote(row) {
    const body = JSON.stringify(Object.assign({ page: location.href.slice(0, 500), version: ver() || null, came_from: document.documentElement.dataset.mfbFrom || null, device: device() }, row));
    const post = h => fetch(NOTES, { method: 'POST', headers: Object.assign(h, { Prefer: 'return=minimal' }), body });
    return post(sbHead())
      .then(r => r.ok || !token() ? r : post({ apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, 'Content-Type': 'application/json' }))   // a stale session: as a guest
      .then(r => { if (!r.ok) throw new Error(r.status); return !isMystic(); });
  }
  /* the notes on a sketch, for Mystic only (the table lets no one else read it) */
  const fmtAgo = iso => (window.StageTime ? StageTime.ago(iso) : '');
  function notesFor(id) {
    const box = skCol.querySelector('.sk-notes'); if (!box) return;
    if (!isMystic() || !token() || (sessionStorage.getItem('mm-view-as') || 'mystic') !== 'mystic') { box.hidden = true; return; }
    const p = items[id] || {}, ids = [...new Set([id, filmOf(p)].filter(Boolean))];
    fetch(NOTES + '?select=at,seconds,message,name,is_mystic,kind,came_from,film_version,device,user_id,audio&film=in.(' + ids.map(encodeURIComponent).join(',') + ')&order=at.desc&limit=60', { headers: sbHead() })
      .then(r => r.ok ? r.json() : []).then(a => {
        if (skId !== id || !Array.isArray(a)) return;
        box.hidden = false;
        /* notes from before the latest cut went into it: a quiet line separates them from the ones on this cut */
        const cut = (films[filmOf(p)] || p).updated, cutT = cut ? new Date(cut).getTime() : 0; let split = false;
        /* versions: a tiny tally of who prefers which (each person’s latest choice), for Mystic only */
        const f = films[filmOf(p)], vs = versOf(f), lab = id => { const v = vs && vs.find(x => x.id === id); return v ? v.label || v.id : ''; };
        let tally = '';
        if (vs) { const last = {}; a.filter(n => n.kind === 'preference' && /^Prefers “/.test(n.message || '')).forEach(n => { const k = n.user_id || n.device || n.at; if (!(k in last)) last[k] = n.film_version; });
          const c = {}; Object.values(last).forEach(v => { c[v] = (c[v] || 0) + 1; });
          if (Object.keys(c).length) tally = `<p class="sk-tally">Preferred: ${vs.map(v => `${esc(v.label || v.id)} <b>${c[v.id] || 0}</b>`).join(' · ')}</p>`; }
        box.innerHTML = `<h3>Notes <small>${a.length ? a.length : ''}</small></h3>` + tally + (a.length ? `<ol>${a.map(n => {
          const before = cutT && new Date(n.at).getTime() < cutT, rule = before && !split ? (split = true, `<li class="sk-cut">Before this cut, <time data-ago="" datetime="${esc(cut)}">${esc(fmtAgo(cut))}</time></li>`) : '';
          const by = n.is_mystic ? 'You' : n.name || (n.came_from === 'friend-link' ? 'A friend' : 'Someone');
          const at = n.seconds != null && filmOf(p) ? `<button type="button" class="sk-at" data-sk="at" data-at="${+n.seconds}" aria-label="Watch from ${clock(n.seconds)}">${clock(n.seconds)}</button>` : '';
          return `${rule}<li class="${before ? 'sk-old' : ''}">${at}<p>${esc(n.message)}</p>${n.audio ? `<audio class="sk-audio" controls preload="none" data-path="${esc(n.audio)}"></audio>` : ''}<small>${esc(by)}${n.kind === 'idea' ? ' · idea' : ''}${n.film_version && lab(n.film_version) ? ' · ' + esc(lab(n.film_version)) : ''} · <time data-ago="" datetime="${esc(n.at)}">${esc(fmtAgo(n.at))}</time></small></li>`;
        }).join('')}</ol>` : '<p class="sk-none">No notes yet.</p>');
        const au = [...box.querySelectorAll('audio[data-path]')];   // voice notes: links that work for six hours, for Mystic only
        if (au.length) fetch('https://gnxytgyakfpplgbwnbij.supabase.co/storage/v1/object/sign/uploads', { method: 'POST', headers: sbHead(), body: JSON.stringify({ expiresIn: 21600, paths: au.map(x => x.dataset.path) }) })
          .then(r => r.ok ? r.json() : []).then(l => (Array.isArray(l) ? l : []).forEach(x => { const m = au.find(a => a.dataset.path === x.path); if (m && x.signedURL) m.src = 'https://gnxytgyakfpplgbwnbij.supabase.co/storage/v1' + x.signedURL; })).catch(() => {});
      }).catch(() => {});
  }

  /* ---------- v0.35: people on a project, and the conversation they share (supabase/053_studio_collab.sql). Mystic tags stage
     members onto a film or project; he and everyone tagged on it see the notes any of them leave there, and reply to each other
     (a reply keeps the moment of the note it answers). The database decides who reads what; the page only draws it. Cards show
     who it’s with and how many notes are new; the player marks the notes on the scrubber, and a quiet “3 notes” opens them. ---------- */
  const CO_RPC = 'https://gnxytgyakfpplgbwnbij.supabase.co/rest/v1/rpc/studio_collab_people', COLLAB = 'https://gnxytgyakfpplgbwnbij.supabase.co/rest/v1/studio_collab';
  let CO = {}, SN = {}, coGen = 0;
  const viewNow = () => { try { return sessionStorage.getItem('mm-view-as') || 'mystic'; } catch (_) { return 'mystic'; } };
  const coPreview = () => isMystic() && viewNow() === 'collab';   // Mystic, viewing as someone tagged on a project
  const coMystic = () => isMystic() && viewNow() === 'mystic';
  const coKey = fid => filmOf(items[fid]) || fid;
  function meOn(fid) { const a = CO[coKey(fid)]; if (!a || !a.length) return false; return isMystic() ? coMystic() || coPreview() : a.some(u => u.user_id === who()); }
  const selfId = fid => coPreview() ? ((CO[coKey(fid)] || [])[0] || {}).user_id : who();
  function author(n, fid) {
    if (n.is_mystic) return { name: 'Mystic', self: coMystic() };
    const u = (CO[coKey(fid)] || []).find(x => x.user_id === n.user_id);
    return { name: (u && u.name) || 'A friend', self: !!n.user_id && n.user_id === selfId(fid) };
  }
  function withLine(fid) {   // “With you: Mystic, Israel” (everyone on it but you)
    const a = CO[coKey(fid)] || [], me = selfId(fid);
    const names = (coMystic() ? [] : ['Mystic']).concat(a.filter(u => coMystic() || u.user_id !== me).map(u => u.name));
    return names.length ? 'With you: ' + names.join(', ') : '';
  }
  let CVSEEN = {}; try { CVSEEN = JSON.parse(localStorage.getItem('mm-studio-cv-seen') || '{}') || {}; } catch (_) {}
  const seenKey = fid => (coPreview() ? 'as:' : '') + coKey(fid);
  function fresh2(fid) { const t = CVSEEN[seenKey(fid)] || ''; return (SN[coKey(fid)] || []).filter(n => !author(n, fid).self && n.at > t).length; }
  function cvSeen(fid) { const a = SN[coKey(fid)] || []; if (!a.length || CVSEEN[seenKey(fid)] === a[a.length - 1].at) return; CVSEEN[seenKey(fid)] = a[a.length - 1].at; try { localStorage.setItem('mm-studio-cv-seen', JSON.stringify(CVSEEN)); } catch (_) {} coPaint(); }
  function loadCollab() {
    const g = ++coGen;
    if (!token() || (isMystic() && !coMystic() && !coPreview())) { CO = {}; SN = {}; coPaint(); return Promise.resolve(); }
    return fetch(CO_RPC, { method: 'POST', headers: sbHead(), body: '{}' }).then(r => r.ok ? r.json() : []).then(rows => {
      if (g !== coGen) return;
      const co = {}; (Array.isArray(rows) ? rows : []).forEach(r => { (co[r.film] = co[r.film] || []).push({ user_id: r.user_id, name: r.name || 'A friend' }); });
      CO = co; const fs = Object.keys(co);
      if (!fs.length) { SN = {}; return; }
      return fetch(NOTES + '?select=id,film,at,seconds,message,user_id,is_mystic,parent_id,audio,film_version&kind=in.(note,idea)&film=in.(' + fs.map(encodeURIComponent).join(',') + ')&order=at.asc&limit=500', { headers: sbHead() })
        .then(r => r.ok ? r.json() : []).then(a => {
          if (g !== coGen) return;
          const sn = {}; (Array.isArray(a) ? a : []).forEach(n => {   // the same rule the database keeps: Mystic’s, or someone’s on it
            if (n.is_mystic || (CO[n.film] || []).some(u => u.user_id === n.user_id)) (sn[n.film] = sn[n.film] || []).push(n); });
          SN = sn;
        });
    }).catch(() => {}).then(() => { if (g === coGen) coPaint(); });
  }
  const initial = name => esc((name || '?').trim().charAt(0).toUpperCase());
  function threadsOf(fid) {   // each note with its replies under it, in the order of the film (moments first, then the rest)
    const a = SN[coKey(fid)] || [], byId = {}; a.forEach(n => { byId[n.id] = n; });
    const roots = a.filter(n => !n.parent_id || !byId[n.parent_id]);
    const top = n => { let x = n; while (x.parent_id && byId[x.parent_id]) x = byId[x.parent_id]; return x.id; };
    roots.sort((x, y) => (x.seconds == null ? 1e9 : x.seconds) - (y.seconds == null ? 1e9 : y.seconds) || x.at.localeCompare(y.at));
    return roots.map(r => ({ n: r, replies: a.filter(n => n !== r && n.parent_id && top(n) === r.id) }));
  }
  function noteHtml(n, fid, reply) {
    const au = author(n, fid), t = n.seconds != null && filmOf(items[fid]);
    return `<div class="cv-n${reply ? ' cv-re' : ''}${au.self ? ' cv-me' : ''}"><i class="cv-av${n.is_mystic ? ' cv-m' : ''}" aria-hidden="true">${initial(au.name)}</i><div class="cv-b">
      <p class="cv-h"><b>${esc(au.self ? 'You' : au.name)}</b>${t && !reply ? `<button type="button" class="cv-at" data-cv="at" data-at="${+n.seconds}" aria-label="Watch from ${clock(n.seconds)}">${clock(n.seconds)}</button>` : ''}<time data-ago="" datetime="${esc(n.at)}">${esc(fmtAgo(n.at))}</time></p>
      <p class="cv-t">${esc(n.message)}</p>${n.audio ? `<audio class="sk-audio" controls preload="none" data-path="${esc(n.audio)}"></audio>` : ''}</div></div>`;
  }
  function threadsHtml(fid) {
    const th = threadsOf(fid);
    if (!th.length) return '<p class="cv-none">No notes yet. Pause the video anywhere to leave the first one.</p>';
    return `<ol class="cv-list">${th.map(x => `<li class="cv-th">${noteHtml(x.n, fid)}${x.replies.map(r => noteHtml(r, fid, true)).join('')}
      <button type="button" class="cv-reply" data-cv="reply" data-id="${esc(x.replies.length ? x.replies[x.replies.length - 1].id : x.n.id)}" data-root="${esc(x.n.id)}">Reply</button></li>`).join('')}</ol>`;
  }
  function signAudio(box) {   // voice notes: short links for the people on it
    const au = [...box.querySelectorAll('audio[data-path]:not([src])')]; if (!au.length) return;
    fetch('https://gnxytgyakfpplgbwnbij.supabase.co/storage/v1/object/sign/uploads', { method: 'POST', headers: sbHead(), body: JSON.stringify({ expiresIn: 21600, paths: au.map(x => x.dataset.path) }) })
      .then(r => r.ok ? r.json() : []).then(l => (Array.isArray(l) ? l : []).forEach(x => { const m = au.find(a => a.dataset.path === x.path); if (m && x.signedURL) m.src = 'https://gnxytgyakfpplgbwnbij.supabase.co/storage/v1' + x.signedURL; })).catch(() => {});
  }
  /* the cards: who it’s with, and a count of new notes */
  function coPaint() {
    document.querySelectorAll('#flight-list .card[data-id]').forEach(c => {
      const id = c.dataset.id, body = c.querySelector('.card-body'); if (!body) return;
      let el = body.querySelector('.c-with');
      if (!meOn(id)) { if (el) el.remove(); c.classList.remove('co-on'); return; }
      if (!el) { el = document.createElement('p'); el.className = 'c-with'; const m = body.querySelector('.c-meta') || body.querySelector('.meta'); (m || body.lastElementChild).after(el); }
      const n = fresh2(id), w = withLine(id);
      el.innerHTML = `${coMystic() ? '' : '<span class="c-on">You’re on this</span>'}${w ? `<span>${esc(w)}</span>` : ''}${n ? `<button type="button" class="c-cvn" data-cv="card" data-film="${esc(id)}">${n === 1 ? '1 new note' : n + ' new notes'}</button>` : ''}`;
      c.classList.add('co-on');
    });
    if (skId && !sk.hidden) coSketch(skId);
    if (!vp.hidden) cvPaint();
  }
  /* the project: who’s on it, Tag someone (Mystic), and the conversation */
  function coSketch(id, opening) {
    const box = skCol.querySelector('.sk-co'); if (!box) return;
    const fid = coKey(id), tagger = coMystic() && token(), on = meOn(id);
    if (!on && !tagger) { box.hidden = true; box.innerHTML = ''; return; }
    const keep = box.querySelector('.sk-tag-list');
    box.hidden = false;
    box.innerHTML = `<div class="sk-co-h"><h3>${on ? 'Notes together' : 'People'}</h3>${tagger ? `<button type="button" class="sk-tag" data-cv="tag" aria-expanded="${!!keep}">${on ? 'Tag someone' : 'Tag someone on this'}</button>` : ''}</div>
      ${on ? `<p class="sk-with">${esc(withLine(id))}</p>` : '<p class="sk-with">Tag people and the notes on this are shared with them, and only them.</p>'}
      ${keep ? keep.outerHTML : ''}${on ? threadsHtml(id) : ''}`;
    signAudio(box);
    if (on && (opening || !document.hidden)) cvSeen(fid);
  }
  let PEOPLE = null;
  function tagList(id) {
    const box = skCol.querySelector('.sk-co'); if (!box) return;
    let l = box.querySelector('.sk-tag-list'); if (l) { l.remove(); box.querySelector('.sk-tag').setAttribute('aria-expanded', 'false'); return; }
    box.querySelector('.sk-tag').setAttribute('aria-expanded', 'true');
    l = document.createElement('div'); l.className = 'sk-tag-list'; l.innerHTML = '<p class="sk-tag-wait">Finding everyone…</p>';
    box.querySelector('.sk-with').after(l);
    const draw = () => {
      const fid = coKey(id), on = new Set((CO[fid] || []).map(u => u.user_id));
      l.innerHTML = PEOPLE && PEOPLE.length ? `<ul>${PEOPLE.map(u => { const nm = (u.name || u.email || 'Someone').split(/[\s@]/)[0];
        return `<li><button type="button" data-cv="toggle" data-uid="${esc(u.user_id)}" aria-pressed="${on.has(u.user_id)}"><i class="cv-av" aria-hidden="true">${initial(nm)}</i><span><b>${esc(u.name || nm)}</b>${(u.projects || []).indexOf('studio') < 0 ? '<small>Not let into the Studio yet</small>' : ''}</span><em>${on.has(u.user_id) ? 'On it' : 'Tag'}</em></button></li>`; }).join('')}</ul>`
        : '<p class="sk-tag-wait">No one has joined yet. People appear here once they ask to join.</p>';
    };
    (PEOPLE ? Promise.resolve() : fetch(RPC, { method: 'POST', headers: sbHead(), body: '{}' }).then(r => r.ok ? r.json() : []).then(a => { PEOPLE = Array.isArray(a) ? a : []; })).then(draw, draw);
    l._draw = draw;
  }
  function toggleTag(id, uid, btn) {
    const fid = coKey(id), on = btn.getAttribute('aria-pressed') === 'true';
    btn.disabled = true;
    const q = on ? fetch(`${COLLAB}?film=eq.${encodeURIComponent(fid)}&user_id=eq.${encodeURIComponent(uid)}`, { method: 'DELETE', headers: sbHead() })
      : fetch(COLLAB, { method: 'POST', headers: Object.assign(sbHead(), { Prefer: 'return=minimal' }), body: JSON.stringify({ film: fid, user_id: uid }) });
    q.then(r => { if (!r.ok) throw new Error(r.status); return loadCollab(); }).catch(() => {}).then(() => {
      btn.disabled = false; const l = skCol.querySelector('.sk-tag-list'); if (l && l._draw) l._draw();
    });
  }
  /* the player: a mark on the scrubber for each note at a moment, and a quiet pill that opens the conversation beside the film */
  const cvp = vp.querySelector('.vp-cvp'), marks = vp.querySelector('.vp-marks');
  function cvPaint() {
    const fid = film.dataset.id, on = fid && meOn(fid), th = on ? threadsOf(fid) : [], d = film.duration;
    const n = th.reduce((k, x) => k + 1 + x.replies.length, 0), nw = on ? fresh2(fid) : 0;
    cvp.hidden = !on;
    if (on) cvp.innerHTML = `<span>${n ? (n === 1 ? '1 note' : n + ' notes') : 'Notes'}</span>${nw ? `<b>${nw} new</b>` : ''}`;
    marks.innerHTML = on && d ? th.filter(x => x.n.seconds != null).map(x => `<i style="left:${Math.min(100, x.n.seconds / d * 100).toFixed(2)}%"></i>`).join('') : '';
    if (cv.classList.contains('on')) cvFill();
  }
  const cv = document.createElement('aside');
  cv.className = 'cv'; cv.setAttribute('aria-label', 'Notes'); cv.hidden = true;
  cv.innerHTML = `<div class="cv-top"><div><h3>Notes</h3><p class="cv-with"></p></div><button type="button" class="cv-x" data-cv="close" aria-label="Close the notes"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button></div><div class="cv-scroll"></div>`;
  vp.appendChild(cv);
  function cvFill() { const fid = film.dataset.id; cv.querySelector('.cv-with').textContent = withLine(fid); const sc = cv.querySelector('.cv-scroll'); sc.innerHTML = threadsHtml(fid); signAudio(sc); }
  function cvOpen() {
    film.pause(); unpop(true); cvFill(); cv.hidden = false; vp.classList.add('cv-open');
    requestAnimationFrame(() => cv.classList.add('on')); cvSeen(film.dataset.id);
    try { cv.querySelector('.cv-x').focus({ preventScroll: true }); } catch (_) {}
  }
  function cvClose() { cv.classList.remove('on'); vp.classList.remove('cv-open'); setTimeout(() => { if (!cv.classList.contains('on')) cv.hidden = true; }, still.matches ? 0 : 280); }
  function cvReply(fid, id, inPlayer) {
    const all = SN[coKey(fid)] || [], n = all.find(x => x.id === id); if (!n) return;
    const p = items[fid] || films[fid] || {}, root = (() => { let x = n; while (x.parent_id) { const y = all.find(z => z.id === x.parent_id); if (!y) break; x = y; } return x; })();
    const th = (threadsOf(fid).find(t => t.n.id === root.id) || { n: root, replies: [] }), other = [th.n].concat(th.replies).reverse().find(x => !author(x, fid).self);
    const au = author(other || root, fid);
    const secs = root.seconds != null ? root.seconds : null, at = secs != null ? clock(secs) : '';
    if (inPlayer) { film.pause(); cvClose(); noting = true; vp.classList.add('noting'); }
    sheet({ kind: 'note', about: `${p.title || ''}: ${au.self ? 'a reply' : 'reply to ' + au.name}${at ? ' at ' + at : ''}`, talk: true, prompt: 'Your reply',
      fields: { film: coKey(fid), seconds: secs, at, parent_id: n.id }, sentLine: 'Reply sent',
      onClose: sent => {
        if (inPlayer) { noting = false; vp.classList.remove('noting'); }
        const back = () => { if (inPlayer && !vp.hidden) cvOpen(); };
        if (sent) loadCollab().then(back); else back();
      } });
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-cv]'); if (!b) return;
    const act = b.dataset.cv, inPlayer = !!b.closest('.vp'), fid = inPlayer ? film.dataset.id : b.dataset.film || skId;
    if (act === 'open') return cvOpen();
    if (act === 'close') return cvClose();
    if (act === 'card') { e.stopPropagation(); return openSketch(b.dataset.film, { from: b.closest('.card') && b.closest('.card').querySelector('img') }); }
    if (act === 'tag') return tagList(skId);
    if (act === 'toggle') return toggleTag(skId, b.dataset.uid, b);
    if (act === 'reply') return cvReply(fid, b.dataset.id, inPlayer);
    if (act === 'at') {
      const at = +b.dataset.at || 0;
      if (inPlayer) { try { film.currentTime = at; } catch (_) {} if (innerWidth < 700) cvClose(); return play(); }
      const f = filmOf(items[skId]); if (!f) return;
      if (!vp.hidden && film.dataset.id === f) { closeSketch(); try { film.currentTime = at; } catch (_) {} return play(); }
      return openFilm(f, at);
    }
  }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && cv.classList.contains('on') && !(window.MysticFeedback && MysticFeedback.isOpen())) { e.preventDefault(); e.stopImmediatePropagation(); cvClose(); } }, true);
  setInterval(() => { if (!document.hidden && token()) loadCollab(); }, 60000);   // new notes and replies, once a minute while it’s open
  document.addEventListener('visibilitychange', () => { if (!document.hidden && token()) loadCollab(); });
  function fetchComets() {
    return fetch(SB + '?select=id,title,line,from_name,step,shown,created_at,video&order=created_at.asc&limit=40', { headers: sbHead() })
      .then(r => r.ok ? r.json() : []).then(a => { people = Array.isArray(a) ? a.filter(c => c && c.id && c.title) : []; return signVideos(people); })
      .then(() => renderComets()).catch(() => {});
  }
  /* a video someone added lives in the private uploads bucket: Mystic gets a link that works for six hours */
  function signVideos(list) {
    const t = token(); if (!t || !isMystic()) return Promise.resolve();
    const want = list.filter(c => c.video && !c.signed); if (!want.length) return Promise.resolve();
    return fetch('https://gnxytgyakfpplgbwnbij.supabase.co/storage/v1/object/sign/uploads', { method: 'POST', headers: sbHead(), body: JSON.stringify({ expiresIn: 21600, paths: want.map(c => c.video) }) })
      .then(r => r.ok ? r.json() : []).then(a => { (Array.isArray(a) ? a : []).forEach(x => { const c = want.find(c => c.video === x.path); if (c && x.signedURL) c.signed = 'https://gnxytgyakfpplgbwnbij.supabase.co/storage/v1' + x.signedURL; }); })
      .catch(() => {});
  }

  /* ---------- Start new (v0.17): light, one tap at a time, in Kūm’s sky ----------
     Welcome → What would you like to do? (four tiles and Something else: one tap moves on) → Anything you’d like to add? (optional,
     voice or type; Something else asks for the words) → name and a way to reach you (skipped when known) → a small thank-you, with
     Send another message. Back on every step, and the browser’s back steps back too. Everything is kept in studio_notes (Mystic reads
     it; Formspree tells him only when it’s someone else); a proposal with words also goes into Grounded (studio_comets), shown on this
     device “With Mystic” until he shares it. Nothing is sent in a preview. */
  const FORM = 'https://formspree.io/f/xzegdrar';
  const SN_KEY = 'mm-start-new';
  const inPreview = () => document.documentElement.dataset.mfbPreview === '1';
  const BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg>';
  const XX = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>';
  const MICI = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>';
  const sn = document.createElement('div');
  sn.className = 'sn'; sn.hidden = true;
  sn.setAttribute('role', 'dialog'); sn.setAttribute('aria-modal', 'true'); sn.setAttribute('aria-labelledby', 'sn-q');
  sn.innerHTML = `<div class="sn-sky" aria-hidden="true"></div>
    <div class="sn-bar"><button type="button" class="sn-back" data-sn="back">${BACK}Back</button><button type="button" class="sn-x" data-sn="close" aria-label="Close">${XX}</button></div>
    <div class="sn-body"><div class="sn-step"></div></div>`;
  document.body.appendChild(sn);
  const snStep = sn.querySelector('.sn-step');
  let A = {}, cur = null, depth = 0, snFocus = null, snSent = false;
  const save = () => { try { sessionStorage.setItem(SN_KEY, JSON.stringify(A)); } catch (_) {} };
  function known() {
    const t = token(), meta = (t && t.user && t.user.user_metadata) || {};
    let name = ''; try { name = localStorage.getItem('mm-friend-name') || localStorage.getItem('confluence-name') || localStorage.getItem('mm-gate-name') || ''; } catch (_) {}
    name = name || meta.name || meta.full_name || meta.first_name || '';
    return { name: name.trim(), contact: t && t.user && t.user.email ? t.user.email : '' };
  }
  const firstName = s => String(s || '').trim().split(/\s+/)[0] || '';
  function clip(t, n) {
    t = String(t || '').trim().replace(/\s+/g, ' '); if (!t) return '';
    const stop = t.search(/[.!?](\s|$)/); if (stop > 12 && stop < n) t = t.slice(0, stop);
    if (t.length > n) { const cut = t.lastIndexOf(' ', n - 1); t = t.slice(0, cut > 20 ? cut : n - 1) + '…'; }
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  const head = t => { t = String(t || '').trim(); const c = t.search(/[:–—(]/); return clip(c > 8 && c < 60 ? t.slice(0, c) : t, 48); };   // a title: the part before a colon, short
  /* what people can start: the words are short and warm; each has a picture from the visual library */
  const KINDS = [
    { k: 'request', t: 'Request a video', l: 'A topic you’d love me to&nbsp;make', img: 'img/sn-request.jpg', grounded: false, video: true },
    { k: 'propose', t: 'Propose a video', l: 'Something you’d record or&nbsp;teach', img: 'img/sn-propose.jpg', grounded: true, video: true },
    { k: 'together', t: 'Make something together', l: 'A project we could share', img: 'img/sn-together.jpg', grounded: true, video: true },
    { k: 'idea', t: 'Share an idea', l: 'Anything that sparked', img: 'img/sn-idea.jpg', grounded: true },
    { k: 'else', t: 'Something else', l: 'Tell me in your own&nbsp;words', img: 'img/sn-else.jpg', grounded: false }];
  const kind = () => KINDS.find(x => x.k === A.kind) || KINDS[4];
  const plain = t => String(t || '').replace(/&nbsp;/g, ' ');
  const titleOf = () => head(A.text) || plain(kind().t);
  /* the one field: spoken first, the words land in it and stay editable. The hint sits right under it */
  function ask(key, q, hint, need) {
    const can = !!(window.VoiceCapture && VoiceCapture.can), has = !!(A[key] || '').trim(), k = known(), last = k.name && k.contact;
    return `<h2 class="sn-q" id="sn-q">${q}</h2>${hint ? `<p class="sn-p">${hint}</p>` : ''}
      <div class="sn-field${can && !has ? ' sn-voice' : ''}" data-key="${key}">
        ${can ? `<div class="sn-talk"><button type="button" class="sn-mic" data-sn="talk" aria-label="Tap to talk">${MICI}</button><p class="sn-mic-l">Tap to talk</p>
        <button type="button" class="sn-type" data-sn="type">Type instead</button></div>` : ''}
        <textarea class="sn-text" rows="4" aria-labelledby="sn-q" placeholder="${need ? 'A few words is plenty' : 'Optional'}">${esc(A[key] || '')}</textarea>
        <p class="sn-err" aria-live="polite"></p>
      </div>
      <div class="sn-acts sn-row"><button type="button" class="sn-go" data-sn="next">${last ? 'Send' : 'Next'}</button>${need ? '' : '<button type="button" class="sn-quiet" data-sn="skip">Skip</button>'}</div>
      <p class="sn-err sn-err-c" aria-live="polite"></p>`;
  }
  const PAGES = {
    welcome: () => `<h2 class="sn-q sn-big" id="sn-q">I’d love to hear <br>what you have in mind</h2>
      <p class="sn-p">A video you’d like to see, something to make together, or just an&nbsp;idea.</p>
      <div class="sn-acts"><button type="button" class="sn-go" data-sn="next">Let’s start</button></div>`,
    what: () => `<h2 class="sn-q" id="sn-q">What would <br>you like to do?</h2>
      <div class="sn-choices">${KINDS.map(x => `<button type="button" class="sn-choice${A.kind === x.k ? ' on' : ''}" data-sn="pick" data-k="${x.k}"><img src="${x.img}" alt="" width="56" height="56" decoding="async"><span><b>${x.t}</b><small>${x.l}</small></span></button>`).join('')}</div>`,
    add: () => A.kind === 'else' ? ask('text', 'What’s on your mind?', '', true) : ask('text', 'Anything <br>you’d like to add?', 'Say it however it comes, or&nbsp;skip.'),
    video: () => {
      const u = UP, big = u && u.state === 'big', k = known(), last = k.name && k.contact;
      return `<h2 class="sn-q" id="sn-q">Add a video?</h2><p class="sn-p">From your camera roll or files, up to ${maxMB()}&nbsp;MB.</p>
      <div class="sn-vid${u && !big ? ' has' : ''}">
        ${u && !big ? `<p class="sn-vname">${esc(u.name)} <small>${esc(mb(u.size))}</small></p>` : ''}
        <p class="sn-vline" aria-live="polite">${esc(upLine(u))}</p>
      </div>
      <div class="sn-acts sn-row">${u && !big ? `<button type="button" class="sn-go" data-sn="next">${last ? 'Send' : 'Next'}</button><label class="sn-quiet sn-pick">Choose another<input type="file" accept="video/*" class="sn-file"></label>`
        : `<label class="sn-go sn-pick">Choose a video<input type="file" accept="video/*" class="sn-file"></label><button type="button" class="sn-quiet" data-sn="skip">${big ? 'Send without it' : 'Skip'}</button>`}</div>
      <p class="sn-err sn-err-c" aria-live="polite"></p>`; },
    contact: () => { const k = known(); return `<h2 class="sn-q" id="sn-q">Who’s it from?</h2><p class="sn-p">So I can get back to you. Only I see how to reach&nbsp;you.</p>
      <div class="sn-form">
        <label class="sn-l">Your name<input class="sn-in" name="name" autocomplete="given-name" autocapitalize="words" value="${esc(A.name || k.name)}"></label>
        ${k.contact ? '' : `<label class="sn-l">Email or phone<input class="sn-in" name="contact" autocomplete="email" inputmode="email" autocapitalize="off" value="${esc(A.contact || '')}"></label>`}
        <p class="sn-err" aria-live="polite"></p>
      </div>
      <div class="sn-acts"><button type="button" class="sn-go" data-sn="send">Send</button></div>
      <p class="sn-err sn-err-c" aria-live="polite"></p>`; },
    thanks: () => `<div class="sn-done"><p class="sn-done-t">Sent. Thank you${A.name ? ', ' + esc(firstName(A.name)) : ''}.</p>
      <p class="sn-done-l">I’ll read it and get back to&nbsp;you.${A.comet ? ' It’s in Grounded now, with&nbsp;me.' : ''}${A.pv ? ' (A preview: nothing was&nbsp;sent.)' : ''}</p>
      ${SENT_UP && SENT_UP.state !== 'done' ? `<p class="sn-vline sn-vline-done" aria-live="polite">${esc(upLine(SENT_UP))}</p>` : ''}
      <div class="sn-done-acts"><button type="button" class="sn-quiet" data-sn="again">Send another message</button><button type="button" class="sn-quiet" data-sn="done">Done</button></div></div>`
  };
  function order() {
    const o = ['welcome', 'what', 'add']; if (kind().video && canUpload()) o.push('video');
    const k = known(); if (!(k.name && k.contact)) o.push('contact');
    o.push('thanks'); return o;
  }
  function paint(name) {
    cur = name; sn.dataset.step = name;
    const go = () => {
      snStep.innerHTML = PAGES[name]();
      sn.querySelector('.sn-back').hidden = name === 'thanks';
      sn.querySelector('.sn-body').scrollTop = 0;
      snStep.classList.remove('out');
      const tt = snStep.querySelector('.sn-title'); if (tt) fit(tt);
      try { (sn.querySelector('.sn-back:not([hidden])') || sn.querySelector('.sn-x')).focus({ preventScroll: true }); } catch (_) {}
    };
    if (still.matches || !snStep.innerHTML) return go();
    snStep.classList.add('out'); setTimeout(go, 200);   // one calm fade between questions
  }
  function startNew() {
    if (!sn.hidden) return;
    snFocus = document.activeElement; snSent = false; depth = 0;
    try { A = JSON.parse(sessionStorage.getItem(SN_KEY) || '{}') || {}; } catch (_) { A = {}; }
    if (A.sent) A = {};
    openSn('welcome', true);
  }
  function openSn(step, push) {
    front(sn); sn.hidden = false; document.documentElement.classList.add('sn-open');
    snStep.innerHTML = ''; paint(step);
    requestAnimationFrame(() => requestAnimationFrame(() => sn.classList.add('on')));
    if (push) { depth = 1; try { history.pushState({ sn: step, d: depth }, ''); } catch (_) {} }
  }
  function to(step) { depth++; try { history.pushState({ sn: step, d: depth }, ''); } catch (_) {} paint(step); }
  function hideSn() {
    if (sn.hidden) return;
    sn.classList.remove('on');
    setTimeout(() => { sn.hidden = true; snStep.innerHTML = ''; document.documentElement.classList.remove('sn-open');
      if (snFocus && snFocus.focus && document.contains(snFocus)) try { snFocus.focus({ preventScroll: true }); } catch (_) {} }, still.matches ? 10 : 300);
    if (snSent) { A = {}; try { sessionStorage.removeItem(SN_KEY); } catch (_) {} }
  }
  function closeSn() { const d = (history.state && history.state.d) || depth; hideSn(); depth = 0; if (d) history.go(-d); }
  function reopenStart() {   // a reload in the middle: the same question, with the answers so far
    const st = history.state; if (!st || !st.sn || !PAGES[st.sn]) return;
    try { A = JSON.parse(sessionStorage.getItem(SN_KEY) || '{}') || {}; } catch (_) { A = {}; }
    if (A.sent || st.sn === 'thanks') { try { history.replaceState(null, ''); } catch (_) {} A = {}; return; }
    depth = st.d || 1; snFocus = null; openSn(st.sn, false);
  }
  addEventListener('popstate', e => {
    const st = e.state || {};
    if (st.mfb) return;
    if (st.sn && PAGES[st.sn] && !snSent) { depth = st.d || depth; if (sn.hidden) openSn(st.sn, false); else if (cur !== st.sn) paint(st.sn); return; }
    hideSn();
  });
  function fit(t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }   // the title grows to its lines
  function field() { const f = snStep.querySelector('.sn-field'); return f && { box: f, key: f.dataset.key, text: f.querySelector('.sn-text'), err: f.querySelector('.sn-err') }; }
  function nudge(err, words, box) {
    err.textContent = words; const b = box || err.parentNode;
    b.classList.remove('sn-nudge'); void b.offsetWidth; b.classList.add('sn-nudge');
  }
  snStep.addEventListener('input', e => {
    const f = field(); if (f && e.target === f.text) { A[f.key] = f.text.value; f.err.textContent = ''; save(); }
    if (e.target.matches('.sn-in')) { A[e.target.name] = e.target.value; const er = snStep.querySelector('.sn-err'); if (er) er.textContent = ''; save(); }
    if (e.target.matches('.sn-title')) { A.title = e.target.value.replace(/\s*\n+\s*/g, ' '); save(); fit(e.target); }
  });
  snStep.addEventListener('change', e => { if (e.target.matches('.sn-file') && e.target.files && e.target.files[0]) pickVideo(e.target.files[0]); });
  /* buttons keep the keyboard up while typing (forms-on-phones rule 2) */
  sn.addEventListener('mousedown', e => { if (e.target.closest('button') && document.activeElement && /^(TEXTAREA|INPUT)$/.test(document.activeElement.tagName)) e.preventDefault(); });
  /* Type instead: one tap, and the field is ready with the keyboard up (they chose it, so focusing is welcome here) */
  function typeIn(f) { f.box.classList.remove('sn-voice'); try { f.text.focus({ preventScroll: true }); const n = f.text.value.length; f.text.setSelectionRange(n, n); } catch (_) {} }
  sn.addEventListener('click', e => {
    const b = e.target.closest('[data-sn]'); if (!b) return;
    const act = b.dataset.sn;
    if (act === 'close' || act === 'done') return closeSn();
    if (act === 'back') return history.back();
    if (act === 'talk') {
      const f = field(); if (!f || !window.VoiceCapture) return;
      const q = snStep.querySelector('.sn-q').textContent;
      return VoiceCapture.open({ title: q, prompt: q, initial: f.text.value, field: f.text, placeholder: 'Start talking. Your words show up here.',
        onType: () => typeIn(f),
        onDone: t => { f.text.value = t || ''; A[f.key] = f.text.value; save(); if ((t || '').trim()) f.box.classList.remove('sn-voice'); f.err.textContent = ''; } });
    }
    if (act === 'type') { const f = field(); if (f) typeIn(f); return; }
    if (act === 'pick') { A.kind = b.dataset.k; save(); snStep.querySelectorAll('.sn-choice').forEach(c => c.classList.toggle('on', c === b)); return setTimeout(() => to('add'), still.matches ? 0 : 160); }
    if (act === 'again') { A = {}; snSent = false; UP = null; save(); return to('what'); }
    if (act === 'skip' || act === 'next') {
      const f = field();
      if (act === 'skip' && cur === 'video') { if (UP && UP.up) try { UP.up.abort(true); } catch (_) {} UP = null; }
      else if (act === 'skip') { A.text = ''; save(); }
      else if (f && A.kind === 'else' && !f.text.value.trim()) return nudge(f.err, 'A few words is plenty.', f.box);
      const o = order(), nx = o[o.indexOf(cur) + 1];
      return nx === 'thanks' ? send(b) : to(nx);
    }
    if (act === 'send') {
      if (cur === 'contact') {
        const nm = snStep.querySelector('[name="name"]'), ct = snStep.querySelector('[name="contact"]'), er = snStep.querySelector('.sn-form .sn-err');
        A.name = nm.value.trim(); if (ct) A.contact = ct.value.trim(); save();
        if (!A.name) return nudge(er, 'What should I call you?', snStep.querySelector('.sn-form'));
        if (ct && !A.contact) return nudge(er, 'An email or phone, so I can get back to you.', snStep.querySelector('.sn-form'));
        try { if (!inPreview()) localStorage.setItem('confluence-name', A.name); } catch (_) {}
      }
      return send(b);
    }
  });
  /* ---------- Invite a friend (v0.19): Mystic only. His friend link (stage/gate/shares.json “links”, ?with=friends) through the phone’s
     share sheet, or copied where there isn’t one ---------- */

  let shareP = null;
  function friendLink() {
    shareP = shareP || fetch('/stage/gate/shares.json', { cache: 'no-cache' }).then(r => r.json()).catch(() => ({}));
    return shareP.then(sh => {
      const key = Object.keys(sh.links || {}).find(k => (sh.links[k] || []).indexOf('studio') >= 0) || 'friends';
      const page = (sh.pages || {}).studio || {};
      return { url: 'https://app.mysticmethod.com' + (page.open || '/studio/stage') + '?with=' + encodeURIComponent(key), title: page.title || 'Mystic Studios', text: (page.invite || '').replace(/\n/g, ' ') };
    });
  }
  function invite(btn, after) {
    const say = btn.querySelector('span'), was = 'Invite a friend';
    const flash = t => { say.textContent = t; clearTimeout(btn._t); btn._t = setTimeout(() => { say.textContent = was; }, 1800); if (after) after(); };
    friendLink().then(l => {
      if (navigator.share) return navigator.share({ title: l.title, text: l.text, url: l.url }).then(() => after && after(), err => { if (!err || err.name !== 'AbortError') copy(l.url); });
      return copy(l.url);
    });
    function copy(u) {
      const ok = () => flash('Copied'), no = () => { window.prompt('Your friend link', u); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(ok, no); else no();
    }
  }

  /* ---------- the menu (v0.24): the avatar at the top left opens it (it used to reload the page). Calm, small, from the corner.
     Mystic: People, Invite a friend, Start something new, What’s new, and him with Sign out. Someone else: their name, Start
     something new, What’s new, Sign out. Closes on a tap outside, a swipe, Esc or Back ---------- */
  const PEOPLEI = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.6-3.2 2.9-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="17" cy="9.5" r="2.4"/><path d="M15.8 14.2c2.3.1 4 1.6 4.6 4.3"/></svg>';
  const SHAREI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4M6 12v6.5A1.5 1.5 0 0 0 7.5 20h9a1.5 1.5 0 0 0 1.5-1.5V12"/></svg>';
  const PLUSI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg>';
  const NEWI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.5l1.8 4.7 4.7 1.8-4.7 1.8L12 17.5l-1.8-4.7L5.5 11l4.7-1.8z"/></svg>';
  const mn = document.createElement('div'); mn.className = 'mn'; mn.hidden = true;
  document.body.appendChild(mn);
  let mnPushed = false;
  const meAs = () => (sessionStorage.getItem('mm-view-as') || 'mystic') === 'mystic';
  function menuHtml() {
    const mystic = isMystic() && meAs(), t = session(), k = known();
    const name = mystic ? 'Mystic' : k.name || (t && t.user && t.user.email) || '';
    const row = (act, icon, label) => `<button type="button" class="mn-row" data-mn="${act}">${icon}<span>${label}</span></button>`;
    return `<div class="mn-shade" data-mn="close"></div>
      <div class="mn-card" role="dialog" aria-modal="true" aria-label="Menu">
        ${!mystic && name ? `<p class="mn-who">${esc(name)}</p>` : ''}
        ${mystic ? row('people', PEOPLEI, 'People') + row('invite', SHAREI, 'Invite a friend') : ''}
        ${row('new', PLUSI, 'Start something new')}${row('whatsnew', NEWI, 'What’s new')}
        ${t && t.user ? `<div class="mn-foot">${mystic ? `<span>${esc(name)}</span>` : '<span></span>'}<button type="button" class="mn-out" data-mn="out">Sign out</button></div>` : ''}
      </div>`;
  }
  function openMenu() {
    if (!mn.hidden) return closeMenu();
    mn.innerHTML = menuHtml(); front(mn); mn.hidden = false; document.querySelector('.mark').setAttribute('aria-expanded', 'true');
    requestAnimationFrame(() => requestAnimationFrame(() => mn.classList.add('on')));
    try { history.pushState({ menu: 1 }, ''); mnPushed = true; } catch (_) {}
    try { mn.querySelector('.mn-row').focus({ preventScroll: true }); } catch (_) {}
  }
  function closeMenu(fromHistory, then) {
    if (mn.hidden) return then && then();
    mn.classList.remove('on'); document.querySelector('.mark').setAttribute('aria-expanded', 'false');
    setTimeout(() => { mn.hidden = true; mn.innerHTML = ''; }, still.matches ? 10 : 220);
    if (mnPushed && !fromHistory) {   // step back off the menu’s own history entry first, then do what was chosen
      mnPushed = false;
      if (then) { const go = () => { removeEventListener('popstate', go); setTimeout(then, 0); }; addEventListener('popstate', go); }
      history.back(); return;
    }
    mnPushed = false; if (then) then();
  }
  addEventListener('popstate', e => { if (!mn.hidden && !(e.state && e.state.menu)) closeMenu(true); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !mn.hidden) { e.preventDefault(); e.stopImmediatePropagation(); closeMenu(); } }, true);
  let mnY = null, mnX = null;
  mn.addEventListener('touchstart', e => { mnY = e.touches[0].clientY; mnX = e.touches[0].clientX; }, { passive: true });
  mn.addEventListener('touchend', e => { if (mnY == null) return; const dy = e.changedTouches[0].clientY - mnY, dx = e.changedTouches[0].clientX - mnX; mnY = null;
    if (dy < -40 || dx < -40) closeMenu(); }, { passive: true });
  mn.addEventListener('click', e => {
    const b = e.target.closest('[data-mn]'); if (!b) return; const a = b.dataset.mn;
    if (a === 'close') return closeMenu();
    if (a === 'invite') { const sp = b.querySelector('span'); return invite({ querySelector: () => sp, _t: 0 }, () => setTimeout(() => closeMenu(), 900)); }
    if (a === 'people') return closeMenu(false, openPeople);
    if (a === 'new') return closeMenu(false, startNew);
    if (a === 'whatsnew') return closeMenu(false, () => window.StageDrawer && StageDrawer.open());
    if (a === 'out') return signOut();
  });
  function signOut() {
    const t = token();
    if (t) fetch('https://gnxytgyakfpplgbwnbij.supabase.co/auth/v1/logout', { method: 'POST', headers: { apikey: SB_KEY, Authorization: 'Bearer ' + t.access_token }, keepalive: true }).catch(() => {});
    ['sb-gnxytgyakfpplgbwnbij-auth-token', 'mm-stage-pass', 'mm-view-as'].forEach(k => { try { localStorage.removeItem(k); } catch (_) {} });
    try { sessionStorage.removeItem('mm-view-as'); } catch (_) {}
    location.replace(location.pathname);
  }

  /* ---------- People (v0.24), Mystic only: everyone who has joined, and a switch per project. Access is stage_access (supabase/044,
     049), the same table the stage gate honours; RLS lets only an admin (profiles.role) change it. One level for now: member ---------- */
  const RESET = 'https://gnxytgyakfpplgbwnbij.supabase.co/rest/v1/rpc/admin_reset_stage_visit', RPC = 'https://gnxytgyakfpplgbwnbij.supabase.co/rest/v1/rpc/admin_stage_people', ACCESS = 'https://gnxytgyakfpplgbwnbij.supabase.co/rest/v1/stage_access';
  const pp = document.createElement('div'); pp.className = 'pp'; pp.hidden = true; pp.setAttribute('role', 'dialog'); pp.setAttribute('aria-modal', 'true'); pp.setAttribute('aria-labelledby', 'pp-t');
  pp.innerHTML = `<div class="pp-bar"><button type="button" class="vp-back sk-back" data-pp="close" aria-label="Back">${BACK}Back</button></div>
    <div class="pp-scroll"><div class="pp-col"><h2 id="pp-t">People</h2><p class="pp-lede">Everyone who has joined. Switch on a project to let them in: they can watch, leave notes, add videos and start new things there.</p><div class="pp-list" aria-live="polite"></div></div></div>`;
  document.body.appendChild(pp);
  let ppPushed = false, ppProjects = null;
  function ppSay(t) { pp.querySelector('.pp-list').innerHTML = `<p class="pp-none">${t}</p>`; }
  function openPeople() {
    if (!isMystic()) return;
    front(pp); pp.hidden = false; document.documentElement.classList.add('pp-open');
    requestAnimationFrame(() => requestAnimationFrame(() => pp.classList.add('on')));
    try { history.pushState({ people: 1 }, ''); ppPushed = true; } catch (_) {}
    ppSay('Loading…'); loadPeople();
  }
  function closePeople(fromHistory) {
    if (pp.hidden) return; pp.classList.remove('on');
    setTimeout(() => { pp.hidden = true; document.documentElement.classList.remove('pp-open'); }, still.matches ? 10 : 260);
    if (ppPushed && !fromHistory) { ppPushed = false; history.back(); } ppPushed = false;
  }
  addEventListener('popstate', e => { if (!pp.hidden && !(e.state && e.state.people)) closePeople(true); });
  async function loadPeople() {
    const t = await freshToken(); if (!t) return ppSay('Sign in again to see people.');
    if (!ppProjects) { shareP = shareP || fetch('/stage/gate/shares.json', { cache: 'no-cache' }).then(r => r.json()).catch(() => ({})); ppProjects = await shareP.then(sh => Object.entries(sh.pages || {}).filter(([, v]) => v.for === 'invited').map(([k, v]) => ({ k, t: v.title || k }))); }
    const r = await fetch(RPC, { method: 'POST', headers: { apikey: SB_KEY, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: '{}' }).catch(() => null);
    const a = r && r.ok ? await r.json() : null;
    if (!Array.isArray(a)) return ppSay('Couldn’t load people just now.');
    if (!a.length) return ppSay('No one has joined yet. Invite a friend, and they’ll show up here once they’ve set up their account.');
    pp.querySelector('.pp-list').innerHTML = `<ul class="pp-people">${a.map(x => `<li data-uid="${esc(x.user_id)}">
      <div class="pp-who"><b>${esc(x.name || x.email || 'Someone')}</b><span>${x.name && x.email ? esc(x.email) + ' · ' : ''}joined <time data-ago="" datetime="${esc(x.joined)}">${esc(fmtAgo(x.joined))}</time></span>
        ${x.let_know ? `<span class="pp-told">Let you know they’re ready <time data-ago="" datetime="${esc(x.let_know)}">${esc(fmtAgo(x.let_know))}</time></span>` : ''}</div>
      <div class="pp-access">${ppProjects.map(p => { const on = (x.projects || []).indexOf(p.k) >= 0; return `<button type="button" class="pp-sw" role="switch" aria-checked="${on}" data-k="${esc(p.k)}"><span>${esc(p.t)}</span><i aria-hidden="true"></i></button>`; }).join('')}</div>
      ${ppVisit(x)}</li>`).join('')}</ul>`;
  }
  /* v0.27: their first visit (supabase/050). Reset shows them the welcome again, on any device; someone not let in yet goes back to
     telling you their name */
  function ppVisit(x) {
    const w = x.welcomed && x.welcomed.studio;
    return `<div class="pp-visit"><span>${w ? `Welcomed <time data-ago="" datetime="${esc(w)}">${esc(fmtAgo(w))}</time>` : 'Hasn’t had their first visit yet'}</span>
      <button type="button" class="pp-reset" data-pp="reset">Reset first visit</button>
      <div class="pp-sure" hidden><p>They’ll see the welcome again next time they open the Studio.</p><div><button type="button" data-pp="reset-yes">Reset</button><button type="button" data-pp="reset-no">Cancel</button></div></div></div>`;
  }
  pp.addEventListener('click', async e => {
    if (e.target.closest('[data-pp="close"]')) return closePeople();
    const rs = e.target.closest('[data-pp^="reset"]');
    if (rs) {
      const v = rs.closest('.pp-visit'), sure = v.querySelector('.pp-sure'), act = rs.dataset.pp;
      if (act === 'reset') { sure.hidden = false; v.querySelector('.pp-reset').hidden = true; sure.querySelector('[data-pp="reset-yes"]').focus(); return; }
      if (act === 'reset-no') { sure.hidden = true; v.querySelector('.pp-reset').hidden = false; return; }
      rs.disabled = true; rs.textContent = 'Resetting…';
      const uid = rs.closest('[data-uid]').dataset.uid, t = await freshToken();
      const keys = [...new Set(['studio'].concat((ppProjects || []).map(p => p.k)))];
      const rr = await Promise.all(keys.map(k => fetch(RESET, { method: 'POST', headers: { apikey: SB_KEY, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify({ who: uid, proj: k }) }).then(r => r.ok, () => false)));
      if (rr.every(Boolean)) { v.innerHTML = '<span class="pp-done">Reset. They’ll see the welcome next time.</span>'; }
      else { rs.disabled = false; rs.textContent = 'Couldn’t reset. Try again'; }
      return;
    }
    const sw = e.target.closest('.pp-sw'); if (!sw || sw.disabled) return;
    const uid = sw.closest('[data-uid]').dataset.uid, k = sw.dataset.k, on = sw.getAttribute('aria-checked') !== 'true';
    sw.setAttribute('aria-checked', String(on)); sw.disabled = true;
    const t = await freshToken(), h = { apikey: SB_KEY, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json', Prefer: 'return=minimal,resolution=ignore-duplicates' };
    const r = await (on ? fetch(ACCESS, { method: 'POST', headers: h, body: JSON.stringify({ user_id: uid, project: k, role: 'member' }) })
      : fetch(ACCESS + '?user_id=eq.' + encodeURIComponent(uid) + '&project=eq.' + encodeURIComponent(k), { method: 'DELETE', headers: h })).catch(() => null);
    sw.disabled = false;
    if (!r || !r.ok) { sw.setAttribute('aria-checked', String(!on)); sw.classList.remove('pp-no'); void sw.offsetWidth; sw.classList.add('pp-no'); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !pp.hidden) { e.preventDefault(); closePeople(); } });

  /* ---------- Add a video (v0.19): straight from the browser to the private `uploads` bucket (supabase/048_studio_uploads.sql),
     resumable (TUS, 6 MB pieces, vendor/tus-4.3.1.min.js), so a phone that locks or drops signal picks up where it left off.
     Signed-in people only for now (a friend link has no account). The size limit is one setting: studio.json uploadMaxMB ---------- */
  const TUS_URL = 'https://gnxytgyakfpplgbwnbij.storage.supabase.co/storage/v1/upload/resumable';
  const AUTH = 'https://gnxytgyakfpplgbwnbij.supabase.co/auth/v1/token?grant_type=refresh_token';
  let UP = null, SENT_UP = null, tusP = null;
  const maxMB = () => (DATA && +DATA.uploadMaxMB) || 50;
  const mb = n => n >= 1e9 ? (n / 1e9).toFixed(1) + ' GB' : Math.max(1, Math.round(n / 1e6)) + ' MB';
  function session() { try { const s = JSON.parse(localStorage.getItem('sb-gnxytgyakfpplgbwnbij-auth-token') || 'null'); return s && (s.currentSession || s); } catch (_) { return null; } }
  const canUpload = () => { const x = session(); return !!(x && (x.refresh_token || token())); };
  function freshToken() {   // the app’s session, renewed here when it has gone stale (written back the way the app keeps it)
    const t = token(); if (t) return Promise.resolve(t.access_token);
    const x = session(); if (!x || !x.refresh_token) return Promise.resolve(null);
    return fetch(AUTH, { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: x.refresh_token }) })
      .then(r => r.ok ? r.json() : null).then(n => {
        if (!n || !n.access_token) return null;
        try { localStorage.setItem('sb-gnxytgyakfpplgbwnbij-auth-token', JSON.stringify(n)); } catch (_) {}
        return n.access_token;
      }).catch(() => null);
  }
  const loadTus = () => tusP || (tusP = new Promise((ok, no) => { if (window.tus) return ok(window.tus);
    const sc = document.createElement('script'); sc.src = 'vendor/tus-4.3.1.min.js'; sc.onload = () => ok(window.tus); sc.onerror = () => { tusP = null; no(); }; document.head.appendChild(sc); }));
  function upLine(u) {
    if (!u) return '';
    if (u.state === 'big') return `That video is ${mb(u.size)}, over the current ${maxMB()} MB limit. Try a shorter clip, or send without it.`;
    if (u.state === 'done') return 'Uploaded.';
    if (u.state === 'wait') return 'Upload paused. It picks up again when you’re back.';
    if (u.state === 'fail') return 'The video didn’t upload. Try choosing it again.';
    return u.pct ? `Uploading · ${u.pct}%` : 'Starting the upload…';
  }
  function showUp() { document.querySelectorAll('.sn-vline').forEach(l => { const u = l.classList.contains('sn-vline-done') ? SENT_UP : UP; l.textContent = upLine(u); }); }
  function pickVideo(file) {
    if (UP && UP.up) try { UP.up.abort(true); } catch (_) {}
    const u = UP = { name: file.name || 'video', size: file.size, state: 'up', pct: 0, path: null };
    if (file.size > maxMB() * 1e6) { u.state = 'big'; return paint('video'); }
    const ext = ((file.name || '').match(/\.([A-Za-z0-9]{1,5})$/) || [0, 'mp4'])[1].toLowerCase();
    u.path = `in/${uuid()}/video.${ext}`;
    paint('video');
    if (inPreview()) { u.state = 'done'; return setTimeout(showUp, 250); }
    Promise.all([freshToken(), loadTus()]).then(([t, tus]) => {
      if (UP !== u) return;
      if (!t || !tus) { u.state = 'fail'; return showUp(); }
      const up = u.up = new tus.Upload(file, {
        endpoint: TUS_URL, chunkSize: 6 * 1024 * 1024, uploadDataDuringCreation: true, removeFingerprintOnSuccess: true,
        retryDelays: [0, 2000, 5000, 10000, 20000, 30000, 60000],
        headers: { authorization: 'Bearer ' + t, apikey: SB_KEY, 'x-upsert': 'false' },
        metadata: { bucketName: 'uploads', objectName: u.path, contentType: file.type || 'video/mp4', cacheControl: '3600' },
        onProgress: (a, b) => { u.state = 'up'; u.pct = Math.min(99, Math.floor(a / b * 100)); showUp(); },
        onSuccess: () => { u.state = 'done'; u.pct = 100; showUp(); },
        onError: () => { u.state = document.hidden || !navigator.onLine ? 'wait' : 'fail'; showUp(); }
      });
      /* the same file, started before (a reload, a locked phone): carry on from where it got to, under the same name */
      up.findPreviousUploads().then(prev => {
        const p = prev && prev.find(x => x.metadata && /^in\/[0-9a-f-]{36}\//.test(x.metadata.objectName || ''));
        if (p) { u.path = p.metadata.objectName; up.options.metadata.objectName = u.path; up.resumeFromPreviousUpload(p); }
        up.start();
      }, () => up.start());
    }, () => { if (UP === u) { u.state = 'fail'; showUp(); } });
  }
  const resumeUps = () => [UP, SENT_UP].forEach(u => { if (u && u.up && u.state === 'wait' && !document.hidden && navigator.onLine) { u.state = 'up'; showUp(); u.up.start(); } });
  document.addEventListener('visibilitychange', resumeUps); addEventListener('online', resumeUps);
  addEventListener('beforeunload', e => { if ([UP, SENT_UP].some(u => u && u.up && (u.state === 'up' || u.state === 'wait'))) { e.preventDefault(); e.returnValue = ''; } });
  const uuid = () => (window.crypto && crypto.randomUUID && crypto.randomUUID()) || 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => (Math.random() * 16 | 0).toString(16));
  function send(btn) {
    const k = known(), name = A.name || k.name, contact = A.contact || k.contact, kd = kind(), text = (A.text || '').trim();
    const vid = kd.video && UP && UP.path && UP.state !== 'big' && UP.state !== 'fail' ? UP.path : null;
    const comet = (kd.grounded && !!text) || !!vid, title = titleOf(), line = text ? clip(text, 240) : '';
    const id = uuid();
    if (inPreview()) {   // Mystic viewing as someone else: it waits here, with Send as me and Back to me (nothing is ever lost)
      if (window.StageGate && StageGate.hold) return StageGate.hold(btn.closest('.sn-acts') || btn, () => send(btn));
      const er = snStep.querySelector('.sn-err-c'); if (er) nudge(er, 'You’re viewing as someone else. Switch back to you to send this.', er); return;
    }
    btn.disabled = true;
    const done = () => { snSent = true; A.sent = true; A.pv = inPreview(); A.comet = comet; A.name = name; save(); SENT_UP = vid ? UP : null; UP = null; to('thanks'); };
    const what = plain(kd.t);
    /* kept in studio_notes (only Mystic reads it); Formspree only tells him when it’s from someone else */
    const kept = keepNote({ kind: 'start-new', film: comet ? 'c-' + id : null, about: 'Start new: ' + what + (comet ? ' (in Grounded)' : ''), name: name || null, contact: A.contact || null,
      message: what + (text ? ': ' + text : ' (nothing added)') + (vid ? ' (with a video)' : ''), ...(vid ? { video: vid } : {}) })
      .then(notify => ({ ok: true, notify }), () => ({ ok: false, notify: !isMystic() }));
    const mail = kept.then(r => !r.notify ? r.ok : fetch(FORM, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ _subject: 'Mystic Studios: ' + what + (comet ? ' (in Grounded)' : ''), about: 'Start new', what, message: (text || '(nothing added)') + (vid ? ' (with a video, in the Studio)' : ''), name, contact,
        grounded: comet ? id : '', page: location.href, version: ver(), from: document.documentElement.dataset.mfbFrom || '' }) }).then(x => x.ok || r.ok, () => r.ok));
    const store = !comet ? Promise.resolve(true) : fetch(SB, { method: 'POST', headers: Object.assign(sbHead(), { Prefer: 'return=minimal' }),
      body: JSON.stringify(Object.assign({ id, title, line, idea: text, from_name: firstName(name) || null }, vid ? { video: vid } : {})) }).then(r => r.ok);
    return Promise.all([mail.catch(() => false), store.catch(() => false)]).then(([m, st]) => {
      if (comet && (m || st)) {   // kept on this device too, so it shows in Grounded (“With Mystic”) until he shares it
        const a = localComets().filter(c => c.id !== id); a.push({ id, title, line, from_name: firstName(name) || '', step: STEPS[0], created: new Date().toISOString() });
        try { localStorage.setItem(MINE, JSON.stringify(a.slice(-20))); } catch (_) {}
        renderComets();
      }
      if (m || st) return done();
      btn.disabled = false;
      const er = snStep.querySelector('.sn-err-c'); if (er) nudge(er, 'That didn’t go through. Try again in a moment.', er);
    });
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !sn.hidden && !(window.VoiceCapture && VoiceCapture.isOpen && VoiceCapture.isOpen()) && !(window.MysticFeedback && MysticFeedback.isOpen())) { e.preventDefault(); e.stopImmediatePropagation(); closeSn(); } }, true);
})();
