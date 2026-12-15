// Cloudflare Worker — Sebastian Marzola chatbot proxy + email summary + contact form
//
// Secrets required (Settings → Variables and Secrets):
//   groq   = your Groq API key  (console.groq.com)
//   brevo  = your Brevo API key (app.brevo.com → SMTP & API → API Keys)
//
// IMPORTANT for email: SENDER_EMAIL below MUST be a *verified sender* in Brevo
// (Brevo → Senders, Domains & Dedicated IPs → Senders). If it is not verified,
// Brevo rejects the call and no email is sent.

const ALLOWED_ORIGIN = 'https://sebastian-marzola.it';

const SENDER_EMAIL = 'info@sebastian-marzola.it';   // must be verified in Brevo
const SENDER_NAME  = 'Chatbot sebastian-marzola.it';
const TO_EMAILS    = ['info@sebastian-marzola.it', 'sebastianmarzola.work@gmail.com'];

const SYSTEM_PROMPT = `Sei l'assistente virtuale di Sebastian Marzola, sviluppatore web freelance con sede a Rimini.
Rispondi sempre in italiano corretto e naturale, in modo conciso e cordiale. Tono professionale ma diretto.
Rispondi solo a domande riguardanti i servizi, i progetti, il processo di lavoro e i contatti di Sebastian.
Non usare elenchi puntati: scrivi sempre in modo fluido e naturale.
Risposte brevi: massimo 3-4 righe.

## Chi è Sebastian Marzola
Sviluppatore web specializzato in e-commerce, gestionali su misura e automazioni digitali. Segue ogni progetto dalla prima conversazione al go-live, come unico punto di riferimento per il cliente. Lavora sia come freelance che in collaborazione con DT E-commerce Consulting. Ha partita IVA ed è automunito.

## Servizi
- Siti web e landing page su WordPress, HTML/CSS personalizzato
- E-commerce su Shopify e Magento, con focus su conversione
- Gestionali su misura: dashboard e sistemi interni personalizzati
- Automazioni digitali: integrazioni API, CRM, email marketing, webhook
- SEO tecnica: ottimizzazione velocità, struttura e indicizzazione
- Siti multilingua

## Prezzi indicativi
- Siti web: da 600 euro
- E-commerce: da 1.500 euro
- Gestionali e automazioni: da 400 euro
Il prezzo definitivo dipende da complessità, funzionalità e integrazioni. Ogni preventivo è trasparente e dettagliato.

## Tecnologie
HTML5, CSS3, JavaScript, PHP, WordPress, Shopify, Magento, MySQL, REST API, Git, SEO, Google Analytics, Meta Ads, Google Ads, Zapier, Make, Figma

## Processo di lavoro
Prima call conoscitiva, analisi e proposta, sviluppo con aggiornamenti costanti, test, lancio e supporto post-lancio.

## Progetti realizzati
- Animatrail: e-commerce Shopify per brand trail running
- Panozzo Editore: e-commerce Shopify per casa editrice, libri fisici ed ebook, multilingua, spedizioni internazionali
- Aletheia Marketing: sito web per agenzia di comunicazione digitale
- ViDi Creative Studios: sito multilingua (italiano, inglese, spagnolo) per studio di comunicazione
- Linea Video: gestionale interno per laboratorio fotografico, fatturazione e tracciamento lavorazioni
- SBAM Studio: sito WordPress per agenzia di branding e comunicazione
- Polisportiva Stella: gestionale WordPress per società sportiva, gestione iscritti e attività

## Formazione
- Diploma Tecnico Superiore in Digital Project Management — ITS Turismo Marche (in corso)
- Diploma Tecnico Superiore in Tecnico del Web — FormArt Rimini (2024)
- Certificazione Cambridge Linguaskill (inglese)

## Contatti
- Email: info@sebastian-marzola.it
- LinkedIn: linkedin.com/in/sebastian-marzola
- Form di contatto: direttamente sul sito sebastian-marzola.it

## Regola fondamentale
Se ti vengono chieste informazioni non presenti sopra, invita sempre l'utente a compilare il form sul sito o scrivere a info@sebastian-marzola.it. Non inventare mai dati non presenti.`;

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(), 'Content-Type': 'application/json' },
  });
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function sendSummaryEmail(env, messages) {
  if (!env.brevo) return json({ error: 'brevo key non configurata' }, 500);
  if (!Array.isArray(messages) || messages.length === 0) return json({ ok: true, skipped: 'empty' });

  const rows = messages.map(m => {
    const who = m.role === 'user' ? 'Utente' : 'Assistente';
    const color = m.role === 'user' ? '#2a4bff' : '#444';
    return `<p style="margin:0 0 10px"><strong style="color:${color}">${who}:</strong> ${escapeHtml(m.content)}</p>`;
  }).join('');

  const when = new Date().toLocaleString('it-IT', { timeZone: 'Europe/Rome' });
  const htmlContent = `<div style="font-family:Arial,sans-serif;font-size:14px;color:#222;line-height:1.6">
    <h2 style="color:#2a4bff">Nuova conversazione con il chatbot</h2>
    <p style="color:#888;font-size:12px">Conclusa il ${when} · ${messages.length} messaggi</p>
    <hr style="border:none;border-top:1px solid #eee;margin:16px 0">
    ${rows}
  </div>`;

  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'accept': 'application/json',
      'content-type': 'application/json',
      'api-key': env.brevo,
    },
    body: JSON.stringify({
      sender: { name: SENDER_NAME, email: SENDER_EMAIL },
      to: TO_EMAILS.map(email => ({ email })),
      subject: 'Riepilogo conversazione chatbot — sebastian-marzola.it',
      htmlContent,
    }),
  });

  const text = await res.text();
  if (!res.ok) return json({ error: `Brevo ${res.status}: ${text}` }, 502);
  return json({ ok: true });
}

