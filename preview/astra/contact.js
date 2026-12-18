// Let touch users see the envelope before leaving the page or closing the menu.
for (const link of document.querySelectorAll('a.call[href$="#contatti"]')) {
  link.addEventListener('click', async event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey ||
        !matchMedia('(max-width:760px), (pointer:coarse)').matches ||
        matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    event.preventDefault();
    event.stopPropagation();
    if (link.classList.contains('opening')) return;
    link.classList.add('opening');
    const slider = link.querySelector('.slider');
    const animations = slider.getAnimations?.({subtree:true}) || [];
    await Promise.race([
      animations.length ? Promise.allSettled(animations.map(a => a.finished)) : new Promise(resolve => setTimeout(resolve, 600)),
      new Promise(resolve => setTimeout(resolve, 800))
    ]);
    const menuButton = document.querySelector('#menu[aria-expanded="true"]');
    menuButton?.click();
    link.classList.remove('opening');
    location.assign(link.href);
  });
}
