// Work carousel: arrow buttons + progress dots on a native scroll-snap row.
(function () {
  const track = document.querySelector('[data-carousel-track]');
  if (!track) return;

  const prev = document.querySelector('[data-carousel="prev"]');
  const next = document.querySelector('[data-carousel="next"]');
  const dotsWrap = document.querySelector('[data-carousel-dots]');
  const items = Array.from(track.children);

  const dots = items.map(() => {
    const d = document.createElement('span');
    dotsWrap.appendChild(d);
    return d;
  });

  const step = () => {
    const first = items[0].getBoundingClientRect();
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return first.width + gap;
  };

  const update = () => {
    const max = track.scrollWidth - track.clientWidth;
    const index = Math.round(track.scrollLeft / step());
    const atEnd = track.scrollLeft >= max - 4;
    dots.forEach((d, i) => d.classList.toggle('is-active', atEnd ? i === dots.length - 1 : i === index));
    if (prev) prev.disabled = track.scrollLeft <= 4;
    if (next) next.disabled = atEnd;
  };

  prev && prev.addEventListener('click', () => track.scrollBy({ left: -step() }));
  next && next.addEventListener('click', () => track.scrollBy({ left: step() }));
  track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  window.addEventListener('resize', update);
  update();
})();

// Footer year
document.querySelectorAll('[data-year]').forEach((el) => {
  el.textContent = new Date().getFullYear();
});
