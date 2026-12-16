(() => {
  'use strict';
  const measure = document.currentScript.hasAttribute('data-measure');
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
    <div><strong id="sm-title">Cookie e statistiche.</strong>
    <p>Di base uso solo funzioni tecniche. Se accetti, Google Analytics usa cookie per misurare le visite. Puoi cambiare idea dal footer. <a href="/privacy/#cookie">Dettagli</a></p>
    <p id="sm-state" role="status"></p></div>
    <div class="sm-actions">
      <button type="button" data-choice="no">Rifiuta</button>
      <button type="button" data-choice="yes">Accetta</button>
    </div>
    <button type="button" class="sm-close" aria-label="Chiudi senza accettare">×</button>`;
  document.body.prepend(panel);
  const close = panel.querySelector('.sm-close');
  const status = panel.querySelector('#sm-state');
  const decline = panel.querySelector('[data-choice=no]');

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
    if (choice) hide();
    else save(false);
  }

  close.addEventListener('click', dismiss);
  decline.addEventListener('click', () => save(false));
  panel.querySelector('[data-choice=yes]').addEventListener('click', () => save(true));
  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-cookie-settings]');
    if (!trigger) return;
    event.preventDefault();
    opener = trigger;
    panel.hidden = false;
    decline.focus({preventScroll:true});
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
