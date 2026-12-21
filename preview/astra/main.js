const $ = selector => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

const mobileLayout = matchMedia('(max-width:760px)');
const menu = $('#menu');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', open);
  $('#nav').classList.toggle('open', open);
}
menu.addEventListener('click', () => toggleMenu(menu.getAttribute('aria-expanded') === 'false'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && $('#nav').classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});

// Reuse a small grain tile across the dark and light backgrounds.
const grain = document.createElement('canvas');
grain.width = grain.height = 160;
const brush = grain.getContext('2d');
const pixels = brush.createImageData(160, 160);
for (let i = 0; i < pixels.data.length; i += 4) {
  pixels.data.fill(Math.random() * 255, i, i + 3);
  pixels.data[i + 3] = 255;
}
brush.putImageData(pixels, 0, 0);
document.body.style.setProperty('--noise', 'url(' + grain.toDataURL() + ')');

// Draw each seamless tile only on resize. Translate the two layers independently.
const stage = $('.stage');
function drawField() {
  const width = Math.max(720, stage.clientWidth);
  const height = stage.clientHeight * 1.25;
  if (drawField.size === width + ':' + height) return;
  drawField.size = width + ':' + height;
  const scale = Math.min(1.25, devicePixelRatio, 1400 / width);
  stage.querySelectorAll('canvas').forEach((canvas, layer) => {
    canvas.width = 2 * Math.round(width * scale);
    canvas.height = height * scale;
    const ctx = canvas.getContext('2d');
    const period = canvas.width / 2;
    const columns = Math.round(width / 6);
    for (let row = 0; row < 48; row++) {
      const t = row / 48;
      ctx.fillStyle = layer ? '#60baff' : t < .3 ? '#a7dcff' : '#438aff';
      for (let col = 0; col < columns; col++) {
        const angle = 2 * Math.PI * col / columns;
        const y = .4 + t * .38 + .13 * Math.sin(2 * angle + 4 * t + layer * 3)
          + .07 * Math.cos(3 * angle - 3 * t + layer);
        ctx.globalAlpha = (layer ? .32 : .8) * (1 - t) * (.8 + .2 * Math.cos(3 * angle + t));
        const size = (1.7 - .5 * t) * scale;
        ctx.fillRect(col * period / columns, y * canvas.height, size, size);
      }
    }
    ctx.globalAlpha = 1;
    ctx.drawImage(canvas, 0, 0, period, canvas.height, period, 0, period, canvas.height);
  });
}
let fieldFrame;
new ResizeObserver(() => { cancelAnimationFrame(fieldFrame); fieldFrame = requestAnimationFrame(drawField); }).observe(stage);

const examples = [
  [['bag', 'Nuovo prodotto', 'Foto e specifiche'], ['robot', 'Bozza con AI', 'Titolo, descrizione, attributi e contenuti']],
  [['mail', 'Campagna Ads', 'Nuova richiesta'], ['check', 'Contatto nel gestionale', 'Follow-up programmato']],
  [['copy', 'Lavorazione finita', 'Codice scansionato'], ['check', 'Attività registrata', 'Riepilogo pronto']],
  [['mail', 'Fattura ricevuta', 'Prezzi aggiornati'], ['box', 'Costo per piatto', 'Margine ricalcolato']],
  [['box', 'Libri nel carrello', 'Peso e destinazione'], ['check', 'Spedizione', 'Tariffa applicata']]
];
let example = 0;
const events = document.querySelectorAll('.event');
$('.order').addEventListener('animationiteration', event => {
  if (event.animationName !== 'exchange') return;
  example = (example + 1) % examples.length;
  examples[example].forEach(([icon, action, tool], index) => {
    const node = events[index];
    node.querySelector('i use').setAttribute('href', '#' + icon);
    node.querySelector('div').firstChild.nodeValue = action;
    node.querySelector('small').textContent = tool;
  });
});

const header = $('header');
// Read the height the observer already measured: asking the element forces a reflow.
new ResizeObserver(([entry]) => {
  const box = entry.borderBoxSize?.[0];
  const height = box ? box.blockSize : entry.target.offsetHeight;
  document.documentElement.style.setProperty('--header-height', height + 'px');
}).observe(header);
// Highlight the section that crosses a single reading line below the header.
const navLinks = Array.from(document.querySelectorAll('#nav a:not(.mobile-call)'));
const nav = $('#nav');
// Le voci si spostano solo se cambia la larghezza o il font: misurale allora,
// non a ogni scroll, dove leggere offsetLeft costringe a un nuovo layout.
let linkBoxes = new Map();
let linksStale = true;
function measureLinks() {
  linksStale = false;
  linkBoxes = new Map(navLinks.map(link => [link, [link.offsetLeft, link.offsetWidth]]));
  placeMarker();
}
// Al carico questa misura costringeva a un layout completo mentre la pagina
// stava ancora arrivando: falla quando il browser non ha altro da fare.
const whenIdle = job => window.requestIdleCallback
  ? requestIdleCallback(job, {timeout: 1500})
  : setTimeout(job, 300);
