import { startProjectMarquee } from './portfolio-motion.js?v=scroll-scenes';

// Every entrance runs once. There is no timer or idle animation loop.
export function observeEntrances(section) {
  if (!section || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const targets = [...section.querySelectorAll('[data-enter]')];
  section.classList.add('has-enter-motion');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('has-entered');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  targets.forEach(target => observer.observe(target));
  return () => {
    observer.disconnect();
    section.classList.remove('has-enter-motion');
    targets.forEach(target => target.classList.remove('has-entered'));
  };
}

export function renderProjectFilm(React, projects) {
  const h = React.createElement;
  const root = React.useRef(null);
  const rows = React.useRef([]);
  React.useEffect(() => {
    const stopMotion = startProjectMarquee(root.current, rows.current);
    const stopEntrances = observeEntrances(root.current);
    return () => { stopMotion?.(); stopEntrances?.(); };
  }, []);
  const selections = [projects.slice(0, 4), projects.slice(2, 6), [...projects.slice(4), ...projects.slice(0, 1)]];
  return h('section', { ref: root, id: 'work', className: 'project-film', 'aria-labelledby': 'project-film-heading' },
    h('div', { className: 'project-film-rows', 'aria-hidden': true }, ...selections.map((selection, index) =>
      h('div', { className: 'film-window', key: index },
        h('div', { className: 'film-row', ref: element => { rows.current[index] = element; } },
          ...[...selection, ...selection, ...selection].map((project, i) =>
            h('div', { className: 'film-tile', key: i }, h('img', {
              src: project.src, alt: '', width: 785, height: 430, loading: 'eager', fetchPriority: 'low', decoding: 'async',
            }))))))),
    h('div', { className: 'project-film-veil', 'aria-hidden': true }),
    h('div', { className: 'project-film-caption', 'data-enter': true },
      h('h2', { id: 'project-film-heading' }, 'Idee,', h('br'), h('span', null, 'messe online.')),
      h('a', { href: '#projects', className: 'film-project-link' }, 'Esplora i progetti')));
}

function startAboutScene(section) {
  const stopEntrances = observeEntrances(section);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return stopEntrances;
  const objects = [...section.querySelectorAll('.decoration')].map((element, index) => {
    const style = getComputedStyle(element);
    return {
      image: element.querySelector('img'),
      turn: parseFloat(style.getPropertyValue('--chrome-rest-turn')) || 0,
      facing: parseFloat(style.getPropertyValue('--chrome-facing')) || 1,
      speed: [-0.8, 1, 0.8, -1][index],
    };
  });
  const copy = section.querySelector('.personal-copy');
  const words = [...copy.querySelectorAll('span')];
  let lit = 0;
  let visible = false;
  let frame = 0;
  function update() {
    frame = 0;
    const rect = section.getBoundingClientRect();
    const progress = Math.max(-1, Math.min(1, (innerHeight / 2 - rect.top - rect.height / 2) / ((innerHeight + rect.height) / 2)));
    const bounds = copy.getBoundingClientRect();
    const reading = (innerHeight * .82 - bounds.top) / (bounds.height + innerHeight * .45);
    const count = Math.round(Math.max(0, Math.min(1, reading)) * words.length);
    for (let i = Math.min(count, lit); i < Math.max(count, lit); i++) {
      words[i].classList.toggle('read', i < count);
    }
    lit = count;
    const amplitude = innerWidth < 768 ? 32 : 65;
    objects.forEach(({ image, turn, facing, speed }) => {
      const y = (progress * amplitude * speed).toFixed(2);
      const rotation = (turn + progress * 4 * speed).toFixed(2);
      image.style.transform = `translate3d(0,${y}px,0) rotate(${rotation}deg) scaleX(${facing})`;
    });
  }
  function schedule() {
    if (!visible || document.hidden || reduced.matches || frame) return;
    frame = requestAnimationFrame(update);
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    section.classList.toggle('about-in-view', visible);
    if (visible) schedule();
    else { cancelAnimationFrame(frame); frame = 0; }
  });
  observer.observe(section);
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  return () => {
    stopEntrances?.();
    observer.disconnect();
    cancelAnimationFrame(frame);
    removeEventListener('scroll', schedule);
    removeEventListener('resize', schedule);
    objects.forEach(({ image }) => { image.style.transform = ''; });
  };
}

export function renderAbout(React, onContact, asset, renderButton, ArrowIcon, PhoneIcon) {
  const h = React.createElement;
  const root = React.useRef(null);
  React.useEffect(() => startAboutScene(root.current), []);
  const objects = [
    ['helmet', 'helmet.png', 1254, 1254], ['laptop', 'laptop.png', 1254, 1254],
    ['plane', 'airplane.png', 1254, 1254], ['keyboard', 'keyboard.png', 1536, 1024],
  ];
  const story = [
    'Mi piacciono i numeri e la tecnologia da sempre. Per me vanno a braccetto. Appena scopro uno strumento nuovo, mi viene voglia di provarlo e vedere cosa cambia davvero.',
    'Con l’intelligenza artificiale mi succede di continuo. Apro il computer per leggere una novità e mi ritrovo con quindici schede aperte. Per staccare? Casco, moto e un giro senza troppe tappe.',
  ];
  return h('section', { ref: root, id: 'about', className: 'about-section about-editorial', 'aria-labelledby': 'about-heading' },
    ...objects.map(([name, file, width, height]) =>
      h('div', { key: name, className: `decoration decoration-${name}`, 'aria-hidden': true, 'data-enter': true },
        h('div', { className: 'decoration-float' }, h('img', { src: asset(`about-chrome/${file}`), alt: '', width, height, loading: 'lazy', decoding: 'async' })))),
    h('div', { className: 'about-content' },
      h('h2', { id: 'about-heading', className: 'hero-heading section-heading' }, 'Chi sono'),
      h('p', { className: 'about-introduction' }, 'Piacere, Sebastian.'),
      h('div', { className: 'personal-copy' }, ...story.map(text =>
        h('p', { key: text }, ...text.split(' ').map((word, i) =>
          h(React.Fragment, { key: i }, i > 0 ? ' ' : '', h('span', null, word)))))),
      renderButton(h, ArrowIcon, PhoneIcon, { onClick: onContact })));
}
