/* Your library: one account, several products.
   Kumara Step 1 is free for everyone. The Mystic Method and Market Like a Mystic open when the account has them
   (public.entitlements); otherwise they show what they are and how to get them. Admins can switch products on
   and off for anyone. Course progress is saved to the account (public.course_progress).
   ?demo runs it with sample data in this browser only (add &member to see it as a member without products). */
(() => {
'use strict';
const SB_URL = 'https://gnxytgyakfpplgbwnbij.supabase.co';
const SB_KEY = 'sb_publishable_ZCNNbOQYQL9xx_wuzZUciA_BW7q6IH3';
const VERSION = 'v1.224';   // the library’s version: bump with every push, shown small in the account window
const DEMO = /[?&]demo\b/.test(location.search);
/* “this is me”: ?me marks this browser as Mystic’s own (mm-me=1, so his visits are left out of the reports), ?me=0 clears it */
try { const m = new URLSearchParams(location.search).get('me'); if (m === '0') localStorage.removeItem('mm-me'); else if (m !== null) localStorage.setItem('mm-me', '1'); } catch (e) {}
/* the Mystic Method app opens the Meadow’s feedback sheet and avatar maker inside itself: ?embed=feedback or ?embed=avatar */
const EMBED = (location.search.match(/[?&]embed=(feedback|avatar|story)\b/) || [])[1] || null;
if (EMBED) document.documentElement.classList.add('embed');
const MM_HOSTS = ['https://midlife-mystic.com', 'https://www.midlife-mystic.com'];   // sites that may show the story in a frame
const toApp = msg => { try { parent.postMessage({ mm: true, ...msg }, location.origin); } catch (e) {}
  try { const o = document.referrer && new URL(document.referrer).origin; if (o && MM_HOSTS.includes(o)) parent.postMessage({ mm: true, ...msg }, o); } catch (e) {} };
const MM_SALES = 'https://mysticmethod.com';
const MM_BUY = 'https://buy.stripe.com/9B67sLd9n07e8BZ0wp7ok08';
const MLAM_SALES = 'https://marketlikeamystic.com/';
const MLAM_BUY = 'https://marketlikeamystic.com/enroll/';
const CC_BUY = 'https://buy.stripe.com/cNieVd3yNg6c6tRcf77ok09';   // Cosmic Creativity, $25,000 (Stripe plink_1UpUYVEXm8HEVWG3IaYFsac6)
const KUM = 'https://midlife-mystic.com/?from=meadow';   // from=meadow: at the end, Kūm offers the way back here
const KUM_INTRO = '';
const STORY_MIX = 'audio/kumara-story-mix.mp3?v=4';   // the story’s sound: Mystic’s voice over the music, mixed into one track (plays smoothly on iPhones). After the voice ends it’s music only
const STORY_MUSIC = 'audio/evena-sorel.mp3';   // the story’s music: “Evena” by Sorel. Keep in step with MUSIC in story.js

const PRODUCTS = {
  kumara: { name: 'Align with your desire', sub: '5-day mini course', c: 'var(--leaf)', free: true, beta: true, img: 'kumara-path',
    blurb: 'Five days to get clear on what you want in 2027.' },
  'mystic-method': { name: 'Mystic Method', sub: '5-day course · Version 2', c: 'var(--clay)', img: 'mm-path-wide', price: '$500',
    blurb: 'Five days to a marketing plan you believe in.' },
  mlam: { name: 'Market Like a Mystic', sub: '5-week program', c: 'var(--sun)', img: 'mlam', price: 'Enroll',
    blurb: 'Your Mystic Message, and five pieces of marketing made with it.' },
  cosmic: { name: 'Cosmic Creativity', sub: '5-week workshop', c: '#F2C14E', img: 'cosmic-wide', price: '$25,000',
    blurb: 'Five weeks to design a world-class experience for what you offer.' },
  /* hidden: only in the menu, at the very bottom, for an account an admin has switched it on for (Admin · People) */
  love: { name: 'Love coach', sub: 'AI video call · Private beta', c: '#ed248e', img: 'love-coach', hidden: true,
    blurb: 'A gentle call for when you’re hard on yourself.' } };
const CC_START = 'Monday, March 22, 2027';   // proposed: five weeks after Market Like a Mystic ends
/* updates: newest first. The latest shows on the home page; the bell in the top bar lights up until it’s been read */
const UPDATES = [
  { d: '2026-12-24', t: 'Market like a Mystic starts January 11.', b: `<p>Over 5 weeks, I’ll walk you through finding your own unique approach: your Mystic Message. Who you are at a deeper level, how you show up, and how you’re seen.</p>
    <p><b>It isn’t about working harder.</b> When your message is clear, the right people find you. You’ll create real marketing during the program, for social media, your website, email and in-person conversations, and leave knowing how to keep making more.</p>
    <div class="upd-box"><b>Because it’s Christmas, through December 28:</b><ul><li><b>50% off:</b> $2,500 instead of $5,000.</li><li><b>A bonus ticket</b> to give a friend who’s also building something meaningful.</li><li><b>The Mystic Method,</b> a tool I’m building for evolving your marketing anytime, even after the program.</li></ul><p class="upd-cosmic">And the next 5 people to enroll get a seat in <b>Cosmic Creativity</b>, my 5-week experience design workshop starting March 22, 2027.</p></div>
    <a class="upd-go" href="https://marketlikeamystic.com/enroll/" target="_blank" rel="noopener">See the program</a><p>Mystic</p>` },
  { d: '2026-12-22', t: 'Welcome to Mystic Meadow.', b: `<p>This is my home for what I teach: courses, meditations and stories to help you get clear on what you want, and start creating it.</p>
    <p>I’m still building it, so please share any feedback.</p>
    <p><b>Align with your desire</b>, my 5-day mini course, is still in beta, but I’ve decided to open it up for an early peek.</p>
    <p>Whenever something comes up, tap <b>Feedback</b> <span class="fb-ic"><svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.6c-.6.5-1.3.1-1.3-.6V16A2.5 2.5 0 0 1 4 13.5z"/></svg></span> at the top of any page. That’s always where to find me.</p><p>Mystic</p>` } ];
const fmtDay = d => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const BETA = '<i class="beta">Beta</i>';
const FB_IC = '<span class="fb-ic"><svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.6c-.6.5-1.3.1-1.3-.6V16A2.5 2.5 0 0 1 4 13.5z"/></svg></span>';
const BRAND = `<span class="brand"><b>Mystic Method</b><small>by The Midlife Mystic</small></span>`;
const HOME = { name: 'Mystic Meadow', sub: 'Welcome', c: 'var(--orange)', blurb: 'Where you are, and where to go next.' };
const ADMIN = { name: 'Admin', sub: 'People and access', c: 'var(--lav)' };

const PATHS = {
  marketing: { img: 'path-marketing-ad', name: 'A piece of marketing', short: 'Marketing', c: 'var(--sun)', what: 'A post, a campaign, a launch.<br>Find the message that makes the right people lean in.', it: 'this marketing' },
  product: { img: 'path-product-workshop', name: 'A product you’re creating', short: 'Product', c: 'var(--teal)', what: 'An offer, a program, a business.<br>Shape it around what your people actually want.', it: 'your product' },
  personal: { img: 'path-challenge', name: 'A personal challenge', short: 'Personal challenge', c: 'var(--clay)', what: 'A decision, a crossroads, a crisis.<br>Find a way through you can trust.', it: 'this challenge' } };
const DAYS = [
  { t: 'Clarify your destination', s: 'See where you really want to go.', h: 'Know exactly what you’re reaching for.', l: 'Name what you’re building and what success really looks like, so every choice after this has a clear target.', c: 'var(--sun)',
    q: { personal: ['What’s the challenge, in a line?', 'If this resolved in the best possible way, what would be true?', 'How would you feel?'],
         product: ['What are you creating, in a line?', 'When it’s out in the world and working, what’s happening?', 'How do you feel when you see it working?'],
         marketing: ['What’s the piece of marketing, in a line?', 'When it works, what happens?', 'How do you feel when it lands?'] } },
  { t: 'Visualize the path', s: 'See where you are, and the way from here to there.', h: 'See the way from here to there.', l: 'Get honest about where you stand and what’s in the way, then map a path you can actually walk.', c: 'var(--teal)',
    q: { all: ['Where are you right now with {it}, honestly?', 'What feels in the way?', 'What could the path from here to there look like?'] } },
  { t: 'Feel the transformation', s: 'Feel it as if it’s already done.', h: 'Feel it working before it exists.', l: 'Step into the finished version of your dream and find the conviction that carries you through the hard parts.', c: 'var(--clay)',
    q: { all: ['Picture {it} already done. What do you see?', 'What do you feel, and where do you feel it?', 'What changes in you?'] } },
  { t: 'Follow your strategy', s: 'Find the next step, and take it.', h: 'Turn the vision into your next move.', l: 'Pick the simplest step that matters, decide when you’ll take it, and plan for doubt before it shows up.', c: 'var(--orange)',
    q: { all: ['What’s the simplest next step?', 'When will you take it?', 'What will you do if doubt shows up?'] } },
  { t: 'Be yourself', s: 'Let who you are lead the way.', h: 'Build it in a way only you could.', l: 'Find where your dream lets you be fully yourself, and leave trusting your own instincts to lead.', c: 'var(--lav)',
    q: { all: ['Where does {it} let you be exactly who you are?', 'What would you do differently if you fully trusted yourself?', 'Looking back on these five days, what’s different?'] } } ];

const $ = (s, el = document) => el.querySelector(s);
const app = $('#app'), dlg = $('#dlg');
/* when a window opens, focus the window itself, not its first button (which would light up the close button) */
dlg.tabIndex = -1;
/* windows fade out as gently as they came in: the window and the dark behind it fade together, then it really closes */
{ const open = dlg.showModal.bind(dlg), shut = dlg.close.bind(dlg), isOpen = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'open').get;
  let closing = 0;
  Object.defineProperty(dlg, 'open', { configurable: true, get: () => isOpen.call(dlg) && !closing });
  dlg.showModal = () => { if (closing) { clearTimeout(closing); closing = 0; dlg.classList.remove('closing'); shut(); } open(); dlg.focus({ preventScroll: true }); };
  dlg.close = () => { if (!isOpen.call(dlg) || closing) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return shut();
    dlg.classList.add('closing'); closing = setTimeout(() => { closing = 0; dlg.classList.remove('closing'); shut(); }, 280); };
  dlg.addEventListener('cancel', e => { e.preventDefault(); dlg.close(); }); }
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const smart = s => String(s ?? '').replace(/(^|[\s(\[{\u2014\u2013/-])'/g, '$1\u2018').replace(/'/g, '\u2019').replace(/(^|[\s(\[{\u2018\u2014\u2013/-])"/g, '$1\u201C').replace(/"/g, '\u201D');
const setTheme = c => document.documentElement.style.setProperty('--c', c);
const dayStr = d => d.toISOString().slice(0, 10);
const fit = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; };

/* ---------- state ---------- */
/* What they named in Kūm’s opening frame (“What do you want?”). Kit adds it to the Day 1 link as ?want=…; it is held on
   this device until they’re signed in, then saved into their Align with your desire progress and waits in Day 1’s headline field. */
(() => { const m = location.search.match(/[?&]want=([^&]*)/); if (!m) return;
  let w = ''; try { w = decodeURIComponent(m[1].replace(/\+/g, ' ')).trim().slice(0, 240); } catch (e) {}
  try { if (w) { localStorage.setItem('mm-want-pending', w); localStorage.setItem('mm-want-seen', new Date().toLocaleTimeString()); } } catch (e) {}
  history.replaceState(null, '', location.pathname + location.search.replace(/([?&])want=[^&]*&?/, '$1').replace(/[?&]$/, '') + location.hash); })();   /* out of the address bar straight away */
/* sent with the sign-up, so it reaches their new account even when the sign-in email opens in another browser (kept on the account as want_2027) */
const pendingWant = () => { try { const w = localStorage.getItem('mm-want-pending'); return w ? { want_2027: w } : {}; } catch (e) { return {}; } };
/* ?check: a small panel that shows where their Kūm answer is at each step (stays on in this browser until ?check=off) */
const wantCheck = (() => { try { const q = location.search.match(/[?&]check(=off)?\b/); if (q) q[1] ? localStorage.removeItem('mm-check') : localStorage.setItem('mm-check', '1'); return localStorage.getItem('mm-check') === '1'; } catch (e) { return false; } })();
const wantCheckOn = () => { try { return localStorage.getItem('mm-check') === '1'; } catch (e) { return false; } };
function showCheck(step) { if (!wantCheck) return; let b = document.getElementById('mmcheck'); if (!wantCheckOn()) return; if (!b) { b = document.createElement('div'); b.id = 'mmcheck';
    b.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:99999;background:rgba(0,0,0,.85);color:#fff;font:12px/1.45 ui-monospace,monospace;padding:10px 12px;border-radius:10px;border:1px solid #FF4F9A;white-space:pre-wrap'; document.body.appendChild(b); }
  let lp = '', ls = ''; try { lp = localStorage.getItem('mm-want-pending') || ''; ls = localStorage.getItem('mm-want-seen') || ''; } catch (e) {}
  b.innerHTML = '<button type="button" aria-label="Close the check" style="position:absolute;top:4px;right:6px;width:32px;height:32px;border:0;background:none;color:#FF4F9A;font:22px/1 sans-serif;cursor:pointer" onclick="try{localStorage.removeItem(\'mm-check\')}catch(e){}this.parentNode.remove()">×</button><div></div>';   /* × turns it off in this browser */
  b.lastChild.textContent = `Check · ${VERSION} · ${step}\nSigned in: ${S.user?.email || 'no'}\nWaiting in this browser: ${lp ? '“' + lp + '”' : 'nothing'}${ls ? ' (link opened ' + ls + ')' : ''}\nFrom sign-up: ${S.user?.user_metadata?.want_2027 ? '“' + S.user.user_metadata.want_2027 + '”' : 'nothing'}\nSaved on account: ${S.km?.want ? '“' + S.km.want + '”' : 'nothing'}\nDay 1 entries: ${Array.isArray(S.km?.d1) ? S.km.d1.length : 'none yet'}`; }
const S = { user: null, avatar: null, role: 'member', owns: new Set(), product: null, mm: {}, km: {}, view: { day: null }, preview: false, people: null };
let client = null;

/* the store: Supabase for a real account, or this browser for ?demo */
let store = DEMO ? (() => {
  const K = 'mm-library-demo', get = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { return {}; } }, put = d => { try { localStorage.setItem(K, JSON.stringify(d)); } catch (e) {} };
  const member = /[?&]member\b/.test(location.search);
  return {
    async me() { return { id: 'demo', email: 'you@example.com' }; },
    async role() { return member ? 'member' : 'admin'; },
    async owns() { const d = get(); return new Set(member ? [] : (d.owns || ['mystic-method'])); },
    async progress(p) { return (get().progress || {})[p] || {}; },
    async saveProgress(p, st) { const d = get(); d.progress = d.progress || {}; d.progress[p] = st; put(d); },
    async people() { const d = get(), o = d.owns || ['mystic-method'], gone = d.gone || [], day = n => new Date(Date.now() - n * 864e5).toISOString();
      return [{ user_id: 'demo', email: 'you@example.com', role: 'admin', created_at: day(6), products: o },
              { user_id: 'demo2', email: 'friend@example.com', role: 'member', created_at: day(4), products: d.friend || [] },
              { user_id: 'demo3', email: 'new@example.com', role: 'member', created_at: day(1), products: [] }].filter(p => !gone.includes(p.user_id)); },
    /* sample engagement: you use everything; a friend came from Instagram and is on Day 1; someone new hasn’t signed in */
    async world() { return { people: [], calls: {} }; },
    async persona() { return null; },
    async makePersona() { await new Promise(r => setTimeout(r, 600)); return { size: 3, made_at: new Date().toISOString(), persona: { name: 'Ruth, the quiet reader', summary: 'A sample persona for the demo, still finding her voice.', now_head: 'Reading quietly, not yet sure', next_head: 'Ready to be seen for her work', a_who: 'A coach with a small practice who reads every email.', b_what: 'She wants clients who find her, but feels shy about marketing.', c_where: 'Early: she watches before she acts, and is close to saying yes.', steps: [{ from: 'Watching from the edge', to: 'Trusting her own voice' }, { from: 'Hiding her work', to: 'Sharing one true thing' }, { from: 'Afraid of selling', to: 'Offering as an act of care' }, { from: 'Waiting to be ready', to: 'Ready enough to begin' }, { from: 'One quiet practice', to: 'Known for her work' }], now_marks: ['reads every email', 'feels shy about marketing', 'she watches before she acts'], next_marks: ['wants clients who find her', 'close to saying yes'], face: { hair: 'variant24', eyes: 'variant04', eyebrows: 'variant03', mouth: 'happy05', extra: 'glasses', skin: 'e0ac83', hairC: '4a2c1c', bg: 'a795ff' } } }; },
    async engagement() { const day = n => new Date(Date.now() - n * 864e5).toISOString(), z = { from_kum: false, from_app: false, source: null, align_intro: false, align_days: 0, align_want: false, course_started: false, course_days: 0, course_finished: false, goals: 0, app_steps: 0, app_done: 0, app_other: 0, app_last: null, mystica_msgs: 0, voice_seconds: 0, voice_calls: 0, vip_goals: false, vip_shared: false, notes_sent: 0, updates: true };
      return [{ ...z, user_id: 'demo', joined: day(6), confirmed: true, last_active: day(0), days_seen: 5, source: 'direct', align_intro: true, align_days: 1, align_want: true, course_started: true, course_days: 2, goals: 4, app_steps: 20, app_done: 2, app_other: 9, app_last: day(0), mystica_msgs: 14 },
        { ...z, user_id: 'demo2', joined: day(4), confirmed: true, last_active: day(2), days_seen: 2, source: 'instagram', from_kum: true, align_intro: true, align_days: 1, align_want: true, goals: 1, voice_seconds: 436, vip_goals: true, vip_shared: true, notes_sent: 1 },
        { ...z, user_id: 'demo3', joined: day(1), confirmed: false, last_active: day(1), days_seen: 0, source: 'tiktok' }]; },
    async giveMinutes(uid, minutes) { const d = get(), l = await this.mystica(), r = l.find(x => x.user_id === uid);
      const free = r.app_free_left > 0 ? r.app_free_left : 0; if (free) r.app_free_left = 0;   // as the database does: the app’s free minutes left fold into the gift
      r.build_rows = r.build_rows || 1; r.build_left = Math.max(0, r.build_left || 0) + minutes * 60 + free; r.build_cap = (r.build_cap || 0) + minutes * 60; d.mys = l; put(d); },
    async deleteUser(uid) { if (uid === 'demo') throw new Error('You can’t delete your own account here.'); const d = get(); d.gone = [...(d.gone || []), uid]; put(d); },
    async grant(uid, p, on) { const d = get(), k = uid === 'demo' ? 'owns' : 'friend'; const s = new Set(d[k] || (k === 'owns' ? ['mystic-method'] : [])); on ? s.add(p) : s.delete(p); d[k] = [...s]; put(d); },
    async setRole() {},
    async mystica() { const d = get(); return d.mys || [   // sample: you have a strategy and took the app’s free minutes; a friend paid for a session
      { user_id: 'demo', app_free_left: 172, build_rows: 1, build_won: true, build_left: 0, build_cap: 180, paid_checkouts: 0, paid_sessions: 0, year_paid: false, has_strategy: true, last_seen: new Date().toISOString() },
      { user_id: 'demo2', app_free_left: null, build_rows: 1, build_won: true, build_left: 1064, build_cap: 1500, paid_checkouts: 1, paid_sessions: 1, year_paid: false, has_strategy: false, last_seen: new Date().toISOString() },
      { user_id: 'demo3', app_free_left: null, build_rows: 0, build_won: false, build_left: null, build_cap: null, paid_checkouts: 0, paid_sessions: 0, year_paid: false, has_strategy: false, last_seen: null }]; },
    async mysticaReset(uid, trial, minutes) { const d = get(), l = await this.mystica(), r = l.find(x => x.user_id === uid);
      if (trial) { r.app_free_left = null; if (!r.paid_checkouts) { r.build_won = false; r.build_left = 0; r.build_cap = 0; } }
      if (minutes) { if (r.app_free_left != null) r.app_free_left = 0; if (r.build_rows) r.build_left = 0; }
      d.mys = l; put(d); },
    async avatar() { return get().avatar || null; },
    async setAvatar(a) { const d = get(); d.avatar = a; put(d); },
    async uploadPhoto(blob) { return await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(blob); }); },
    async story() {},
    async feedback(row) { const d = get(); d.fb = [{ id: String(Date.now()), email: 'you@example.com', created_at: new Date().toISOString(), done: false, ...row }, ...(d.fb || [])]; put(d); },
    async feedbackList() { return get().fb || []; },
    async markFeedback(id, done) { const d = get(); (d.fb || []).forEach(f => { if (f.id === id) f.done = done; }); put(d); },
    async setUpdates() {},
    /* goals: sample ones for the demo (add &goals=empty to see it as someone who hasn’t named any) */
    async goals() { const d = get(); if (!d.goals) { d.goals = /[?&]goals=empty\b/.test(location.search) ? { c1: null, list: [] } : demoGoals(); put(d); } return JSON.parse(JSON.stringify(d.goals)); },
    async goalAdd(row) { const d = get(), r = { id: 'g' + Date.now() + Math.random().toString(36).slice(2, 6), kind: 'current', created_at: new Date().toISOString(), ...row }; d.goals.list.push(r); put(d); return { ...r }; },
    async goalSet(id, ch) { const d = get(), r = d.goals.list.find(x => x.id === id); if (r) Object.assign(r, ch); put(d); },
    async headSet(text) { const d = get(), c1 = d.goals.c1 || { id: 'c1', position: 1, deep: {} }; c1.deep = { ...(c1.deep || {}), headline: { text, by: 'me', n: 0, at: new Date().toISOString() } }; c1.vision_lake = text; d.goals.c1 = c1; put(d); return { ...c1 }; } };
})() : {
  async me() { return S.user; },
  async role() { const { data } = await client.from('profiles').select('role').eq('user_id', S.user.id).maybeSingle(); return data?.role || 'member'; },
  async owns() { const { data, error } = await client.from('entitlements').select('product').eq('user_id', S.user.id); if (error) throw error; return new Set((data || []).map(r => r.product)); },
  async progress(p) { const { data } = await client.from('course_progress').select('state').eq('product', p).eq('user_id', S.user.id).maybeSingle(); return data?.state || {}; },
  async saveProgress(p, st) { const { error } = await client.from('course_progress').upsert({ user_id: S.user.id, product: p, state: st, updated_at: new Date().toISOString() }, { onConflict: 'user_id,product' }); if (error) throw error; },
  async people() {
    const [{ data: ps, error: e1 }, { data: es, error: e2 }] = await Promise.all([client.from('profiles').select('user_id,email,role,created_at,avatar').order('created_at'), client.from('entitlements').select('user_id,product')]);
    if (e1 || e2) throw e1 || e2;
    return ps.map(p => ({ ...p, products: es.filter(e => e.user_id === p.user_id).map(e => e.product) })); },
  async grant(uid, p, on) {
    const { error } = on ? await client.from('entitlements').insert({ user_id: uid, product: p, source: 'admin', granted_by: S.user.id })
                         : await client.from('entitlements').delete().eq('user_id', uid).eq('product', p);
    if (error) throw error; },
  /* what each person has with Mystica, and a reset: admins only, checked in the database (supabase/030_admin_mystica.sql) */
  async mystica() { const { data, error } = await client.rpc('admin_mystica'); if (error) throw error; return data || []; },
  async mysticaReset(uid, trial, minutes) { const { error } = await client.rpc('admin_mystica_reset', { target: uid, trial, minutes }); if (error) throw error; },
  /* how each person is engaging (counts and dates only), minutes with Mystica, and deleting an account (supabase/031_admin_people.sql) */
  /* Admin · My world: everyone in Mystic’s world, account or not, and what we know about them. Admins only (supabase/039_world.sql) */
  async world() {
    const kitAll = async () => { let out = []; for (let i = 0; ; i += 1000) { const { data, error } = await client.from('world_kit').select('*').range(i, i + 999); if (error) throw error; out = out.concat(data || []); if (!data || data.length < 1000) return out; } };
    const [a, b, c, k, e] = await Promise.all([client.from('world_people').select('*').order('name'), client.from('world_calls').select('*'), client.rpc('admin_world'), kitAll(), client.rpc('admin_world_accounts')]);
    if (a.error || b.error || c.error || e.error) throw a.error || b.error || c.error || e.error;
    const acc = Object.fromEntries((c.data || []).map(r => [r.id, r])), byMail = Object.fromEntries((e.data || []).map(r => [r.email, r]));
    const kitById = Object.fromEntries(k.map(r => [r.kit_id, r])), kitByMail = Object.fromEntries(k.map(r => [String(r.email).toLowerCase(), r])), used = new Set();
    const people = (a.data || []).map(p => { const kr = (p.kit_id && kitById[p.kit_id]) || (p.email && kitByMail[p.email.toLowerCase()]) || null; if (kr) used.add(kr.kit_id); return { ...p, acct: acc[p.id] || {}, kit: kr }; });
    // everyone else still on the list (active), not those who unsubscribed or went inactive: a light entry that fills in once they come to a call
    k.filter(r => !used.has(r.kit_id) && r.state === 'active').forEach(r => { const m = byMail[String(r.email).toLowerCase()];
      people.push({ id: 'k' + r.kit_id, light: true, name: r.first_name || r.email, first_name: r.first_name, email: r.email, calls: [], kit: r, acct: m ? { has_account: true, account_id: m.account_id, joined: m.joined } : {} }); });
    return { people, calls: Object.fromEntries((b.data || []).map(r => [r.date, r])) }; },
  /* one persona per filtered view, made once by the world-persona function and kept (supabase/041_world_personas.sql) */
  async persona(key) { const { data, error } = await client.from('world_personas').select('*').eq('key', key).maybeSingle(); if (error) throw error; return data; },
  async makePersona(body) { const { data, error } = await client.functions.invoke('world-persona', { body }); if (error) { let m = ''; try { m = (await error.context.json()).error; } catch (e) {} throw new Error(m || error.message); } return { persona: data.persona, size: data.size, made_at: new Date().toISOString() }; },
  async engagement() { const { data, error } = await client.rpc('admin_people'); if (error) throw error; return data || []; },
  async giveMinutes(uid, minutes) { const { error } = await client.rpc('admin_give_minutes', { target: uid, minutes }); if (error) throw error; },
  async deleteUser(uid, withMystica) { const { error } = await client.rpc('admin_delete_user', { target: uid, with_mystica: !!withMystica }); if (error) throw error; },
  async setRole(uid, role) { const { error } = await client.from('profiles').update({ role }).eq('user_id', uid); if (error) throw error; },
  async avatar() { const { data } = await client.from('profiles').select('avatar').eq('user_id', S.user.id).maybeSingle(); return data?.avatar || null; },
  async setAvatar(a) { const { error } = await client.rpc('set_avatar', { a }); if (error) throw error; },
  async uploadPhoto(blob) { const path = `${S.user.id}/avatar-${Date.now()}.jpg`;
    const { error } = await client.storage.from('profile-avatars').upload(path, blob, { contentType: 'image/jpeg', upsert: true }); if (error) throw error;
    return client.storage.from('profile-avatars').getPublicUrl(path).data.publicUrl; },
  async story(row) { const { error } = await client.from('course_testimonials').insert(row); if (error) throw error; },
  async feedback(row) { const { error } = await client.from('feedback').insert({ ...row, user_id: S.user.id, email: S.user.email }); if (error) throw error; },
  async feedbackList() { const { data, error } = await client.from('feedback').select('*').order('created_at', { ascending: false }).limit(300); if (error) throw error; return data; },
  async markFeedback(id, done) { const { error } = await client.from('feedback').update({ done }).eq('id', id); if (error) throw error; },
  async setUpdates(on) { const { error } = await client.rpc('set_updates', { on_: on }); if (error) throw error; },
  async claim() { const { error } = await client.rpc('claim_grants'); if (error) throw error; },
  /* goals live in the Mystic Method app’s own tables, so they’re the same everywhere: currents (each goal) and circle 1’s headline (who I am).
     Same account, same rows: each person reads and writes only their own (row level security, own_rows) */
  async goals() {
    const [a, b] = await Promise.all([client.from('currents').select(G_COLS).neq('kind', 'life'), client.from('circles').select('id,position,vision_lake,deep').eq('position', 1).maybeSingle()]);
    if (a.error) throw a.error; return { list: a.data || [], c1: b.data || null }; },
  async goalAdd(row) { const { data, error } = await client.from('currents').insert(row).select(G_COLS).single(); if (error) throw error; return data; },
  async goalSet(id, ch) { const { error } = await client.from('currents').update(ch).eq('id', id); if (error) throw error; },
  async headSet(text) {   // the same shape the app writes (saveHeadline in v2.js): deep.headline, and vision_lake beside it
    const { data: c1 } = await client.from('circles').select('id,deep').eq('position', 1).maybeSingle(), now = new Date().toISOString(), headline = { text, by: 'me', n: 0, at: now };
    const q = c1 ? client.from('circles').update({ deep: { ...(c1.deep || {}), headline }, vision_lake: text, updated_at: now }).eq('id', c1.id)
                 : client.from('circles').insert({ position: 1, name: 'Self', vision: '', vision_lake: text, deep: { headline } });
    const { data, error } = await q.select('id,position,vision_lake,deep').single(); if (error) throw error; return data; } };
const G_COLS = 'id,title,priority,status,circles,parent_id,kind,created_at,b_text';
function demoGoals() { const t = new Date().toISOString(), g = (id, title, priority, circles = []) => ({ id, title, priority, circles, status: 'active', kind: 'current', parent_id: null, created_at: t, b_text: '' });
  return { c1: { id: 'c1', position: 1, vision_lake: '', deep: { headline: { text: 'I am rested, strong and creating work I love.', by: 'me', n: 0, at: t } } },
    list: [g('g1', 'My new program is full of people it’s right for', 1, [3]), g('g2', 'I run three times a week', 2, [1]), g('g3', 'We have dinner together every Sunday', 3, [2]), g('g4', 'My book is out in the world', null, [3, 4])] }; }

/* The test customer: lets an admin see the library as a customer would. Everything about them lives in this browser only. */
const TC = 'mm-test-customer', tcGet = () => { try { return JSON.parse(localStorage.getItem(TC)) || {}; } catch (e) { return {}; } }, tcPut = d => { try { localStorage.setItem(TC, JSON.stringify(d)); } catch (e) {} };
const testStore = { ...store,
  async role() { return 'member'; },
  async owns() { return new Set(tcGet().owns || []); },
  async progress(p) { return (tcGet().progress || {})[p] || {}; },
  async saveProgress(p, st) { const d = tcGet(); d.progress = d.progress || {}; d.progress[p] = st; tcPut(d); },
  async avatar() { return tcGet().avatar || null; },
  async setAvatar(a) { const d = tcGet(); d.avatar = a; tcPut(d); },
  async uploadPhoto(blob) { return await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(blob); }); },
  async story() {},
  async goals() { const d = tcGet(); return d.goals || { c1: null, list: [] }; },
  async goalAdd(row) { const d = tcGet(); d.goals = d.goals || { c1: null, list: [] }; const r = { id: 't' + Date.now(), kind: 'current', created_at: new Date().toISOString(), ...row }; d.goals.list.push(r); tcPut(d); return r; },
  async goalSet(id, ch) { const d = tcGet(), r = d.goals?.list.find(x => x.id === id); if (r) Object.assign(r, ch); tcPut(d); },
  async headSet(text) { const d = tcGet(); d.goals = d.goals || { c1: null, list: [] }; d.goals.c1 = { id: 'tc1', position: 1, vision_lake: text, deep: { headline: { text, by: 'me' } } }; tcPut(d); return d.goals.c1; } };
/* Viewing as a real person: their programs and avatar, read only. Their answers stay private (only they can read them), so the days start blank and nothing is saved. */
const personStore = p => { const mem = {}; return { ...store,
  async role() { return 'member'; },
  async owns() { return new Set(p.products || []); },
  async progress(k) { return mem[k] || {}; },
  async saveProgress(k, st) { mem[k] = st; },
  async avatar() { return p.avatar || null; },
  async setAvatar() {}, async uploadPhoto() { return ''; }, async story() {},
  async goals() { return null; } }; };   // their goals are private too: the card stays away
let realStore = null, realUser = null;
async function viewAs(on, person) {
  if (on && !S.as) { realStore = store; realUser = S.user; }
  if (on) { store = person ? personStore(person) : testStore; S.as = person ? person.email || 'this person' : 'the test customer'; S.user = { ...realUser, email: person ? person.email || '' : 'Test customer' };
    try { person ? sessionStorage.removeItem('mm-as') : sessionStorage.setItem('mm-as', '1'); } catch (e) {} }
  else { store = realStore; S.user = realUser; S.as = false; try { sessionStorage.removeItem('mm-as'); } catch (e) {} }
  if (dlg.open) dlg.close();
  S.people = null; S.view.day = null; S.preview = false;
  [S.role, S.owns, S.mm, S.km, S.avatar] = await Promise.all([store.role(), store.owns(), store.progress('mystic-method'), store.progress('kumara'), store.avatar().catch(() => null)]);
  await loadGoals();
  S.product = on ? 'home' : 'admin'; history.replaceState(null, '', '#' + S.product); render(); scrollTo(0, 0);
  if (on) preview();   // arriving as them: the home note, if this visit hasn’t shown it
}

/* ---------- pieces ---------- */
const has = p => PRODUCTS[p].free || S.owns.has(p);
const isAdmin = () => S.role === 'admin';

const dtab = (k, p) => `<button class="dtab ${S.product === k ? 'on' : ''}" data-act="product" data-p="${k}" style="--pc:${p.c}" ${S.product === k ? 'aria-current="page"' : ''}>${p.name}</button>`;
function top() {
  const onHome = S.product === 'home', cur = PRODUCTS[S.product] || (onHome ? HOME : ADMIN);
  const label = 'Programs', init = esc(((S.user?.email || '?')[0]).toUpperCase());
  /* each program in the menu is a small poster for itself: its picture, its name, one line on what it does */
  const ad = (k, p) => `<li><button class="opt ad ${S.product === k ? 'on' : ''}" role="menuitem" data-act="product" data-p="${k}" style="--pc:${p.c}" ${S.product === k ? 'aria-current="true"' : ''}>
      <img src="img/${p.img}.webp" alt=""><span class="ad-tx"><small>${p.sub}${p.beta ? BETA : ''}</small><b>${p.name}</b><span>${p.blurb}</span></span>
      ${S.product === k ? '<i class="here"><span></span>You’re here</i>' : ''}</button></li>`;
  const all = Object.entries(PRODUCTS).filter(([, p]) => !p.hidden), yours = all.filter(([k]) => has(k)), more = all.filter(([k]) => !has(k)),
    secret = Object.entries(PRODUCTS).filter(([k, p]) => p.hidden && has(k));
  const dopt = ([k, p]) => `<button class="dopt ${S.product === k ? 'on' : ''}" role="menuitem" data-act="product" data-p="${k}" style="--pc:${p.c}"><img src="img/${p.img}.webp" alt=""><span><small>${p.sub}${p.beta ? BETA : ''}</small><b>${p.name}</b><em>${p.blurb}</em></span></button>`;
  return `<div class="bar" id="switch">
    <button class="homebtn" data-act="product" data-p="home" aria-label="Mystic Meadow"><img class="hb-av" src="img/mystic-avatar.webp" alt=""><span class="dwm" aria-hidden="true">Mystic Meadow</span></button>
    <nav class="dtabs" aria-label="Programs">${dtab('home', { name: 'Home', c: 'var(--orange)' })}
      <div class="dprog">
        <button class="dprog-btn ${PRODUCTS[S.product] ? 'on' : ''}" data-act="dmenu" aria-haspopup="menu" aria-expanded="false" style="--pc:${PRODUCTS[S.product]?.c || 'var(--orange)'}"><span>Programs</span><i class="chev" aria-hidden="true"></i></button>
        <div class="dmenu" role="menu" aria-label="Programs">${yours.length ? `<p class="dm-h">Your programs</p>${yours.map(dopt).join('')}` : ''}${more.length ? `<p class="dm-h">More programs</p><div class="dm-more">${more.map(dopt).join('')}</div>` : ''}${secret.length ? `<p class="dm-h">Just for you</p>${secret.map(dopt).join('')}` : ''}</div>
      </div>${isAdmin() ? dtab('world', { name: 'My world', c: '#ED248E' }) + dtab('admin', { name: 'Admin', c: 'var(--lav)' }) : ''}</nav>
    <button class="cur" data-act="menu" aria-haspopup="menu" aria-expanded="false" style="--pc:${cur.c}"><b>${label}</b><span class="chev" aria-hidden="true"></span></button>
    <button class="tb fb-open" data-act="feedback"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.6c-.6.5-1.3.1-1.3-.6V16A2.5 2.5 0 0 1 4 13.5z"/></svg><span>Feedback</span></button>
    <button class="tb up-open ${updSeen() ? '' : 'dot'}" data-act="updates" aria-label="Updates"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6 6 0 0 0-6 6v3.6L4.4 15.4A1 1 0 0 0 5.3 17h13.4a1 1 0 0 0 .9-1.6L18 12.6V9a6 6 0 0 0-6-6zM9.5 19a2.5 2.5 0 0 0 5 0"/></svg><span class="tb-l">Updates</span></button>
    <button class="me-btn" data-act="account" aria-label="Your account"><span data-av>${init}</span></button>
    <div class="menu" role="menu" aria-label="Your programs">
      <button class="opt mhome ${onHome ? 'on' : ''}" role="menuitem" data-act="product" data-p="home" style="--pc:var(--orange)"><img src="img/meadow.webp" alt="">
        <span class="mh-tx"><small>Home</small><b>Mystic Meadow</b></span>${onHome ? '<i class="here"><span></span>You’re here</i>' : '<i class="arr">→</i>'}</button>
      ${yours.length ? `<div class="mhead mine"><span>Your programs</span></div>
      <ul class="ads">${yours.map(([k, p]) => ad(k, p)).join('')}</ul>` : ''}
      ${more.length ? `<div class="mhead mmore"><span>More programs</span></div>
      <ul class="ads more">${more.map(([k, p]) => ad(k, p)).join('')}</ul>` : ''}
      ${secret.length ? `<div class="mhead mine"><span>Just for you</span></div>
      <ul class="ads">${secret.map(([k, p]) => ad(k, p)).join('')}</ul>` : ''}
      ${isAdmin() ? `<button class="opt madmin ${S.product === 'world' ? 'on' : ''}" role="menuitem" data-act="product" data-p="world">Admin · Everyone in my world</button><button class="opt madmin ${S.product === 'admin' ? 'on' : ''}" role="menuitem" data-act="product" data-p="admin">Admin · People and access</button>` : ''}</div></div>`;
}

/* the meadow, alive: fireflies drift and blink in the grass, stars twinkle, the five stones glow like embers and now and then
   let a spark rise. Drawn over the picture, in the picture’s own coordinates, so it stays put on any screen */
let meadowRaf = 0, meadowSize = null;
const STONES = [[.3125, .807], [.439, .698], [.629, .747], [.654, .670], [.545, .649]];   // where the five stones sit in meadow.webp (0–1)
function meadowLife() {
  const cv = $('#meadowFx'); if (!cv) return;
  const g = cv.getContext('2d'), DPR = Math.min(2, devicePixelRatio || 1), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, map = () => [0, 0, 1];
  meadowSize = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * DPR; cv.height = H * DPR; g.setTransform(DPR, 0, 0, DPR, 0, 0);
    const k = Math.max(W / 768, H / 1376), dx = (W - 768 * k) * .5, dy = (H - 1376 * k) * .7; map = (u, v) => [u * 768 * k + dx, v * 1376 * k + dy, k]; };
  meadowSize();
  const r = (a, b) => a + Math.random() * (b - a);
  const flies = Array.from({ length: 26 }, () => ({ u: r(.02, .98), v: r(.5, .97), p: r(0, 7), s: r(.5, 1.4), z: r(1.2, 2.8) }));
  const stars = Array.from({ length: 46 }, () => ({ u: r(0, 1), v: r(.01, .34), p: r(0, 7), s: r(.6, 1.8), z: r(.5, 1.3) }));
  const sparks = []; let lastSpark = 0;
  const dot = (x, y, rad, rgb, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); };
  const frame = t => {
    if (!cv.isConnected) return;
    g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
    for (const st of stars) { const [x, y] = map(st.u, st.v), a = still ? .5 : Math.pow(.5 + .5 * Math.sin(t * .001 * st.s + st.p), 3); dot(x, y, st.z * 2.6, '255,246,230', .25 + .75 * a); }
    STONES.forEach(([u, v], i) => { const [x, y, k] = map(u, v), rad = 190 * k * Math.pow(v / .8, 2), a = .16 + .08 * Math.sin(t * .0011 + i * 1.7);
      g.save(); g.translate(x, y); g.scale(1, .42); dot(0, 0, rad, '255,150,60', a); g.restore(); });
    if (!still && t - lastSpark > 700) { lastSpark = t; const [u, v] = STONES[Math.random() * 5 | 0], [x, y, k] = map(u + r(-.04, .04), v - .01);
      sparks.push({ x, y, vx: r(-.12, .12), vy: -r(.25, .55), t0: t, life: r(2600, 4800), z: r(1, 2) * Math.max(.6, k * 1.4) }); }
    for (let i = sparks.length - 1; i >= 0; i--) { const sp = sparks[i], age = (t - sp.t0) / sp.life; if (age >= 1) { sparks.splice(i, 1); continue; }
      const x = sp.x + sp.vx * (t - sp.t0) * .06 + Math.sin((t - sp.t0) * .003 + i) * 4, y = sp.y + sp.vy * (t - sp.t0) * .06;
      dot(x, y, sp.z * 4, '255,170,80', (1 - age) * (age < .1 ? age * 10 : 1) * .9); }
    for (const f of flies) { const [bx, by] = map(f.u, f.v), x = bx + Math.sin(t * .00023 * f.s + f.p) * 34, y = by + Math.cos(t * .00031 * f.s + f.p * 1.3) * 18,
      a = still ? .5 : Math.pow(Math.max(0, Math.sin(t * .0016 * f.s + f.p)), 2); if (a > .02) { dot(x, y, f.z * 4, '255,214,110', a * .55); dot(x, y, f.z * 1.1, '255,250,215', a); } }
    g.globalCompositeOperation = 'source-over';
    if (!still) meadowRaf = requestAnimationFrame(frame);
  };
  cancelAnimationFrame(meadowRaf); meadowRaf = requestAnimationFrame(frame);
}
addEventListener('resize', () => meadowSize && $('#meadowFx') && meadowSize());

