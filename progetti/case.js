const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const canvas = document.querySelector('.summit canvas');
const context = canvas.getContext('2d');

// Draw the project’s background once per canvas size, outside the scroll loop.
function drawRelief() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const ratio = Math.min(2, devicePixelRatio);
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  context.scale(ratio, ratio);
  const pattern = document.body.dataset.wave || 'ridge';
  const density = width < 768 ? 32 : 58;
  const ridge = (u, center, span) => Math.max(0, 1 - Math.abs(u - center) / span);
  for (let row = 0; row < density; row++) {
    const t = row / density;
    const phase = t * 4;
    const profiles = {
      pulse: (u, d) => Math.cos(41 * u + phase) * Math.exp(-65 * (d - .14) ** 2) * .17,
      silk: (u, d) => Math.sin(10 * u + phase) * .14 + Math.cos(24 * u - phase) * .069,
      pages: (u, d) => .16 * Math.cos(4 * Math.PI * u + t * 2) - .08 * t,
      lens: (u, d) => Math.hypot((d - .18) * 2.2, .06 + t * .1) - .24,
      type: (u, d) => Math.tanh(5 * Math.sin(24 * u)) * .09 + .05 * Math.sin(4 * u + phase),
      tape: (u, d) => .09 * Math.sin(19 * u + phase) * Math.cos(117 * u)
    };
    const profile = profiles[pattern];
    context.beginPath();
    for (let x = 0; x <= width; x += 2) {
      const u = x / width;
      if (profile) {
        const d = Math.min(u, 1-u);
        const baseline = .43 + .35 * t;
        context.lineTo(x, (baseline + profile(u, d)) * height);
        continue;
      }
      const peaks = .29 * ridge(u, .102 + t * .1, .19) + .21 * ridge(u, .24, .12)
        + .2 * ridge(u, .76 - t * .07, .16) + .34 * ridge(u, .91 - t * .1, .18);
      const edge = .013 * Math.sin(121 * u + 2 * t) + .007 * Math.cos(202 * u - 3 * t)
        + .003 * Math.sin(530 * u + 12 * t);
      const y = .52 + .42 * t - (peaks + edge) * (1 - .63 * t) + .042 * Math.sin(17 * u + t * 5);
      context.lineTo(x, y * height);
    }
    context.lineWidth = row % 8 ? .75 : 1.15;
    context.strokeStyle = 'rgba(107,185,255,' + (.64 - .5 * t) + ')';
    context.stroke();
  }
}
new ResizeObserver(drawRelief).observe(canvas);
const grain = document.createElement('canvas');
grain.width = grain.height = 144;
const brush = grain.getContext('2d');
const pixels = brush.createImageData(144,144);
for (let i = 0; i < pixels.data.length; i += 4) {
  pixels.data[i] = pixels.data[i+1] = pixels.data[i+2] = Math.random() * 255;
  pixels.data[i+3] = 125;
}
brush.putImageData(pixels,0,0);
document.body.style.setProperty('--grain','url(' + grain.toDataURL() + ')');

// Entry motion is decorative. Never hide a section that has already been painted.
const links = [...document.querySelectorAll('.masthead nav a')];
const sections = links.map(a => document.querySelector(a.hash));
const progress = document.querySelector('.progress');
const showroom = document.querySelector('.showroom');
const diagram = document.querySelector('.mapping');
const stack = diagram?.querySelector('.stack');
const visual = document.querySelector('.visual');
const stages = [...document.querySelectorAll('.stages article')];
const mobile = matchMedia('(max-width:760px) and (min-height:581px)');
const nativeScroll = CSS.supports('animation-timeline: scroll(root)') && CSS.supports('view-timeline: --map block');
if (scrollY || location.hash || performance.getEntriesByType('navigation')[0]?.type === 'back_forward') {
  document.body.classList.add('restored');
}

