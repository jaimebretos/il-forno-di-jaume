import { ECONOMY, duration, pizzaSellPrice } from './economy.js';
export { pizzaSellPrice };

export const DEFAULTS = ECONOMY;
export const crops = ECONOMY.crops;

export function playerLevel(farm, config = ECONOMY) {
  const next = config.levelsXp.findIndex(xp => xp > farm.xp);
  return next === -1 ? config.levelsXp.length : next;
}

export function normalize(farm, config = ECONOMY) {
  farm.xp ??= 0;
  farm.coins ??= 0;
  farm.sent ??= 0;
  farm.misses ??= 0;
  farm.prizes ??= [];
  farm.levels ??= Array(12).fill(1);
  farm.mills ??= [farm.mill ?? null];
  farm.ovens ??= [farm.oven ?? null];
  for (const [key, count] of [['levels', config.initial.plots + config.plotLevels.length],
    ['millLevels', 1 + config.mill.purchases.length], ['ovenLevels', 1 + config.oven.purchases.length]]) {
    farm[key] ??= [];
    for (let i = 0; i < count; i++) farm[key][i] ??= 1;
  }
  if (!(farm.schemaVersion >= 2)) {
    farm.wood ??= config.initial.wood;
    farm.storageCap ??= config.storage.initial;
    farm.nextWoodAt ??= 0;
    farm.pizzas ??= { margherita: farm.pizza ?? 0 };
    farm.mills = farm.mills.map(job => typeof job === 'number' ? { ready: job, quantity: 1, xp: 1 } : job);
    farm.ovens = farm.ovens.map(job => typeof job === 'number'
      ? { ready: job, recipe: 'margherita', quantity: 1, xp: 3, coins: 5 } : job);
    farm.plots = farm.plots.map(plot => plot ? { ...plot, legacy: true } : null);
    delete farm.mill;
    delete farm.oven;
  }
  if (!(farm.schemaVersion >= 3)) {
    farm.pizzeriaTier = 1;
    farm.misses = 0;
    farm.lastTicketAt = null;
    farm.ticketDay = null;
    farm.ticketsToday = 0;
    farm.onboarding = { index: 0, progress: 0 };
    farm.daily = null;
    farm.schemaVersion = config.schemaVersion;
  }
  for (const resource of [...Object.keys(config.crops), ...Object.keys(config.supplies)]) farm[resource] ??= 0;
  farm.scratchedToday ??= 0;
  for (const recipe of Object.keys(config.recipes)) farm.pizzas[recipe] ??= 0;
  refreshTotals(farm, config);
  return farm;
}

function refreshTotals(farm, config) {
  farm.level = playerLevel(farm, config);
  farm.pizza = Object.values(farm.pizzas).reduce((sum, quantity) => sum + quantity, 0);
}

export function newFarm(config = ECONOMY) {
  const farm = normalize({
    plots: Array(config.initial.plots).fill(null), coins: config.initial.coins,
    wood: config.initial.wood, xp: 0
  }, config);
  farm.plots[0] = { crop: 'tomato', ready: 0 };
  farm.plots[1] = { crop: 'wheat', ready: 0 };
  return farm;
}

export class FarmError extends Error {}

function requireRule(condition, message) {
  if (!condition) throw new FarmError(message);
}

function lookup(map, key) {
  return typeof key === 'string' && Object.hasOwn(map, key) ? map[key] : undefined;
}

function requireLevel(farm, level) {
  requireRule(farm.level >= level, 'Disponible a partir del nivel ' + level + '.');
}

function requireCoins(farm, cost) {
  requireRule(farm.coins >= cost, 'No tienes suficientes monedas.');
}

function requireSpace(farm, resource, amount) {
  requireRule(farm[resource] + amount <= farm.storageCap,
    'No hay espacio en el almacén. Vende parte del inventario o amplíalo.');
}

function validIndex(list, index) {
  requireRule(Number.isInteger(index) && index >= 0 && index < list.length, 'Casilla no válida.');
}

export function harvestYield(plot, config) {
  return (plot.legacy ? 1 : config.crops[plot.crop].output) * (plot.super ? 2 : 1);
}

function harvest(farm, slot, now, config, emit) {
  const plot = farm.plots[slot];
  requireRule(plot && plot.ready <= now, 'La cosecha aún no está lista.');
  const quantity = harvestYield(plot, config);
  requireSpace(farm, plot.crop, quantity);
  farm[plot.crop] += quantity;
  farm.xp += plot.legacy ? 1 : config.crops[plot.crop].xp;
  if (plot.legacy) farm.coins++;
  farm.plots[slot] = null;
  emit('harvest', 1);
  emit(plot.crop, quantity);
}

