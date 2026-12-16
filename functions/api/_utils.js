// Utilidades compartidas para Cloudflare Pages Functions

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

export function errorJson(message, status = 400, extra = {}) {
  return json({ ok: false, error: message, ...extra }, status);
}

export { isAdminAuthorized } from './_admin.js';

export function generateInviteCode() {
  // Caracteres sin ambigüedad (sin 0, O, 1, I, L)
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let part1 = "";
  let part2 = "";
  for (let i = 0; i < 4; i++) part1 += chars[bytes[i] % chars.length];
  for (let i = 4; i < 8; i++) part2 += chars[bytes[i] % chars.length];
  return `IFJ-${part1}-${part2}`;
}

export function isDateBookable(serviceDateStr, cutoffHours = 48) {
  // Se toma como referencia las 20:00 UTC del día de servicio
  const serviceTime = new Date(`${serviceDateStr}T20:00:00Z`).getTime();
  if (Number.isNaN(serviceTime)) return false;
  const cutoffMs = cutoffHours * 60 * 60 * 1000;
  return Date.now() <= (serviceTime - cutoffMs);
}

// El cambio de estado, la devolución de plazas y la posible reactivación
// forman una sola transacción D1. Una segunda cancelación no libera más plazas.
export async function cancelOrder(db, order, reactivate) {
  const updates = [
    db.prepare("UPDATE orders SET status='cancelled' WHERE id=? AND token_code=? AND status IN ('pending','validated','confirmed')")
      .bind(order.id, order.token_code),
    db.prepare('UPDATE available_dates SET booked_pizzas=MAX(0,booked_pizzas-?) WHERE service_date=? AND changes()=1')
      .bind(order.total_pizzas, order.service_date)
  ];
  if (reactivate && !order.token_code.startsWith('FJ-')) {
    updates.push(db.prepare(
      "UPDATE invite_tokens SET status='active', used_at=NULL, used_by_email=NULL, order_id=NULL WHERE code=? AND order_id=? AND status='used' AND changes()=1"
    ).bind(order.token_code, order.id));
  }
  const [changed] = await db.batch(updates);
  return changed.meta.changes === 1 ? json({ok:true,status:'cancelled'}) : errorJson('Este pedido ya no puede cancelarse.',409);
}
