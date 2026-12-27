/* Mystica core: one Mystica, everywhere she appears. Update her here and she changes on the builder page
   (/build/) and in the Mystic Method app at once.

   What lives here (window.MysticaCore, also window.MC):
     config     where she talks to (one shared function once it’s deployed), the $5 link, free and paid minutes
     text       esc, curly (typographic quotes), mmss
     ask/turn   the conversation engine: one way to send a turn and get her reply ({ say, options, draft, stage })
     balance    one shared balance of minutes: free minutes, $5 for 25, paid state, bonus, extra sessions bought.
                Kept in the same place as always (localStorage “mm-build”), so the builder and the app share it.
     clock      her minutes running while someone is with her
     pay        the $5 link, opened so her song keeps playing in the page they’re on
     mic        speaking instead of typing (the browser’s own dictation)
     gate       the upsell card: three free minutes the first time, then $5 for 25
     open       her conversation drawer (the app’s companion and the welcome’s moments; window.MysticaMoment is the same thing)
     talk       the drawer with her clock and the gate in front of it

   Each place she appears passes only its context: what the screen is, her opening question, three easy answers,
   what to do with words she suggests, and whether to show her intro. The builder keeps its own comic-book skin and
   full flow, and uses the engine, balance, clock, pay and mic from here. */
