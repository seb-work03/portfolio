// The value lives on each exhibit. Updating one control never replays section entrances.
document.querySelectorAll('[data-demo]').forEach(demo => {
  const buttons = [...demo.querySelectorAll('[data-pick]')];
  const layers = [...demo.querySelectorAll('[data-layer]')];
  const live = demo.querySelector('[data-live]');
  function select(button) {
    const value = button.dataset.pick;
    if (value === demo.dataset.value) return;
    demo.dataset.value = value;
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    layers.forEach(item => {
      const shown = item.dataset.layer === value;
      item.setAttribute('aria-hidden', String(!shown));
      item.inert = !shown;
    });
    if (live) live.textContent = button.dataset.caption || layers.find(item => item.dataset.layer === value)?.textContent.trim() || button.textContent;
  }
  buttons.forEach(button => button.addEventListener('click', () => select(button)));
  select(buttons.find(button => button.getAttribute('aria-pressed') === 'true') || buttons[0]);
});


const dishes = document.querySelector('#dishes');
if (dishes) {
  const stock = document.querySelector('.stock');
  const number = new Intl.NumberFormat('it-IT',{minimumFractionDigits:2});
  const updateStock = () => {
    const n = dishes.valueAsNumber;
    const grams = 6000 - n * 150;
    document.querySelector('#quantity').textContent = n;
    document.querySelector('.covers').lastChild.textContent = n === 1 ? ' porzione' : ' porzioni';
    document.querySelector('#revenue').textContent = n * 18 + ' €';
    document.querySelector('#remaining').textContent = number.format(grams / 1000) + ' kg';
    stock.style.setProperty('--fill', grams / 6000);
    stock.classList.toggle('low',grams <= 2000);
    stock.querySelector('.stock-alert span').textContent = grams === 0 ? 'Tonno esaurito' :
      grams <= 2000 ? 'Sotto soglia · Prepara il riordino' : 'Ancora ' + (40 - n) + ' porzioni disponibili';
  };
  dishes.addEventListener('input',updateStock);
  updateStock();
}



const supplier = document.querySelector('#supplier');
if (supplier) {
  const suppliers = [[10,16,6],[6,8,2]];
  const rows = document.querySelectorAll('.report-lines>div');
  function report() {
    const amounts = suppliers[supplier.value] || suppliers[0].map((n,i) => n + suppliers[1][i]);
    rows.forEach((row,i) => {
      row.querySelector('b').textContent = amounts[i];
      row.style.setProperty('--n',amounts[i]/24);
    });
    document.querySelector('.sum output').textContent = amounts.reduce((sum,n) => sum + n, 0);
  }
  supplier.addEventListener('change',report);
  report();
}

const kit = document.querySelector('.kit');
if (kit) {
  const items = [...kit.querySelectorAll('[data-item]')];
  const status = kit.querySelector('output');
  const selectItem = (button,on) => {
    button.setAttribute('aria-pressed',String(on));
    button.querySelector('b').textContent = on ? '✓' : '+';
  };
  function updateKit() {
    const n = items.filter(item => item.matches('[aria-pressed="true"]')).length;
    status.textContent = n === 3 ? 'Il kit è completo' : n + (n === 1 ? ' prodotto' : ' prodotti') + ' su 3';
    kit.querySelectorAll('.kit-slots i').forEach((el,i) => el.classList.toggle('chosen',i < n));
  }
  items.forEach(item => item.addEventListener('click',() => {
    const selected = item.getAttribute('aria-pressed') === 'true';
    if (!selected && kit.querySelectorAll('.chosen').length === 3) {
      status.textContent = 'Togli un prodotto per sostituirlo';
      return;
    }
    selectItem(item,!selected);
    updateKit();
  }));
  kit.querySelector('.reset').addEventListener('click',() => {
    items.forEach(item => selectItem(item,false));
    updateKit();
  });
  updateKit();
}

const trail = document.querySelector('.trail');
if (trail) {
  const dropdowns = trail.querySelectorAll('select');
  const membrane = trail.querySelector('input');
  const products = [...trail.querySelectorAll('article')];
  function filterShoes() {
    const [ground, grip] = dropdowns;
    let count = 0;
    for (const product of products) {
      const match = (!ground.selectedIndex || product.dataset.terrain === ground.value)
        && (!grip.selectedIndex || product.dataset.grip === grip.value)
        && (!membrane.checked || product.dataset.water === 'Gore-Tex');
      product.hidden = !match;
      if (match) count++;
    }
    trail.querySelector('output').textContent = count ? count + (count === 1 ? ' modello' : ' modelli') : 'Nessuna delle tre scarpe corrisponde. Prova a togliere un filtro.';
  }
  trail.addEventListener('change',filterShoes);
  trail.querySelector('button').addEventListener('click',() => {
    dropdowns.forEach(el => el.selectedIndex = 0);
    membrane.checked = false;
    filterShoes();
    dropdowns[0].focus({preventScroll:true});
  });
  filterShoes();
}





const stamp = document.querySelector('.stamp');
if (stamp) {
  function replay() {
    if (!motion.matches) return;
    for (const animation of stamp.querySelector('.strike').getAnimations({subtree:true})) {
      animation.currentTime = 0;
      animation.play();
    }
  }
  stamp.querySelectorAll('button').forEach(button => button.addEventListener('click', replay));
}

const roster = document.querySelector('.roster');
if (roster) {
  const ring = roster.querySelector('.portion');
  const label = roster.querySelector('.count-ring strong');
  roster.querySelectorAll('[data-pick]').forEach((button,i) => {
    button.addEventListener('click',() => {
      const n = roster.querySelector('[data-layer="' + i + '"] h3').dataset.count;
      ring.setAttribute('stroke-dasharray', n + ' 184');
      label.textContent = n;
      roster.querySelector('[data-live]').textContent = button.textContent + ', ' + n + ' iscritti, ' +
        roster.querySelector('[data-layer="' + i + '"] span').textContent;
    });
  });
}