function remeasureLinks() {
  linksStale = true;
  whenIdle(() => { if (linksStale) measureLinks(); });
}
function placeMarker() {
  const link = nav.querySelector('[aria-current]');
  const box = link && linkBoxes.get(link);
  if (!box) return;
  nav.style.setProperty('--start', box[0] + 'px');
  nav.style.setProperty('--size', box[1] + 'px');
}
new ResizeObserver(remeasureLinks).observe(nav);
document.fonts.ready.then(remeasureLinks);
let navObserver;
function observeSections() {
  navObserver?.disconnect();
  const line = Math.round(innerHeight * .28);
  const sectionId = link => link.dataset.section || link.hash.slice(1);
  const sections = [...navLinks.map(link => document.getElementById(sectionId(link))).filter(Boolean), $('.time')];
  // La fascia osservata è alta un pixel: la sezione che la tocca è già
  // nell'entry. Rimisurarla a ogni scroll forzava un layout per sezione.
  const crossing = new Set();
  navObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) crossing.add(entry.target);
      else crossing.delete(entry.target);
    }
    const section = sections.find(item => crossing.has(item));
    const current = section && navLinks.find(link => sectionId(link) === (section.id || 'servizi'));
    for (const link of navLinks) {
      if (link === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    placeMarker();
  }, { rootMargin: `-${line}px 0px -${innerHeight - line - 1}px 0px` });
  sections.forEach(section => navObserver.observe(section));
}
observeSections();
let navResize;
addEventListener('resize', () => {
  clearTimeout(navResize);
  navResize = setTimeout(observeSections, 180);
});
const headerObserver = new IntersectionObserver(([entry]) => header.classList.toggle('compact', !entry.isIntersecting));
headerObserver.observe($('.pitch'));

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    entry.target.classList.toggle('visible', entry.isIntersecting);
    if (entry.isIntersecting) entry.target.classList.add('entered');
  }
});
document.querySelectorAll('[data-motion]').forEach(element => observer.observe(element));

const projects = [...document.querySelectorAll('#showcase .case')];
let selected = 0;
const deck = $('.cases');
const positions = $('.positions');
const folder = '/preview/astra/media/';

projects.forEach((project, index) => {
  const name = project.dataset.project;
  const number = project.dataset.photo.padStart(2, '0');

  const card = document.createElement('a');
  card.href = project.querySelector('a').href;
  card.innerHTML = `
    <img class="mockup" alt="" loading="lazy" decoding="async" width="1440" height="1080" data-src="${folder}project-${number}-640.webp" data-srcset="${folder}project-${number}-640.webp 640w, ${folder}project-${number}-960.webp 960w" sizes="(max-width:760px) 80vw, 40vw">
    <span><img loading="lazy" decoding="async" data-src="${folder}logo-${number}-96.webp" alt="" width="32" height="32"></span>`;
  card.querySelector('span').append(name);
  card.addEventListener('click', event => {
    if (selected !== index) {
      event.preventDefault();
      selectProject(index);
    }
  });
  card.tabIndex = -1;
  deck.append(card);
  const dot = document.createElement('button');
  dot.setAttribute('aria-label', name);
  dot.onclick = () => selectProject(index);
  positions.append(dot);
});