/* Home: quiet. Who they’re with, and where to go: the menu above */
function home() {
  setTheme('var(--orange)');
  return `<div class="meadow-bg" aria-hidden="true"><img src="img/meadow.webp" alt="" onload="this.classList.add('in')"><canvas id="meadowFx"></canvas></div>
  <div class="home fade">
    <div class="hero"><h1>Welcome to <em>Mystic Meadow.</em></h1>
    <p class="lede">A place to learn, stretch, and discover.</p></div>
    ${goalsCard()}
    <div class="fcard start3"><small class="ft-tag">Start with these</small>
      <div class="duo">${kumCard('', 'ksq', true)}${mysticaCard()}</div>
      <button class="start-card" data-act="product" data-p="kumara"><img src="img/kumara-path.webp" alt="">
        <span class="sc-tx"><small>Free 5-day mini course</small><b>Align with your desire</b></span><i class="arr">→</i></button></div>
    <section class="hsec"><small class="ft-tag">Updates</small>
    <button class="upd-card" data-act="updates"><small>Latest update · ${fmtDay(UPDATES[0].d)}</small><b>${UPDATES[0].t}</b><span>${UPDATES[0].b.replace(/<[^>]+>/g, ' ').trim().split(/(?<=\.)\s/)[0]}</span><i class="arr">→</i></button></section>
    <div class="fcard"><small class="ft-tag">Explore the Meadow</small>
      <div class="duo">
        <button class="fpk" data-act="about" data-k="kumara" style="--pc:var(--leaf)"><img src="img/kumara-path.webp" alt=""><span><b>Kumara ${BETA}</b><small>For going within</small></span></button>
        <button class="fpk" data-act="about" data-k="mm" style="--pc:#FF8A3D"><img src="img/mm-path-wide.webp" alt=""><span><b>Mystic Method</b><small>For creating</small></span></button>
      </div>
      <a class="start-card app-card" href="../" target="_blank" rel="noopener"><img src="img/mm-app-lake.webp" alt="">
        <span class="sc-tx"><small>New ${BETA}</small><b>Try the Mystic Method app</b></span><i class="arr">↗</i></a>
      <button class="fby" data-act="about" data-k="me">from <span>The Midlife Mystic</span></button></div>
  </div>`;
}

/* Kūm, the player: one piece, two shapes. Wide (the default): picture, words and a bar that opens under them, as on Day 1.
   Square (kumCard('', cls, true)): a card the size of the Explore the Meadow pictures, the whole card plays and pauses,
   and the time runs along its foot. Both share the same sound and the same id, so only one is on a page at a time. */
const kumCard = (sub = 'The first 3 steps of Kumara. A good way to begin each day.', cls = '', square = false) => square
  ? `<div class="kum kplay ksq ${cls}" id="kumCard"><img class="ksq-img" src="img/kum-tree.webp" alt="">
      <button class="kp-btn ksq-hit" data-act="kum-play" aria-label="Play Kūm"><span class="ksq-play" aria-hidden="true"><span class="kp-ic"></span></span></button>
      <span class="ksq-tag" aria-hidden="true"><span class="t0">Meditation</span><span class="t1">Now playing</span></span>
      <span class="ksq-tx"><b class="kw">Kūm</b><small class="ksq-sub">Guided · 5 min</small>
        <span class="ksq-ctl"><span class="kp-bar" role="slider" aria-label="Kūm progress"><i></i></span><span class="kp-row"><span class="kp-t">0:00</span><span class="kp-d">-5:46</span></span></span></span></div>`
  : `<div class="kum kplay ${cls}" id="kumCard"><button class="thumb kp-btn" data-act="kum-play" aria-label="Play Kūm"><img src="img/kum-tree.webp" alt=""><span class="kp-ic" aria-hidden="true"></span></button>
      <button class="kum-tx kp-tx" data-act="kum-play"><small>Guided meditation · 5 min</small><b class="kw">Kūm</b><span>${sub}</span></button>
      <div class="kp-ctl"><div><div class="kp-bar" role="slider" aria-label="Kūm progress"><i></i></div>
        <div class="kp-row"><span class="kp-t">0:00</span><a class="kp-full" href="${KUM}" target="_blank" rel="noopener">Open the full experience ↗</a><span class="kp-d">-5:46</span></div></div></div></div>`;
/* Kūm, played right here in the Meadow: its music and its voice, two recordings of the same length, kept in step */
const KUM_AUD = 'https://midlife-mystic.com/relax/listen/';
const KP = { m: null, v: null, on: false, raf: 0 };
function kpEls() { if (KP.m) return; KP.m = new Audio(KUM_AUD + 'kum-music.mp3'); KP.v = new Audio(KUM_AUD + 'kum-voice.mp3'); KP.m.preload = KP.v.preload = 'auto'; KP.m.volume = .6;
  KP.m.addEventListener('ended', () => { KP.on = false; KP.v.pause(); KP.m.currentTime = KP.v.currentTime = 0; kpPaint(); });
  KP.m.addEventListener('loadedmetadata', () => kpPaint(true)); }
function kpPlay(on) { kpEls(); KP.on = on; if (on) miniStop();
  if (on) { if (Math.abs(KP.v.currentTime - KP.m.currentTime) > .1) KP.v.currentTime = KP.m.currentTime; KP.m.play().catch(() => {}); KP.v.play().catch(() => {}); kpLoop(); }
  else { KP.m.pause(); KP.v.pause(); }
  kpPaint(); }
/* off to the full experience: the card goes back to how it started, stopped at the beginning */
function kpReset() { if (!KP.m) return; KP.on = false; KP.m.pause(); KP.v.pause(); KP.m.currentTime = KP.v.currentTime = 0; cancelAnimationFrame(KP.raf); kpPaint(); kpPaint(true); }
document.addEventListener('click', e => { if (e.target.closest('.kp-full')) setTimeout(kpReset, 0); });
function kpLoop() { cancelAnimationFrame(KP.raf); const f = () => { if (!KP.on) return; if (!KP.v.seeking && Math.abs(KP.v.currentTime - KP.m.currentTime) > .25) KP.v.currentTime = KP.m.currentTime; kpPaint(true); KP.raf = requestAnimationFrame(f); }; f(); }
const mmss = x => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, '0')}`;
function kpPaint(timeOnly) { const c = $('#kumCard'); if (!c) return; const d = KP.m?.duration || 346, t = KP.m?.currentTime || 0;
  if (!timeOnly) { c.classList.toggle('kp-on', KP.on); c.classList.toggle('kp-open', !!KP.m && (KP.on || t > 0)); c.querySelector('.kp-btn').setAttribute('aria-label', KP.on ? 'Pause Kūm' : 'Play Kūm'); }
  c.querySelector('.kp-bar i').style.transform = `scaleX(${Math.min(1, t / d)})`; c.querySelector('.kp-t').textContent = mmss(t); c.querySelector('.kp-d').textContent = '-' + mmss(Math.max(0, d - t)); }
document.addEventListener('pointerdown', e => { const b = e.target.closest('.kp-bar'); if (!b || !KP.m) return; const r = b.getBoundingClientRect(), d = KP.m.duration || 346, x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * d;
  KP.m.currentTime = KP.v.currentTime = x; kpPaint(true); });

/* ---------- avatars: each person draws their own (Lorelei by Lisa Wischofsky, public domain, via DiceBear), saved as choices ---------- */
let avMod = null;
const loadAv = () => avMod || (avMod = import('/learn/avatar.js?v=2'));
const avHtml = (m, a) => a.photo ? `<img src="${esc(a.photo)}" alt="">` : m.avatarSvg(a);
/* a photo, made small and square in the browser before it’s sent */
const squarePhoto = file => new Promise((res, rej) => { const img = new Image(), u = URL.createObjectURL(file);
  img.onload = () => { const n = 360, c = document.createElement('canvas'), k = Math.min(img.width, img.height); c.width = c.height = n;
    c.getContext('2d').drawImage(img, (img.width - k) / 2, (img.height - k) / 2, k, k, 0, 0, n, n); URL.revokeObjectURL(u); c.toBlob(b => b ? res(b) : rej(new Error('That picture didn’t work.')), 'image/jpeg', .86); };
  img.onerror = () => rej(new Error('That picture didn’t open.')); img.src = u; });
function paintAvatars() { if (!S.avatar) return; (S.avatar.photo ? Promise.resolve(null) : loadAv()).then(m => { const svg = avHtml(m, S.avatar); document.querySelectorAll('[data-av]').forEach(el => { el.innerHTML = svg; el.classList.add('has-av'); }); }).catch(e => console.error(e)); }
/* the avatar maker’s choices live in avatar-kit.js, shared with Kūm: change them there */
let avKit = null;
const loadKit = () => avKit || (avKit = import('/learn/avatar-kit.js?v=5'));
/* the avatar maker, one piece used everywhere: the account window, the feedback sheet, and later the Mystic Method.
   mountAvatar(root, { onDone }) draws it inside root; onDone(saved) runs after Save or Cancel. */
/* a button whose words change grows or shrinks smoothly to the new width instead of jumping */
function growTo(b, text) { const w0 = b.offsetWidth; b.style.transition = 'none'; b.style.width = ''; b.textContent = text; const w1 = b.offsetWidth;
  b.style.width = w0 + 'px'; void b.offsetWidth; b.style.transition = 'width .38s cubic-bezier(.2,.8,.2,1), background .3s, opacity .3s'; b.style.width = w1 + 'px'; }
async function mountAvatar(root, { onDone = () => {}, closeBtn = false } = {}) {
  const [m, K] = await Promise.all([loadAv(), loadKit()]);
  let a = K.fit5(S.avatar && !S.avatar.photo ? K.fromSaved(S.avatar) : K.shuffle()), mode = S.avatar?.photo ? 'photo' : 'draw', photo = S.avatar?.photo || null, photoBlob = null;
  root.innerHTML = `<div class="av-ed" data-mode="${mode}">${closeBtn ? '<button class="x" aria-label="Close"></button>' : ''}
    <div class="av-top"><div class="av-tabs" role="group" aria-label="Avatar or photo"><button data-av-act="mode" data-mode="draw">Draw</button><button data-av-act="mode" data-mode="photo">Photo</button></div>
      <span class="av-big"><span class="av-face"></span><span class="av-pic"></span></span>
      <div class="av-acts"><button class="av-dice av-shuf" data-av-act="shuffle"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="8.5" cy="8.5" r="1.5" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.5" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.5" fill="currentColor"/></svg>Shuffle</button><label class="av-dice av-up">Choose a photo<input type="file" accept="image/*" hidden></label></div></div>
    <div class="av-rows"><div class="av-pane"></div></div>
    <div class="av-foot"><button class="ghost" data-av-act="cancel">Cancel</button><button class="solid" data-av-act="save">Save</button></div></div>`;
  const ed = root.querySelector('.av-ed'), big = root.querySelector('.av-big');
  const paintFace = pop => { root.querySelector('.av-face').innerHTML = m.avatarSvg(K.face(a)); if (pop) { big.classList.remove('pop'); big.offsetWidth; big.classList.add('pop'); } };
  const paintPic = () => { root.querySelector('.av-pic').innerHTML = photo ? `<img src="${esc(photo)}" alt="">` : '<span class="av-empty">Your photo</span>'; };
  /* the choices themselves come from avatar-kit.js, so they look and work the same everywhere */
  const ch = K.mountChoices(root.querySelector('.av-pane'), { draw: m.avatarSvg, start: a, onChange: x => { a = x; paintFace(true); } });
  /* Draw ↔ Photo: the face and the photo crossfade in the circle, and the rows fold away or back */
  const setMode = md => { mode = md; ed.dataset.mode = md; root.querySelectorAll('.av-tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === md)); };
  root.querySelector('.av-ed').addEventListener('click', async e => {
    const b = e.target.closest('[data-av-act]'); if (!b) return; const act = b.dataset.avAct;
    if (act === 'shuffle') { a = K.fit5(K.shuffle()); ch.set(a); paintFace(true); const d = b.querySelector('svg'); d.classList.remove('roll'); d.getBoundingClientRect(); d.classList.add('roll'); }
    if (act === 'mode') setMode(b.dataset.mode);
    if (act === 'cancel') return onDone(false);
    if (act === 'save') { b.disabled = true; growTo(b, 'Saving…');
      try { let v = K.face(a);
        if (mode === 'photo') { if (!photo) { b.disabled = false; growTo(b, 'Save'); return; } v = { photo: photoBlob ? await store.uploadPhoto(photoBlob) : photo }; }
        await store.setAvatar(v); S.avatar = v; paintAvatars(); onDone(true); }
      catch (x) { console.error(x); b.disabled = false; growTo(b, 'Save'); flash('That didn’t save. Check your connection.'); } } });
  root.querySelector('.av-up input').onchange = async e => { const f = e.target.files[0]; if (!f) return;
    try { photoBlob = await squarePhoto(f); photo = URL.createObjectURL(photoBlob); paintPic(); setMode('photo'); } catch (x) { alert(x.message); } };
  root.querySelector('.x')?.addEventListener('click', () => onDone(false));
  paintFace(); paintPic(); setMode(mode);
}
async function avatarEditor() {
  dlg.classList.remove('sheet'); dlg.classList.add('acct-dlg', 'av-dlg'); dlg.onclick = null;
  dlg.innerHTML = '<div class="av-host"></div>';
  await mountAvatar(dlg.firstChild, { closeBtn: true, onDone: saved => { dlg.close(); if (saved) flash('Avatar saved.'); } });
  if (!dlg.open) dlg.showModal();
}

/* the featured pair on home: a half sheet on each, saying what it is and where to go from here */
function about(k) {
  const km = k === 'kumara';
  dlg.classList.add('sheet');
  if (k === 'me') {
    dlg.innerHTML = `<div class="sh-art me-art"><img src="img/meadow.webp" alt=""><button class="x" aria-label="Close"></button></div>
      <div class="sh-in me-in"><span class="face me-face"><img src="img/mystic-face.webp" alt=""></span>
        <small class="sh-k" style="--pc:#FFB36B">The Midlife Mystic</small><h2>Hi, I’m Mystic.</h2>
        <p><b>Kumara</b> comes from a lifetime of spiritual practice, world travel, and a love of the arts.</p>
        <p><b>The Mystic Method</b> comes from 25 years of designing advertising and products for the world’s biggest brands.</p>
        <p><b>Mystic Meadow</b> is where the two meet: spirituality and business, together.</p>
        <a class="sh-alt" href="https://midlife-mystic.com/about/" target="_blank" rel="noopener">More about Midlife Mystic ↗</a></div>`;
    dlg.querySelector('.x').onclick = () => dlg.close();
    if (!dlg.open) dlg.showModal(); else dlg.scrollTop = 0; return;
  }
  dlg.innerHTML = `<div class="sh-art" style="--pc:${km ? 'var(--leaf)' : '#FF8A3D'}"><img src="img/${km ? 'kumara-path' : 'mm-path-wide'}.webp" alt=""><button class="x" aria-label="Close"></button></div>
    <div class="sh-in" style="--pc:${km ? 'var(--leaf)' : '#FF8A3D'}">${km ? `
      <h2>Kumara</h2>
      <p class="sh-lede">A simple way to go within, get clear on what you want, and create it.</p>
      <h3>Informed by</h3>
      <ul class="proof km"><li><b>Spirit</b><span>A lifetime of spiritual practice</span></li><li><b>Travel</b><span>Time spent traveling the world</span></li><li><b>Art</b><span>An appreciation of the arts</span></li></ul>
      <h3>Ways to practice</h3>
      <ul class="mine">
        <li><button data-act="product" data-p="kumara" style="--pc:var(--leaf)"><img src="img/kumara-path.webp" alt=""><span><b>Align with your desire</b><small>5-day mini course</small></span><i>→</i></button></li>
        <li><button data-act="kum-here" style="--pc:#FFB36B"><img src="img/kum-tree.webp" alt=""><span><b>Kūm</b><small>Guided meditation · 5 min</small></span><i>▶</i></button></li>
      </ul>` : `
      <h2>Mystic Method</h2>
      <p class="sh-lede">A simple 5-step process for clearer marketing and better products.</p>
      <h3>Tested on real businesses</h3>
      <ul class="proof"><li><b>$1B+</b><span>Helped grow a startup into a billion-dollar acquisition</span></li><li><b>25 yrs</b><span>Of designing advertising and products for the world’s biggest brands</span></li><li><b>Vetted</b><span>Taught in Stanford’s Design School</span></li></ul>
      <h3>Ways to practice</h3>
      <ul class="mine">
        <li><a href="${MM_SALES}" target="_blank" rel="noopener" style="--pc:#FF8A3D"><img src="img/mm-path-wide.webp" alt=""><span><b>Mystic Method</b><small>5-day mini course</small></span><i>↗</i></a></li>
        <li><a href="${MLAM_SALES}" target="_blank" rel="noopener" style="--pc:var(--sun)"><img src="img/mlam.webp" alt=""><span><b>Market Like a Mystic</b><small>5-week program</small></span><i>↗</i></a></li>
        <li><button data-act="product" data-p="cosmic" style="--pc:#F2C14E"><img src="img/cosmic-wide.webp" alt=""><span><b>Cosmic Creativity</b><small>5-week workshop</small></span><i>→</i></button></li>
      </ul>`}
    </div>`;
  dlg.querySelector('.x').onclick = () => dlg.close();
  if (!dlg.open) dlg.showModal(); else dlg.scrollTop = 0;
}
/* a half sheet can be pulled down to close, from its handle or from anywhere once it’s scrolled to the top */
(() => {
  let y0 = 0, dy = 0, t0 = 0, on = false;
  const reset = () => { dlg.style.transition = ''; dlg.style.transform = ''; };
  dlg.addEventListener('touchstart', e => { if (!dlg.classList.contains('sheet') || dlg.scrollTop > 0 || e.touches.length > 1) return;
    on = true; y0 = e.touches[0].clientY; dy = 0; t0 = performance.now(); dlg.style.transition = 'none'; }, { passive: true });
  dlg.addEventListener('touchmove', e => { if (!on) return; dy = e.touches[0].clientY - y0;
    if (dy <= 0) { dlg.style.transform = ''; if (dy < -8) { on = false; reset(); } return; }
    e.preventDefault(); dlg.style.transform = `translateY(${dy}px)`; }, { passive: false });
  const end = () => { if (!on) return; on = false; const v = dy / Math.max(1, performance.now() - t0);
    dlg.style.transition = 'transform .25s cubic-bezier(.2,.8,.2,1)';
    if (dy > 110 || (dy > 40 && v > .6)) { dlg.style.transform = 'translateY(100%)'; setTimeout(() => { dlg.classList.add('swiped'); dlg.close(); setTimeout(() => { dlg.classList.remove('swiped'); reset(); }, 300); }, 230); }
    else { dlg.style.transform = ''; setTimeout(reset, 260); } };
  dlg.addEventListener('touchend', end); dlg.addEventListener('touchcancel', end);
})();

/* Kumara Step 1: the mini course (open to everyone) */
function kumara() {
  setTheme('var(--leaf)');
  if (S.km.intro && !S.view.kday) (window.requestIdleCallback || setTimeout)(() => prepDay1());
  if (S.view.kday === 1 && S.km.intro) return S.view.kform ? kForm() : kDay1();
  const seen = !!S.km.intro;
  const day = n => n === 1
    ? `<li><button class="kday ${seen ? 'open' : 'shut'}" data-act="kday" data-n="1"><i>1</i><span><small>Day 1</small><b>Self</b><span>${KGET[0]}</span></span>${S.km.d1done ? '<span class="chip">✓ Done</span>' : seen ? '<span class="chip">Open</span>' : KLOCK}</button></li>`
    : `<li><button class="kday shut" data-act="kday" data-n="${n}"><i>${n}</i><span><small>Day ${n}</small><b>${KDAYS[n - 1]}</b><span>${KGET[n - 1]}</span></span>${KLOCK}</button></li>`;
  return `<div class="cover fade k-cover" data-act="intro"><img src="img/kumara-path-tall.webp" alt=""><div class="in">
      <span class="tag">Kumara · Step 1 ${BETA}</span>
      <h1>What do you<br><em>want in 2027?</em></h1>
      <p>A 5-day mini course. One small step a day to get clear on what you want most next year, and start creating it.</p>
      <button class="watch" data-act="intro"><span class="tri" aria-hidden="true"></span>Watch the intro</button></div></div>
    <ol class="days">${[1, 2, 3, 4, 5].map(day).join('')}</ol>
    <a class="card" href="${KUM}" target="_blank" rel="noopener"><b>Kūm, a guided meditation →</b><span>The first three steps of Kumara, in about five minutes. A good way to begin each day.</span></a>`;
}

/* Day 1 · Self. Built from Mystic’s River and Lake: River is how it looks, Lake is how it feels. Lake before River. */
/* the five circles, Self at the center (colors from the Currents app) */
const KCIRCLES = [
  ['Self', '#a9a4ff', 'What you want for yourself: for your own body, your health, your growth, and your joy.'],
  ['Ohana', '#f29bb7', 'What you want to experience with your family, your close friends, your clients: everyone you have a direct relationship with.'],
  ['Collective', '#62d0e2', 'The impact you want to have on the world.'],
  ['Afterglow', '#ecc174', 'How you want the world to be different after you’re gone.'],
  ['Kumara', '#86dca6', 'The story only you were born to live. It reveals itself on Day 5.']];
function kCircles() {
  const R = [44, 80, 112, 144, 176];
  const rings = KCIRCLES.map(([n, c], k) => `<g class="k1-ring ${k ? '' : 'on'}" data-act="kcircle" data-c="${k}" style="--rc:${c}" tabindex="0" role="button" aria-label="${n}">
      <circle class="hit" cx="200" cy="200" r="${R[k]}"/>${k ? `<circle class="glow" cx="200" cy="200" r="${R[k]}"/><circle class="line" cx="200" cy="200" r="${R[k]}"/>` : `<circle class="halo" cx="200" cy="200" r="${R[0] + 22}"/><circle class="core" cx="200" cy="200" r="${R[0]}"/>`}
      <text x="200" y="${k ? 200 - R[k] + 4 : 205}" text-anchor="middle" dominant-baseline="middle">${k ? n : 'Self'}</text></g>`).reverse().join('');
  return `<div class="k1-circles"><div class="k1-info k1-top" aria-live="polite"><div class="k1-i on" data-c="-1"><h3 class="k1-hl">Tap a circle to learn what it holds.</h3></div>${KCIRCLES.map((x, k) => `<div class="k1-i" data-c="${k}">${kCircleInfo(k)}</div>`).join('')}</div><div class="k1-art"><img src="img/circles-lake.webp" alt=""><svg viewBox="0 0 400 400" aria-label="The five circles. Tap one to learn about it.">
      <defs><radialGradient id="k1core"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#d9d5ff"/><stop offset="1" stop-color="#a9a4ff" stop-opacity=".15"/></radialGradient></defs>${rings}</svg></div></div>`;
}
function kCircleInfo(k) { const [n, c] = KCIRCLES[k];
  return `<p class="k1-one"><b style="color:${c}">${n}</b> ${k === 4 ? 'Revealed on Day 5.' : KGET[k]}</p>`; }

