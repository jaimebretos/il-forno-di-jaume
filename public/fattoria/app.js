import { rewards, activeLimit, maxPizzas } from './rewards.js';
import { buildingArt, star } from './buildings.js';
import { updateTicket, pendingTicket, showPass } from './ticket.js?v=26';
import { act, FarmError, normalize, harvestYield, pizzaSellPrice, storageCost } from './game-rules.js?v=23';
import { nextTick } from './clock.js';
import { ECONOMY, duration } from './economy.js';
import { clearLegacySave, legacyBackup, welcomeFlag } from './guest.js';

const guestRequested = new URLSearchParams(location.search).get('modo') === 'juego';
const auth = guestRequested ? null : await window.ifjAuthReady;
const session = auth ? await auth.auth.getSession().catch(() => null) : null;
const guest = guestRequested || !session?.data.session;
const isProduction = ['fornodijaume.com', 'www.fornodijaume.com'].includes(location.hostname);
if (isProduction) clearLegacySave();
const el = id => document.getElementById(id);
let config = ECONOMY;
let state;
let offset = 0;
let busy = false;
let confirmed;
const queued = [];
const canQueue = cmd => ['plant','harvest'].includes(cmd?.kind);
function project(cmd) {
  // Vista provisional sin sorteos: los extras se incorporan al confirmar el servidor.
  const farm = structuredClone(state.farm);
  act(farm, cmd, Date.now()+offset, config, () => 1);
  state = { ...state, farm };
}
function pendingPlot(slot) {
  return queued.some(cmd=>cmd.slot === slot);
}
let market;
const plots = [];
const buildings = { mill: [], oven: [] };
const resourceIcons = {
  pizza: '/assets/cartoon/pizza-margherita.svg',
  pepperoni: '/assets/cartoon/ing-pepperoni.svg',
  cheese: '/assets/cartoon/ing-mozzarella.svg'
};
const number = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 2 });
const grouped = value => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const seconds = value => number.format(value) + ' s';
const remaining = (deadline, now) => seconds(Math.max(0, Math.ceil((deadline - now) / 100) / 10));

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function setText(element, text) {
  if (element.textContent !== text) element.textContent = text;
}

function image(key, size = 28) {
  const img = node('img');
  img.src = resourceIcons[key] ?? './art/' + key + '.svg';
  img.width = img.height = size;
  img.alt = '';
  return img;
}

function button(text, kind, payload) {
  const control = node('button', text);
  control.type = 'button';
  control.onclick = () => control.dataset.reason ? feedback(control.dataset.reason) : send(kind, typeof payload === 'function' ? payload() : payload);
  return control;
}

function resources() {
  return { ...config.crops, ...config.supplies, pizza: { name: 'Pizzas virtuales' } };
}

let dismiss;
function feedback(message, retry = false) {
  clearTimeout(dismiss);
  if (state && message && !retry) dismiss = setTimeout(()=>el('feedback').hidden = true, message.startsWith('+') ? 1600 : 4500);
  el('feedback').hidden = !message;
  setText(el('msg'), message);
  el('retry').hidden = !retry;
}

// Una página de error o una respuesta truncada no sustituyen la última partida.
async function leerRespuesta(response) {
  const data = await response.json().catch(() => null);
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw Error('No se pudo leer la respuesta de la granja. Vuelve a intentarlo.');
  }
  if (!response.ok) throw Error(typeof data.error === 'string' ? data.error : 'La granja no está disponible.');
  return data;
}

async function request(command) {
  const token = await sessionToken();
  const headers = token ? { Authorization: 'Bearer ' + token } : {};
  if (command) headers['Content-Type'] = 'application/json';
  const endpoint = command ? '/api/fattoria/action' : '/api/fattoria/game';
  const response = await fetch(endpoint + (guest ? '?modo=juego' : ''), {
    method: command ? 'POST' : 'GET', headers,
    body: command ? JSON.stringify(command) : undefined, cache: 'no-store'
  });
  const data = await leerRespuesta(response);
  if (!Array.isArray(data.farm?.plots) || !data.config?.crops || !Number.isSafeInteger(data.revision)
      || data.revision < 0 || !Number.isFinite(data.now) || !Number.isFinite(data.nextDayAt)) {
    throw Error('La partida ha llegado incompleta. Vuelve a cargarla.');
  }
  confirmed = state = data;
  if (JSON.stringify(config) !== JSON.stringify(data.config)) {
    document.querySelectorAll('select[data-options]').forEach(s=>delete s.dataset.options);
  }
  config = data.config;
  offset = data.now - Date.now();
}

async function sessionToken() {
  return !guest && auth && (await auth.auth.getSession()).data.session?.access_token;
}

