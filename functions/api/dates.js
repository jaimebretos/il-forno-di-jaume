import { json, errorJson, isAdminAuthorized, bookingCutoff } from "./_utils.js";

// Normaliza slots_json tanto si viene como ["20:00 - 20:30"] o como [{"label":"20:00 - 20:30","max_pizzas":4}]
function parseSlotsWithCapacity(slotsJson, maxPizzasDay) {
  let raw = [];
  try { raw = JSON.parse(slotsJson || "[]"); } catch { raw = []; }
  if (!Array.isArray(raw) || raw.length === 0) {
    raw = ["20:00 - 20:30", "20:30 - 21:00", "21:00 - 21:30", "21:30 - 22:00"];
  }
  const defaultPerSlot = Math.max(2, Math.ceil((maxPizzasDay || 12) / raw.length));
  return raw.map(item => {
    if (typeof item === "string") {
      return { label: item, max_pizzas: defaultPerSlot };
    }
    return {
      label: String(item.label || item.slot || "").trim(),
      max_pizzas: Math.max(1, parseInt(item.max_pizzas || defaultPerSlot, 10))
    };
  }).filter(s => s.label);
}

// GET /api/dates -> Público: fechas abiertas con detalle de pizzas restantes por día y por franja
// GET /api/dates?all=1 (Admin) -> Todas las fechas
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const wantAll = url.searchParams.get("all") === "1";

  if (wantAll) {
    if (!await isAdminAuthorized(request, env)) {
      return errorJson("No autorizado.", 401);
    }
    const { results } = await env.DB.prepare(
      "SELECT * FROM available_dates ORDER BY service_date ASC"
    ).all();
    return json({ ok: true, dates: results });
  }

  const today = new Date().toISOString().slice(0, 10);
  const { results: dateRows } = await env.DB.prepare(
    "SELECT * FROM available_dates WHERE is_open = 1 AND service_date >= ? ORDER BY service_date ASC"
  ).bind(today).all();

  // Calcular pizzas reservadas por (service_date, pickup_slot) en tiempo real
  const { results: slotUsageRows } = await env.DB.prepare(
    `SELECT service_date, pickup_slot, COALESCE(SUM(total_pizzas), 0) AS booked
     FROM orders
     WHERE status != 'cancelled' AND service_date >= ?
     GROUP BY service_date, pickup_slot`
  ).bind(today).all();

  const slotBookedMap = {};
  for (const r of slotUsageRows) {
    slotBookedMap[`${r.service_date}__${r.pickup_slot}`] = Number(r.booked || 0);
  }

  const dates = dateRows.map(d => {
    const dailyRemaining = Math.max(0, d.max_pizzas - d.booked_pizzas);
    const cutoff = bookingCutoff(d.service_date, d.cutoff_hours, d.slots_json);
    const inCutoff = Date.now() < cutoff;
    const slots = parseSlotsWithCapacity(d.slots_json, d.max_pizzas).map(s => {
      const bookedInSlot = slotBookedMap[`${d.service_date}__${s.label}`] || 0;
      // Lo que queda en la franja no puede superar las masas restantes del día
      const remainingInSlot = Math.max(0, Math.min(s.max_pizzas - bookedInSlot, dailyRemaining));
      return {
        label: s.label,
        max_pizzas: s.max_pizzas,
        booked_pizzas: bookedInSlot,
        remaining_pizzas: remainingInSlot,
        is_full: remainingInSlot <= 0
      };
    });

    const hasAvailableSlot = slots.some(s => !s.is_full);
    const soldOut = dailyRemaining <= 0 || !hasAvailableSlot;

    return {
      id: d.id,
      service_date: d.service_date,
      max_pizzas: d.max_pizzas,
      booked_pizzas: d.booked_pizzas,
      remaining_pizzas: dailyRemaining,
      cutoff_hours: d.cutoff_hours,
      cutoff_at: inCutoff ? new Date(cutoff).toISOString() : null,
      slots,
      in_cutoff: inCutoff,
      sold_out: soldOut,
      bookable: inCutoff && !soldOut,
      notes: d.notes || ""
    };
  }).filter(d => d.in_cutoff);

  // Masas disponibles hoy (o próxima fecha disponible si hoy no hay servicio)
  const todayEntry = dates.find(d => d.service_date === today);
  const nextEntry = dates.find(d => !d.sold_out) || dates[0] || null;

  return json({
    ok: true,
    today,
    today_remaining: todayEntry ? todayEntry.remaining_pizzas : 0,
    next_service: nextEntry ? { date: nextEntry.service_date, remaining: nextEntry.remaining_pizzas } : null,
    dates
  });
}

