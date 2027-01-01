/* Mystic’s player: one module, skinned for each place it lives (player.css).
   MysticPlayer.mount(el, { tracks: [{ title, by, src }], skin: 'pill', label: 'Music', artwork: [{ src, sizes, type }] })
   → { play(), pause(), toggle(), next(), prev(), go(i), audio, get index(), get playing(), on(event, fn) }
   Events: 'play', 'pause', 'track' (detail: { index, track }).
   Never autoplays: music starts only from a tap. Plays the tracks in order, then starts over.
   The phone’s lock screen and headphones get next and previous (Media Session). */
(function () {
  const ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.2-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1.2"/><rect x="13.5" y="5" width="4" height="14" rx="1.2"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6.2v11.6a.8.8 0 0 0 1.2.7l8.6-5.8a.8.8 0 0 0 0-1.4L6.2 5.5a.8.8 0 0 0-1.2.7z"/><rect x="16.5" y="5.5" width="2.5" height="13" rx="1"/></svg>'
  };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function mount(el, opts) {
    opts = opts || {};
    const tracks = (opts.tracks || []).filter(t => t && t.src);
    const skin = opts.skin || 'pill';
    const label = opts.label || 'Music';
    const audio = new Audio();
    audio.preload = 'none';
    let i = 0, started = false;
    const subs = {};
    const emit = (n, d) => (subs[n] || []).forEach(f => { try { f(d); } catch (_) {} });

    el.classList.add('mp', 'mp--' + skin);
    el.innerHTML =
      `<button type="button" class="mp-toggle" aria-label="Play ${esc(label.toLowerCase())}">` +
        `<span class="mp-icon">${ICON.play}</span>` +
        `<span class="mp-text"><span class="mp-title">${esc(label)}</span></span>` +
        `<span class="mp-bars" aria-hidden="true"><i></i><i></i><i></i></span>` +
      `</button>` +
      `<button type="button" class="mp-next" aria-label="Next track">${ICON.next}</button>`;
    const btn = el.querySelector('.mp-toggle'), icon = el.querySelector('.mp-icon'), title = el.querySelector('.mp-title'), nextBtn = el.querySelector('.mp-next');

    function paint() {
      const on = !audio.paused;
      el.classList.toggle('mp-on', on);
      el.classList.toggle('mp-started', started);
      icon.innerHTML = on ? ICON.pause : ICON.play;
      const t = tracks[i];
      title.textContent = started && t ? t.title : label;
      btn.setAttribute('aria-label', (on ? 'Pause ' : 'Play ') + (started && t ? t.title : label.toLowerCase()));
      el.dataset.index = String(i);
    }
    function meta() {
      if (!('mediaSession' in navigator) || !window.MediaMetadata) return;
      const t = tracks[i];
      try { navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: t.by || 'Mystic', album: opts.album || '', artwork: t.artwork || opts.artwork || [] }); } catch (_) {}
    }
    function load(n) {
      i = (n + tracks.length) % tracks.length;
      audio.src = tracks[i].src;
      meta();
      emit('track', { index: i, track: tracks[i] });
      paint();
    }
    function play() {
      if (!tracks.length) return Promise.resolve();
      if (!started) { started = true; load(i); }
      const p = audio.play();
      return p && p.catch ? p.catch(() => paint()) : Promise.resolve();
    }
    function pause() { audio.pause(); }
    function toggle() { return audio.paused ? play() : (pause(), Promise.resolve()); }
    function go(n) { started = true; load(n); return play(); }
    const next = () => go(i + 1), prev = () => (audio.currentTime > 3 ? (audio.currentTime = 0, play()) : go(i - 1));

    audio.addEventListener('play', () => { paint(); emit('play', { index: i }); });
    audio.addEventListener('pause', () => { paint(); emit('pause', { index: i }); });
    audio.addEventListener('ended', next);   // in order, then round again
    audio.addEventListener('error', () => { if (started && tracks.length > 1) setTimeout(next, 400); });   // a track that won’t load is skipped, not stuck on

    btn.addEventListener('click', toggle);
    nextBtn.addEventListener('click', next);
    if ('mediaSession' in navigator) {
      const ms = navigator.mediaSession, set = (a, f) => { try { ms.setActionHandler(a, f); } catch (_) {} };
      set('play', play); set('pause', pause); set('nexttrack', next); set('previoustrack', prev);
    }
    paint();
    const api = { play, pause, toggle, next, prev, go, audio, on(n, f) { (subs[n] = subs[n] || []).push(f); return api; },
      get index() { return i; }, get playing() { return !audio.paused; }, get tracks() { return tracks.slice(); } };
    el.mp = api;
    return api;
  }

  window.MysticPlayer = { mount };
})();