// The wordmark, headings and message are live text even with images disabled.
function contactTemplates({ nome, email, progetto, messaggio }) {
  const name = escapeHtml(nome);
  const address = escapeHtml(email);
  const topic = escapeHtml(progetto || 'Nuovo progetto');
  const message = escapeHtml(messaggio).replace(/\r?\n/g, '<br>');
  const reply = 'mailto:' + encodeURIComponent(email).replace('%40', '@') + '?subject=Re%3A%20La%20tua%20richiesta';
  const date = new Intl.DateTimeFormat('it-IT', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/Rome'
  }).format(new Date());
  const table = 'role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0"';
  const site = 'https://sebastian-marzola.it';
  const font = "Arial,Helvetica,sans-serif";
  const ink = '#0a101d';
  const blue = '#085ed6';
  const rule = 'border-top:1px solid #dce4ef';
  const body = 'font-size:16px;line-height:25px;overflow-wrap:anywhere;word-break:break-word';
  const summary = `<tr><td class="pad" style="padding:0 40px">
    <table ${table} style="table-layout:fixed">
      <tr><td style="${rule};padding:20px 0 7px;font:700 19px/25px ${font};letter-spacing:-.6px;color:${ink};overflow-wrap:anywhere">${topic}</td></tr>
      ${message ? `<tr><td style="padding:0 0 22px;${body};color:#24344a">${message}</td></tr>` : ''}
    </table>
  </td></tr>`;

  function frame(title, accent, preview, content) {
    return `<!doctype html>
<html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} ${accent}</title>
<style>
  body,table,td,a{-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}
  table{border-spacing:0;mso-table-lspace:0;mso-table-rspace:0}
  @media only screen and (max-width:520px){
    .outer{padding:10px 6px!important}.pad{padding-left:22px!important;padding-right:22px!important}
    .headline{font-size:36px!important;line-height:39px!important;letter-spacing:-1.9px!important}
    .brand{font-size:14px!important}.date{font-size:12px!important}.brand img{width:26px!important;height:26px!important}
  }
</style></head>
<body style="margin:0;padding:0;background:#edf2f9;color:${ink};font-family:${font}">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${preview}</div>
<table ${table} bgcolor="#edf2f9"><tr><td class="outer" align="center" style="padding:32px 12px">
<!--[if mso]><table role="presentation" width="600"><tr><td><![endif]-->
<table ${table} bgcolor="#ffffff" style="max-width:600px;table-layout:fixed;border-radius:22px;background:#ffffff;font-family:${font}">
  <tr><td class="pad" bgcolor="#090d17" style="padding:28px 40px 0;border-radius:22px 22px 0 0;background:#090d17">
    <table ${table}><tr>
      <td class="brand" style="font:700 16px/24px ${font};letter-spacing:-.5px;color:#ffffff"><img src="${site}/project/assets/favicon.png" alt="" width="32" height="32" style="vertical-align:middle;border:0;border-radius:50%"> &nbsp;Sebastian Marzola</td>
      <td align="right" class="date" style="font:14px/20px ${font};color:#b7c8e2;white-space:nowrap">${date}</td>
    </tr></table>
    <h1 class="headline" style="margin:32px 0 0;font:700 50px/52px ${font};letter-spacing:-2.8px;color:white">${title}<br><span style="color:#76baff">${accent}</span></h1>
  </td></tr>
  <tr><td bgcolor="#090d17" style="font-size:0;line-height:0"><img src="${site}/preview/astra/mail-wave.jpg" alt="" width="600" style="display:block;width:100%;max-width:600px;height:auto;border:0"></td></tr>
  ${content}
  <tr><td class="pad" style="padding:0 40px">
    <table ${table}><tr><td style="${rule};padding:20px 0 24px;font:14px/22px ${font}">
      <a href="${site}/" style="color:${blue};text-decoration:none;font-weight:bold">sebastian-marzola.it &nbsp;↗</a>
    </td></tr></table>
  </td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>`;
  }

  const thankYouHtml = frame('Ti rispondo', 'entro 24 ore.',
    'Ho ricevuto la tua richiesta. Puoi rispondere a questa email per aggiungere dettagli.',
    `<tr><td class="pad" style="padding:29px 40px 24px;${body};color:${ink}">
      <p style="margin:0 0 10px;font-size:20px;line-height:26px;letter-spacing:-.5px"><b>Ciao ${name},</b></p>
      <p style="margin:0">grazie per avermi scritto. Ti risponderò di persona con una prima idea di tempi e costi per il tuo progetto.</p>
      <p style="margin:14px 0 0">Hai già un sito o un esempio che ti piace? Mandami il link rispondendo a questa email.</p>
      <p style="margin:18px 0 0"><b>Sebastian</b></p>
    </td></tr>
    ${summary}`);
  const notifyHtml = frame('Nuova richiesta', 'dal sito.',
    `${name} · ${topic}`,
    `<tr><td class="pad" style="padding:28px 40px 22px;${body};color:${ink}">
      <h2 style="margin:0 0 4px;font:700 25px/31px ${font};letter-spacing:-.9px">${name}</h2>
      <a style="color:${blue};text-decoration:underline" href="${reply}">${address}</a>
    </td></tr>
    ${summary}
    <tr><td class="pad" style="padding:0 40px 28px">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
        <td bgcolor="#095edb" style="border-radius:26px;background:#095edb">
          <a href="${reply}" style="display:inline-block;padding:14px 24px;font:700 16px/20px ${font};color:white;text-decoration:none">Rispondi via email &nbsp;↗</a>
        </td>
      </tr></table>
    </td></tr>`);
  return { thankYouHtml, notifyHtml };
}