(() => {
  const SB = 'https://gnxytgyakfpplgbwnbij.supabase.co/functions/v1/';
  const config = {
    fn: '',                                  // the shared function (supabase/functions/mystica-core) once deployed: SB + 'mystica-core'. Until then the two existing ones answer
    fnBuild: SB + 'mystic-build', fnMoment: SB + 'mystica-moment',
    pay: window.BUILD_PAY || 'https://buy.stripe.com/7sY4gzd9n8DKbOb6UN7ok0e',   // $5 for 25 minutes
    freeMinutes: 3, paidMinutes: 25, bonusMinutes: 5,
    key: 'mm-build',
  };
  const MOMENT = ['old', 'new', 'bigger', 'deep', 'talk', 'assist'];   // her conversations in the app; every other mode is the builder’s
  const endpoint = mode => config.fn || (MOMENT.includes(mode) ? config.fnMoment : config.fnBuild);

  /* ---------- text ---------- */
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const curly = s => String(s ?? '').replace(/(^|[\s(“])'/g, '$1‘').replace(/'/g, '’').replace(/(^|[\s(‘])"/g, '$1“').replace(/"/g, '”');
  const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const track = (e, p) => { if (window.mmTrack) window.mmTrack(e, p || {}); };

  /* ---------- the conversation engine ---------- */
  /* post: the raw call, for the builder’s non-conversation modes too (save, strategy, interest, paid) */
  const post = (mode, body = {}) => fetch(endpoint(mode), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode, ...body }) });
  async function ask(mode, body) {
    const r = await post(mode, body); const j = await r.json(); if (!r.ok || j.error) throw new Error(j.error || r.status); return j; }
  /* one turn of a conversation: her reply, with typographic quotes, or an error if she couldn’t answer */
  async function turn(mode, body) {
    const j = await ask(mode, body); if (!j.say) throw new Error('no reply');
    return { ...j, say: curly(j.say), options: Array.isArray(j.options) ? j.options.map(curly) : j.options, draft: j.draft ? curly(j.draft) : j.draft }; }

  /* ---------- one shared balance ----------
     Paid minutes (and the builder’s free minutes from the game) live in “mm-build”, as they always have.
     The app’s one-time free minutes live per account (“mm-talk-bonus-<id>”, and in their account so they follow them).
     The builder attaches its live state, so the balance writes there and the builder saves it as before. */
  let att = null, attKeep = null, who = () => ({});
  const record = () => { if (att) return att; try { return JSON.parse(localStorage.getItem(config.key) || 'null') || {}; } catch (e) { return {}; } };
  const save = r => { if (att) return attKeep && attKeep(); try { localStorage.setItem(config.key, JSON.stringify(r)); } catch (e) {} };
  const freeKey = () => { const w = who(); return 'mm-talk-bonus-' + (w.user ? w.user.id : 'guest'); };
  let metaT = 0, synced = null;
  const balance = {
    attach(S, keep) { att = S; attKeep = keep; },
    record,
    /* what they have right now: paid minutes if they’ve paid, otherwise the app’s free minutes (fresh: never offered yet) */
    get() {
      if (att) return { paid: !!att.paidId, left: Math.max(0, att.left | 0) };   // on the builder page: its own minutes, free or paid
      const b = record(); if (b && b.paidId) return { paid: true, left: Math.max(0, b.left | 0) };
      let v = localStorage.getItem(freeKey()); const w = who(), md = w.user && w.user.user_metadata ? w.user.user_metadata.mm_talk_left : null;
      if (v === null && md != null) { v = String(md); localStorage.setItem(freeKey(), v); }
      return v === null ? { fresh: true, left: 0 } : { left: Math.max(0, +v | 0) }; },
    set(left) {
      left = Math.max(0, left | 0); const b = record();
      if (att || (b && b.paidId)) { b.left = left; return save(b); }
      localStorage.setItem(freeKey(), String(left));
      const w = who(); if (w.user && w.client) { clearTimeout(metaT); metaT = setTimeout(balance.flush, 4000); } },
    /* write their free minutes to their account now (on yes, and when she closes) rather than after the usual pause */
    flush() { clearTimeout(metaT); metaT = 0; const w = who(), v = localStorage.getItem(freeKey()); if (!w.user || !w.client || v === null) return;
      if (record().paidId) return; w.client.auth.updateUser({ data: { mm_talk_left: +v | 0 } }).catch(() => {}); },
    /* once per sign-in, their account is the truth: minutes given or taken away in the admin show up here. An admin
       reset leaves a time in their account: mm_talk_reset clears this phone’s copy of the free minutes (so they’re
       offered again), and mm_talk_fresh also starts the conversation over on this phone (onFresh) */
    async sync(onFresh) {
      const w = who(); if (!w.user || !w.client || synced === w.user.id) return; synced = w.user.id;
      try { const { data } = await w.client.auth.getUser(); const md = (data && data.user && data.user.user_metadata) || {};
        w.user.user_metadata = md;   // the copy kept with the sign-in can be days old
        const mark = (name, f) => { const k = 'mm-talk-' + name + '-' + w.user.id, t = +new Date(md['mm_talk_' + name] || 0) || 0;
          if (t > (+localStorage.getItem(k) || 0)) { localStorage.setItem(k, String(t)); f(); return true; } return false; };
        mark('fresh', () => { localStorage.removeItem(freeKey()); onFresh && onFresh(); });
        mark('reset', () => localStorage.removeItem(freeKey()));
        if (metaT || record().paidId) return;   // a write of their own is on its way: theirs wins
        if (md.mm_talk_left != null) localStorage.setItem(freeKey(), String(Math.max(0, +md.mm_talk_left | 0)));
      } catch (e) {} },
    /* a fresh grant: the builder’s game win (left and cap both start here) */
    grant(sec) { const b = record(); b.left = sec; b.cap = sec; save(b); },
    /* more minutes on top: an extra session, the year */
    add(sec) { const b = record(); b.left = (b.left || 0) + sec; b.cap = (b.cap || 0) + sec; save(b); },
    /* back from the $5 checkout (?paid=<session>): 25 minutes, once per checkout. True when it’s new */
    credit(sid) { const b = record(); let fresh = false;
      if (b.paidId !== sid) { b.paidId = sid; b.left = (b.left || 0) + config.paidMinutes * 60; b.cap = b.left; fresh = true; }
      b.paid = true; save(b); return fresh; },
    /* a thank-you for feedback: 5 more minutes, once, for someone who paid */
    bonus() { const b = record(); if (b.bonus || !b.paidId) return false; b.bonus = 1; b.left += config.bonusMinutes * 60; b.cap = (b.cap || 0) + config.bonusMinutes * 60; save(b); return true; },
    /* several sessions bought at once: the Stripe webhook records how many, and the rest are added here */
    checkQty(done, n = 0) { const b = record(); if (!b.paidId || b.qtyDone || !/^cs_/.test(b.paidId)) return;
      post('paid', { sid: b.paidId }).then(r => r.json()).then(j => {
        if (!j.found) { if (n < 8) setTimeout(() => balance.checkQty(done, n + 1), 2500); return; }
        const b2 = record(); b2.qtyDone = true; const q = Math.min(10, Math.max(1, j.quantity | 0));
        if (q > 1) { b2.left += (q - 1) * config.paidMinutes * 60; b2.cap = (b2.cap || 0) + (q - 1) * config.paidMinutes * 60; }
        save(b2); done && done(q); }).catch(() => {}); },
  };

  /* ---------- her clock ----------
     Runs once a second while someone is with her, only while the page is in view (and, where idleMs is given, while
     they’re active or she’s answering). At zero, out() is called once. */
  let lastAct = Date.now(); ['pointerdown', 'keydown', 'scroll'].forEach(e => addEventListener(e, () => lastAct = Date.now(), { passive: true }));
  const clocks = {};
  const clock = {
    run(name, o) { clock.stop(name); const tick = () => {
        if (o.alive && !o.alive()) return clock.stop(name);
        if (document.hidden || (o.idleMs && !(o.busy && o.busy()) && Date.now() - lastAct > o.idleMs)) return;
        const left = Math.max(0, balance.get().left - 1); balance.set(left); o.paint && o.paint(left);
        if (left <= 0 && !(o.busy && o.busy())) { clock.stop(name); o.out && o.out(); } };
      if (o.paint) o.paint(balance.get().left); clocks[name] = setInterval(tick, 1000); },
    stop(name) { clearInterval(clocks[name]); delete clocks[name]; },
  };

  /* ---------- paying ---------- */
  const pay = {
    get link() { return config.pay; },
    open() { if (!config.pay) return; if (!window.open(config.pay, '_blank')) location.href = config.pay; },   // a new tab, so her song keeps playing here
  };

  /* ---------- speaking ---------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const mic = {
    get can() { return !!(window.SpeechRecognition || window.webkitSpeechRecognition); },
    /* listen({ lang, keep: restart after the phone’s pauses until stopped, onResult(event), onEnd, onDenied }) -> { stop } */
    listen(o) { const R = window.SpeechRecognition || window.webkitSpeechRecognition; let rec = null, open = true;
      const go = () => { rec = new R(); rec.lang = o.lang || 'en-US'; rec.interimResults = true; rec.continuous = true;
        rec.onresult = e => o.onResult && o.onResult(e);
        rec.onend = () => { rec = null; if (o.keep && open) { try { go(); } catch (_) {} } else { open = false; o.onEnd && o.onEnd(); } };
        rec.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { open = false; o.onDenied && o.onDenied(); } else if (!o.keep) { rec = null; open = false; o.onEnd && o.onEnd(); } };
        rec.start(); };
      go(); return { stop() { open = false; if (rec) { try { rec.stop(); } catch (_) {} rec = null; } }, get on() { return open; } }; },
  };

  /* ---------- the upsell card: the free minutes the first time (they start only when someone says yes), then $5 for 25 ----------
     (draft words: Mystic shapes these) */
  const minWords = sec => { sec = Math.max(0, sec | 0); const m = Math.floor(sec / 60), s = sec % 60;
    if (m && s) return `${m} min ${s} sec`; if (m) return `${m} minute${m === 1 ? '' : 's'}`; return `${s} second${s === 1 ? '' : 's'}`; };
  let noteNext = '';   // one short line she says as the drawer opens (about her minutes); shown, never saved
  function gate(o) {
    const bal = balance.get(), out = !bal.fresh, g = document.createElement('div'); g.className = 'tk-gate'; const key = o.key;
    g.innerHTML = `<div class="tg-card" role="dialog" aria-label="Mystica"><button class="tg-x" type="button" data-tg="no">Back</button>
    <img class="tg-face" src="${o.face || 'img/mystica-face.webp'}" alt="" width="96" height="96"><small>Mystica</small>
    ${out ? `<h2>That’s our free time, <em>for now.</em></h2><p>Want to keep talking? It’s $5 for ${config.paidMinutes} more minutes.</p><a class="btn tg-yes" href="${config.pay}" target="_blank" rel="noopener" data-tg="buy">Keep talking · $5</a>`
          : `<h2>You have ${config.freeMinutes} free minutes <em>with me.</em></h2><p>Want to use them now? The clock starts when you say yes.</p><button class="btn tg-yes" type="button" data-tg="yes">Yes, let’s talk</button>`}
    ${o.self ? `<button class="tg-self" type="button" data-tg="self">I’ll do it on my own</button>` : `<button class="tg-self" type="button" data-tg="no">Not now</button>`}</div>`;
    document.body.appendChild(g); requestAnimationFrame(() => g.classList.add('on'));
    const shut = () => { g.classList.remove('on'); setTimeout(() => g.remove(), 350); };
    g.addEventListener('click', e => { const b = e.target.closest('[data-tg]'); if (!b && e.target !== g) return; const a = b ? b.dataset.tg : 'no';
      if (a === 'yes') { balance.set(config.freeMinutes * 60); balance.flush(); noteNext = `Your ${config.freeMinutes} free minutes start now.`;
        track('talk_bonus_yes', { screen: key }); shut(); return setTimeout(o.go, 200); }
      if (a === 'buy') { track('talk_buy', { screen: key }); return; }
      if (a === 'self') { shut(); track('talk_self', { screen: key }); return setTimeout(o.self, 250); }
      track(out ? 'talk_out_no' : 'talk_bonus_no', { screen: key }); shut(); });
    track(out ? 'talk_out_seen' : 'talk_bonus_seen', { screen: key });
  }

  /* ---------- her conversation drawer ----------
     A short, guided conversation, or the companion who travels with them. Like a first date, it moves at the pace
     trust allows: she already knows a little, asks an easy first question, mirrors their exact words and goes one step
     deeper, then offers their words back to keep or change. Talking is invited (people open up more when they speak);
     typing is always there. Without the AI (a hiccup) the same moment still works: her questions are written here,
     and at the end they pick the lines of their own that ring truest. */
  const HEAVY = ['Nervous', 'Tired', 'Stuck', 'Overwhelmed', 'Sad'];
  const FIRST = {
    old: { 1: 'What does a normal weekday look like for you lately?',
           2: 'Who do you spend most of your time with these days?',
           3: 'What does a normal week of work look like for you right now?' },
    new: { 1: 'Picture a great morning, a year from now. What do you notice first?',
           2: 'Picture you and the people you love, a year from now. What’s different?',
           3: 'Picture your work a year from now, going really well. What are you doing?' },
  };
  const FIRST_OPTS = {
    old: { 1: ['Busy from the moment I wake up', 'Taking care of everyone but me', 'The same thing, every day'],
           2: ['My family', 'People at work', 'Mostly on my own'],
           3: ['Busy, but not fulfilled', 'Doing what’s expected of me', 'Working hard, playing small'] },
    new: { 1: ['I feel rested and light', 'I wake up excited', 'I feel at home in my body'],
           2: ['We laugh more', 'I say what I really feel', 'We’re closer than ever'],
           3: ['Doing work I love', 'Helping people I care about', 'Sharing my real gifts'] },
    bigger: ['I wake up excited', 'I’m doing what I love', 'I feel free'],
  };
  const NEXT_OPTS = {
    old: [['Time for me', 'My health', 'My own dreams'], ['For getting me through', 'For working so hard', 'For never giving up']],
    new: [['I’d make time for me', 'I’d say no more often', 'I’d follow my heart'], ['I feel free', 'I feel calm and sure', 'I feel alive']],
    bigger: [['Doing it with people I love', 'Reaching more people', 'Feeling it every day'], ['My family', 'The people I help', 'Everyone around me']],
  };
  const NEXT = {
    old: ['Thank you for telling me. What usually gets left out?',
          'That version of you got you here. What would you thank them for?'],
    new: ['I love that. What would you do differently on a normal day?',
          'How does it feel to be that person?'],
    bigger: ['I can feel it. What would make it even bigger than that?',
             'If that came true, who else would feel it?'],
  };
  const DEEP_NEXT = ['Thank you for telling me. What matters most about that?',
    'That sounds like a lot. How are you feeling about it now?',
    'What would help, even a little?',
    'What would you love to happen next?'];
  const MIC = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';

  let el = null, st = null, rec = null; const vv = window.visualViewport;

  /* open(opts): what the place passes in
       mode     'talk' (the companion drawer), 'deep', or a welcome moment: 'old' | 'new' | 'bigger'
       step     the screen: { key, label, screen, prompt, opts, fill }  (her opening question, three easy answers, where her words go)
       ctx / getCtx   what she knows about them (getCtx is read at each turn)
       thread   a conversation that travels between screens and is kept (onChange saves it)
       onUse    what to do with words she suggests; onSave(email) to keep the conversation; onClose
       intro    true to show her hello first (“Hi, I’m Mystica”, Talk with me / I’d rather type); the app skips it */
  function open(opts) {
    close(true); if (leaving) leaving();
    const DR = opts.mode === 'talk' || opts.mode === 'assist';   // the drawer: the companion (talk) and her assistant mode (assist, opened from a page)
    const k = +(opts.ctx && opts.ctx.pos) || 1, heavy = ((opts.ctx && opts.ctx.feelings) || []).filter(f => HEAVY.includes(f)), SRx = mic.can;
    const th = (opts.mode === 'deep' || DR) && opts.thread ? opts.thread : null;
    if (th && !th.msgs) Object.assign(th, { msgs: [], turns: 0, step: null, ai: true });
    st = { ...opts, k, th, msgs: th ? th.msgs : [], userTurns: th ? th.turns : 0, ai: th ? th.ai : true, answers: [], one: DR && !!th, view: null, note: noteNext };
    noteNext = '';
    const greet = opts.mode === 'bigger' ? 'Let’s see how big this can get. Two minutes?'
      : opts.mode === 'old' ? 'Who we’ve been can be tender. Want to talk it through? Two minutes.'
      : 'Want to dream it out loud with me? Two minutes.';
    const soft = heavy.length ? ' We’ll go gently.' : '';
    el = document.createElement('div'); el.className = 'mm-moment' + (DR ? ' drawer mm-look' : ''); el.dataset.s = opts.intro ? 'hello' : 'talk';   // straight into the conversation unless the place asks for her intro
    /* in the companion drawer she’s there in person, as on the Mystica page: her face, moving (a still of her if they’d rather less motion) */
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, img = opts.img || 'img/';
    const her = DR ? (still ? `<img class="mm-her" src="${img}mystica-call.webp" alt="" aria-hidden="true">`
      : `<video class="mm-her" src="${img}mystica-call.mp4" poster="${img}mystica-call.webp" autoplay muted loop playsinline preload="auto" aria-hidden="true"></video>`) : '';
    el.innerHTML = `<div class="mc-bg">${her}</div>
      <div class="mc-top">${DR ? '<i class="mc-grip" aria-hidden="true"></i>' : ''}<button class="mc-back" type="button" data-mm="close">${DR ? 'Close' : 'Back'}</button></div>
      <section class="mm-hello">
        <div class="mc-orb"><i class="mc-ring r3"></i><i class="mc-ring r2"></i><i class="mc-ring"></i><i class="mc-core"></i></div>
        <div class="mm-copy"><h2>Hi, I’m <em>Mystica.</em></h2><p>${greet}${soft}</p>
          ${SRx ? `<button class="btn primary mm-go" type="button" data-mm="talk">${MIC}<span>Talk with me</span></button><button class="mm-alt" type="button" data-mm="type">I’d rather type</button>`
               : `<button class="btn primary mm-go" type="button" data-mm="type"><span>Let’s begin</span></button>`}</div>
      </section>
      <section class="mm-talk">
        <div class="mc-head"><div class="mc-orb sm"><i class="mc-core"></i></div><b>Mystica</b></div>
        ${DR ? '<div class="mm-map" hidden></div>' : ''}
        ${DR ? `<div class="mm-hist" hidden><button type="button" class="mh-b" data-mm="earlier" hidden>Earlier</button><button type="button" class="mh-b mh-later" data-mm="later" hidden>Later</button></div>` : ''}
        <div class="mc-log" aria-live="polite"></div>
        ${DR ? `<div class="mm-now" hidden><button class="btn primary" type="button" data-mm="now">Back to now</button></div>` : ''}
        <div class="mm-draft" hidden><small>Your words</small><p class="mm-d"></p>
          <div class="mm-picks" hidden></div>
          <button class="btn primary" type="button" data-mm="use">Use these words</button><button class="mm-alt" type="button" data-mm="notquite">Not quite</button></div>
        <div class="mm-opts" hidden></div>
        <form class="mc-compose" novalidate>
          ${SRx ? `<button class="mm-mic" type="button" data-mm="mic" aria-label="Talk">${MIC}</button>` : ''}
          <div class="mc-field"><textarea name="say" rows="1" placeholder="${SRx ? 'Tap the mic and talk, or type' : 'Type here'}"></textarea></div>
          <button class="mc-send" type="submit" aria-label="Send"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>
        </form>
        <p class="mm-listen">Listening… tap the mic when you’re done.</p>
      </section>
      <section class="mm-done"><div class="mc-orb sm"><i class="mc-core"></i></div><h2>That took <em>heart.</em></h2>
        <p>Your words are waiting for you. I’m here whenever you want to do this for the other 4 circles, or dream bigger about what you’re building.</p>
        <button class="btn primary" type="button" data-mm="close">Back to your words</button>
        <a class="mm-more" href="${esc(opts.buy || '#')}" target="_blank" rel="noopener" data-mm="more">Mystica opens fully in January. Founding members get their first year for $50.</a></section>`;
    document.body.appendChild(el);
    el.addEventListener('click', onClick);
    el.querySelector('form').addEventListener('submit', e => { e.preventDefault(); send(); });
    const ta = el.querySelector('textarea');
    ta.addEventListener('input', () => grow(ta));
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !matchMedia('(pointer: coarse)').matches) { e.preventDefault(); send(); } });
    /* buttons beside the field keep the keyboard where it is */
    el.querySelectorAll('.mc-send, .mm-mic').forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));
    document.documentElement.classList.add('mys-open'); document.documentElement.classList.remove('mys-closing');
    if (DR) swipe(el);
    fit(); vv && vv.addEventListener('resize', fit); vv && vv.addEventListener('scroll', fit);
    requestAnimationFrame(() => requestAnimationFrame(() => el && el.classList.add('up')));
    track('mystica_moment_open', { mode: st.mode, circle: k });
    if (opts.intro) return;
    if (th) return deepBegin();
    const hi = 'Hi, I’m Mystica.' + (opts.mode === 'old' ? ' Who we’ve been can be tender.' : opts.mode === 'bigger' ? ' Let’s see how big this can get.' : ' Let’s dream a little.') + soft;
    setTimeout(() => el && say(hi), 450);
    setTimeout(() => el && begin(false), 1300);
  }

  const grow = ta => { ta.style.height = 'auto'; ta.style.height = Math.min(140, ta.scrollHeight) + 'px'; };
  /* the companion comes up as a drawer: a sliver of the screen they were on stays visible above it */
  function fit() { if (!el) return; const h = vv ? vv.height : innerHeight, d = el.classList.contains('drawer') && !document.documentElement.classList.contains('kb') ? Math.round(Math.min(56, h * .07)) : 0;
    el.style.top = ((vv ? vv.offsetTop : 0) + d) + 'px'; el.style.height = (h - d) + 'px'; }

  const met = () => { try { return sessionStorage.getItem('mm-met') === '1'; } catch (e) { return false; } };
  const markMet = () => { try { sessionStorage.setItem('mm-met', '1'); } catch (e) {} };
  function close(now) {
    stopMic();
    if (!el) return; const x = el; el = null;
    if (st && (st.userTurns >= 2 || st.used)) markMet();
    if (!now && st && st.onClose) setTimeout(() => st.onClose({ met: met() }), 480);
    if (st && (st.mode === 'talk' || st.mode === 'assist') && !att) balance.flush();
    vv && vv.removeEventListener('resize', fit); vv && vv.removeEventListener('scroll', fit);
    const html = document.documentElement;
    if (now) { html.classList.remove('mys-open', 'mys-closing'); x.parentNode && x.parentNode.removeChild(x); return; }
    html.classList.add('mys-closing'); x.style.transition = ''; x.style.transform = '';
    x.classList.add('going'); x.classList.remove('up');
    let t = 0; leaving = () => { clearTimeout(t); leaving = null; x.parentNode && x.parentNode.removeChild(x); if (!el) html.classList.remove('mys-open', 'mys-closing'); };
    const done = leaving; x.addEventListener('transitionend', e => { if (e.target === x && leaving === done) done(); });   // gone once she’s all the way down
    t = setTimeout(() => leaving === done && done(), 900);
  }
  let leaving = null;
  /* pull the drawer down by its top to put her away; let go early and she settles back */
  function swipe(box) {
    let y0 = null, dy = 0;
    box.addEventListener('touchstart', e => { y0 = e.target.closest('.mc-top, .mc-head, .mm-hist') ? e.touches[0].clientY : null; dy = 0; }, { passive: true });
    box.addEventListener('touchmove', e => { if (y0 == null || box !== el) return; dy = Math.max(0, e.touches[0].clientY - y0);
      box.style.transition = 'none'; box.style.transform = `translateY(${dy}px)`; }, { passive: true });
    box.addEventListener('touchend', () => { if (y0 == null || box !== el) return; y0 = null; box.style.transition = '';
      if (dy > 90) { track('mystica_moment_close', { mode: 'talk', turns: st.userTurns, swipe: true }); close(); } else box.style.transform = ''; }, { passive: true });
  }
  const isOpen = () => !!el;

  function onClick(e) {
    const b = e.target.closest('[data-mm]'); if (!b) return; const a = b.dataset.mm;
    if (a === 'close') { track('mystica_moment_close', { mode: st.mode, turns: st.userTurns, stage: el.dataset.s }); return close(); }
    if (a === 'talk' || a === 'type') { el.dataset.s = 'talk'; begin(a === 'talk'); return; }
    if (a === 'mic') return rec ? stopMic() : startMic();
    if (a === 'earlier' || a === 'later' || a === 'now') { const M = moments().length, at = st.view == null ? M - 1 : st.view;
      st.view = a === 'now' ? null : Math.max(0, Math.min(M - 1, at + (a === 'earlier' ? -1 : 1)));
      track('mystica_talk_history', { to: a }); return paint(a === 'earlier' ? 'back' : 'next'); }
    if (a === 'use') { const t = el.querySelector('.mm-d').textContent.trim(); if (!t) return;
      const kept = st.onUse ? st.onUse(t) : null; st.used = true; markMet(); track('mystica_moment_use', { mode: st.mode, turns: st.userTurns, ai: st.ai });
      /* a place can keep her open after using her words (the app’s five pairs): she says what happened and asks the next question */
      if (st.th && kept && kept.keep) { el.querySelector('.mm-draft').hidden = true; if (kept.say) say(kept.say, { opts: kept.opts }); opts3(kept.opts); return; }
      if (st.th) return close(); el.dataset.s = 'done'; stopMic(); return; }
    if (a === 'notquite') { el.querySelector('.mm-draft').hidden = true; say(st.ai ? 'Tell me what’s missing, in a few words.' : 'Tell me a little more, in your own words.'); el.querySelector('textarea').placeholder = 'What’s missing?'; return; }
    if (a === 'pick') { b.classList.toggle('on'); const on = [...el.querySelectorAll('.mm-picks .on')].map(x => x.dataset.t); el.querySelector('.mm-d').textContent = on.join(' '); return; }
    if (a === 'opt' && b.dataset.a && st.onAct) { track('mystica_moment_opt', { mode: st.mode, a: b.dataset.a }); return act(b.dataset.a, b.textContent); }
    if (a === 'opt') { const ta = el.querySelector('textarea'); ta.value = b.textContent; track('mystica_moment_opt', { mode: st.mode }); return send(); }
    if (a === 'card') { const m = cardMsg(); if (!m || m.card.done || !st.onCard) return; track('mystica_card', { v: b.dataset.v }); return busyRun(() => st.onCard(m, b.dataset.v === 'yes')); }
    if (a === 'map' && st.onMap) { if (el.classList.contains('thinking')) return; track('mystica_map', { i: b.dataset.i }); return busyRun(() => st.onMap(+b.dataset.i)); }
    if (a === 'more') track('mystica_moment_more', { mode: st.mode });
    if (a === 'nosave') { const c = b.closest('.mm-save'); if (c) c.remove(); if (st) st.saveEl = null; track('mystica_talk_save_no', {}); }
  }

  /* as a companion: the conversation so far comes back, and when they’ve moved to a new screen she meets them there */
  function deepBegin() {
    if (st.one) return talkBegin();
    const th = st.th, log = el.querySelector('.mc-log'), stp = st.step || {};
    th.msgs.forEach(m => { const p = document.createElement('p'); p.className = (m.role === 'assistant' ? 'm' : 'u') + ' in'; p.textContent = m.text; log.appendChild(p); });
    log.scrollTop = log.scrollHeight;
    const fresh = !th.msgs.length, moved = th.step !== stp.key;
    th.step = stp.key;
    if (fresh && !st.met) setTimeout(() => el && say(st.mode === 'talk' ? 'Hi, I’m Mystica.' : 'Hi, I’m Mystica. I’m right here the whole way. Go as deep as you like, about anything on any page.'), 450);
    if (fresh || moved) setTimeout(() => { if (!el) return; if (!fresh) bubble('sep', stp.label || 'A new page'); say(stp.prompt || 'What’s coming up for you here?'); opts3(stp.opts); }, fresh ? 900 : 350);
    else setTimeout(() => el && opts3(stp.opts), 300);
    track('mystica_moment_begin', { mode: 'deep', step: stp.key, resumed: !fresh });
  }

  /* ---------- the companion drawer, one moment at a time ----------
     Like her first conversation: what’s on screen is her one current question (and its three answers). Earlier moments
     slide away; “Earlier” steps back through them and “Later” / “Back to now” forward again. The whole conversation is
     still kept and sent to her, so she remembers. Each moment is one of her messages and their answer to it.
     Her messages can carry: o (the screen whose opening question it is), lb (that screen’s name), opts (the answers
     to tap), nx (her next question if she can’t be reached), ai (a reply of hers, not an opening question). */
  const moments = () => { const M = []; st.msgs.forEach(m => { if (m.role === 'assistant') M.push({ a: m, u: [] }); else if (M.length) M[M.length - 1].u.push(m.text); }); return M; };
  /* opening Talk again never stacks her questions: an opening question nobody answered gives way to the one for the
     screen they’re on now (also tidying conversations saved before this, where they piled up) */
  function tidy(th, key) {
    const ms = th.msgs; let n = 0;
    for (let i = ms.length - 2; i >= 0; i--) if (ms[i].role === 'assistant' && ms[i + 1].role === 'assistant' && (ms[i].o || !ms[i].ai)) { ms.splice(i, 1); n++; }
    const last = ms[ms.length - 1];
    if (last && last.role === 'assistant' && (last.o || !last.ai) && last.o !== key) { ms.pop(); n++; }
    return n;
  }
  function talkBegin() {
    const th = st.th, stp = st.step || {}, moved = th.step !== stp.key, tidied = tidy(th, stp.key);
    const ms = th.msgs, last = ms[ms.length - 1], never = !ms.some(m => m.role === 'user');
    const ask = !last || (last.role === 'user' ? moved : last.ai ? moved : false);
    if (never && st.mode === 'talk' && !st.met) st.hello = 'Hi, I’m Mystica.';   // met: she’s already introduced herself
    if (ask) ms.push({ role: 'assistant', text: stp.prompt || 'What’s on your mind?', o: stp.key, lb: stp.label || '', opts: stp.opts || null, nx: stp.next || '' });
    th.step = stp.key; if (ask || tidied) changed();
    paint('in');
    track('mystica_moment_begin', { mode: 'deep', step: stp.key, resumed: !never, tidied });
  }
  const line = (box, cls, text) => { const p = document.createElement('p'); p.className = cls + ' in'; p.textContent = text; box.appendChild(p); return p; };
  /* draw one moment: the current one (live), or an earlier one they stepped back to */
  function paint(dir) {
    if (!el) return; const log = el.querySelector('.mc-log'), M = moments();
    if (st.view != null && st.view >= M.length - 1) st.view = null;
    const live = st.view == null, k = live ? M.length - 1 : st.view, mo = M[k];
    const box = document.createElement('div'); box.className = 'mm-mo' + (dir ? ' mo-' + dir : '');
    if (live && st.note) line(box, 'tnote', st.note);   // her minutes, in one small line
    if (mo && mo.a.lb) line(box, 'sep', mo.a.lb);
    if (mo && mo.a.tn) line(box, 'tnote', mo.a.tn);   // a small line before her words (assistant mode: “Saved”, “Noted for Claude”)
    if (mo) { const t = (live && st.hello && mo.a.o ? st.hello + '\n' : '') + mo.a.text;
      /* assistant mode: one short idea per balloon (her lines are split where she breaks them) */
      if (st.mode === 'assist') t.split('\n').map(x => x.trim()).filter(Boolean).forEach(x => line(box, 'm', x)); else line(box, 'm', t);
      if (mo.a.card) box.appendChild(cardEl(mo.a, live && !mo.u.length));
      mo.u.forEach(t => line(box, 'u', t)); }
    if (live && st.saveEl) box.appendChild(st.saveEl);
    mapPaint();
    const old = [...log.querySelectorAll('.mm-mo')];
    old.forEach(o => { if (o.classList.contains('mo-gone') || o.classList.contains('mo-gone-down')) return;
      o.style.top = o.offsetTop + 'px'; o.classList.add(dir === 'back' ? 'mo-gone-down' : 'mo-gone'); setTimeout(() => o.remove(), 420); });
    log.appendChild(box); log.scrollTop = log.scrollHeight;
    el.classList.toggle('past', !live);
    const h = el.querySelector('.mm-hist'), e1 = h.querySelector('[data-mm=earlier]'), e2 = h.querySelector('[data-mm=later]');
    e1.hidden = k <= 0; e2.hidden = live; h.hidden = e1.hidden && e2.hidden;
    el.querySelector('.mm-now').hidden = live;
    if (live) opts3(mo && !mo.u.length ? mo.a.opts : null, true); else opts3(null);
  }
  function begin(talk) {
    if (st.th) { el.dataset.s = 'talk'; deepBegin(); if (talk) setTimeout(startMic, 2200); return; }
    const first = st.mode === 'bigger' ? 'Picture it all true, a year from now. What’s a normal day like?' : FIRST[st.mode][st.k] || FIRST[st.mode][1];
    say(first); opts3(st.mode === 'bigger' ? FIRST_OPTS.bigger : FIRST_OPTS[st.mode][st.k] || FIRST_OPTS[st.mode][1]);
    if (talk) setTimeout(startMic, 900);   // the tap on “Talk with me” is the permission; the browser asks once
    track('mystica_moment_begin', { mode: st.mode, talk });
  }

  function bubble(cls, text) {
    const log = el.querySelector('.mc-log'), p = document.createElement('p'); p.className = cls; p.textContent = text;
    ([...log.querySelectorAll('.mm-mo:not(.mo-gone):not(.mo-gone-down)')].pop() || log).appendChild(p); requestAnimationFrame(() => p.classList.add('in')); log.scrollTop = log.scrollHeight; return p;
  }
  /* three ways to answer: tap one of three, type, or speak */
  function opts3(list, own) {
    const box = el && el.querySelector('.mm-opts'); if (!box) return;
    if (st.one && list && !own) return;   // in the drawer the moment draws its own answers
    if (!list || !list.length) { box.hidden = true; box.innerHTML = ''; return; }
    /* an answer can also be an action ({ t: what it says, a: what it does }), handled by the place (assistant mode) */
    box.innerHTML = list.slice(0, 3).map((o, i) => { const t = typeof o === 'string' ? o : o.t, a = typeof o === 'string' ? '' : o.a || '';
      return `<button type="button" class="qchip${a ? ' act' : ''}" data-mm="opt"${a ? ` data-a="${esc(a)}"` : ''} style="--d:${i * 70}ms">${esc(t)}</button>`; }).join('');
    box.hidden = false;
    requestAnimationFrame(() => { const log = el.querySelector('.mc-log'); log.scrollTop = log.scrollHeight; });   // her latest words stay in view above the options
  }
  function say(text, x) { st.msgs.push({ role: 'assistant', text, ...(x || {}) }); changed();
    if (st.one) { st.view = null; return paint('next'); } return bubble('m', text); }
  const changed = () => { if (st && st.th && st.onChange) { st.th.turns = st.userTurns; try { st.onChange(st.th); } catch (e) {} } };
  /* ---------- assistant mode: what the place can do in the drawer ----------
     A tapped action answers her question (it shows as their reply), then the place goes on: st.onAct(a, label).
     A proposal card (a message’s card: { label, was, now, yes, no }) waits for “Update it” / “Keep mine”: st.onCard(msg, yes).
     The map (st.map() -> { stops: [{ label, done }], at }) shows where they are in a guided walk; a tap on a stop: st.onMap(i). */
  const thinking = on => { if (!el) return null; el.classList.toggle('thinking', on); if (!on) { el.querySelectorAll('.mc-log .dots').forEach(d => d.remove()); return null; }
    opts3(null); const d = bubble('m dots', ''); d.innerHTML = '<i></i><i></i><i></i>'; return d; };
  async function busyRun(f) { if (!el || el.classList.contains('thinking')) return; thinking(true);
    let x = null; try { x = await f(); } catch (e) { console.error(e); }
    await new Promise(z => setTimeout(z, 250)); if (!el) return; thinking(false); if (x && x.say) say(x.say, x.x || {}); else paint(); }
  function act(a, label) {
    if (!el || el.classList.contains('thinking')) return;
    if (st.view != null) st.view = null;
    st.note = st.hello = ''; opts3(null);
    st.msgs.push({ role: 'user', text: label, act: a }); st.userTurns++; changed(); paint('next');
    return busyRun(() => st.onAct(a, label));
  }
  const cardMsg = () => { const M = moments(), mo = M[M.length - 1]; return mo && mo.a.card ? mo.a : null; };
  function cardEl(m, live) {
    const c = m.card, d = document.createElement('div'); d.className = 'mm-card in' + (c.done ? ' done' : '');
    d.innerHTML = `<small>${esc(c.label || 'Your words')}</small>${c.was ? `<div class="mm-was"><i>Now</i>${esc(c.was)}</div>` : ''}<div class="mm-new">${c.was ? '<i>New</i>' : ''}${esc(c.now)}</div>`
      + (c.done ? `<div class="mm-cdone">${esc(c.done === 'yes' ? (c.yesd || 'Saved') : (c.nod || 'Kept as it was'))}</div>`
        : live ? `<div class="mm-cb"><button class="btn primary" type="button" data-mm="card" data-v="yes">${esc(c.yes || 'Update it')}</button><button class="mm-alt" type="button" data-mm="card" data-v="no">${esc(c.no || 'Keep mine')}</button></div>` : '');
    d.querySelectorAll('button').forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));
    return d;
  }
  function mapPaint() {
    const box = el && el.querySelector('.mm-map'); if (!box) return;
    const m = st.map ? st.map() : null, list = m && m.stops, at = m && m.at != null ? m.at : -1;
    if (!list || !list.length) { box.hidden = true; box.innerHTML = ''; return; }
    box.innerHTML = `<ol aria-label="Where we are">${list.map((p, i) => `<li class="${i === at ? 'on' : ''}${p.done ? ' done' : ''}"><button type="button" data-mm="map" data-i="${i}" aria-current="${i === at}"><i></i><span>${esc(p.label)}</span></button></li>`).join('')}</ol>`;
    box.hidden = false;
  }
  /* the place drives the drawer: say something, or redraw it (after a save, or a jump on the map) */
  const drawer = {
    say(text, x) { if (el) say(text, x || {}); },
    repaint() { if (el) paint(); },
    get open() { return !!el; },
  };

  /* after a couple of exchanges, if they’re not signed in: keep this conversation, with just an email */
  function saveCard() {
    if (!el || !st.th || st.mode !== 'talk' || st.signed || st.th.saveAsked || st.userTurns < 2 || !st.onSave) return;
    st.th.saveAsked = true; changed();
    const log = el.querySelector('.mc-log'), c = document.createElement('div'); c.className = 'mm-save in'; if (st.one) st.saveEl = c;
    c.innerHTML = `<b>Keep our conversation?</b>
      <form novalidate><div class="mc-field"><input type="email" name="em" inputmode="email" autocomplete="email" placeholder="you@email.com" aria-label="Your email"></div><button class="btn primary" type="submit">Keep it</button></form>
      <button class="mm-alt" type="button" data-mm="nosave">Not now</button><p class="mm-save-n" hidden></p>`;
    ([...log.querySelectorAll('.mm-mo:not(.mo-gone):not(.mo-gone-down)')].pop() || log).appendChild(c); log.scrollTop = log.scrollHeight;
    c.querySelector('button[type=submit]').addEventListener('mousedown', e => e.preventDefault());
    c.querySelector('form').addEventListener('submit', async e => { e.preventDefault();
      const i = c.querySelector('input'), n = c.querySelector('.mm-save-n'), b = c.querySelector('button[type=submit]'), v = i.value.trim();
      if (!/^\S+@\S+\.\S+$/.test(v)) { const f = i.closest('.mc-field'); f.classList.remove('nudge'); void f.offsetWidth; f.classList.add('nudge'); n.hidden = false; n.textContent = 'That email doesn’t look quite right.'; return; }
      b.disabled = true; b.textContent = 'Sending…'; const r = await st.onSave(v).catch(er => ({ error: er && er.message }));
      if (r && r.error) { b.disabled = false; b.textContent = 'Keep it'; n.hidden = false; n.textContent = 'Couldn’t send it. ' + r.error; return; }
      track('mystica_talk_saved', {}); c.innerHTML = `<b>Check your email.</b><p>Tap the link, and I’ll be right here.</p>`; });
    track('mystica_talk_save_ask', {});
  }

  async function send() {
    const ta = el.querySelector('textarea'), text = ta.value.trim(); if (!text || el.classList.contains('thinking')) return;
    if (st.one) { st.note = st.hello = ''; if (st.view != null) { st.view = null; paint(); } }   // her hello and the time line belong to the moment she opened on
    stopMic(); opts3(null); ta.value = ''; grow(ta); ta.placeholder = mic.can ? 'Tap the mic and talk, or type' : 'Type here';
    bubble('u', text); st.msgs.push({ role: 'user', text }); st.answers.push(text); st.userTurns++; if (st.th) st.th.turns = st.userTurns; changed();
    el.querySelector('.mm-draft').hidden = true;
    const dots = bubble('m dots', ''); dots.innerHTML = '<i></i><i></i><i></i>'; el.classList.add('thinking');
    let r = null;
    if (st.onTurn) {   // assistant mode: the place answers (it asks her server itself, and has its own fallback)
      let x = null; try { x = await st.onTurn(text); } catch (e) { console.error(e); }
      if (!el) return; dots.parentNode && dots.parentNode.removeChild(dots); el.classList.remove('thinking');
      if (x && x.say) say(x.say, x.x || {}); return;
    }
    if (st.ai) {
      try { const ctx = st.th && st.getCtx ? st.getCtx() : st.ctx; r = await turn(st.mode, { ctx, messages: st.msgs }); }
      catch (e) { st.ai = false; r = null; }
      if (st.th) st.th.ai = st.ai;
    }
    await new Promise(z => setTimeout(z, r ? 200 : 900));
    if (!el) return; dots.parentNode && dots.parentNode.removeChild(dots); el.classList.remove('thinking');
    if (r) { say(r.say, { ai: 1, opts: r.draft && st.onUse ? null : (r.options || null) }); if (r.draft && st.onUse) offer(r.draft); else opts3(r.options); saveCard(); return; }
    /* as a companion without the AI: she keeps listening, with gentle questions that go one layer down */
    if (st.th) { const prev = [...st.msgs].reverse().find(m => m.role === 'assistant'), nx = prev && prev.o && prev.nx;
      say(nx || DEEP_NEXT[(st.th.turns - 1) % DEEP_NEXT.length], { ai: 1 }); saveCard(); return; }
    /* her written path: two questions, then their own lines to choose from */
    const n = st.answers.length;
    if (n <= 2 && NEXT[st.mode][n - 1]) { say(NEXT[st.mode][n - 1]); opts3(NEXT_OPTS[st.mode][n - 1]); return; }
    say('Thank you. Here’s what you told me. Tap the lines that ring truest, and they become your words.');
    offer(null);
  }

  function offer(draft) {
    const box = el.querySelector('.mm-draft'), d = box.querySelector('.mm-d'), picks = box.querySelector('.mm-picks');
    if (draft) { d.textContent = draft; picks.hidden = true; }
    else {
      const lines = st.answers.join(' ').split(/(?<=[.!?])\s+/).map(x => x.trim()).filter(x => x.length > 2).slice(0, 8);
      picks.innerHTML = lines.map(t => `<button type="button" class="qchip" data-mm="pick" data-t="${esc(t)}">${esc(t)}</button>`).join('');
      picks.hidden = false; d.textContent = '';
    }
    box.hidden = false; requestAnimationFrame(() => { const log = el.querySelector('.mc-log'); log.scrollTop = log.scrollHeight; });
  }

  /* in the drawer, speaking fills the field: they can read it, change it, then send */
  function startMic() {
    if (!mic.can || rec || !el) return; const ta = el.querySelector('textarea'), base = ta.value ? ta.value.trim() + ' ' : '';
    try {
      rec = mic.listen({ lang: navigator.language || 'en-US',
        onResult: e => { let t = ''; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; ta.value = base + t.trim(); grow(ta); },
        onEnd: () => { rec = null; el && el.classList.remove('listening'); }, onDenied: () => { rec = null; el && el.classList.remove('listening'); } });
      el.classList.add('listening'); el.classList.add('spoke'); track('mystica_moment_mic', { mode: st.mode });
    } catch (e) { rec = null; }
  }
  function stopMic() { if (rec) { try { rec.stop(); } catch (e) {} rec = null; } el && el.classList.remove('listening'); }

  /* ---------- the drawer with her clock, and the gate in front of it ----------
     talk({ timed, key, open, self }): when timed (in the app, signed in), the first time shows the free-minutes offer,
     and with no minutes left the $5 offer; while she’s open her clock runs, and at zero the offer comes up in her place.
     open() opens the drawer with the place’s context; self() is “I’ll do it on my own” (only where there’s something to do). */
  function talk(o) {
    if (o.timed) { const b = balance.get(); if (b.fresh || b.left <= 0) return gate({ key: o.key, go: () => talk(o), self: o.self });
      /* already running: one short line says how much time is left */
      if (!noteNext) noteNext = b.paid ? `You have ${minWords(b.left)} left with me.` : `You have ${minWords(b.left)} of free time left.`; }
    if (o.timed) setTimeout(() => clock.run('talk', { alive: isOpen,
      paint: left => { const m = el; if (!m) return; let ch = m.querySelector('.tk-clock'); if (!ch) { ch = document.createElement('span'); ch.className = 'tk-clock'; const top = m.querySelector('.mc-top'); top && top.appendChild(ch); }
        ch.textContent = mmss(left) + (balance.get().paid ? '' : ' free'); ch.classList.toggle('low', left < 30); },
      out: () => { track('talk_minutes_out', { paid: !!balance.get().paid }); close(); setTimeout(() => talk(o), 500); } }), 600);
    return o.open();
  }

  /* where the app keeps who’s signed in (for the free minutes that follow them) */
  const setup = o => { if (o.who) who = o.who; };

  const MC = { minWords, config, esc, curly, mmss, post, ask, turn, balance, clock, pay, mic, gate, open, close, met, isOpen, talk, setup, drawer };
  window.MysticaCore = window.MC = MC;
  window.MysticaMoment = { open, close, met };   // the name the app has always used
})();
