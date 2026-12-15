import { rewards } from '../../../public/fattoria/rewards.js';
import { FarmError } from '../../../public/fattoria/game-rules.js';

const UINT32 = 2 ** 32;
const CHANCE_SCALE = 1_000_000;
export const DAY = 86_400_000;
const sample = () => crypto.getRandomValues(new Uint32Array(1))[0];
export const random = () => sample() / UINT32;

export function drawReward(next = sample) {
  const scale = 2000;
  const limit = UINT32 - UINT32 % scale;
  let draw;
  do { draw = next(); } while (draw >= limit);
  let slot = draw % scale;
  for (const [type, reward] of Object.entries(rewards)) {
    slot -= scale / reward.odds;
    if (slot < 0) return type;
  }
  return null;
}

export function assignReward(farm, prize, type) {
  const prefix = prize.demo ? 'DEMO' : 'FJ';
  prize.code = prefix + '-' + type.toUpperCase() + '-' + prize.code.slice(-20);
  prize.type = type;
  prize.label = rewards[type].label;
  Object.assign(farm.lastBox, { code: prize.code, type, label: prize.label });
}

export function drawPrize(chance, next = sample) {
  const target = Math.round(chance * CHANCE_SCALE);
  if (target <= 0) return false;
  if (target >= CHANCE_SCALE) return true;
  const limit = UINT32 - (UINT32 % CHANCE_SCALE);
  let draw;
  do { draw = next(); } while (draw >= limit);
  return draw % CHANCE_SCALE < target;
}

export function rolloverTickets(farm, dayKey) {
  if (farm.ticketDay !== dayKey) {
    farm.ticketDay = dayKey;
    farm.ticketsToday = 0;
    farm.scratchedToday = 0;
  }
}

export function revealTicket(farm, now, id) {
  if (!farm.lastBox || farm.lastBox.id !== id || farm.lastBox.revealedAt != null) {
    throw new FarmError('Ese boleto ya no está pendiente de rascar.');
  }
  farm.lastBox.revealedAt = now;
  farm.scratchedToday++;
}

export function buyTicket(farm, config, { now, mode, recentRealPrize, draw = drawPrize, pick = drawReward }) {
  if (farm.coins < config.ticketCostCoins) throw new FarmError('No tienes suficientes monedas para comprar un boleto.');
  if (farm.ticketsToday >= config.dailyTicketCap) throw new FarmError('Has alcanzado el cupo de boletos de hoy.');
  if (farm.lastTicketAt !== null && now - farm.lastTicketAt < config.ticketCooldownSeconds * 1000) {
    throw new FarmError('Espera unos segundos antes de comprar otro boleto.');
  }
  const type = pick();
  const won = Boolean(type);
  const real = won && mode === 'user' && config.realPrizes && !recentRealPrize;
  const box = { id: crypto.randomUUID(), won, at: now, consolation: {} };
  farm.coins -= config.ticketCostCoins;
  farm.lastTicketAt = now;
  farm.ticketsToday++;
  farm.misses = real ? 0 : farm.misses + 1;
  if (farm.misses >= config.consolation.threshold) {
    farm.misses = 0;
    farm.coins += config.consolation.chestCoins;
    box.consolation.chestCoins = config.consolation.chestCoins;
  }
  if (!won && draw(config.consolation.chance)) {
    const wood = config.consolation.miniWood;
    if (draw(0.5) && farm.wood + wood <= farm.storageCap) {
      farm.wood += wood;
      box.consolation.wood = wood;
    } else {
      farm.coins += config.consolation.miniCoins;
      box.consolation.coins = config.consolation.miniCoins;
    }
  }
  let prize;
  if (won) {
    const code = crypto.randomUUID().replaceAll('-', '').slice(0, 20).toUpperCase();
    prize = { code, at: now, expiresAt: now + config.prizeExpiryDays * DAY,
      demo: !real, redeemed: false };
    farm.prizes.push(prize);
    farm.lastBox = box;
    assignReward(farm, prize, type);
  }
  farm.lastBox = box;
  return prize;
}
