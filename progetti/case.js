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

// Reveal the text once. Only run the diagram and scanner while visible.
const reveal = new IntersectionObserver(entries => {
  for (const {target, isIntersecting} of entries) {
    if (!isIntersecting) continue;
    target.classList.add('seen');
    reveal.unobserve(target);
  }
});
document.querySelectorAll('.story .wrap,.growth .wrap,.results .wrap,.outro h2').forEach(el => reveal.observe(el));

const links = [...document.querySelectorAll('.masthead nav a')];
const sections = links.map(a => document.querySelector(a.hash));
const progress = document.querySelector('.progress');
const showroom = document.querySelector('.showroom');
const stack = document.querySelector('.stack');
const mapping = document.querySelector('.mapping');
const visual = document.querySelector('.visual');
const stages = [...document.querySelectorAll('.stages article')];
const mobile = matchMedia('(max-width:760px) and (min-height:581px)');
const nativeScroll = CSS.supports('animation-timeline: scroll(root)') && CSS.supports('view-timeline: --map block');
const visibility = new IntersectionObserver(entries => {
  for (const {target, isIntersecting} of entries) {
    target.classList.toggle('in-view',isIntersecting);
    if (isIntersecting && target === mapping) target.classList.add('entered');
  }
}, {rootMargin:'64px 0px'});
visibility.observe(mapping);
visibility.observe(visual);

let currentSection = -1;
let currentStage = -1;
let queued = false;
let layout;
const clamp = n => Math.max(0, Math.min(n, 1));

// Use document coordinates so scrolling never has to force layout.
function measure() {
  const height = document.documentElement.clientHeight;
  const top = el => el.getBoundingClientRect().top + scrollY;
  const readingLine = mobile.matches ? (height + visual.offsetHeight + 57) / 2 : height * .54;
  layout = {
    sections: sections.map(el => top(el) - height * .32),
    stages: stages.map(el => top(el) - readingLine),
    heroEnd: top(showroom) + showroom.offsetHeight,
    mapStart: top(mapping) - height,
    mapRange: height + mapping.offsetHeight,
    distance: Math.max(1, document.documentElement.scrollHeight - height),
  };
  schedule();
}

function render() {
  queued = false;
  const y = scrollY;
  const section = layout.sections.findLastIndex(start => y >= start);
  const stage = Math.max(0,layout.stages.findLastIndex(start => y >= start));
  if (section !== currentSection) {
    links.forEach((link,i) => {
      if (section === i) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
    currentSection = section;
  }
  if (stage !== currentStage) {
    visual.dataset.stage = stage;
    stages.forEach((el,i) => el.classList.toggle('active',i === stage));
    currentStage = stage;
  }
  if (motion.matches && y < layout.heroEnd + 50) {
    showroom.style.setProperty('--shift',clamp(y / layout.heroEnd).toFixed(4));
  }
  if (!nativeScroll) {
    progress.style.transform = 'scaleX(' + clamp(y / layout.distance) + ')';
    const offset = (y - layout.mapStart) / layout.mapRange;
    if (motion.matches && offset >= 0 && offset <= 1) {
      stack.style.rotate = ((offset - .5) * 21).toFixed(2) + 'deg';
    }
  }
}

function schedule() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(render);
}
new ResizeObserver(measure).observe(document.body);
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',measure);
motion.addEventListener('change',() => {
  stack.style.removeProperty('rotate');
  showroom.style.removeProperty('--shift');
  schedule();
});
document.fonts.ready.then(measure);
measure();

// Each control swaps a complete, authored example. The diagram and text share one state.
const switches = [...mapping.querySelectorAll('.switches button')];
if (switches.length) {
  const values = mapping.querySelectorAll('[data-field]');
  const announcement = mapping.querySelector('.readout .sr');
  function selectExample(index) {
    const parts = switches[index].dataset.values.split('|');
    const changed = mapping.dataset.option !== String(index);
    mapping.dataset.option = index;
    switches.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    for (const field of values) field.textContent = parts[field.dataset.field];
    if (mapping.classList.contains('receipt')) {
      announcement.textContent = 'Ingredienti ' + parts[0] + ', margine lordo ' + parts[1];
    } else if (mapping.matches('.poster,.language')) {
      announcement.textContent = parts.join(' ');
    }
    if (changed && motion.matches) {
      stack.firstElementChild.animate(
        [{opacity:.6,translate:'0 6px'},{opacity:1,translate:'0 0'}],
        {duration:350,easing:'ease-out'}
      );
    }
  }
  switches.forEach((button,index) => button.addEventListener('click',() => selectExample(index)));
  selectExample(0);
}
