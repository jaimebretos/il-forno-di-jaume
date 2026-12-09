import { json, errorJson, isAdminAuthorized, isDateBookable } from "./_utils.js";

// GET /api/order (Admin) -> Listar todos los pedidos
export async function onRequestGet({ request, env }) {
  if (!isAdminAuthorized(request, env)) {
    return errorJson("No autorizado.", 401);
  }
  const { results } = await env.DB.prepare(
    "SELECT * FROM orders ORDER BY created_at DESC LIMIT 200"
  ).all();

  return json({ ok: true, orders: results });
}

// POST /api/order -> Confirmar pedido, quemar token, restar cupo y devolver enlace WhatsApp
export async function onRequestPost({ request, env }) {
  const body = await request.json().catch(() => null);
  if (!body) return errorJson("Cuerpo JSON inválido.");

  const code = String(body.token_code || "").trim().toUpperCase();
  const userEmail = String(body.user_email || "").trim().toLowerCase();
  const userName = String(body.user_name || "").trim();
  const userPhone = String(body.user_phone || "").trim();
  const serviceDate = String(body.service_date || "").trim();
  const pickupSlot = String(body.pickup_slot || "").trim();
  const customerNotes = String(body.customer_notes || "").trim().slice(0, 300);
  const items = Array.isArray(body.items) ? body.items : [];

  if (!code) return errorJson("Necesitas un código de invitación válido.");
  if (!userEmail || !userEmail.includes("@")) return errorJson("Debes iniciar sesión con un correo válido.");
  if (!userName) return errorJson("Indica tu nombre para el pedido.");
  if (!serviceDate || !pickupSlot) return errorJson("Selecciona una fecha y franja horaria.");
  if (items.length === 0) return errorJson("Tu bolsa de pizzas está vacía.");

  const totalPizzas = items.length;
  const totalPrice = items.reduce((acc, it) => acc + (Number(it.price) || 0), 0);

  // 1. Validar token
  const tokenRow = await env.DB.prepare(
    "SELECT * FROM invite_tokens WHERE code = ?"
  ).bind(code).first();

  if (!tokenRow) return errorJson("Código de invitación no encontrado.", 404);
  if (tokenRow.status !== "active") {
    return errorJson("Este código ya fue usado o revocado.", 409);
  }
  if (totalPizzas > tokenRow.max_pizzas_allowed) {
    return errorJson(`Tu invitación permite un máximo de ${tokenRow.max_pizzas_allowed} pizzas.`, 400);
  }

  // 2. Validar fecha y cupo
  const dateRow = await env.DB.prepare(
    "SELECT * FROM available_dates WHERE service_date = ?"
  ).bind(serviceDate).first();

  if (!dateRow || dateRow.is_open !== 1) {
    return errorJson("La fecha seleccionada ya no está disponible.", 409);
  }
  if (!isDateBookable(dateRow.service_date, dateRow.cutoff_hours)) {
    return errorJson(`Esta fecha cerró pedidos (${dateRow.cutoff_hours}h de antelación).`, 409);
  }
  if (dateRow.booked_pizzas + totalPizzas > dateRow.max_pizzas) {
    const left = Math.max(0, dateRow.max_pizzas - dateRow.booked_pizzas);
    return errorJson(`Solo quedan ${left} bolas de masa disponibles para esa fecha.`, 409);
  }

  // 3. Generar ID de pedido
  const rand = Math.floor(1000 + Math.random() * 9000);
  const orderId = `IFJ-${serviceDate.replace(/-/g, "")}-${rand}`;
  const nowIso = new Date().toISOString();

  // 4. Actualización atómica condicionada para evitar doble uso concurrente
  const burnRes = await env.DB.prepare(
    `UPDATE invite_tokens
     SET status = 'used', used_at = ?, used_by_email = ?, order_id = ?
     WHERE code = ? AND status = 'active'`
  ).bind(nowIso, userEmail, orderId, code).run();

  if (!burnRes.meta || burnRes.meta.changes === 0) {
    return errorJson("El código acaba de ser utilizado por otra sesión.", 409);
  }

  const quotaRes = await env.DB.prepare(
    `UPDATE available_dates
     SET booked_pizzas = booked_pizzas + ?
     WHERE service_date = ? AND is_open = 1 AND (booked_pizzas + ?) <= max_pizzas`
  ).bind(totalPizzas, serviceDate, totalPizzas).run();

  if (!quotaRes.meta || quotaRes.meta.changes === 0) {
    // Rollback del token si el cupo se agotó justo en este milisegundo
    await env.DB.prepare(
      "UPDATE invite_tokens SET status = 'active', used_at = NULL, used_by_email = NULL, order_id = NULL WHERE code = ?"
    ).bind(code).run();
    return errorJson("El cupo de masa se acaba de agotar para esa fecha.", 409);
  }

  await env.DB.prepare(
    `INSERT INTO orders
     (id, token_code, user_email, user_name, user_phone, service_date, pickup_slot, items_json, total_pizzas, total_price, customer_notes, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed')`
  ).bind(
    orderId,
    code,
    userEmail,
    userName,
    userPhone,
    serviceDate,
    pickupSlot,
    JSON.stringify(items),
    totalPizzas,
    totalPrice,
    customerNotes
  ).run();

  // 5. Construir mensaje formateado de WhatsApp
  const lines = [
    `🍕 *NUEVO PEDIDO — IL FORNO DI JAUME*`,
    `🆔 Pedido: *${orderId}*`,
    `🎟️ Invitación: ${code}`,
    `👤 Cliente: ${userName} (${userEmail})`,
    `📅 Fecha: *${serviceDate}*`,
    `⏰ Franja: *${pickupSlot}*`,
    ``,
    `*Pizzas (${totalPizzas}):*`,
    ...items.map((it, idx) => `${idx + 1}. *${it.name}* — ${it.details}`),
    ``
  ];
  if (customerNotes) {
    lines.push(`📝 Notas/Alergias: ${customerNotes}`);
  }
  lines.push(`💶 Ref. total: ${totalPrice.toFixed(2).replace(".", ",")} €`);

  const phone = (env.WHATSAPP_PHONE || "34600000000").replace(/[^0-9]/g, "");
  const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(lines.join("\n"))}`;

  return json({
    ok: true,
    order_id: orderId,
    whatsapp_url: whatsappUrl
  });
}

// PATCH /api/order (Admin) -> Cancelar pedido y restaurar cupo (+ opcionalmente reactivar código)
export async function onRequestPatch({ request, env }) {
  if (!isAdminAuthorized(request, env)) {
    return errorJson("No autorizado.", 401);
  }
  const body = await request.json().catch(() => null);
  if (!body || !body.id || body.action !== "cancel") {
    return errorJson("Indica id y action: 'cancel'.");
  }

  const order = await env.DB.prepare("SELECT * FROM orders WHERE id = ?").bind(body.id).first();
  if (!order) return errorJson("Pedido no encontrado.", 404);
  if (order.status === "cancelled") return errorJson("El pedido ya está cancelado.", 409);

  await env.DB.prepare("UPDATE orders SET status = 'cancelled' WHERE id = ?").bind(body.id).run();
  await env.DB.prepare(
    "UPDATE available_dates SET booked_pizzas = MAX(0, booked_pizzas - ?) WHERE service_date = ?"
  ).bind(order.total_pizzas, order.service_date).run();

  if (body.reactivate_token) {
    await env.DB.prepare(
      "UPDATE invite_tokens SET status = 'active', used_at = NULL, used_by_email = NULL, order_id = NULL WHERE code = ?"
    ).bind(order.token_code).run();
  }

  return json({ ok: true });
}
