import { json, errorJson, isAdminAuthorized, isDateBookable } from "./_utils.js";

// Helper: Enviar correo al administrador usando Resend (gratis hasta 3.000 emails/mes)
async function sendAdminEmail(env, order, items) {
  if (!env.RESEND_API_KEY || !env.ADMIN_EMAIL) {
    return { sent: false, reason: "RESEND_API_KEY o ADMIN_EMAIL no configurados" };
  }

  const fromEmail = env.FROM_EMAIL || "Il Forno di Jaume <onboarding@resend.dev>";
  const siteUrl = (env.SITE_URL || "https://fornodijaume.com").replace(/\/$/, "");
  const itemsHtml = items
    .map((it, i) => `<li style="margin-bottom:6px;"><strong>${i + 1}. ${it.name}</strong><br/><span style="color:#6E6E73;font-size:13px;">${it.details}</span></li>`)
    .join("");

  const html = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#F5F5F7;border-radius:18px;color:#1D1D1F;">
      <h2 style="margin:0 0 6px;">🍕 Nuevo pedido pendiente de validar</h2>
      <p style="margin:0 0 18px;color:#6E6E73;font-size:14px;">Pedido <strong>${order.id}</strong> · Invitación <strong>${order.token_code}</strong></p>

      <div style="background:#FFFFFF;padding:18px;border-radius:14px;margin-bottom:16px;">
        <p style="margin:4px 0;"><strong>Cliente:</strong> ${order.user_name}</p>
        <p style="margin:4px 0;"><strong>Teléfono (WhatsApp):</strong> ${order.user_phone}</p>
        <p style="margin:4px 0;"><strong>Correo:</strong> ${order.user_email}</p>
        <p style="margin:4px 0;"><strong>Fecha:</strong> ${order.service_date} · <strong>${order.pickup_slot}</strong></p>
        ${order.customer_notes ? `<p style="margin:10px 0 0;padding:10px;background:#FFF7ED;border-radius:8px;color:#9A3412;"><strong>📝 Notas/Alergias:</strong> ${order.customer_notes}</p>` : ""}
      </div>

      <div style="background:#FFFFFF;padding:18px;border-radius:14px;margin-bottom:20px;">
        <h3 style="margin:0 0 10px;font-size:15px;">Pizzas (${order.total_pizzas})</h3>
        <ul style="padding-left:18px;margin:0;">${itemsHtml}</ul>
        <p style="margin:14px 0 0;font-weight:700;">Referencia total: ${Number(order.total_price).toFixed(2).replace(".", ",")} €</p>
      </div>

      <a href="${siteUrl}/patata" style="display:inline-block;background:#1D1D1F;color:#FFFFFF;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:600;font-size:14px;">
        Abrir /patata para validar y avisar por WhatsApp →
      </a>
    </div>
  `;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [env.ADMIN_EMAIL],
        subject: `🍕 Nuevo pedido ${order.id} (${order.service_date}) — ${order.user_name}`,
        html
      })
    });
    const data = await res.json().catch(() => ({}));
    return { sent: res.ok, data };
  } catch (err) {
    return { sent: false, reason: err.message };
  }
}

// Helper: Enviar WhatsApp automático al cliente si está configurada WhatsApp Cloud API (Meta)
async function sendAutoWhatsApp(env, phoneClean, messageText) {
  if (!env.WHATSAPP_CLOUD_TOKEN || !env.WHATSAPP_PHONE_NUMBER_ID) {
    return { sent: false, mode: "manual_fallback" };
  }
  try {
    const res = await fetch(
      `https://graph.facebook.com/v20.0/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.WHATSAPP_CLOUD_TOKEN}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: phoneClean,
          type: "text",
          text: { body: messageText }
        })
      }
    );
    const data = await res.json().catch(() => ({}));
    return { sent: res.ok, mode: "cloud_api", data };
  } catch (err) {
    return { sent: false, mode: "cloud_api_error", reason: err.message };
  }
}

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