function changePlot(farm, cmd, now, config, roll, emit) {
  const { slot } = cmd;
  validIndex(farm.plots, slot);
  if (cmd.kind === 'harvest') return harvest(farm, slot, now, config, emit);
  const level = farm.levels[slot];
  if (cmd.kind === 'upgrade_plot') {
    const cost = config.plot.upgrades[level - 1];
    requireRule(cost !== undefined, 'La parcela ya está al máximo.');
    if (level === 2) requireLevel(farm, config.plot.maxUpgradeLevel);
    requireCoins(farm, cost);
    farm.coins -= cost;
    farm.levels[slot]++;
    return;
  }
  requireRule(!farm.plots[slot], 'Primero recoge la cosecha de esta parcela.');
  const crop = lookup(config.crops, cmd.crop);
  requireRule(crop, 'Semilla no válida.');
  requireLevel(farm, crop.level);
  requireCoins(farm, crop.cost);
  farm.coins -= crop.cost;
  farm.plots[slot] = {
    crop: cmd.crop, ready: now + duration(config, 'plot', level, cmd.crop) * 1000,
    super: roll() < config.superChance[level - 1]
  };
}

function changeBuilding(farm, cmd, now, config, roll, kind, emit) {
  const list = kind === 'mill' ? farm.mills : farm.ovens;
  const levels = farm[kind + 'Levels'];
  const rules = config[kind];
  if (cmd.kind === 'buy_' + kind) {
    const cost = rules.purchases[list.length - 1];
    requireRule(cost !== undefined, 'Ya tienes el máximo de edificios.');
    requireLevel(farm, config.buildingLevels[list.length - 1]);
    requireCoins(farm, cost);
    farm.coins -= cost;
    list.push(null);
    return;
  }
  const index = cmd.building === undefined ? 0 : cmd.building;
  validIndex(list, index);
  const level = levels[index];
  const job = list[index];
  if (cmd.kind === kind + '_collect') {
    requireRule(job && job.ready <= now, 'La producción aún no está lista.');
    requireSpace(farm, kind === 'mill' ? 'flour' : 'pizza', job.quantity);
    if (kind === 'mill') {
      farm.flour += job.quantity;
      emit('mill', job.quantity);
    } else {
      farm.pizzas[job.recipe] += job.quantity;
      emit('bake', job.quantity);
      emit(job.recipe, job.quantity);
    }
    farm.xp += job.xp;
    farm.coins += job.coins ?? 0;
    list[index] = null;
    if (cmd.repeat === true) {
      refreshTotals(farm, config);
      // El cobro se conserva incluso si ya no hay recursos para la tanda elegida.
      try {
        changeBuilding(farm, { ...cmd, kind: kind + '_start' }, now, config, roll, kind, emit);
      } catch (error) {
        if (!(error instanceof FarmError)) throw error;
      }
    }
    return;
  }
  if (cmd.kind === 'upgrade_' + kind) {
    const cost = rules.upgrades[level - 1];
    requireRule(cost !== undefined, 'El edificio ya está al máximo.');
    requireLevel(farm, rules.upgradeLevels[level - 1]);
    requireCoins(farm, cost);
    farm.coins -= cost;
    levels[index]++;
    return;
  }
  requireRule(job === null, 'Recoge primero la producción de este edificio.');
  const batch = cmd.batch ?? 1;
  requireRule(Number.isInteger(batch) && batch >= 1 && batch <= level, 'Tanda no disponible para este nivel.');
  const ready = now + duration(config, kind, level) * 1000 * batch;
  const output = () => {
    let count = batch;
    if (level === 3) for (let n = 0; n < batch; n++) if (roll() < rules.bonus) count++;
    return count;
  };
  if (kind === 'mill') {
    const fee = rules.fees[level - 1] * batch;
    requireCoins(farm, fee);
    requireRule(farm.wheat >= rules.wheat * batch, 'Necesitas ' + rules.wheat * batch + ' unidades de trigo.');
    requireSpace(farm, 'flour', batch);
    list[index] = { ready, batch, quantity: output(), xp: rules.xp * batch };
    farm.wheat -= rules.wheat * batch;
    farm.coins -= fee;
  } else {
    const recipe = lookup(config.recipes, cmd.recipe === undefined ? 'margherita' : cmd.recipe);
    requireRule(recipe, 'Receta no válida.');
    requireLevel(farm, recipe.level);
    const ingredients = Object.entries(recipe.input);
    requireRule(ingredients.every(([resource, amount]) => farm[resource] >= amount * batch), 'Te faltan ingredientes o leña.');
    requireSpace(farm, 'pizza', batch);
    const quantity = output();
    for (const [resource, amount] of ingredients) farm[resource] -= amount * batch;
    list[index] = { ready, batch, recipe: cmd.recipe ?? 'margherita', quantity, xp: recipe.xp * quantity };
  }
}

function saleQuantity(amount, stock) {
  const count = amount === 'all' ? stock : amount === undefined ? 1 : amount;
  requireRule(Number.isSafeInteger(count) && count > 0 && count <= stock, 'No tienes esa cantidad para vender.');
  return count;
}

export function storageCost(farm, config) {
  const storage = config.storage;
  return storage.price * (1 + Math.floor((farm.storageCap - storage.initial) / storage.step));
}