function selectProject(index) {
  const count = projects.length;
  selected = (index + count) % count;
  Array.from(deck.children).forEach((card, i) => {
    const distance = (i - selected + count * 1.5) % count - count / 2;
    card.dataset.place = Math.max(-2, Math.min(2, distance));
    card.inert = Math.abs(distance) > 1;
    if (Math.abs(distance) <= (mobileLayout.matches ? 2 : 1)) card.querySelectorAll('img[data-src]').forEach(img => {
      if (img.dataset.srcset) { img.srcset = img.dataset.srcset; delete img.dataset.srcset; }
      img.src = img.dataset.src; delete img.dataset.src;
    });
    const label = projects[i].querySelector('a').getAttribute('aria-label');
    card.setAttribute('aria-label', distance === 0 ? label : 'Mostra ' + projects[i].dataset.project);
    positions.children[i].setAttribute('aria-pressed', distance === 0);
  });
  projects.forEach((project, i) => { project.hidden = i !== selected; });
}
selectProject(0);
$('#next').onclick = () => selectProject(selected + 1);
$('#prev').onclick = () => selectProject(selected - 1);
deck.onkeydown = event => {
  if (event.key === 'ArrowRight') selectProject(selected + 1);
  if (event.key === 'ArrowLeft') selectProject(selected - 1);
};
let drag;
let suppressProjectClick = false;
deck.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  suppressProjectClick = false;
  drag = { x:event.clientX, y:event.clientY, dx:0, started:performance.now() };
  event.target.setPointerCapture(event.pointerId);
});
deck.addEventListener('dragstart', event => event.preventDefault());
deck.addEventListener('pointermove', event => {
  if (!event.isPrimary || !drag) return;
  const dx = event.clientX - drag.x;
  if (!drag.dx && (Math.abs(dx) < 5 || Math.abs(dx) < Math.abs(event.clientY - drag.y))) return;
  drag.dx = dx;
  deck.classList.add('dragging');
  const limit = deck.clientWidth * .86;
  deck.style.setProperty('--drag-x', Math.max(-limit, Math.min(limit, dx)) + 'px');
});
function finishSwipe(event) {
  if (!event.isPrimary || !drag) return;
  const { dx, started } = drag;
  drag = undefined;
  deck.classList.remove('dragging');
  deck.style.removeProperty('--drag-x');
  if (event.type === 'pointercancel' || Math.abs(dx) < 5) return;
  const quick = performance.now() - started < 260;
  const threshold = event.pointerType === 'touch' ? (quick ? 12 : 18) : (quick ? 30 : deck.clientWidth * .17);
  if (Math.abs(dx) >= threshold) selectProject(selected + (dx < 0 ? 1 : -1));
  suppressProjectClick = true;
}
deck.addEventListener('pointerup', finishSwipe);
deck.addEventListener('pointercancel', finishSwipe);
deck.addEventListener('click', event => {
  if (!suppressProjectClick || !event.detail) return;
  suppressProjectClick = false;
  event.preventDefault();
  event.stopPropagation();
}, true);

// The service examples use only local sample data.
function replay(node) {
  if (!reduced.matches) node.animate([
    { transform: 'translateY(7px)', opacity: .4 }, { transform: 'none', opacity: 1 }
  ], { duration: 360, easing: 'ease-out' });
}
function bindChoice(selector, change) {
  const options = document.querySelectorAll(selector);
  options.forEach((button, index) => {
    button.addEventListener('click', () => {
      options.forEach(item => item.setAttribute('aria-pressed', item === button));
      change(button, index);
    });
  });
}

const buy = $('.buy');
bindChoice('.colors button', button => {
  $('.store').classList.add('manual');
  $('.headphones').style.color = button.style.getPropertyValue('--swatch');
  $('#finish').textContent = button.getAttribute('aria-label');
  buy.textContent = 'Aggiungi +';
  buy.setAttribute('aria-label', 'Simula aggiunta al carrello');
  replay($('.headphones svg'));
});
buy.onclick = () => {
  $('.store').classList.add('manual');
  const added = buy.textContent === 'Aggiungi +';
  buy.textContent = added ? 'Nel carrello ✓' : 'Aggiungi +';
  buy.setAttribute('aria-label', added ? 'Rimuovi dal carrello di esempio' : 'Simula aggiunta al carrello');
  replay(buy);
};
const simulate = $('.simulate');
let rotated = false;
simulate.onclick = () => {
  rotated = !rotated;
  const rows = document.querySelectorAll('.shift-table > div');
  [[1, 2, 'Assente', '18–22'], [1, 3, '12–16', 'Riposo'],
    [2, 2, '18–22', 'Riposo'], [2, 3, 'Riposo', '12–16']].forEach(([row, col, after, before]) => {
    const cell = rows[row].children[col];
    cell.textContent = rotated ? after : before;
    replay(cell);
  });
  $('.rota').classList.toggle('rotated', rotated);
  $('.constraint b').textContent = rotated ? '6 turni coperti' : '1 turno scoperto';
  simulate.querySelector('span').textContent = rotated ? 'Ripristina esempio' : 'Rigenera i turni';
};

