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

const buttons = [...document.querySelectorAll('.filters button')];
const picker = document.querySelector('.service-picker select');
for (const button of buttons) {
  const name = button.dataset.filter === 'tutti' ? 'Tutti i progetti' : button.firstChild.textContent.trim();
  picker.add(new Option(name + ' (' + button.querySelector('b').textContent + ')', button.dataset.filter));
}
const cards = [...document.querySelectorAll('.project')];
const grid = document.querySelector('.projects');
const counter = document.querySelector('.result-count');
const empty = document.querySelector('.empty');
const word = count => count === 1 ? '1 progetto' : count + ' progetti';

function apply(filter, {push = true, focus = false} = {}) {
  const known = buttons.some(button => button.dataset.filter === filter);
  if (!known) filter = 'tutti';
  picker.value = filter;
  let shown = 0;
  cards.forEach(card => {
    const match = filter === 'tutti' || card.dataset.services.split(' ').includes(filter);
    card.hidden = !match;
    if (match) shown++;
  });
  buttons.forEach(button => button.setAttribute('aria-pressed', button.dataset.filter === filter));
  const label = buttons.find(button => button.dataset.filter === filter).firstChild.textContent.trim();
  counter.textContent = filter === 'tutti' ? word(shown) : word(shown) + ' · ' + label;
  empty.hidden = shown > 0;
  if (push) {
    const url = filter === 'tutti' ? location.pathname : location.pathname + '?servizio=' + filter;
    history.replaceState(history.state, '', url);
  }
  if (focus && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    cards.filter(card => !card.hidden).forEach((card, i) => {
      card.getAnimations().forEach(animation => animation.cancel());
      card.animate([{translate:'0 14px'}, {translate:'0 0'}], {
        duration:420, delay:Math.min(i, 4)*42, fill:'backwards', easing:'cubic-bezier(.2,.8,.25,1)'
      });
    });
  }
}


const views = document.querySelectorAll('[data-view]');
function setView(view) {
  grid.classList.toggle('list', view === 'list');
  views.forEach(button => button.setAttribute('aria-pressed', button.dataset.view === view));
}
function update(event) {
  const button = event.currentTarget;
  if (button.getAttribute('aria-pressed') === 'true') return;
  const toolbar = document.querySelector('.toolbar');
  const top = toolbar.getBoundingClientRect().top;
  if (button.dataset.view) {
    setView(button.dataset.view);
    history.replaceState({...history.state, view:button.dataset.view}, '');
  } else {
    apply(button === picker ? picker.value : button.dataset.filter, {focus:true});
  }
  if (top <= parseFloat(getComputedStyle(toolbar).top) + 1) {
    toolbar.parentElement.scrollIntoView({behavior:'instant'});
  }
}
picker.addEventListener('change', update);
buttons.forEach(button => button.addEventListener('click', update));
views.forEach(button => button.addEventListener('click', update));
setView(history.state?.view || 'grid');
apply(new URLSearchParams(location.search).get('servizio') || 'tutti', {push:false});

const wall = document.querySelector('.wall');
new IntersectionObserver(([entry]) => {
  wall.classList.toggle('moving',entry.isIntersecting);
}).observe(wall);

// Le animazioni del footer girerebbero anche a pagina in cima: il satellite in
// orbita segue un offset-path, che il browser non puo` affidare al compositor.
const motionBlocks = new IntersectionObserver(entries => {
  for (const {target, isIntersecting} of entries) target.classList.toggle('in-view',isIntersecting);
},{rootMargin:'64px 0px'});
document.querySelectorAll('[data-motion]').forEach(el => motionBlocks.observe(el));
