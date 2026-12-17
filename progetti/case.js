const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const canvas = document.querySelector('.summit canvas');
const context = canvas.getContext('2d');

// A series of elevation profiles, drawn once at the size of the hero.
function drawRelief() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const ratio = Math.min(2, devicePixelRatio);
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  context.scale(ratio, ratio);
  const density = width < 768 ? 32 : 58;
  for (let row = 0; row < density; row++) {
    const t = row / density;
    context.beginPath();
    for (let x = 0; x <= width; x += 2) {
      const u = x / width;
      const ridge = (center, span) => Math.max(0, 1 - Math.abs(u - center) / span);
      const peaks = .29 * ridge(.102 + t * .1, .19) + .21 * ridge(.24, .12)
        + .2 * ridge(.76 - t * .07, .16) + .34 * ridge(.91 - t * .1, .18);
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

const observe = new IntersectionObserver(entries => {
  for (const {target, isIntersecting} of entries) {
    target.classList.toggle('in-view', isIntersecting);
    if (isIntersecting) target.classList.add('seen');
  }
});
document.querySelectorAll('.story .wrap,.mapping,.growth .wrap,.results .wrap,.outro h2').forEach(el => observe.observe(el));

const links = [...document.querySelectorAll('.masthead nav a')];
const sections = links.map(a => document.querySelector(a.hash));
const progress = document.querySelector('.progress');
const showroom = document.querySelector('.showroom');
const stack = document.querySelector('.stack');
const mapping = document.querySelector('.mapping');
const visual = document.querySelector('.visual');
const stages = [...document.querySelectorAll('.stages article')];
const mobile = matchMedia('(max-width:760px) and (min-height:581px)');
let currentSection = -1;
let currentStage = -1;
let queued = false;
const clamp = n => Math.max(0, Math.min(n, 1));

// Keep layout reads together. On phones the sticky product occupies the top of the reading area.
function render() {
  queued = false;
  const height = document.documentElement.clientHeight;
  const distance = document.documentElement.scrollHeight - height;
  const section = sections.findLastIndex(el => el.getBoundingClientRect().top <= height * .32);
  const readingLine = mobile.matches ? (height + visual.offsetHeight + 57) / 2 : height * .54;
  const stage = Math.max(0, stages.findLastIndex(el => el.getBoundingClientRect().top <= readingLine));
  const hero = showroom.getBoundingClientRect();
  const layers = mapping.getBoundingClientRect();
  const offset = clamp((height - layers.top) / (height + layers.height));
  const shift = clamp(scrollY / (hero.bottom + scrollY));
  progress.style.transform = 'scaleX(' + clamp(scrollY / distance) + ')';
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
  if (hero.bottom >= -50 || !motion.matches) {
    showroom.style.setProperty('--shift',motion.matches ? shift.toFixed(4) : '0');
  }
  if ((layers.bottom >= -50 && layers.top < height + 50) || !motion.matches) {
    stack.style.rotate = motion.matches ? ((offset - .5) * 21).toFixed(2) + 'deg' : 'none';
  }
}
function schedule() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(render);
}
new IntersectionObserver(([entry]) => visual.classList.toggle('in-view',entry.isIntersecting)).observe(visual);
new ResizeObserver(schedule).observe(document.body);
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',schedule);
motion.addEventListener('change',schedule);
render();
