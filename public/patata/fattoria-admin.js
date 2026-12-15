import { rewards, activeLimit } from '../fattoria/rewards.js';
const fields = [
  ['speedMultiplier', 'Multiplicador de tiempo (1 = normal)', 0.01, 10, 0.001],
  ['ticketCostCoins', 'Precio de boleto en monedas', 1, 1000000, 1],
  ['ticketCooldownSeconds', 'Espera mínima entre boletos (segundos)', 3, 3600, 1],
  ['dailyTicketCap', 'Boletos máximos por día', 1, 30, 1],
];
for (let index = 0; index < 3; index++) fields.push(['super' + index, 'Probabilidad súper · parcela nivel ' + (index + 1), 0, 1, 0.001]);
for (const [kind, label] of [['mill', 'Molino'], ['oven', 'Horno']]) {
  for (let index = 0; index < 3; index++) fields.push([kind + index, label + ' · ' + (index + 1) + ' estrellas · segundos', 0.1, 86400, 0.001]);
}
const panel = document.getElementById('tab-fattoria');
panel.innerHTML = '<h2>La Fattoria</h2><p>El cupo se reinicia a medianoche en Madrid. Los premios reales requieren cuenta y admiten uno cada 7 días.</p>' +
  '<form id="farm-settings"></form><p id="farm-status" role="status"></p>' +
  '<button id="list-prizes">Actualizar premios y canjes</button> <input type="search" id="find-reward" placeholder="Código, premio, email o pedido" aria-label="Buscar premio"><p id="caps"></p><div id="farm-prizes"></div><div id="farm-audit"></div>';
const form = document.getElementById('farm-settings');
for (const [key,label,min,max,step] of fields) {
  const wrap = document.createElement('label');
  wrap.style.display = 'block';
  wrap.textContent = label + ' ';
  const input = document.createElement('input');
  Object.assign(input, { name: key, type: 'number', min, max, step, required: true });
  wrap.append(input);
  form.append(wrap);
}
form.insertAdjacentHTML('beforeend', '<p>'+Object.values(rewards).map(r=>r.label+' 1/'+r.odds).join(' · ')+'</p>' +
  '<label style="display:block"><input name="emailAlerts" type="checkbox"> Avisarme por correo de cada regalo y cada 10 invitaciones reales</label>' +
  '<label><input name="realPrizes"  type="checkbox"> Activar premios reales</label>' +
  '<p>Cada regalo admite dos códigos activos. Agotado el cupo, se entrega la invitación. Los códigos se consumen al reservar.</p>' +
  '<button>Guardar configuración</button><button type="button" id="load-farm">Cargar configuración</button>');
const status = document.getElementById('farm-status');

async function load() {
  try {
    const response = await fetch('/api/fattoria/settings', { cache: 'no-store' });
    if (!response.ok) throw Error('No se pudo cargar la configuración.');
    const config = await response.json();
    for (const [key] of fields) {
      const index = Number(key.at(-1));
      const kind = key.slice(0, -1);
      form.elements[key].value = kind === 'super' ? config.superChance[index]
        : /^(mill|oven)\d$/.test(key) ? (config[kind + 'Seconds'] ?? config[kind].seconds)[index] : config[key];
    }
    form.elements.emailAlerts.checked = config.emailAlerts;
    form.elements.realPrizes.checked = config.realPrizes;
  } catch (error) {
    status.textContent = error.message;
  }
}
document.getElementById('load-farm').onclick = load;
form.onsubmit = async event => {
  event.preventDefault();
  status.textContent = 'Guardando…';
  const value = name => Number(form.elements[name].value);
  const data = Object.fromEntries(['speedMultiplier', 'ticketCostCoins', 'ticketCooldownSeconds', 'dailyTicketCap']
    .map(name => [name, value(name)]));
  data.rewardVersion = 2;
  data.emailAlerts = form.elements.emailAlerts.checked;
  data.realPrizes = form.elements.realPrizes.checked;
  data.superChance = [0, 1, 2].map(index => value('super' + index));
  for (const kind of ['mill', 'oven']) data[kind + 'Seconds'] = [0, 1, 2].map(index => value(kind + index));
  try {
    const response = await fetch('/api/fattoria/settings', { method: 'PUT', headers: apiHeaders(), body: JSON.stringify(data) });
    const result = await response.json();
    if (!response.ok) throw Error(result.error);
    status.textContent = 'Configuración guardada.';
  } catch (error) {
    status.textContent = error.message;
  }
};

