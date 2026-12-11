// Each row contains three identical sets. Move by one complete set, including
// its trailing gap, so wrapping never reveals a seam or depends on page scroll.
export function startProjectMarquee(section, rows) {
  if (!section) return;
  const mobile = window.matchMedia('(max-width: 767px)');
  let frame = 0;
  let previous = 0;
  let visible = false;
  let phase = 0;
  let periods = [];

  function measure() {
    periods = rows.map(row => row
      ? (row.scrollWidth + parseFloat(getComputedStyle(row).columnGap || 0)) / 3
      : 0);
  }
  function render(now) {
    const elapsed = previous ? Math.min((now - previous) / 1000, 0.05) : 0;
    previous = now;
    // Keep a constant pixel speed at every breakpoint, with a faster mobile pace.
    phase += elapsed * (mobile.matches ? 58 : 38);
    rows.forEach((row, index) => {
      const period = periods[index];
      if (!row || !period) return;
      const offset = phase % period;
      row.style.transform = `translate3d(${index % 2 ? -period + offset : -offset}px,0,0)`;
    });
    frame = requestAnimationFrame(render);
  }
  function sync() {
    cancelAnimationFrame(frame);
    previous = 0;
    if (visible && !document.hidden) frame = requestAnimationFrame(render);
  }
  const resize = new ResizeObserver(measure);
  rows.forEach(row => row && resize.observe(row));
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }, { rootMargin: '100px' });
  intersection.observe(section);
  document.addEventListener('visibilitychange', sync);
  measure();
  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    intersection.disconnect();
    document.removeEventListener('visibilitychange', sync);
  };
}