const answers = [
  'Sala 24.000 € e asporto 8.000 €. L’asporto vale il 25% degli incassi. Confronta il margine dei due canali.',
  'Materie prime 9.600 €, personale 9.000 €, altre spese 3.800 €. Confronta i prezzi dei fornitori per ingrediente.',
  'Restano 7.200 €, il 22,5% delle entrate. Verifica quali piatti vendi spesso con un margine basso.'
];
const ask = $('.ask');
$('#hint p').textContent = answers[0];
ask.onclick = () => {
  const open = $('#hint').hidden;
  $('#hint').hidden = !open;
  $('.ledger').hidden = open;
  ask.setAttribute('aria-expanded', open);
  ask.querySelector('span').textContent = open ? 'Torna ai conti' : 'Chiedi all’AI';
  replay(open ? $('#hint') : $('.ledger'));
};
bindChoice('.prompts button', (_, index) => {
  $('#hint p').textContent = answers[index];
  replay($('#hint p'));
});

// Keep native details semantics, including when motion is disabled.
const steps = [...document.querySelectorAll('.steps details')];
const animations = new WeakMap();
function expand(item, open) {
  const previous = animations.get(item);
  if (!previous && item.open === open) return;
  const start = item.offsetHeight;
  previous?.cancel();
  animations.delete(item);
  item.open = open;
  if (reduced.matches) return;
  const end = item.offsetHeight;
  item.open = true;
  const effect = item.animate([{height: start + 'px'}, {height: end + 'px'}],
    { duration: 380, easing: 'cubic-bezier(.22,.75,.22,1)' });
  animations.set(item, effect);
  effect.onfinish = () => {
    if (animations.get(item) !== effect) return;
    item.open = open;
    animations.delete(item);
  };
}
function activateStep(index, fromScroll = false) {
  steps.forEach((step, i) => {
    if (!fromScroll) return expand(step, i === index);
    animations.get(step)?.cancel();
    animations.delete(step);
    const open = i === index;
    if (step.open === open) return;
    step.open = open;
    if (open) replay(step.querySelector('p'));
  });
  document.querySelectorAll('.layer').forEach((layer, i) => layer.classList.toggle('selected', i === index));
  $('.stack').dataset.step = index;
}
const faqs = [...document.querySelectorAll('.questions details')];
let activeFaq = faqs.find(item => item.open);
document.querySelectorAll('details summary').forEach(summary => {
  summary.onclick = event => {
    event.preventDefault();
    const item = summary.parentElement;
    const index = steps.indexOf(item);
    if (index >= 0) activateStep(index);
    else if (faqs.includes(item)) {
      const next = activeFaq === item ? undefined : item;
      if (activeFaq) expand(activeFaq, false);
      activeFaq = next;
      if (activeFaq) expand(activeFaq, true);
    }
  };
});
activateStep(0);

const method = $('#metodo');
const pin = $('.pin');
let lastSection = 0;
let frame = 0;
let mobileMethodDistance = 0;
let methodStale = true;
new ResizeObserver(() => { methodStale = true; followScroll(); }).observe(method);
function followScroll() {
  if (frame || reduced.matches || !method.classList.contains('visible')) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    // Rimandata a qui: al carico costringeva a uno stile e un layout completi
    // mentre la sezione era ancora lontana.
    if (methodStale) {
      methodStale = false;
      if (mobileLayout.matches) mobileMethodDistance = method.clientHeight - parseFloat(getComputedStyle(pin).minHeight);
    }
    const bounds = method.getBoundingClientRect();
    const distance = mobileLayout.matches ? mobileMethodDistance : bounds.height - pin.offsetHeight;
    if (distance < 10) return;
    const progress = Math.max(0, Math.min(1, -bounds.top / distance));
    const section = Math.round(progress * (steps.length - 1));
    if (lastSection !== section) {
      lastSection = section;
      activateStep(section, true);
    }
  });
}
addEventListener('scroll', followScroll, {passive:true});
new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting) requestAnimationFrame(followScroll);
}).observe(method);

const dock = $('.dock');
const uses = [...dock.children].map(button => button.dataset.description);
const duplicate = dock.cloneNode(true);
duplicate.setAttribute('aria-hidden', 'true');
duplicate.querySelectorAll('button').forEach(button => button.tabIndex = -1);
const rail = $('.rail');
rail.append(duplicate);
const band = $('.tool-band');
const toolButtons = [...band.querySelectorAll('button')];
let shownTool = -1;
let previewTimer;
let centreObserver;
function selectTool(index) {
  if (index === shownTool) return;
  shownTool = index;
  toolButtons.forEach((item, i) => item.setAttribute('aria-pressed', i % uses.length === index));
  $('.tools strong').textContent = toolButtons[index].getAttribute('aria-label');
  $('.tools p span').textContent = uses[index];
  if (!mobileLayout.matches) replay($('.tools p'));
}