function trade(farm, cmd, now, config, emit) {
  if (cmd.kind === 'collect_wood') {
    requireRule(now >= farm.nextWoodAt, 'La leñera aún se está reponiendo.');
    requireSpace(farm, 'wood', 1);
    farm.wood++;
    farm.nextWoodAt = now + duration(config, 'wood', 1) * 1000;
    emit('wood', 1);
    return;
  }
  if (cmd.kind === 'upgrade_storage') {
    requireLevel(farm, config.storage.level);
    requireRule(farm.storageCap < config.storage.max, 'El almacén ya está al máximo.');
    const price = storageCost(farm, config);
    requireCoins(farm, price);
    farm.coins -= price;
    farm.storageCap += config.storage.step;
    return;
  }
  if (cmd.kind === 'buy_wood' || cmd.kind === 'buy_ingredient') {
    const wood = cmd.kind === 'buy_wood';
    const resource = wood ? 'wood' : cmd.resource;
    const product = wood ? { level: 1, cost: config.wood.price } : lookup(config.supplies, resource);
    requireRule(product?.cost !== undefined, 'Ese ingrediente no está a la venta.');
    requireLevel(farm, product.level);
    const quantity = wood ? config.wood.pack : 1;
    requireCoins(farm, product.cost);
    requireSpace(farm, resource, quantity);
    farm.coins -= product.cost;
    farm[resource] += quantity;
    return;
  }
  if (cmd.kind === 'sell_resource') {
    const product = lookup(config.crops, cmd.resource) || lookup(config.supplies, cmd.resource);
    requireRule(product?.sell !== undefined, 'Ese recurso no se puede vender.');
    const count = saleQuantity(cmd.amount, farm[cmd.resource]);
    farm[cmd.resource] -= count;
    farm.coins += count * product.sell;
    return;
  }
  const recipe = lookup(config.recipes, cmd.recipe);
  requireRule(recipe, 'Receta no válida.');
  const count = saleQuantity(cmd.amount, farm.pizzas[cmd.recipe]);
  farm.pizzas[cmd.recipe] -= count;
  farm.coins += count * pizzaSellPrice(farm, cmd.recipe, config);
  emit('sell', count);
}

// Randomness and promotion/mission state are supplied only by the server.
export function act(farm, cmd, now, config = ECONOMY, roll, services = {}) {
  normalize(farm, config);
  const emit = services.emit ?? (() => {});
  switch (cmd.kind) {
    case 'plant':
    case 'harvest':
    case 'upgrade_plot':
      changePlot(farm, cmd, now, config, roll, emit);
      break;
    case 'harvest_all': {
      requireLevel(farm, config.harvestAllLevel);
      let collected = false;
      farm.plots.forEach((plot, slot) => {
        if (plot && plot.ready <= now && farm[plot.crop] + harvestYield(plot, config) <= farm.storageCap) {
          harvest(farm, slot, now, config, emit);
          collected = true;
        }
      });
      requireRule(collected, 'No hay cosechas listas que quepan en el almacén.');
      break;
    }
    case 'unlock_plot': {
      const requiredLevel = config.plotLevels[farm.plots.length - config.initial.plots];
      requireRule(requiredLevel !== undefined, 'Ya tienes todas las parcelas.');
      requireLevel(farm, requiredLevel);
      const cost = (farm.plots.length + 1 - 5) * config.plot.unlockPrice;
      requireCoins(farm, cost);
      farm.coins -= cost;
      farm.plots.push(null);
      break;
    }
    case 'buy_mill':
    case 'upgrade_mill':
    case 'mill_start':
    case 'mill_collect':
      changeBuilding(farm, cmd, now, config, roll, 'mill', emit);
      break;
    case 'buy_oven':
    case 'upgrade_oven':
    case 'oven_start':
    case 'oven_collect':
      changeBuilding(farm, cmd, now, config, roll, 'oven', emit);
      break;
    case 'collect_wood':
    case 'buy_wood':
    case 'buy_ingredient':
    case 'sell_resource':
    case 'sell_pizza':
    case 'upgrade_storage':
      trade(farm, cmd, now, config, emit);
      break;
    case 'upgrade_pizzeria': {
      const next = config.pizzeriaTiers[farm.pizzeriaTier];
      requireRule(next, 'Tu pizzería ya está al máximo.');
      requireRule(cmd.tier === undefined || cmd.tier === farm.pizzeriaTier + 1, 'Completa primero la mejora anterior.');
      requireLevel(farm, next.level);
      requireCoins(farm, next.cost);
      farm.coins -= next.cost;
      farm.pizzeriaTier++;
      break;
    }
    case 'box':
      requireRule(services.buyTicket, 'El boleto solo se compra en el servidor.');
      services.buyTicket();
      emit('ticket', 1);
      break;
    case 'reveal_ticket':
      requireRule(services.revealTicket, 'El boleto solo se registra en el servidor.');
      services.revealTicket(cmd.ticketId);
      break;
    case 'claim_mission':
      requireRule(services.claimMission, 'La misión se reclama en el servidor.');
      services.claimMission(cmd.mission);
      break;
    default:
      throw new FarmError('Acción no válida.');
  }
  refreshTotals(farm, config);
  return true;
}
