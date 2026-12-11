// Editable section renderers for the exported React preview. The existing
// runtime, service copy and process data are passed in by the entry bundle.
export function startAboutMotion(section) {
  if (!section || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  section.classList.add('chrome-motion-ready');
  const objects = [...section.querySelectorAll('.decoration')];
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('chrome-in-view');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -30px 0px' });
  objects.forEach(object => observer.observe(object));
  return () => {
    observer.disconnect();
    section.classList.remove('chrome-motion-ready');
    objects.forEach(object => object.classList.remove('chrome-in-view'));
  };
}

function serviceVisual(h, index) {
  const bar = (className, key) => h('span', { className, key });
  const chrome = h('div', { className: 'service-demo-chrome' },
    h('i'), h('i'), h('i'), h('span'));
  let content;
  if (index === 0) content = h('div', { className: 'service-demo-site' },
    h('div', { className: 'demo-site-copy' },
      h('span', { className: 'demo-overline' }, 'La tua prossima idea.'),
      h('strong', null, 'Un sito.', h('br'), 'Tutto tuo.'), bar('demo-site-button')),
    h('div', { className: 'demo-site-orbit' }, h('span'), h('span'), h('span')));
  if (index === 1) content = h('div', { className: 'service-demo-dashboard' },
    h('div', { className: 'demo-sidebar' }, ...[0, 1, 2, 3].map(i => bar('demo-nav-item', i))),
    h('div', { className: 'demo-workspace' },
      h('span', { className: 'demo-overline' }, 'Tutto al suo posto.'),
      h('div', { className: 'demo-widgets' }, ...[0, 1, 2].map(i => h('span', { key: i }, h('i'), h('i')))),
      h('div', { className: 'demo-chart' }, ...[32, 54, 42, 72, 62, 88, 100].map((v, i) => h('i', { key: i, style: { '--bar-height': `${v}%` } })))));
  if (index === 2) content = h('div', { className: 'service-demo-workflow' },
    ...['Sito', 'CRM', 'Email'].map((label, i) => h('div', { className: 'demo-flow-node', key: label },
      h('span', { className: 'demo-flow-symbol' }, ['◎', '⌘', '✳'][i]), h('span', null, label))),
    h('div', { className: 'demo-flow-line' }), h('div', { className: 'demo-flow-pulse' }));
  if (index === 3) content = h('div', { className: 'service-demo-shop' },
    h('div', { className: 'demo-product' }, h('div', { className: 'demo-product-form' })),
    h('div', { className: 'demo-product-copy' }, h('span', { className: 'demo-overline' }, 'Dal primo click.'),
      h('strong', null, 'Al prossimo', h('br'), 'ordine.'),
      h('div', { className: 'demo-swatches' }, h('i'), h('i'), h('i')), bar('demo-buy-button')));
  return h('div', { className: `service-art service-art-${index}`, 'aria-hidden': true },
    h('div', { className: 'service-demo' }, chrome, content));
}

export function renderServices(React, services, Reveal) {
  const h = React.createElement;
  const categories = ['Design & sviluppo', 'Strumenti su misura', 'Processi connessi', 'Vendita online'];
  return h('section', { id: 'services', className: 'services-section services-redesign', 'aria-labelledby': 'services-heading' },
    h(Reveal, null, h('header', { className: 'section-editorial-heading' },
      h('p', { className: 'section-eyebrow' }, 'Cosa possiamo costruire'),
      h('h2', { id: 'services-heading', className: 'hero-heading section-heading' }, 'Servizi'),
      h('p', { className: 'section-editorial-intro' }, 'Design, codice e automazioni.', h('br'), 'Ogni pezzo, pensato per lavorare insieme.'))),
    h('div', { className: 'service-panel-grid' }, ...services.map((service, index) =>
      h('div', { key: service.name },
        h('article', { className: 'service-panel' },
          serviceVisual(h, index),
          h('div', { className: 'service-panel-copy' },
            h('p', { className: 'service-category' }, categories[index]),
            h('h3', null, service.name),
            h('p', { className: 'service-panel-description' }, service.description),
            h('ul', { className: 'service-deliverables' }, ...service.features.map(feature => h('li', { key: feature }, feature)))))))));
}

function startProcessMotion(section) {
  const list = section.querySelector('.method-timeline');
  const steps = [...section.querySelectorAll('.method-step')];
  const links = [...section.querySelectorAll('.method-nav button')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let activeIndex = -1;
  let observer;
  const visibleSteps = new Set();
  function activate(active) {
    if (active === activeIndex) return;
    activeIndex = active;
    steps.forEach((step, index) => { step.dataset.current = String(index === active); });
    links.forEach((button, index) => {
      if (index === active) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    list.style.setProperty('--method-progress', (active + 1) / steps.length);
  }
  function observe() {
    observer?.disconnect();
    visibleSteps.clear();
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const index = steps.indexOf(entry.target);
        if (entry.isIntersecting) visibleSteps.add(index);
        else visibleSteps.delete(index);
      });
      if (visibleSteps.size) activate(Math.max(...visibleSteps));
    }, { rootMargin: `-${Math.round(innerHeight * 0.2)}px 0px -${Math.round(innerHeight * 0.45)}px 0px` });
    steps.forEach(step => observer.observe(step));
  }
  const listeners = links.map((button, index) => {
    const select = () => {
      activate(index);
      steps[index].scrollIntoView({ behavior: reduce.matches ? 'instant' : 'smooth', block: 'center' });
    };
    button.addEventListener('click', select);
    return () => button.removeEventListener('click', select);
  });
  addEventListener('resize', observe);
  activate(0);
  observe();
  return () => {
    observer.disconnect();
    removeEventListener('resize', observe);
    listeners.forEach(remove => remove());
  };
}

export function renderProcess(React, steps, Reveal) {
  const h = React.createElement;
  const root = React.useRef(null);
  React.useEffect(() => startProcessMotion(root.current), []);
  return h('section', { ref: root, id: 'process', className: 'method-section', 'aria-labelledby': 'process-heading' },
    h('div', { className: 'method-layout' },
      h('div', { className: 'method-aside' },
        h('p', { className: 'section-eyebrow' }, 'Come lavoreremo insieme'),
        h('h2', { id: 'process-heading', className: 'hero-heading section-heading' }, 'Processo'),
        h('p', { className: 'method-intro' }, 'Dall’idea al lancio.', h('br'), h('span', null, 'Un passo alla volta, insieme.')),
        h('nav', { className: 'method-nav', 'aria-label': 'Fasi del processo' }, ...steps.map((step, index) =>
          h('button', { type: 'button', key: step.label, 'aria-current': index === 0 ? 'step' : undefined },
            h('span', { className: 'method-nav-mark', 'aria-hidden': true }), step.label))),
        h('p', { className: 'method-aside-note' }, 'Obiettivi chiari.', h('br'), 'Confronto diretto, in ogni fase.')),
      h('ol', { className: 'method-timeline' }, ...steps.map((step, index) =>
        h('li', { key: step.label, className: 'method-step', 'data-current': String(index === 0) },
          h('span', { className: 'method-step-dot', 'aria-hidden': true }),
          h('div', null,
            h('div', { className: 'method-step-meta' }, h('span', null, `Fase ${index + 1} / ${steps.length}`), h('span', null, step.label)),
            h('h3', null, step.title),
            h('p', { className: 'method-description' }, step.description),
            h('dl', { className: 'method-details' }, ...step.metrics.map(([value, label]) =>
              h('div', { key: label }, h('dt', null, label), h('dd', null, value))))))))));
}
