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

const madrid = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Madrid", hourCycle: "h23",
  year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit"
});

// Un cierre por jornada, calculado desde la primera recogida en Pamplona.
// Admite las etiquetas antiguas y los objetos con capacidad de Patata.
export function bookingCutoff(day, hours = 48, slotsJson = "[]") {
  let slots;
  try { slots = JSON.parse(slotsJson); } catch { return NaN; }
  if (!Array.isArray(slots) || !Number.isSafeInteger(hours) || hours < 0) return NaN;
  if (!slots.length) slots = ["20:00"]; // primera franja del horario por defecto
  const starts = slots.map(slot => {
    const label = typeof slot === "string" ? slot : slot?.label ?? slot?.slot;
    const match = /^\s*([01]?\d|2[0-3]):([0-5]\d)\b/.exec(label);
    return match ? Number(match[1]) * 60 + Number(match[2]) : NaN;
  });
  const midnight = Date.parse(day + "T00:00:00Z");
  const wall = midnight + Math.min(...starts) * 60000;
  if (!Number.isFinite(wall) || new Date(midnight).toISOString().slice(0, 10) !== day) return NaN;

  // Comprobar la hora civil evita aceptar horas inexistentes en marzo.
  // En octubre, si se repite una hora, cerrar según la primera ocurrencia.
  for (const offset of [2, 1]) {
    const instant = wall - offset * 3600000;
    const parts = Object.fromEntries(madrid.formatToParts(instant).map(p => [p.type, p.value]));
    if (Date.UTC(+parts.year, parts.month - 1, +parts.day, +parts.hour, +parts.minute) === wall) {
      return instant - hours * 3600000;
    }
  }
  return NaN;
}

export function isDateBookable(day, hours, slotsJson) {
  return Date.now() < bookingCutoff(day, hours, slotsJson);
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