/* a saved answer: every save is kept with its date, so they can update it and see how it’s changed */
/* Day 1 answers: each entry is a headline, how it looks (River), how it feels (Lake), and five goals each with its feeling, kept with its date */
const CHK = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const PENCIL = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/></svg>';
const TRASH = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>';
const RPH = ['Your body, your health…', 'Something to learn or create…', 'How you spend your time…', 'Something you’ve always wanted…', 'Anything else, just for you…'];
const kEntries = () => { if (Array.isArray(S.km.d1)) return S.km.d1;
  const s = S.km.self || {}, L = a => Array.isArray(a) ? a[a.length - 1] : a ? { text: a } : null, r = L(s.river), l = L(s.lake);
  return S.km.d1 = r || l ? [{ at: (r || l).at || S.km.d1done || new Date().toISOString(), head: '', look: r?.text || '', feel: l?.text || '', goals: [] }] : []; };
const kDate = iso => { const d = new Date(iso), y = d.getFullYear() !== new Date().getFullYear(); return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', ...(y ? { year: 'numeric' } : {}) }) + ', ' + d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); };
const kEntry = e => `${e.head ? `<h3 class="kf-head">${esc(e.head)}</h3>` : ''}
  ${e.look ? `<p class="kf-rl"><b class="k-river">River</b>${esc(e.look)}</p>` : ''}${e.feel ? `<p class="kf-rl"><b class="k-lake">Lake</b>${esc(e.feel)}</p>` : ''}
  ${e.goals?.length ? `<ol class="kf-list">${e.goals.map(g => `<li><span>${esc(g.r)}</span>${g.l ? `<em>${esc(g.l)}</em>` : ''}</li>`).join('')}</ol>` : ''}`;
function kMine() {
  const E = kEntries(), last = E[E.length - 1];
  const log = E.length > 1 ? `<details class="kf-log"><summary>Earlier entries · ${E.length - 1}</summary><ol>${E.slice(0, -1).reverse().map(e => `<li><time>${kDate(e.edited || e.at)}</time>${kEntry(e)}</li>`).join('')}</ol></details>` : '';
  if (!last) return `<div class="kf-intro"><h3>Forget about everyone else for a minute.</h3><p>What do you want in 2027, just for you?</p></div>
    <button class="kf-open" data-act="kopen"><span>Define what I want</span><i>→</i></button>`;
  /* the whole card opens it for editing; the pencil does too, and the trash deletes it */
  return `<div class="kf-saved kf-tap ${S.view.kfresh ? 'kf-new' : ''}" data-act="kedit" role="button" tabindex="0" aria-label="Edit what I want">${kEntry(last)}
    <div class="kf-meta"><span class="kf-ok">${CHK.replace(/17/g, '14')}${last.edited ? 'Updated' : 'Saved'} ${kDate(last.edited || last.at)}</span><span class="kf-btns"><button class="kf-ic" data-act="kedit" aria-label="Edit">${PENCIL}</button><button class="kf-ic kf-icx" data-act="kdel" aria-label="Delete">${TRASH.replace(/16/g, '17')}</button></span></div></div>${gLink('kum', (last.goals || []).map(g => g.r), last.head)}${log}`;
}
/* the view where they write it: one flow, look then feel then five goals */
/* Help me: a tip and 5 examples for each field, all in the present tense, as if it’s already true. Tapping one fills the field. */
const KHELP = {
  head: ['Write it as if it’s already true. Start with “I am.”', ['I am strong and at home in my body.', 'I am rested, calm and unhurried.', 'I am making time for what lights me up.', 'I am learning something I’ve always wanted to.', 'I am light, playful and full of joy.']],
  look: ['What would you see in your life? Write it in the present tense, as if it’s already here.', ['I wake up rested and move my body every morning.', 'I cook real food and eat slowly.', 'I have a free afternoon every week, just for me.', 'I play music, paint or write every week.', 'I spend time outside every day.']],
  feel: ['Name the feeling inside it. Start with “I feel.”', ['I feel alive and strong in my body.', 'I feel calm and unhurried.', 'I feel free and light.', 'I feel proud of who I’m becoming.', 'I feel playful and full of joy.']],
  gr: ['Write it as something you’ve already done or have, in the present tense.', ['I’ve added 5 pounds of muscle.', 'I run 3 times a week.', 'I sleep 8 hours most nights.', 'I’ve finished my first painting.', 'I play guitar every Sunday.']],
  gl: ['How does it feel, now that it’s true? Start with “I feel.”', ['I feel strong and capable.', 'I feel rested and clear.', 'I feel proud of myself.', 'I feel creative and alive.', 'I feel at peace.']] };
/* Help me opens and closes by unfolding: the space eases open, then the examples drift in one after another */
function khClose(pop) { const btn = pop.previousElementSibling; btn?.setAttribute('aria-expanded', 'false'); pop.classList.remove('open');
  let gone = false; const rm = () => { if (!gone) { gone = true; pop.remove(); } }; pop.addEventListener('transitionend', e => { if (e.target === pop) rm(); }); setTimeout(rm, 600); }
/* the goals box changes shape gently: it eases from its old height to its new one, the goal just added settles into place,
   and whatever comes next (the button for another goal, or a fresh goal to write) fades in after it */
function kSwapGoals(d, how) {
  const blk = app.querySelector('.kf-goalsblock'), h0 = blk.offsetHeight, t = document.createElement('div'); t.innerHTML = kGoalsBlock(d);
  const nb = t.firstElementChild; if (how) nb.classList.add('kgx-' + how); blk.replaceWith(nb); nb.querySelectorAll('textarea').forEach(fit);
  if (!calm.matches) { const h1 = nb.offsetHeight; nb.style.height = h0 + 'px'; nb.style.overflow = 'hidden'; nb.offsetHeight;
    nb.style.transition = 'height .5s cubic-bezier(.2,.8,.2,1)'; nb.style.height = h1 + 'px';
    const end = () => { nb.style.height = nb.style.overflow = nb.style.transition = ''; }; nb.addEventListener('transitionend', e => { if (e.target === nb) end(); }, { once: true }); setTimeout(end, 700); }
  if (how === 'more') document.body.classList.add('kf-typing');
  if (how === 'more') setTimeout(() => { const ed = nb.querySelector('.kg-ed'); if (ed) scrollTo({ top: Math.max(0, ed.getBoundingClientRect().top + scrollY - (innerHeight - ed.offsetHeight) / 2), behavior: calm.matches ? 'auto' : 'smooth' }); }, 120);
  clearTimeout(kmT); kmT = setTimeout(() => store.saveProgress('kumara', S.km).catch(x => console.error(x)), 400); }
const kHelpBtn = k => `<button type="button" class="kf-help" data-act="khelp" data-k="${k}" aria-expanded="false">Help me</button>`;
const kGoals = d => (d.goals || []).filter(g => (g.r || '').trim() || (g.l || '').trim());
function kGoalsBlock(d) {
  const G = kGoals(d), open = S.view.kgo || !G.length, i = G.length, cur = (d.cur || {});
  const done = G.map((g, j) => `<li class="kg-done"><i>${j + 1}</i><div><p class="kg-r"><img src="img/story/river.webp" alt="River">${esc(g.r || '')}</p>${g.l ? `<p class="kg-l"><img src="img/story/lake.webp" alt="Lake">${esc(g.l)}</p>` : ''}</div>
      <button type="button" class="kg-x" data-act="kgdel" data-i="${j}" aria-label="Remove goal ${j + 1}">×</button><input type="hidden" data-g="r" data-i="${j}" value="${esc(g.r || '')}"><input type="hidden" data-g="l" data-i="${j}" value="${esc(g.l || '')}"></li>`).join('');
  const editor = open && i < 5 ? `<div class="kg-ed"><small class="kg-n">Goal ${i + 1}</small>
      <label class="q kg-q"><span class="kg-lab k-river"><img src="img/story/river.webp" alt="">River · what it looks like</span><textarea rows="2" data-g="r" data-i="${i}" data-cur placeholder="I’ve… / I…">${esc(cur.r || '')}</textarea></label>${kHelpBtn('gr')}
      <label class="q kg-q"><span class="kg-lab k-lake"><img src="img/story/lake.webp" alt="">Lake · how it feels</span><textarea rows="2" class="kf-gl" data-g="l" data-i="${i}" data-cur placeholder="I feel…">${esc(cur.l || '')}</textarea></label>${kHelpBtn('gl')}
      <button type="button" class="kg-add" data-act="kgadd">Add this goal</button></div>`
    : i < 5 ? `<button type="button" class="kg-more" data-act="kgmore">+ Add another goal<span>You can add up to 5.</span></button>` : `<p class="kg-full">That’s all 5.</p>`;
  return `<div class="block kform kf-goalsblock"><div class="bh"><b>Personal goals</b><span>Up to 5</span></div>${G.length ? `<ol class="kg-list">${done}</ol>` : ''}${editor}</div>`;
}
function kForm() {
  const E = kEntries(), last = E[E.length - 1], ed = S.view.kform === 'edit' && last, d = S.km.d1draft || (ed ? last : !E.length && S.km.want ? { head: S.km.want } : {});   /* first time: what they named in Kūm waits in the headline */
  const ta = (f, ph, rows = 2) => `<textarea rows="${rows}" data-f="${f}" placeholder="${ph}">${esc(d[f] || '')}</textarea>`;
  return `<button class="kday-hero kform-hero" data-n="1" data-act="kcancel" aria-label="Back to Day 1"><span class="kh-back">‹ Day 1</span><i>1</i><div><small>Day 1 · Self</small><h1>What I want</h1><p>Forget about everyone else for a minute.</p></div></button>
    <p class="kf-tense">Write each one in the present tense, as if it’s already true.</p>
    <div class="block kform"><label class="q"><span>In a headline, what do you want in 2027, just for you?</span>${ta('head', 'I am…', 1)}</label>${kHelpBtn('head')}</div>
    <div class="block kform"><div class="bh"><b class="k-river"><img src="img/story/river.webp" alt="">River</b><span>How it looks</span></div><label class="q"><span>Describe how you want it to look.</span>${ta('look', 'I…')}</label>${kHelpBtn('look')}</div>
    <div class="block kform"><div class="bh"><b class="k-lake"><img src="img/story/lake.webp" alt="">Lake</b><span>How it feels</span></div><label class="q"><span>Describe how you want it to feel.</span>${ta('feel', 'I feel…')}</label>${kHelpBtn('feel')}</div>
    ${kGoalsBlock(d)}
    <div class="kform-space"></div><div class="kf-row kform-row"><button class="kf-save" data-act="ksave">${CHK}${ed ? 'Save changes' : last ? 'Save new entry' : 'Save'}</button><button class="kf-cancel" data-act="kcancel">Cancel</button></div>`;
}
/* the form as it stands: the goals already added, plus the one being written (kept as cur until it’s added) */
const kCollect = () => { const v = q => app.querySelector(q)?.value || '';
  const done = [...app.querySelectorAll('.kg-done')].map((_, j) => ({ r: v(`.kg-done [data-g="r"][data-i="${j}"]`), l: v(`.kg-done [data-g="l"][data-i="${j}"]`) }));
  const cur = { r: v('[data-cur][data-g="r"]'), l: v('[data-cur][data-g="l"]') };
  return { head: v('[data-f="head"]'), look: v('[data-f="look"]'), feel: v('[data-f="feel"]'), goals: done, cur }; };
function kDay1() {
  const dn = !!S.km.d1done;
  const panel = (img, html, pos = '50% 50%') => `<figure class="k1-panel"><img src="img/story/${img}.webp" alt="" style="object-position:${pos}"><figcaption>${html}</figcaption></figure>`;
  return `<button class="kday-hero" data-n="1" data-act="khome" aria-label="Back to all five days"><span class="kh-back">‹ All five days</span><i>1</i><div><small>Day 1</small><h1>Self</h1><p>${KGET[0]}</p></div></button>
    <div class="k1-story">
      ${panel('pool', 'Free of old obligations, Kumara had a whole new life to <em>live.</em>', '50% 70%')}
      ${panel('reunion', 'And Lake had wisdom to <em>share.</em>', '50% 62%')}
      ${panel('sky', 'Life, Lake said, flows through five <em>circles.</em>', '50% 40%')}
    </div>
    <div class="block k1-cblock">${kCircles()}</div>
    <div class="block k1-begin-card"><img src="img/story/onward.webp" alt="">
      <h3 class="k1-bh">Over 5 days, we’ll walk through all 5 circles.</h3><p class="k1-begin"><b class="k1-sub">Kumara began at the center, with the one we forget the most.</b> Before family, before work, before anyone else: <em>what do I want, just for me?</em></p></div>
    <div class="block k1-read"><div class="bh"><b>River &amp; Lake</b><span>The two sides</span></div>
      <div class="k1-rl hint" role="tablist">
        <button data-act="krl" data-s="river" role="tab" aria-selected="false"><img src="img/story/river.webp" alt=""><span><b class="k-river">River</b><small>How it looks</small></span></button>
        <button data-act="krl" data-s="lake" role="tab" aria-selected="false"><img src="img/story/lake.webp" alt=""><span><b class="k-lake">Lake</b><small>How it feels</small></span></button></div>
      <div class="k1-rlcard"><div class="k1-rli">
        <div class="k1-i on" data-s=""><h3 class="k1-hl">Everything you want has 2 sides.</h3>
        <p class="k1-tap"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>Tap above to learn more about each.</p></div>
        <div class="k1-i" data-s="river"><p><b class="k-river">River</b> is what it looks like: how you’d describe it. The body, the skill, the thing you can point to.</p></div>
        <div class="k1-i" data-s="lake"><p><b class="k-lake">Lake</b> is the deeper quality inside it: how you want it to feel.</p></div></div></div>
      <p class="k1-after">Most of us chase River. But Lake comes first. When you align with the feeling behind what you want, it draws what you want toward you.</p></div>
    <div class="block kf"><div class="bh"><b>What I want</b><span>Just for me</span>${''/* one entry for now; to bring back more: kEntries().length ? '<button class="kf-add" data-act="knew"><span>+</span>Add for me</button>' : '<span>Just for me</span>' */}</div>${kMine()}</div>
    ${kumCard('Feel it with Kūm. In step 3, Feel the Lake, hold what you just named as if it’s already yours.', 'k1-kumc')}
    <button class="done-btn ${dn ? 'is-done' : ''}" data-act="kdone">${dn ? '✓ Day 1 complete' : 'Complete Day 1'}</button>`;
}
/* redraw just one answer box, in place */
function kRepaint(k) { const b = app.querySelector(`.kf[data-kf="${k}"]`); if (!b) return; const t = document.createElement('div'); t.innerHTML = kDay1();
  b.replaceWith(t.querySelector(`.kf[data-kf="${k}"]`)); app.querySelectorAll('.kf textarea').forEach(fit); }
function flashDone() { const d = $('.kday[data-n="1"]'); if (d) { d.classList.remove('glow'); d.offsetWidth; d.classList.add('glow'); } }
/* Day 1’s first pictures are fetched and decoded before the page changes, so they’re simply there when it opens, with nothing fading out and back in */
let d1Ready = null;
function prepDay1() { if (d1Ready) return d1Ready; const t = document.createElement('div'); t.innerHTML = kDay1();
  const srcs = [...new Set([...t.querySelectorAll('img')].map(i => i.src))].slice(0, 5);
  d1Ready = Promise.all(srcs.map(src => { const im = new Image(); im.src = src; return im.decode().catch(() => {}); })); return d1Ready; }
async function openDay1() { await Promise.race([prepDay1(), new Promise(r => setTimeout(r, 700))]);
  glide(() => { S.view.kday = 1; S.view.kform = null; render(); scrollTo(0, 0); if (KP.m) kpPaint(); }, true); }
/* moving between pages: the old page fades and sinks, the new one rises in (view transitions where the browser has them) */
const calm = matchMedia('(prefers-reduced-motion: reduce)');
function glide(swap, still) {
  if (calm.matches) return swap();
  /* still: one soft crossfade and nothing more (into and out of the What I want form), so fields don’t vanish and come back */
  if (still) { if (!document.startViewTransition) { swap(); reveal(true)?.(); return; } const h = document.documentElement; h.classList.add('vt-still'); let go;
    document.startViewTransition(() => { swap(); go = reveal(true); }).finished.finally(() => { h.classList.remove('vt-still'); go?.(); }); return; }
  /* the new page is hidden-then-revealed only after the page change has finished, so nothing starts fading mid-transition and jumps */
  if (document.startViewTransition) { let go; document.startViewTransition(() => { swap(); go = reveal(); }).finished.then(() => go?.(), () => go?.()); return; }
  app.classList.add('pg-out');
  setTimeout(() => { swap(); app.classList.remove('pg-out'); app.classList.add('pg-in'); const go = reveal(); setTimeout(() => go?.(), 300); setTimeout(() => app.classList.remove('pg-in'), 700); }, 220);
}
/* story panels and blocks drift up as they scroll into view */
let revealObs = null;
function reveal(still) {
  if (!('IntersectionObserver' in window) || calm.matches) return;
  revealObs?.disconnect();
  /* each one appears only once its picture has loaded, so it fades in whole instead of popping */
  const show = el => { const img = el.querySelector(':scope > img'); const on = () => requestAnimationFrame(() => el.classList.add('rv-in'));
    if (img && !img.complete) { img.addEventListener('load', on, { once: true }); img.addEventListener('error', on, { once: true }); } else on(); };
  revealObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { show(e.target); revealObs.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  let els = [...app.querySelectorAll('.k1-panel,.k1-circles,.kday-hero~.block,.kday-hero~.card')];
  /* a gentle page change leaves alone what’s already on screen and ready; only what’s below, or still loading its picture, fades in */
  if (still) els = els.filter(el => { const img = el.querySelector(':scope > img'); return el.getBoundingClientRect().top >= innerHeight || (img && !img.complete); });
  els.forEach(el => el.classList.add('rv'));
  return () => els.forEach(el => revealObs.observe(el));
}

/* the intro: watching it to the end unlocks Day 1 */
/* the intro is the storybook (story.js); the old video window stays as a fallback and for the admin test buttons */
function intro() {
  if (!betaSeen()) return betaNote(intro);
  if (KP.on) kpPlay(false);   // the story has its own music
  miniStop();
  /* made in the tap itself, so it may play once the story opens; its loudness goes through a Web Audio gain so pause can fade on iPhone too */
  const music = new Audio(STORY_MIX); let gain = null;
  try { const AC = window.AudioContext || window.webkitAudioContext, c = new AC(); gain = c.createGain(); gain.gain.value = 0;
    c.createMediaElementSource(music).connect(gain); gain.connect(c.destination); c.resume().catch(() => {}); } catch (e) { gain = null; music.volume = 0; }
  music.play().catch(() => {});
  import('/learn/story.js?v=46').then(m => window.__story = m.openStory({ autoplay: true, music, gain, mixed: true, onFeedback: () => feedback(), onBegin: beginStep1, onDone: () => { const first = !S.km.intro; watched();
      return first ? '<b>Day 1 is unlocked.</b>' : ''; } }))
    .catch(e => { console.error(e); introVideo(); });
}
/* after the story: Step 1 (Day 1). Until its page is built, bring the Day 1 row into view and light it up */
const KLOCK = '<span class="klock" aria-label="Locked"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></span>';
const KGET = ['What you want for yourself: your body, your health, your joy.', 'What you want with the people in your life.', 'The impact you want to have on the world.', 'How you want the world to be after you’re gone.', 'The story only you can live.'];
const KDAYS = ['Self', 'Ohana', 'Collective', 'Afterglow', 'Kumara'];
/* from the story’s last screen: Day 1 is put in place underneath while the story is still covering the screen,
   so the story fades away once, onto a page that’s already there, and its pictures then fade in on their own */
/* the story’s music, carried on into Day 1 in a small player when Begin Step 1 is tapped while it plays */
const MINI = { el: null, music: null, gain: null };
function miniFade(on, then) { const { music, gain } = MINI; if (!music) return;
  if (gain) { const c = gain.context, now = c.currentTime; gain.gain.cancelScheduledValues(now); gain.gain.setValueAtTime(gain.gain.value, now); gain.gain.setTargetAtTime(on ? .55 : 0, now, on ? .4 : .25); }
  else { const v0 = music.volume, t0 = performance.now(), step = () => { const k = Math.min(1, (performance.now() - t0) / 700); music.volume = v0 + ((on ? .55 : 0) - v0) * k; if (k < 1) requestAnimationFrame(step); }; step(); }
  if (on) music.play().catch(() => {}); else setTimeout(() => { if (MINI.music === music) { music.pause(); then?.(); } }, 900); }
function miniStop() { const el = MINI.el; if (!el) return; MINI.el = null; el.classList.remove('on'); setTimeout(() => el.remove(), 500);
  const m = MINI.music; miniFade(false, () => { if (MINI.music === m) { MINI.music = MINI.gain = null; } }); }
function miniOpen(music, gain) {
  miniStop(); Object.assign(MINI, { music, gain }); const el = document.createElement('div'); el.className = 'mini'; MINI.el = el;
  el.innerHTML = `<img src="img/story/onward.webp" alt=""><div class="mini-t"><b>Kumara</b><span>Music by Isaac Haines</span></div>
    <button class="mini-pp" aria-label="Pause"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg></button>
    <button class="mini-x" aria-label="Stop the music">×</button>`;
  /* it sits just under the top bar */
  el.style.top = Math.round((app.querySelector('.bar')?.getBoundingClientRect().bottom || 0) + 8) + 'px';
  document.body.append(el); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
  const pp = el.querySelector('.mini-pp'), paint = on => { pp.setAttribute('aria-label', on ? 'Pause' : 'Play'); pp.innerHTML = on
    ? '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>'
    : '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>'; el.classList.toggle('paused', !on); };
  let on = true;
  pp.onclick = () => { on = !on; paint(on); if (on) miniFade(true); else { const m = MINI.music; if (gain) { const c = gain.context, now = c.currentTime; gain.gain.cancelScheduledValues(now); gain.gain.setValueAtTime(gain.gain.value, now); gain.gain.setTargetAtTime(0, now, .2); setTimeout(() => { if (!on && MINI.music === m) m.pause(); }, 700); } else { m.pause(); } } };
  el.querySelector('.mini-x').onclick = miniStop;
  /* the soundtrack plays on until it’s stopped. The story’s track has the voice only at the start, so when it ends the music alone takes over, on repeat */
  if (music.src.includes(STORY_MIX)) music.addEventListener('ended', () => { if (MINI.music !== music) return; music.src = STORY_MUSIC; music.loop = true; music.play().catch(() => {}); }, { once: true });
  else music.loop = true;
}
function beginStep1(keep) {
  if (keep?.music) miniOpen(keep.music, keep.gain);
  if (!S.km.intro) { setTimeout(() => $('.kday[data-n="1"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 450); return; }
  S.view.kday = 1; S.view.kform = null; render(); scrollTo(0, 0); if (KP.m) kpPaint();
  const go = reveal(); setTimeout(() => go?.(), 350); }
function introVideo() {
  dlg.classList.add('wide');
  dlg.innerHTML = `<div class="vid"><button class="x" aria-label="Close"></button>
    ${KUM_INTRO ? `<video src="${KUM_INTRO}" controls playsinline autoplay></video>`
      : `<div class="vid-ph"><span class="tri" aria-hidden="true"></span><p>The intro video goes here.</p>${isAdmin() && !S.km.intro ? '<button class="ghost" data-act="intro-done">Mark as watched (admin test)</button>' : ''}</div>`}
    ${isAdmin() && S.km.intro ? '<button class="signout" data-act="intro-reset">Lock Day 1 again (admin test)</button>' : ''}</div>`;
  dlg.querySelector('.x').onclick = () => dlg.close();
  const v = dlg.querySelector('video');
  if (v) { v.addEventListener('ended', watched); v.addEventListener('timeupdate', () => { if (v.duration && v.currentTime / v.duration > .97) watched(); }); }
  dlg.showModal();
}
function watched() {
  if (S.km.intro) return;
  S.km.intro = new Date().toISOString(); store.saveProgress('kumara', S.km).catch(e => console.error(e));
  render();
  const vid = dlg.querySelector('.vid'); if (!vid) return;
  vid.insertAdjacentHTML('beforeend', '<div class="unlocked"><b>Day 1 is unlocked.</b><button class="solid" data-act="close-dlg">Continue</button></div>');
}
dlg.addEventListener('close', () => { if (dlg.open) return; dlg.querySelector('video')?.pause(); dlg.classList.remove('wide', 'acct-dlg', 'sheet', 'av-dlg'); });   // (an earlier dialog’s close can arrive after the next one opened)

/* ---------- beta, feedback, updates ---------- */
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const betaSeen = () => { try { return !!sessionStorage.getItem('mm-beta-shown'); } catch (e) { return true; } };
const updSeen = () => lsGet('mm-upd-seen') >= UPDATES[0].d;
function sheet(html, cls = '') {
  dlg.classList.add('sheet'); dlg.innerHTML = `<div class="sh-bare"><button class="x" aria-label="Close"></button></div><div class="sh-in ${cls}">${html}</div>`;
  dlg.querySelector('.x').onclick = () => dlg.close(); if (!dlg.open) dlg.showModal(); else dlg.scrollTop = 0;
}
/* the beta notes, once per visit each. Home: a simple note that the Meadow is still in testing.
   The mini course: still getting its finishing touches, and where feedback goes. Update emails are on for everyone; no box to tick. */
function noteSheet(img, kick, h2, body, btn, then) {
  dlg.classList.add('sheet');
  dlg.innerHTML = `<div class="sh-art me-art"><img src="img/${img}.webp" alt=""><button class="x" aria-label="Close"></button></div>
    <div class="sh-in me-in pv-in bt-in"><small class="sh-k" style="--pc:${kick[1]}">${kick[0]}</small><h2>${h2}</h2>${body}
      <button class="watch pv-ok bt-go">${btn}</button></div>`;
  dlg.querySelector('.x').onclick = () => dlg.close();
  dlg.querySelector('.bt-go').onclick = () => { dlg.close(); if (then) then(); };
  if (!dlg.open) dlg.showModal();
}
function betaNote(then) {
  try { sessionStorage.setItem('mm-beta-shown', '1'); } catch (e) {}
  if (!lsGet('mm-beta-kumara')) { lsSet('mm-beta-kumara', '1'); store.setUpdates(true).catch(e => console.error(e)); }   // they’ll hear when it’s updated
  noteSheet('kumara-path', ['Beta', '#9BE3A8'], 'Still putting the finishing touches on <em>the 5-day mini course.</em>',
    `<p>I’d love for you to take an early look, and to hear what you think. Tap ${FB_IC} anytime.</p>`,
    then ? 'Start the story' : 'Let’s begin', then);
}
const FB_KINDS = [['insight', 'Insight', 'Something you realized, noticed or woke up to'], ['question', 'Question', 'Anything you’d like to know'],
  ['issue', 'Issue', 'Something isn’t working the way you expected'], ['idea', 'General', 'Anything else on your mind']];
/* what the feedback is about: four answers, and “Programs and experiences” opens a second, smaller choice */
const FB_ABOUT = [['meadow', 'Mystic Meadow'], ['app', 'The Mystic Method app'], ['program', 'Programs and experiences'], ['other', 'Something else']];
/* the line under the title follows what the feedback is about */
const FB_LINES = {
  meadow: 'Mystic Meadow is still growing. Tell me what’s helping, and what could be easier.',
  app: 'The Mystic Method app is brand new and still in testing. Tell me what feels clear, what’s confusing, and what you’d love it to do.',
  program: 'Tell me how it’s landing for you: what’s helping, and what could be clearer.',
  kum: 'Tell me what you felt, what you noticed, and anything that pulled you out of it.',
  story: 'Tell me what moved you, and anything that didn’t quite land.',
  other: 'Anything at all. I read every one.' };
const fbLine = (about, prog) => FB_LINES[about === 'program' && FB_LINES[prog] ? prog : about] || FB_LINES.other;
const FB_PROGRAMS = [['kumara', 'Align with your desire'], ['mystic-method', 'The Mystic Method'], ['mlam', 'Market Like a Mystic'], ['kum', 'Kūm, the meditation'], ['story', 'The Kumara story']];
/* change what’s inside the open sheet without a jump: fade out, swap, glide to the new height, fade in */
function swapSheet(html, after) {
  const box = dlg.querySelector('.sh-in'); if (!box) return;
  const h0 = box.offsetHeight; box.classList.add('sw-out');
  setTimeout(() => { box.innerHTML = html; after?.(); box.style.height = 'auto'; const h1 = box.offsetHeight;
    box.style.height = h0 + 'px'; box.offsetHeight; box.style.height = h1 + 'px'; box.classList.remove('sw-out');
    setTimeout(() => { box.style.height = ''; }, 420); }, 180);
}
function feedback(kind = 'insight', inbox = isAdmin() && !S.as, startAbout = null) {
  if (inbox) return feedbackInbox();
  const inStory = document.documentElement.classList.contains('kstory-open');
  let prevAbout = 'meadow', about = startAbout || (inStory || PRODUCTS[S.product] ? 'program' : 'meadow'), prog = inStory ? 'story' : PRODUCTS[S.product] ? S.product : null, av = S.avatar;
  const label = () => about === 'program' ? (prog ? FB_PROGRAMS.find(x => x[0] === prog)[1] : 'Programs and experiences') : FB_ABOUT.find(x => x[0] === about)[1];
  sheet(`<small class="sh-k" style="--pc:#FFB36B">Feedback</small><h2>What’s on your <em>mind?</em></h2><p class="fb-line"></p>
    <div class="fb-kinds" role="radiogroup" aria-label="Kind">${FB_KINDS.map(([k, n]) => `<button role="radio" data-k="${k}" aria-checked="${k === kind}"><span>${n}</span></button>`).join('')}</div>
    <div class="fb-about"><button class="fb-dd" aria-expanded="false"><small>About</small><b></b><i class="chev" aria-hidden="true"></i></button>
      <div class="fb-fold"><div><div class="fb-opts">${FB_ABOUT.map(([k, n]) => `<button data-a="${k}">${n}${k === 'program' ? '<i class="arr">›</i>' : ''}</button>` + (k === 'program'
          ? `<div class="fb-fold fb-sub"><div><div class="fb-opts">${FB_PROGRAMS.map(([k, n]) => `<button data-p="${k}">${n}</button>`).join('')}</div></div></div>` : '')).join('')}</div></div></div></div>
    <textarea class="fb-tx" rows="5" maxlength="5000"></textarea>
    <div class="fb-foot"><div class="fb-fold fb-sharewrap"><div>
      <label class="chk fb-share"><input type="checkbox"><span>Mystic can share this</span></label></div></div>
      <button class="watch fb-send"><span>Send</span></button></div>
      <div class="fb-fold fb-who"><div><div class="fb-whoin">
        <button class="fb-av" aria-label="Choose your avatar"><span class="fb-avpic"></span><i>Change</i></button>
        <label class="fb-name"><small>Your name, as you’d like it shown</small><input type="text" maxlength="80" autocomplete="name" placeholder="Leave blank to stay anonymous"></label></div>
        <div class="fb-fold fb-avfold"><div><div class="fb-avhost"></div></div></div></div></div>
    ${isAdmin() ? '<button class="sh-alt fb-inbox">See the feedback inbox</button>' : ''}`, 'fb-in');
  const q = x => dlg.querySelector(x), tx = q('.fb-tx'), fold = (el, on) => el.classList.toggle('open', on);
  const paintAbout = () => { q('.fb-dd b').textContent = label();
    const ln = q('.fb-line'), t = fbLine(about, prog);
    if (ln.textContent !== t) { if (!ln.textContent) ln.textContent = t; else { ln.classList.add('swap'); clearTimeout(ln._t); ln._t = setTimeout(() => { ln.textContent = t; ln.classList.remove('swap'); }, 180); } }
    dlg.querySelectorAll('[data-a]').forEach(b => b.classList.toggle('on', b.dataset.a === about));
    dlg.querySelectorAll('[data-p]').forEach(b => b.classList.toggle('on', b.dataset.p === prog)); };
  const paintAv = () => { const el = q('.fb-avpic');
    if (av?.photo) el.innerHTML = `<img src="${esc(av.photo)}" alt="">`; else if (av) loadAv().then(m => { el.innerHTML = avHtml(m, av); }); else el.textContent = ((S.user?.email || '?')[0]).toUpperCase(); };
  const pick = k => { kind = k; dlg.querySelectorAll('.fb-kinds button').forEach(b => b.setAttribute('aria-checked', b.dataset.k === k));
    tx.placeholder = FB_KINDS.find(x => x[0] === k)[2] + '…';
    /* the share line keeps its place for every kind, so the sheet never jumps: it just fades, and folds away only what it had opened */
    const ins = k === 'insight', box = q('.fb-share input'); fold(q('.fb-sharewrap'), ins); box.disabled = !ins;
    fold(q('.fb-who'), ins && box.checked); if (!ins) fold(q('.fb-avfold'), false); };
  /* set the starting folds with no animation, so the sheet rises already its full size and doesn’t jump */
  dlg.classList.add('fb-still'); pick(kind); paintAbout(); paintAv();
  if (about === 'program') fold(q('.fb-sub'), true);
  /* hold still until the sheet has fully risen (phones can lay it out late), so nothing glides while it opens */
  dlg.offsetHeight; clearTimeout(feedback.t); feedback.t = setTimeout(() => dlg.classList.remove('fb-still'), 900);
  q('.fb-kinds').onclick = e => { const b = e.target.closest('button'); if (b) pick(b.dataset.k); };
  q('.fb-dd').onclick = () => { const on = !q('.fb-about > .fb-fold').classList.contains('open'); fold(q('.fb-about > .fb-fold'), on); q('.fb-dd').setAttribute('aria-expanded', on); };
  q('.fb-opts').onclick = e => { const a = e.target.closest('[data-a]'), pp = e.target.closest('[data-p]');
    if (a) { if (a.dataset.a === 'program') { const sub = q('.fb-sub'); fold(sub, !sub.classList.contains('open')); }   // only opens or folds the list: the choice stays what it was until one is picked
      else { about = a.dataset.a; prog = null; fold(q('.fb-sub'), false); setTimeout(() => { fold(q('.fb-about > .fb-fold'), false); q('.fb-dd').setAttribute('aria-expanded', false); }, 160); } }
    if (pp) { about = 'program'; prog = pp.dataset.p; setTimeout(() => { fold(q('.fb-about > .fb-fold'), false); q('.fb-dd').setAttribute('aria-expanded', false); }, 160); }
    paintAbout(); };
  q('.fb-share input').onchange = e => { fold(q('.fb-who'), e.target.checked); if (e.target.checked) setTimeout(() => q('.fb-name input').focus({ preventScroll: true }), 300); };
  q('.fb-av').onclick = async () => { const f = q('.fb-avfold'); if (f.classList.contains('open')) return fold(f, false);
    await mountAvatar(q('.fb-avhost'), { onDone: saved => { if (saved) { av = S.avatar; paintAv(); } fold(f, false); } }); fold(f, true); };
  q('.fb-inbox')?.addEventListener('click', () => feedbackInbox());
  q('.fb-send').onclick = async e => { const body = tx.value.trim(), btn = e.currentTarget; if (!body) { tx.classList.remove('nudge'); tx.offsetWidth; tx.classList.add('nudge'); return tx.focus(); }
    const share = kind === 'insight' && q('.fb-share input').checked;
    btn.disabled = true; btn.classList.add('busy'); btn.querySelector('span').textContent = 'Sending';
    try { await store.feedback({ kind, body: smart(body), place: prog === 'story' ? 'Kumara story' : label(), share,
        ...(share ? { name: q('.fb-name input').value.trim().slice(0, 60) || null, avatar: av || null } : {}) });
      swapSheet(`<small class="sh-k" style="--pc:#FFB36B">Feedback</small><h2>Thank <em>you.</em></h2><p>I read every one.</p><button class="watch" data-act="close-dlg"><span>Close</span></button>`); }
    catch (x) { console.error(x); btn.disabled = false; btn.classList.remove('busy'); btn.querySelector('span').textContent = 'Try again'; } };
}
/* admins: everything people have sent, newest first; tick one off when it’s handled */
async function feedbackInbox(filter = 'new') {
  sheet('<p class="loading">Opening feedback…</p>', 'fb-in');
  let list = []; try { list = await store.feedbackList(); } catch (e) { console.error(e); }
  const draw = () => { const shown = list.filter(f => filter === 'all' || (filter === 'new' ? !f.done : f.kind === filter));
    const n = list.filter(f => !f.done).length;
    dlg.querySelector('.sh-in').innerHTML = `<small class="sh-k" style="--pc:#FFB36B">Feedback inbox</small><h2>${n} <em>new</em></h2>
      <div class="fb-kinds fb-filter">${[['new', 'New'], ['all', 'All'], ...FB_KINDS.map(([k, l]) => [k, l])].map(([k, l]) => `<button data-f="${k}" aria-pressed="${k === filter}">${l}</button>`).join('')}</div>
      <ul class="fb-list">${shown.map(f => `<li class="${f.done ? 'done' : ''}"><div class="fb-meta"><span class="fb-k k-${f.kind}">${FB_KINDS.find(x => x[0] === f.kind)?.[1] || f.kind}</span>
        <span>${esc(f.email || '')}</span><span>${fmtDay(f.created_at.slice(0, 10))}${f.place ? ' · ' + esc(f.place) : ''}</span>${f.share ? `<span class="fb-ok">OK to share${f.name ? ' as ' + esc(f.name) : ''}</span>` : ''}</div>
        <p>${esc(f.body).replace(/\n/g, '<br>')}</p><button data-id="${f.id}">${f.done ? 'Mark as new' : 'Done'}</button></li>`).join('') || '<li class="fb-none">Nothing here.</li>'}</ul>
      <button class="sh-alt fb-write">Send feedback yourself</button>`;
    dlg.querySelector('.fb-filter').onclick = e => { const b = e.target.closest('button'); if (b) { filter = b.dataset.f; draw(); } };
    dlg.querySelector('.fb-list').onclick = e => { const b = e.target.closest('button[data-id]'); if (!b) return; const f = list.find(x => String(x.id) === b.dataset.id);
      f.done = !f.done; store.markFeedback(f.id, f.done).catch(x => console.error(x)); draw(); };
    dlg.querySelector('.fb-write').onclick = () => feedback('insight', false); };
  draw();
}
function updates() {
  sheet(`<small class="sh-k" style="--pc:#FFB36B">Updates</small>${UPDATES.map(u => `<article class="upd"><small>${fmtDay(u.d)}</small><h2>${u.t}</h2>${u.b}</article>`).join('')}`, 'up-in');
  lsSet('mm-upd-seen', UPDATES[0].d); document.querySelectorAll('.up-open').forEach(b => b.classList.remove('dot'));
}

/* a product they don’t have yet: what it is, why it matters, and the way in */
/* Your marketing strategy: what Mystica and they got clear on in their 25 minutes, in the five steps of the Mystic Method.
   Written by Mystica from their own words (mystica_strategies, read by their email). Draft words for Mystic to change. */
const MM_STEPS = ['Clarify your destination', 'Visualize the path', 'Feel the transformation', 'Follow your strategy', 'Be yourself'];
const MYSTICA = '../build/';
const stratOf = () => (S.strats || []).find(r => r.strategy)?.strategy || null;
const sessOpen = () => (S.strats || []).find(r => r.session && r.session.left > 0 && r.session.paidId) || null;
/* Mystica on the Meadow home, beside Kūm. Tapping her brings her up in person, over the Meadow (mysTalk, below): she knows
   what they made together and how much time is left, and takes it from there. (Draft words.) */
function mysticaCard() {
  const st = stratOf(), so = sessOpen(), min = so ? Math.max(1, Math.round(so.session.left / 60)) : 0;
  const sub = st ? 'Your strategy' : so ? `Paused · ${min} min left` : 'Talk it through';
  const inner = `<img src="../img/mystica-call.webp" alt=""><i class="msq-ic" aria-hidden="true"></i><span><b>Mystica</b><small>${sub}</small></span>`;
  return `<button class="fpk msq" data-act="mystica" style="--pc:#FF4F9A">${inner}</button>`;   // she comes up in person, over the Meadow (mysTalk)
}
function strategyPage() {
  setTheme('#FF4F9A');
  const vipRow = r => /^vip-/.test(r.visit || ''), g = (S.strats || []).find(r => r.strategy && vipRow(r))?.strategy || null;   // their goals for the year, from the VIP welcome
  const st = (S.strats || []).find(r => r.strategy && !vipRow(r))?.strategy || null, so = sessOpen(), min = so ? Math.max(1, Math.round(so.session.left / 60)) : 0;
  const back = `<button class="ghost strat-back" data-act="product" data-p="home">← Back to the Meadow</button>`;
  if (!st && g) return `<div class="strat fade">${back}${goalsBlock(g)}${so ? `<div class="sg-more"><a class="solid pinkbtn" href="${MYSTICA}?resume=1">Continue with Mystica · ${min} min left</a></div>` : ''}</div>`;
  if (!st) return `<div class="strat fade">${back}<div class="sg-head"><span class="tag">Your marketing strategy</span><h1>Nothing here <em>yet.</em></h1>
    <p>When you talk with Mystica, she’ll write up what you got clear on together, and it will wait for you here.</p>
    <a class="solid pinkbtn" href="${MYSTICA}${so ? '?resume=1' : ''}">${so ? `Continue with Mystica · ${min} min left` : 'Talk with Mystica'}</a></div></div>`;
  const f = (k, v) => v ? `<div class="sg-f"><small>${k}</small><p>${esc(v)}</p></div>` : '';
  const y = st.you || {}, t = st.them || {}, who = t.name || 'The person you serve';
  const lockd = i => `<div class="sg-step lock"><span class="sg-n">${i + 1}</span><div><b>${MM_STEPS[i]}</b><p>Mystica can take you through this next.</p></div></div>`;
  return `<div class="strat fade">${back}${g ? goalsBlock(g) : ''}
    <div class="sg-head"><span class="tag">Your marketing strategy · Part 1</span>
      <h1>${esc(st.title || 'Where you’re going')}</h1>${st.line ? `<p class="sg-line">${esc(st.line)}</p>` : ''}
      <p class="fine sg-by">Written by Mystica from what you shared${st.made ? ', ' + new Date(st.made).toLocaleDateString(undefined, { month: 'long', day: 'numeric' }) : ''}.</p></div>
    ${st.insight ? `<div class="sg-big"><small>Your big insight</small><p>${esc(st.insight)}</p></div>` : ''}
    ${st.commit ? `<div class="sg-big"><small>What you committed to</small><p>${esc(st.commit)}</p></div>` : ''}
    <div class="sg-step open"><span class="sg-n">1</span><div><b>${MM_STEPS[0]}</b>
      <div class="sg-side"><h3>You</h3>${f('Where you are', y.now)}${f('Where you’re going', y.want)}${f('Why it matters', y.why)}${f('How it will feel', y.feel)}</div>
      <div class="sg-side"><h3>${esc(who)}</h3>${f('Where they are', t.now)}${f('Where they want to be', t.want)}${f('Why it matters to them', t.why)}${f('How it will feel for them', t.feel)}</div>
      ${st.through ? `<div class="sg-side"><h3>A way through</h3><p>${esc(st.through)}</p></div>` : ''}
      ${st.remember ? `<blockquote class="sg-rem">${esc(st.remember)}</blockquote>` : ''}</div></div>
    ${st.ways?.length ? `<div class="sg-step open"><span class="sg-n">2</span><div><b>${MM_STEPS[1]}</b><p class="sg-sub">Possibilities you dreamed up, if anything were possible:</p>
      <div class="sg-ways">${st.ways.map(w => `<span>${esc(w)}</span>`).join('')}</div>${st.next ? `<p class="sg-next">${esc(st.next)}</p>` : ''}</div></div>`
      : `<div class="sg-step lock"><span class="sg-n">2</span><div><b>${MM_STEPS[1]}</b><p>${esc(st.next || 'Mystica can take you through this next.')}</p></div></div>`}
    ${[2, 3, 4].map(lockd).join('')}
    <div class="sg-more">${so ? `<a class="solid pinkbtn" href="${MYSTICA}?resume=1">Continue with Mystica · ${min} min left</a>` : ''}${g ? '' : `
      <h2>Keep going with <em>Mystica.</em></h2>
      <p>From January, Mystica will be $500 a month. In the beta, until December 31, you can get a whole year for $500: 5 hours with her every month, a live call with Mystic every month to ask questions, workshop ideas and work through challenges in your business, and the Mystic Method. Voice is coming soon, so you’ll be able to talk with her live.</p>
      <a class="solid ${so ? 'ghosty' : 'pinkbtn'}" href="https://buy.stripe.com/bJe5kD6KZcU0cSf2Ex7ok0f" target="_blank" rel="noopener">Get my year · $500</a>
      <p class="sg-or">Not ready yet?</p>
      ${S.yearSpot ? '<p class="sg-ok">Thank you. Mystic will send you more about it.</p>' : '<button class="solid ghosty" data-act="year-spot">Send me more info</button>'}
      <a class="ghost sg-sub2" href="https://midlifemystic.substack.com/" target="_blank" rel="noopener">Not yet? Follow along free on Substack ↗</a>`}</div>
  </div>`;
}
/* their goals for the year: written by Mystica at the end of their VIP welcome on her page (a mystica_strategies row whose visit starts “vip-”). Draft words for Mystic to change. */
function goalsBlock(g) {
  const f = (k, v) => v ? `<div class="sg-f"><small>${k}</small><p>${esc(v)}</p></div>` : '';
  const y = g.you || {}, t = g.them || {}, goals = Array.isArray(g.goals) ? g.goals.filter(Boolean) : [];
  return `<div class="sg-goals"><div class="sg-head"><span class="tag">Your year with Mystica · Your goals</span>
      <h1>${esc(g.title || 'Your year')}</h1>${g.line ? `<p class="sg-line">${esc(g.line)}</p>` : ''}
      <p class="fine sg-by">Written by Mystica from your welcome conversation${g.made ? ', ' + new Date(g.made).toLocaleDateString(undefined, { month: 'long', day: 'numeric' }) : ''}.</p></div>
    <div class="sg-step open sg-gcard"><div>${goals.length ? `<b>Your goals for the year</b><ol class="sg-gl">${goals.map(x => `<li>${esc(x)}</li>`).join('')}</ol>${gLink('vip', S.vipGoals = goals.map(String), '')}` : ''}
      <div class="sg-side"><h3>You</h3>${f('Where you are', y.now)}${f('Where you’re going', y.want)}${f('Why it matters', y.why)}${f('How it will feel', y.feel)}</div>
      ${t.name || t.now || t.want ? `<div class="sg-side"><h3>${esc(t.name || 'Who it’s for')}</h3>${f('Where they are', t.now)}${f('Where they want to be', t.want)}</div>` : ''}
      ${g.remember ? `<blockquote class="sg-rem">${esc(g.remember)}</blockquote>` : ''}</div></div></div>`;
}
/* ---------- Mystica, in person ----------
   Tapping her in the Meadow brings her up in a presented view: a sheet that slides up over the Meadow, nearly full height,
   with a sliver of the Meadow still there, dimmed, above it. Nothing underneath moves: closing her (Back to the Meadow,
   the grab handle, a swipe down, Escape, or a tap on the sliver) leaves them exactly where they were.
   She knows who she’s talking to: what they made together (their strategy, their goals), how many minutes are left,
   and serves it back as a conversation, a piece at a time, with no AI call (it’s all built from what’s saved).
   Building something new with her takes her minutes: with minutes left she picks up in /build/, without them she
   offers $5 for 25 more minutes, or the year. Her look is the app’s “mystica-look” (comic print, her moving face).
   Every word here is a draft for Mystic to change. */
const MT_PAY = 'https://buy.stripe.com/7sY4gzd9n8DKbOb6UN7ok0e';   // $5 for 25 minutes (as mystica-core’s config.pay)
const MT_YEAR = 'https://buy.stripe.com/bJe5kD6KZcU0cSf2Ex7ok0f';  // the year with her, $500 (as the strategy page)
const MT = { el: null, stack: [], busy: false, y: 0 };
/* what this phone remembers of her page (/build/ shares this site, so its saved state is readable here) */
function mysLocal() { if (DEMO) return S.demoLocal || null; try { return JSON.parse(localStorage.getItem('mm-build') || 'null'); } catch (e) { return null; } }
/* everything she knows about them, and where they are with her: 'paid' (paid minutes left), 'free' (free minutes left),
   'out' (they’ve been with her and the minutes are used up: the trial is over) or 'new' (they haven’t met) */
function mysState() {
  const vip = r => /^vip-/.test(r.visit || ''), rows = S.strats || [], loc = mysLocal() || {};
  const st = rows.find(r => r.strategy && !vip(r))?.strategy || null, g = rows.find(r => r.strategy && vip(r))?.strategy || null;
  const sess = rows.find(r => r.session && !vip(r))?.session || null, so = sessOpen();
  const paidLeft = so ? so.session.left : loc.paidId && loc.left > 0 ? loc.left : 0;
  const freeLeft = !paidLeft && loc.won && !loc.paidId && loc.left > 0 ? loc.left : 0;
  const met = !!(st || g || sess || loc.won || loc.snap);
  const goals = S.goals ? gList().map(c => c.title).filter(Boolean) : [], vipGoals = Array.isArray(g?.goals) ? g.goals.filter(Boolean) : [];
  const name = String(loc.fname || S.user?.user_metadata?.first_name || '').trim().split(/\s+/)[0] || '';
  return { st, g, so, loc, paidLeft, freeLeft, name, kind: paidLeft ? 'paid' : freeLeft ? 'free' : met ? 'out' : 'new',
    snap: loc.snap || sess?.snap || null, goals: goals.length ? goals : vipGoals, canGoals: !!S.goals,
    back: so ? MYSTICA + '?resume=1' : MYSTICA };   // where building with her picks up: their saved minutes, or this phone’s
}
const mtMin = s => { const m = Math.max(1, Math.round(s / 60)); return `${m} minute${m === 1 ? '' : 's'}`; };
const mtStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function mysTalk() {
  if (MT.el) return;
  const M = mysState(); MT.M = M; MT.stack = []; MT.busy = false;
  const her = mtStill() ? `<img class="mt-her" src="../img/mystica-call.webp" alt="">`
    : `<video class="mt-her" src="../img/mystica-call.mp4" poster="../img/mystica-call.webp" autoplay muted loop playsinline preload="auto"></video>`;
  const plan = M.st || M.g;
  const t = M.paidLeft || M.freeLeft;
  const wrap = document.createElement('div'); wrap.className = 'mt-wrap';
  wrap.innerHTML = `<div class="mt-dim" data-mt="close"></div>
    <section class="mt" role="dialog" aria-modal="true" aria-label="Mystica">
      <div class="mt-bg" aria-hidden="true">${her}</div>
      <div class="mt-top"><button class="mt-grip" type="button" data-mt="close" aria-label="Close Mystica"><i></i></button>
        <button class="mt-x" type="button" data-mt="close">Back to the Meadow</button>
        <span class="mt-r">${t ? `<span class="mt-clock" title="${M.paidLeft ? 'Minutes left' : 'Free minutes left'}">${mtMin(t).replace(' minutes', ' min').replace(' minute', ' min')}</span>` : ''}${plan ? '<button class="mt-plan" type="button" data-mt="plan">My plan</button>' : ''}</span></div>
      <div class="mt-head"><b>Mystica</b></div>
      <div class="mt-log" aria-live="polite"></div>
      <div class="mt-opts"></div>
    </section>`;
  document.body.appendChild(wrap); MT.el = wrap;
  document.documentElement.classList.add('mt-open');
  wrap.addEventListener('click', mtClick);
  mtSwipe(wrap.querySelector('.mt'));
  addEventListener('keydown', mtKey);
  requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.add('up')));
  setTimeout(() => mtStep(mtHello(M), { root: true }), mtStill() ? 50 : 420);
}
function mysClose() {
  const w = MT.el; if (!w) return; MT.el = null; MT.busy = false; clearTimeout(MT.t);
  removeEventListener('keydown', mtKey);
  w.classList.remove('up'); document.documentElement.classList.remove('mt-open');
  setTimeout(() => w.remove(), mtStill() ? 0 : 420);
}
const mtKey = e => { if (e.key === 'Escape' && !dlg.open) mysClose(); };
/* swipe her down to close: from the top of the sheet, or anywhere once the conversation is scrolled to its top */
function mtSwipe(sh) {
  let y0 = null, dy = 0;
  sh.addEventListener('touchstart', e => { const log = sh.querySelector('.mt-log'), top = e.target.closest('.mt-top,.mt-head');
    y0 = top || (e.target.closest('.mt-log') && log.scrollTop <= 0) ? e.touches[0].clientY : null; dy = 0; }, { passive: true });
  sh.addEventListener('touchmove', e => { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0);
    if (dy > 6) { sh.style.transition = 'none'; sh.style.transform = `translateY(${dy}px)`; } }, { passive: true });
  sh.addEventListener('touchend', () => { if (y0 == null) return; y0 = null; sh.style.transition = ''; sh.style.transform = '';
    if (dy > 110) mysClose(); });
}

/* ---------- her conversation: steps she says, and answers to tap. Every step after the first has Back ---------- */
/* a step: { say: [html…], opts: [{ t, k: 'pink'|'way'|'', go() | href }], user: what they tapped } */
function mtStep(step, how = {}) {
  if (!MT.el) return; const log = MT.el.querySelector('.mt-log');
  MT.stack.push({ n: log.children.length, step }); MT.busy = true; mtOpts(null);
  if (step.user) mtBubble('u', esc(step.user));
  const says = (step.say || []).filter(Boolean); let i = 0;
  const next = () => { if (!MT.el) return;
    if (i >= says.length) { MT.busy = false; MT.stack[MT.stack.length - 1].end = log.children.length; return mtOpts(step.opts); }
    const s = says[i++], dots = mtBubble('m dots', '<i></i><i></i><i></i>');
    const wait = mtStill() ? 60 : Math.min(1100, 380 + String(s).replace(/<[^>]+>/g, '').length * 6);
    MT.t = setTimeout(() => { if (!MT.el) return; dots.remove(); typeof s === 'object' ? mtCard(s.card) : mtBubble('m', s); MT.t = setTimeout(next, mtStill() ? 30 : 260); }, wait); };
  how.root ? next() : (MT.t = setTimeout(next, 220));
}
function mtBack() {
  if (MT.busy || MT.stack.length < 2) return; const cur = MT.stack.pop(), log = MT.el.querySelector('.mt-log');
  while (log.children.length > cur.n) log.lastElementChild.remove(); if (!log.querySelector('.mt-card')) MT.el.querySelector('.mt').classList.remove('tall');
  mtOpts(MT.stack[MT.stack.length - 1].step.opts);
}
function mtRoot() { if (MT.busy) return; const log = MT.el.querySelector('.mt-log'), first = MT.stack[0];
  while (MT.stack.length > 1) MT.stack.pop(); while (log.children.length > first.end) log.lastElementChild.remove(); MT.el.querySelector('.mt').classList.remove('tall'); mtOpts(first.step.opts); }
function mtBubble(cls, html) {
  const log = MT.el.querySelector('.mt-log'), p = document.createElement('p'); p.className = cls; p.innerHTML = html;
  log.appendChild(p); requestAnimationFrame(() => p.classList.add('in')); mtScroll(); return p;
}
function mtCard(html) { const log = MT.el.querySelector('.mt-log'), d = document.createElement('div'); d.className = 'mt-card'; d.innerHTML = html; log.appendChild(d);
  MT.el.querySelector('.mt').classList.add('tall'); requestAnimationFrame(() => d.classList.add('in')); setTimeout(() => { if (MT.el) log.scrollTop = d.offsetTop - 70; }, 520); }
const mtScroll = () => requestAnimationFrame(() => { const log = MT.el?.querySelector('.mt-log'); if (log) log.scrollTop = log.scrollHeight; });
function mtOpts(list) {
  const box = MT.el?.querySelector('.mt-opts'); if (!box) return; MT.opts = list || [];
  if (!list) { box.innerHTML = ''; return; }
  const all = [...list]; if (MT.stack.length > 1) all.unshift({ t: 'Back', k: 'way', back: true });   // Back first, on the left
  MT.opts = all;
  box.innerHTML = all.map((o, i) => o.href ? `<a class="mt-o ${o.k || ''}" href="${esc(o.href)}" ${o.ext ? 'target="_blank" rel="noopener"' : ''} data-mt="o" data-i="${i}" style="--d:${i * 70}ms">${o.t}</a>`
    : `<button class="mt-o ${o.k || ''}${o.back ? ' mt-ob' : ''}" type="button" data-mt="o" data-i="${i}" style="--d:${i * 70}ms">${o.t}</button>`).join('');
  mtScroll();
}
function mtClick(e) {
  const b = e.target.closest('[data-mt]'); if (!b) return; const a = b.dataset.mt;
  if (a === 'close') return mysClose();
  if (a === 'plan') { mysClose(); return setTimeout(() => go('strategy'), 200); }
  if (a === 'notnow') return mtBack();
  if (a === 'o') { const o = MT.opts[+b.dataset.i]; if (!o) return;
    if (MT.busy && !o.href) return e.preventDefault();
    if (o.back) return mtBack();
    if (o.root) return mtRoot();
    if (o.href) return;   // a link: let it open
    return o.go && o.go(o); }
}

/* ---------- what she says (all drafts) ---------- */
const mtB = s => `<b>${esc(s)}</b>`;
function mtTime(M) {
  return M.kind === 'paid' ? `We still have ${mtMin(M.paidLeft)} together, whenever you’re ready.`
    : M.kind === 'free' ? `You still have ${mtMin(M.freeLeft)} with me, on the house.`
    : M.kind === 'out' ? 'Our minutes are used up for now, but I kept everything we made. It’s all right here.' : '';
}
/* the main way forward: build with her (minutes left), or the upgrade moment (none left) */
function mtBuildOpt(M, t = 'Let’s keep building') {
  return { t, k: 'pink', go: o => M.kind === 'paid' || M.kind === 'free' ? mtGo(M, o.t) : mtStep(mtUpgrade(M, o.t)) };
}
function mtGo(M, said) {
  mtStep({ user: said, say: ['Let’s go. I’ll meet you there.'], opts: [] });
  setTimeout(() => { if (MT.el) location.href = M.back; }, mtStill() ? 300 : 1900);
}
function mtHello(M) {
  const hi = M.name ? `Hi, ${esc(M.name)}.` : 'Hi.', st = M.st;
  const goalsOpt = M.canGoals || M.goals.length ? [{ t: 'My goals', go: o => mtStep(mtGoals(M, o.t)) }] : [];
  if (M.kind === 'new') return { say: ['Hi. I’m <b>Mystica.</b>', 'I help you get clear on where you’re going, who it’s for, and the very next step to get there.', 'Before we start, I have a story for you. It’s short, and it might be about you.'],
    opts: [{ t: 'Tell me the story', k: 'pink', href: MYSTICA + '?utm_source=meadow' }, { t: 'What can you do?', go: o => mtStep(mtCan(M, o.t)) }] };
  if (st) return { say: [`${hi} I was hoping you’d come back.`, `Last time, we got clear on ${mtB(st.title || 'where you’re going')}${st.them?.name ? `, for ${esc(st.them.name)}` : ''}.`, mtTime(M),
      'I can remind you what we worked out, show you your plan, or we can keep building. What would feel good?'],
    opts: [{ t: 'Remind me what we worked out', go: o => mtServe(M, 0, o.t) }, { t: 'Show me my plan', go: () => { mysClose(); setTimeout(() => go('strategy'), 200); } }, ...goalsOpt, mtBuildOpt(M)] };
  if (M.g) return { say: [`${hi} It’s good to see you.`, `In your welcome, we named your year: ${mtB(M.g.title || 'your year')}.`, mtTime(M), 'Want to look at your goals, or build on them?'],
    opts: [{ t: 'My goals', go: o => mtStep(mtGoals(M, o.t)) }, { t: 'Show me my plan', go: () => { mysClose(); setTimeout(() => go('strategy'), 200); } }, mtBuildOpt(M)] };
  const pick = M.kind === 'out' ? mtBuildOpt(M) : { t: 'Pick up where we left off', k: 'pink', go: o => mtGo(M, o.t) };
  return { say: [`${hi} It’s good to see you again.`, M.snap?.title ? `Last time, you saw where you could be five months from now: ${mtB(M.snap.title)}.` : 'We started something together, and we didn’t get to finish.', mtTime(M), 'Want to pick up where we left off?'],
    opts: [pick, ...goalsOpt, { t: 'What can you do?', go: o => mtStep(mtCan(M, o.t)) }] };
}
function mtCan(M, said) {
  return { user: said, say: ['Here’s what I do best.', 'I help you find the message only you can share.', 'I get to know the people you want to reach, until you can feel what they feel.', 'Then I turn it into a plan, one step at a time.', 'And here in the Meadow, I keep everything we make, so you can come back to it anytime.'],
    opts: M.kind === 'new' ? [{ t: 'Tell me the story', k: 'pink', href: MYSTICA + '?utm_source=meadow' }] : [M.kind === 'out' ? mtBuildOpt(M) : { t: 'Pick up where we left off', k: 'pink', go: o => mtGo(M, o.t) }] };
}
/* their strategy, served a piece at a time: each piece is a few balloons, with more if there is more */
function mtPieces(st) {
  const y = st.you || {}, t = st.them || {}, w = (k, v) => v ? `${k}${esc(v)}` : '';
  return [
    { say: ['Let’s start with you.', w('Where you were: ', y.now), w('Where you’re going: ', y.want)], more: [w('Why it matters to you: ', y.why), w('How it will feel: ', y.feel)] },
    { say: [t.name ? `Then there’s ${mtB(t.name)}, the person you’re doing this for.` : 'Then there’s the person you’re doing this for.', w('Where they are: ', t.now), w('What they want most: ', t.want)], more: [w('What it would mean to them: ', t.why), w('How it will feel for them: ', t.feel)] },
    st.insight ? { say: ['And you had a big insight.', w('', st.insight)], more: [w('What seemed to stand in the way, and the way through you glimpsed: ', st.through)] }
      : { say: [st.through ? 'Something seemed to stand in the way, and you glimpsed a way through.' : '', w('', st.through)], more: [] },
    { say: [st.ways?.length ? 'Then we dreamed a little. If anything were possible:' : '', st.ways?.length ? st.ways.map(esc).join(' · ') : ''], more: [w('', st.next)] },
    { say: [w('What you committed to: ', st.commit), st.remember ? `And one thing to carry with you: “${esc(st.remember)}”` : ''], more: [] },
  ].map(p => ({ say: p.say.filter(Boolean), more: p.more.filter(Boolean) })).filter(p => p.say.length > (p.say[0] && /^(Let’s start|Then there’s)/.test(p.say[0]) ? 1 : 0));
}
function mtServe(M, i, said) {
  const ps = mtPieces(M.st), p = ps[i];
  if (!p) { const n = M.st.ways?.length ? 2 : 1;
    return mtStep({ user: said, say: ['That’s everything we’ve worked out so far.', `The next part is ${mtB(MM_STEPS[n])}. That’s where I’d love to take you next.`],
      opts: [mtBuildOpt(M), { t: 'Show me my plan', go: () => { mysClose(); setTimeout(() => go('strategy'), 200); } }, { t: 'Start over', root: true }] }); }
  const nextT = i + 1 < ps.length ? 'Next' : 'What’s next?';
  mtStep({ user: said, say: p.say, opts: [...(p.more.length ? [{ t: 'Tell me more', go: o => mtStep({ user: o.t, say: p.more, opts: [{ t: nextT, k: 'pink', go: q => mtServe(M, i + 1, q.t) }] }) }] : []),
    { t: nextT, k: p.more.length ? '' : 'pink', go: o => mtServe(M, i + 1, o.t) }] });
}
function mtGoals(M, said) {
  if (!M.goals.length) return { user: said, say: ['You haven’t named your goals here yet.', 'What would you love to be true in 2027? Write it as if it’s already true.'],
    opts: M.canGoals ? [{ t: 'Name my first goal', k: 'pink', go: () => goalsSheet('new', null, 'home') }] : [] };
  return { user: said, say: ['Here’s what you’re creating.', `<span class="mt-gl">${M.goals.slice(0, 5).map((g, i) => `<span><i>${i + 1}</i>${esc(g)}</span>`).join('')}</span>`, 'I can help you find the next step for any of these.'],
    opts: [mtBuildOpt(M, 'Brainstorm with me'), ...(M.canGoals ? [{ t: 'Change my goals', go: () => goalsSheet('list', null, 'home') }] : [])] };
}
/* the upgrade moment: warm, in her voice, and always a way back */
function mtUpgrade(M, said) {
  const what = M.st?.title || M.g?.title || M.snap?.title;
  return { user: said, say: ['I’d love that.', `Building is where I really get to work with you: we pick up from ${what ? mtB(what) : 'where we left off'} and take the next step, together.`, 'Our minutes are used up, so here are two ways to keep going. Either way, everything we made stays right here.',
      { card: `<a class="mt-buy pink" href="${MT_PAY}" target="_blank" rel="noopener"><b>25 minutes with me · $5</b><small>Pick up right where we left off.</small></a>
        <a class="mt-buy" href="${MT_YEAR}" target="_blank" rel="noopener"><b>A whole year with me · $500</b><small>5 hours with me every month, a live call with Mystic every month, and the Mystic Method. Beta price until December 31.</small></a>
        <button class="mt-buy way" type="button" data-mt="notnow">Not now</button>` },
], opts: [] };
}
/* ---------- your goals: one list, shown in several places ----------
   They live in the Mystic Method app’s tables (currents, and circle 1’s headline), so a goal named here, in the app,
   in Align with your desire or from the VIP goals report is the same goal everywhere. Draft words for Mystic to change. */
const G_APP = '../';   // the Mystic Method app (app.mysticmethod.com)
async function loadGoals() { try { const g = await store.goals(); S.goals = g ? { list: g.list || [], c1: g.c1 || null } : null; } catch (e) { console.error(e); S.goals = null; } }
const gHead = () => { const c = S.goals?.c1; return String(c?.deep?.headline?.text || c?.vision_lake || '').trim(); };
/* in the order the app ranks them (priority 1 first), then the ones without a rank, oldest first */
const gList = () => (S.goals?.list || []).filter(c => c.status !== 'complete' && c.kind !== 'life')
  .sort((a, b) => (a.priority == null) - (b.priority == null) || (a.priority ?? 0) - (b.priority ?? 0) || String(a.created_at).localeCompare(String(b.created_at)));
const gHas = t => { const k = String(t || '').trim().toLowerCase(); return (S.goals?.list || []).some(c => String(c.title || '').trim().toLowerCase() === k); };
const G_ARR = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>';
const G_PEN = PENCIL.replace(/17/g, '15');
async function gAdd(title, extra = {}) {
  const top = Math.max(0, ...(S.goals.list || []).filter(c => c.status !== 'complete' && c.priority != null).map(c => c.priority));
  const r = await store.goalAdd({ title, circles: [], status: 'active', priority: top + 1, shifts: [], a_text: '', b_text: '', a_history: [], b_history: [], ...extra });
  S.goals.list.push(r); return r; }
/* priorities stay 1, 2, 3… in the order given, as the app keeps them */
async function gRank(order) { for (const [i, c] of order.entries()) if (c.priority !== i + 1) { await store.goalSet(c.id, { priority: i + 1 }); c.priority = i + 1; } }
/* the card at the top of home: who I am, and the first three */
function goalsCard() {
  if (!S.goals) return '';
  const g = gList(), top = g.slice(0, 3), hd = gHead();
  return `<section class="hsec gl-sec"><small class="ft-tag">Your goals</small><div class="gl-card">
    ${hd ? `<button class="gl-head" data-act="g-head" data-from="home"><small>Who I am</small><span>${esc(hd)}</span></button>` : ''}
    ${top.length ? `<ol class="gl-list">${top.map((c, i) => `<li><button data-act="g-edit" data-id="${esc(c.id)}" data-from="home"><i>${i + 1}</i><span>${esc(c.title)}</span><em aria-hidden="true">${G_PEN}</em></button></li>`).join('')}</ol>`
      : `<button class="gl-first" data-act="g-new" data-from="home"><span class="gl-plus" aria-hidden="true">+</span><b>Name your first goal</b><span>What would you love to be true in 2027?</span></button>`}
    <div class="gl-foot">${g.length ? `<button class="gl-all" data-act="g-list" data-from="home">${g.length > 3 ? `See all ${g.length}` : 'Add or reorder'}</button>` : '<span></span>'}
      <a class="gl-app" href="${G_APP}" target="_blank" rel="noopener">Open in the app${G_ARR}</a></div></div></section>`;
}
/* the goals sheet: the list, a goal, a new goal, the headline. Each view has Back; from the account window Back returns to it */
const GS = { from: 'home', view: 'list' };
const gBack = () => `<button class="gl-back" data-act="g-back">‹ Back</button>`;
function gView(view, id) {
  const g = gList(), c = id && g.find(x => x.id === id), n = c ? g.indexOf(c) + 1 : g.length + 1, hd = gHead();
  if (view === 'edit' && c) return `${gBack()}<small class="sh-k" style="--pc:#FF7FB6">Goal ${n}</small><h2>Your <em>goal</em></h2>
    <div class="gl-form"><label class="q"><span class="vh">Your goal</span><textarea rows="2" data-g="t" maxlength="240">${esc(c.title)}</textarea></label><p class="gl-err" aria-live="polite"></p>
      <button class="solid pinkbtn gl-save" data-act="g-save" data-id="${esc(c.id)}">Save</button>
      <button class="gl-quiet" data-act="g-done" data-id="${esc(c.id)}">It’s arrived</button></div>
    <p class="gl-note">The same goal is in the Mystic Method app, where you can map its path.</p>`;
  if (view === 'new') return `${gBack()}<small class="sh-k" style="--pc:#FF7FB6">Your goals</small><h2>Name a <em>goal</em></h2>
    <p class="gl-line">Write it as if it’s already true.</p>
    <div class="gl-form"><label class="q"><span class="vh">Your goal</span><textarea rows="2" data-g="t" maxlength="240" placeholder="I…"></textarea></label><p class="gl-err" aria-live="polite"></p>
      <button class="solid pinkbtn gl-save" data-act="g-save">Add this goal</button></div>`;
  if (view === 'head') return `${gBack()}<small class="sh-k" style="--pc:#FF7FB6">Who I am</small><h2>Your <em>headline</em></h2>
    <p class="gl-line">Who you are when it’s all true, in a line. Start with “I am.”</p>
    <div class="gl-form"><label class="q"><span class="vh">Your headline</span><textarea rows="2" data-g="h" maxlength="240" placeholder="I am…">${esc(hd)}</textarea></label><p class="gl-err" aria-live="polite"></p>
      <button class="solid pinkbtn gl-save" data-act="g-save" data-head="1">Save</button></div>`;
  return `${gBack()}<small class="sh-k" style="--pc:#FF7FB6">Your goals</small><h2>What you’re <em>creating</em></h2>
    <p class="gl-line">One list, here and in the Mystic Method app. Change it in either place.</p>
    <button class="gl-head gl-head-sh" data-act="g-head"><small>Who I am</small><span>${hd ? esc(hd) : '<i>Add a headline</i>'}</span><em aria-hidden="true">${G_PEN}</em></button>
    ${g.length ? `<ol class="gl-list gl-rank">${g.map((x, i) => `<li><button class="gl-t" data-act="g-edit" data-id="${esc(x.id)}"><i>${i + 1}</i><span>${esc(x.title)}</span></button>
      <span class="gl-mv"><button data-act="g-up" data-id="${esc(x.id)}" aria-label="Move up" ${i ? '' : 'disabled'}>↑</button><button data-act="g-down" data-id="${esc(x.id)}" aria-label="Move down" ${i < g.length - 1 ? '' : 'disabled'}>↓</button></span></li>`).join('')}</ol>` : ''}
    <button class="gl-add" data-act="g-new"><span class="gl-plus" aria-hidden="true">+</span>${g.length ? 'Add a goal' : 'Name your first goal'}</button>
    <a class="solid pinkbtn gl-appbtn" href="${G_APP}" target="_blank" rel="noopener">Open in the app${G_ARR}</a>`;
}
function goalsSheet(view = 'list', id = null, from) {
  if (from) GS.from = from;
  if (!S.goals) return;
  GS.view = view; GS.id = id;
  const html = gView(view, id);
  if (dlg.open && dlg.querySelector('.gl-sh')) { swapSheet(html, gWire); return; }
  dlg.classList.remove('acct-dlg'); sheet(html, 'gl-sh'); gWire();
}
/* while typing, the buttons in the form don’t take the keyboard away (patterns/forms-on-phones.md, rule 2) */
function gWire() { dlg.querySelectorAll('.gl-form button').forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));
  dlg.querySelectorAll('.gl-form textarea').forEach(t => { fit(t); t.addEventListener('input', () => { fit(t); t.classList.remove('nudge'); const er = dlg.querySelector('.gl-err'); if (er) er.textContent = ''; }); }); }