let focusedStart = 0;
let focusedEnd = -1;
function drawToolFocus(position) {
  const radius = 1.25;
  const start = Math.max(0, Math.ceil(position - radius));
  const end = Math.min(toolButtons.length - 1, Math.floor(position + radius));
  for (let i = focusedStart; i <= focusedEnd; i++) {
    if (i < start || i > end) toolButtons[i].style.removeProperty('--tool-focus');
  }
  for (let i = start; i <= end; i++) {
    const proximity = 1 - Math.abs(position - i) / radius;
    // Due decimali: la terza cifra cambiava a ogni passo e rifaceva lo stile
    // dell'icona senza alcuna differenza visibile.
    const focus = (proximity * proximity * (3 - 2 * proximity)).toFixed(2);
    if (toolButtons[i].style.getPropertyValue('--tool-focus') !== focus)
      toolButtons[i].style.setProperty('--tool-focus', focus);
  }
  focusedStart = start;
  focusedEnd = end;
}

// Geometria del nastro: cambia solo quando cambia la larghezza, misurala li`.
const bandGeometry = {half: 0, lap: 0, slot: 0, span: 0};
let marqueeBase = null;
function measureBand() {
  bandGeometry.half = band.getBoundingClientRect().width / 2;
  bandGeometry.lap = dock.offsetWidth;
  bandGeometry.slot = bandGeometry.lap / uses.length;
  bandGeometry.span = bandGeometry.lap / 20 * 1000;
  marqueeBase = null;
}
// Avanzamento del nastro. Prima lo si ricavava dal rettangolo di `.dock`, che
// pero` si muove, e chiederlo di continuo obbligava il browser a rifare stile e
// layer. Anche interrogare l'animazione a ogni passo la riporta dal compositor
// al thread principale: l'istante di partenza si legge una volta sola a ogni
// ripresa e da li` basta l'orologio della pagina.
function marqueeShift() {
  if (marqueeBase === null) {
    const marquee = rail.getAnimations().find(item => item.animationName === 'mobile-marquee');
    if (!marquee || marquee.startTime == null) return null;
    marqueeBase = Number(marquee.startTime);
  }
  const span = bandGeometry.span;
  if (!span) return null;
  const run = (Number(document.timeline.currentTime) - marqueeBase) % span;
  return bandGeometry.lap * ((run + span) % span) / span;
}
function followTools() {
  if (!band.classList.contains('visible') || previewTimer || band.matches(':has(:focus-visible)') ||
      (!mobileLayout.matches && matchMedia('(hover:hover)').matches && band.matches(':hover'))) return;
  let relative;
  if (band.classList.contains('playing')) {
    const shift = marqueeShift();
    if (shift === null || !bandGeometry.slot) return;
    relative = (bandGeometry.half + band.scrollLeft + shift) / bandGeometry.slot;
  } else {
    const row = dock.getBoundingClientRect();
    const box = band.getBoundingClientRect();
    if (!row.width) return;
    relative = (box.left + box.width / 2 - row.left) / (row.width / uses.length);
  }
  if (mobileLayout.matches) drawToolFocus(relative - .5);
  const slot = Math.floor(relative);
  selectTool(((slot % uses.length) + uses.length) % uses.length);
}

