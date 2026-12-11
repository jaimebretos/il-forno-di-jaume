import { inviteDiscount } from './_pricing.js';
import { json, errorJson, isAdminAuthorized, generateInviteCode } from "./_utils.js";

// GET /api/tokens?code=IFJ-XXXX-XXXX -> Público: validar un token
// GET /api/tokens (con Bearer ADMIN_SECRET) -> Admin: listar todos los tokens
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const code = (url.searchParams.get("code") || "").trim().toUpperCase();

  if (code) {
    const token = await env.DB.prepare(
      "SELECT code, status, max_pizzas_allowed, label, used_at FROM invite_tokens WHERE code = ?"
    ).bind(code).first();

    if (!token) {
      return json({ ok: false, valid: false, reason: "Código de invitación no encontrado." }, 404);
    }
    if (token.status !== "active") {
      return json({
        ok: false,
        valid: false,
        status: token.status,
        reason: token.status === "used"
          ? "Este código ya ha sido utilizado en un pedido."
          : "Este código ha sido revocado."
      }, 410);
    }
    return json({
      ok: true,
      valid: true,
      code: token.code,
      discount_percent: await inviteDiscount(env.DB,token.code),
      max_pizzas_allowed: token.max_pizzas_allowed
    });
  }

  // Sin ?code=, requiere Admin para listar
  if (!isAdminAuthorized(request, env)) {
    return errorJson("No autorizado.", 401);
  }

  const { results } = await env.DB.prepare(
    "SELECT * FROM invite_tokens ORDER BY created_at DESC LIMIT 200"
  ).all();

  return json({ ok: true, tokens: await Promise.all(results.map(async token=>({...token,discount_percent:await inviteDiscount(env.DB,token.code)}))) });
}

// POST /api/tokens (Admin) -> Generar lote de 1..50 códigos de un solo uso
export async function onRequestPost({ request, env }) {
  if (!isAdminAuthorized(request, env)) {
    return errorJson("No autorizado.", 401);
  }
  const body = await request.json().catch(() => ({}));
  const count = Math.min(50, Math.max(1, parseInt(body.count || 1, 10)));
  const maxPizzas = Math.min(20, Math.max(1, parseInt(body.max_pizzas_allowed || 4, 10)));
  const label = String(body.label || "").trim().slice(0, 80);

  const percent=Number(body.discount_percent ?? 0);
  if(![0,50,100].includes(percent))return errorJson('Elige tarifa normal, 50 % o gratis.');
  const created = [];
  const stmt = env.DB.prepare(
    "INSERT INTO invite_tokens (code, status, max_pizzas_allowed, label) VALUES (?, 'active', ?, ?)"
  );

  for (let i = 0; i < count; i++) {
    const code = generateInviteCode();
    await env.DB.batch([
      stmt.bind(code,maxPizzas,label),
      env.DB.prepare("INSERT INTO app_settings(key,value_json) VALUES(?,?)").bind('invite_discount:'+code,JSON.stringify(percent))
    ]);
    created.push({ discount_percent:percent, code, max_pizzas_allowed: maxPizzas, label, status: "active" });
  }

  return json({ ok: true, created });
}

// PATCH /api/tokens (Admin) -> Revocar o reactivar un token
export async function onRequestPatch({ request, env }) {
  if (!isAdminAuthorized(request, env)) {
    return errorJson("No autorizado.", 401);
  }
  const body = await request.json().catch(() => null);
  if (!body || !body.code || !["active", "revoked"].includes(body.status)) {
    return errorJson("Parámetros inválidos (code y status: active | revoked).");
  }

  if (body.status === "active") {
    await env.DB.prepare(
      "UPDATE invite_tokens SET status = 'active', used_at = NULL, used_by_email = NULL, order_id = NULL WHERE code = ?"
    ).bind(body.code).run();
  } else {
    await env.DB.prepare(
      "UPDATE invite_tokens SET status = 'revoked' WHERE code = ?"
    ).bind(body.code).run();
  }

  return json({ ok: true });
}