function gNudge(msg) { const t = dlg.querySelector('.gl-form textarea'), er = dlg.querySelector('.gl-err'); if (t) { t.classList.remove('nudge'); t.offsetWidth; t.classList.add('nudge'); } if (er) er.textContent = msg; }   // no focus moved (rule 3)
const gRepaint = () => { if (S.product === 'home') { const sec = app.querySelector('.gl-sec'), t = document.createElement('div'); t.innerHTML = goalsCard(); if (sec && t.firstElementChild) sec.replaceWith(t.firstElementChild); }
  else if (S.product === 'strategy' || (S.product === 'kumara' && S.view.kday === 1 && !S.view.kform)) { const y = scrollY; render(); scrollTo(0, y); } };
/* from Align with your desire (Day 1) and the VIP goals report: add what isn’t in the list yet */
function gLink(kind, titles, head) {
  if (!S.goals) return '';
  const add = titles.filter(t => t && !gHas(t)), hNeed = !!head && !gHead();
  if (!titles.length && !head) return '';
  if (!add.length && !hNeed) return `<button class="gl-link done" data-act="g-list" data-from="home">${CHK.replace(/17/g, '15')}<span><b>In your goals</b><small>See them, or open them in the app</small></span><i>→</i></button>`;
  return `<button class="gl-link" data-act="g-${kind}"><span class="gl-plus" aria-hidden="true">+</span><span><b>Add ${add.length + hNeed > 1 ? 'these' : 'this'} to my goals</b><small>They’ll be in the Mystic Method app too.</small></span></button>`;
}
async function gTake(el, titles, head, extra) {
  el.disabled = true; el.querySelector('b') && (el.querySelector('b').textContent = 'Adding…');
  try { for (const t of titles) if (t && !gHas(t)) await gAdd(t, extra(t));
    if (head && !gHead()) S.goals.c1 = await store.headSet(head); }
  catch (x) { console.error(x); el.disabled = false; if (el.querySelector('b')) el.querySelector('b').textContent = 'That didn’t save. Try again?'; return; }
  gRepaint(); }
