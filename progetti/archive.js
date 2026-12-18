// Progetti: service filter over the full list. Without JS every card stays visible.
const grain = document.createElement('canvas');
grain.width = grain.height = 144;
const brush = grain.getContext('2d');
const pixels = brush.createImageData(144, 144);
for (let i = 0; i < pixels.data.length; i += 4) {
  pixels.data[i] = pixels.data[i+1] = pixels.data[i+2] = Math.random() * 255;
  pixels.data[i+3] = 125;
}
brush.putImageData(pixels, 0, 0);
document.body.style.setProperty('--grain', 'url(' + grain.toDataURL() + ')');

// The same ridge relief the case studies open with.
const canvas = document.querySelector('.summit canvas');
if (canvas) {
  const context = canvas.getContext('2d');
  const ridge = (u, center, span) => Math.max(0, 1 - Math.abs(u - center) / span);
  const drawRelief = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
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
  };
  new ResizeObserver(drawRelief).observe(canvas);
}

const buttons = [...document.querySelectorAll('.filters button')];
const cards = [...document.querySelectorAll('.project')];
const grid = document.querySelector('.projects');
const counter = document.querySelector('.result-count');
const empty = document.querySelector('.empty');
const word = count => count === 1 ? '1 progetto' : count + ' progetti';

function apply(filter, {push = true, focus = false} = {}) {
  const known = buttons.some(button => button.dataset.filter === filter);
  if (!known) filter = 'tutti';
  let shown = 0;
  cards.forEach(card => {
    const match = filter === 'tutti' || card.dataset.services.split(' ').includes(filter);
    card.hidden = !match;
    if (match) card.style.setProperty('--i', shown++);
  });
  buttons.forEach(button => button.setAttribute('aria-pressed', button.dataset.filter === filter));
  const label = buttons.find(button => button.dataset.filter === filter).firstChild.textContent.trim();
  counter.textContent = filter === 'tutti' ? word(shown) : word(shown) + ' · ' + label;
  empty.hidden = shown > 0;
  if (push) {
    const url = filter === 'tutti' ? location.pathname : location.pathname + '?servizio=' + filter;
    history.replaceState(null, '', url);
  }
  if (focus && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    grid.classList.remove('refiltering');
    void grid.offsetWidth;
    grid.classList.add('refiltering');
  }
}

buttons.forEach(button => {
  button.addEventListener('click', () => apply(button.dataset.filter, {focus: true}));
});
apply(new URLSearchParams(location.search).get('servizio') || 'tutti', {push: false});
