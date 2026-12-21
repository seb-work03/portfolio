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