async function gAct(act, el) {
  const id = el.dataset.id;
  if (act === 'g-list') { if (dlg.open && dlg.classList.contains('acct-dlg')) { dlg.close(); return setTimeout(() => goalsSheet('list', null, 'account'), 300); } return goalsSheet('list', null, el.dataset.from || (dlg.open ? GS.from : 'home')); }
  if (act === 'g-edit' || act === 'g-new' || act === 'g-head') { const inList = dlg.open && GS.view === 'list' && dlg.querySelector('.gl-sh');
    if (!inList) { GS.from = el.dataset.from || 'home'; GS.solo = true; } else GS.solo = false;
    return goalsSheet(act.slice(2), id); }
  if (act === 'g-back') { if (GS.view !== 'list' && !GS.solo) return goalsSheet('list');
    dlg.close(); if (GS.from === 'account') setTimeout(accountDlg, 300); return; }
  if (act === 'g-save') { const t = dlg.querySelector('.gl-form textarea'), v = smart((t?.value || '').replace(/\s+/g, ' ').trim());
    if (!v) return gNudge(el.dataset.head ? 'Add a few words first.' : 'Name it in a few words first.');
    el.disabled = true; growTo(el, 'Saving…');
    try { if (el.dataset.head) S.goals.c1 = await store.headSet(v);
      else if (id) { const c = S.goals.list.find(x => x.id === id); if (c && c.title !== v) { await store.goalSet(id, { title: v }); c.title = v; } }
      else await gAdd(v); }
    catch (x) { console.error(x); el.disabled = false; growTo(el, 'Save'); return gNudge('That didn’t save. Check your connection and try again.'); }
    gRepaint(); if (GS.solo) { dlg.close(); if (GS.from === 'account') setTimeout(accountDlg, 300); return; } return goalsSheet('list'); }
  if (act === 'g-done') { const c = S.goals.list.find(x => x.id === id); if (!c) return; el.disabled = true;
    try { await store.goalSet(id, { status: 'complete', priority: null }); c.status = 'complete'; c.priority = null; await gRank(gList().filter(x => x.priority != null)); }
    catch (x) { console.error(x); el.disabled = false; return gNudge('That didn’t save. Try again in a moment.'); }
    gRepaint(); if (GS.solo) { dlg.close(); return; } return goalsSheet('list'); }
  if (act === 'g-up' || act === 'g-down') { const g = gList(), i = g.findIndex(x => x.id === id), j = i + (act === 'g-up' ? -1 : 1); if (i < 0 || j < 0 || j >= g.length) return;
    [g[i], g[j]] = [g[j], g[i]]; dlg.querySelectorAll('.gl-mv button').forEach(b => b.disabled = true);
    try { await gRank(g); } catch (x) { console.error(x); }
    const box = dlg.querySelector('.sh-in'); if (box) { box.innerHTML = gView('list'); const b = box.querySelector(`[data-act="${act}"][data-id="${CSS.escape(id)}"]`); (b && !b.disabled ? b : null)?.focus({ preventScroll: true }); }
    return gRepaint(); }
  if (act === 'g-kum') { const e = kEntries(), last = e[e.length - 1]; if (!last) return;
    const by = Object.fromEntries((last.goals || []).map(x => [x.r, x.l]));
    return gTake(el, (last.goals || []).map(x => x.r), last.head, t => ({ circles: [1], b_text: by[t] || '' })); }
  if (act === 'g-vip') return gTake(el, S.vipGoals || [], '', () => ({}));
}
/* the account window (also where Back from the goals sheet returns to) */
function accountDlg() {
  const email = S.user.email || '', owned = Object.entries(PRODUCTS).filter(([k]) => has(k)), n = S.goals ? gList().length : 0;
  dlg.classList.remove('sheet'); dlg.classList.add('acct-dlg');
  dlg.innerHTML = `<div class="acct"><div class="acct-sky" aria-hidden="true"><img src="img/meadow.webp" alt=""></div><button class="x" value="close" aria-label="Close"></button>
    <div class="me"><button class="ring" data-act="avatar" aria-label="Change your avatar"><span data-av>${esc((email[0] || '?').toUpperCase())}</span><i class="pen" aria-hidden="true"></i></button><b>${esc(email)}</b><small>${isAdmin() ? 'Admin' : 'Member'}</small></div>
    ${S.goals ? `<ul class="mine gl-acct"><li><button data-act="g-list" data-from="account" style="--pc:#FF7FB6"><img src="img/mm-app-lake.webp" alt=""><span><b>My goals</b><small>${n ? `${n} goal${n > 1 ? 's' : ''}` : 'Name your first'}</small></span><i>→</i></button></li></ul>` : ''}
    <span class="label">Your programs</span>
    <ul class="mine">${owned.map(([k, p]) => `<li><button data-act="product" data-p="${k}" style="--pc:${p.c}"><img src="img/${p.img}.webp" alt=""><span><b>${p.name}</b><small>${p.sub}</small></span><i>→</i></button></li>`).join('')}</ul>
    ${isAdmin() ? '<a class="linkrow" href="../">Open the Mystic Method app <span>→</span></a>' : ''}
    <button class="signout" value="out">Sign out</button><p class="ver">${VERSION}</p></div>`;
  paintAvatars();
  dlg.querySelectorAll('button:not([data-act])').forEach(b => b.onclick = async () => { dlg.close(); if (b.value === 'out') { if (DEMO) { location.href = location.pathname; return; } await client.auth.signOut(); } });
  dlg.showModal();
}
function locked(k) {
  if (k === 'mystic-method') { setTheme('var(--clay)');
    return `<div class="cover fade"><img src="img/mm-path-wide.webp" alt=""><div class="in">
        <span class="tag">The Mystic Method · 5-day course</span>
        <h1>Your marketing plan,<br><em>in five days.</em></h1>
        <p>One short lesson a day, applied to your own business. By day five, you’ll have a simple plan you believe in.</p>
        <ul class="gets"><li>Who you serve best, and what they really want</li><li>An offer shaped around it</li><li>A clear plan for reaching them, that sounds like you</li></ul>
        <div class="buy"><a class="solid pinkbtn" href="${MM_BUY}" target="_blank" rel="noopener">Pre-order · $500</a><a class="ghost" href="${MM_SALES}" target="_blank" rel="noopener">See what’s inside</a></div>
        <p class="fine">Founding price. Goes up to $50 at launch.</p></div></div>`; }
  setTheme('var(--sun)');
  return `<div class="cover fade"><img src="img/mlam.webp" alt=""><div class="in">
      <span class="tag">5-week group program · Starts January 11</span>
      <h1>Get more back from<br><em>your marketing.</em></h1>
      <p>You’re good at what you do, and you have something meaningful to say. If you post, send emails, run ads or keep a website, you’re already marketing. This is about getting even more out of all of it.</p>
      <p>Over five weeks, you’ll get the approach and tactics Mystic used to help build a $1 billion startup, the ones he’s taught at Stanford, applied hands-on to your own business.</p>
      <p>It starts with your Mystic Message: your story, the value you bring and your personality, coming through so clearly that the right people can’t look away. Then you put it to work on five pieces of marketing, one each week, with live feedback:</p>
      <ol class="five"><li>An email</li><li>A social media post</li><li>Your website copy</li><li>A paid ad</li><li>One of your choosing</li></ol>
      <p>You’ll leave with all five, ready to use, and a new way of approaching every piece of marketing after them.</p>
      <p class="cred">Mystic is a former Tesla designer, a Stanford lecturer and a named inventor on over 100 patents. He designed the user experience at a startup from its early days through its $1 billion acquisition.</p>
      <div class="buy"><a class="solid pinkbtn" href="${MLAM_BUY}" target="_blank" rel="noopener">Enroll</a><a class="ghost" href="${MLAM_SALES}" target="_blank" rel="noopener">Learn more</a></div>
      <p class="fine">Enrollment is limited.</p></div></div>`;
}

function mlam() {
  setTheme('var(--sun)');
  return `<div class="cover fade"><img src="img/mlam.webp" alt=""><div class="in">
      <span class="tag">5-week group program</span>
      <h1>You’re in.<br><em>We begin January 11.</em></h1>
      <p>Your weekly sessions, recordings and exercises will appear here as the program begins.</p></div></div>`;
}