async function run(command) {
  if (busy) {
    if (canQueue(command) && canQueue(queued[0]) && !pendingPlot(command.slot)) {
      try { project(command); queued.push(command); render(); }
      catch (error) { feedback(error.message); }
    } else if (command?.kind === 'reveal_ticket') queued.push(command);
    return;
  }
  busy = true;
  if (command) queued.push(command);
  try {
    if (command && !['box','claim_mission','reveal_ticket'].includes(command.kind)) project(command);
    render();
    do {
      const current = queued[0];
      const before = confirmed?.farm;
      if (current) current.revision = confirmed.revision;
      await request(current);
      if (current?.kind === 'oven_collect') {
        const {revision} = confirmed;
        import('../universo/senales.js').then(s => s.horno(current.kind, current.revision, revision)).catch(() => {});
      }
      if (current) queued.shift();
      const {farm, now} = state;
      const left = current?.kind === 'harvest_all' && farm.plots.some(p=>p?.ready<=now);
      feedback(left ? 'Falta espacio. Vende parte del inventario o amplía el almacén.' : '');
      if (current && !left) {
        const gains = Object.entries({...resources(), coins:{name:'monedas'}, xp:{name:'XP'}})
          .filter(([key])=>farm[key]>before[key])
          .map(([key,item])=>'+'+(farm[key]-before[key])+' '+item.name.toLowerCase());
        if (current.repeat && !farm[current.kind==='mill_collect'?'mills':'ovens'][current.building]) {
          gains.push('Tanda detenida. Revisa los recursos y el espacio disponible.');
        }
        if (current.kind.startsWith('upgrade_')) feedback('¡Mejora completada!');
        else if (gains.length) feedback(gains.join(' · '));
        if (farm.level > before.level) celebrate(before.level,farm.level);
      }
      for (const next of queued) if (canQueue(next)) project(next);
      if (queued.length) render();
    } while (queued.length);
  } catch (error) {
    queued.length = 0;
    state = confirmed;
    feedback(error.message, !state || !command);
    if (command && !(error instanceof FarmError)) {
      try { await request(); } catch { feedback('No se pudo sincronizar la partida.',true); }
    }
  } finally {
    busy = false;
    render();
  }
}

function send(kind, extra = {}) {
  if (state) return run({ kind, ...extra, id: crypto.randomUUID() });
}

function celebrate(previous, level) {
  const messages = [];
  const unlocked = gate => gate > previous && gate <= level;
  config.plotLevels.forEach((gate, index) => {
    if (unlocked(gate)) messages.push('Parcela ' + (config.initial.plots + index + 1));
  });
  config.buildingLevels.forEach((gate, index) => {
    if (unlocked(gate)) messages.push('Molino y horno ' + (index + 2));
  });
  for (const [kind, name] of [['mill', 'Molino'], ['oven', 'Horno']]) {
    config[kind].upgradeLevels.forEach((gate, index) => {
      if (unlocked(gate)) messages.push(name + ' de ' + (index + 2) + ' estrellas');
    });
  }
  if (unlocked(config.plot.maxUpgradeLevel)) messages.push('Parcela de 3 estrellas');
  if (unlocked(config.storage.level)) messages.push('Ampliación de almacén');
  if (unlocked(config.harvestAllLevel)) messages.push('Cosechar todo');
  for (const crop of Object.values(config.crops)) if (unlocked(crop.level)) messages.push('Cultivo de ' + crop.name.toLowerCase());
  for (const item of Object.values(config.supplies)) if (unlocked(item.level)) messages.push(item.name + ' en el mercado');
  for (const recipe of Object.values(config.recipes)) if (unlocked(recipe.level)) messages.push('Receta ' + recipe.name);
  for (const tier of config.pizzeriaTiers) if (unlocked(tier.level)) messages.push(tier.name);
  if (unlocked(config.dailyMissionsLevel)) messages.push('Misiones diarias');
  setText(el('level-up-title'), 'Nivel ' + level + ' · ' + config.titles[level - 1]);
  el('unlocks').replaceChildren(...(messages.length ? messages : ['Has alcanzado el nivel máximo.']).map(text => node('li', text)));
  if (!el('level-up').open) el('level-up').showModal();
}

function renderStock(farm) {
  const next = config.levelsXp[farm.level];
  const start = config.levelsXp[farm.level - 1];
  setText(el('player-level'), String(farm.level));
  el('player-level').title = config.titles[farm.level - 1];
  setText(el('player-xp'), farm.xp + (next ? ' / ' + next + ' XP' : ' XP · Máximo'));
  setText(el('player-coins'), String(farm.coins));
  const progress = el('xp-progress');
  progress.max = next ? next - start : 1;
  progress.value = next ? farm.xp - start : 1;
  const container = el('stock');
  for (const [key, resource] of Object.entries(resources())) {
    let chip = el('resource-' + key);
    if (!chip) {
      const card = node('div', '', 'resource-chip');
      chip = node('strong');
      chip.id = 'resource-' + key;
      card.append(image(key), node('span', resource.name), chip);
      container.append(card);
    }
    chip.parentElement.hidden = resource.level > farm.level && !farm[key];
    chip.parentElement.title = resource.name + ' · ' + farm[key] + '/' + farm.storageCap;
    setText(chip, String(farm[key]));
  }
}

function syncOptions(select, entries, level, format, current) {
  const marker = level + ':' + config.speedMultiplier;
  if (select.dataset.options !== marker) {
    const chosen = select.value;
    select.replaceChildren(...entries.map(([key, item]) => {
      const option = node('option', format(item, key) + (item.level > level ? ' · Nv. ' + item.level : ''));
      option.value = key;
      option.disabled = item.level > level;
      return option;
    }));
    if (Array.from(select.options).some(option => option.value === chosen && !option.disabled)) select.value = chosen;
    select.dataset.options = marker;
  }
  if (current) select.value = current;
}