// On desktop, update the label when an icon crosses the center strip.
new ResizeObserver(([entry]) => {
  centreObserver?.disconnect();
  band.style.setProperty('--band-width', entry.contentRect.width + 'px');
  if (mobileLayout.matches) {
    band.style.setProperty('--tool-lap', dock.offsetWidth + 'px');
    band.style.setProperty('--tool-duration', dock.offsetWidth / 20 + 's');
    measureBand();
  } else {
    const edge = Math.max(0, entry.contentRect.width / 2 - 1);
    centreObserver = new IntersectionObserver(followTools, {root:band, rootMargin:'0px -' + edge + 'px'});
    toolButtons.forEach(button => centreObserver.observe(button));
  }
  followTools();
}).observe(band);
let toolsManuallyScrolled = false;
let toolFocusTimer;
// Un passo ogni 200ms invece che a ogni frame. Il nastro avanza 20px al secondo,
// quindi fra un passo e l'altro l'icona si alza di 0,2px: non si vede. Un ciclo
// a ogni frame, invece, obbligava il browser a costruire ogni frame dal thread
// principale per tutto il tempo in cui il nastro restava a schermo.
function trackToolFocus() {
  followTools();
  toolFocusTimer = setTimeout(trackToolFocus, 200);
}
function syncToolAutoplay() {
  const enabled = mobileLayout.matches && !reduced.matches && !toolsManuallyScrolled;
  band.classList.toggle('autoplay', enabled);
  const playing = enabled && !document.hidden && band.classList.contains('visible');
  band.classList.toggle('playing', playing);
  clearTimeout(toolFocusTimer);
  marqueeBase = null;
  if (playing) trackToolFocus();
}
let toolTouchActive = false;
let toolSnapTimer;
let toolSnapFrame;
function scheduleToolSnap() {
  clearTimeout(toolSnapTimer);
  if (toolTouchActive || toolSnapFrame !== undefined || !mobileLayout.matches || !toolsManuallyScrolled) return;
  // Scroll events continue during the native fling. Align only when it has settled.
  toolSnapTimer = setTimeout(() => {
    const slot = dock.offsetWidth / uses.length;
    if (!slot) return;
    const from = band.scrollLeft;
    const centered = Math.round(from / slot) * slot;
    const target = Math.min(band.scrollWidth - band.clientWidth, Math.max(0, centered));
    if (Math.abs(from - target) < 1) return;
    if (reduced.matches) { band.scrollLeft = target; return; }
    const started = performance.now();
    function alignTool(now) {
      const progress = Math.min(1, (now - started) / 260);
      band.scrollLeft = from + (target - from) * (1 - (1 - progress) ** 3);
      toolSnapFrame = progress < 1 ? requestAnimationFrame(alignTool) : undefined;
    }
    toolSnapFrame = requestAnimationFrame(alignTool);
  }, 130);
}
function pauseToolAutoplay() {
  if (!mobileLayout.matches) return;
  clearTimeout(toolSnapTimer);
  cancelAnimationFrame(toolSnapFrame);
  toolSnapFrame = undefined;
  toolsManuallyScrolled = true;
  if (!band.classList.contains('autoplay')) return;
  // Transfer the visible CSS transform to native scrolling before the swipe starts.
  const transform = getComputedStyle(rail).transform;
  const offset = transform === 'none' ? 0 : -new DOMMatrixReadOnly(transform).m41;
  syncToolAutoplay();
  band.scrollLeft = offset;
  followTools();
}
band.addEventListener('pointerdown', pauseToolAutoplay, {passive:true});
band.addEventListener('wheel', pauseToolAutoplay, {passive:true});
band.addEventListener('touchstart', () => {
  toolTouchActive = true;
  clearTimeout(toolSnapTimer);
  pauseToolAutoplay();
}, {passive:true});
function releaseToolTouch(event) {
  toolTouchActive = event.touches.length > 0;
  scheduleToolSnap();
}
band.addEventListener('touchend', releaseToolTouch, {passive:true});
band.addEventListener('touchcancel', releaseToolTouch, {passive:true});
reduced.addEventListener('change', syncToolAutoplay);
document.addEventListener('visibilitychange', syncToolAutoplay);
new IntersectionObserver(([entry]) => {
  band.classList.toggle('visible', entry.isIntersecting);
  syncToolAutoplay();
  if (entry.isIntersecting) followTools();
}).observe(band);
function configureToolInput() {
  [...dock.children].forEach(button => button.tabIndex = mobileLayout.matches ? -1 : 0);
  clearTimeout(previewTimer);
  previewTimer = null;
  if (!mobileLayout.matches) band.scrollLeft = 0;
  syncToolAutoplay();
  requestAnimationFrame(followTools);
}
mobileLayout.addEventListener('change', configureToolInput);
configureToolInput();
let toolScrollFrame;
band.addEventListener('scroll', () => {
  if (!mobileLayout.matches) return;
  cancelAnimationFrame(toolScrollFrame);
  toolScrollFrame = requestAnimationFrame(followTools);
  scheduleToolSnap();
},{passive:true});
toolButtons.forEach((button, i) => {
  const index = i % uses.length;
  button.onfocus = () => { if (!mobileLayout.matches) selectTool(index); };
  button.onpointerenter = event => {
    if (!mobileLayout.matches && event.pointerType === 'mouse') selectTool(index);
  };
  button.onclick = () => {
    if (mobileLayout.matches) return;
    selectTool(index);
    clearTimeout(previewTimer);
    previewTimer = setTimeout(() => {
      previewTimer = null;
      followTools();
    }, 1800);
  };
});
band.onpointerleave = event => {
  if (event.pointerType !== 'mouse') return;
  clearTimeout(previewTimer);
  previewTimer = null;
  requestAnimationFrame(followTools);
};
band.onfocusout = () => requestAnimationFrame(followTools);