// POST /api/order -> Guardar pedido como 'pending', quemar token, restar cupo y enviar EMAIL a Jaume
export async function onRequestPost({ request, env }) {
  const body = await request.json().catch(() => null);
  if (!body) return errorJson("Cuerpo JSON inválido.");

  const code = String(body.token_code || "").trim().toUpperCase();
  const userEmail = String(body.user_email || "").trim().toLowerCase();
  const userName = String(body.user_name || "").trim();
  const userPhoneRaw = String(body.user_phone || "").trim();
  const userPhoneClean = userPhoneRaw.replace(/[^0-9]/g, "");
  const serviceDate = String(body.service_date || "").trim();
  const pickupSlot = String(body.pickup_slot || "").trim();
  const customerNotes = String(body.customer_notes || "").trim().slice(0, 300);
  const items = Array.isArray(body.items) ? body.items : [];

  if (!code) return errorJson("Necesitas un código de invitación válido.");
  if (!userEmail || !userEmail.includes("@")) return errorJson("Debes iniciar sesión con un correo válido.");
  if (!userName) return errorJson("Indica tu nombre para el pedido.");
  if (userPhoneClean.length < 9) return errorJson("Indica un número de teléfono válido para recibir la confirmación por WhatsApp.");
  if (!serviceDate || !pickupSlot) return errorJson("Selecciona una fecha y franja horaria.");
  if (items.length === 0) return errorJson("Tu bolsa de pizzas está vacía.");

  // Si el usuario metió 9 dígitos españoles (ej. 612345678), añadir 34 automáticamente
  const normalizedPhone = userPhoneClean.length === 9 ? `34${userPhoneClean}` : userPhoneClean;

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

  // 4. Actualización atómica condicionada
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
    await env.DB.prepare(
      "UPDATE invite_tokens SET status = 'active', used_at = NULL, used_by_email = NULL, order_id = NULL WHERE code = ?"
    ).bind(code).run();
    return errorJson("El cupo de masa se acaba de agotar para esa fecha.", 409);
  }

  await env.DB.prepare(
    `INSERT INTO orders
     (id, token_code, user_email, user_name, user_phone, service_date, pickup_slot, items_json, total_pizzas, total_price, customer_notes, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`
  ).bind(
    orderId,
    code,
    userEmail,
    userName,
    normalizedPhone,
    serviceDate,
    pickupSlot,
    JSON.stringify(items),
    totalPizzas,
    totalPrice,
    customerNotes
  ).run();

  // 5. Enviar correo de aviso al administrador (Jaume)
  const emailResult = await sendAdminEmail(env, {
    id: orderId,
    token_code: code,
    user_email: userEmail,
    user_name: userName,
    user_phone: normalizedPhone,
    service_date: serviceDate,
    pickup_slot: pickupSlot,
    total_pizzas: totalPizzas,
    total_price: totalPrice,
    customer_notes: customerNotes
  }, items);

  return json({
    ok: true,
    order_id: orderId,
    email_notified: emailResult.sent
  });
}

// PATCH /api/order (Admin) -> 'validate' (marca OK + envía WhatsApp al cliente) o 'cancel'
export async function onRequestPatch({ request, env }) {
  if (!isAdminAuthorized(request, env)) {
    return errorJson("No autorizado.", 401);
  }
  const body = await request.json().catch(() => null);
  if (!body || !body.id || !["validate", "cancel"].includes(body.action)) {
    return errorJson("Indica id y action: 'validate' | 'cancel'.");
  }

  const order = await env.DB.prepare("SELECT * FROM orders WHERE id = ?").bind(body.id).first();
  if (!order) return errorJson("Pedido no encontrado.", 404);

  if (body.action === "validate") {
    await env.DB.prepare("UPDATE orders SET status = 'validated' WHERE id = ?").bind(body.id).run();

    let items = [];
    try { items = JSON.parse(order.items_json || "[]"); } catch {}
    const summary = items.map((it, idx) => `${idx + 1}. ${it.name} (${it.details})`).join("\n");

    const customerMessage = [
      `🍕 *¡Hola ${order.user_name}! Tu pedido en Il Forno di Jaume está CONFIRMADO* ✅`,
      ``,
      `🆔 Pedido: *${order.id}*`,
      `📅 Fecha: *${order.service_date}*`,
      `⏰ Franja: *${order.pickup_slot}*`,
      ``,
      `*Tus pizzas:*`,
      summary,
      ``,
      `¡Ya estamos preparando tu masa madre de 48h! Nos vemos pronto 🔥`
    ].join("\n");

    const phoneClean = (order.user_phone || "").replace(/[^0-9]/g, "");
    const autoWa = phoneClean
      ? await sendAutoWhatsApp(env, phoneClean, customerMessage)
      : { sent: false, mode: "no_phone" };

    const customerWhatsappUrl = phoneClean
      ? `https://wa.me/${phoneClean}?text=${encodeURIComponent(customerMessage)}`
      : null;

    return json({
      ok: true,
      status: "validated",
      whatsapp_auto_sent: autoWa.sent,
      whatsapp_mode: autoWa.mode,
      customer_whatsapp_url: customerWhatsappUrl
    });
  }

  // action === 'cancel'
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

  return json({ ok: true, status: "cancelled" });
}
