// Floating contact button for phones. Self-contained so it also works on privacy and 404.
(() => {
  const form = document.getElementById('contatti');

  const style = document.createElement('style');
  style.textContent = `
    .sticky-contact { display:none }
    @media (max-width:760px) {
      .sticky-contact {
        position:fixed; z-index:9; margin:0; width:auto;
        right:max(14px,env(safe-area-inset-right,0px)); bottom:max(16px,env(safe-area-inset-bottom,0px));
        display:inline-flex; align-items:center; gap:9px; height:50px; padding:0 20px 0 17px;
        color:#fff; background:linear-gradient(#3f95ff,#1d70f2 46%,#0643be);
        border:1px solid #ffffff55; border-radius:99px;
        box-shadow:inset 0 1px 2px #ffffff55,0 8px 24px #0007;
        font:600 15px/1 Inter,Arial,sans-serif; letter-spacing:-.02em; text-decoration:none;
        transition:opacity .4s ease,transform .5s cubic-bezier(.22,1,.36,1),visibility .4s;
      }
      .sticky-contact:active { transform:scale(.96) }
      .sticky-contact svg { width:20px; height:20px; flex:none }
      .arriving .sticky-contact, .sticky-contact.away, body:has(#sm-consent:not([hidden])) .sticky-contact {
        opacity:0; visibility:hidden; transform:translateY(24px) scale(.94);
      }
    }
    @media (prefers-reduced-motion:reduce) { .sticky-contact { transition:none } }
    @media print { .sticky-contact { display:none } }
  `;
  document.head.append(style);

  const link = document.createElement('a');
  link.className = 'sticky-contact away';
  link.href = form ? '#contatti' : '/#contatti';
  link.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/></svg>Contattami';
  document.body.append(link);

  // Shown from the middle of the page on, but never over the contact form or the footer.
  const covering = new Set();
  function update() {
    const halfway = scrollY + innerHeight / 2 > document.documentElement.scrollHeight / 2;
    link.classList.toggle('away', !halfway || covering.size > 0);
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) covering[entry.isIntersecting ? 'add' : 'delete'](entry.target);
    update();
  });
  for (const area of [form, document.querySelector('body > footer')]) if (area) observer.observe(area);
  addEventListener('scroll', update, {passive:true});
  addEventListener('resize', update);
  addEventListener('pageshow', update);
  update();
})();
