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

const reveal = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add('seen');
    reveal.unobserve(entry.target);
  }
}, {threshold:.12});
document.querySelectorAll('.wrap, .outro h2').forEach(section => reveal.observe(section));

const viewer = document.querySelector('dialog');
document.querySelectorAll('.showroom button').forEach(button => {
  button.addEventListener('click', () => {
    const screen = button.querySelector('img');
    const full = viewer.querySelector('img');
    full.src = screen.src;
    full.alt = screen.alt;
    viewer.showModal();
  });
});
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});
const choices = document.querySelectorAll('.sizes button');
const [variant, code] = document.querySelectorAll('.sync b');
choices.forEach(choice => {
  choice.addEventListener('click', () => {
    choices.forEach(button => button.setAttribute('aria-pressed', button === choice));
    variant.textContent = 'Taglia ' + choice.textContent;
    code.textContent = 'TRK-' + choice.textContent;
    if (motion.matches) {
      document.querySelector('.sync i').getAnimations({subtree:true}).forEach(effect => effect.currentTime = 500);
      for (const [index, node] of [variant, code].entries()) {
        node.animate([{opacity:.2, transform:'translateY(4px)'},{opacity:1,transform:'none'}],
          {duration:350, delay:index * 170, fill:'backwards'});
      }
    }
  });
});

const panels = [...document.querySelectorAll('.steps details')];
let current = panels.find(panel => panel.open);
for (const panel of panels) {
  panel.querySelector('summary').addEventListener('click', event => {
    event.preventDefault();
    current = current === panel ? null : panel;
    for (const item of panels) {
      const open = item === current;
      if (!item.open && !open) continue;
      const before = item.offsetHeight;
      item.getAnimations().forEach(animation => animation.cancel());
      item.open = open;
      if (!motion.matches) continue;
      const after = item.offsetHeight;
      item.open = true;
      const animation = item.animate([{height:before+'px'},{height:after+'px'}],
        {duration:340, easing:'cubic-bezier(.22,.85,.25,1)'});
      animation.onfinish = () => { item.open = item === current; };
    }
  });
}
