import { json, errorJson, isDateBookable } from "./_utils.js";

function parseSlotsWithCapacity(slotsJson, maxPizzasDay) {
  let raw = [];
  try { raw = JSON.parse(slotsJson || "[]"); } catch { raw = []; }
  const defCap = Math.max(2, Math.ceil((maxPizzasDay || 12) / Math.max(1, raw.length)));
  return raw.map(item => typeof item === "string"
    ? { label: item, max_pizzas: defCap }
    : { label: String(item.label || "").trim(), max_pizzas: Math.max(1, parseInt(item.max_pizzas || defCap, 10)) }
  ).filter(s => s.label);
}

// GET /api/order-manage?id=...&token=... -> Ver detalles del pedido y franjas disponibles de ese día
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const id = (url.searchParams.get("id") || "").trim();
  const token = (url.searchParams.get("token") || "").trim().toUpperCase();
  if (!id || !token) return errorJson("Faltan parámetros de verificación.", 400);

  const order = await env.DB.prepare("SELECT * FROM orders WHERE id = ? AND token_code = ?").bind(id, token).first();
  if (!order) return errorJson("Pedido no encontrado.", 404);

  const dateRow = await env.DB.prepare("SELECT * FROM available_dates WHERE service_date = ?").bind(order.service_date).first();
  let slots = [];
  if (dateRow) {
    const { results: usedRows } = await env.DB.prepare(
      "SELECT pickup_slot, COALESCE(SUM(total_pizzas), 0) AS booked FROM orders WHERE service_date = ? AND status != 'cancelled' AND id != ? GROUP BY pickup_slot"
    ).bind(order.service_date, order.id).all();
    const map = {};
    for (const r of usedRows) map[r.pickup_slot] = Number(r.booked || 0);
    slots = parseSlotsWithCapacity(dateRow.slots_json, dateRow.max_pizzas).map(s => {
      const rem = Math.max(0, s.max_pizzas - (map[s.label] || 0));
      return { label: s.label, remaining_pizzas: rem, fits: rem >= order.total_pizzas };
    });
  }

  return json({
    ok: true,
    order: {
      id: order.id,
      service_date: order.service_date,
      pickup_slot: order.pickup_slot,
      total_pizzas: order.total_pizzas,
      total_price: order.total_price,
      status: order.status,
      items: JSON.parse(order.items_json || "[]")
    },
    available_slots: slots
  });
}

// PATCH /api/order-manage -> Cambiar franja horaria o cancelar pedido (cliente)
export async function onRequestPatch({ request, env }) {
  const body = await request.json().catch(() => null);
  if (!body || !body.id || !body.token || !["change_slot", "cancel"].includes(body.action)) {
    return errorJson("Parámetros inválidos.");
  }

  const order = await env.DB.prepare("SELECT * FROM orders WHERE id = ? AND token_code = ?")
    .bind(body.id.trim(), body.token.trim().toUpperCase()).first();
  if (!order) return errorJson("Pedido no encontrado.", 404);
  if (["cancelled", "delivered"].includes(order.status)) {
    return errorJson("Este pedido ya no puede modificarse.", 409);
  }

  const dateRow = await env.DB.prepare("SELECT * FROM available_dates WHERE service_date = ?").bind(order.service_date).first();
  if (dateRow && !isDateBookable(dateRow.service_date, dateRow.cutoff_hours)) {
    return errorJson(`Ya ha pasado el plazo de cambios (${dateRow.cutoff_hours}h antes). Contacta con Jaume por WhatsApp.`, 409);
  }

  if (body.action === "change_slot") {
    const newSlot = String(body.new_slot || "").trim();
    if (!newSlot) return errorJson("Elige la nueva franja horaria.");
    const slots = parseSlotsWithCapacity(dateRow?.slots_json, dateRow?.max_pizzas);
    const slotCfg = slots.find(s => s.label === newSlot);
    if (!slotCfg) return errorJson("Franja no válida.", 400);

    const usedRow = await env.DB.prepare(
      "SELECT COALESCE(SUM(total_pizzas), 0) AS booked FROM orders WHERE service_date = ? AND pickup_slot = ? AND status != 'cancelled' AND id != ?"
    ).bind(order.service_date, newSlot, order.id).first();
    const rem = Math.max(0, slotCfg.max_pizzas - Number(usedRow?.booked || 0));
    if (order.total_pizzas > rem) {
      return errorJson(`En ${newSlot} solo caben ${rem} pizzas y tu pedido tiene ${order.total_pizzas}.`, 409);
    }

    await env.DB.prepare("UPDATE orders SET pickup_slot = ? WHERE id = ?").bind(newSlot, order.id).run();
    return json({ ok: true, pickup_slot: newSlot });
  }

  // Cancelar y devolver cupo + reactivar código QR
  await env.DB.prepare("UPDATE orders SET status = 'cancelled' WHERE id = ?").bind(order.id).run();
  await env.DB.prepare(
    "UPDATE available_dates SET booked_pizzas = MAX(0, booked_pizzas - ?) WHERE service_date = ?"
  ).bind(order.total_pizzas, order.service_date).run();
  if (!order.token_code.startsWith('FJ-')) await env.DB.prepare(
    "UPDATE invite_tokens SET status = 'active', used_at = NULL, used_by_email = NULL, order_id = NULL WHERE code = ?"
  ).bind(order.token_code).run();

  return json({ ok: true, status: "cancelled" });
}