const dates = new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', dateStyle: 'medium', timeStyle: 'short' });
const eventLabels = { reward_sent:'Correo enviado', reward_mail:'Correo pendiente', ticket_bought: 'Boleto comprado', prize_redeemed: 'Premio canjeado', guest_claimed: 'Bienvenida reclamada' };

function prizeRow(prize, refresh) {
  const row = document.createElement('p');
  const expired = prize.expiresAt && prize.expiresAt <= Date.now();
  const state = prize.redeemed ? 'Canjeado' : expired ? 'Caducado' : 'Pendiente';
  row.style.cssText = 'overflow-wrap:anywhere;border-bottom:1px solid #cfa774;padding:12px 0';
  row.textContent = (prize.demo?'DEMO · ':'') + prize.code + ' · ' + (prize.label ?? 'Premio anterior') + ' · ' + state +
    (prize.expiresAt ? ' · Caduca ' + dates.format(prize.expiresAt) : '') + ' ';
  row.append(document.createElement('br'), 'Emitido '+dates.format(prize.at)+' · '+(prize.email || 'Sin correo')+
    (prize.redeemedAt ? ' · Canje '+dates.format(prize.redeemedAt) : '')+(prize.order ? ' · Pedido '+prize.order : ''));
  if(prize.device) {
    const info=document.createElement('details');
    const summary=document.createElement('summary');
    summary.textContent='Datos de emisión';
    info.append(summary, [prize.device.browser,prize.device.kind,prize.device.ip].filter(Boolean).join(' · '));
    row.append(info);
  }
  if (!prize.demo && !prize.redeemed && !expired) {
    const button = document.createElement('button');
    button.textContent = prize.code.startsWith('FJ-') ? 'Sincronizar con pedido' : 'Marcar canjeado';
    button.onclick = async () => {
      button.disabled = true;
      try {
        const response = await fetch('/api/fattoria/prizes', {
          method: 'POST', headers: apiHeaders(), body: JSON.stringify({ code: prize.code })
        });
        const data = await response.json();
        if (!response.ok) throw Error(data.error);
        await refresh();
      } catch (error) {
        status.textContent = error.message;
        button.disabled = false;
      }
    };
    row.append(button);
  }
  return row;
}

async function loadPrizes() {
  const area = document.getElementById('farm-prizes');
  const audit = document.getElementById('farm-audit');
  area.textContent = 'Cargando…';
  try {
    const response = await fetch('/api/fattoria/prizes', { headers: apiHeaders() });
    const data = await response.json();
    if (!response.ok) throw Error(data.error);
    document.getElementById('caps').textContent='Activos reales · '+Object.entries(data.active)
      .map(([k,n])=>rewards[k].label+' '+n+(k==='invite'?'':'/'+activeLimit)).join(' · ')+' · Se incluyen las últimas 50 demos.';
    const filter = document.getElementById('find-reward');
    filter.oninput = () => {
      const rows = data.prizes.map(prize=>prizeRow(prize,loadPrizes)).filter(row=>row.textContent.toLowerCase().includes(filter.value.trim().toLowerCase()));
      area.replaceChildren(...rows);
      if (!rows.length) area.textContent = 'No hay coincidencias.';
    };
    filter.oninput();
    if (!data.prizes.length) area.textContent = 'Todavía no hay premios reales.';
    const title = document.createElement('h3');
    title.textContent = 'Últimos eventos';
    audit.replaceChildren(title, ...data.audit.map(event => {
      const row = document.createElement('p');
      const detail = event.detail.code ?? event.detail.outcome ?? '';
      row.textContent = dates.format(event.at) + ' · ' + (eventLabels[event.type] ?? event.type) + (detail ? ' · ' + detail : '');
      return row;
    }));
  } catch (error) {
    area.textContent = error.message;
  }
}
document.getElementById('list-prizes').onclick = loadPrizes;
load();