/* ---------- the Mystic Method course ---------- */
const mm = () => S.mm;
const daysIn = () => mm().start ? Math.floor((new Date(dayStr(new Date())) - new Date(mm().start)) / 864e5) : 0;
const open = i => S.preview || mm().finished || i <= daysIn();
const unlockOn = i => { const d = new Date(mm().start || dayStr(new Date())); d.setDate(d.getDate() + i); return d.toLocaleDateString(undefined, { weekday: 'long' }); };
const qs = i => { const d = DAYS[i]; return (d.q[mm().path] || d.q.all).map(q => q.replace('{it}', PATHS[mm().path].it)); };
let saveT;
const saveMM = (soon = true) => { clearTimeout(saveT); const go = () => store.saveProgress('mystic-method', S.mm).catch(e => { console.error(e); flash('That didn’t save. Check your connection.'); }); soon ? (saveT = setTimeout(go, 600)) : go(); };
const flash = msg => { const s = $('#saved'); if (s) s.textContent = msg; };

function course() {
  const st = mm();
  if (!st.path) { setTheme('var(--clay)');
    return `<span class="eyebrow">The Mystic Method · 5-day course</span>
      <h1>What would you like to <em>work through?</em></h1>
      <p class="lede">Choose one thing to bring through all five days.</p>
      <div class="paths">${Object.entries(PATHS).map(([k, p]) => `<button class="pathbtn" data-act="path" data-path="${k}" style="--pc:${p.c}"><img src="img/${p.img}.webp" alt=""><strong>${p.name}</strong><span>${p.what}</span></button>`).join('')}</div>`; }
  if (S.view.day != null) return day(S.view.day);
  setTheme(PATHS[st.path].c);
  const done = st.done || {};
  return `${isAdmin() ? `<div class="previewbar"><span>${S.preview ? 'Preview: every day is open.' : 'Days unlock one a day.'}</span><button class="ghost" data-act="preview">${S.preview ? 'Show the daily unlocks' : 'Open every day'}</button></div>` : ''}
    <div class="row" style="justify-content:space-between;margin-top:22px"><span class="eyebrow" style="margin:0">Your five days</span>
      <button class="badge" data-act="switch" style="--pc:${PATHS[st.path].c}">${PATHS[st.path].short} · Change</button></div>
    <h1 style="margin-top:.6rem">${st.name ? esc(st.name) : 'The Mystic <em>Method</em>'}</h1>
    <p class="lede">${Object.keys(done).length === 5 ? 'You’ve walked all five steps. Every day stays open for you.' : 'One step a day. Take your time with each.'}</p>
    <ol class="map">${DAYS.map((d, i) => { const o = open(i), dn = done[i + 1];
      return `<li><button class="tile ${o ? '' : 'locked'} ${dn ? 'done' : ''}" style="--dc:${d.c}" data-act="${o ? 'day' : ''}" data-i="${i}" ${o ? '' : 'aria-disabled="true"'}>
        <img src="img/step-${i + 1}-scene.webp" alt=""><span><span class="n">Day ${i + 1} / Step ${i + 1} · ${d.t}</span><h3>${d.h}</h3><span class="st">${d.l}</span></span>
        <span class="chip">${dn ? '✓ Done' : o ? 'Open' : 'Unlocks ' + unlockOn(i)}</span></button></li>`; }).join('')}</ol>
    ${st.finished ? story() : ''}`;
}

function day(i) {
  const st = mm(), d = DAYS[i], a = (st.answers || {})[i + 1] || {}, dn = (st.done || {})[i + 1];
  setTheme(d.c);
  const extra = i === 0 ? (st.path === 'personal'
    ? `<div class="soonbox"><b>Coming next:</b> add the people this involves (a spouse, child, parent, co-worker, or someone by name) and map their A and B too. Yours always comes first.</div>`
    : `<div class="soonbox"><b>Coming next:</b> design up to three customers. Choose how they look, give them a name and an age, pick their interests, and see their A and B by name.</div>`) : '';
  return `<button class="ghost back" data-act="home">‹ All five days</button>
    <div class="dayhero"><img src="img/step-${i + 1}-scene.webp" alt=""><div><span class="n">Day ${i + 1} / Step ${i + 1} · ${d.t}</span><h1>${d.h}</h1><p>${d.l}</p></div></div>
    <div class="block"><div class="bh"><b>Watch</b><span>2.5 min</span></div><div class="video"><div><div class="play">▶</div>Video coming soon</div></div></div>
    <div class="block"><div class="bh"><b>Read</b><span>2.5 min</span></div><p class="ph">Lesson coming soon.</p></div>
    <div class="block"><div class="bh"><b>Reflect</b><span>As long as you need</span></div>
      ${qs(i).map((q, n) => `<label class="q"><span>${esc(q)}</span><textarea rows="2" data-day="${i + 1}" data-n="${n}">${esc(a[n])}</textarea></label>`).join('')}
      <p class="saved" id="saved"></p></div>
    ${extra}
    <button class="done-btn ${dn ? 'is-done' : ''}" data-act="done" data-i="${i}">${dn ? '✓ Day complete' : i === 4 ? 'Complete the five days' : 'Complete day ' + (i + 1)}</button>`;
}

function story() {
  if (mm().told) return `<div class="story"><h2>Thank you for <em>sharing.</em></h2><p class="lede">It means a lot, and it helps the next person decide to begin.</p></div>`;
  return `<form class="story" id="story">
    <span class="eyebrow">You walked all five days</span>
    <h2>How did it <em>go?</em></h2>
    <p class="lede">A few words from you help me make this better, and help the next person decide to begin.</p>
    <div class="stars" role="radiogroup" aria-label="How helpful was it?">${[1, 2, 3, 4, 5].map(n => `<button type="button" role="radio" aria-checked="false" aria-label="${n} of 5" data-act="rate" data-n="${n}">★</button>`).join('')}</div>
    <label class="q"><span>What changed for you over these five days?</span><textarea name="what_changed" rows="3" maxlength="3000"></textarea></label>
    <label class="q"><span>If a friend asked about it, what would you tell them?</span><textarea name="quote" rows="2" maxlength="1000"></textarea></label>
    <label class="q"><span>Your name, as you’d like it shown</span><input name="first_name" maxlength="80" autocomplete="name" placeholder="Leave blank to stay anonymous"></label>
    <label class="check"><input type="checkbox" name="may_share"> Mystic may share what I wrote.</label>
    <button class="done-btn" type="submit">Send</button>
    <p class="err" id="storyErr"></p>
  </form>`;
}

/* ---------- admin: who has what ----------
   Each person is a small card: who they are, one line on how they’re engaging, and badges for what they have. Tap it to open
   the rest: how they’re engaging (counts and dates only), their programs, Mystica in plain words with three actions, and, for
   anyone but you and other admins, Delete account. Draft words for Mystic to change. */
const joined = d => new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
const shortDay = d => new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
/* “today”, “yesterday”, “3 days ago”, “2 weeks ago”, then the date */
function ago(d) { if (!d) return ''; const t = new Date(d), n = new Date(), day = x => Math.floor((x - new Date(x).getTimezoneOffset() * 6e4) / 864e5);
  const k = day(n) - day(t); return k <= 0 ? 'today' : k === 1 ? 'yesterday' : k < 14 ? `${k} days ago` : k < 60 ? `${Math.floor(k / 7)} weeks ago` : 'on ' + joined(d); }
