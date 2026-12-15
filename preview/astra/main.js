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
function drawField() {
  const width = wave.clientWidth;
  const height = wave.clientHeight;
  const scale = Math.min(2, devicePixelRatio);
  wave.width = width * scale;
  wave.height = height * scale;
  const ctx = wave.getContext('2d');
  ctx.scale(scale, scale);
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
  [['bag', 'Ordine ricevuto', 'Shopify · #1048'], ['box', 'Scorte aggiornate', 'Gestionale']],
  [['mail', 'Nuova richiesta', 'Sito web'], ['copy', 'Contatto salvato', 'CRM']],
  [['copy', 'Visita prenotata', 'Calendario'], ['mail', 'Conferma inviata', 'Email']]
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
$('.pause').addEventListener('click', event => {
  const paused = event.currentTarget.getAttribute('aria-pressed') !== 'true';
  document.body.classList.toggle('paused', paused);
  event.currentTarget.setAttribute('aria-pressed', paused);
  event.currentTarget.setAttribute('aria-label', paused ? 'Riprendi le animazioni' : 'Metti in pausa le animazioni');
});
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) entry.target.classList.toggle('visible', entry.isIntersecting);
});
document.querySelectorAll('[data-motion]').forEach(element => observer.observe(element));

const projects = [
  ['Vertical Sport', 'vertical-sport', 2, 'Da Magento a Shopify in un mese.',
    'Il catalogo era difficile da esportare e il negozio comunicava male con il gestionale. Ho coordinato la migrazione, riorganizzato filtri e varianti e automatizzato lo scambio dei dati.', true],
  ['Rush AI', 'rush-ai', 1, 'Quanto costa davvero quel piatto?',
    'Per Rush AI ho curato il sito e seguito lo sviluppo della piattaforma. Un ristoratore può caricare la foto di una fattura, aggiornare le scorte e vedere come cambia il margine di ogni ricetta.'],
  ['ViDi', 'vidi-creative-studios', 7, 'Quattro aree di lavoro, tre lingue.',
    'Per ViDi Creative Studios ho organizzato il sito intorno ai servizi dello studio. Chi lo visita può passare dalla strategia alle campagne e alle automazioni nella propria lingua.'],
  ['Linea Video', 'linea-video', 8, 'Dal nastro alla fattura.',
    'Ho portato il lavoro di un laboratorio video in un gestionale. I codici identificano le lavorazioni e il team può seguirle dalla registrazione del materiale alla fattura finale.'],
  ['Henneha', 'henneha', 3, 'Una scelta che parte dalle esigenze.',
    'Ho costruito su Shopify percorsi che guidano la scelta dei prodotti e schede che aiutano a combinarli. Chi compra può comporre il proprio kit direttamente nello store.', true],
  ['Animatrail', 'animatrail', 4, 'Un negozio da gestire in autonomia.',
    'Ho progettato il percorso di acquisto e organizzato il pannello di gestione. Il team può aggiornare i prodotti dello store senza passare ogni volta dallo sviluppatore.', true],
  ['Panozzo Editore', 'panozzo-editore', 5, 'Libri da spedire in tutto il mondo.',
    'Il catalogo riunisce volumi cartacei ed ebook. Ho configurato il cambio valuta, il ritiro in sede e il calcolo delle spedizioni in base a peso e destinazione.', true],
  ['Aletheia', 'aletheia-marketing', 6, 'Come si racconta il lavoro di un’agenzia?',
    'Per Aletheia Marketing ho costruito un sito che mette insieme posizionamento, servizi e portfolio. Chi deve scegliere l’agenzia può vedere come lavora sui progetti dei clienti.'],
  ['SBAM', 'sbam-studio', 9, 'Un’identità forte anche sul web.',
    'Ho portato il linguaggio visivo di SBAM Studio su WordPress. Il team ha uno spazio per raccontare i progetti di comunicazione e branding con la propria voce.', true],
  ['Stella', 'polisportiva-stella', 10, 'Più discipline, una sola segreteria.',
    'Per la Polisportiva Stella di Rimini ho riunito iscritti, ordini e fatturato in un gestionale. La segreteria può consultare i dati per disciplina sportiva e categoria.', true],
];

