// Each service opens onto a real project from the portfolio.
export function renderServices(React, services, projects) {
  const h = React.createElement;
  const [open, setOpen] = React.useState(0);
  const examples = [
    ['vidi-creative-studios', 'Un sito multilingua per uno studio creativo.'],
    ['linea-video', 'Un gestionale interno per organizzare il lavoro di Linea Video.'],
    ['rush-ai', 'Dati di cassa e di magazzino nello stesso posto.'],
    ['henneha', 'Il negozio online di Henneha, costruito su Shopify.'],
  ];
  return h('section', { id: 'services', className: 'service-index', 'aria-labelledby': 'services-heading' },
    h('h2', { id: 'services-heading', className: 'section-heading hero-heading' }, 'Servizi'),
    ...services.map((service, i) => {
      const [slug, caption] = examples[i];
      const project = projects.find(item => item.slug === slug);
      const expanded = open === i;
      const panelId = 'service-example-' + i;
      return h('article', { key: slug },
        h('h3', null, h('button', { type: 'button', 'aria-expanded': expanded, 'aria-controls': panelId,
          onClick: () => setOpen(expanded ? -1 : i) }, service.name, h('span', { 'aria-hidden': true }, expanded ? '−' : '+'))),
        h('div', { id: panelId, className: 'service-example', hidden: !expanded },
          h('a', { className: 'example-photo', href: '/preview/jack/progetti/' + slug + '/', 'aria-label': 'Scopri ' + project.name },
            h('img', { src: '/preview/jack/images/' + project.image, alt: '', loading: 'lazy', decoding: 'async' })),
          h('div', null, h('p', null, caption),
            h('ul', null, ...service.features.map(feature => h('li', { key: feature }, feature))),
            h('a', { href: '/preview/jack/progetti/' + slug + '/' }, 'Dentro ' + project.name + ' ↗'))));
    }));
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
            h('h3', null, step.title),
            h('p', { className: 'method-description' }, step.description),
            h('dl', { className: 'method-details' }, ...step.metrics.map(([value, label]) =>
              h('div', { key: label }, h('dt', null, label), h('dd', null, value))))))))));
}
