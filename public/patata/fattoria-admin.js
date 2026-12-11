const fields = [
  ['speedMultiplier', 'Multiplicador de tiempo (1 = normal)', 0.01, 10, 0.001],
  ['ticketCostCoins', 'Precio de boleto en monedas', 1, 1000000, 1],
  ['ticketCooldownSeconds', 'Espera mínima entre boletos (segundos)', 3, 3600, 1],
  ['dailyTicketCap', 'Boletos máximos por día', 1, 30, 1],
  ['prizeChance', 'Probabilidad por boleto (0,001 = 1 de cada 1.000)', 0, 1, 0.000001]
];
for (let index = 0; index < 3; index++) fields.push(['super' + index, 'Probabilidad súper · parcela nivel ' + (index + 1), 0, 1, 0.001]);
for (const [kind, label] of [['mill', 'Molino'], ['oven', 'Horno']]) {
  for (let index = 0; index < 3; index++) fields.push([kind + index, label + ' · ' + (index + 1) + ' estrellas · segundos', 0.1, 86400, 0.001]);
}
const panel = document.getElementById('tab-fattoria');
panel.innerHTML = '<h2>La Fattoria</h2><p>El cupo se reinicia a medianoche en Madrid. Los premios reales requieren cuenta y admiten uno cada 7 días.</p>' +
  '<form id="farm-settings"></form><p id="farm-status" role="status"></p>' +
  '<button id="list-prizes">Consultar premios reales y auditoría</button><div id="farm-prizes"></div><div id="farm-audit"></div>';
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
form.insertAdjacentHTML('beforeend', '<label style="display:block">Nombre del premio <input name="prizeLabel" maxlength="160" required></label>' +
  '<label><input name="realPrizes" type="checkbox"> Activar premios reales</label>' +
  '<p>Actívalos cuando hayas definido el premio y revisado las condiciones.</p>' +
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
    form.elements.prizeLabel.value = config.prizeLabel;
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
  const data = Object.fromEntries(['speedMultiplier', 'ticketCostCoins', 'ticketCooldownSeconds', 'dailyTicketCap', 'prizeChance']
    .map(name => [name, value(name)]));
  data.prizeLabel = form.elements.prizeLabel.value;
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
const eventLabels = { ticket_bought: 'Boleto comprado', prize_redeemed: 'Premio canjeado', guest_claimed: 'Bienvenida reclamada' };

function prizeRow(prize, refresh) {
  const row = document.createElement('p');
  const expired = prize.expiresAt && prize.expiresAt <= Date.now();
  const state = prize.redeemed ? 'Canjeado' : expired ? 'Caducado' : 'Pendiente';
  row.textContent = prize.code + ' · ' + (prize.label ?? 'Premio anterior') + ' · ' + state +
    (prize.expiresAt ? ' · Caduca ' + dates.format(prize.expiresAt) : '') + ' ';
  if (!prize.redeemed && !expired) {
    const button = document.createElement('button');
    button.textContent = 'Marcar canjeado';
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
    area.replaceChildren(...data.prizes.map(prize => prizeRow(prize, loadPrizes)));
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
