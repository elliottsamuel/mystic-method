/* What’s new (stage/news): a small quiet chip, “v0.6 · what’s new”, placed where the page puts <span data-news></span>.
   It reads the version and notes from one place, the stage drawer’s script tag (data-version, data-notes), so every future
   version just works. A note is ["v0.6", "One line"] or ["v0.6", "One line", ["A change", "Another change"]].
   - It shows once per new version (localStorage 'news:' + path), already in place when the page draws: it never slides in.
   - Tap it: a short, calm list of what changed in this version, with Done. After that it’s gone until the next version.
   - Quiet by design: hairline, small type, no colour. Style hooks: .news-chip, .news-sheet (news.css). */
(function () {
  const src = document.querySelector('script[data-notes][data-version]');
  const slot = document.querySelector('[data-news]');
  if (!src || !slot) return;
  let notes = []; try { notes = JSON.parse(src.dataset.notes) || []; } catch (e) { return; }
  const version = src.dataset.version, note = notes.find(n => n[0] === version);
  if (!note) return;
  const KEY = 'news:' + location.pathname.replace(/\/+$/, '');
  let seen = null; try { seen = localStorage.getItem(KEY); } catch (e) {}
  const force = /[?&]news=1\b/.test(location.search);
  if (seen === version && !force) return;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const chip = document.createElement('button');
  chip.type = 'button'; chip.className = 'news-chip on';
  chip.innerHTML = `${esc(version)} · what’s new`;
  chip.setAttribute('aria-haspopup', 'dialog');
  slot.appendChild(chip);
  const mark = () => { try { localStorage.setItem(KEY, version); } catch (e) {} };
  let sheet = null, back = null;
  function open() {
    const items = Array.isArray(note[2]) && note[2].length ? note[2] : [];
    sheet = document.createElement('div');
    sheet.className = 'news-sheet'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-labelledby', 'news-h');
    sheet.innerHTML = `<div class="news-scrim" data-news-close></div><div class="news-card">
      <p class="news-eye">${esc(src.dataset.project || '')} ${esc(version)}</p><h2 id="news-h">What’s new</h2>
      <p class="news-line">${esc(note[1])}</p>
      ${items.length ? `<ul class="news-list">${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>` : ''}
      <button type="button" class="news-done" data-news-close>Done</button></div>`;
    document.body.appendChild(sheet);
    document.documentElement.classList.add('news-open');
    back = document.activeElement;
    requestAnimationFrame(() => requestAnimationFrame(() => sheet.classList.add('in')));
    sheet.querySelector('.news-done').focus({ preventScroll: true });
    document.addEventListener('keydown', key, true);
    mark();
  }
  function close() {
    if (!sheet) return;
    const s = sheet; sheet = null;
    s.classList.remove('in'); document.documentElement.classList.remove('news-open');
    document.removeEventListener('keydown', key, true);
    setTimeout(() => s.remove(), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 260);
    chip.classList.remove('on'); chip.remove();
    if (back && back.focus && document.contains(back)) try { back.focus({ preventScroll: true }); } catch (e) {}
  }
  function key(e) { if (e.key === 'Escape') { e.preventDefault(); close(); } }
  chip.addEventListener('click', open);
  document.addEventListener('click', e => { if (sheet && e.target.closest('[data-news-close]')) close(); });
})();
