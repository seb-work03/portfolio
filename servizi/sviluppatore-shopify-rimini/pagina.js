(() => {
  const block=document.querySelector('.comparison');
  const viewer=block.querySelector('.viewer');
  const slider=block.querySelector('input');
  const pages=Array.from(block.querySelectorAll('.roll'));
  const motion=matchMedia('(prefers-reduced-motion:no-preference) and (min-height:640px)');
  let distances=[], top=0, span=0, frame, lastY=scrollY, visible=false;
  function show(progress) {
    slider.value=Math.round(progress*100);
    pages.forEach((page,i)=>page.style.transform='translateY('+(-progress*distances[i])+'px)');
  }
  function follow(){
    frame=null;
    if(!motion.matches || !visible || lastY===scrollY)return;
    lastY=scrollY;
    show(Math.min(1,Math.max(0,(scrollY-top)/span)));
  }
  function measure(){
    distances=pages.map(page=>Math.max(0,page.offsetHeight-page.parentElement.clientHeight));
    top=block.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(viewer).top)||0);
    span=Math.max(1,block.offsetHeight-viewer.offsetHeight);
    lastY=null;
    if(motion.matches)follow();
    else show(slider.valueAsNumber/100);
  }
  slider.oninput=()=>{lastY=scrollY;show(slider.valueAsNumber/100)};
  block.classList.add('ready');
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)measure()}).observe(block);
  const sizes=new ResizeObserver(measure);
  [block,viewer,...pages].forEach(el=>sizes.observe(el));
  addEventListener('scroll',()=>{if(visible&&!frame&&motion.matches)frame=requestAnimationFrame(follow)},{passive:true});
  motion.addEventListener('change',measure);
  measure();
})();

/* Le due schede restano consultabili a grandezza naturale anche su mobile. */
(() => {
  const dialog=document.querySelector('.enlarged');
  const area=dialog.querySelector('.sample-body');
  for(const zoom of document.querySelectorAll('.zoom')){
    zoom.addEventListener('click',()=>{
      const sample=zoom.closest('.device').querySelector('.roll').cloneNode(true);
      sample.style.removeProperty('transform');
      area.replaceChildren(sample);
      dialog.querySelector('strong').textContent=zoom.textContent;
      dialog.showModal();
      area.scrollTop=0;
    });
  }
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.addEventListener('click',event=>{
    if(event.target===dialog)dialog.close();
  });
})();

(() => {
  const block = document.querySelector('.conversion');
  const buttons = block.querySelectorAll('button');
  const panels = block.querySelectorAll('.diagnosis > div');
  const meters = block.querySelectorAll('.meter');
  const metrics = [
    ['Clic ogni 100 visualizzazioni di prodotto', 24, 21],
    ['Aggiunte al carrello ogni 100 visite alla scheda', 18, 19],
    ['Acquisti ogni 100 checkout iniziati', 72, 38]
  ];
  buttons.forEach((button,index) => button.addEventListener('click', () => {
    const [label,...rates] = metrics[index];
    buttons.forEach((el,i) => el.setAttribute('aria-pressed',String(i===index)));
    panels.forEach((el,i) => el.hidden=i!==index);
    block.querySelector('.plot p').textContent=label;
    meters.forEach((meter,i) => {
      meter.querySelector('strong').textContent=rates[i]+'%';
      meter.querySelector('i').style.setProperty('--rate',rates[i]+'%');
    });
  }));
})();
