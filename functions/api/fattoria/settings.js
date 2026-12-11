import { resolveConfig } from '../../../public/fattoria/economy.js';
import { isAdminAuthorized } from '../_utils.js';

export async function readSettings(env) {
  const row = await env.DB.prepare("SELECT value_json FROM app_settings WHERE key='fattoria_config'").first();
  return resolveConfig(row ? JSON.parse(row.value_json) : {});
}

const between = (value, min, max) => Number.isFinite(value) && value >= min && value <= max;
const validTimes = list => Array.isArray(list) && list.length === 3 &&
  list.every((value, index) => between(value, 0.1, 86400) && (index === 0 || value <= list[index - 1]));

export async function onRequest({ request, env }) {
  const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
  const reply = (value, status = 200) => new Response(JSON.stringify(value), { status, headers });
  if (request.method === 'GET') return reply(await readSettings(env));
  if (request.method !== 'PUT') return reply({ error: 'Método no permitido' }, 405);
  if (!isAdminAuthorized(request, env)) return reply({ error: 'No autorizado' }, 401);
  const data = await request.json().catch(() => null);
  if (!data || !between(data.speedMultiplier, 0.01, 10) ||
      !between(data.prizeChance, 0, 1) ||
      !Number.isSafeInteger(data.ticketCostCoins) || !between(data.ticketCostCoins, 1, 1000000) ||
      !Number.isSafeInteger(data.ticketCooldownSeconds) || !between(data.ticketCooldownSeconds, 3, 3600) ||
      !Number.isSafeInteger(data.dailyTicketCap) || !between(data.dailyTicketCap, 1, 30) ||
      typeof data.prizeLabel !== 'string' || !data.prizeLabel.trim() || data.prizeLabel.trim().length > 160 ||
      (data.realPrizes === true && /por definir/i.test(data.prizeLabel)) ||
      !Array.isArray(data.superChance) || data.superChance.length !== 3 ||
      !data.superChance.every(value => between(value, 0, 1)) ||
      typeof data.realPrizes !== 'boolean' || !validTimes(data.millSeconds) || !validTimes(data.ovenSeconds)) {
    return reply({ error: 'Revisa el multiplicador, los tiempos y las probabilidades.' }, 400);
  }
  const settings = { schemaVersion: 3, speedMultiplier: data.speedMultiplier,
    prizeChance: Math.round(data.prizeChance * 1_000_000) / 1_000_000,
    ticketCostCoins: data.ticketCostCoins, ticketCooldownSeconds: data.ticketCooldownSeconds,
    dailyTicketCap: data.dailyTicketCap, prizeLabel: data.prizeLabel.trim(),
    superChance: data.superChance, realPrizes: data.realPrizes,
    millSeconds: data.millSeconds, ovenSeconds: data.ovenSeconds };
  await env.DB.prepare("INSERT INTO app_settings(key,value_json) VALUES('fattoria_config',?) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json")
    .bind(JSON.stringify(settings)).run();
  return reply(resolveConfig(settings));
}
