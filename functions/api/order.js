import '../../public/complementos.js';
import { reservationReward, recordReservation } from './fattoria/_reservation.js';
import { priceItems, inviteDiscount, pricesEnabled } from './_pricing.js';
import { account, SessionError } from "./fattoria/_session.js";
import { json, errorJson, cancelOrder, isAdminAuthorized, isDateBookable } from "./_utils.js";

function parseSlotsWithCapacity(slotsJson, maxPizzasDay) {
  let raw = [];
  try { raw = JSON.parse(slotsJson || "[]"); } catch { raw = []; }
  if (!Array.isArray(raw) || raw.length === 0) raw = ["20:00 - 20:30", "20:30 - 21:00", "21:00 - 21:30"];
  const defCap = Math.max(2, Math.ceil((maxPizzasDay || 12) / raw.length));
  return raw.map(item => typeof item === "string"
    ? { label: item, max_pizzas: defCap }
    : { label: String(item.label || "").trim(), max_pizzas: Math.max(1, parseInt(item.max_pizzas || defCap, 10)) }
  ).filter(s => s.label);
}

async function sendWhatsAppCloud(env, toPhone, { text, templateName, templateParams = [] }) {
  if (!env.WHATSAPP_CLOUD_TOKEN || !env.WHATSAPP_PHONE_NUMBER_ID) {
    return { sent: false, reason: "Faltan WHATSAPP_CLOUD_TOKEN o WHATSAPP_PHONE_NUMBER_ID" };
  }
  const cleanPhone = String(toPhone || "").replace(/[^0-9]/g, "");
  if (cleanPhone.length < 9) return { sent: false, reason: "Teléfono inválido" };

  const payload = templateName
    ? {
        messaging_product: "whatsapp",
        to: cleanPhone,
        type: "template",
        template: {
          name: templateName,
          language: { code: "es" },
          components: templateParams.length
            ? [{ type: "body", parameters: templateParams.map(v => ({ type: "text", text: String(v) })) }]
            : []
        }
      }
    : { messaging_product: "whatsapp", to: cleanPhone, type: "text", text: { body: text } };

  try {
    const res = await fetch(`https://graph.facebook.com/v21.0/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
      method: "POST",
      headers: { "Authorization": `Bearer ${env.WHATSAPP_CLOUD_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    return { sent: res.ok, status: res.status, data };
  } catch (err) {
    return { sent: false, reason: err.message };
  }
}

// GET /api/order (Admin) -> Listar todos los pedidos
export async function onRequestGet({ request, env }) {
  if (!await isAdminAuthorized(request, env)) return errorJson("No autorizado.", 401);
  const { results } = await env.DB.prepare(
    "SELECT * FROM orders ORDER BY service_date ASC, pickup_slot ASC, created_at DESC LIMIT 250"
  ).all();
  return json({ ok: true, orders: results });
}

// POST /api/order -> Valida capacidad por franja y día, guarda 'pending' y avisa a Jaume por WhatsApp
export async function onRequestPost({ request, env, waitUntil }) {
  const body = await request.json().catch(() => null);
  if (!body) return errorJson("Cuerpo JSON inválido.");

  const code = String(body.token_code || "").trim().toUpperCase();
  let userEmail = "invitado";
  const userName = String(body.user_name || "").trim();
  const userPhoneClean = String(body.user_phone || "").replace(/[^0-9]/g, "");
  const serviceDate = String(body.service_date || "").trim();
  const pickupSlot = String(body.pickup_slot || "").trim();
  const notes = String(body.customer_notes || "").trim().slice(0, 300);
  const allergies = String(body.allergies || "").trim().slice(0, 300);
  if (allergies && body.allergy_consent !== true) return errorJson("Falta el consentimiento para incluir las alergias.");
  const customerNotes = [notes, allergies && ("Alergias (consentimiento expreso): " + allergies)].filter(Boolean).join("\n");
  let items = Array.isArray(body.items) ? body.items : [];

  if (!code || code.length > 128) return errorJson("Necesitas un código de invitación válido.");
  if (!userName || userName.length > 100 || /[\x00-\x1f]/.test(userName)) return errorJson("Indica tu nombre para el pedido.");
  if (userPhoneClean.length < 9 || userPhoneClean.length > 15) return errorJson("Indica un teléfono válido para recibir la confirmación por WhatsApp.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(serviceDate) || !pickupSlot || pickupSlot.length > 80) return errorJson("Selecciona una fecha y franja horaria.");
  if (items.length === 0) return errorJson("Tu pedido está vacío.");

  if (items.length > 200 || items.some(it => !it || typeof it !== 'object' || Array.isArray(it))) {
    return errorJson('Revisa los productos de tu pedido.');
  }
  const normalizedPhone = userPhoneClean.length === 9 ? `34${userPhoneClean}` : userPhoneClean;
  const pizzas = items.filter(item => !item?.extra);
  const extras = items.filter(item => item?.extra);
  const totalPizzas = pizzas.length;
  if (!totalPizzas) return errorJson('Añade al menos una pizza.');
  if (extras.length > 99) return errorJson('Máximo de 99 complementos.');


  // 1. Validar token
  const reward = await reservationReward(env,code);
  if (reward === false) return errorJson('Invitación caducada, canjeada o no válida.',409);
  const tokenRow = await env.DB.prepare("SELECT * FROM invite_tokens WHERE code = ?").bind(code).first();
  if (!tokenRow) return errorJson("Código de invitación no encontrado.", 404);
  if (tokenRow.status !== "active") return errorJson("Este código ya fue usado o revocado.", 409);
  if (totalPizzas > (reward?.limit ?? tokenRow.max_pizzas_allowed)) {
    return errorJson(`Tu invitación permite un máximo de ${tokenRow.max_pizzas_allowed} pizzas.`, 400);
  }

  // Solo la sesión validada puede vincular el pedido al historial de una cuenta.
  if (request.headers.has('Authorization')) {
    try {
      const user = await account(request, env);
      if (user.confirmed && user.email) userEmail = user.email;
    } catch (e) {
      if (e instanceof SessionError) return errorJson(e.message, e.status);
      throw e;
    }
  }

  try { items=[...await priceItems(env.DB,pizzas), ...extras.map(it=>globalThis.IFJ_EXTRAS.line(it.extra))]; }
  catch { return errorJson('No se pudo validar la carta. Revisa las pizzas y los complementos.',400); }
  const priced = await pricesEnabled(env.DB);
  if (priced && body.prices_enabled === false) {
    return errorJson('La carta ha cambiado. Revisa el pedido antes de continuar.',409);
  }
  // Valida también las líneas gratuitas. Un premio parcial nunca deja extras de pago.
  if (!priced) items = items.map(item => ({...item, price:0}));
  const discountPercent = priced ? (reward?.discount ?? await inviteDiscount(env.DB,code)) : 0;
  const quote = globalThis.IFJ_EXTRAS.quote(items, discountPercent, reward?.type);
  const totalPrice = quote.total;
  if (!Number.isFinite(totalPrice) || totalPrice < 0) return errorJson('No se pudo calcular el precio.');
  items = quote.lines;

  // 2. Validar fecha, cupo diario y cupo de la franja horaria (por número de pizzas)
  const dateRow = await env.DB.prepare("SELECT * FROM available_dates WHERE service_date = ?").bind(serviceDate).first();
  if (!dateRow || dateRow.is_open !== 1) return errorJson("La fecha seleccionada ya no está disponible.", 409);
  if (!isDateBookable(dateRow.service_date, dateRow.cutoff_hours, dateRow.slots_json)) {
    return errorJson(`Esta fecha cerró pedidos (${dateRow.cutoff_hours}h de antelación).`, 409);
  }
  if (dateRow.booked_pizzas + totalPizzas > dateRow.max_pizzas) {
    const left = Math.max(0, dateRow.max_pizzas - dateRow.booked_pizzas);
    return errorJson(`Solo quedan ${left} masas disponibles para esa fecha.`, 409);
  }

  const slots = parseSlotsWithCapacity(dateRow.slots_json, dateRow.max_pizzas);
  const selectedSlotCfg = slots.find(s => s.label === pickupSlot);
  if (!selectedSlotCfg) return errorJson("La franja horaria elegida no existe en esta fecha.", 400);

  const slotBookedRow = await env.DB.prepare(
    "SELECT COALESCE(SUM(total_pizzas), 0) AS booked FROM orders WHERE service_date = ? AND pickup_slot = ? AND status != 'cancelled'"
  ).bind(serviceDate, pickupSlot).first();
  const bookedInSlot = Number(slotBookedRow?.booked || 0);
  const remainingInSlot = Math.max(0, selectedSlotCfg.max_pizzas - bookedInSlot);

  if (totalPizzas > remainingInSlot) {
    return errorJson(
      `En la franja ${pickupSlot} solo caben ${remainingInSlot} pizzas más y tu pedido tiene ${totalPizzas}. Elige otra franja con más hueco.`,
      409
    );
  }

  // 3. Crear pedido y quemar token de forma atómica
  const rand = crypto.randomUUID().replaceAll('-', '').slice(0, 16).toUpperCase();
  const orderId = `IFJ-${serviceDate.replace(/-/g, "")}-${rand}`;
  // Revalidar dentro del lote. changes() enlaza cada escritura con la anterior.
  const results = await env.DB.batch([
    env.DB.prepare(
      `UPDATE invite_tokens SET status='used', used_at=?, used_by_email=?, order_id=?
       WHERE code=? AND status='active' AND max_pizzas_allowed>=?
       AND EXISTS(SELECT 1 FROM app_settings WHERE key='prices_enabled' AND value_json='true')=?
       AND EXISTS (SELECT 1 FROM available_dates WHERE service_date=? AND is_open=1
         AND booked_pizzas+?<=max_pizzas AND max_pizzas=? AND slots_json=? AND cutoff_hours=?)
       AND (SELECT COALESCE(SUM(total_pizzas),0) FROM orders
         WHERE service_date=? AND pickup_slot=? AND status!='cancelled')+?<=?`
    ).bind(new Date().toISOString(),userEmail,orderId,code,totalPizzas,Number(priced),serviceDate,totalPizzas,
      dateRow.max_pizzas,dateRow.slots_json,dateRow.cutoff_hours,serviceDate,pickupSlot,totalPizzas,selectedSlotCfg.max_pizzas),
    env.DB.prepare(
      "UPDATE available_dates SET booked_pizzas=booked_pizzas+? WHERE service_date=? AND changes()=1"
    ).bind(totalPizzas,serviceDate),
    env.DB.prepare(
      `INSERT INTO orders
       (id,token_code,user_email,user_name,user_phone,service_date,pickup_slot,items_json,total_pizzas,total_price,customer_notes,status)
       SELECT ?,?,?,?,?,?,?,?,?,?,?,'pending' WHERE changes()=1`
    ).bind(orderId,code,userEmail,userName,normalizedPhone,serviceDate,pickupSlot,JSON.stringify(items),
      totalPizzas,totalPrice,reward ? reward.label + "\n" + customerNotes : customerNotes)
  ]);
  if (results[2].meta.changes !== 1) {
    return errorJson("La invitación o el aforo han cambiado. Revisa la disponibilidad.", 409);
  }

  if (env.RESERVAS && waitUntil) {
    // Solo tras insertar el pedido. No enviar código, notas, alergias ni teléfono.
    waitUntil(Promise.resolve().then(async () => {
      const result = await env.RESERVAS.fetch('https://reservas.internal/', {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({id:orderId, name:userName, date:serviceDate, slot:pickupSlot,
          items:items.map(item => item.name)})
      });
      if (!result.ok) throw new Error('Aviso rechazado');
    }).catch(() => console.warn('Aviso de reserva no enviado', orderId)));
  }

  if (reward) {
    // Si la segunda base falla, el token sigue gastado y Patata reconcilia el canje.
    try { await recordReservation(env,code,orderId); }
    catch { console.warn('Canje de granja pendiente de conciliación',orderId); }
  }
  // 4. WhatsApp automático a Jaume
  const adminPhone = env.ADMIN_WHATSAPP_PHONE || env.WHATSAPP_PHONE;
  const siteUrl = (env.SITE_URL || "https://fornodijaume.com").replace(/\/$/, "");
  const pizzasSummary = items.map((it, i) => `${i + 1}. ${it.name} (${it.details})`).join(" | ");

  const adminText = [
    `🍕 *NUEVO PEDIDO PENDIENTE — ${orderId}*`,
    `👤 ${userName} (${normalizedPhone})`,
    `📅 ${serviceDate} · ⏰ ${pickupSlot}`,
    `🎟️ Código: ${code}`,
    `🍽️ Pizzas (${totalPizzas}): ${pizzasSummary}`,
    reward?.label || "",
    notes ? `📝 Notas: ${notes}` : "",
    ``,
    `👉 Validar aquí: ${siteUrl}/patata`
  ].filter(Boolean).join("\n");

  const waAdmin = await sendWhatsAppCloud(env, adminPhone, {
    text: adminText,
    templateName: env.WHATSAPP_ADMIN_TEMPLATE || null,
    templateParams: [orderId, userName, `${serviceDate} (${pickupSlot})`, pizzasSummary]
  });

  const manageUrl = `${siteUrl}/?manage=${encodeURIComponent(orderId)}&token=${encodeURIComponent(code)}`;

  return json({
    ok: true,
    order_id: orderId,
    status: 'pending',
    prices_enabled: priced,
    token_code: code,
    service_date: serviceDate,
    pickup_slot: pickupSlot,
    total_pizzas: totalPizzas,
    subtotal:quote.subtotal,
    discount_percent:discountPercent,
    total_price: totalPrice,
    manage_url: manageUrl,
    admin_notified: waAdmin.sent
  });
}

// PATCH /api/order (Admin) -> 'validate' | 'deliver' | 'cancel'
export async function onRequestPatch({ request, env }) {
  if (!await isAdminAuthorized(request, env)) return errorJson("No autorizado.", 401);
  const body = await request.json().catch(() => null);
  if (!body || !body.id || !["validate", "deliver", "cancel"].includes(body.action)) {
    return errorJson("Indica id y action: 'validate' | 'deliver' | 'cancel'.");
  }

  const order = await env.DB.prepare("SELECT * FROM orders WHERE id = ?").bind(body.id).first();
  if (!order) return errorJson("Pedido no encontrado.", 404);

  if (body.action === "validate") {
    const update = await env.DB.prepare("UPDATE orders SET status = 'validated' WHERE id = ? AND status='pending'").bind(body.id).run();
    if (update.meta.changes !== 1) return errorJson('El estado del pedido ha cambiado.', 409);

    let items = [];
    try { items = JSON.parse(order.items_json || "[]"); } catch {}
    const pizzasSummary = items.map((it, i) => `${i + 1}. ${it.name} (${it.details})`).join("\n");

    const customerText = [
      `🍕 *¡Hola ${order.user_name}! Tu pedido en Il Forno di Jaume está CONFIRMADO* ✅`,
      ``,
      `🆔 Pedido: *${order.id}*`,
      `📅 Fecha: *${order.service_date}*`,
      `⏰ Franja: *${order.pickup_slot}*`,
      ``,
      `*Tu pedido:*`,
      pizzasSummary,
      ``,
      `¡Ya estamos preparando tu masa madre de 48h! Nos vemos pronto 🔥`
    ].join("\n");

    const waCustomer = await sendWhatsAppCloud(env, order.user_phone, {
      text: customerText,
      templateName: env.WHATSAPP_CUSTOMER_TEMPLATE || null,
      templateParams: [order.user_name, order.id, `${order.service_date} (${order.pickup_slot})`]
    });

    const phoneClean = (order.user_phone || "").replace(/[^0-9]/g, "");
    const fallbackUrl = phoneClean
      ? `https://wa.me/${phoneClean}?text=${encodeURIComponent(customerText)}`
      : null;

    return json({
      ok: true,
      status: "validated",
      whatsapp_auto_sent: waCustomer.sent,
      customer_whatsapp_url: fallbackUrl
    });
  }

  if (body.action === "deliver") {
    const update = await env.DB.prepare("UPDATE orders SET status = 'delivered' WHERE id = ? AND status IN ('validated','confirmed')").bind(body.id).run();
    if (update.meta.changes !== 1) return errorJson('El estado del pedido ha cambiado.', 409);
    return json({ ok: true, status: "delivered" });
  }

  return cancelOrder(env.DB, order, body.reactivate_token === true);
}
