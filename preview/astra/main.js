const $ = selector => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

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

// Draw once at each size. The compositor moves the finished field.
const wave = $('.stage canvas');
const echo = $('.echo');
function drawField() {
  const width = wave.clientWidth;
  const height = wave.clientHeight;
  const scale = Math.min(2, devicePixelRatio);
  echo.width = wave.width = width * scale;
  echo.height = wave.height = height * scale;
  const ctx = wave.getContext('2d');
  ctx.scale(scale, scale);
  const back = echo.getContext('2d');
  back.scale(scale, scale);
  for (let row = 0; row < 64; row++) {
    const depth = row / 63;
    ctx.fillStyle = depth < .37 ? '#9fdcff' : '#419bff';
    for (let x = -10; x < width + 10; x += 5.5) {
      const t = x / width;
      const y = .44 + depth * .43 + .12 * Math.sin(t * 11 + depth * 4.7 - 1.1)
        + .08 * Math.cos(t * 17 - depth * 4.2 + 1.7);
      ctx.globalAlpha = (.18 + .63 * Math.pow(1 - depth, 2)) * (.68 + .32 * Math.sin(t * 18 + depth * 4));
      const size = 1.65 - depth * .5;
      ctx.fillRect(x, y * height, size, size);
      if (row % 2 === 0) {
        back.fillStyle = '#52abff';
        back.globalAlpha = .52 * (1 - depth);
        back.fillRect(x, (.45 + depth * .4 + .16 * Math.cos(t * 9 + depth * 2)) * height, 1.6, 1.6);
      }
    }
  }
  ctx.fillStyle = '#d7eaff';
  for (let n = 0; n < width * .62; n++) {
    ctx.globalAlpha = Math.random() * .52;
    const size = Math.random() * 1.6;
    ctx.fillRect(Math.random() * width, Math.random() * height, size, size);
  }
}
new ResizeObserver(drawField).observe(wave);

// Cycle the examples on the same timeline as the light travelling across the hero.
const examples = [
  [['copy', 'Foto di una fattura', 'Rush AI · Ristorante'], ['box', 'Margine per piatto', 'Costi aggiornati']],
  [['bag', 'Un libro per Tokyo', 'Panozzo Editore'], ['box', 'Spedizione calcolata', 'Peso e destinazione']],
  [['copy', 'Una VHS da convertire', 'Linea Video'], ['bolt', 'Servizio in fattura', 'Codice lavorazione']]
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

const loop = $('.logos').cloneNode(true);
loop.setAttribute('aria-hidden', true);
$('.track').append(loop);
const pauses = document.querySelectorAll('.pause');
function pauseMotion(paused) {
  document.body.classList.toggle('paused', paused);
  pauses.forEach(button => {
    button.setAttribute('aria-pressed', paused);
    button.setAttribute('aria-label', paused ? 'Riprendi le animazioni' : 'Metti in pausa le animazioni');
  });
}
pauses.forEach(button => button.onclick = () => pauseMotion(!document.body.classList.contains('paused')));

const hero = $('.hero');
hero.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || reduced.matches || document.body.classList.contains('paused')) return;
  echo.style.translate = (event.clientX / innerWidth - .5) * 55 + 'px ' + (event.clientY / innerHeight - .5) * 45 + 'px';
});
const header = $('header');
// Highlight the section that crosses a single reading line below the header.
const navLinks = Array.from(document.querySelectorAll('#nav a'));
let navObserver;
function observeSections() {
  navObserver?.disconnect();
  const line = Math.round(innerHeight * .28);
  navObserver = new IntersectionObserver(() => {
    const current = navLinks.find(link => {
      const bounds = $(link.hash).getBoundingClientRect();
      return bounds.top <= line && line < bounds.bottom;
    });
    for (const link of navLinks) {
      if (link === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }, { rootMargin: `-${line}px 0px -${innerHeight - line - 1}px 0px` });
  navLinks.forEach(link => navObserver.observe($(link.hash)));
}
observeSections();
addEventListener('resize', observeSections);
const headerObserver = new IntersectionObserver(([entry]) => header.classList.toggle('compact', !entry.isIntersecting));
headerObserver.observe($('.pitch'));

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) entry.target.classList.toggle('visible', entry.isIntersecting);
});
document.querySelectorAll('[data-motion]').forEach(element => observer.observe(element));