const repeats = $('#repeats');
const minutes = $('#minutes');
const workdays = $('#days');
const task = $('#task');
const scenarios = [
  ['Inventario', 'Articoli per inventario', 'Minuti per articolo', $('#scenario').textContent, 60, 2, 4],
  ['Prenotazioni', 'Prenotazioni al giorno', 'Minuti per prenotazione', 'Rispondi al telefono, controlli i posti liberi, segni nome e orario e mandi la conferma. Quante prenotazioni prendi in un giorno?', 12, 3, 24],
  ['Ordini clienti', 'Ordini al giorno', 'Minuti per ordine', 'Il corriere ritira i pacchi. Aggiorni lo stato di ogni ordine e mandi il codice per seguire la spedizione. Quanto ci metti?', 15, 2, 20],
  ['Preventivi', 'Preventivi al giorno', 'Minuti per preventivo', 'Riprendi il listino, calcoli lo sconto, prepari il PDF e lo invii al cliente. Quanti preventivi prepari al giorno?', 3, 20, 20],
  ['Fatture', 'Fatture al giorno', 'Minuti per fattura', 'Apri ogni fattura e riporti fornitore, imponibile, IVA e data di scadenza nello scadenzario. Quanto tempo ti prende?', 8, 4, 20]
];
function updateTime() {
  scenarios[task.selectedIndex].splice(4, 3, repeats.value, minutes.value, workdays.value);
  const daily = repeats.value * minutes.value;
  for (const input of [repeats, minutes, workdays]) {
    input.previousElementSibling.querySelector('output').value = input.value;
    input.style.setProperty('--amount', (input.value - input.min) / (input.max - input.min) * 100 + '%');
  }
  $('#daily').textContent = daily + ' min';
  $('#operation').textContent = repeats.value + ' × ' + minutes.value + ' min';
  $('#days-count').textContent = workdays.value;
  const monthly = daily * workdays.value;
  const hours = Math.floor(monthly / 60);
  const rest = monthly % 60;
  const total = [hours && hours + ' h', rest && rest + ' min'].filter(Boolean).join(' ');
  $('.receipt-total').textContent = total;
}
[repeats, minutes, workdays].forEach(input => input.oninput = updateTime);
task.onchange = () => {
  const [name, units, duration, scenario, count, time, frequency] = scenarios[task.selectedIndex];
  const inventory = task.selectedIndex === 0;
  $('#frequency').textContent = inventory ? 'Inventari al mese' : 'Giorni di lavoro al mese';
  $('#count-label').textContent = inventory ? 'Inventari al mese' : 'Giorni di lavoro';
  repeats.max = inventory ? 250 : 60;
  repeats.value = count;
  minutes.value = time;
  workdays.value = frequency;
  updateTime();
  $('#line-item').textContent = name;
  $('#units').textContent = units;
  $('#duration').textContent = duration;
  $('#scenario').textContent = scenario;
  replay($('.ticket'));
};
task.onchange();
$('#discuss').onclick = () => {
  const message = $('#message');
  if (!message.value.trim() || message.value === message.dataset.suggestion) {
    message.value = task.value + ' ci richiede circa ' + $('.receipt-total').textContent +
      ' al mese (' + repeats.value + ' ' + $('#units').textContent.toLowerCase() + ' × ' + minutes.value +
      ' min × ' + workdays.value + (task.selectedIndex ? ' giorni' : ' inventari') +
      '). Vorrei capire come semplificare questo passaggio.\n';
    message.dataset.suggestion = message.value;
  }
};

const email = 'info@sebastian-marzola.it';
const form = $('#brief-form');
const submit = form.querySelector('button[type="submit"]');
const result = $('#result');
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submit.disabled) return;
  const topics = Array.from(document.querySelectorAll('.choices :checked'), item => item.value);
  const fields = new FormData(form);
  const payload = {
    type: 'contact',
    nome: fields.get('nome').trim(),
    email: fields.get('email').trim(),
    progetto: topics.join(', ') || 'Un nuovo progetto',
    messaggio: fields.get('messaggio').trim()
  };
  if (!payload.nome || !payload.messaggio) {
    result.textContent = 'Scrivi il tuo nome e un breve messaggio.';
    return;
  }
  submit.disabled = true;
  result.textContent = 'Invio in corso…';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch('https://sebastian-chat.sebastianmarzola-work.workers.dev/', {
      method:'POST', credentials:'omit', headers:{'Content-Type':'text/plain'},
      body: JSON.stringify(payload), signal:controller.signal
    });
    const data = await response.json();
    if (!response.ok || data.error || !(data.ok === true || data.success === true)) throw new Error();
    result.textContent = 'Richiesta ricevuta. Ti rispondo entro 24 ore.';
    form.reset();
    delete $('#message').dataset.suggestion;
  } catch {
    result.textContent = 'Invio non confermato. I tuoi dati sono ancora qui. Puoi anche scrivermi all’indirizzo qui sotto.';
  } finally {
    clearTimeout(timeout);
    submit.disabled = false;
  }
});
$('#address-copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(email);
    $('#feedback').textContent = 'Indirizzo copiato';
  } catch {
    const range = document.createRange();
    range.selectNodeContents($('.email a'));
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    $('#feedback').textContent = 'Indirizzo selezionato. Usa Copia per salvarlo.';
  }
};