function upgradeControl(control, level, name, cost, requiredLevel) {
  if (control.dataset.level !== String(level)) {
    control.innerHTML = Array.from({ length: 3 }, (_, i) =>
      '<span class="' + (i < level ? 'earned' : 'locked') + '">' + star + '</span>').join('') +
      (cost === undefined ? '' : '<b aria-hidden="true">+</b>');
    control.dataset.level = level;
  }
  const label = name + ' · ' + level + ' estrellas' + (cost === undefined ? ' · máximo'
    : ' · mejora ' + cost + ' monedas' + (requiredLevel > 1 ? ' · Nv. ' + requiredLevel : ''));
  const reason = state.farm.level < requiredLevel ? 'Se desbloquea en el nivel ' + requiredLevel
    : state.farm.coins < cost ? 'Te faltan ' + (cost - state.farm.coins) + ' monedas' : '';
  control.disabled = busy || cost === undefined;
  control.classList.toggle('blocked', Boolean(reason));
  control.title = label;
  control.dataset.reason = reason;
  control.dataset.price = cost === undefined ? '' : cost + ' m';
  control.setAttribute('aria-label', label);
}

function actionLabel(control, text, cost, level, farm) {
  const locked = level !== undefined && farm.level < level;
  setText(control, cost === undefined ? text : text + ' · ' + cost + ' m' + (locked ? ' · Nv. ' + level : ''));
  control.disabled = busy || cost === undefined || locked || farm.coins < cost;
}

function renderPlots(farm, now, since) {
  syncOptions(el('seed'), Object.entries(config.crops), farm.level,
    (crop, key) => crop.name + ' · ' + crop.cost + ' m · ' + seconds(duration(config, 'plot', 1, key)));
  farm.plots.forEach((plot, slot) => {
    if (since !== undefined && (!plot || plot.ready <= since)) return;
    if (!plots[slot]) {
      const card = node('article', '', 'plot-card');
      const action = button('', 'plant', () => ({ slot, crop: el('seed').value }));
      action.onclick = () => state.farm.plots[slot] ? send('harvest', { slot }) : send('plant', { slot, crop: el('seed').value });
      action.className = 'plot-action';
      const artwork = node('div', '', 'plot-art');
      const label = node('span');
      action.append(artwork, label);
      const upgrade = button('', 'upgrade_plot', { slot });
      upgrade.className = 'plot-upgrade';
      card.append(action, upgrade);
      el('plots').append(card);
      plots[slot] = { card, action, artwork, label, upgrade };
    }
    const { card, action, artwork, label, upgrade } = plots[slot];
    const level = farm.levels[slot];
    const crop = plot && config.crops[plot.crop];
    const ready = plot && plot.ready <= now;
    const full = ready && farm[plot.crop] + harvestYield(plot, config) > farm.storageCap;
    if (artwork.dataset.crop !== (plot?.crop ?? '')) {
      artwork.replaceChildren(...(plot ? [image(plot.crop, 60)] : []));
      artwork.dataset.crop = plot?.crop ?? '';
    }
    const countdown = plot && !ready ? remaining(plot.ready, now) : '';
    const text = plot ? (ready ? (full ? 'Sin espacio' : 'Recoger ' + crop.name.toLowerCase()) : crop.name + ' · ' + countdown) : 'Plantar';
    setText(label, plot && !full ? ready ? 'Recoger +' + harvestYield(plot,config) : countdown : text);
    action.setAttribute('aria-label', 'Parcela ' + (slot + 1) + ': ' + text + (plot?.super ? ' · Súper ×2' : ''));
    if (since !== undefined && !ready) return;
    card.classList.toggle('super-plant', Boolean(plot?.super));
    artwork.classList.toggle('growing', Boolean(plot && !ready));
    card.classList.toggle('ready',!!ready && !full);
    artwork.title = plot ? crop.name + (plot.super ? ' · Súper ×2' : '') : '';
    action.disabled = (busy && (!canQueue(queued[0]) || pendingPlot(slot))) || Boolean(plot && !ready);
    const cost = config.plot.upgrades[level - 1];
    const gate = level === 2 ? config.plot.maxUpgradeLevel : 1;
    upgradeControl(upgrade, level, 'Parcela ' + (slot + 1), cost, gate);
  });
  el('harvest-all').disabled = busy || !farm.plots.some(plot => plot && plot.ready <= now);
  if (since !== undefined) return;
  const plotGate = config.plotLevels[farm.plots.length - config.initial.plots];
  const plotCost = plotGate === undefined ? undefined : (farm.plots.length - 4) * config.plot.unlockPrice;
  actionLabel(el('unlock'), plotGate === undefined ? 'Todas las parcelas abiertas' : 'Abrir parcela ' + (farm.plots.length + 1), plotCost, plotGate, farm);
  el('harvest-all').hidden = farm.level < config.harvestAllLevel;
}