const projects = [
  ['Vertical Sport', 'vertical-sport', 2, 'Da Magento a Shopify in un mese.',
    'Il catalogo era difficile da esportare e il negozio comunicava male con il gestionale. Ho coordinato la migrazione, riorganizzato filtri e varianti e automatizzato lo scambio dei dati.', true],
  ['Rush AI', 'rush-ai', 1, 'Quanto costa davvero quel piatto?',
    'Per Rush AI ho curato il sito e seguito lo sviluppo della piattaforma. Un ristoratore può caricare la foto di una fattura, aggiornare le scorte e vedere come cambia il margine di ogni ricetta.'],
  ['ViDi', 'vidi-creative-studios', 7, 'Quattro servizi da spiegare in tre lingue.',
    'Per ViDi Creative Studios ho organizzato il sito intorno ai servizi dello studio. Chi lo visita può passare dalla strategia alle campagne e alle automazioni nella propria lingua.'],
  ['Linea Video', 'linea-video', 8, 'Dal nastro alla fattura.',
    'Ho portato il lavoro di un laboratorio video in un gestionale. I codici identificano le lavorazioni e il team può seguirle dalla registrazione del materiale alla fattura finale.'],
  ['Henneha', 'henneha', 3, 'Un kit per capelli, composto da chi lo usa.',
    'Ho costruito su Shopify percorsi che guidano la scelta dei prodotti e schede che aiutano a combinarli. Chi compra può comporre il proprio kit direttamente nello store.', true],
  ['Animatrail', 'animatrail', 4, 'Il catalogo lo aggiorna il team.',
    'Ho progettato il percorso di acquisto e organizzato il pannello di gestione. Il team può aggiornare i prodotti dello store senza passare ogni volta dallo sviluppatore.', true],
  ['Panozzo Editore', 'panozzo-editore', 5, 'Libri da spedire in tutto il mondo.',
    'Il catalogo riunisce volumi cartacei ed ebook. Ho configurato il cambio valuta, il ritiro in sede e il calcolo delle spedizioni in base a peso e destinazione.', true],
  ['Aletheia', 'aletheia-marketing', 6, 'I clienti dell’agenzia al centro della pagina.',
    'Per Aletheia Marketing ho costruito un sito che mette insieme posizionamento, servizi e portfolio. Chi deve scegliere l’agenzia può vedere come lavora sui progetti dei clienti.'],
  ['SBAM', 'sbam-studio', 9, 'SBAM, anche su WordPress.',
    'Ho portato il linguaggio visivo di SBAM Studio su WordPress. Il team ha uno spazio per raccontare i progetti di comunicazione e branding con la propria voce.', true],
  ['Stella', 'polisportiva-stella', 10, 'Più discipline, una sola segreteria.',
    'Per la Polisportiva Stella di Rimini ho riunito iscritti, ordini e fatturato in un gestionale. La segreteria può consultare i dati per disciplina sportiva e categoria.', true],
];

let selected = 0;
const deck = $('.cases');
const positions = $('.positions');
const showcase = $('#showcase');
const folder = '/preview/jack/images/portfolio/';
const caseURL = slug => '/preview/jack/progetti/' + slug + '/';

