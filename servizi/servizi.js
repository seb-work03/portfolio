(() => {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 144;
  const ctx = tile.getContext('2d');
  const noise = ctx.createImageData(144,144);
  for (let i=0; i<noise.data.length; i+=4) {
    noise.data[i] = noise.data[i+1] = noise.data[i+2] = Math.random()*255;
    noise.data[i+3] = 125;
  }
  ctx.putImageData(noise,0,0);
  document.body.style.setProperty('--grain','url('+tile.toDataURL()+')');
  const links = [...document.querySelectorAll('.masthead nav a')];
  const targets = links.map(a=>document.querySelector(a.hash));
  const progress = document.querySelector('.progress');
  const manual = !CSS.supports('animation-timeline:scroll(root)');
  let scheduled = false;
  function refresh() {
    scheduled = false;
    const active = targets.findLastIndex(section=>section.getBoundingClientRect().top<=innerHeight*.35);
    links.forEach((a,i)=>{
      if(i===active) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
    if(manual) progress.style.transform='scaleX('+scrollY/Math.max(1,document.body.scrollHeight-innerHeight)+')';
  }
  function queue() {
    if(!scheduled) requestAnimationFrame(refresh);
    scheduled=true;
  }
  addEventListener('scroll',queue,{passive:true});
  new ResizeObserver(queue).observe(document.body);
  const watch = new IntersectionObserver(entries=>{
    for(const entry of entries) entry.target.classList.toggle('in-view',entry.isIntersecting);
  });
  document.querySelectorAll('[data-motion]').forEach(node=>watch.observe(node));
})();

(() => {
  const track = document.querySelector('.work-track');
  if (!track) return;
  const cards = [...track.children];
  if (cards.length < 2) return;
  const controls = document.querySelector('.work-controls');
  const counter = controls.querySelector('output');
  const [prev, next] = controls.querySelectorAll('button');

  function update() {
    const end = track.scrollWidth - track.clientWidth;
    controls.hidden = end <= 1;
    prev.disabled = track.scrollLeft <= 1;
    next.disabled = track.scrollLeft >= end - 1;
    const step = cards[1].offsetLeft - cards[0].offsetLeft;
    const count = Math.round(track.clientWidth / step);
    const start = Math.round(Math.max(0, Math.min(end, track.scrollLeft)) / step) + 1;
    const range = count > 1 ? start + '–' + (start + count - 1) : start;
    const label = range + ' / ' + cards.length;
    if (counter.textContent !== label) counter.textContent = label;
  }

  function move(direction) {
    const positions = cards.map(card => card.offsetLeft);
    const left = direction > 0
      ? positions.find(x => x > track.scrollLeft + 1)
      : positions.findLast(x => x < track.scrollLeft - 1);
    if (left !== undefined) track.scrollTo({left});
  }

  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  track.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const index = cards.indexOf(event.target);
    cards[index + (event.key === 'ArrowRight' ? 1 : -1)]?.focus();
  });
  track.addEventListener('scroll', update, {passive:true});
  new ResizeObserver(update).observe(track);
  update();
})();
