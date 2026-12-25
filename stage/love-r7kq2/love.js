// Love call (secret, staging): a FaceTime-style call with an AI love coach. Tap a reply or say it your way.
// Words stay on the phone: nothing they say is stored; tracking counts actions only.
const VERSION = 'l0.2';
const SB = 'https://gnxytgyakfpplgbwnbij.supabase.co', SB_KEY = 'sb_publishable_ZCNNbOQYQL9xx_wuzZUciA_BW7q6IH3';
const $ = s => document.querySelector(s), app = $('#app'), her = $('#her');
const say = $('.say'), opts = $('.opts'), you = $('.you'), form = $('.type'), input = form.querySelector('input');
const ev = (name, props = {}) => { try { fetch(`${SB}/rest/v1/app_events`, { method: 'POST', headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ event: 'love_' + name, props, version: VERSION, device: /Mobi/.test(navigator.userAgent) ? 'phone' : 'desktop' }) }).catch(() => {}); } catch (e) {} };
const curly = s => String(s || '').replace(/(^|[\s(\[“])'/g, '$1‘').replace(/'/g, '’').replace(/(^|[\s(\[])"/g, '$1“').replace(/"/g, '”');

// draft: Mystic shapes these words
const OPEN = { say: 'Hi, love. I’m really glad you called. How’s your heart right now?',
  options: ['I’m feeling ashamed', 'I’m so hard on myself', 'I want to love myself more'] };
const OOPS = 'I lost you for a second. Can you say that again?';

let turns = [], busy = false, t0 = 0, tick = null, care = false, typing = 0;

function setMode(m) { app.className = m; }
function clock() { const s = Math.floor((Date.now() - t0) / 1000); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }

function speak(text, instant) {   // her words arrive at speaking pace
  clearTimeout(typing); say.classList.remove('thinking'); say.innerHTML = '';
  const words = curly(text).split(/\s+/).filter(Boolean);
  say.style.fontSize = words.length > 36 ? '19px' : words.length > 24 ? '21px' : '';
  words.forEach((w, i) => { const s = document.createElement('span'); s.className = 'w' + (instant ? ' on' : ''); s.textContent = w; say.append(s, ' '); });
  if (instant) return Promise.resolve();
  return new Promise(res => {
    const spans = [...say.querySelectorAll('.w')]; let i = 0;
    const step = () => { if (i >= spans.length) return res(); spans[i].classList.add('on'); const w = spans[i++].textContent; typing = setTimeout(step, 150 + (/[.,?!…]$/.test(w) ? 260 : 0)); };
    step();
  });
}
function showOpts(list) {
  opts.innerHTML = '';
  [...list.slice(0, 3).map(curly), null].forEach((o, i) => {
    const b = document.createElement('button'); b.type = 'button';
    if (o === null) { b.className = 'opt own'; b.textContent = 'Or say it your way'; b.dataset.a = 'type'; }
    else { b.className = 'opt'; b.textContent = o; b.dataset.o = o; }
    opts.append(b); setTimeout(() => b.classList.add('on'), 90 * i + 40);
  });
}
function showYou(text) { you.innerHTML = text ? `<b>You</b>${text.replace(/</g, '&lt;')}` : ''; you.classList.toggle('on', !!text); }
function setCare(on) { care = care || on; $('.care').hidden = !care; }

async function render(i, instant) {
  const t = turns[i]; showYou(t.you || ''); opts.innerHTML = ''; form.hidden = true;
  await speak(t.say, instant); if (turns[i] !== t) return;
  showOpts(t.options || []);
}

function messages() { const m = []; turns.forEach(t => { if (t.you) m.push({ role: 'user', text: t.you }); m.push({ role: 'assistant', text: t.say }); }); return m; }

async function reply(text, how) {
  if (busy || !text.trim()) return; busy = true; ev(how, { turn: turns.length });
  const msgs = [...messages(), { role: 'user', text }];
  showYou(text); form.hidden = true; opts.innerHTML = ''; clearTimeout(typing); say.innerHTML = ''; say.classList.add('thinking');
  let t;
  try {
    const r = await fetch(`${SB}/functions/v1/love-call`, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SB_KEY }, body: JSON.stringify({ messages: msgs }) });
    const j = await r.json(); if (j.care) setCare(true);
    if (!r.ok || !j.say) throw 0;
    t = { you: text, say: j.say, options: j.options || [] };
    if (j.care) ev('care');
  } catch (e) { t = { you: text, say: OOPS, options: [text], retry: true }; }
  busy = false;
  const last = turns[turns.length - 1]; if (last && last.retry) turns.pop();
  turns.push(t); render(turns.length - 1);
}

function answer() {
  setMode('oncall'); her.play().catch(() => {}); t0 = Date.now(); clearInterval(tick);
  tick = setInterval(() => { $('.time').textContent = clock(); }, 1000); $('.time').textContent = '00:00';
  if (!turns.length) turns = [{ ...OPEN }];
  setTimeout(() => render(turns.length - 1, turns.length > 1), 700);
  ev('answer');
}
function end() {
  clearInterval(tick); $('.dur').textContent = clock().replace(/^0/, '');
  const last = [...turns].reverse().find(t => t.you && !t.retry); $('.keep').textContent = last ? `“${curly(last.say).split(/(?<=[.!?])\s/)[0]}”` : '';
  setMode('over'); ev('end', { turns: turns.length });
}
function back() {
  if (busy) return;
  if (turns.length <= 1) { clearInterval(tick); setMode('ringing'); ev('back', { to: 'ring' }); return; }
  turns.pop(); render(turns.length - 1, true); ev('back', { to: turns.length });
}
function openType() {
  form.hidden = false; opts.querySelectorAll('.opt').forEach(b => b.classList.add('gone'));
  setTimeout(() => { if (!form.hidden) opts.innerHTML = ''; }, 300);
}

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const a = b.dataset.a;
  if (b.dataset.o) {   // a reply tapped
    opts.querySelectorAll('.opt').forEach(x => x.classList.add(x === b ? 'picked' : 'gone'));
    setTimeout(() => reply(b.dataset.o, 'tap'), 260); return;
  }
  if (a === 'answer') answer();
  else if (a === 'later') { ev('later'); history.length > 1 ? history.back() : (location.href = 'https://midlife-mystic.com/'); }
  else if (a === 'end') end();
  else if (a === 'back') back();
  else if (a === 'type') openType();
  else if (a === 'resume') { setMode('oncall'); t0 = Date.now() - (parseInt($('.dur').textContent) || 0) * 60000; tick = setInterval(() => { $('.time').textContent = clock(); }, 1000); }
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
// keep the field above the keyboard
if (window.visualViewport) visualViewport.addEventListener('resize', () => {
  const kb = Math.max(0, innerHeight - visualViewport.height); $('.stage').style.transform = kb > 80 ? `translateY(${-(kb - 100)}px)` : '';
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) her.play().catch(() => {}); });
ev('open');