function buildCard(kind, index, name) {
  const article = node('article');
  const art = node('div', '', 'building-art');
  const title = node('h3', name);
  const select = kind === 'oven' ? node('select', '', 'recipe-select') : null;
  const needs = node('p', '', 'building-input');
  const batch = node('select', '', 'batch');
  batch.setAttribute('aria-label', 'Unidades por tanda del ' + name);
  batch.onchange = render;
  const again = node('label','','repeat');
  const repeat = node('input');
  repeat.type = 'checkbox';
  repeat.checked = true;
  repeat.onchange = render;
  repeat.setAttribute('aria-label', 'Repetir al recoger · ' + name);
  again.append(repeat,'Repetir');
  const options = node('div','','production-options');
  options.append(batch,again);
  const action = button('', kind + '_start');
  const upgrade = button('', 'upgrade_' + kind, { building: index });
  upgrade.className = 'building-upgrade';
  const speed = node('small', '', 'building-speed');
  if (select) {
    select.setAttribute('aria-label', 'Receta del ' + name.toLowerCase());
    select.onchange = render;
  }
  action.onclick = () => {
    const list = kind === 'mill' ? state.farm.mills : state.farm.ovens;
    const collecting = Boolean(list[index]);
    send(kind + (collecting ? '_collect' : '_start'), { building: index, recipe: select?.value,
      batch: Number(batch.value), repeat: collecting && repeat.checked });
  };
  article.append(art, title, ...(select ? [select] : []), needs, action, upgrade, speed, options);
  el(kind + '-buildings').append(article);
  return { art, select, needs, action, upgrade, speed, batch, repeat };
}

function renderBuildings(farm, now, since) {
  for (const [kind, name, list] of [['mill', 'Molino', farm.mills], ['oven', 'Horno', farm.ovens]]) {
    const rules = config[kind];
    list.forEach((job, index) => {
      if (since !== undefined && (!job || job.ready <= since)) return;
      const label = name + ' ' + (index + 1);
      const card = buildings[kind][index] ??= buildCard(kind, index, label);
      const level = farm[kind + 'Levels'][index];
      const running = Boolean(job && job.ready > now);
      if (card.art.dataset.running !== String(running)) {
        card.art.innerHTML = buildingArt(kind, running);
        card.art.dataset.running = String(running);
      }
      while (card.batch.length > level) card.batch.remove(card.batch.length - 1);
      while (card.batch.length < level) {
        const count = card.batch.length+1;
        card.batch.add(new Option('×'+count, count));
      }
      if (!card.initialized || !card.batch.value) card.batch.value = String(job?.batch ?? 1);
      card.batch.disabled = level === 1;
      const count = Number(card.batch.value);
      if (card.select) {
        syncOptions(card.select, Object.entries(config.recipes), farm.level, recipe => recipe.name, card.initialized ? undefined : job?.recipe);
        card.select.title = job ? "Próxima receta" : "Receta";
        const recipe = config.recipes[card.select.value];
        setText(card.needs, (job ? 'Siguiente · ' : '') + Object.entries(recipe.input)
          .map(([key, amount]) => amount * count + ' ' + resources()[key].name.toLowerCase()).join(' · '));
      } else {
        setText(card.needs, (job ? 'Siguiente · ' : '') + rules.wheat * count + ' trigo · tasa ' + rules.fees[level - 1] * count + ' m');
      }
      card.initialized = true;
      const what = job && (kind === 'mill' ? 'harina' : config.recipes[job.recipe].name);
      const space = job && farm[kind === 'mill' ? 'flour' : 'pizza'] + job.quantity > farm.storageCap;
      setText(card.action, running ? what + ' ×' + (job.batch ?? 1) + ' · ' + remaining(job.ready, now) : job
        ? space ? 'Sin espacio' : 'Recoger ' + what + ' ×' + job.quantity
        : kind === 'mill' ? 'Moler trigo' : 'Hornear pizza');
      card.action.disabled = busy || running;
      const cost = rules.upgrades[level - 1];
      const gate = rules.upgradeLevels[level - 1];
      upgradeControl(card.upgrade, level, label, cost, gate);
      setText(card.speed, seconds(duration(config, kind, level)*count) + (cost === undefined
        ? ' · ' + number.format(rules.bonus * 100) + ' % de producción doble'
        : ' · mejora ' + cost + ' m' + (farm.level < gate ? ' · Nv. ' + gate : '')));
    });
    if (since !== undefined) continue;
    const cost = rules.purchases[list.length - 1];
    actionLabel(el('buy-' + kind), cost === undefined ? 'Máximo de ' + name.toLowerCase() + 's'
      : 'Construir ' + name.toLowerCase() + ' ' + (list.length + 1), cost, config.buildingLevels[list.length - 1], farm);
  }
}

function marketRow(container, title, ...actions) {
  const row = node('div', '', 'market-row');
  const summary = node('div');
  const stock = node('small');
  summary.append(node('strong', title), stock);
  const controls = node('div', '', 'market-actions');
  controls.append(...actions);
  row.append(summary, controls);
  container.append(row);
  return stock;
}

