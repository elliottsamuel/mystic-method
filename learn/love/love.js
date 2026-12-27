// Love coach, inside Mystic Meadow: a FaceTime-style call with an AI love coach. Tap a reply or say it your way.
// Only for a signed-in account with the love coach switched on (the server checks too).
// Words stay on the phone: nothing they say is stored; tracking counts actions only.
const VERSION = 'l0.6';
const SB = 'https://gnxytgyakfpplgbwnbij.supabase.co', SB_KEY = 'sb_publishable_ZCNNbOQYQL9xx_wuzZUciA_BW7q6IH3';
const $ = s => document.querySelector(s), app = $('#app'), her = $('#her');
const IN_MEADOW = window.parent !== window, sb = window.supabase.createClient(SB, SB_KEY);
const token = async () => { try { const { data } = await sb.auth.getSession(); return data.session?.access_token || null; } catch (e) { return null; } };
const toMeadow = () => { if (IN_MEADOW) parent.postMessage({ mm: true, love: 'close' }, location.origin); else location.href = '../#home'; };
if (!IN_MEADOW) token().then(t => { if (!t) location.replace('../#love'); });   // opened on its own and signed out: the Meadow asks them to sign in
const cap = $('.cap'), say = $('.say'), opts = $('.opts'), you = $('.you'), form = $('.type'), input = form.querySelector('input'), think = $('.thinking');
const me = () => { try { return localStorage.getItem('mm-me') === '1'; } catch (e) { return false; } };   // Mystic’s own browser (set by ?me or an admin sign-in): his visits are marked as his
const ev = (name, props = {}) => { try { fetch(`${SB}/rest/v1/app_events`, { method: 'POST', headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ event: 'love_' + name, props: me() ? { ...props, me: true } : props, version: VERSION, device: /Mobi/.test(navigator.userAgent) ? 'phone' : 'desktop' }) }).catch(() => {}); } catch (e) {} };
const curly = s => String(s || '').replace(/(^|[\s(\[“])'/g, '$1‘').replace(/'/g, '’').replace(/(^|[\s(\[])"/g, '$1“').replace(/"/g, '”');
const wait = ms => new Promise(r => setTimeout(r, ms));
const EASE = 'cubic-bezier(.22,.8,.24,1)';

// draft: Mystic shapes these words
const OPEN = { say: 'Hi, love. I’m really glad you called. How’s your heart right now?',
  options: ['I’m feeling ashamed', 'I’m so hard on myself', 'I want to love myself more'] };
const RESTING = 'I need a little rest now, love. Come back to me tomorrow, and be gentle with yourself until then.';
const LOCKED = 'This call isn’t switched on for your account yet.';
const OOPS = 'I’m still here. The line went quiet for a moment. Tap that again when you’re ready.';

let turns = [], busy = false, t0 = 0, tick = null, care = false, typing = 0, seq = 0;

function setMode(m) { app.className = m; }
function clock() { const s = Math.floor((Date.now() - t0) / 1000); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }

// move her words between the big caption and the corner card, gliding (FLIP) rather than jumping
function capTo(state) {   // state: 'big' | 'mini' | 'open'
  const want = state === 'mini' ? 'mini' : state === 'open' ? 'open' : '';
  if ((cap.classList.contains('mini') ? 'mini' : cap.classList.contains('open') ? 'open' : '') === want) return;
  const a = cap.getBoundingClientRect();
  cap.classList.remove('mini', 'open'); if (want) cap.classList.add(want);
  const b = cap.getBoundingClientRect();
  const dx = a.left - b.left, dy = a.top - b.top, sx = a.width / b.width, sy = a.height / b.height;
  cap.animate([{ transform: `translate(${dx}px,${dy}px) scale(${sx},${sy})`, opacity: .85 }, { transform: 'none', opacity: 1 }], { duration: 760, easing: EASE });
  opts.classList.toggle('hush', state === 'open'); form.classList.toggle('hush', state === 'open');
}

function speak(text, instant) {   // her words arrive softly, at speaking pace
  clearTimeout(typing); say.innerHTML = '';
  const words = curly(text).split(/\s+/).filter(Boolean);
  say.style.fontSize = words.length > 36 ? '20px' : words.length > 24 ? '22px' : '';
  words.forEach(w => { const s = document.createElement('span'); s.className = 'w' + (instant ? ' on' : ''); s.textContent = w; say.append(s, ' '); });
  cap.classList.remove('gone');
  if (instant) return Promise.resolve();
  return new Promise(res => {
    const spans = [...say.querySelectorAll('.w')]; let i = 0;
    const step = () => { if (i >= spans.length) return res(); spans[i].classList.add('on'); const w = spans[i++].textContent; typing = setTimeout(step, 165 + (/[.,?!…]$/.test(w) ? 300 : 0)); };
    step();
  });
}
function showOpts(list) {
  opts.innerHTML = ''; opts.classList.remove('hush');
  [...list.slice(0, 3).map(curly), null].forEach((o, i) => {
    const b = document.createElement('button'); b.type = 'button';
    if (o === null) { b.className = 'opt own'; b.textContent = 'Or say it your way'; b.dataset.a = 'type'; }
    else { b.className = 'opt'; b.textContent = o; b.dataset.o = o; }
    opts.append(b); setTimeout(() => b.classList.add('on'), 140 * i + 120);
  });
}
function showYou(text) {
  if (!text) { you.classList.remove('on'); return; }
  you.innerHTML = `<b>You</b>${text.replace(/</g, '&lt;')}`; requestAnimationFrame(() => you.classList.add('on'));
}
function setCare(on) { care = care || on; $('.care').hidden = !care; }

async function render(i, instant) {   // one turn: she speaks, then her words drift up to the corner and your replies rise
  const my = ++seq, t = turns[i];
  form.hidden = true; opts.innerHTML = ''; think.classList.remove('on');
  if (!instant) { cap.classList.add('gone'); await wait(380); if (my !== seq) return; }
  cap.classList.remove('mini', 'open');
  await speak(t.say, instant); if (my !== seq) return;
  if (!instant) await wait(700); if (my !== seq) return;
  showYou(''); capTo('mini');
  await wait(instant ? 0 : 260); if (my !== seq) return;
  showOpts(t.options || []);
}

function messages() { const m = []; turns.forEach(t => { if (t.retry) return; if (t.you) m.push({ role: 'user', text: t.you }); m.push({ role: 'assistant', text: t.say }); }); return m; }

async function ask(msgs) {   // quietly tries again before ever saying the line dropped
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const t = await token(); if (!t) return { locked: true };
      const r = await fetch(`${SB}/functions/v1/love-call`, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SB_KEY, Authorization: `Bearer ${t}` }, body: JSON.stringify({ messages: msgs }) });
      const j = await r.json().catch(() => ({}));
      if (r.status === 401 || r.status === 403) return { locked: true };
      if (j.care) setCare(true);
      if (r.status === 429) return { resting: true };
      if (r.ok && j.say) return j;
    } catch (e) {}
    await wait(900 * (attempt + 1));
  }
  return null;
}

