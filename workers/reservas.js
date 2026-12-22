import { EmailMessage } from 'cloudflare:email';

const from = 'reservas@fornodijaume.com';
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function message(to, {id, name, date, slot, items}, demo = false) {
  const title = demo ? 'Prueba de aviso · No hay reserva real' : 'Nueva reserva pendiente';
  const html = `<div lang="es" style="max-width:480px;margin:auto;background:#fff9ef;padding:28px;color:#522235;font:16px/1.5 Arial,sans-serif">
    <strong>IL FORNO DI JAUME</strong>
    <h1 style="font: bold 28px Georgia,serif">${title}</h1>
    <p>${esc(name)}<br><b>${esc(date.split('-').reverse().join('/'))} · ${esc(slot)}</b></p>
    <ul>${items.map(item => '<li>'+esc(item)+'</li>').join('')}</ul>
    <p style="font-size:13px">Pedido ${esc(id)}</p>
    <a style="display:inline-block;padding:12px 20px;background:#641f34;color:#fff9ef;border-radius:22px" href="https://fornodijaume.com/patata/">Revisar en Patata</a>
  </div>`;
  const encoded = btoa(String.fromCharCode(...new TextEncoder().encode(html))).match(/.{1,76}/g);
  return ['From: Il Forno di Jaume <'+from+'>', 'To: '+to,
    'Subject: '+(demo ? 'Prueba de aviso' : 'Nueva reserva')+' - Il Forno di Jaume - '+date,
    'Date: '+new Date().toUTCString(), 'Message-ID: <'+id+'@fornodijaume.com>',
    'MIME-Version: 1.0', 'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: base64', '', ...encoded, ''].join('\r\n');
}

// Solo accesible mediante el enlace privado de Pages. El destinatario es fijo.
export default {
  async fetch(request, env) {
    if (request.method !== 'POST') return new Response(null, {status:405});
    const data = await request.json();
    if (!/^IFJ-[A-Z0-9-]+$/.test(data.id) || !/^\d{4}-\d{2}-\d{2}$/.test(data.date)) {
      return new Response(null, {status:400});
    }
    await env.MAIL.send(new EmailMessage(from, env.TO, message(env.TO, data)));
    return new Response(null, {status:204});
  }
};