// POST /api/dates (Admin) -> Crear o actualizar fecha con cupo por franja
export async function onRequestPost({ request, env }) {
  if (!await isAdminAuthorized(request, env)) {
    return errorJson("No autorizado.", 401);
  }
  const body = await request.json().catch(() => null);
  if (!body || !body.service_date) {
    return errorJson("Falta service_date (YYYY-MM-DD).");
  }

  const serviceDate = String(body.service_date).trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(serviceDate) || !Number.isFinite(Date.parse(serviceDate)) ||
      new Date(serviceDate).toISOString().slice(0,10) !== serviceDate) return errorJson('Fecha no válida.');
  const maxPizzas = Math.max(1, parseInt(body.max_pizzas || 15, 10));
  const cutoffHours = Math.max(0, parseInt(body.cutoff_hours ?? 48, 10));
  const perSlotCap = Math.max(1, parseInt(body.pizzas_per_slot || 4, 10));
  const notes = String(body.notes || "").trim();

  const rawSlots = Array.isArray(body.slots) && body.slots.length > 0
    ? body.slots
    : ["20:00 - 20:30", "20:30 - 21:00", "21:00 - 21:30", "21:30 - 22:00"];

  if (rawSlots.length > 96 || rawSlots.some(slot=>!slot)) return errorJson('Revisa las franjas.');
  const normalizedSlots = rawSlots.map(s => {
    if (typeof s === "string") return { label: s.trim(), max_pizzas: perSlotCap };
    return { label: String(s.label || "").trim(), max_pizzas: Math.max(1, parseInt(s.max_pizzas || perSlotCap, 10)) };
  }).filter(s => s.label);

  if (![maxPizzas,cutoffHours,perSlotCap].every(Number.isSafeInteger) || !normalizedSlots.length ||
      !Number.isFinite(bookingCutoff(serviceDate, cutoffHours, JSON.stringify(normalizedSlots))) ||
      new Set(normalizedSlots.map(s=>s.label)).size !== normalizedSlots.length ||
      normalizedSlots.some(s=>!Number.isSafeInteger(s.max_pizzas) || s.label.length > 80 || /[<>"'\x00-\x1f]/.test(s.label))) {
    return errorJson('Revisa las capacidades y las franjas.');
  }

  try {
    await env.DB.prepare(
      `INSERT INTO available_dates (service_date, max_pizzas, cutoff_hours, slots_json, is_open, notes)
       VALUES (?, ?, ?, ?, 1, ?)
       ON CONFLICT(service_date) DO UPDATE SET
         max_pizzas = excluded.max_pizzas,
         cutoff_hours = excluded.cutoff_hours,
         slots_json = excluded.slots_json,
         notes = excluded.notes,
         is_open = 1`
    ).bind(serviceDate, maxPizzas, cutoffHours, JSON.stringify(normalizedSlots), notes).run();

    return json({ ok: true, service_date: serviceDate });
  } catch (err) {
    return errorJson("Error guardando fecha.", 500);
  }
}

export async function onRequestPatch({ request, env }) {
  if (!await isAdminAuthorized(request, env)) return errorJson("No autorizado.", 401);
  const body = await request.json().catch(() => null);
  if (!body || !body.id) return errorJson("Falta el ID de la fecha.");

  if (typeof body.is_open === "number" || typeof body.is_open === "boolean") {
    await env.DB.prepare("UPDATE available_dates SET is_open = ? WHERE id = ?")
      .bind(body.is_open ? 1 : 0, body.id).run();
  }
  if (body.max_pizzas !== undefined) {
    await env.DB.prepare("UPDATE available_dates SET max_pizzas = ? WHERE id = ?")
      .bind(Math.max(1, parseInt(body.max_pizzas, 10)), body.id).run();
  }
  return json({ ok: true });
}

export async function onRequestDelete({ request, env }) {
  if (!await isAdminAuthorized(request, env)) return errorJson("No autorizado.", 401);
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return errorJson("Falta id.");

  const row = await env.DB.prepare("SELECT booked_pizzas FROM available_dates WHERE id = ?").bind(id).first();
  if (!row) return errorJson("Fecha no encontrada.", 404);
  if (row.booked_pizzas > 0) {
    return errorJson("No puedes borrar una fecha con pedidos reservados. Ciérrala en su lugar.", 409);
  }
  const result = await env.DB.prepare("DELETE FROM available_dates WHERE id = ? AND booked_pizzas=0").bind(id).run();
  if (!result.meta.changes) return errorJson("La disponibilidad ha cambiado.",409);
  return json({ ok: true });
}