async function reply(text, how) {
  if (busy || !text.trim()) return; busy = true; ++seq; ev(how, { turn: turns.length });
  const msgs = [...messages(), { role: 'user', text }];
  form.hidden = true;
  // her old words fade from the corner, your words settle, and she takes a breath
  cap.classList.add('gone'); opts.classList.add('hush');
  await wait(450); opts.innerHTML = ''; opts.classList.remove('hush'); cap.classList.remove('mini', 'open');
  showYou(text); think.classList.add('on');
  const j = await ask(msgs);
  let t;
  if (j && j.locked) t = { you: text, say: LOCKED, options: [] };
  else if (j && j.resting) t = { you: text, say: RESTING, options: [] };
  else if (j) { t = { you: text, say: j.say, options: j.options || [] }; if (j.care) ev('care'); }
  else t = { you: text, say: OOPS, options: [text], retry: true };
  busy = false;
  const last = turns[turns.length - 1]; if (last && last.retry) turns.pop();
  turns.push(t); render(turns.length - 1);
}

function answer() {
  setMode('oncall'); her.play().catch(() => {}); t0 = Date.now(); clearInterval(tick);
  tick = setInterval(() => { $('.time').textContent = clock(); }, 1000); $('.time').textContent = '00:00';
  if (!turns.length) turns = [{ ...OPEN }];
  cap.classList.add('gone'); setTimeout(() => render(turns.length - 1, turns.length > 1), 900);
  ev('answer');
}
function end() {
  clearInterval(tick); $('.dur').textContent = clock().replace(/^0/, '');
  const last = [...turns].reverse().find(t => t.you && !t.retry); $('.keep').textContent = last ? `“${curly(last.say).split(/(?<=[.!?])\s/)[0]}”` : '';
  setMode('over'); ev('end', { turns: turns.length });
}
async function back() {
  if (busy) return;
  if (turns.length <= 1) { clearInterval(tick); setMode('ringing'); ev('back', { to: 'ring' }); return; }
  ++seq; cap.classList.add('gone'); opts.classList.add('hush'); showYou('');
  await wait(420); turns.pop(); opts.classList.remove('hush'); render(turns.length - 1, true); ev('back', { to: turns.length });
}
function openType() {
  opts.querySelectorAll('.opt').forEach(b => b.classList.add('gone'));
  setTimeout(() => { opts.innerHTML = ''; form.hidden = false; }, 420);
}

