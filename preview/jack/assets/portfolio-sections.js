// Editable section renderers for the exported React preview. The existing
// runtime, service copy and process data are passed in by the entry bundle.
import { observeEntrances } from './portfolio-evolution.js?v=personal';
function serviceGraphic(h, index, active, onToggle) {
  const box = (className, ...children) => h('div', { className }, ...children);
  const pill = (text, className = '') => h('span', { className: 'motion-pill ' + className }, text);
  const windowBar = (label) => box('motion-bar', box('motion-dots', h('i'), h('i'), h('i')), h('span', null, label), h('span', null, '↗'));
  const scenes = [
    () => box('motion-stage web-stage',
      box('motion-window web-window', windowBar('anteprima / homepage'),
        box('web-body', box('web-menu', h('b', null, 'STUDIO.'), h('span', null, 'Progetti   ·   Contatti')),
          box('web-content', box('web-copy', pill('ONLINE', 'blue'), h('strong', null, 'Le idee prendono', h('br'), 'forma sul web.'), h('span', null, 'Un sito costruito intorno a te.'), h('em', null, 'Scopri di più  ↗')),
            box('web-art', h('i'), h('i'), h('i'))))),
      box('web-mobile', box('web-mobile-bar', 'STUDIO.   ☰'), h('b', null, 'Le idee prendono forma.'), h('span'), h('i')),
      box('motion-note web-note', h('b', null, '✓'), box('', h('strong', null, 'Perfetto su ogni schermo'), h('small', null, 'Un’unica esperienza, ovunque')))),
    () => box('motion-stage dashboard-stage',
      box('motion-window dashboard-window', windowBar('area di lavoro / panoramica'),
        box('dashboard-body', box('dash-menu', h('b', null, '◈'), h('i'), h('i'), h('i'), h('i')),
          box('dash-main', box('dash-title', h('strong', null, 'La tua attività'), pill('Tutto aggiornato', 'blue')),
            box('dash-metrics', ...[['Clienti', '24'], ['Da fare', '08'], ['Completate', '16']].map(([label, value]) => box('dash-metric', h('span', null, label), h('b', null, value)))),
            box('dash-rows', h('div', null, h('span', null, 'Proposta sito'), pill('In corso')), h('div', null, h('span', null, 'Revisione progetto'), pill('Completato', 'blue')), h('div', null, h('span', null, 'Nuovo contatto'), pill('Da vedere')))))),
      box('motion-note dashboard-note', h('b', null, '✓'), box('', h('strong', null, 'Attività aggiornata'), h('small', null, 'Tutto sotto controllo')))),
    () => box('motion-stage automation-stage',
      box('flow-heading', h('span', null, '◉  Nuovo contatto'), h('small', null, 'Workflow attivo')),
      box('flow-line', h('i')),
      box('flow-card flow-one', h('b', { className: 'flow-icon' }, '↗'), box('', h('strong', null, 'Form compilato'), h('small', null, 'Una richiesta arriva dal sito')), pill('Ricevuto', 'blue')),
      box('flow-connector', h('i')),
      box('flow-card flow-two', h('b', { className: 'flow-icon' }, '↻'), box('', h('strong', null, 'Aggiorna il CRM'), h('small', null, 'Il contatto è già organizzato')), pill('Fatto', 'blue')),
      box('flow-connector second', h('i')),
      box('flow-card flow-three', h('b', { className: 'flow-icon' }, '✉'), box('', h('strong', null, 'Invia una risposta'), h('small', null, 'Il messaggio parte in automatico')), pill('Inviato', 'blue'))),
    () => box('motion-stage commerce-stage',
      box('motion-window commerce-window', windowBar('negozio / nuova collezione'),
        box('commerce-body', box('commerce-art', box('commerce-orb', h('i')), h('span', null, '01 / 03')),
          box('commerce-copy', pill('NUOVA COLLEZIONE', 'blue'), h('strong', null, 'La tua idea,', h('br'), 'pronta a partire.'), h('span', null, 'Pensata per farsi scegliere.'), h('em', null, 'Aggiungi al carrello   +')))),
      box('commerce-cart', box('cart-top', h('strong', null, 'Il tuo carrello'), h('span', null, '1 articolo')),
        box('cart-item', h('i'), box('', h('b', null, 'Il tuo prodotto'), h('small', null, 'Pronto per partire'))),
        box('cart-total', h('span', null, 'Ordine'), h('strong', null, 'Confermato  ✓'))),
      box('motion-note commerce-note', h('b', null, '✓'), box('', h('strong', null, 'Ordine ricevuto'), h('small', null, 'Tutto pronto per la spedizione')))),
  ];
  return h('div', { className: 'service-graphic motion-graphic motion-graphic-' + index + (active ? ' motion-selected' : '') },
    h('div', { className: 'motion-scene', 'aria-hidden': true }, scenes[index]()),
    h('button', { type: 'button', className: 'graphic-toggle motion-toggle', 'aria-pressed': active, onClick: onToggle,
      'aria-label': (active ? 'Ripristina' : 'Esplora') + ' la grafica di ' + ['siti web', 'gestionali', 'automazioni', 'e-commerce'][index] },
      h('span', { 'aria-hidden': true }, active ? '−' : '+'), active ? 'Ripristina' : 'Esplora'));
}

export function renderServices(React, services, projects) {
  const h = React.createElement;
  const root = React.useRef(null);
  const [activeGraphics, setActiveGraphics] = React.useState([]);
  const toggleGraphic = index => setActiveGraphics(active => active.includes(index) ? active.filter(item => item !== index) : [...active, index]);
  React.useEffect(() => {
    const stopEntrances = observeEntrances(root.current);
    const graphics = [...root.current.querySelectorAll('.motion-graphic')];
    const observer = new IntersectionObserver(entries => entries.forEach(entry =>
      entry.target.classList.toggle('motion-visible', entry.isIntersecting)), { threshold: 0.15 });
    graphics.forEach(graphic => observer.observe(graphic));
    return () => { observer.disconnect(); stopEntrances?.(); };
  }, []);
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