function createMarket() {
  const buys = [['wood', { name: 'Lote de ' + config.wood.pack + ' leñas', cost: config.wood.price, level: 1 }],
    ...Object.entries(config.supplies).filter(([, item]) => item.cost !== undefined)];
  const buy = buys.map(([key, item]) => {
    const control = button('', key === 'wood' ? 'buy_wood' : 'buy_ingredient', { resource: key });
    const stock = marketRow(el('market-buy'), item.name, control);
    return { key, item, control, stock };
  });
  const sales = (container, entries, kind, field) => entries.map(([key, item]) => {
    const one = button('Vender 1', kind, { [field]: key, amount: 1 });
    const all = button('Vender todo', kind, { [field]: key, amount: 'all' });
    one.setAttribute('aria-label', 'Vender una unidad de ' + item.name);
    all.setAttribute('aria-label', 'Vender todo: ' + item.name);
    const stock = marketRow(el(container), item.name, one, all);
    return { key, item, one, all, stock };
  });
  return {
    buy,
    sell: sales('market-sell', Object.entries(resources()).filter(([, item]) => item.sell !== undefined), 'sell_resource', 'resource'),
    pizzas: sales('pizza-counter', Object.entries(config.recipes), 'sell_pizza', 'recipe')
  };
}

function renderMarket(farm) {
  market ??= createMarket();
  setText(el('market-cap'), farm.storageCap + ' ud.');
  const full = farm.storageCap >= config.storage.max;
  actionLabel(el('upgrade-storage'), full ? 'Almacén al máximo' : 'Ampliar +' + config.storage.step,
    full ? undefined : storageCost(farm, config), config.storage.level, farm);
  for (const { key, item, control, stock } of market.buy) {
    setText(stock, farm[key] + '/' + farm.storageCap + ' en almacén');
    actionLabel(control, 'Comprar', item.cost, item.level, farm);
    control.disabled ||= farm[key] + (key === 'wood' ? config.wood.pack : 1) > farm.storageCap;
  }
  for (const [items, counts] of [[market.sell, farm], [market.pizzas, farm.pizzas]]) {
    for (const { key, item, one, all, stock } of items) {
      const price = items === market.pizzas ? pizzaSellPrice(farm, key, config) : item.sell;
      setText(stock, counts[key] + ' disponibles · ' + price + ' m/ud.');
      one.disabled = all.disabled = busy || !counts[key];
    }
  }
}

function renderWood(farm, now) {
  const woodFull = farm.wood >= farm.storageCap;
  const waiting = now < farm.nextWoodAt;
  setText(el('wood-info'), 'Una leña gratis cada ' + seconds(duration(config, 'wood', 1)) + '. Puedes venderla en el mercado.');
  setText(el('collect-wood'), waiting ? 'Disponible en ' + remaining(farm.nextWoodAt, now) : woodFull ? 'Leña al máximo' : 'Recoger 1 leña');
  el('collect-wood').disabled = busy || waiting || woodFull;
}

function bonusLabel(tier) {
  return '+' + number.format((tier.multiplier - 1) * 100) + ' % en venta de pizzas';
}

function renderPizzeria(farm) {
  const tier = config.pizzeriaTiers[farm.pizzeriaTier - 1];
  const next = config.pizzeriaTiers[farm.pizzeriaTier];
  const panel = el('pizzeria');
  panel.className = 'pizzeria-panel tier-' + farm.pizzeriaTier;
  setText(el('pizzeria-current'), tier.name + ' · ' + (tier.multiplier === 1 ? 'Precio base de venta' : bonusLabel(tier)));
  el('pizzeria-next').hidden = !next;
  if (!next) return;
  const source = './art/tier-' + (farm.pizzeriaTier + 1) + '.svg';
  if (el('pizzeria-preview').getAttribute('src') !== source) el('pizzeria-preview').src = source;
  setText(el('pizzeria-unlock'), next.name + ' · Nv. ' + next.level + ' · ' + bonusLabel(next));
  actionLabel(el('upgrade-pizzeria'), 'Mejorar', next.cost, next.level, farm);
}

function missionRow(mission, progress, claimed = false) {
  const line = node('div', '', 'mission-line');
  const award = mission.coins + ' m y ' + mission.xp + ' XP';
  const label = node('div', mission.title + ' · ' + progress + '/' + mission.goal);
  label.append(node('small', claimed ? 'Reclamada' : award));
  line.append(label);
  if (!claimed && progress >= mission.goal) {
    const claim = button('Reclamar', 'claim_mission', { mission: mission.id });
    claim.setAttribute('aria-label', 'Reclamar: ' + mission.title);
    claim.disabled = busy;
    line.append(claim);
  }
  return line;
}

let missionSignature;
function renderMissions(farm) {
  const signature = JSON.stringify([farm.onboarding, farm.daily, busy]);
  if (signature === missionSignature) return;
  missionSignature = signature;
  const active = config.onboarding[farm.onboarding.index];
  el('onboarding').replaceChildren(active ? missionRow(active, farm.onboarding.progress)
    : node('p', 'Todas las misiones de bienvenida completadas.'));
  el('daily-missions').hidden = !farm.daily;
  if (farm.daily) {
    setText(el('daily-count'), farm.daily.missions.filter(mission => mission.claimed).length + '/3');
    const rows = farm.daily.missions.map(entry => missionRow(
      config.dailyMissions.find(mission => mission.id === entry.id), entry.progress, entry.claimed));
    el('daily-list').replaceChildren(...rows);
  }
}

const dates = new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', dateStyle: 'medium' });
const euro = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });

