import { promoCode, maxPizzas } from '../../../public/fattoria/rewards.js';

// La concesión vive en FATTORIA_DB. El token de pedido se materializa una sola vez
// al validarlo. Una repetición nunca reactiva un código usado ni revocado.
export async function reservationReward(env, code) {
  const match = promoCode.exec(code);
  if (!match) return null;
  const prize = await env.FATTORIA_DB.prepare(
    'SELECT prize_label FROM fattoria_prizes WHERE code=? AND demo=0 AND redeemed_at IS NULL AND expires_at>?'
  ).bind(code, Date.now()).first();
  if (!prize) return false;
  const type = match[1].toLowerCase();
  const limit = type === 'pizza' ? 1 : maxPizzas;
  const discount = type === 'pizza' || type === 'order' ? 100 : 0;
  await env.DB.batch([
    env.DB.prepare("INSERT OR IGNORE INTO invite_tokens(code,status,max_pizzas_allowed,label) VALUES(?,'active',?,?)")
      .bind(code,limit,prize.prize_label),
    env.DB.prepare("INSERT OR IGNORE INTO app_settings(key,value_json) VALUES(?,?)")
      .bind('invite_discount:'+code,String(discount))
  ]);
  return { type, label:prize.prize_label, limit, discount };
}

export async function recordReservation(env, code, orderId) {
  const now = Date.now();
  await env.FATTORIA_DB.batch([
    env.FATTORIA_DB.prepare('UPDATE fattoria_prizes SET redeemed_at=?,redeemed_by=? WHERE code=? AND demo=0 AND redeemed_at IS NULL')
      .bind(now,orderId,code),
    env.FATTORIA_DB.prepare(`INSERT INTO fattoria_audit_log(owner,event_type,detail_json,created_at)
      SELECT owner,'prize_redeemed',?,? FROM fattoria_prizes WHERE code=? AND changes()=1`)
      .bind(JSON.stringify({code,orderId}),now,code)
  ]);
}