projects.forEach(([name, slug, photo], index) => {
  const number = String(photo).padStart(2, '0');
  const extension = [1, 9, 10].includes(photo) ? 'png' : 'webp';
  const card = document.createElement('a');
  card.href = caseURL(slug);
  card.target = '_blank';
  card.rel = 'noopener';
  card.innerHTML = `
    <img class="mockup" alt="" width="1440" height="1080" src="${folder}project-${number}.webp">
    <span><img src="${folder}logo-${number}.${extension}" alt="" width="32" height="32">${name}</span>`;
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
    card.setAttribute('aria-label', (distance === 0 ? 'Apri in una nuova scheda ' : 'Mostra ') + projects[i][0]);
    positions.children[i].setAttribute('aria-pressed', distance === 0);
  });
  const [name, slug, , title, description, credit] = projects[selected];
  showcase.innerHTML = `
    <div class="case">
      <h3>${title}</h3>
      <p>${description}</p>
      ${credit ? '<small>Progetto realizzato per DT Ecommerce Consulting</small>' : ''}
      <a class="text-link" href="${caseURL(slug)}" target="_blank" rel="noopener">Scopri ${name}<span class="sr"> (nuova scheda)</span> <svg aria-hidden="true" class="icon up"><use href="#arrow"/></svg></a>
    </div>`;
}
selectProject(0);
$('#next').onclick = () => selectProject(selected + 1);
$('#prev').onclick = () => selectProject(selected - 1);
deck.onkeydown = event => {
  if (event.key === 'ArrowRight') selectProject(selected + 1);
  if (event.key === 'ArrowLeft') selectProject(selected - 1);
};
let startX;
deck.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  startX = event.clientX;
  event.target.setPointerCapture(event.pointerId);
});
deck.addEventListener('dragstart', event => event.preventDefault());
deck.addEventListener('pointercancel', () => { startX = undefined; });
deck.addEventListener('pointerup', event => {
  if (!event.isPrimary || startX === undefined) return;
  const dx = event.clientX - startX;
  startX = undefined;
  if (Math.abs(dx) < 40) return;
  selectProject(selected - Math.sign(dx));
  // Suppress the synthetic click following this swipe only.
  const suppress = click => { click.preventDefault(); click.stopPropagation(); };
  deck.addEventListener('click', suppress, { capture: true, once: true });
  setTimeout(() => deck.removeEventListener('click', suppress, true), 350);
});

// All four examples use local demonstration data.
const days = ['Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì'];
const times = ['09:00', '15:30', '10:15', '16:00', '11:30'];
const dates = document.querySelectorAll('.dates button');
function book(index) {
  dates.forEach((day, i) => day.setAttribute('aria-pressed', i === index));
  $('#visit').textContent = days[index] + ' ' + (index + 11) + ' · ' + times[index];
  $('.calendar-tab span').textContent = days[index].slice(0, 3).toUpperCase();
  $('.calendar-tab b').textContent = index + 11;
  $('.booking .toast span').textContent = 'Visita confermata · ' + times[index];
  replay($('.booking .toast'));
}
dates.forEach((button, index) => {
  button.onclick = () => {
    $('.booking').classList.add('manual');
    book(index);
  };
});
let currentDay = 1;
$('.calendar-tab').addEventListener('animationiteration', () => {
  currentDay = (currentDay + 1) % dates.length;
  book(currentDay);
});

function replay(node) {
  if (!reduced.matches && !document.body.classList.contains('paused')) node.animate([
    { transform: 'translateY(8px)', opacity: 0 }, { transform: 'none', opacity: 1 }
  ], { duration: 380, easing: 'ease-out' });
}
const [minus, plus] = document.querySelectorAll('.qty button');
function quantity(value) {
  $('.qty output').value = value;
  minus.disabled = value === 1;
  plus.disabled = value === 12;
  $('.stock-meter').style.setProperty('--remaining', (12 - value) / 12);
  $('.total strong').textContent = 49 * value + ' €';
  $('#inventory').textContent = 12 - value + (value === 11 ? ' disponibile' : ' disponibili') + ' in magazzino';
}
quantity(1);
minus.onclick = () => quantity(Number($('.qty output').value) - 1);
plus.onclick = () => quantity(Number($('.qty output').value) + 1);

