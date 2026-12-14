// Scroll-driven film strips. Three identical sets allow a seamless wrap;
// frames are requested only after scroll/resize, never while the page is idle.
export function startProjectMarquee(section, rows) {
  if (!section) return;
  const mobile = window.matchMedia('(max-width: 767px)');
  let frame = 0;
  let visible = false;
  let periods = [];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  function measure() {
    periods = rows.map(row => row
      ? (row.scrollWidth + parseFloat(getComputedStyle(row).columnGap || 0)) / 3
      : 0);
    schedule();
  }
  function render() {
    frame = 0;
    const distance = (innerHeight - section.getBoundingClientRect().top) * (mobile.matches ? 0.55 : 0.35);
    rows.forEach((row, index) => {
      const period = periods[index];
      if (!row || !period) return;
      const offset = ((distance + index * period * 0.17) % period + period) % period;
      row.style.transform = `translate3d(${(index % 2 ? -offset : -period + offset).toFixed(2)}px,0,0)`;
    });
  }
  function schedule() {
    if (visible && !document.hidden && !reduced.matches && !frame) frame = requestAnimationFrame(render);
  }
  const resize = new ResizeObserver(measure);
  rows.forEach(row => row && resize.observe(row));
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) schedule();
    else { cancelAnimationFrame(frame); frame = 0; }
  });
  intersection.observe(section);
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  document.addEventListener('visibilitychange', schedule);
  measure();
  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    intersection.disconnect();
    removeEventListener('scroll', schedule);
    removeEventListener('resize', schedule);
    document.removeEventListener('visibilitychange', schedule);
  };
}

// Decorative loops below the fold should not keep rendering while another
// section is on screen. Resume at the same position when they become visible.
export function pauseOffscreenAnimations() {
  const tracks = [...document.querySelectorAll('.tools-track')];
  const visibility = new WeakMap();
  function sync() {
    tracks.forEach(track => {
      track.style.animationPlayState = visibility.get(track) && !document.hidden ? '' : 'paused';
    });
  }
  tracks.forEach(track => { track.style.animationPlayState = 'paused'; });
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      visibility.set(entry.target.querySelector('.tools-track'), entry.isIntersecting);
    });
    sync();
  });
  tracks.forEach(track => observer.observe(track.closest('.tools-marquee')));
  document.addEventListener('visibilitychange', sync);
  return () => {
    observer.disconnect();
    document.removeEventListener('visibilitychange', sync);
    tracks.forEach(track => { track.style.animationPlayState = ''; });
  };
}