document.addEventListener('visibilitychange', () => document.body.classList.toggle('page-idle', document.hidden));

async function welcome() {
  const root = document.documentElement;
  const logo = $('.arrival-mark');
  const counter = $('.arrival-progress');
  const minimumDuration = 1800;
  let frame;
  const target = $('.brand img');
  const controller = new AbortController();
  const options = { passive:true, signal:controller.signal };
  function finish() {
    cancelAnimationFrame(frame);
    controller.abort();
    root.classList.remove('arriving', 'docking');
  }
  clearTimeout(window.introGuard);
  if (!root.classList.contains('arriving') || scrollY > 0 || !logo.animate) return finish();

  for (const event of ['wheel', 'touchstart', 'keydown', 'pointerdown', 'pagehide']) {
    window.addEventListener(event, finish, options);
  }
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const images = document.querySelectorAll('.portrait img, .arrival-mark img, .brand img, .cases a:not([inert]) img');
  const ready = Promise.allSettled([document.fonts.ready, ...Array.from(images, img => {
    img.loading = 'eager';
    return img.decode();
  })]);
  const started = performance.now();
  function updateProgress(now) {
    const percent = Math.min(99, 1 + Math.floor(98 * (now - started) / minimumDuration));
    const label = percent + '%';
    if (counter.textContent !== label) counter.textContent = label;
    if (percent < 99) frame = requestAnimationFrame(updateProgress);
  }
  frame = requestAnimationFrame(updateProgress);
  try {
    await Promise.all([wait(minimumDuration), Promise.race([ready, wait(2300)])]);
    if (!root.classList.contains('arriving') || scrollY || reduced.matches) return;
    cancelAnimationFrame(frame);
    counter.textContent = '100%';
    await wait(180);
    if (!root.classList.contains('arriving') || scrollY || reduced.matches) return;
    window.addEventListener('resize', finish, options);
    if (mobileLayout.matches) {
      const start = logo.getBoundingClientRect();
      const end = target.getBoundingClientRect();
      const dx = end.left + end.width / 2 - start.left - start.width / 2;
      const dy = end.top + end.height / 2 - start.top - start.height / 2;
      root.classList.add('docking');
      await logo.animate([
        {transform:'translate(0,0) scale(1)'},
        {transform:'translate(' + dx + 'px,' + dy + 'px) scale(' + end.width / start.width + ')'}
      ], {duration:740, easing:'cubic-bezier(.68,0,.18,1)', fill:'forwards'}).finished;
    } else {
      await logo.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.92)'}],
        {duration:240,easing:'ease-out',fill:'forwards'}).finished;
    }
    if (!root.classList.contains('arriving') || reduced.matches) return;
    const entrance = (selector, delay, distance) => {
      const element = $(selector);
      if (!element) return;
      element.animate([
        { opacity:0, transform:'translateY(' + distance + 'px)' },
        { opacity:1, transform:'translateY(0)' }
      ], {duration:640, delay, easing:'cubic-bezier(.18,.76,.22,1)', fill:'backwards'});
    };
    entrance('#headline', 0, 24);
    entrance('.pitch p', 90, 16);
    entrance('.buttons', 160, 12);
    entrance('.portrait img', 180, 34);
    entrance('.pathways', 330, 14);
    entrance('#sm-consent', 360, 12);
  } finally {
    finish();
  }
}

welcome().finally(() => {
  // Prepare the floating illustrations and tool icons without competing with the portrait.
  if (navigator.connection?.saveData) return;
  const warm = () => {
    for (const image of document.querySelectorAll('.chrome-art img, .dock:first-child img')) {
      image.fetchPriority = 'low';
      image.loading = 'eager';
      image.decode().catch(() => {});
    }
  };
  if ('requestIdleCallback' in window) requestIdleCallback(warm, {timeout:1400});
  else setTimeout(warm, 300);
});