const mins = s => { const m = Math.round((s || 0) / 60); return m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) + ' min' : ''}` : `${m} min`; };
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const SRC = { instagram: 'Instagram', tiktok: 'TikTok', threads: 'Threads', facebook: 'Facebook', youtube: 'YouTube', direct: '', kit: 'an email' };
const srcName = s => { if (!s) return ''; const k = String(s).toLowerCase(); return k in SRC ? SRC[k] : String(s).replace(/^www\./, ''); };
/* where they came in, in a few words (only from what the sign-up or her page recorded) */
function cameFrom(e) { const s = srcName(e.source);
  return e.from_kum ? 'through Kūm' : e.from_app ? 'through the Mystic Method app' : s ? 'from ' + s : ''; }

/* one line for the closed card: how recently, and the few things that say most about how far they’ve come */
function engLine(p, e) {
  if (!e) return `<span>Joined ${joined(p.created_at)}</span>`;
  const bits = [!e.confirmed && !e.days_seen ? 'Hasn’t signed in yet' : e.last_active ? 'Active ' + ago(e.last_active) : 'Joined ' + shortDay(p.created_at)];
  if (e.course_finished) bits.push('Course done'); else if (e.course_days) bits.push(`Course day ${e.course_days}`);
  if (e.align_days) bits.push(`Align day ${e.align_days}`); else if (e.align_intro) bits.push('Align story');
  if (e.goals) bits.push(plural(e.goals, 'goal'));
  if (e.app_steps) bits.push('Uses the app');
  if (e.mystica_msgs || e.voice_seconds) bits.push('Talks with Mystica');
  if (bits.length === 1 && e.last_active) bits.push('Joined ' + shortDay(p.created_at));
  return bits.slice(0, 4).map(b => `<span>${b}</span>`).join(' · '); }   // each piece stays whole on its line

/* the fuller picture, when the card is open. Counts and dates only, never what they wrote */
function engPanel(p, e) {
  if (S.engErr) return `<div class="pm"><h4>Engagement</h4><p class="pm-note">Couldn’t load this just now.</p></div>`;
  if (!e) return `<div class="pm"><h4>Engagement</h4><p class="pm-note">Loading…</p></div>`;
  const row = (k, v, note) => `<div class="pm-r"><span>${k}</span><b>${v}</b>${note ? `<small>${note}</small>` : ''}</div>`;
  const from = cameFrom(e), never = !e.confirmed && !e.days_seen;
  const align = [e.align_intro && 'Watched the story', e.align_days && `Day ${e.align_days} done`, e.align_want && 'Brought their answer from Kūm'].filter(Boolean);
  const course = e.course_finished ? 'Finished' : e.course_days ? `Day ${e.course_days} of 5` : e.course_started ? 'Started' : '';
  const mys = [e.mystica_msgs && plural(e.mystica_msgs, 'message') + ' in the app', e.voice_seconds && mins(e.voice_seconds) + ' of voice'].filter(Boolean);
  return `<div class="pm"><h4>Engagement</h4>
    ${row('Joined', joined(p.created_at), from ? 'Came in ' + from : '')}
    ${row('Last active', never ? 'Not signed in yet' : e.last_active ? ago(e.last_active).replace(/^./, c => c.toUpperCase()) : '—', never ? 'They have an account but haven’t opened the sign-in email' : '')}
    ${never ? '' : row('Days they came in', e.days_seen || '—', 'Days they were here signed in')}
    ${row('Align with your desire', align.length ? align.join(' · ') : 'Not yet')}
    ${row('Mystic Method course', course || (p.products.includes('mystic-method') ? 'Has it, not started' : '—'))}
    ${row('Goals', e.goals || 'None yet')}
    ${row('Mystic Method app', e.app_steps ? plural(e.app_steps, 'step') + (e.app_done ? `, ${e.app_done} done` : '') : e.app_other ? 'A little' : 'Not yet', e.app_last ? 'Last added something ' + ago(e.app_last) : '')}
    ${row('With Mystica', mys.length ? mys.join(' · ') : 'Not yet')}
    ${e.vip_goals ? row('Goals for the year', e.vip_shared ? 'Shared with you' : 'Written, kept private') : ''}
    ${e.notes_sent ? row('Feedback sent', e.notes_sent) : ''}
    ${row('Update emails', e.updates === false ? 'Off' : 'On')}
    <p class="pm-note">Counts and dates only, never what they wrote. Visits before they sign in can’t be tied to anyone.</p></div>`;
}

/* Mystica, in a few words: what they have right now */
const mysLeft = m => Math.max(m?.build_left || 0, m?.app_free_left || 0);
function mysStatus(m) {
  const left = mysLeft(m), paid = m.year_paid || m.paid_sessions, tried = m.build_won || m.app_free_left != null;
  return [m.year_paid ? 'Year member' : m.paid_sessions ? `Bought ${plural(m.paid_sessions, 'session')}` : tried ? 'Used the free trial' : 'Hasn’t tried her yet',
    left > 0 ? mins(left) + ' left' : tried || paid ? 'No minutes left' : '', paid ? '' : 'No purchases'].filter(Boolean).join(' · '); }
function mysBadge(m) { if (!m) return '';
  const left = mysLeft(m), t = m.year_paid ? 'Mystica · Year' : m.paid_sessions ? `Mystica · Paid${m.paid_sessions > 1 ? ' ×' + m.paid_sessions : ''}` : m.build_won || m.app_free_left != null ? 'Mystica · Trial used' : left ? 'Mystica' : '';
  return t ? `<span class="pbadge mys">${t}${left > 0 ? ` · ${mins(left)}` : ''}</span>` : ''; }
function mysPanel(p, m) {
  if (S.mysErr) return `<div class="pm"><h4>Mystica</h4><p class="pm-note">Couldn’t load this just now.</p></div>`;
  if (!m) return `<div class="pm"><h4>Mystica</h4><p class="pm-note">Loading…</p></div>`;
  const step = S.mysStep?.uid === p.user_id ? S.mysStep.k : null, back = `<button class="pinkline" data-act="mys-back">Back</button>`;
  let body;
  if (step === 'give') { const n = S.mysStep.n;
    body = `<div class="pm-ask"><div class="pm-picks" role="group" aria-label="How many minutes">${[15, 30, 60].map(v => `<button class="pm-pick ${n === v && !S.mysStep.own ? 'on' : ''}" data-act="mys-n" data-n="${v}" aria-pressed="${n === v && !S.mysStep.own}">${v} min</button>`).join('')}
        <label class="pm-own ${S.mysStep.own ? 'on' : ''}"><input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" placeholder="Other" aria-label="Other number of minutes" value="${S.mysStep.own ? n || '' : ''}" data-own><span>min</span></label></div>
      <p class="pm-q" data-q>${giveQ(n)}</p><p class="pm-note pm-after" data-after data-left="${mysLeft(m)}">${giveAfter(mysLeft(m), n)}</p><p class="pm-err" data-err hidden></p>
      <div class="pm-acts">${back}<button class="solid pinkbtn" data-act="mys-give" data-uid="${p.user_id}" ${n >= 1 && n <= 600 ? '' : 'disabled'}>Add</button></div></div>`; }
  else if (step === 'trial') body = `<div class="pm-ask"><p class="pm-q">Let them try Mystica for free again?</p>
      ${m.app_free_left != null ? '<p class="pm-note">If they already used the free minutes in the app on their phone, that phone still counts them as used.</p>' : ''}
      <div class="pm-acts">${back}<button class="solid pinkbtn" data-act="mys-trial" data-uid="${p.user_id}">Yes, let them</button></div></div>`;
  else if (step === 'zero') body = `<div class="pm-ask"><p class="pm-q">Set their minutes to 0? They can still see their plan.</p>
      <div class="pm-acts">${back}<button class="solid pinkbtn" data-act="mys-zero" data-uid="${p.user_id}">Set to 0</button></div></div>`;
  else body = `<div class="pm-do">
      <button class="pm-btn" data-act="mys-step" data-k="give" data-uid="${p.user_id}">Add minutes</button>
      <button class="pm-btn" data-act="mys-step" data-k="trial" data-uid="${p.user_id}">Give the free trial again</button>
      ${mysLeft(m) > 0 ? `<button class="pm-btn" data-act="mys-step" data-k="zero" data-uid="${p.user_id}">Take away their minutes</button>` : ''}</div>`;
  return `<div class="pm pm-mys" data-uid="${p.user_id}"><h4>Mystica</h4><p class="pm-status">${mysStatus(m)}</p>${m.has_strategy ? '<p class="pm-sub">Mystica has written their plan.</p>' : ''}${body}</div>`;
}
const giveQ = n => n >= 1 && n <= 600 ? `Add ${n} minutes to their time with Mystica?` : n > 600 ? 'Up to 600 minutes at a time.' : 'How many minutes?';
const giveAfter = (left, n) => `They have ${mins(left)} now.${n >= 1 && n <= 600 ? ` After: ${mins(left + n * 60)}.` : ''}`;

/* delete: a quiet button at the foot of the card, then a sheet that says what goes, and asks them to type DELETE */
const canDelete = p => p.user_id !== S.user.id && p.role !== 'admin' && !S.as;
function deleteSheet(p) {
  const m = (S.mys || {})[p.user_id], mysRows = m?.build_rows > 0;
  sheet(`<h2 class="del-h">Delete this account and all its data?</h2>
    <p class="del-who">${esc(p.email || 'This person')}</p>
    <p>This removes, for good:</p>
    <ul class="del-list"><li>Their account and sign-in</li><li>Their programs and course progress</li><li>Their goals, steps and everything in the Mystic Method app</li>
      <li>Their conversation with Mystica in the app, and her voice minutes</li><li>Any feedback they’ve sent you</li></ul>
    ${mysRows ? `<button type="button" class="del-opt" role="checkbox" aria-checked="false"><i aria-hidden="true"></i><span><b>Also delete their saved plan and minutes on Mystica’s page</b><small>Kept under their email, separate from the account. Payments stay on record.</small></span></button>` : ''}
    <p class="del-warn">This can’t be undone.</p>
    <label class="field del-field"><span>Type DELETE to confirm</span><input type="text" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-describedby="del-err"></label>
    <p class="pm-err" id="del-err" hidden></p>
    <div class="pm-acts del-acts"><button type="button" class="pinkline" data-d="back">Back</button><button type="button" class="solid redbtn" data-d="go" disabled>Delete</button></div>`, 'del-in');
  const box = dlg.querySelector('.del-in'), inp = box.querySelector('input'), go = box.querySelector('[data-d="go"]'), err = box.querySelector('.pm-err'), opt = box.querySelector('.del-opt');
  const ok = () => /^delete$/i.test(inp.value.trim()) || (p.email && inp.value.trim().toLowerCase() === p.email.toLowerCase());
  inp.addEventListener('input', () => { go.disabled = !ok(); err.hidden = true; });
  box.querySelectorAll('button').forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));   // the keyboard stays up while they tap (forms on phones, rule 2)
  if (opt) opt.onclick = () => opt.setAttribute('aria-checked', String(opt.getAttribute('aria-checked') !== 'true'));
  box.querySelector('[data-d="back"]').onclick = () => dlg.close();
  go.onclick = async () => { if (!ok()) return; go.disabled = true; go.textContent = 'Deleting…';
    try { await store.deleteUser(p.user_id, opt?.getAttribute('aria-checked') === 'true');
      dlg.close(); S.people = S.people.filter(x => x.user_id !== p.user_id); S.openP?.delete(p.user_id); render();
      const n = document.createElement('p'); n.className = 'pm-done del-done'; n.textContent = `${p.email || 'That account'} is deleted.`; app.querySelector('.people')?.before(n); setTimeout(() => n.remove(), 5000); }
    catch (x) { err.textContent = 'That didn’t delete: ' + (x.message || x); err.hidden = false; go.disabled = false; go.textContent = 'Delete'; } };
}

function admin() {
  setTheme('var(--lav)');
  if (!S.people) { loadPeople(); return `<span class="eyebrow">Admin</span><h1>People</h1><p class="lede">Loading…</p>`; }
  const sellable = Object.entries(PRODUCTS).filter(([, p]) => !p.free), open = S.openP || (S.openP = new Set());
  return `<span class="eyebrow">Admin</span><h1>People <em>and products</em></h1>
    <p class="lede">Tap anyone to see how they’re doing, switch their products on or off, and give them time with Mystica. Kumara Step 1 is free for everyone.</p>
    <div class="tcust"><div class="who"><b>Test customer</b><small>Only on this device. Nothing here touches real accounts.</small></div>
      <div class="toggles">${sellable.map(([k, pr]) => { const on = (tcGet().owns || []).includes(k); return `<button class="tog ${on ? 'on' : ''}" style="--pc:${pr.c}" data-act="tc-grant" data-p="${k}" aria-pressed="${on}">${pr.name}</button>`; }).join('')}</div>
      <div class="row"><button class="viewas" data-act="view-as">View as</button><button class="viewas" data-act="tc-reset">Start fresh</button></div></div>
    <ul class="people">${S.people.map(p => { const me = p.user_id === S.user.id, isOpen = open.has(p.user_id), m = (S.mys || {})[p.user_id], e = (S.eng || {})[p.user_id];
      const owned = sellable.filter(([k]) => p.products.includes(k));
      return `<li class="person ${isOpen ? 'open' : ''}">
        <button class="p-head" data-act="p-open" data-uid="${p.user_id}" aria-expanded="${isOpen}">
          <span class="p-av" aria-hidden="true">${p.avatar?.photo ? `<img src="${esc(p.avatar.photo)}" alt="">` : esc(((p.email || '?')[0]).toUpperCase())}</span>
          <span class="p-id"><b>${esc(p.email || 'No email')}${me ? ' <i>(you)</i>' : ''}</b><small class="p-eng">${engLine(p, e)}</small>
            <span class="p-badges">${p.role === 'admin' ? '<span class="pbadge adm">Admin</span>' : ''}${owned.map(([, pr]) => `<span class="pbadge" style="--pc:${pr.c}">${pr.name}</span>`).join('')}${mysBadge(m)}</span></span>
          <i class="chev" aria-hidden="true"></i></button>
        ${isOpen ? `<div class="p-more">
          ${engPanel(p, e)}
          <div class="pm"><h4>Programs</h4><div class="toggles">${sellable.map(([k, pr]) => `<button class="tog ${p.products.includes(k) ? 'on' : ''}" style="--pc:${pr.c}" data-act="grant" data-uid="${p.user_id}" data-p="${k}" aria-pressed="${p.products.includes(k)}">${pr.name}</button>`).join('')}
            <button class="tog ${p.role === 'admin' ? 'on' : ''}" style="--pc:var(--lav)" data-act="role" data-uid="${p.user_id}" ${me ? 'disabled title="You can’t change your own role"' : ''} aria-pressed="${p.role === 'admin'}">Admin</button></div></div>
          ${mysPanel(p, m)}
          <div class="row">${me ? (S.as ? '<button class="viewas" data-act="view-exit">View as</button>' : '') + '<button class="viewas" data-act="me-reset">Restart my courses</button>' : `<button class="viewas" data-act="view-as" data-uid="${p.user_id}">View as</button>`}</div>
          ${canDelete(p) ? `<div class="p-danger"><button class="delbtn" data-act="p-delete" data-uid="${p.user_id}">Delete account</button></div>` : ''}</div>` : ''}</li>`; }).join('')}</ul>`;
}
/* a new version says so, once, for admins: the same card the Mystic Method app shows on staging (v2.js verNote) */
function verNote() {
  const K = 'mm-meadow-ver'; let seen = null; try { seen = localStorage.getItem(K) || null; localStorage.setItem(K, VERSION); } catch (e) { return; }
  if (seen === VERSION || $('.vn')) return;
  if (document.querySelector('dialog[open]')) { try { localStorage.setItem(K, seen || ''); } catch (e) {} return setTimeout(verNote, 1200); }   // after any sheet that’s open, never on top of it
  const d = document.createElement('div'); d.className = 'vn';
  d.innerHTML = `<div class="vn-card" role="dialog" aria-modal="true" aria-labelledby="vn-t"><p class="vn-k">Mystic Meadow</p><h2 id="vn-t">You’re now on <em>${esc(VERSION)}</em></h2>${seen ? `<p class="vn-was">You were on ${esc(seen)}.</p>` : ''}<button type="button" class="vn-ok">Got it</button></div>`;
  const close = () => { d.classList.remove('in'); setTimeout(() => d.remove(), 220); };
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('.vn-ok')) close(); });
  document.body.appendChild(d); requestAnimationFrame(() => d.classList.add('in'));
}
/* ---------- Admin · Everyone in my world ----------
   Like a great hotel’s guest book: everyone who’s been on a call or in the Meadow, whether or not they have an account yet,
   and what draws them to Mystic’s work. Only admins can read it; it never leaves the database (supabase/039_world.sql) */
const W_STATUS = { client: ['Client', '#F4EC4B'], 'signed up': ['Signed up', '#F4EC4B'], interested: ['Interested', '#84CFCA'], seminar: ['5-day seminar', 'var(--lav)'], 'call guest': ['Call guest', 'var(--lav)'], 'named only': ['Mentioned', 'var(--soft)'] };
const W_ORDER = ['client', 'signed up', 'interested'], wRank = p => { const i = W_ORDER.indexOf(p.status); return i < 0 ? 9 : i; };
/* Overall fit for Mystic’s paid work: what we understand about who they are (fit, rated from the calls), plus what they do:
   calls, opening and clicking his emails, clicking through to the sales page, being in the app. Clients always come first. */
const W_FIT = ['', 'Possible', 'Good fit', 'Strong fit'];
const wKitOk = k => k && k.state === 'active';
function wScore(p) { const k = p.kit, n = wList(p.calls).length; let s = (p.fit || 0) * 25 + Math.min(n, 5) * 6 + (p.acct.has_account ? 5 : 0);
  if (k) { s += (k.sent ? k.opened / k.sent : 0) * Math.min(k.sent, 10) * 2 + Math.min(k.clicked, 10) * 2 + (k.sales_click ? 15 : 0); if (!wKitOk(k)) s -= 20; }
  return s; }
const wMail = k => !k ? '' : [k.sent ? `opened ${k.opened} of ${k.sent} emails` : '', k.clicked ? `clicked in ${k.clicked}` : '', k.sales_click ? 'clicked the sales page' : '', k.state && k.state !== 'active' ? (k.state === 'cancelled' ? 'unsubscribed' : k.state) : ''].filter(Boolean).join(' · ');
const wWhy = p => p.fit_why || (wMail(p.kit) ? wMail(p.kit)[0].toUpperCase() + wMail(p.kit).slice(1) : '');
const W_HUES = ['#ED248E', '#F4EC4B', '#84CFCA', '#A795FF', '#FF9A57', '#6FD3A0'];
const wHue = n => W_HUES[[...String(n)].reduce((a, c) => a + c.charCodeAt(0), 0) % W_HUES.length];
const wDay = d => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const wList = a => Array.isArray(a) ? a.filter(Boolean) : [];
const wClean = p => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, typeof v === 'string' && /^not said\.?$/i.test(v.trim()) ? '' : v]));
async function loadWorld() { try { S.world = await store.world(); S.world.people = S.world.people.map(wClean); S.worldErr = null; } catch (e) { console.error(e); S.world = { people: [], calls: {} }; S.worldErr = e.message || 'Please try again.'; } render(); }
function world() {
  setTheme('#ED248E');
  if (!S.world) { loadWorld(); return `<span class="eyebrow">Admin</span><h1>Everyone in <em>my world</em></h1><p class="lede">Loading…</p>`; }
  if (S.wp) { const p = S.world.people.find(x => x.id === S.wp); if (p) return worldPerson(p); S.wp = null; }
  const me = String(S.user?.email || '').toLowerCase();   // Mystic himself (whoever is signed in) isn’t one of his people
  const all = S.world.people.filter(p => !(me && [p.email, p.kit?.email].some(e => String(e || '').toLowerCase() === me)) && !(S.user && p.acct.account_id === S.user.id));
  const on = Array.isArray(S.wf) ? S.wf : [];
  const F = { all: ['Everyone', () => true], calls: ['On calls', p => wList(p.calls).length], opens: ['Opens most', p => wKitOk(p.kit) && p.kit.sent >= 3 && p.kit.opened / p.kit.sent >= .6],
    clicks: ['Clicked', p => p.kit && p.kit.clicked], sales: ['Sales page', p => p.kit && p.kit.sales_click], acc: ['In the app', p => p.acct.has_account] };
  const q = (S.wq || '').trim().toLowerCase();
  const shown = all.filter(p => on.every(k => F[k] && F[k][1](p))).filter(p => !q || [p.name, p.email, p.headline].some(t => String(t || '').toLowerCase().includes(q)))
    .sort((a, b) => (wRank(a) - wRank(b)) || (wScore(b) - wScore(a)) || String(a.name).localeCompare(b.name));   // clients first, then by overall fit
  const lim = S.wlim || 60;
  const sel = k => k === 'all' ? !on.length : on.includes(k);
  const chip = (k) => `<button class="w-chip ${sel(k) ? 'on' : ''}" data-act="w-filter" data-f="${k}" aria-pressed="${sel(k)}">${F[k][0]} <i>${all.filter(F[k][1]).length}</i></button>`;
  const key = on.length ? [...on].sort().join('+') : 'all', label = on.length ? on.map(k => F[k][0]).join(' · ') : 'Everyone';
  S.wview = { key, label, people: all.filter(p => on.every(k => F[k] && F[k][1](p))) };
  return `<div class="world fade"><span class="eyebrow">Admin</span><h1>Everyone in <em>my world</em></h1>
    <p class="lede">Everyone who’s been on your calls or is on your email list, best fit for your paid work first. Tap anyone to see why.</p>
    ${S.worldErr ? `<p class="gate-msg">That didn’t load: ${esc(S.worldErr)}</p>` : ''}
    <input class="w-q" id="w-q" type="search" inputmode="search" autocomplete="off" placeholder="Find someone" aria-label="Find someone by name or email" value="${esc(S.wq || '')}">
    <div class="w-chips" role="group" aria-label="Show (choose more than one to narrow it)">${Object.keys(F).map(chip).join('')}</div>
    ${wPersona(key, label)}
    <ul class="w-list">${shown.slice(0, lim).map(wRow).join('')}</ul>
    ${shown.length > lim ? `<button class="w-more" data-act="w-more">Show more <i>${shown.length - lim} left</i></button>` : ''}
    ${shown.length ? '' : `<p class="lede">${all.length ? 'No one matches that.' : 'No one here yet.'}</p>`}</div>`;
}
/* ---------- one persona for each view: the whole filtered group as one person, with a face from the avatar maker ----------
   Made once per view (a short reply from the world-persona function) and kept, so opening a view again costs nothing.
   A is who, B is what, C is where: Mystic is still defining these, so the labels live here, in one place. */
const W_ABC = [['A', 'Who', 'a_who'], ['B', 'What', 'b_what'], ['C', 'Where', 'c_where']];
S.wpers = S.wpers || {};
function wSummary(list) {
  const n = list.length, k = list.map(p => p.kit).filter(Boolean), act = k.filter(x => x.state === 'active'), callers = list.filter(p => wList(p.calls).length);
  const rate = act.filter(x => x.sent).map(x => x.opened / x.sent), avg = rate.length ? rate.reduce((a, b) => a + b, 0) / rate.length : 0;
  const src = {}; k.forEach(x => { if (x.source) src[x.source] = (src[x.source] || 0) + 1; });
  const fits = [0, 1, 2, 3].map(f => callers.filter(p => (p.fit || 0) === f).length);
  const sample = [...callers].sort((a, b) => wScore(b) - wScore(a)).slice(0, 25).map(p => ({ calls: wList(p.calls).length, status: p.status, fit: p.fit, why: p.fit_why, journey: p.journey,
    headline: p.headline, draws: p.draws, where_now: p.where_now, wants: p.wants, in_way: p.in_way, working_on: p.working_on }));
  return { people: n, on_calls: callers.length, in_app: list.filter(p => p.acct.has_account).length, on_email_list: act.length,
    avg_open_rate: Math.round(avg * 100) + '%', opened_most_emails: rate.filter(r => r >= .6).length, opened_none: rate.filter(r => r === 0).length,
    clicked_any: k.filter(x => x.clicked).length, clicked_sales_page: k.filter(x => x.sales_click).length, signed_up_from: src,
    fit_of_call_people: { strong: fits[3], good: fits[2], possible: fits[1], not_known: fits[0] }, call_people: sample };
}
async function wMake(key, label, fresh) {
  const st = S.wpers[key] = { ...(S.wpers[key] || {}), busy: true, err: null }; if (app.querySelector('.wp-card')) wCardOnly();
  try { let row = fresh ? null : await store.persona(key);
    if (row && !Array.isArray(row.persona?.steps)) row = null;   // made before the five steps from A to B: write it again
    if (!row) { const people = S.wview?.key === key ? S.wview.people : []; if (!people.length) throw new Error('No one in this view yet.'); row = await store.makePersona({ key, label, summary: wSummary(people) }); }
    S.wpers[key] = { row }; } catch (e) { console.error(e); S.wpers[key] = { ...st, busy: false, err: e.message || 'Please try again.' }; }
  if (S.wview?.key === key && app.querySelector('.wp-card')) wCardOnly(); else if (S.product === 'world') render(); }
function wPersona(key, label) {
  const st = S.wpers[key];
  if (!st) { setTimeout(() => wMake(key, label), 0); S.wpers[key] = { busy: true }; }
  const r = st?.row, p = r?.persona;
  if (!p) return `<section class="wp-card ${st?.err ? '' : 'wp-wait'}" aria-live="polite"><span class="eyebrow">${esc(label)}</span>
    ${st?.err ? `<p class="gate-msg">${esc(st.err)}</p><button class="w-more" data-act="wp-fresh">Try again</button>` : '<p class="w-sm">Mystica is imagining the one person who stands for everyone here…</p><div class="wp-bar" role="progressbar" aria-label="Making the persona"><i></i></div>'}</section>`;
  requestAnimationFrame(wPaintFaces);
  const open = S.wpx === key, pick = open ? S.wpsel : null;
  // mark, in the text, the phrases that speak to where they are (A) or where they want to go (B)
  const marked = t => { let h = esc(t); [['now', p.now_marks], ['next', p.next_marks]].forEach(([c, list]) => wList(list).forEach(m => { const e = esc(m); if (e && h.includes(e)) h = h.split(e).join(`<mark class="wp-m ${c}${pick === c ? ' lit' : ''}">${e}</mark>`); })); return h; };
  return `<section class="wp-card fade ${open ? 'open' : ''} ${pick ? 'pick-' + pick : ''}" aria-label="${esc(label)} as one person"><span class="eyebrow">${esc(label)}</span>
    <button class="wp-top" data-act="wp-open" aria-expanded="${open}"><span class="wp-face" data-face='${esc(JSON.stringify(p.face || {}))}' aria-hidden="true"></span>
      <span class="wp-tt"><h2>${esc(p.name)}</h2><span class="wp-sum">${open ? marked(p.summary) : esc(p.summary)}</span>
      <span class="wp-tap">${open ? 'Show less' : 'Tap to see more'}<i aria-hidden="true">${open ? '↑' : '↓'}</i></span></span></button>
    ${open ? `${p.now_head || p.next_head ? `<div class="wp-abbar ${S.wpab ? 'on' : ''}" role="group" aria-label="Where they are and where they want to go">
        <button class="wp-pt now ${pick === 'now' ? 'on' : ''}" data-act="wp-pick" data-k="now" aria-pressed="${pick === 'now'}"><b>A</b>${esc(p.now_head)}</button><i class="wp-arrow" aria-hidden="true">→</i>
        <button class="wp-pt next ${pick === 'next' ? 'on' : ''}" data-act="wp-pick" data-k="next" aria-pressed="${pick === 'next'}"><b>B</b>${esc(p.next_head)}</button>
        <button class="wp-chev" data-act="wp-ab" aria-expanded="${!!S.wpab}" aria-label="${S.wpab ? 'Hide' : 'Show'} the five steps from A to B">⌄</button></div>
      <p class="wp-hint">${pick ? `Highlighted below: what speaks to ${pick === 'now' ? 'where they are' : 'where they want to go'}.` : 'Tap A or B to see what speaks to it below; the arrow shows the five steps between.'}</p>
      ${S.wpab ? `<div class="wp-abx">${wList(p.steps).length ? `<h4 class="wp-sh">Five steps from A to B, within</h4><ol class="wp-steps">${wList(p.steps).map((x, i) => `<li><span class="n">${i + 1}</span><span class="f">${esc(x.from)}</span><i aria-hidden="true">→</i><span class="t">${esc(x.to)}</span></li>`).join('')}</ol>` : ''}</div>` : ''}` : ''}
    <dl class="wp-abc">${W_ABC.map(([l, t, k]) => p[k] ? `<div><dt><b>${l}</b> ${t}</dt><dd>${marked(p[k])}</dd></div>` : '').join('')}</dl>
    <p class="wp-foot">Made from ${r.size || 'these'} people${r.made_at ? `, ${wDay(String(r.made_at).slice(0, 10))}` : ''}${r.size && S.wview && Math.abs(S.wview.people.length - r.size) > Math.max(3, r.size * .1) ? ` (now ${S.wview.people.length})` : ''} · <button class="wp-again" data-act="wp-fresh"${st.busy ? ' disabled' : ''}>${st.busy ? 'Imagining…' : 'Fresh take'}</button></p>` : ''}</section>`;
}
/* opening the card or tapping A or B redraws only the card, keeping its face, so the page doesn’t blink */
function wCardOnly() { const c = app.querySelector('.wp-card'), v = S.wview; if (!c || !v) return render();
  const face = c.querySelector('.wp-face.done'), t = document.createElement('div'); t.innerHTML = wPersona(v.key, v.label).replace('wp-card fade', 'wp-card');
  const n = t.firstElementChild; if (face) n.querySelector('.wp-face')?.replaceWith(face); c.replaceWith(n); }
function wPaintFaces() { const els = app.querySelectorAll('.wp-face[data-face]:not(.done)'); if (!els.length) return;
  Promise.all([loadAv(), loadKit()]).then(([m, K]) => els.forEach(el => { try { el.innerHTML = m.avatarSvg(K.face(K.fit5(JSON.parse(el.dataset.face)))); el.classList.add('done'); } catch (e) { console.error(e); } })); }
function wRow(p) { const calls = wList(p.calls), last = calls[calls.length - 1], st = W_STATUS[p.status], why = wWhy(p);
  return `<li><button class="w-row" data-act="w-open" data-id="${p.id}" style="--h:${wHue(p.name)}">
    <span class="w-av" aria-hidden="true">${esc((p.first_name || p.name || '?')[0].toUpperCase())}</span>
    <span class="w-tx"><b>${esc(p.name)}</b>${p.headline ? `<span class="w-hl">${esc(p.headline)}</span>` : ''}
      ${why ? `<span class="w-why">${esc(why)}</span>` : ''}
      <small>${calls.length ? `${calls.length} call${calls.length > 1 ? 's' : ''} · last ${wDay(last.date)}` : p.kit ? `On your list since ${wDay(String(p.kit.subscribed_at).slice(0, 10))}` : 'No calls yet'}</small>
      <span class="w-badges">${p.fit ? `<span class="w-b fit f${p.fit}">${W_FIT[p.fit]}</span>` : ''}${p.acct.has_account ? '<span class="w-b acc">In the app</span>' : ''}${st ? `<span class="w-b" style="--bc:${st[1]}">${st[0]}</span>` : ''}</span></span>
    <i class="arr" aria-hidden="true">→</i></button></li>`; }
function worldPerson(p) {
  const calls = wList(p.calls), sec = (h, b, cls = '') => b ? `<section class="w-sec ${cls}"><h4>${h}</h4>${b}</section>` : '', para = t => t && !/^not said\.?$/i.test(String(t).trim()) ? `<p>${esc(t)}</p>` : '';
  const st = W_STATUS[p.status], acct = p.acct.has_account ? `<span class="w-b acc">In the app${p.acct.joined ? ` since ${wDay(String(p.acct.joined).slice(0, 10))}` : ''}</span>` : '<span class="w-b no">No account yet</span>';
  return `<div class="world w-person fade" style="--h:${wHue(p.name)}">
    <button class="w-back" data-act="w-back"><span aria-hidden="true">←</span> Everyone</button>
    <div class="w-top"><span class="w-av big" aria-hidden="true">${esc((p.first_name || p.name || '?')[0].toUpperCase())}</span>
      <div><h1>${esc(p.name)}</h1>${p.headline ? `<p class="w-head">${esc(p.headline)}</p>` : ''}
      <div class="w-badges">${p.fit ? `<span class="w-b fit f${p.fit}">${W_FIT[p.fit]}</span>` : ''}${acct}${st ? `<span class="w-b" style="--bc:${st[1]}">${st[0]}</span>` : ''}</div></div></div>
    ${p.journey || p.fit_why ? `<section class="w-sec w-fit"><h4>Where they are in their journey</h4>${para(p.journey)}${p.fit_why ? `<p class="w-why">${esc(p.fit_why)}</p>` : ''}</section>` : ''}
    ${p.light ? `<section class="w-sec"><h4>Not on a call yet</h4><p>${esc(p.email)}</p></section>` : ''}
    ${p.kit ? sec('With your emails', `<p>${esc(wMail(p.kit)[0].toUpperCase() + wMail(p.kit).slice(1)) || 'Nothing sent yet'}.</p><p class="w-sm">On your list since ${wDay(String(p.kit.subscribed_at).slice(0, 10))}${p.kit.last_opened ? ` · last opened ${wDay(String(p.kit.last_opened).slice(0, 10))}` : ''}${p.kit.last_clicked ? ` · last clicked ${wDay(String(p.kit.last_clicked).slice(0, 10))}` : ''}${p.kit.source ? ` · signed up from ${esc(String(p.kit.source).replace(/_/g, ' '))}` : ''}</p>`) : ''}
    ${sec('What draws them to your work', para(p.draws), 'w-draws')}
    ${p.where_now || p.wants ? `<div class="w-path">${p.where_now ? `<section class="w-sec"><h4>Where they are</h4>${para(p.where_now)}</section>` : ''}${p.wants ? `<section class="w-sec w-want"><h4>Where they want to go</h4>${para(p.wants)}</section>` : ''}</div>` : ''}
    ${sec('What’s in the way', para(p.in_way))}
    ${sec('What they’re working on', para(p.working_on))}
    ${sec('Little things to remember', wList(p.remember).length ? `<ul class="w-rem">${wList(p.remember).map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '')}
    ${sec('In their words', wList(p.words).map(t => `<blockquote>${esc(t)}</blockquote>`).join(''), 'w-words')}
    ${sec('Calls', calls.length ? `<ol class="w-calls">${calls.map(c => { const k = S.world.calls[c.date]; return `<li><time>${wDay(c.date)}</time><div><b>${esc(c.role || k?.title || 'Call')}</b>${c.note ? `<p>${esc(c.note)}</p>` : ''}</div></li>`; }).join('')}</ol>` : '')}
    ${sec('About your programs', para(p.offers))}
    ${sec('Open threads', wList(p.threads).length ? `<ul class="w-rem">${wList(p.threads).map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '')}
    ${sec('Handle with care', para(p.care), 'w-care')}
    ${sec('Notes', para(p.notes), 'w-notes')}
    <button class="w-back end" data-act="w-back"><span aria-hidden="true">←</span> Everyone</button></div>`;
}
async function loadMystica() { try { S.mys = Object.fromEntries((await store.mystica()).map(r => [r.user_id, r])); S.mysErr = null; } catch (e) { console.error(e); S.mysErr = e.message || 'Please try again.'; } }
async function loadEng() { try { S.eng = Object.fromEntries((await store.engagement()).map(r => [r.user_id, r])); S.engErr = null; } catch (e) { console.error(e); S.engErr = e.message || 'Please try again.'; } }
async function loadPeople() { try { S.people = await store.people(); } catch (e) { console.error(e); S.people = []; } render(); await Promise.all([loadMystica(), loadEng()]); if (S.product === 'admin') render(); }

/* ---------- sign in ---------- */
/* The sign-in page features what they came for. With no ?for= it’s the free 5-day course; a purchase
   link adds ?for=<product> (mystic-method, mlam), and the page leads with that. The choice is kept on
   this device, so after the email link they land on it. */
const GATE = {
  kumara: { kick: 'Free 5-day mini course', name: 'Align with your desire', line: 'Five days to get clear on what you want in 2027.', lede: 'Enter your email and we’ll send you a link to start.' },
  'mystic-method': { kick: 'Your order · 5-day mini course', name: 'The Mystic Method', line: 'Thank you! It’s waiting for you inside.', lede: 'Enter the email you used at checkout, and we’ll send you a link to create your account.' },
  mlam: { kick: 'Your program · 5 weeks', name: 'Market Like a Mystic', line: 'Thank you! It’s waiting for you inside.', lede: 'Enter the email you used at checkout, and we’ll send you a link to create your account.' } };
const gateFor = () => { const q = (location.search.match(/[?&]for=([^&]+)/) || [])[1]; if (q && GATE[q]) { try { localStorage.setItem('mm-gate-for', q); } catch (e) {} return q; }
  try { const k = localStorage.getItem('mm-gate-for'); if (GATE[k]) return k; } catch (e) {} return 'kumara'; };
/* The sign-in page is the Meadow itself, with a bar for what they came for */
function auth(msg, sent) {
  const k = gateFor(), g = GATE[k], pr = PRODUCTS[k];
  setTheme('var(--orange)');
  const pre = (location.hash.match(/email=([^&]+)/) || [])[1];
  const bg = `<div class="meadow-bg" aria-hidden="true"><img src="img/meadow.webp" alt="" onload="this.classList.add('in')"><canvas id="meadowFx"></canvas></div>`;
  const bar = `<div class="kum gate-bar" style="--pc:${pr.c}"><span class="thumb"><img src="img/${pr.img}.webp" alt=""></span>
    <span class="kum-tx"><small>${g.kick}</small><b class="gb-name">${g.name}</b><span>${g.line}</span></span></div>`;
  const foot = `<p class="gate-foot">Already have an account? Same email, same link.<br><a href="https://midlife-mystic.com" target="_blank" rel="noopener">midlife-mystic.com</a></p>`;
  if (sent) return `${bg}<div class="gate home-gate fade">
    <h1>Check your <em>email.</em></h1>${bar}
    <p class="lede">${msg}</p>
    <button class="textlink" data-act="again">Use a different email</button></div>`;
  return `${bg}<div class="gate home-gate fade">
    <h1>Welcome to <em>Mystic Meadow.</em></h1>${bar}
    <p class="lede">${g.lede}</p>
    <form id="magic" class="gate-form">
      <div class="pill"><input type="email" name="email" required autocomplete="email" aria-label="Email" placeholder="Your email" value="${esc(pre ? decodeURIComponent(pre) : '')}"><button class="go" aria-label="Send me a link"><span></span></button></div>
      <details class="pw"><summary>Use a password instead</summary>
        <div class="pill"><input type="password" name="password" aria-label="Password" placeholder="Password" autocomplete="current-password" minlength="8"></div>
        <div class="row"><button type="button" class="ghost" data-act="pw-in">Sign in</button><button type="button" class="ghost" data-act="pw-up">Create account</button></div>
      </details>
      ${msg ? `<p class="gate-msg">${msg}</p>` : ''}
    </form>${foot}</div>`;
}

/* ---------- render ---------- */
/* Cosmic Creativity: the premium masterclass. Before: what it is, the price, the way in. After: welcome */
function cosmicPage() {
  setTheme('#F2C14E');
  const mine = S.owns.has('cosmic');
  return `<div class="cover cc-cover fade"><img src="img/cosmic.webp" alt="A hand with a brass compass draws a golden line that rises off the page into a galaxy"><div class="in">
    ${mine ? `<span class="tag">Cosmic Creativity · You’re in</span>
      <h1>Congratulations.</h1>
      <p class="cc-big">You’ve made an incredible investment in your future.</p>
      <p>Cosmic Creativity begins <b>${CC_START}</b>. Everything you need will be waiting for you right here.</p>`
    : `<span class="tag">Premium · 5-week workshop</span>
      <h1>Cosmic<br><em>Creativity</em></h1>
      <p class="cc-big">In five weeks, design a world-class experience for your product or service, with Mystic at your side.</p>
      <p>Think of something you love so much you can’t help telling people about it. That feeling didn’t happen by accident. Someone designed it.</p>
      <p>This is a hands-on workshop built around your own work. Each week, you’ll shape a new part of how people experience your work.</p>
      <p>What would it mean for your business if your work was as transformative as it could be?</p>
      <p class="cc-who">Taught by Mystic, who designed the user experience at a startup from its early days through its $1 billion acquisition.</p>
      <div class="cc-buy"><b>$25,000</b><a class="solid cc-go" href="${CC_BUY}" target="_blank" rel="noopener">Enroll</a></div>`}</div></div>`;
}
/* the love coach: the whole call, in a frame under the bar. It checks the account itself, and so does its server */
function lovePage() { setTheme('#ed248e'); return `<iframe class="love-frame" src="love/?in=meadow&v=1" title="Love coach" allow="autoplay"></iframe>`; }
addEventListener('message', e => { if (e.origin === location.origin && e.data && e.data.mm && e.data.love === 'close' && S.product === 'love') go('home'); });
function render() {
  cancelAnimationFrame(meadowRaf);
  if (!S.user) { app.innerHTML = auth(); meadowLife(); return; }
  const p = S.product;
  if (p !== 'strategy' && PRODUCTS[p]?.hidden && !has(p)) { S.product = 'home'; return render(); }   // a hidden product nobody switched on: there’s nothing to see
  const body = p === 'world' && isAdmin() ? world() : p === 'admin' && isAdmin() ? admin() : p === 'love' ? lovePage() : p === 'home' ? home() : p === 'strategy' ? strategyPage() : p === 'kumara' ? kumara() : p === 'cosmic' ? cosmicPage() : !has(p) ? locked(p) : p === 'mystic-method' ? course() : mlam();
  app.innerHTML = (S.as ? `<div class="asbar"><span>Viewing as ${esc(S.as)}</span><button data-act="view-exit">Back to admin</button></div>` : '') + top() + body;
  app.querySelectorAll('textarea').forEach(fit);
  if (p === 'home') { meadowLife(); kpPaint(); }
  document.documentElement.classList.toggle('on-love', p === 'love'); if (p === 'love') { const b = $('#switch'); if (b) document.documentElement.style.setProperty('--bar-h', b.getBoundingClientRect().bottom + 'px'); }
  paintAvatars();
}
const go = p => { S.product = p; S.view.day = null; S.view.kday = null; try { localStorage.setItem('mm-library-product', p); } catch (e) {} history.replaceState(null, '', '#' + p); render(); scrollTo(0, 0);
  if (PRODUCTS[p]?.beta) { if (!betaSeen()) betaNote(); } else if (p === 'home') preview(); };   // the course has its own note; home has the Meadow preview

function ask(title, body, yes, onYes) {
  dlg.innerHTML = `<h2>${title}</h2><p>${body}</p><div class="row"><button class="ghost" value="no">Cancel</button><button class="solid" value="yes">${yes}</button></div>`;
  dlg.querySelectorAll('button').forEach(b => b.onclick = () => { dlg.close(); if (b.value === 'yes') onYes(); });
  dlg.showModal();
}

/* ---------- the product menu ---------- */
function dmenu(open) {   // the desktop programs dropdown
  const d = $('#switch .dprog'); if (!d) return;
  open = open ?? !d.classList.contains('open'); d.classList.toggle('open', open); $('.dprog-btn', d).setAttribute('aria-expanded', open);
  if (open) ($('.dopt.on', d) || $('.dopt', d))?.focus({ preventScroll: true });
}
document.addEventListener('click', e => { if (!e.target.closest('.dprog')) dmenu(false); }, true);
document.addEventListener('keydown', e => { const d = $('#switch .dprog'); if (!d?.classList.contains('open')) return;
  if (e.key === 'Escape') { dmenu(false); $('.dprog-btn', d).focus(); }
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const o = [...d.querySelectorAll('.dopt')], i = o.indexOf(document.activeElement); o[(i + (e.key === 'ArrowDown' ? 1 : -1) + o.length) % o.length].focus(); } });
function menu(open) {
  const sw = $('#switch'); if (!sw) return;
  open = open ?? !sw.classList.contains('open');
  sw.classList.toggle('open', open); $('.cur', sw).setAttribute('aria-expanded', open);
  document.documentElement.classList.toggle('menu-open', open);
  if (open) document.documentElement.style.setProperty('--menu-h', ((window.visualViewport?.height || innerHeight) - sw.getBoundingClientRect().bottom) + 'px');   // fill the screen below the bar exactly   // the page behind stays still while the menu scrolls
  if (open) $('.opt.on', sw)?.focus({ preventScroll: true });
}
document.addEventListener('click', e => { if (!e.target.closest('#switch')) menu(false); }, true);
document.addEventListener('keydown', e => {
  const sw = $('#switch'); if (!sw?.classList.contains('open')) return;
  if (e.key === 'Escape') { menu(false); $('.cur', sw).focus(); }
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault();
    const o = [...sw.querySelectorAll('.opt')], i = o.indexOf(document.activeElement);
    o[(i + (e.key === 'ArrowDown' ? 1 : -1) + o.length) % o.length].focus(); }
});

/* tap outside a dialog to close it */
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

/* ---------- events ---------- */
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-act]'); if (!el || !el.dataset.act) return;
  const act = el.dataset.act, i = +el.dataset.i;
  if (act === 'again') return render2();
  if (act === 'menu') return menu();
  if (act === 'dmenu') return dmenu();
  if (act === 'kum-play') return kpPlay(!KP.on);
  /* from the Kumara sheet: close it, start Kūm at once (inside the tap, so phones allow the sound), and bring its card into view, lit up so they can see where it’s playing */
  if (act === 'kum-here') { kpPlay(true); dlg.close();
    const spot = () => { const c = $('#kumCard'); if (!c) return; kpPaint(); c.scrollIntoView({ behavior: 'smooth', block: 'center' }); c.classList.remove('kp-spot'); c.offsetWidth; c.classList.add('kp-spot'); setTimeout(() => c.classList.remove('kp-spot'), 4200); };
    if (S.product !== 'home') glide(() => { S.product = 'home'; S.view.day = null; S.view.kday = null; history.replaceState(null, '', '#home'); render(); scrollTo(0, 0); setTimeout(spot, 120); });
    else setTimeout(spot, 250);
    return; }
  if (act === 'mystica') return mysTalk();
  if (act === 'intro') return intro();
  if (act === 'feedback') { menu(false); return feedback(); }
  if (act === 'year-spot') { el.disabled = true; fetch(SB_URL + '/functions/v1/mystic-build', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SB_KEY }, body: JSON.stringify({ mode: 'interest', what: 'mystica', email: S.user?.email, fields: { traffic_source: 'meadow' } }) })
      .then(r => { if (!r.ok) throw 0; S.yearSpot = true; render(); }, () => { el.disabled = false; }).catch(() => { el.disabled = false; }); return; }
  if (act === 'updates') { menu(false); return updates(); }
  if (act === 'intro-done') return watched();
  if (act === 'intro-reset') { delete S.km.intro; store.saveProgress('kumara', S.km).catch(x => console.error(x)); dlg.close(); return render(); }
  if (act === 'close-dlg') return dlg.close();
  if (act === 'about') return about(el.dataset.k);
  if (act === 'avatar') return avatarEditor();
  if (act === 'kday') { const n = +el.dataset.n; const lk = el.querySelector('.klock');
    if (lk) { lk.classList.remove('nudge'); lk.offsetWidth; lk.classList.add('nudge'); }
    if (n === 1 && S.km.intro) return openDay1();
    if (!S.km.intro) setTimeout(() => ask('Start with the intro', 'Watch the intro to unlock Day 1. After that, a new day opens each day.', 'Watch the intro', intro), 350);
    else if (n > 1) setTimeout(() => S.km.d1done ? ask(`Day ${n} isn’t open yet`, 'A new day opens each day. It’s on its way.', 'Got it', () => {}) : ask(`Day ${n} isn’t open yet`, 'A new day opens each day. Begin with Day 1.', 'Go to Day 1', openDay1), 350);
    return; }
  if (act === 'product') { menu(false); if (dlg.open) dlg.close(); return go(el.dataset.p); }
  /* admins: their own account back to the beginning: course progress cleared, notes show again; programs and avatar stay */
  if (act === 'me-reset') return ask('Restart your courses?', 'Your progress in the courses goes back to the start, and the notes show again. Your programs and avatar stay as they are.', 'Restart', async () => {
    try { await Promise.all(['kumara', 'mystic-method'].map(k => store.saveProgress(k, {}))); } catch (e) { console.error(e); }
    try { ['mm-preview', 'mm-beta-shown', 'mm-as'].forEach(k => sessionStorage.removeItem(k)); ['mm-beta-kumara', 'mm-upd-seen', 'mm-library-product'].forEach(k => localStorage.removeItem(k)); } catch (e) {}
    location.replace(location.pathname + (DEMO ? '?demo' : '')); });
  if (act === 'account') return accountDlg();
  if (act.startsWith('g-')) return gAct(act, el);
  if (act === 'pw-in' || act === 'pw-up') {
    const f = $('#magic'), email = f.email.value.trim(), password = f.password.value;
    if (!email || password.length < 8) return render2('Enter your email and a password of at least 8 characters.');
    const { error } = act === 'pw-in' ? await client.auth.signInWithPassword({ email, password }) : await client.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + location.pathname, data: pendingWant() } });
    if (error) return render2(esc(error.message));
    if (act === 'pw-up') render2('We sent a link to ' + esc(email) + '. Tap it to confirm your account.', true);
    return; }
  if (act === 'path') { S.mm.path = el.dataset.path; S.mm.start = S.mm.start || dayStr(new Date()); saveMM(false); S.view.day = null; render(); scrollTo(0, 0); }
  if (act === 'switch') ask('Switch paths?', 'You can save progress for one project at a time. Switching clears what you’ve written so far' + (S.mm.finished ? '.' : ', and the days unlock one at a time again.'), 'Switch', () => {
    const fin = S.mm.finished, told = S.mm.told; S.mm = { finished: fin, told }; saveMM(false); S.view.day = null; render(); scrollTo(0, 0); });
  if (act === 'day') glide(() => { S.view.day = i; render(); scrollTo(0, 0); });
  if (act === 'home') glide(() => { S.view.day = null; render(); scrollTo(0, 0); });
  if (act === 'kcircle') { const k = +el.dataset.c; app.querySelectorAll('.k1-ring').forEach(g => g.classList.toggle('on', g === el)); app.querySelectorAll('.k1-circles .k1-i').forEach(d => d.classList.toggle('on', +d.dataset.c === k)); return; }
  if (['kopen', 'ksave', 'kedit', 'knew', 'kcancel', 'kdel'].includes(act)) { const E = kEntries(), last = E[E.length - 1], now = new Date().toISOString();
    const back = fresh => glide(() => { S.view.kform = null; S.view.kfresh = fresh; delete S.km.d1draft; render(); if (KP.m) kpPaint(); S.view.kfresh = null;
      const b = app.querySelector('.kf'); if (b) scrollTo(0, b.getBoundingClientRect().top + scrollY - 90); }, true);
    const save = () => { clearTimeout(kmT); store.saveProgress('kumara', S.km).catch(x => console.error(x)); };
    if (act === 'kopen' || act === 'knew' || act === 'kedit') return glide(() => { S.view.kform = act === 'kedit' ? 'edit' : 'new'; S.view.kgo = false; delete S.km.d1draft; render(); scrollTo(0, 0); }, true);
    if (act === 'kcancel') return back(false);
    if (act === 'kdel') return ask('Delete this entry?', E.length > 1 ? 'Your previous entry will take its place.' : 'This can’t be undone.', 'Delete', () => { E.pop(); delete S.km.d1draft; save();
      if (S.view.kform) return back(false); const b = app.querySelector('.kf'), t = document.createElement('div'); t.innerHTML = kDay1(); b?.replaceWith(t.querySelector('.kf')); });
    const d = kCollect(), t = x => x.trim(), entry = { head: t(d.head), look: t(d.look), feel: t(d.feel), goals: [...d.goals, d.cur].map(g => ({ r: t(g.r), l: t(g.l) })).filter(g => g.r).slice(0, 5) };
    if (!entry.head && !entry.look && !entry.feel && !entry.goals.length) { const x = app.querySelector('[data-f="head"]'); x.classList.remove('nudge'); x.offsetWidth; x.classList.add('nudge'); return x.focus(); }
    if (S.view.kform === 'edit' && last) Object.assign(last, entry, { edited: now }); else E.push({ at: now, ...entry });
    save(); return back(true); }
  if (act === 'khelp') { const k = el.dataset.k, nx = el.nextElementSibling;
    if (nx?.classList.contains('kh-pop')) return khClose(nx);
    const [tip, ex] = KHELP[k], p = document.createElement('div'); p.className = 'kh-pop';
    p.innerHTML = `<div class="kh-in"><p>${tip}</p><div class="kh-chips">${ex.map((x, i) => `<button type="button" data-act="kpick" style="--i:${i}">${x}</button>`).join('')}</div></div>`;
    el.after(p); el.setAttribute('aria-expanded', 'true'); p.offsetHeight; requestAnimationFrame(() => p.classList.add('open')); return; }
  if (act === 'kpick') { const pop = el.closest('.kh-pop'), btn = pop.previousElementSibling, f = btn.previousElementSibling.querySelector('textarea');
    el.classList.add('chosen'); f.value = el.textContent; fit(f); f.dispatchEvent(new Event('input', { bubbles: true })); setTimeout(() => khClose(pop), 220);
    f.classList.remove('kpicked'); f.offsetWidth; f.classList.add('kpicked'); return; }
  if (act === 'kgadd') { const r = app.querySelector('[data-cur][data-g="r"]'); if (!r.value.trim()) { r.classList.remove('nudge'); r.offsetWidth; r.classList.add('nudge'); return r.focus(); }
    const d = kCollect(); d.goals.push(d.cur); d.cur = {}; S.view.kgo = false; S.km.d1draft = d; kSwapGoals(d, 'added'); return; }
  if (act === 'kgmore') { S.view.kgo = true; const d = kCollect(); S.km.d1draft = d; kSwapGoals(d, 'more'); return; }
  if (act === 'kgdel') { const d = kCollect(); d.goals.splice(+el.dataset.i, 1); S.km.d1draft = d; kSwapGoals(d); return; }
  if (act === 'krl') { el.parentElement.classList.remove('hint'); const k = el.classList.contains('on') ? '' : el.dataset.s, pick = k ? el : null; app.querySelectorAll('.k1-rl button').forEach(x => { x.classList.toggle('on', x === pick); x.setAttribute('aria-selected', x === pick); }); app.querySelector('.k1-rl').classList.toggle('picked', !!k);
    app.querySelectorAll('.k1-rli .k1-i').forEach(d => d.classList.toggle('on', d.dataset.s === k)); return; }
  if (act === 'khome') glide(() => { S.view.kday = null; S.view.kform = null; render(); scrollTo(0, 0); }, true);
  if (act === 'kdone') { S.km.d1done = new Date().toISOString(); store.saveProgress('kumara', S.km).catch(x => console.error(x)); glide(() => { S.view.kday = null; render(); scrollTo(0, 0); flashDone(); }); }
  if (act === 'preview') { S.preview = !S.preview; render(); }
  if (act === 'done') { S.mm.done = S.mm.done || {}; S.mm.done[i + 1] = true; if (Object.keys(S.mm.done).length === 5) S.mm.finished = true; saveMM(false); S.view.day = null; render(); scrollTo(0, 0); }
  if (act === 'rate') { const n = +el.dataset.n; app.querySelectorAll('[data-act=rate]').forEach(b => { b.classList.toggle('on', +b.dataset.n <= n); b.setAttribute('aria-checked', String(+b.dataset.n === n)); }); $('#story').dataset.rating = n; }
  if (act === 'tc-grant') { const d = tcGet(), s = new Set(d.owns || []), k = el.dataset.p; s.has(k) ? s.delete(k) : s.add(k); d.owns = [...s]; tcPut(d); return render(); }
  if (act === 'tc-reset') return ask('Start fresh?', 'The test customer’s progress, answers and avatar are cleared. Their programs stay as they are.', 'Start fresh', () => { const d = tcGet(); tcPut({ owns: d.owns || [] });
    try { ['mm-preview', 'mm-beta-shown'].forEach(k => sessionStorage.removeItem(k)); ['mm-beta-kumara', 'mm-upd-seen'].forEach(k => localStorage.removeItem(k)); } catch (e) {}   // a first-timer again: the notes show again
    flash('The test customer is starting fresh.'); });
  if (act === 'view-as') return viewAs(true, el.dataset.uid ? S.people.find(x => x.user_id === el.dataset.uid) : null);
  if (act === 'view-exit') return viewAs(false);
  if (act === 'w-open') { S.wp = el.dataset.id; render(); return scrollTo(0, 0); }
  if (act === 'w-back') { const id = S.wp; S.wp = null; render(); requestAnimationFrame(() => app.querySelector(`[data-id="${id}"]`)?.scrollIntoView({ block: 'center' })); return; }
  if (act === 'w-filter') { const k = el.dataset.f, on = Array.isArray(S.wf) ? S.wf : []; S.wf = k === 'all' ? [] : on.includes(k) ? on.filter(x => x !== k) : [...on, k]; S.wlim = 60; return render(); }
  if (act === 'wp-open') { const k = S.wview?.key; S.wpx = S.wpx === k ? null : k; S.wpsel = null; S.wpab = false; return wCardOnly(); }
  if (act === 'wp-ab') { S.wpab = !S.wpab; return wCardOnly(); }
  if (act === 'wp-pick') { S.wpsel = S.wpsel === el.dataset.k ? null : el.dataset.k; return wCardOnly(); }
  if (act === 'wp-fresh') { const v = S.wview; if (v) wMake(v.key, v.label, true); return; }
  if (act === 'w-more') { S.wlim = (S.wlim || 60) + 100; return render(); }
  if (act === 'p-open') { const u = el.dataset.uid, o = S.openP || (S.openP = new Set()); o.has(u) ? o.delete(u) : o.add(u); if (S.mysStep?.uid === u) S.mysStep = null; return render(); }
  /* Mystica: each action opens a one-line question in place, with Back */
  if (act === 'mys-step') { S.mysStep = { uid: el.dataset.uid, k: el.dataset.k, n: el.dataset.k === 'give' ? 30 : 0 }; return render(); }
  if (act === 'mys-back') { S.mysStep = null; return render(); }
  if (act === 'mys-n') { S.mysStep = { ...S.mysStep, n: +el.dataset.n, own: false }; return render(); }
  if (act === 'mys-give' || act === 'mys-trial' || act === 'mys-zero') { const u = el.dataset.uid, n = S.mysStep?.n, label = el.textContent; el.disabled = true; el.textContent = 'One moment…';
    try { if (act === 'mys-give') await store.giveMinutes(u, n); else await store.mysticaReset(u, act === 'mys-trial', act === 'mys-zero');
      await loadMystica(); S.mysStep = null; render();
      flashAdmin(u, act === 'mys-give' ? `Done. Added ${n} minutes. They now have ${mins(mysLeft((S.mys || {})[u]))} with Mystica.` : act === 'mys-trial' ? 'Done. They can try Mystica for free again.' : 'Done. Their minutes are at 0.'); }
    catch (x) { const er = el.closest('.pm-ask')?.querySelector('[data-err]'); el.disabled = false; el.textContent = label;
      if (er) { er.textContent = 'That didn’t work: ' + (x.message || x); er.hidden = false; } else alert('That didn’t work: ' + (x.message || x)); }
    return; }
  if (act === 'p-delete') { const p = S.people.find(x => x.user_id === el.dataset.uid); if (p && canDelete(p)) deleteSheet(p); return; }
  if (act === 'grant') {
    const uid = el.dataset.uid, p = el.dataset.p, on = !el.classList.contains('on'); el.disabled = true;
    try { await store.grant(uid, p, on); const person = S.people.find(x => x.user_id === uid); person.products = on ? [...person.products, p] : person.products.filter(x => x !== p);
      if (uid === S.user.id) S.owns = await store.owns(); } catch (x) { alert('That didn’t save: ' + (x.message || x)); }
    render(); }
  if (act === 'role') {
    const uid = el.dataset.uid, person = S.people.find(x => x.user_id === uid), role = person.role === 'admin' ? 'member' : 'admin';
    ask(role === 'admin' ? 'Make an admin?' : 'Remove admin?', role === 'admin' ? `${esc(person.email)} will be able to switch products on and off for everyone.` : `${esc(person.email)} will go back to being a member.`, 'Yes', async () => {
      try { await store.setRole(uid, role); person.role = role; } catch (x) { alert('That didn’t save: ' + (x.message || x)); } render(); }); }
});
function flashAdmin(uid, msg) { const b = app.querySelector(`.pm-mys[data-uid="${uid}"]`); if (!b) return; const n = document.createElement('p'); n.className = 'pm-done'; n.textContent = msg; b.append(n); setTimeout(() => n.remove(), 4000); }
/* the custom minutes field: the question under it follows what they type, without redrawing the card (the keyboard stays up) */
app.addEventListener('input', e => { if (e.target.id !== 'w-q') return; S.wq = e.target.value; S.wlim = 60; const at = e.target.selectionStart; render(); const i = document.getElementById('w-q'); if (i) { i.focus(); i.setSelectionRange(at, at); } });
app.addEventListener('input', e => { const f = e.target.closest('[data-own]'); if (!f || !S.mysStep) return;
  f.value = f.value.replace(/\D/g, ''); const n = parseInt(f.value, 10) || 0, box = f.closest('.pm-ask');
  S.mysStep = { ...S.mysStep, n, own: true }; f.closest('.pm-own').classList.add('on');
  box.querySelectorAll('.pm-pick').forEach(b => { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); });
  box.querySelector('[data-q]').textContent = giveQ(n); const af = box.querySelector('[data-after]'); af.textContent = giveAfter(+af.dataset.left || 0, n); box.querySelector('[data-act="mys-give"]').disabled = !(n >= 1 && n <= 600); box.querySelector('[data-err]').hidden = true; });
app.addEventListener('mousedown', e => { if (e.target.closest('.pm-ask button') && document.activeElement?.matches('[data-own]')) e.preventDefault(); });   // tapping Give or Back while typing keeps the keyboard (forms on phones, rule 2)
function render2(msg, sent) { cancelAnimationFrame(meadowRaf); app.innerHTML = auth(msg, sent); meadowLife(); }

app.addEventListener('submit', async e => {
  e.preventDefault();
  if (e.target.id === 'magic') {
    const email = e.target.email.value.trim(), btn = e.target.querySelector('.go'); if (!email) return;
    btn.disabled = true; btn.classList.add('busy');
    const { error } = await client.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname, data: pendingWant() } });
    return error ? render2(esc(error.message)) : render2('We sent a link to ' + esc(email) + '. Tap it to come in. You can close this tab.', true); }
  if (e.target.id === 'story') {
    const f = e.target, err = $('#storyErr'), btn = f.querySelector('button[type=submit]');
    const row = { course: 'mystic-method-mini-course', path: S.mm.path || null, worked_on: (S.mm.name || '').slice(0, 500) || null,
      what_changed: smart(f.what_changed.value.trim()) || null, quote: smart(f.quote.value.trim()) || null, first_name: f.first_name.value.trim() || null,
      may_share: f.may_share.checked, rating: +f.dataset.rating || null };
    if (!row.what_changed && !row.quote && !row.rating) { err.textContent = 'Add a few words, or tap a star.'; return; }
    btn.disabled = true; btn.textContent = 'Sending…'; err.textContent = '';
    try { await store.story(row); S.mm.told = true; saveMM(false); render(); }
    catch (x) { btn.disabled = false; btn.textContent = 'Send'; err.textContent = 'That didn’t send. Please try again.'; } }
});
let tmr;
let kmT = 0;
/* Speak instead of type: a small mic in each Day 1 field. Tap, speak, and the words are added to what’s there; tap again to stop.
   Only where the browser can listen (Safari, Chrome). Follows patterns/forms-on-phones.md: it never moves focus, and tapping it
   doesn’t take the keyboard away from a field they’re typing in. */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const MIC = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>';
/* Each tap of a mic starts a fresh listener for that field, right inside the tap, and puts the cursor in the field
   (on an iPhone, listening into a field that isn’t focused sometimes shows nothing). Stop really stops. */
let session = null;
const STOP = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2.5" fill="currentColor"/></svg>';
const micSay = (s, msg) => { const w = s.btn.parentNode, h = w.querySelector('.kf-mhint'); h.textContent = msg; w.classList.add('note'); clearTimeout(s.noteT);
  s.noteT = setTimeout(() => { w.classList.remove('note'); setTimeout(() => { h.textContent = 'Start talking…'; }, 300); }, 4000); };
const MIC_ERR = { 'not-allowed': 'Microphone is off for this site', 'service-not-allowed': 'Speech is off in this browser', 'audio-capture': 'No microphone found', network: 'Needs a connection' };
const micUi = (s, on) => { if (!s) return; const w = s.btn.parentNode; w.classList.toggle('on', on); if (!on) w.classList.remove('heard');
  s.btn.innerHTML = on ? STOP : MIC; s.btn.setAttribute('aria-pressed', on); s.btn.setAttribute('aria-label', on ? 'Stop' : 'Speak your answer'); };
function micStop() { const s = session; if (!s) return; session = null; micUi(s, false); try { s.rec.stop(); } catch (e) {} }
function micStart(b) {
  const ta = b.parentNode.querySelector('textarea'), rec = new SR(), s = { btn: b, ta, rec, base: ta.value.replace(/\s+$/, '') };   /* what’s in the field now is kept; new words go after it */
  rec.lang = navigator.language || 'en-US'; rec.interimResults = true; rec.continuous = true;
  rec.onresult = ev => { if (session !== s) return;   /* a late result from a stopped listen never touches a field */
    let all = ''; for (let i = 0; i < ev.results.length; i++) all += ev.results[i][0].transcript;
    const said = all.trim(); if (!said) return; b.parentNode.classList.add('heard');   /* the hint steps back once their words arrive */
    const cap = !s.base || /[.!?]$/.test(s.base), t = cap ? said.charAt(0).toUpperCase() + said.slice(1) : said;   /* a capital only to start a sentence */
    ta.value = (s.base ? s.base + ' ' : '') + t; ta.dispatchEvent(new Event('input', { bubbles: true })); };
  rec.onerror = ev => { if (ev.error === 'aborted' || ev.error === 'no-speech') return; if (session === s) { session = null; micUi(s, false); }
    micSay(s, MIC_ERR[ev.error] || 'The mic stopped. Tap it again.'); if (window.mmTrack) window.mmTrack('day1_mic_error', { error: ev.error }); };
  rec.onend = () => { if (session === s) { session = null; micUi(s, false); } };   /* it stopped on its own (a long pause) */
  ta.focus({ preventScroll: true });
  try { rec.start(); session = s; micUi(s, true); }
  catch (x) { micSay(s, 'One moment, then tap again'); if (window.mmTrack) window.mmTrack('day1_mic_error', { error: 'start: ' + (x.name || x.message) }); } }
function addMics() { if (!SR) return;
  app.querySelectorAll('.kform textarea:not([data-mic])').forEach(ta => { ta.dataset.mic = '1';
    const w = document.createElement('span'); w.className = 'kf-mwrap'; ta.before(w); w.append(ta);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'kf-mic'; b.innerHTML = MIC; b.setAttribute('aria-label', 'Speak your answer'); b.setAttribute('aria-pressed', 'false');
    const h = document.createElement('span'); h.className = 'kf-mhint'; h.setAttribute('aria-live', 'polite'); h.textContent = 'Start talking…'; w.append(h, b); }); }
app.addEventListener('click', e => { const b = e.target.closest('.kf-mic'); if (!b) return; e.preventDefault(); e.stopPropagation();
  if (session?.btn === b) return micStop();
  if (session) { const old = session; session = null; micUi(old, false); try { old.rec.abort(); } catch (x) {} }   /* another field was listening: close it at once */
  micStart(b);
  if (window.mmTrack) window.mmTrack('day1_mic', { field: b.parentNode.querySelector('textarea').dataset.f || 'goal' }); });
document.addEventListener('visibilitychange', () => { if (document.hidden && session) { const s = session; session = null; micUi(s, false); try { s.rec.abort(); } catch (e) {} } });   /* leaving the browser ends the listen cleanly */   /* leaving the browser ends the listen cleanly */
new MutationObserver(() => { addMics(); if (session && !session.ta.isConnected) micStop(); }).observe(app, { childList: true, subtree: true });
app.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.kf-tap')) { e.preventDefault(); e.target.click(); } });
/* when a field in the form is tapped, it settles near the top of the screen with its label, clear of the keyboard */
app.addEventListener('focusout', () => setTimeout(() => { if (!document.activeElement?.closest?.('.kform')) document.body.classList.remove('kf-typing'); }, 400));
app.addEventListener('focusin', e => { const t = e.target; if (t.tagName !== 'TEXTAREA' || !t.closest('.kform')) return;
  document.body.classList.add('kf-typing');
  const box = t.closest('label') || t; setTimeout(() => { const top = box.getBoundingClientRect().top - (visualViewport?.offsetTop || 0);
    if (Math.abs(top - 96) > 24) scrollTo({ top: Math.max(0, scrollY + top - 96), behavior: calm.matches ? 'auto' : 'smooth' }); }, 320); });
app.addEventListener('input', e => {
  const t = e.target; if (!t.closest('.kform')) return;
  fit(t); S.km.d1draft = kCollect();
  clearTimeout(kmT); kmT = setTimeout(() => store.saveProgress('kumara', S.km).catch(x => console.error(x)), 700);
});
app.addEventListener('input', e => {
  const t = e.target; if (!t.matches('textarea[data-day]')) return;
  fit(t);
  S.mm.answers = S.mm.answers || {}; const a = S.mm.answers[t.dataset.day] = S.mm.answers[t.dataset.day] || {};
  a[t.dataset.n] = t.value; if (t.dataset.day === '1' && t.dataset.n === '0') S.mm.name = t.value.trim();
  saveMM(); clearTimeout(tmr); flash('Saved'); tmr = setTimeout(() => flash(''), 1500);
});
addEventListener('pagehide', () => { if (kmT) { clearTimeout(kmT); store.saveProgress('kumara', S.km); }
  if (saveT) { clearTimeout(saveT); store.saveProgress('mystic-method', S.mm); } });

/* ---------- start ---------- */
const BOOT = document.querySelector('.boot')?.outerHTML || '<p class="loading">Opening Mystic Meadow…</p>';
/* the demo’s sample strategy, as Mystica writes one (mystica-core, mode “strategy”) */
const DEMO_STRAT = { title: 'Booked out with people who light you up', line: 'A practice full of people you can truly help, found by being more yourself, not louder.', made: '2026-12-18T18:00:00Z',
  you: { now: 'You’re posting most days and it feels like shouting into the wind. Clients come, but mostly by luck, and you never know who’s next.', want: 'A full calendar of people who already trust you before the first call, and mornings free to write.', why: 'You want your work to feel like you again, not like chasing.', feel: 'Calm. Like you can finally exhale.' },
  them: { name: 'Dana', now: 'Dana is 48, successful on paper, and quietly sure she’s missed her moment.', want: 'To start the thing she’s been dreaming about, without blowing up her life.', why: 'Proof that it isn’t too late for her.', feel: 'Brave, and a little giddy.' },
  insight: 'You don’t need more content. You need to tell Dana the truth you wish someone had told you at 48.', commit: 'Write one honest post a week, to Dana.', remember: 'You don’t need to know how yet.',
  ways: ['A small circle for women starting over', 'A podcast of second acts', 'A weekend retreat'], next: 'Visualize the path could show you which of these feels most like you.' };
async function enter(user) {
  S.user = user;
  if (location.hash.includes('access_token')) history.replaceState(null, '', location.pathname);
  if (!app.querySelector('.boot')) app.innerHTML = BOOT;  // the dusk loading screen from index.html, kept until the Meadow draws
  try { await store.claim?.().catch(e => console.error(e));
    [S.role, S.owns, S.mm, S.km, S.avatar] = await Promise.all([store.role(), store.owns(), store.progress('mystic-method'), store.progress('kumara'), store.avatar().catch(() => null), loadGoals()]);
    if (S.role === 'admin' && !DEMO) try { localStorage.setItem('mm-me', '1'); } catch (e) {}
    if (S.role === 'admin') setTimeout(verNote, 900);   // admins see a new version announce itself, the same card as the app’s   // Mystic’s own browser: his visits are marked as his (me:true) in the app and Mystica’s page
    if (DEMO) { const m = (location.search.match(/[?&]mystica=(strat|paused|both|expired|free|new)/) || [])[1];   // ?demo&mystica=…: Mystica as someone at each place with her
      /* strat: a strategy, minutes used up (the trial is over) · paused: paid minutes left, no strategy · both: a strategy and paid minutes left
         expired: played and used the free minutes, no strategy · free: free minutes left on this phone · new (or nothing): never met her */
      S.strats = m === 'strat' ? [{ strategy: DEMO_STRAT, session: { won: true, left: 0, cap: 1680, paidId: 'demo' } }] : m === 'both' ? [{ strategy: DEMO_STRAT, session: { won: true, left: 720, cap: 1680, paidId: 'demo' } }]
        : m === 'paused' ? [{ session: { left: 720, paidId: 'demo' } }] : [];
      S.demoLocal = m === 'expired' ? { won: true, left: 0, cap: 180, fname: 'Mystic', snap: { title: 'Booked out with people who light you up' } }
        : m === 'free' ? { won: true, left: 140, cap: 180, fname: 'Mystic', snap: { title: 'Booked out with people who light you up' } } : m === 'strat' || m === 'both' ? { fname: 'Mystic' } : null;
      if (/[?&]vip\b/.test(location.search)) S.strats.push({ visit: 'vip-demo', strategy: { title: 'A year of being seen', line: 'A sample goals report, for the demo.', made: new Date().toISOString(),
        goals: ['My new program is full of people it’s right for', 'I post three videos a week', 'I host a live workshop every month'], you: { now: 'A sample of where they are.', want: 'A sample of where they’re going.' } } }); }
    if (!DEMO && client) S.strats = (await client.from('mystica_strategies').select('visit,strategy,session,updated_at').order('updated_at', { ascending: false }).limit(10).then(r => r.data, () => null)) || []; }
  catch (e) { console.error(e); app.innerHTML = '<p class="loading">Couldn’t open your library. Please refresh.</p>'; return; }
  try { let w = null; try { w = localStorage.getItem('mm-want-pending'); } catch (e) {} w = w || S.user?.user_metadata?.want_2027 || null; if (w) { if (!S.km.want) { S.km.want = w;
      await store.saveProgress('kumara', S.km); } localStorage.removeItem('mm-want-pending'); } } catch (e) { console.error(e); showCheck('save failed: ' + (e.message || e)); }   /* never over an answer already in their account */
  showCheck('signed in');
  let p = location.hash.slice(1);
  try { const f = (location.search.match(/[?&]for=([^&]+)/) || [])[1] || localStorage.getItem('mm-gate-for'); if (!PRODUCTS[p] && (PRODUCTS[f] || f === 'strategy') && f !== 'kumara') p = f; localStorage.removeItem('mm-gate-for'); } catch (e) {}   // they came for something: open it
  if (location.search) history.replaceState(null, '', location.pathname + (PRODUCTS[p] || p === 'strategy' ? '#' + p : ''));
  S.product = PRODUCTS[p] || ((p === 'admin' || p === 'world') && isAdmin()) || p === 'strategy' ? p : 'home';
  if (EMBED) return openEmbed();
  render(); if (PRODUCTS[S.product]?.beta && !betaSeen()) betaNote(); else preview();
  try { if (sessionStorage.getItem('mm-as') && isAdmin()) viewAs(true); } catch (e) {}
}
/* inside the app: just the sheet, over the app; closing it tells the app */
function openEmbed() {
  app.innerHTML = '';
  dlg.addEventListener('close', () => setTimeout(() => { if (!dlg.open) toApp({ close: true }); }, 0));
  if (EMBED === 'feedback') { feedback('insight', false, 'app'); toApp({ ready: true }); return; }
  const show = () => { sheet('<small class="sh-k" style="--pc:#7fe0c8">You</small><h2>Your <em>avatar</em></h2><div class="avhost"></div>', 'av-in');
    mountAvatar(dlg.querySelector('.avhost'), { onDone: saved => { if (saved) toApp({ avatar: S.avatar || null }); dlg.close(); } }).then(() => toApp({ ready: true })); };
  /* ?pre: the app loads this while its menu is open, so the maker is warm; it opens the moment the app asks */
  if (!/[?&]pre\b/.test(location.search)) return show();
  Promise.all([loadAv(), loadKit()]).then(() => toApp({ warm: true }));
  let shown = false; addEventListener('message', e => { if (!shown && e.origin === location.origin && e.data && e.data.mm && e.data.show) { shown = true; show(); } });
}
/* the home note, once per visit */
function preview() {
  try { if (sessionStorage.getItem('mm-preview')) return; sessionStorage.setItem('mm-preview', '1'); } catch (e) {}
  if (dlg.open) return;
  noteSheet('meadow', ['Preview', '#FFB36B'], 'This is a preview.', '<p>Mystic Meadow is still in testing. I’ll let you know when it’s finished.</p>', 'Got it');
}
/* the Kumara story by itself (the app shows it in a frame). It ends with a next step that fits where it was opened from:
   ?end=welcome (the app’s welcome) or ?end=app (inside the app). Anyone can watch it, signed in or not */
const STORY_ENDS = { welcome: ['Start from being', ''], app: ['Back to my lake', ''], journey: ['Begin the journey', ''] };
function parentTrack() {
  let st = { p: true, t: 0, r: 0, d: 0 }, at = performance.now(), vol = 0, id = 0; const wait = {};
  const to = (() => { try { return new URL(document.referrer).origin; } catch (e) { return ''; } })();
  const send = au => { if (MM_HOSTS.includes(to)) parent.postMessage({ mm: 1, au }, to); };
  addEventListener('message', e => { if (e.source !== parent || !MM_HOSTS.includes(e.origin) || !e.data || !e.data.mmAu) return;
    st = e.data.mmAu; at = performance.now();
    if (e.data.ok && wait[e.data.ok]) { wait[e.data.ok][0](); delete wait[e.data.ok]; }
    if (e.data.no && wait[e.data.no]) { wait[e.data.no][1](new Error('blocked')); delete wait[e.data.no]; } });
  return {
    preload: 'auto', _taken: true,
    get paused() { return st.p; }, get readyState() { return st.r; }, get duration() { return st.d; },
    get currentTime() { return st.t + (st.p ? 0 : (performance.now() - at) / 1000); },
    set currentTime(v) { st = Object.assign({}, st, { t: v }); at = performance.now(); send({ seek: v }); },
    get volume() { return vol; }, set volume(v) { const was = vol; vol = v; if (Math.abs(v - was) > .01 || v === 0 || v === 1) send({ vol: v }); },
    play() { const k = ++id; st = Object.assign({}, st, { p: false }); at = performance.now(); send({ cmd: 'play', id: k });
      return new Promise((ok, no) => { wait[k] = [ok, no]; setTimeout(() => { if (wait[k]) { delete wait[k]; no(new Error('no answer')); } }, 2000); }); },
    pause() { st = Object.assign({}, st, { p: true, t: this.currentTime }); send({ cmd: 'pause' }); },
    addEventListener() {}, removeEventListener() {}
  };
}
function storyEmbed() {
  document.documentElement.classList.add('embed-story');
  const end = (location.search.match(/[?&]end=([a-z-]+)/) || [])[1] || '', [label, note] = STORY_ENDS[end] || ['Close', ''];
  /* the app starts the story’s track inside the tap that opened this frame (phones allow sound only there): take that same element */
  let music = null; try { music = parent !== window && parent.__mmStoryMusic; if (music) music._taken = true; } catch (e) { music = null; }
  /* on midlife-mystic.com the page (another site) starts the track in the tap and plays it for this frame: drive it through messages */
  if (!music && /[?&]snd=parent\b/.test(location.search) && parent !== window) music = parentTrack();
  if (!music) music = new Audio(STORY_MIX); music.volume = 0;
  const go = autoplay => import('/learn/story.js?v=46').then(m => {
    window.__story = m.openStory({ autoplay, music, gain: null, mixed: true,
      onBegin: () => toApp({ story: 'begin' }), onClose: () => toApp({ close: true }), onDone: () => note });
    const b = document.querySelector('.st-begin'); if (b) b.textContent = label;
    /* when the frame may not play sound by itself (iPhones), the whole picture is one big play button that carries on from the card they tapped */
    const st = document.querySelector('.st-start'), big = st && st.querySelector('.st-big');
    if (st && big) { st.classList.add('st-tap'); const s = st.querySelector('small'); if (s) s.textContent = 'Tap to begin';
      st.addEventListener('click', e => { if (!big.contains(e.target)) big.click(); }); }
    toApp({ ready: true }); }).catch(e => { console.error(e); toApp({ close: true }); });
  /* it starts at once if this frame may play sound; otherwise it waits on that one tap (also when the sound is slow to come, so they’re never left on a black frame) */
  let opened = false; const open = ok => { if (!opened) { opened = true; go(ok); } };
  const tryPlay = music.play();
  if (!tryPlay || !tryPlay.then) open(true);
  else { const slow = setTimeout(() => open(false), 2500); tryPlay.then(() => { clearTimeout(slow); open(true); }, () => { clearTimeout(slow); open(false); }); }
}
if (EMBED === 'story') storyEmbed();
else if (DEMO) store.me().then(enter);
else {
  client = supabase.createClient(SB_URL, SB_KEY, { auth: { flowType: 'implicit', persistSession: true, detectSessionInUrl: true } });
  client.auth.onAuthStateChange((_e, session) => setTimeout(() => {
    if (!session) { S.user = null; if (EMBED) return toApp({ close: true }); render(); showCheck('signed out'); return; }
    if (S.user?.id !== session.user.id) enter(session.user);
  }, 0));
}
})();
