const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const desktopDesk = window.matchMedia('(min-width: 821px)');

/* ---------- The desk: drag anything, "Tidy up" puts it back ---------- */
(function desk() {
  const desk = document.querySelector('[data-desk]');
  if (!desk) return;
  const items = [...desk.querySelectorAll('[data-drag]')];
  let z = 10;

  items.forEach((item) => {
    let startX = 0, startY = 0, baseX = 0, baseY = 0, moved = false, active = false;

    item.addEventListener('pointerdown', (e) => {
      if (!desktopDesk.matches || e.button !== 0) return;
      // Let buttons and links inside a card work normally
      if (e.target.closest('.btn, button') && e.target.closest('.btn, button') !== item) return;
      active = true; moved = false;
      startX = e.clientX; startY = e.clientY;
      baseX = parseFloat(item.style.getPropertyValue('--dx')) || 0;
      baseY = parseFloat(item.style.getPropertyValue('--dy')) || 0;
      item.setPointerCapture(e.pointerId);
      item.style.zIndex = ++z;
      desk.classList.remove('is-tidying');
    });

    item.addEventListener('pointermove', (e) => {
      if (!active) return;
      const dx = e.clientX - startX, dy = e.clientY - startY;
      if (!moved && Math.hypot(dx, dy) < 4) return;
      moved = true;
      item.classList.add('is-dragging');
      item.style.setProperty('--dx', `${baseX + dx}px`);
      item.style.setProperty('--dy', `${baseY + dy}px`);
    });

    const end = () => { active = false; item.classList.remove('is-dragging'); };
    item.addEventListener('pointerup', end);
    item.addEventListener('pointercancel', end);

    // A drag on a link-card should not open the link
    item.addEventListener('click', (e) => { if (moved) { e.preventDefault(); moved = false; } }, true);

    // Keyboard: focus an item and move it with the arrow keys
    if (!item.matches('a, button')) item.tabIndex = 0;
    item.addEventListener('keydown', (e) => {
      if (!desktopDesk.matches || e.target !== item) return;
      const step = e.shiftKey ? 40 : 12;
      const map = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      if (!map[e.key]) return;
      e.preventDefault();
      const x = (parseFloat(item.style.getPropertyValue('--dx')) || 0) + map[e.key][0];
      const y = (parseFloat(item.style.getPropertyValue('--dy')) || 0) + map[e.key][1];
      item.style.setProperty('--dx', `${x}px`);
      item.style.setProperty('--dy', `${y}px`);
    });
  });

  const tidy = desk.querySelector('[data-tidy]');
  tidy && tidy.addEventListener('click', () => {
    desk.classList.add('is-tidying');
    items.forEach((item) => {
      item.style.setProperty('--dx', '0px');
      item.style.setProperty('--dy', '0px');
    });
    setTimeout(() => desk.classList.remove('is-tidying'), 800);
  });
})();

/* ---------- Ticker: one word at a time ---------- */
(function ticker() {
  const wrap = document.querySelector('[data-ticker]');
  if (!wrap) return;
  const words = [...wrap.children];
  let i = 0;
  words[0].classList.add('is-in');
  if (reduceMotion) return;
  setInterval(() => {
    const cur = words[i];
    i = (i + 1) % words.length;
    const next = words[i];
    cur.classList.remove('is-in');
    cur.classList.add('is-out');
    next.classList.remove('is-out');
    next.classList.add('is-in');
    // Once it has rolled out of view, move it back below without animating,
    // so a word never travels back down through the window.
    setTimeout(() => {
      cur.classList.add('is-reset');
      cur.classList.remove('is-out');
      void cur.offsetHeight;
      cur.classList.remove('is-reset');
    }, 800);
  }, 2000);
})();

/* ---------- Work: filters + cursor preview ---------- */
(function work() {
  const list = document.querySelector('[data-index]');
  if (!list) return;
  const rows = [...list.children];
  const filters = [...document.querySelectorAll('[data-filter]')];
  const count = document.querySelector('[data-count]');

  filters.forEach((btn) => btn.addEventListener('click', () => {
    const f = btn.dataset.filter;
    filters.forEach((b) => {
      b.classList.toggle('is-active', b === btn);
      b.setAttribute('aria-pressed', b === btn);
    });
    let shown = 0;
    rows.forEach((row) => {
      const show = f === 'all' || row.dataset.tags.split(' ').includes(f);
      row.hidden = !show;
      if (show) shown++;
    });
    if (count) count.textContent = shown;
  }));

  const preview = document.querySelector('[data-preview]');
  if (!preview || !window.matchMedia('(hover: hover)').matches) return;
  const mock = preview.querySelector('.mock');
  let img = null;

  rows.forEach((row) => {
    row.addEventListener('mouseenter', () => {
      preview.style.setProperty('--tone', getComputedStyle(row).getPropertyValue('--tone'));
      if (row.dataset.img) {
        if (!img) { img = document.createElement('img'); img.alt = ''; preview.appendChild(img); }
        img.src = row.dataset.img; img.hidden = false; mock.style.display = 'none';
      } else {
        if (img) img.hidden = true;
        mock.style.display = '';
      }
      preview.classList.add('is-on');
    });
    row.addEventListener('mouseleave', () => preview.classList.remove('is-on'));
  });

  let x = 0, y = 0, px = 0, py = 0, raf = null;
  const follow = () => {
    px += (x - px) * (reduceMotion ? 1 : 0.18);
    py += (y - py) * (reduceMotion ? 1 : 0.18);
    preview.style.left = `${px + 200}px`;
    preview.style.top = `${py}px`;
    raf = Math.abs(x - px) + Math.abs(y - py) > 0.5 ? requestAnimationFrame(follow) : null;
  };
  list.addEventListener('mousemove', (e) => {
    x = e.clientX; y = e.clientY;
    if (!raf) raf = requestAnimationFrame(follow);
  });
})();

/* ---------- Nav: highlight the section in view ---------- */
(function navSpy() {
  const links = [...document.querySelectorAll('.pillnav a[href^="#"]')];
  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if (!('IntersectionObserver' in window) || !sections.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => a.classList.toggle('is-current', a.getAttribute('href') === `#${en.target.id}`));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach((s) => io.observe(s));
})();

document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

/* Topbar: solid background once the page scrolls, so text never overlaps */
(() => {
  const bar = document.querySelector('.topbar');
  if (!bar) return;
  const update = () => bar.classList.toggle('is-scrolled', window.scrollY > 8);
  update();
  window.addEventListener('scroll', update, { passive: true });
})();

// Respect reduced motion: stop autoplaying videos and show controls instead
if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll('video[autoplay]').forEach(v => { v.removeAttribute('autoplay'); v.pause(); v.controls = true; });
}