function renderPrizes(container = el('prize-list')) {
  const prizes = (state?.farm.prizes ?? []).filter(prize => !prize.demo && (!pendingTicket() || prize.code !== state.farm.lastBox?.code));
  if (!prizes.length) {
    container.replaceChildren(node('p', 'Todavía no tienes códigos descubiertos.'));
    return;
  }
  const now = Date.now() + offset;
  const rows = [...prizes].reverse().map(prize => {
    const card = node('article', '', 'account-entry');
    const expired = prize.expiresAt && prize.expiresAt <= now;
    const status = prize.redeemed ? 'Canjeado' : expired ? 'Caducado' : 'Pendiente';
    const label = status + ' · ' + dates.format(prize.at);
    card.append(node('strong', prize.code), node('p', label),
      node('p', (prize.label ? prize.label + ' · ' : '') +
        (prize.expiresAt ? 'Caduca el ' + dates.format(prize.expiresAt) : 'Sin caducidad registrada')));
    if (!prize.demo && !expired && !prize.redeemed) {
      const link = node('a', 'Ir al pedido');
      link.href = prize.type ? '/?codigo='+encodeURIComponent(prize.code)+'#pedido' : '/#pedido';
      card.append(link);
      if (prize.type) {
        const qr = node('button', 'Ver mi QR');
        qr.onclick = () => showPass(prize);
        const replay = node("button", "Volver a ver la ruleta", "wheel-replay");
        replay.onclick = () => showPass(prize, true);
        card.append(qr, replay);
      }
    }
    return card;
  });
  container.replaceChildren(...rows);
}

async function openAccount() {
  const dialog = el('farm-account');
  renderPrizes();
  dialog.showModal();
  const panel = el('order-list');
  if (guest) {
    setText(panel, 'Entra con tu cuenta de la pizzería para ver tus pedidos.');
    return;
  }
  try {
    setText(panel, 'Cargando tus pedidos…');
    const token = await sessionToken();
    const response = await fetch('/api/fattoria/orders', { headers: token ? { Authorization: 'Bearer ' + token } : {} });
    const data = await leerRespuesta(response);
    if (!data.orders.length) {
      setText(panel, 'Todavía no hay pedidos para esta cuenta.');
      return;
    }
    const statuses = { confirmed: 'Confirmado', cancelled: 'Cancelado', pending: 'Pendiente', completed: 'Completado' };
    panel.replaceChildren(...data.orders.map(order => {
      const card = node('article', '', 'account-entry');
      card.append(node('strong', order.date + ' · ' + order.slot),
        node('p', (statuses[order.status] ?? order.status) + ' · ' + order.pizzas + ' pizzas' + (order.total > 0 ? ' · ' + euro.format(order.total) : '')));
      return card;
    }));
  } catch (error) {
    setText(panel, error.message || 'No se pudieron cargar los pedidos.');
  }
}

async function claimGuest() {
  const control = el('claim-guest');
  control.disabled = true;
  try {
    const token = await sessionToken();
    const response = await fetch('/api/fattoria/claim-guest', { method: 'POST',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ welcome: true }) });
    await leerRespuesta(response);
    welcomeFlag(false);
    await run();
    if (state.farm.level >= config.welcome.level) celebrate(1, state.farm.level);
  } catch (error) {
    feedback(error.message);
  } finally { control.disabled = false; }
}

function renderTicket(farm, now) {
  updateTicket(farm.lastBox);
  const cooldown = farm.lastTicketAt === null ? 0 : farm.lastTicketAt + config.ticketCooldownSeconds * 1000;
  const quota = farm.ticketsToday >= config.dailyTicketCap;
  el('box').disabled = busy || farm.coins < config.ticketCostCoins || pendingTicket() || quota || now < cooldown;
  setText(el('box'), queued[0]?.kind === 'box' ? 'Preparando boleto…' : 'Comprar boleto · ' + grouped(config.ticketCostCoins) + ' monedas');
  setText(el('ticket-progress'), 'Comprados hoy: ' + farm.ticketsToday + '/' + config.dailyTicketCap +
    ' · Rascados: ' + farm.scratchedToday +
    ' · Cofre de Consolación: ' + farm.misses + '/' + config.consolation.threshold +
    (now < cooldown ? ' · Espera ' + remaining(cooldown, now) : ''));
  const available = config.realPrizes &&
    !farm.prizes.some(p=>!p.demo && p.at + config.prizeSpacingDays * 86400000 > now);
  const mode = available ? 'Puedes ganar invitaciones' : !config.realPrizes ? 'Invitaciones en pausa · Solo recompensas del juego'
    : 'Ya has ganado · Solo recompensas del juego durante la espera';
  setText(el('play-mode'),mode);
  el('show-prize').hidden = !farm.lastBox?.won || farm.lastBox.code?.startsWith('DEMO-') || pendingTicket();
  setText(el('rules'), 'Un resultado por boleto. ' + odds + '. Con ' + activeLimit +
    ' activos del mismo regalo se entrega solo la invitación. Máximo un premio real por partida cada ' +
    config.prizeSpacingDays + ' días. Caduca a los ' + config.prizeExpiryDays +
    ' días. Durante la espera solo puedes conseguir recompensas del juego. Guarda tu código: como invitado tu partida depende de este navegador. El cofre solo da monedas virtuales.');
}

