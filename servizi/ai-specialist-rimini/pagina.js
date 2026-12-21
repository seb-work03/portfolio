(() => {
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let selected=0;
  function choices(group,panel,fields,options,change){
    const target=document.querySelector(panel);
    const buttons=[...document.querySelectorAll(group+' button')];
    const parts=[...target.querySelectorAll(fields)];
    options.unshift(parts.map(el=>el.textContent));
    buttons.forEach((button,index)=>button.onclick=()=>{
      if(button.getAttribute('aria-pressed')==='true')return;
      buttons.forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
      parts.forEach((el,i)=>el.textContent=options[index][i]);
      if(!reduce.matches)target.animate([{opacity:.4,translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:220,easing:'ease-out'});
      if(change)change(index);
    });
  }
  choices('.queries','.oracle','strong,p',[
    ['I documenti','Controlli solo i dati che non coincidono con l’ordine.'],
    ['I report','Ricevi il riepilogo delle vendite con gli scostamenti dal budget.'],
    ['Le scadenze','Sai in anticipo quali consegne rischiano di slittare.']
  ],i=>{selected=i;draw()});
  choices('.prompts','.reply','p,span',[
    ['Il cliente ha chiesto di dividere la consegna in due date. Aspetta il preventivo aggiornato entro venerdì.','Ultima chiamata · Note del CRM'],
    ['Manca la conferma del fornitore. Il 16 maggio è la data richiesta dal cliente, ancora da verificare.','Ordine · Note sulla consegna']
  ]);
  // Project rings of points with different phases. Stop drawing outside the viewport.
  const canvas=document.querySelector('.intelligence canvas');
  const ctx=canvas.getContext('2d');
  let phase=0, frame, last=0, visible=false, w,h;
  const count=248;
  const angles=Array.from({length:count},(_,i)=>i*Math.PI*2/count);
  const x=angles.map(Math.cos),y=angles.map(Math.sin);
  function draw() {
    if(!w||!h)return;
    const rx=Math.min(w*.46,h*.79), ry=Math.min(w*.43,h*.34);
    ctx.clearRect(0,0,w,h);
    ctx.globalCompositeOperation='lighter';
    const rows=w<760?37:55;
    for(let i=0;i<rows;i++){
      const depth=i/rows, a=depth*6.283, t=phase+a;
      const dz=Math.cos(a);
      ctx.beginPath();
      for(let j=0;j<count;j++){
        const f=angles[j];
        const radius=1+.13*Math.cos(t+3*f)+.072*Math.sin(5*f-2*a+phase)+.055*Math.cos((7+selected)*f+phase)+.11*dz;
        const px=w*.5+x[j]*rx*radius;
        const py=h*.5+y[j]*ry*radius+Math.sin(f*2+a+phase)*ry*.068;
        const size=(w < 760 ? .8 : 1.04)+(1+dz)*.65;
        ctx.rect(px,py,size,size);
      }
      ctx.fillStyle='rgba(45,133,255,'+(.43+.26*dz)+')';
      ctx.fill();
    }
  }
  function tick(now) {
    if(now-last>=40) {
      phase+=Math.min(60,now-last)*.00044;
      last=now;
      draw();
    }
    frame=requestAnimationFrame(tick);
  }
  function run(){
    cancelAnimationFrame(frame);
    if(visible&&!reduce.matches&&!document.hidden)frame=requestAnimationFrame(tick);
    else draw();
  }
  new ResizeObserver(()=>{
    const dpr=Math.min(devicePixelRatio,1.5);
    w=canvas.clientWidth;h=canvas.clientHeight;
    canvas.width=w*dpr;canvas.height=h*dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    draw();
  }).observe(canvas);
  new IntersectionObserver(([info])=>{visible=info.isIntersecting;run()}).observe(canvas);
  document.addEventListener('visibilitychange',run);
  reduce.addEventListener('change',run);
})();
