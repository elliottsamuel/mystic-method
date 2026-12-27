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
  const MOMENT = ['old', 'new', 'bigger', 'deep', 'talk'];   // her conversations in the app; every other mode is the builder’s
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
  let metaT = 0;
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
      const w = who(); if (w.user && w.client) { clearTimeout(metaT); metaT = setTimeout(() => w.client.auth.updateUser({ data: { mm_talk_left: left } }).catch(() => {}), 4000); } },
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

  /* ---------- the upsell card: three free minutes the first time, then $5 for 25 (draft words: Mystic shapes these) ---------- */
  function gate(o) {
    const bal = balance.get(), out = !bal.fresh, g = document.createElement('div'); g.className = 'tk-gate'; const key = o.key;
    g.innerHTML = `<div class="tg-card" role="dialog" aria-label="Mystica"><button class="tg-x" type="button" data-tg="no">Back</button>
    <img class="tg-face" src="${o.face || 'img/mystica-face.webp'}" alt="" width="96" height="96"><small>Mystica</small>
    ${out ? `<h2>That’s our time, <em>for now.</em></h2><p>Keep going with me: ${config.paidMinutes} more minutes for $5.</p><a class="btn tg-yes" href="${config.pay}" target="_blank" rel="noopener" data-tg="buy">Keep going · $5</a>`
          : `<h2>Mystica is <em>$500 a month</em> from January.</h2><p>Would you like ${config.freeMinutes} minutes free?</p><button class="btn tg-yes" type="button" data-tg="yes">Yes, ${config.freeMinutes} minutes free</button>`}
    ${o.self ? `<button class="tg-self" type="button" data-tg="self">I’ll do it on my own</button>` : `<button class="tg-self" type="button" data-tg="no">Not now</button>`}</div>`;
    document.body.appendChild(g); requestAnimationFrame(() => g.classList.add('on'));
    const shut = () => { g.classList.remove('on'); setTimeout(() => g.remove(), 350); };
    g.addEventListener('click', e => { const b = e.target.closest('[data-tg]'); if (!b && e.target !== g) return; const a = b ? b.dataset.tg : 'no';
      if (a === 'yes') { balance.set(config.freeMinutes * 60); track('talk_bonus_yes', { screen: key }); shut(); return setTimeout(o.go, 200); }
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
           2: 'Who do you spend most of your time with these days, and how do you usually show up with them?',
           3: 'What does a normal week of work look like for you right now?' },
    new: { 1: 'Picture a morning a year from now when you feel completely like yourself. What’s the first thing you notice?',
           2: 'Picture a year from now with the people who matter most. What’s different about how you are together?',
           3: 'Picture your work a year from now, going better than you dared hope. What are you doing, and who is it for?' },
  };
  const FIRST_OPTS = {
    old: { 1: ['Busy from the moment I wake up', 'Taking care of everyone but me', 'The same thing, every day'],
           2: ['I keep the peace', 'I give more than I get', 'I hold back what I feel'],
           3: ['Busy, but not fulfilled', 'Doing what’s expected of me', 'Working hard, playing small'] },
    new: { 1: ['I feel rested and light', 'I wake up excited', 'I feel at home in my body'],
           2: ['We laugh more', 'I say what I really feel', 'We’re closer than ever'],
           3: ['Doing work I love', 'Helping people I care about', 'Sharing my real gifts'] },
    bigger: ['I wake up excited', 'I’m doing what I love', 'I feel free'],
  };
  const NEXT_OPTS = {
    old: [['Everyone else comes first', 'My health gets left out', 'My own dreams wait'], ['For getting me through', 'For working so hard', 'For never giving up']],
    new: [['I’d make time for me', 'I’d say no more often', 'I’d follow my heart'], ['I feel free', 'I feel calm and sure', 'I feel alive']],
    bigger: [['Doing it with people I love', 'Reaching more people', 'Feeling it every day'], ['My family', 'The people I help', 'Everyone around me']],
  };
  const NEXT = {
    old: ['Thank you for telling me. In the middle of all that, what usually comes first for you, and what gets left out?',
          'That version of you got you here. If you could thank them for one thing, what would it be?'],
    new: ['I love that. What would you be doing differently on a normal day, if that were already true?',
          'And how does it feel, being that person? Say it as if it’s already true.'],
    bigger: ['I can feel it. What would make it even bigger than that?',
             'And if that came true, who else would feel the difference?'],
  };
  const DEEP_NEXT = ['Thank you for trusting me with that. What feels most important about it?',
    'That took a lot to get through. What does it tell you about who you are?',
    'If the you who already has this life were sitting with you now, what would they say?',
    'Where do you feel that in your body right now?'];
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
    close(true);
    const k = +(opts.ctx && opts.ctx.pos) || 1, heavy = ((opts.ctx && opts.ctx.feelings) || []).filter(f => HEAVY.includes(f)), SRx = mic.can;
    const th = (opts.mode === 'deep' || opts.mode === 'talk') && opts.thread ? opts.thread : null;
    if (th && !th.msgs) Object.assign(th, { msgs: [], turns: 0, step: null, ai: true });
    st = { ...opts, k, th, msgs: th ? th.msgs : [], userTurns: th ? th.turns : 0, ai: th ? th.ai : true, answers: [] };
    const greet = opts.mode === 'bigger' ? 'Let’s see how big this can get. Two minutes?'
      : opts.mode === 'old' ? 'Who we’ve been can be tender. Want to talk it through? Two minutes.'
      : 'Want to dream it out loud with me? Two minutes.';
    const soft = heavy.length ? ' We’ll go gently.' : '';
    el = document.createElement('div'); el.className = 'mm-moment' + (opts.mode === 'talk' ? ' drawer mm-look' : ''); el.dataset.s = opts.intro ? 'hello' : 'talk';   // straight into the conversation unless the place asks for her intro
    /* in the companion drawer she’s there in person, as on the Mystica page: her face, moving (a still of her if they’d rather less motion) */
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, img = opts.img || 'img/';
    const her = opts.mode === 'talk' ? (still ? `<img class="mm-her" src="${img}mystica-call.webp" alt="" aria-hidden="true">`
      : `<video class="mm-her" src="${img}mystica-call.mp4" poster="${img}mystica-call.webp" autoplay muted loop playsinline preload="auto" aria-hidden="true"></video>`) : '';
    el.innerHTML = `<div class="mc-bg">${her}</div>
      <div class="mc-top">${opts.mode === 'talk' ? '<i class="mc-grip" aria-hidden="true"></i>' : ''}<button class="mc-back" type="button" data-mm="close">${opts.mode === 'talk' ? 'Close' : 'Back'}</button></div>
      <section class="mm-hello">
        <div class="mc-orb"><i class="mc-ring r3"></i><i class="mc-ring r2"></i><i class="mc-ring"></i><i class="mc-core"></i></div>
        <div class="mm-copy"><h2>Hi, I’m <em>Mystica.</em></h2><p>${greet}${soft}</p>
          ${SRx ? `<button class="btn primary mm-go" type="button" data-mm="talk">${MIC}<span>Talk with me</span></button><button class="mm-alt" type="button" data-mm="type">I’d rather type</button>`
               : `<button class="btn primary mm-go" type="button" data-mm="type"><span>Let’s begin</span></button>`}</div>
      </section>
      <section class="mm-talk">
        <div class="mc-head"><div class="mc-orb sm"><i class="mc-core"></i></div><b>Mystica</b></div>
        <div class="mc-log" aria-live="polite"></div>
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
    document.documentElement.classList.add('mys-open');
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
    document.documentElement.classList.remove('mys-open');
    vv && vv.removeEventListener('resize', fit); vv && vv.removeEventListener('scroll', fit);
    if (now) { x.parentNode && x.parentNode.removeChild(x); return; }
    x.classList.remove('up'); setTimeout(() => x.parentNode && x.parentNode.removeChild(x), 450);
  }
  const isOpen = () => !!el;

  function onClick(e) {
    const b = e.target.closest('[data-mm]'); if (!b) return; const a = b.dataset.mm;
    if (a === 'close') { track('mystica_moment_close', { mode: st.mode, turns: st.userTurns, stage: el.dataset.s }); return close(); }
    if (a === 'talk' || a === 'type') { el.dataset.s = 'talk'; begin(a === 'talk'); return; }
    if (a === 'mic') return rec ? stopMic() : startMic();
    if (a === 'use') { const t = el.querySelector('.mm-d').textContent.trim(); if (!t) return;
      const kept = st.onUse ? st.onUse(t) : null; st.used = true; markMet(); track('mystica_moment_use', { mode: st.mode, turns: st.userTurns, ai: st.ai });
      /* a place can keep her open after using her words (the app’s five pairs): she says what happened and asks the next question */
      if (st.th && kept && kept.keep) { el.querySelector('.mm-draft').hidden = true; if (kept.say) say(kept.say); opts3(kept.opts); return; }
      if (st.th) return close(); el.dataset.s = 'done'; stopMic(); return; }
    if (a === 'notquite') { el.querySelector('.mm-draft').hidden = true; say(st.ai ? 'Tell me what’s missing, in a few words.' : 'Tell me a little more, in your own words.'); el.querySelector('textarea').placeholder = 'What’s missing?'; return; }
    if (a === 'pick') { b.classList.toggle('on'); const on = [...el.querySelectorAll('.mm-picks .on')].map(x => x.dataset.t); el.querySelector('.mm-d').textContent = on.join(' '); return; }
    if (a === 'opt') { const ta = el.querySelector('textarea'); ta.value = b.textContent; track('mystica_moment_opt', { mode: st.mode }); return send(); }
    if (a === 'more') track('mystica_moment_more', { mode: st.mode });
    if (a === 'nosave') { const c = b.closest('.mm-save'); if (c) c.remove(); track('mystica_talk_save_no', {}); }
  }

  /* as a companion: the conversation so far comes back, and when they’ve moved to a new screen she meets them there */
  function deepBegin() {
    const th = st.th, log = el.querySelector('.mc-log'), stp = st.step || {};
    th.msgs.forEach(m => { const p = document.createElement('p'); p.className = (m.role === 'assistant' ? 'm' : 'u') + ' in'; p.textContent = m.text; log.appendChild(p); });
    log.scrollTop = log.scrollHeight;
    const fresh = !th.msgs.length, moved = th.step !== stp.key;
    th.step = stp.key;
    if (fresh) setTimeout(() => el && say(st.mode === 'talk' ? 'Hi, I’m Mystica.' : 'Hi, I’m Mystica. I’m right here the whole way. Go as deep as you like, about anything on any page.'), 450);
    if (fresh || moved) setTimeout(() => { if (!el) return; if (!fresh) bubble('sep', stp.label || 'A new page'); say(stp.prompt || 'What’s coming up for you here?'); opts3(stp.opts); }, fresh ? 900 : 350);
    else setTimeout(() => el && opts3(stp.opts), 300);
    track('mystica_moment_begin', { mode: 'deep', step: stp.key, resumed: !fresh });
  }

  function begin(talk) {
    if (st.th) { el.dataset.s = 'talk'; deepBegin(); if (talk) setTimeout(startMic, 2200); return; }
    const first = st.mode === 'bigger' ? 'Picture it completely true a year from now. What does a normal day look like?' : FIRST[st.mode][st.k] || FIRST[st.mode][1];
    say(first); opts3(st.mode === 'bigger' ? FIRST_OPTS.bigger : FIRST_OPTS[st.mode][st.k] || FIRST_OPTS[st.mode][1]);
    if (talk) setTimeout(startMic, 900);   // the tap on “Talk with me” is the permission; the browser asks once
    track('mystica_moment_begin', { mode: st.mode, talk });
  }

  function bubble(cls, text) {
    const log = el.querySelector('.mc-log'), p = document.createElement('p'); p.className = cls; p.textContent = text;
    log.appendChild(p); requestAnimationFrame(() => p.classList.add('in')); log.scrollTop = log.scrollHeight; return p;
  }
  /* three ways to answer: tap one of three, type, or speak */
  function opts3(list) {
    const box = el && el.querySelector('.mm-opts'); if (!box) return;
    if (!list || !list.length) { box.hidden = true; box.innerHTML = ''; return; }
    box.innerHTML = list.slice(0, 3).map((t, i) => `<button type="button" class="qchip" data-mm="opt" style="--d:${i * 70}ms">${esc(t)}</button>`).join('');
    box.hidden = false;
    requestAnimationFrame(() => { const log = el.querySelector('.mc-log'); log.scrollTop = log.scrollHeight; });   // her latest words stay in view above the options
  }
  function say(text) { st.msgs.push({ role: 'assistant', text }); changed(); return bubble('m', text); }
  const changed = () => { if (st && st.th && st.onChange) { st.th.turns = st.userTurns; try { st.onChange(st.th); } catch (e) {} } };
  /* after a couple of exchanges, if they’re not signed in: keep this conversation, with just an email */
  function saveCard() {
    if (!el || !st.th || st.mode !== 'talk' || st.signed || st.th.saveAsked || st.userTurns < 2 || !st.onSave) return;
    st.th.saveAsked = true; changed();
    const log = el.querySelector('.mc-log'), c = document.createElement('div'); c.className = 'mm-save in';
    c.innerHTML = `<b>Keep our conversation?</b>
      <form novalidate><div class="mc-field"><input type="email" name="em" inputmode="email" autocomplete="email" placeholder="you@email.com" aria-label="Your email"></div><button class="btn primary" type="submit">Keep it</button></form>
      <button class="mm-alt" type="button" data-mm="nosave">Not now</button><p class="mm-save-n" hidden></p>`;
    log.appendChild(c); log.scrollTop = log.scrollHeight;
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
    stopMic(); opts3(null); ta.value = ''; grow(ta); ta.placeholder = mic.can ? 'Tap the mic and talk, or type' : 'Type here';
    bubble('u', text); st.msgs.push({ role: 'user', text }); st.answers.push(text); st.userTurns++; if (st.th) st.th.turns = st.userTurns; changed();
    el.querySelector('.mm-draft').hidden = true;
    const dots = bubble('m dots', ''); dots.innerHTML = '<i></i><i></i><i></i>'; el.classList.add('thinking');
    let r = null;
    if (st.ai) {
      try { const ctx = st.th && st.getCtx ? st.getCtx() : st.ctx; r = await turn(st.mode, { ctx, messages: st.msgs }); }
      catch (e) { st.ai = false; r = null; }
      if (st.th) st.th.ai = st.ai;
    }
    await new Promise(z => setTimeout(z, r ? 200 : 900));
    if (!el) return; dots.parentNode && dots.parentNode.removeChild(dots); el.classList.remove('thinking');
    if (r) { say(r.say); if (r.draft && st.onUse) offer(r.draft); else opts3(r.options); saveCard(); return; }
    /* as a companion without the AI: she keeps listening, with gentle questions that go one layer down */
    if (st.th) { const q = DEEP_NEXT[(st.th.turns - 1) % DEEP_NEXT.length]; say(q); saveCard(); return; }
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
    if (o.timed) { const b = balance.get(); if (b.fresh || b.left <= 0) return gate({ key: o.key, go: () => talk(o), self: o.self }); }
    if (o.timed) setTimeout(() => clock.run('talk', { alive: isOpen,
      paint: left => { const m = el; if (!m) return; let ch = m.querySelector('.tk-clock'); if (!ch) { ch = document.createElement('span'); ch.className = 'tk-clock'; const top = m.querySelector('.mc-top'); top && top.appendChild(ch); }
        ch.textContent = mmss(left) + (balance.get().paid ? '' : ' free'); ch.classList.toggle('low', left < 30); },
      out: () => { track('talk_minutes_out', { paid: !!balance.get().paid }); close(); setTimeout(() => talk(o), 500); } }), 600);
    return o.open();
  }

  /* where the app keeps who’s signed in (for the free minutes that follow them) */
  const setup = o => { if (o.who) who = o.who; };

  const MC = { config, esc, curly, mmss, post, ask, turn, balance, clock, pay, mic, gate, open, close, met, isOpen, talk, setup };
  window.MysticaCore = window.MC = MC;
  window.MysticaMoment = { open, close, met };   // the name the app has always used
})();