const reveal = new IntersectionObserver(entries => {
  for (const {target, isIntersecting, boundingClientRect, rootBounds} of entries) {
    if (!isIntersecting) continue;
    reveal.unobserve(target);
    // On a deep link or a fast jump, let text stay exactly where the reader landed.
    if (!motion.matches || boundingClientRect.top < (rootBounds?.bottom ?? innerHeight) - 128) continue;
    target.classList.add('rising');
  }
}, {rootMargin:'0px 0px 38px'});
document.querySelectorAll('.story .wrap,.growth .wrap,.outcomes article,.outro h2,.mapping,[data-rise]').forEach(el => reveal.observe(el));

// Start the short brand animation only once enough of the mark is actually visible.
const stampMark = document.querySelector('.stamp');
if (stampMark) {
  const spotlight = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < .42) return;
    stampMark.classList.add('visited');
    spotlight.disconnect();
  }, {threshold:.42});
  spotlight.observe(stampMark);
}
const visibility = new IntersectionObserver(entries => {
  for (const {target, isIntersecting} of entries) {
    target.classList.toggle('in-view',isIntersecting);

  }
}, {rootMargin:'64px 0px'});
document.querySelectorAll('.mapping,.visual,[data-motion]:not(.stamp)').forEach(el => visibility.observe(el));

const clamp = n => Math.max(0, Math.min(n, 1));
let currentSection = -1;
let currentStage = -1;
let queued = false;
let layout;
let lastShift = -1;

// Read only after geometry changes. Do not recalculate thresholds from animated elements.
function measure() {
  const height = document.documentElement.clientHeight;
  const top = el => el.getBoundingClientRect().top + scrollY;
  const readingLine = mobile.matches && visual ? (height + visual.offsetHeight + 57) / 2 : height * .54;
  layout = {
    sections: sections.map(el => top(el) - height * .32),
    stages: stages.map(el => top(el) - readingLine),
    heroEnd: top(showroom) + showroom.offsetHeight,
    mapStart: diagram ? top(diagram) - height : 0,
    mapRange: height + (diagram?.offsetHeight || 0),
    distance: Math.max(1, document.documentElement.scrollHeight - height),
  };
  schedule();
}

function locate(starts, y) {
  let index = starts.length - 1;
  while (index >= 0 && y < starts[index]) index--;
  return index;
}

function render() {
  queued = false;
  const y = Math.max(0,scrollY);
  const section = locate(layout.sections,y);
  if (section !== currentSection) {
    links.forEach((link,i) => {
      if (section === i) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
    currentSection = section;
  }
  if (visual && stages.length) {
    // A small dead band prevents rapid reversal near a threshold on touch screens.
    const delta = currentStage < 0 ? 0 : y >= layout.stages[currentStage] ? -7 : 7;
    const stage = Math.max(0,locate(layout.stages,y + delta));
    if (stage !== currentStage) {
      visual.dataset.stage = stage;
      stages.forEach((el,i) => el.classList.toggle('active',i === stage));
      currentStage = stage;
    }
  }
  if (motion.matches) {
    const shift = y >= layout.heroEnd ? '1' : clamp(y / layout.heroEnd).toFixed(4);
    if (shift !== lastShift) {
      showroom.style.setProperty('--shift',shift);
      lastShift = shift;
    }
    if (!nativeScroll) {
      progress.style.transform = 'scaleX(' + clamp(y / layout.distance) + ')';
      const offset = (y - layout.mapStart) / layout.mapRange;
      if (stack && offset >= 0 && offset <= 1) stack.style.rotate = ((offset - .5) * 21).toFixed(2) + 'deg';
    }
  }
}
function schedule() {
  if (!queued) {
    queued = true;
    requestAnimationFrame(render);
  }
}
new ResizeObserver(measure).observe(document.body);
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',measure);
window.addEventListener('pageshow',measure);
motion.addEventListener('change',() => {
  stack?.style.removeProperty('rotate');
  showroom.style.removeProperty('--shift');
  lastShift = -1;
  schedule();
});
document.fonts.ready.then(measure);
measure();
