import { FarmError } from '../../../public/fattoria/game-rules.js';

const UINT32 = 2 ** 32;
const CHANCE_SCALE = 1_000_000;
export const DAY = 86_400_000;
const sample = () => crypto.getRandomValues(new Uint32Array(1))[0];
export const random = () => sample() / UINT32;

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

export function buyTicket(farm, config, { now, mode, recentRealPrize, draw = drawPrize }) {
  if (farm.coins < config.ticketCostCoins) throw new FarmError('No tienes suficientes monedas para comprar un boleto.');
  if (farm.ticketsToday >= config.dailyTicketCap) throw new FarmError('Has alcanzado el cupo de boletos de hoy.');
  if (farm.lastTicketAt !== null && now - farm.lastTicketAt < config.ticketCooldownSeconds * 1000) {
    throw new FarmError('Espera unos segundos antes de comprar otro boleto.');
  }
  const won = draw(config.prizeChance);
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
    const code = (real ? 'PIZZA-' : 'DEMO-') + crypto.randomUUID().replaceAll('-', '').slice(0, 20).toUpperCase();
    prize = { code, at: now, expiresAt: now + config.prizeExpiryDays * DAY,
      demo: !real, label: config.prizeLabel, redeemed: false };
    farm.prizes.push(prize);
    box.code = code;
  }
  farm.lastBox = box;
  return prize;
}