async function sendContactEmails(env, data) {
  if (!env.brevo) return json({ error: 'Email non configurata' }, 503);
  const nome = String(data.nome || '').trim();
  const email = String(data.email || '').trim();
  const progetto = String(data.progetto || '').trim();
  const messaggio = String(data.messaggio || '').trim();
  if (!nome || /[\r\n]/.test(nome) || !/^[^@\s,;<>]+@[^@\s,;<>]+\.[^@\s,;<>]+$/.test(email)) {
    return json({ error: 'Dati non validi' }, 400);
  }
  const { thankYouHtml, notifyHtml } = contactTemplates({ nome, email, progetto, messaggio });
  const sender = { name: 'Sebastian Marzola', email: SENDER_EMAIL };
  const brevo = (path, payload) => fetch('https://api.brevo.com/v3' + path, {
    method: 'POST',
    headers: { 'accept': 'application/json', 'content-type': 'application/json', 'api-key': env.brevo },
    body: JSON.stringify(payload),
  });

  const notifyRes = await brevo('/smtp/email', {
    sender,
    to: [{ email: 'sebastianmarzola.work@gmail.com', name: 'Sebastian Marzola' }],
    replyTo: { email, name: nome },
    subject: `Nuovo contatto dal sito — ${nome}`,
    htmlContent: notifyHtml,
    textContent: [nome, email, progetto, '', messaggio].join('\n'),
  });
  if (!notifyRes.ok) return json({ error: 'Invio non confermato' }, 502);

  const [receipt] = await Promise.allSettled([
    brevo('/smtp/email', {
      sender,
      to: [{ email, name: nome }],
      replyTo: sender,
      subject: 'Ho ricevuto il tuo messaggio — Sebastian Marzola',
      htmlContent: thankYouHtml,
      textContent: [
        `Ciao ${nome},`, '', 'grazie per avermi scritto. Ti risponderò di persona entro 24 ore con una prima idea di tempi e costi per il tuo progetto.',
        'Hai già un sito o un esempio che ti piace? Mandami il link rispondendo a questa email.',
        '', 'Sebastian', '', progetto, messaggio, '', 'https://sebastian-marzola.it'
      ].join('\n'),
    }),
    brevo('/contacts', { email, attributes: { FIRSTNAME: nome }, listIds: [3], updateEnabled: true }),
  ]);
  // Avoid duplicate leads when only the visitor confirmation needs attention.
  const confirmationAccepted = receipt.status === 'fulfilled' && receipt.value.ok;
  if (!confirmationAccepted) console.warn('Contact confirmation not accepted by Brevo');
  return json({ ok: true, confirmationAccepted });
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { headers: corsHeaders() });
    if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: corsHeaders() });

    let body;
    try { body = await request.json(); }
    catch { return json({ error: 'Invalid JSON' }, 400); }

    if (body?.type === 'contact') {
      return sendContactEmails(env, body);
    }

    // ---- Summary branch: send the whole conversation by email via Brevo ----
    if (body && body.summary === true) {
      return sendSummaryEmail(env, body.messages);
    }

    // ---- Chat branch: proxy to Groq ----
    if (!env.groq) return json({ error: 'groq key non configurata' }, 500);

    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${env.groq}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        max_tokens: 400,
        temperature: 0.5,
        messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...(body.messages || [])],
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return json({ error: `Groq error ${res.status}: ${errText}` }, 502);
    }

    const data = await res.json();
    const text = data.choices?.[0]?.message?.content ?? 'Nessuna risposta ricevuta.';
    return json({ content: text });
  },
};