const dock = [...el('dock').querySelectorAll('button')];
let zone = 'garden';
function visit(id) {
  zone = id;
  for (const view of document.querySelectorAll('.view')) view.hidden = view.id !== id;
  for (const tab of dock) {
    if (tab.dataset.go === id) tab.setAttribute('aria-current','page');
    else tab.removeAttribute('aria-current');
  }
  document.querySelector('.valley').hidden = id !== 'garden';
  el('journey').hidden = id === 'pass';
  document.querySelector('.mission-strip').hidden = ['pass','tickets'].includes(id);
  if (id === 'shop') el('market').open = true;
  window.scrollTo(0,0);
  render();
}
for (const tab of document.querySelectorAll('[data-go]')) tab.onclick = () => visit(tab.dataset.go);
el('continue-farm').addEventListener('click', () => visit('garden'), true);
el('seed').onchange = render;
const odds = Object.values(rewards).map(r=>r.label+' 1/'+grouped(r.odds)).join(' · ');
for (const item of Object.values(rewards)) {
  const line = node('div','','mission-line');
  line.append(node('span',item.label),node('strong','1/'+grouped(item.odds)));
  el('steps').append(line);
}

function guide(farm, now) {
  const found = farm.prizes.filter(p=>p.type && !p.demo && !p.redeemed && p.expiresAt>now &&
    (!pendingTicket() || p.code !== farm.lastBox?.code));
  setText(el('rank'), config.titles[farm.level-1]);
  setText(el('journey-label'),found.length ? 'Tu invitación' : 'Tu invitación');
  setText(el('mile'), found.length ? 'Reservar' : pendingTicket() ? 'Rascar' :
    (el('play-mode').textContent.startsWith('Puedes') ? '1/10 + regalos' : 'Ver boletos'));
  setText(el('goal'),el('play-mode').textContent + '. Vende pizzas para comprar boletos. Cada premio incluye un código de un solo uso. Pizza gratis cubre una pizza y pedido gratis cubre hasta '+maxPizzas+'. Con dos regalos activos de un tipo, su resultado pasa a ser solo invitación.');
  if (zone === 'pass' && el('wallet').dataset.key !== [state.revision,pendingTicket(),found.length].join()) {
    renderPrizes(el('wallet'));
    el('wallet').dataset.key = [state.revision,pendingTicket(),found.length].join();
  }
  const active = config.onboarding[farm.onboarding.index];
  let target = 'garden', hint = 'Ir al huerto', focus;
  if (pendingTicket() || (farm.onboarding.index >= 4 && farm.coins >= config.ticketCostCoins)) {
    target = 'tickets'; hint = pendingTicket() ? 'Rasca tu boleto' : 'Ir al rasca';
  } else if (farm.pizza) {
    target = 'shop'; hint = 'Vende tu pizza en el mercado';
  } else if (farm.ovens.some(Boolean)) {
    target = 'workshop'; hint = 'Mira tu pizza en el horno'; focus = 'oven-buildings';
  } else if (farm.coins < config.crops.tomato.cost && !farm.plots.some(Boolean) && farm.tomato < 2) {
    target = farm.wood ? 'shop' : 'workshop'; hint = farm.wood ? 'Vende leña' : 'Recoge leña gratis'; focus = farm.wood ? 'market-sell' : 'wood-title';
  } else if (farm.tomato < 2) {
    hint = farm.plots.some(p=>p?.crop==='tomato') ? 'Toca los tomates maduros' : 'Planta tomate en un hueco libre';
  } else if (farm.flour < 2 && (farm.mills.some(Boolean) || (farm.wheat >= config.mill.wheat && farm.coins >= config.mill.fees[farm.millLevels[0]-1]))) {
    target = 'workshop'; focus = 'mill-buildings'; hint = 'Al molino · ' + farm.flour + '/2 de harina';
  } else if (farm.flour < 2 && farm.wheat < config.mill.wheat && (farm.coins >= config.crops.wheat.cost || farm.plots.some(p=>p?.crop==='wheat'))) {
    hint = farm.plots.some(p=>p?.crop==='wheat') ? 'Recoge el trigo del huerto' : 'Siembra trigo para hacer harina';
  } else if (farm.flour < 2 || !farm.wood) {
    target = farm.wood ? 'shop' : 'workshop'; hint = farm.wood ? 'Vende leña para ganar monedas' : 'Recoge leña gratis'; focus = farm.wood ? 'market-sell' : 'wood-title';
  } else {
    target = 'workshop'; hint = 'Al horno · Prepara una Margherita'; focus = 'oven-buildings';
  }
  function follow() {
    visit(target);
    if (focus) el(focus).scrollIntoView({block:'center'});
  }
  el('resume').onclick = () => visit('tickets');
  setText(el('resume'), pendingTicket() ? 'Rascar boleto' : 'Ver boletos · '+grouped(config.ticketCostCoins)+' monedas');
  el('guide').hidden = Boolean(active && farm.onboarding.progress >= active.goal);
  setText(el('guide'), hint + ' →');
  el('guide').onclick = follow;
  dock[0].classList.toggle('notice',farm.plots.some(p=>p && p.ready<=now));
  dock[1].classList.toggle('notice',[...farm.ovens,...farm.mills].some(p=>p && p.ready<=now));
  dock[2].classList.toggle('notice',farm.pizza>0);
  dock[3].classList.toggle('notice',pendingTicket());
  dock[4].classList.toggle('notice',found.length>0);
}