let selected = 0;
const tabs = $('.cases');
const showcase = $('#showcase');
function selectProject(index) {
  selected = (index + projects.length) % projects.length;
  const [name, slug, photo, title, description, credit] = projects[selected];
  const src = '/preview/jack/images/portfolio/project-' + String(photo).padStart(2, '0') + '.webp';
  const link = '/preview/jack/progetti/' + slug + '/';
  Array.from(tabs.children).forEach((tab, i) => tab.setAttribute('aria-pressed', selected === i));
  const current = tabs.children[selected];
  tabs.scrollTo({ left: current.offsetLeft - (tabs.clientWidth - current.offsetWidth) / 2, behavior: reduced.matches ? 'instant' : 'smooth' });
  showcase.innerHTML = `
    <div class="case">
      <a href="${link}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="${src}" width="1440" height="1080" alt=""></a>
      <div>
        <h3>${title}</h3>
        <p>${description}</p>
        ${credit ? '<small>Progetto realizzato per DT Ecommerce Consulting</small>' : ''}
        <a class="text-link" href="${link}" target="_blank" rel="noopener">Scopri ${name}<span class="sr"> (nuova scheda)</span> <svg aria-hidden="true" class="icon up"><use href="#arrow"/></svg></a>
      </div>
    </div>`;
}
projects.forEach(([name], index) => {
  const button = document.createElement('button');
  button.textContent = name;
  button.addEventListener('click', () => selectProject(index));
  tabs.append(button);
});
selectProject(0);
$('#next').addEventListener('click', () => selectProject(selected + 1));
$('#prev').addEventListener('click', () => selectProject(selected - 1));
let start;
showcase.addEventListener('touchstart', event => { start = event.touches[0]; }, { passive: true });
showcase.addEventListener('touchend', event => {
  const dx = event.changedTouches[0].clientX - start.clientX;
  const dy = event.changedTouches[0].clientY - start.clientY;
  if (Math.abs(dx) > Math.max(55, Math.abs(dy) * 1.5)) selectProject(selected - Math.sign(dx));
});

// All four examples use local demonstration data.
const days = ['Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì'];
const times = ['09:00', '15:30', '10:15', '16:00', '11:30'];
const dates = document.querySelectorAll('.dates button');
dates.forEach((button, index) => {
  button.addEventListener('click', () => {
    dates.forEach(day => day.setAttribute('aria-pressed', day === button));
    $('#visit').textContent = days[index] + ' ' + (index + 11) + ' · ' + times[index];
    replay(button.closest('.demo').querySelector('.toast'));
  });
});
function replay(node) {
  if (!reduced.matches) node.animate([
    { transform: 'translateY(8px)', opacity: 0 }, { transform: 'none', opacity: 1 }
  ], { duration: 380, easing: 'ease-out' });
}
const [minus, plus] = document.querySelectorAll('.qty button');
function quantity(value) {
  $('.qty output').value = value;
  minus.disabled = value === 1;
  plus.disabled = value === 12;
  $('.total strong').textContent = 49 * value + ' €';
  $('#inventory').textContent = 12 - value + (value === 11 ? ' disponibile' : ' disponibili') + ' in magazzino';
}
quantity(1);
minus.onclick = () => quantity(Number($('.qty output').value) - 1);
plus.onclick = () => quantity(Number($('.qty output').value) + 1);

let flowTimer;
const flowStates = document.querySelectorAll('.split small');
$('.trigger').onclick = () => {
  const flow = $('.flow');
  clearTimeout(flowTimer);
  flow.classList.remove('sent');
  flowStates[0].textContent = 'Salvataggio…';
  flowStates[1].textContent = 'In coda…';
  $('.flow [role=status]').textContent = 'Simulazione in corso';
  requestAnimationFrame(() => requestAnimationFrame(() => {
    flow.classList.add('sent');
    flowTimer = setTimeout(() => {
      flowStates[0].textContent = 'Contatto creato';
      flowStates[1].textContent = 'Risposta inviata';
      $('.flow [role=status]').textContent = 'Contatto creato e risposta inviata';
    }, reduced.matches ? 0 : 1250);
  }));
};
const periods = document.querySelectorAll('.chart-head button');
const sample = [[4, 8, 6, 12, 9, 15, 11], [58, 76, 64, 82]];
function showOrders(index) {
  periods.forEach((button, i) => button.setAttribute('aria-pressed', i === index));
  const values = sample[index];
  $('#sum').textContent = values.reduce((total, count) => total + count, 0);
  $('.bars').replaceChildren(...values.map((value, i) => {
    const bar = document.createElement('span');
    bar.style.setProperty('--level', value / Math.max(...values));
    bar.style.animationDelay = i * 55 + 'ms';
    bar.textContent = index ? 'Sett. ' + (i + 1) : 'LMMGVSD'[i];
    return bar;
  }));
}
showOrders(0);
periods.forEach((button, i) => { button.onclick = () => showOrders(i); });

const repeats = $('#repeats');
const minutes = $('#minutes');
function updateTime() {
  const daily = repeats.value * minutes.value;
  for (const input of [repeats, minutes]) {
    input.previousElementSibling.querySelector('output').value = input.value;
    input.style.setProperty('--amount', (input.value - input.min) / (input.max - input.min) * 100 + '%');
  }
  $('#daily').textContent = daily + ' min';
  const monthly = daily * 20;
  const hours = Math.floor(monthly / 60);
  const rest = monthly % 60;
  const total = [hours && hours + ' h', rest && rest + ' min'].filter(Boolean).join(' ');
  $('.receipt-total').textContent = total;
}
[repeats, minutes].forEach(input => input.oninput = updateTime);
updateTime();
$('#discuss').onclick = () => {
  const message = $('#message');
  if (!message.value.trim() || message.value === message.dataset.suggestion) {
    message.value = 'C’è un’attività che ci impegna per circa ' + $('.receipt-total').textContent +
      ' al mese (' + repeats.value + ' volte al giorno per ' + minutes.value + ' min). Vorrei capire come automatizzarla.\n';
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
$('#copy').onclick = async () => {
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
