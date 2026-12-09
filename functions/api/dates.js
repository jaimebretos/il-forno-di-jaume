import { json, errorJson, isAdminAuthorized, isDateBookable } from "./_utils.js";

// GET /api/dates -> Público: fechas abiertas con cupo y dentro de antelación
// GET /api/dates?all=1 (con Bearer ADMIN_SECRET) -> Admin: todas las fechas
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const wantAll = url.searchParams.get("all") === "1";

  if (wantAll) {
    if (!isAdminAuthorized(request, env)) {
      return errorJson("No autorizado.", 401);
    }
    const { results } = await env.DB.prepare(
      "SELECT * FROM available_dates ORDER BY service_date ASC"
    ).all();
    return json({ ok: true, dates: results });
  }

  const today = new Date().toISOString().slice(0, 10);
  const { results } = await env.DB.prepare(
    "SELECT * FROM available_dates WHERE is_open = 1 AND service_date >= ? ORDER BY service_date ASC"
  ).bind(today).all();

  const available = results
    .map(d => {
      const remaining = Math.max(0, d.max_pizzas - d.booked_pizzas);
      let slots = [];
      try { slots = JSON.parse(d.slots_json || "[]"); } catch { slots = []; }
      return {
        id: d.id,
        service_date: d.service_date,
        max_pizzas: d.max_pizzas,
        booked_pizzas: d.booked_pizzas,
        remaining_pizzas: remaining,
        cutoff_hours: d.cutoff_hours,
        slots,
        bookable: remaining > 0 && isDateBookable(d.service_date, d.cutoff_hours),
        notes: d.notes || ""
      };
    })
    .filter(d => d.bookable);

  return json({ ok: true, dates: available });
}

// POST /api/dates (Admin) -> Crear o actualizar una fecha disponible
export async function onRequestPost({ request, env }) {
  if (!isAdminAuthorized(request, env)) {
    return errorJson("No autorizado.", 401);
  }
  const body = await request.json().catch(() => null);
  if (!body || !body.service_date) {
    return errorJson("Falta service_date (YYYY-MM-DD).");
  }

  const serviceDate = String(body.service_date).trim();
  const maxPizzas = Math.max(1, parseInt(body.max_pizzas || 15, 10));
  const cutoffHours = Math.max(0, parseInt(body.cutoff_hours ?? 48, 10));
  const notes = String(body.notes || "").trim();
  const slotsArr = Array.isArray(body.slots) && body.slots.length > 0
    ? body.slots
    : ["20:00 - 20:30", "20:30 - 21:00", "21:00 - 21:30", "21:30 - 22:00"];
  const slotsJson = JSON.stringify(slotsArr);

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
    ).bind(serviceDate, maxPizzas, cutoffHours, slotsJson, notes).run();

    return json({ ok: true, service_date: serviceDate });
  } catch (err) {
    return errorJson("Error guardando fecha: " + err.message, 500);
  }
}

// PATCH /api/dates (Admin) -> Abrir/cerrar fecha o ajustar cupo
export async function onRequestPatch({ request, env }) {
  if (!isAdminAuthorized(request, env)) {
    return errorJson("No autorizado.", 401);
  }
  const body = await request.json().catch(() => null);
  if (!body || !body.id) {
    return errorJson("Falta el ID de la fecha.");
  }

  if (typeof body.is_open === "number" || typeof body.is_open === "boolean") {
    const val = body.is_open ? 1 : 0;
    await env.DB.prepare("UPDATE available_dates SET is_open = ? WHERE id = ?")
      .bind(val, body.id).run();
  }
  if (body.max_pizzas !== undefined) {
    const maxP = Math.max(1, parseInt(body.max_pizzas, 10));
    await env.DB.prepare("UPDATE available_dates SET max_pizzas = ? WHERE id = ?")
      .bind(maxP, body.id).run();
  }

  return json({ ok: true });
}

// DELETE /api/dates?id=123 (Admin) -> Eliminar fecha sin pedidos
export async function onRequestDelete({ request, env }) {
  if (!isAdminAuthorized(request, env)) {
    return errorJson("No autorizado.", 401);
  }
  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (!id) return errorJson("Falta id.");

  const row = await env.DB.prepare("SELECT booked_pizzas FROM available_dates WHERE id = ?")
    .bind(id).first();
  if (!row) return errorJson("Fecha no encontrada.", 404);
  if (row.booked_pizzas > 0) {
    return errorJson("No puedes borrar una fecha con pedidos reservados. Ciérrala en su lugar.", 409);
  }

  await env.DB.prepare("DELETE FROM available_dates WHERE id = ?").bind(id).run();
  return json({ ok: true });
}
