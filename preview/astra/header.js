// The bar stays in the tab order. Keyboard focus can reveal it even at the top.
(() => {
  const bar = document.querySelector('[data-scroll-header]');
  function reveal() {
    bar.classList.toggle('scrolled', scrollY > 48);
  }
  reveal();
  addEventListener('scroll', reveal, {passive:true});
  addEventListener('pageshow', reveal);
})();