function seeds(farm) {
  for (const [key,crop] of Object.entries(config.crops)) {
    let pick = el('pick-'+key);
    if (!pick) {
      pick = node('button');
      pick.id = 'pick-'+key;
      pick.append(image(key,30),node('span'));
      pick.onclick = () => { el('seed').value = key; render(); };
      el('seeds').append(pick);
    }
    pick.hidden = crop.level > farm.level;
    pick.setAttribute('aria-pressed',String(el('seed').value === key));
    setText(pick.lastChild,crop.name+' · '+crop.cost+' m');
  }
}

function render() {
  if (!state) return;
  const farm = normalize(state.farm, config);
  const now = Date.now() + offset;
  renderStock(farm);
  if (zone === 'garden') {
    renderPlots(farm, now);
    seeds(farm);
  } else if (zone === 'workshop') {
    renderBuildings(farm, now);
    renderWood(farm, now);
    renderPizzeria(farm);
  } else if (zone === 'shop') renderMarket(farm);
  renderMissions(farm);
  renderTicket(farm, now);
  guide(farm, now);
  el('guest-welcome').hidden = !guest || !(farm.level >= config.welcome.level ||
    farm.prizes.some(prize => prize.demo && (!pendingTicket() || prize.code !== farm.lastBox?.code)));
  el('account-welcome').hidden = state.mode !== 'user' || state.revision !== 0 || farm.xp !== 0 || !welcomeFlag();
  const tip = farm.coins < config.crops.tomato.cost
    ? 'Recoge leña y vende una unidad en el mercado para comprar semillas.'
    : farm.xp < config.levelsXp[1] ? 'Cosecha, muele el trigo y vende pizzas para financiar la próxima tanda.'
      : config.titles[farm.level - 1];
  setText(el('tip'), tip);
  el('game').hidden = false;
  scheduleClock(now);
}

el('reward').textContent = guest ? 'Partida de invitado · guardada con este navegador' : (window.IFJ_CONFIG?.recompensaFattoria || '');
el('machine').addEventListener('ticket-revealed', event => {
  const ticketId = event.detail;
  const last = state?.farm.lastBox;
  if (last?.id === ticketId && last.revealedAt == null) {
    queueMicrotask(() => send('reveal_ticket', { ticketId }));
  }
  render();
});
el('box').onclick = () => send('box');
el('unlock').onclick = () => send('unlock_plot');
el('buy-mill').onclick = () => send('buy_mill');
el('buy-oven').onclick = () => send('buy_oven');
el('retry').onclick = () => run();
el('harvest-all').onclick = () => send('harvest_all');
el('collect-wood').onclick = () => send('collect_wood');
el('upgrade-storage').onclick = () => send('upgrade_storage');
el('upgrade-pizzeria').onclick = () => send('upgrade_pizzeria', { tier: state.farm.pizzeriaTier + 1 });
el('open-account').onclick = openAccount;
el('welcome-link').onclick = () => welcomeFlag(true);
el('claim-guest').onclick = claimGuest;
const backup = guest && legacyBackup();
el('guest-backup').hidden = !backup;
el('download-guest').onclick = () => {
  if (!backup) return;
  const url = URL.createObjectURL(new Blob([backup], { type: 'application/json' }));
  const link = node('a');
  link.href = url;
  link.download = 'la-fattoria-partida-anterior.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
el('market').addEventListener('toggle', () => render());
document.querySelector('a[href="#market"]').addEventListener('click', e => { e.preventDefault(); visit('shop'); });
let clock;
let nextRefresh = 0;
function scheduleClock(now) {
  clearTimeout(clock);
  if (document.hidden || !state) return;
  const refreshAt = busy ? Infinity : Math.max(state.nextDayAt, nextRefresh);
  const next = nextTick(state.farm, zone, now, config, refreshAt);
  if (!Number.isFinite(next)) return;
  clock = setTimeout(() => {
    if (document.hidden) return;
    const time = Date.now() + offset;
    if (time >= refreshAt && !busy) {
      nextRefresh = time + 60_000;
      run();
      return;
    }
    const { farm } = state;
    if (zone === 'garden') renderPlots(farm, time, now);
    if (zone === 'workshop') {
      renderBuildings(farm, time, now);
      if (farm.nextWoodAt > now) renderWood(farm, time);
    }
    renderTicket(farm, time);
    guide(farm, time);
    scheduleClock(time);
  }, Math.min(2147483647, Math.max(0, next - Date.now() - offset)));
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearTimeout(clock);
  else render();
});
window.addEventListener('focus', () => { if (state && Date.now()+offset-state.now>15000) run(); });
feedback('Abriendo tu granja…');
await run();
if (state?.mode === 'user') el('mode').textContent = 'Mi granja de cuenta';
if (state && location.hash === '#pass') visit('pass');
if (state && document.querySelector('.wheel-preview') && new URLSearchParams(location.search).has('ruleta')) visit('tickets');
