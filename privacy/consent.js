(() => {
  'use strict';
  const measure = document.currentScript.hasAttribute('data-measure');
  const explicitChoice = document.currentScript.hasAttribute('data-explicit-choice');
  const id = 'G-9X2QGFKCHL';
  const key = 'sm-privacy';
  const version = 1;
  const disabled = 'ga-disable-' + id;
  window[disabled] = true;
  let loaded = false;
  let opener;
  let expiryTimer;
  let choice;

  function expiresAt(at) {
    const date = new Date(at);
    return date.setUTCMonth(date.getUTCMonth() + 6);
  }

  function read() {
    try {
      const record = JSON.parse(localStorage.getItem(key));
      if (record?.version === version && typeof record.analytics === 'boolean' &&
          Number.isSafeInteger(record.at) && record.at <= Date.now() &&
          Date.now() < expiresAt(record.at)) return record;
      if (record) localStorage.removeItem(key);
    } catch { /* Without storage, analytics remains off. */ }
    return null;
  }

  function clearCookies(includeAnalytics) {
    let cookies;
    try { cookies = document.cookie; } catch { return; }
    for (const pair of cookies.split(';')) {
      const name = pair.split('=')[0].trim();
      const legacy = /^CookieScriptConsent$/i.test(name);
      if (!legacy && !(includeAnalytics && /^(_ga(_[\w-]+)?|_gid|_gat(_[\w-]+)?)$/.test(name))) continue;
      const remove = name + '=; Path=/; Max-Age=0; SameSite=Lax';
      document.cookie = remove;
      document.cookie = remove + '; Domain=' + location.hostname;
      if (location.hostname.endsWith('.sebastian-marzola.it')) document.cookie = remove + '; Domain=sebastian-marzola.it';
    }
  }

  function enable() {
    if (!measure) return;
    window[disabled] = false;
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
    });
    gtag('js', new Date());
    gtag('config', id, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: 180 * 86400,
      cookie_update: false,
      page_location: location.origin + location.pathname,
      page_referrer: ''
    });
    const script = document.createElement('script');
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.onload = () => { if (window[disabled]) clearCookies(true); };
    document.head.append(script);
  }

  const panel = document.createElement('aside');
  panel.id = 'sm-consent';
  panel.hidden = true;
  panel.setAttribute('aria-labelledby','sm-title');
  panel.innerHTML = `
    <div class="sm-copy">
      <svg class="sm-cookie" aria-hidden="true" viewBox="0 0 52 52" fill="none">
        <defs>
          <linearGradient id="sm-glaze" x1="0" x2=".7" y1="0" y2="1">
            <stop stop-color="#b6e4ff"/><stop offset=".45" stop-color="#529fff"/><stop offset="1" stop-color="#1055e4"/>
          </linearGradient>
        </defs>
        <path d="M27 5A21 21 0 1 0 47 26c-5 1-9-2-10-6-6 0-11-6-10-15Z" fill="url(#sm-glaze)" stroke="#bce3ff" stroke-width="1.5"/>
        <path d="M16 19h.1M15 32h.1M27 26h.1M31 38h.1" stroke="#0a2357" stroke-width="5" stroke-linecap="round"/>
        <path d="M36 8h.1M45 15h.1" stroke="#8ac4ff" stroke-width="5" stroke-linecap="round"/>
      </svg>
      <div>
        <strong id="sm-title">Cookie e privacy</strong>
        <p>Il sito utilizza cookie tecnici e, con il tuo consenso, Google Analytics per misurare le visite. Puoi revocare il consenso in ogni momento. <a href="/privacy/#cookie">Cookie policy</a></p>
        <p id="sm-state" role="status"></p>
      </div>
    </div>
    <div id="sm-options" hidden>
      <div class="sm-row">
        <div><strong>Necessari</strong><p>Ricordano la tua scelta per sei mesi.</p></div>
        <span>Sempre attivi</span>
      </div>
      <label class="sm-row">
        <span><strong>Statistiche</strong><span>Google Analytics misura visite e interazioni con cookie della durata di 180 giorni.</span></span>
        <input type="checkbox" role="switch" aria-label="Statistiche con Google Analytics">
      </label>
    </div>
    <div class="sm-actions">
      <button type="button" class="sm-custom" aria-expanded="false" aria-controls="sm-options"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M2 6h4m4 0h8M2 14h8m4 0h4"/><circle cx="8" cy="6" r="2"/><circle cx="12" cy="14" r="2"/></svg>Preferenze</button>
      <button type="button" data-choice="no">Rifiuta</button>
      <button type="button" data-choice="yes">Accetta</button>
      <button type="button" class="sm-save" hidden>Salva preferenze</button>
    </div>
    <button type="button" class="sm-close" aria-label="Chiudi senza accettare">×</button>`;
  document.body.prepend(panel);
  const stylesheet = document.querySelector('[data-consent-style]');
  if (stylesheet) {
    const applyStyle = () => {
      stylesheet.media = 'all';
      panel.style.visibility = '';
    };
    if (stylesheet.sheet) applyStyle();
    else {
      panel.style.visibility = 'hidden';
      stylesheet.addEventListener('load', applyStyle, {once:true});
      stylesheet.addEventListener('error', applyStyle, {once:true});
    }
  }
  const close = panel.querySelector('.sm-close');
  const status = panel.querySelector('#sm-state');
  const decline = panel.querySelector('[data-choice=no]');

  const customize = panel.querySelector('.sm-custom');
  const options = panel.querySelector('#sm-options');
  const analytics = options.querySelector('input');
  const confirm = panel.querySelector('.sm-save');
  const accept = panel.querySelector('[data-choice=yes]');

  function personalize(open) {
    panel.classList.toggle('editing', open);
    options.hidden = confirm.hidden = !open;
    customize.hidden = accept.hidden = open;
    customize.setAttribute('aria-expanded', String(open));
    analytics.checked = choice?.analytics === true;
    close.hidden = explicitChoice && !choice;
    if (open) analytics.focus({preventScroll:true});
  }

  function sync() {
    choice = read();
    clearTimeout(expiryTimer);
    const allowed = choice?.analytics === true;
    window[disabled] = !allowed;
    clearCookies(!allowed);
    if (allowed) enable();
    if (choice) {
      // A timer cannot cover six months in one interval.
      expiryTimer = setTimeout(sync, Math.min(86400000, expiresAt(choice.at) - Date.now() + 1));
    }
    const label = allowed ? 'Statistiche attive' : 'Statistiche disattivate';
    document.querySelectorAll('[data-cookie-status]').forEach(el => { el.textContent = label; });
    status.textContent = choice ? label + ' · Scelta del ' + new Date(choice.at).toLocaleDateString('it-IT') : '';
    decline.textContent = allowed ? 'Revoca' : 'Rifiuta';
    close.setAttribute('aria-label', choice ? 'Chiudi senza modifiche' : 'Chiudi senza accettare');
    panel.hidden = !!choice || !measure;
    personalize(false);
  }

  function hide() {
    panel.hidden = true;
    opener?.focus({preventScroll:true});
    opener = null;
  }

  function save(analytics) {
    try {
      localStorage.setItem(key, JSON.stringify({version, analytics, at:Date.now()}));
    } catch {
      try { localStorage.removeItem(key); } catch {}
    }
    sync();
    if (!choice && analytics) {
      status.textContent = 'Il browser non salva le preferenze. Le statistiche restano disattivate.';
      return;
    }
    hide();
  }

  function dismiss() {
    if (explicitChoice && !choice) return;
    if (choice) hide();
    else save(false);
  }

  customize.addEventListener('click', () => personalize(true));
  confirm.addEventListener('click', () => save(analytics.checked));
  close.addEventListener('click', dismiss);
  decline.addEventListener('click', () => save(false));
  accept.addEventListener('click', () => save(true));
  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-cookie-settings]');
    if (!trigger) return;
    event.preventDefault();
    opener = trigger;
    panel.hidden = false;
    personalize(true);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) dismiss();
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) sync();
  });
  window.addEventListener('pageshow', event => { if (event.persisted) sync(); });
  sync();
})();