// The diagram loops until the visitor starts a request manually.
const flow = $('.flow');
const flowStates = document.querySelectorAll('.split small');
let flowTimer;
$('.trigger').onclick = () => {
  clearTimeout(flowTimer);
  flow.classList.add('manual');
  flow.classList.remove('sent');
  flowStates[0].textContent = 'Creazione…';
  flowStates[1].textContent = 'In coda…';
  $('.flow [role=status]').textContent = 'Simulazione in corso';
  const instant = reduced.matches || document.body.classList.contains('paused');
  flowTimer = setTimeout(() => {
    flow.classList.add('sent');
    flowStates[0].textContent = 'Attività creata';
    flowStates[1].textContent = 'Email inviata';
    $('.flow [role=status]').textContent = 'Attività creata e conferma inviata';
  }, instant ? 0 : 500);
};
const periods = document.querySelectorAll('.chart-head button');
const sample = [[4, 8, 6, 12, 9, 15, 11], [58, 76, 64, 82]];
function showOrders(index) {
  periods.forEach((button, i) => button.setAttribute('aria-pressed', i === index));
  const values = sample[index];
  $('#sum').textContent = values.reduce((total, count) => total + count, 0);
  $('#point').textContent = index ? 'Nel mese' : 'Nella settimana';
  $('.bars').replaceChildren(...values.map((value, i) => {
    const bar = document.createElement('button');
    bar.style.setProperty('--level', value / Math.max(...values));
    bar.style.animationDelay = i * 55 + 'ms';
    bar.textContent = index ? 'Sett. ' + (i + 1) : 'LMMGVSD'[i];
    const label = (index ? 'Settimana ' + (i + 1) : days[i] || ['Sabato','Domenica'][i-5]) + ' · ' + value + ' ordini';
    bar.setAttribute('aria-label', label);
    const highlight = () => {
      $('#point').textContent = label;
      for (const other of $('.bars').children) other.classList.toggle('highlight', other === bar);
    };
    bar.onpointerenter = bar.onfocus = bar.onclick = highlight;
    return bar;
  }));
}
showOrders(0);
periods.forEach((button, i) => { button.onclick = () => showOrders(i); });

const repeats = $('#repeats');
const minutes = $('#minutes');
const workdays = $('#days');
const task = $('#task');
const scenarios = [
  ['Ordini Shopify', 'Ordini al giorno', 'Minuti per ordine', $('#scenario').textContent],
  ['Fatture fornitori', 'Fatture al giorno', 'Minuti per fattura', 'Apri il PDF, cerchi i codici articolo, riporti quantità e prezzi nel gestionale e controlli il totale. Quante volte lo fai?'],
  ['Preventivi nel CRM', 'Preventivi al giorno', 'Minuti per preventivo', 'Apri la richiesta, copi i dati del cliente, assegni un commerciale e imposti il promemoria. Quanti minuti ti servono per un preventivo?']
];
function updateTime() {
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
  const [name, units, duration, scenario] = scenarios[task.selectedIndex];
  $('#line-item').textContent = name;
  $('#units').textContent = units;
  $('#duration').textContent = duration;
  $('#scenario').textContent = scenario;
  replay($('.ticket'));
};
task.onchange();
updateTime();
$('#discuss').onclick = () => {
  const message = $('#message');
  if (!message.value.trim() || message.value === message.dataset.suggestion) {
    message.value = task.value + ' ci richiede circa ' + $('.receipt-total').textContent +
      ' al mese (' + repeats.value + ' al giorno × ' + minutes.value + ' min × ' + workdays.value +
      ' giorni). Vorrei capire come automatizzare questo passaggio.\n';
    message.dataset.suggestion = message.value;
  }
};

const email = 'info@sebastian-marzola.it';
$('form').addEventListener('submit', event => {
  event.preventDefault();
  const topics = Array.from(document.querySelectorAll('.choices :checked'), item => item.value);
  const scope = topics.join(', ') || 'Un nuovo progetto';
  const details = $('#message').value.trim();
  const intro = topics.length ? 'Vorrei parlarti di un progetto per la mia azienda.\r\nAmbiti di interesse: ' + topics.join(', ') + '.' : 'Vorrei parlarti di un progetto per la mia azienda.';
  const body = ['Ciao Sebastian,', intro, '', details, '', 'Grazie!'].join('\r\n');
  location.href = 'mailto:' + email + '?subject=' + encodeURIComponent(scope) + '&body=' + encodeURIComponent(body);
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
