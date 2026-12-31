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
        transition:opacity .25s,transform .25s,visibility .25s;
      }
      /* Room under the last links, so the button never covers them. */
      body > footer::after { content:""; display:block; width:100%; height:calc(74px + env(safe-area-inset-bottom,0px)) }
      .sticky-contact:active { transform:scale(.96) }
      .sticky-contact svg { width:20px; height:20px; flex:none }
      .arriving .sticky-contact, .sticky-contact.away, body:has(#sm-consent:not([hidden])) .sticky-contact {
        opacity:0; visibility:hidden; transform:translateY(12px);
      }
    }
    @media (prefers-reduced-motion:reduce) { .sticky-contact { transition:none } }
    @media print { .sticky-contact { display:none } }
  `;
  document.head.append(style);

  const link = document.createElement('a');
  link.className = 'sticky-contact';
  link.href = form ? '#contatti' : '/#contatti';
  link.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/></svg>Contattami';
  document.body.append(link);

  if (form) {
    new IntersectionObserver(([entry]) => link.classList.toggle('away', entry.isIntersecting))
      .observe(form);
  }
})();