document.addEventListener('click', e => {
  const c = e.target.closest('.cap');
  if (c) { if (cap.classList.contains('mini')) { capTo('open'); ev('reopen'); } else if (cap.classList.contains('open')) capTo('mini'); return; }
  if (cap.classList.contains('open') && !e.target.closest('.controls')) { capTo('mini'); return; }
  const b = e.target.closest('button'); if (!b) return;
  const a = b.dataset.a;
  if (b.dataset.o) {   // a reply tapped: it glows, the rest step back
    opts.querySelectorAll('.opt').forEach(x => x.classList.add(x === b ? 'picked' : 'gone'));
    setTimeout(() => reply(b.dataset.o, 'tap'), 420); return;
  }
  if (a === 'answer') answer();
  else if (a === 'later') { ev('later'); toMeadow(); }
  else if (a === 'end') end();
  else if (a === 'back') back();
  else if (a === 'type') { if (cap.classList.contains('open')) capTo('mini'); if (form.hidden) openType(); }
  else if (a === 'resume') { setMode('oncall'); tick = setInterval(() => { $('.time').textContent = clock(); }, 1000); }
  else if (a === 'again') { turns = []; care = false; $('.care').hidden = true; showYou(''); answer(); }
});
// keep the keyboard up when tapping send (forms on phones, rule 2)
form.querySelector('.send').addEventListener('mousedown', e => e.preventDefault());
form.addEventListener('submit', e => {
  e.preventDefault(); const v = input.value.trim(); const f = form.querySelector('.field');
  if (!v) { f.classList.remove('err'); void f.offsetWidth; f.classList.add('err'); return; }
  f.classList.remove('err'); input.value = ''; input.blur(); reply(v, 'type');
});
input.addEventListener('input', () => form.querySelector('.field').classList.remove('err'));
if (window.visualViewport) visualViewport.addEventListener('resize', () => {   // keep the field above the keyboard
  const kb = Math.max(0, innerHeight - visualViewport.height); $('.stage').style.transform = kb > 80 ? `translateY(${-(kb - 100)}px)` : '';
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) her.play().catch(() => {}); });
ev('open');
