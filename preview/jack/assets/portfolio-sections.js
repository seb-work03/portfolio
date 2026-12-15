// Editable section renderers for the exported React preview. The existing
// runtime, service copy and process data are passed in by the entry bundle.
import { observeEntrances } from './portfolio-evolution.js?v=personal';
function serviceGraphic(h, index, active, onToggle) {
  const tile = (className, children) => h('div', { className }, children);
  const visuals = [
    () => tile('graphic-site', [
      tile('site-toolbar', [h('i'), h('i'), h('i'), h('span')]),
      tile('site-layout', [tile('site-type', [h('b', null, 'Aa'), h('i'), h('i'), h('em')]), tile('site-shapes', [h('span'), h('span'), h('span')])]),
      tile('site-footer', [h('i'), h('i'), h('i')]),
      tile('site-inspect', [h('span', null, 'DESIGN'), h('b', null, 'Responsive'), h('small', null, 'Desktop / Mobile')]),
    ]),
    () => tile('graphic-system', [
      tile('system-top', [h('b', null, 'PANORAMICA'), h('span', null, '●  ONLINE')]),
      tile('system-body', [tile('system-side', [h('i'), h('i'), h('i'), h('i')]),
        tile('system-main', [tile('system-cells', ['CLIENTI', 'ATTIVITÀ', 'SCADENZE'].map(label => h('span', { key: label }, h('small', null, label), h('b', null, '•••')))),
          tile('system-bars', [35, 54, 44, 75, 58, 88, 70, 100].map((height, i) => h('i', { key: i, style: { '--height': height + '%' } })))] )]),
    ]),
    () => tile('graphic-flow', [
      tile('flow-track', [h('span'), h('span'), h('span')]),
      tile('flow-label', [h('span', null, 'QUANDO'), h('span', null, 'ALLORA')]),
      ...[['01', 'FORM'], ['02', 'DATI'], ['03', 'AZIONE']].map(([number, label]) =>
        tile('flow-item', [h('small', null, number), h('b', null, label), h('i')])) ,
    ]),
    () => tile('graphic-shop', [
      tile('shop-window', [tile('shop-nav', [h('b', null, 'STORE'), h('span', null, '◦  ◦  ◦')]),
        tile('shop-body', [tile('shop-product', [h('span'), h('i')]), tile('shop-info', [h('b', null, 'Oggetti', h('br'), 'da scoprire.'), h('i'), h('i'), h('em', null, 'AGGIUNGI +')])])]),
      tile('shop-ticket', [h('span', null, 'ORDINE'), h('b', null, '✓'), h('small', null, 'CONFERMATO')]),
      tile('shop-label', [h('span', null, 'CARRELLO'), h('b', null, '01')]),
    ]),
  ];
  return h('div', { className: 'service-graphic graphic-' + index + (active ? ' graphic-active' : '') },
    h('div', { className: 'graphic-content', 'aria-hidden': true }, visuals[index]()),
    h('button', { type: 'button', className: 'graphic-toggle', 'aria-pressed': active, onClick: onToggle, 'aria-label': (active ? 'Ripristina' : 'Anima') + ' la grafica di ' + ['siti web', 'gestionali', 'automazioni', 'e-commerce'][index] },
      h('span', { 'aria-hidden': true }, active ? '−' : '+'), active ? 'Ripristina' : 'Esplora'));
}

export function renderServices(React, services, projects) {
  const h = React.createElement;
  const root = React.useRef(null);
  const [activeGraphics, setActiveGraphics] = React.useState([]);
  const toggleGraphic = index => setActiveGraphics(active => active.includes(index) ? active.filter(item => item !== index) : [...active, index]);
  React.useEffect(() => observeEntrances(root.current), []);
  return h('section', { ref: root, id: 'services', className: 'services-section services-redesign services-showcase', 'aria-labelledby': 'services-heading' },
    h(React.Fragment, null, h('header', { className: 'section-editorial-heading' },
      h('h2', { id: 'services-heading', className: 'hero-heading section-heading' }, 'Servizi'),
      h('p', { className: 'section-editorial-intro' }, 'Design, codice e automazioni.', h('br'), 'Ogni pezzo, pensato per lavorare insieme.'))),
    h('div', { className: 'service-panel-grid' }, ...services.map((service, index) =>
      h('div', { key: service.name },
        h('article', { className: 'service-panel', 'data-enter': true },
          serviceGraphic(h, index, activeGraphics.includes(index), () => toggleGraphic(index)),
          h('div', { className: 'service-panel-copy' },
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
