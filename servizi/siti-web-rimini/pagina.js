(() => {
  const box=document.querySelector('.lookup');
  const label=box.querySelector('span');
  const terms=[label.textContent,'Quanto costa un sito web?','Chi crea landing page?'];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let active=false, timer, index=0;
  function play(){
    clearTimeout(timer);
    if(!active||document.hidden||reduce.matches){
      label.textContent=terms[index];
      return;
    }
    const length=label.textContent.length;
    if(length===terms[index].length){
      timer=setTimeout(()=>{
        index=(index+1)%terms.length;
        label.textContent='';
        play();
      },3100);
    }else{
      label.textContent=terms[index].slice(0,length+1);
      timer=setTimeout(play,65);
    }
  }
  new IntersectionObserver(([entry])=>{active=entry.isIntersecting;play()}).observe(box);
  reduce.addEventListener('change',play);
  document.addEventListener('visibilitychange',play);
})();
