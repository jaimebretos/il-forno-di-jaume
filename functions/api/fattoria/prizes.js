import { rewards } from '../../../public/fattoria/rewards.js';
import { recordReservation } from './_reservation.js';
import { isAdminAuthorized } from '../_utils.js';
import { privateReply as reply, sameOrigin } from './_session.js';

async function legacyPrizes(db) {
  const { results } = await db.prepare("SELECT owner,revision,state FROM fattoria_farms WHERE owner LIKE 'user:%' " +
    "AND EXISTS (SELECT 1 FROM json_each(state,'$.prizes') WHERE json_extract(value,'$.demo')=0 " +
    "AND json_extract(value,'$.expiresAt') IS NULL)").all();
  return results;
}

async function redeem(db, code, now) {
  const record = await db.prepare('SELECT owner,expires_at,redeemed_at FROM fattoria_prizes WHERE code=? AND demo=0')
    .bind(code).first();
  const operation = crypto.randomUUID();
  const detail = JSON.stringify({ code });
  if (record) {
    if (record.redeemed_at !== null) return reply({ error: 'Ya canjeado' }, 409);
    if (record.expires_at <= now) return reply({ error: 'Premio caducado' }, 409);
    const operator = 'patata:' + operation;
    const [result] = await db.batch([
      db.prepare('UPDATE fattoria_prizes SET redeemed_at=?,redeemed_by=? WHERE code=? AND demo=0 AND redeemed_at IS NULL AND expires_at>?')
        .bind(now, operator, code, now),
      db.prepare("INSERT INTO fattoria_audit_log(owner,event_type,detail_json,created_at) " +
        "SELECT owner,'prize_redeemed',?,? FROM fattoria_prizes WHERE code=? AND redeemed_by=?")
        .bind(detail, now, code, operator)
    ]);
    return result.meta.changes ? reply({ ok: true }) : reply({ error: 'El premio ya no se puede canjear.' }, 409);
  }
  for (const row of await legacyPrizes(db)) {
    const farm = JSON.parse(row.state);
    const prize = farm.prizes.find(item => item.code === code && !item.demo && !item.expiresAt);
    if (!prize) continue;
    if (prize.redeemed) return reply({ error: 'Ya canjeado' }, 409);
    prize.redeemed = true;
    const [result] = await db.batch([
      db.prepare('UPDATE fattoria_farms SET revision=revision+1,state=?,last_request=?,last_action=? WHERE owner=? AND revision=?')
        .bind(JSON.stringify(farm), operation, 'redeem_prize', row.owner, row.revision),
      db.prepare("INSERT INTO fattoria_audit_log(owner,event_type,detail_json,created_at) " +
        "SELECT owner,'prize_redeemed',?,? FROM fattoria_farms WHERE owner=? AND last_request=?")
        .bind(detail, now, row.owner, operation)
    ]);
    return result.meta.changes ? reply({ ok: true }) : reply({ error: 'La granja ha cambiado. Reintenta.' }, 409);
  }
  return reply({ error: 'Código no encontrado' }, 404);
}

export async function onRequest({ request, env }) {
  if (!await isAdminAuthorized(request, env)) return reply({ error: 'No autorizado' }, 401);
  const db = env.FATTORIA_DB;
  if (!db) return reply({ error: 'Granja pendiente de activación' }, 503);
  if (request.method === 'POST') {
    if (!sameOrigin(request)) return reply({ error: 'Origen no válido' }, 403);
    const { code } = (await request.json().catch(() => null)) ?? {};
    if (typeof code === 'string' && code.startsWith('FJ-')) {
      const row = await env.DB.prepare("SELECT id FROM orders WHERE token_code=?").bind(code).first();
      if (!row) return reply({error:'Este premio se canjea automáticamente al reservar.'},409);
      await recordReservation(env,code,row.id);
      return reply({ok:true});
    }
    if (typeof code !== 'string' || !/^PIZZA-[A-F0-9]{20}$/.test(code)) return reply({ error: 'Código no válido' }, 400);
    return redeem(db, code, Date.now());
  }
  if (request.method !== 'GET') return reply({ error: 'Método no permitido' }, 405);
  const now = Date.now();
  const { results } = await db.prepare(`SELECT code,user_email,prize_label,created_at,expires_at,redeemed_at,redeemed_by,demo
    FROM fattoria_prizes WHERE demo=0 OR id IN (SELECT id FROM fattoria_prizes WHERE demo=1 ORDER BY id DESC LIMIT 50)
    ORDER BY created_at DESC`).all();
  const devices = await db.prepare("SELECT detail_json FROM fattoria_audit_log WHERE event_type='reward_device' AND created_at>?").bind(now-30*86400000).all();
  const byCode = new Map(devices.results.map(row=>{const d=JSON.parse(row.detail_json);return [d.code,d]}));
  const active = Object.fromEntries(Object.keys(rewards).map(key=>[key,0]));
  const prizes = results.map(row => {
    const type = row.code.split('-')[1]?.toLowerCase();
    if (!row.demo && row.redeemed_at == null && row.expires_at > now && Object.hasOwn(active,type)) active[type]++;
    return { device: byCode.get(row.code), code: row.code, label: row.prize_label, at: row.created_at, email: row.user_email,
      expiresAt: row.expires_at, redeemed: row.redeemed_at !== null, redeemedAt: row.redeemed_at,
      order: row.redeemed_by?.startsWith('IFJ-') ? row.redeemed_by : null, demo: !!row.demo };
  });
  for (const row of await legacyPrizes(db)) {
    for (const item of JSON.parse(row.state).prizes) {
      if (!item.demo && !item.expiresAt) prizes.push(item);
    }
  }
  const audit = await db.prepare(
    "SELECT event_type,created_at,detail_json FROM fattoria_audit_log WHERE event_type != 'reward_device' ORDER BY id DESC LIMIT 50"
  ).all();
  return reply({ active, prizes: prizes.sort((a, b) => b.at - a.at), audit: audit.results.map(row => ({
    type: row.event_type, at: row.created_at, detail: JSON.parse(row.detail_json)
  })) });
}
