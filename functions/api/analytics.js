import { json } from "./_utils.js";

// POST /api/analytics -> Registra pasos del embudo (solo se llama si el usuario aceptó cookies analíticas)
// Pasos: 'view_pizzas' | 'add_ingredient' | 'open_order' | 'submit_reservation'
export async function onRequestPost({ request, env }) {
  const body = await request.json().catch(() => null);
  if (!body || !body.step) return json({ ok: false }, 400);

  const allowed = ["view_pizzas", "add_ingredient", "open_order", "submit_reservation"];
  if (!allowed.includes(body.step)) return json({ ok: false }, 400);

  // Intenta guardar en Cloudflare D1 si existe la tabla funnel_events (no rompe nada si aún no se ha creado)
  if (env.DB) {
    try {
      await env.DB.prepare(
        "INSERT INTO funnel_events (step, session_id, meta_json) VALUES (?, ?, ?)"
      ).bind(
        body.step,
        String(body.session_id || "anon").slice(0, 64),
        JSON.stringify(body.meta || {}).slice(0, 300)
      ).run();
    } catch {
      // Tabla funnel_events aún no creada en D1: ignorar silenciosamente sin afectar al usuario
    }
  }

  return json({ ok: true });
}
