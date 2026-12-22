import { invitationModes, resolveGame } from '../../public/juegos/catalogo.js';
import { reservationReward } from './fattoria/_reservation.js';
import { inviteDiscount } from './_pricing.js';
import { json, errorJson, isAdminAuthorized, generateInviteCode } from "./_utils.js";

const validMode = mode => typeof mode === 'string' && Object.hasOwn(invitationModes, mode);

function readMode(stored) {
  try {
    const value=JSON.parse(stored);
    if(validMode(value))return value;
  } catch {}
  return 'vicolo';
}

// GET /api/tokens?code=IFJ-XXXX-XXXX -> Público: validar un token
// GET /api/tokens (con Bearer ADMIN_SECRET) -> Admin: listar todos los tokens
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const code = (url.searchParams.get("code") || "").trim().toUpperCase();

  if (code.length > 128) return errorJson("Código no válido.");
  if (code) {
    const reward = await reservationReward(env,code);
    if (reward === false) return json({ok:false, valid:false,reason:'Invitación caducada, canjeada o no válida.'},410);
    const token = await env.DB.prepare(`
      SELECT t.code, t.status, t.max_pizzas_allowed, g.value_json AS game_json,
             n.value_json AS name_json FROM invite_tokens t
      LEFT JOIN app_settings g ON g.key='invite_game:'||t.code
      LEFT JOIN app_settings n ON n.key='invite_name:'||t.code
      WHERE t.code = ?
    `).bind(code).first();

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
    const mode = readMode(token.game_json);
    return json({
      ok: true,
      valid: true,
      code: token.code,
      game: mode === 'sellada' ? mode : resolveGame(token.code, mode),
      guest_name: mode === 'sellada' && token.name_json ? JSON.parse(token.name_json) : undefined,
      reward: reward?.label,
      discount_percent: reward?.discount ?? await inviteDiscount(env.DB,token.code),
      max_pizzas_allowed: token.max_pizzas_allowed
    });
  }

  // Sin ?code=, requiere Admin para listar
  if (!await isAdminAuthorized(request, env)) {
    return errorJson("No autorizado.", 401);
  }

  const search=(url.searchParams.get('buscar')||'').trim().toUpperCase();
  if(search.length>128)return errorJson('Código no válido.');
  const statement=env.DB.prepare(`
    SELECT t.*, COALESCE(CAST(s.value_json AS INTEGER),0) AS discount_percent, g.value_json AS game_json
    FROM invite_tokens t
    LEFT JOIN app_settings s ON s.key='invite_discount:'||t.code
    LEFT JOIN app_settings g ON g.key='invite_game:'||t.code
    ${search?'WHERE t.code=?':''}
    ORDER BY t.created_at DESC LIMIT 200`);
  const {results}=await (search?statement.bind(search):statement).all();
  return json({ok:true,tokens:results.map(({game_json,...token})=>({
    ...token,game_mode:readMode(game_json),automatic_game:resolveGame(token.code)
  }))});
}

// POST /api/tokens (Admin) -> Generar lote de 1..50 códigos de un solo uso
export async function onRequestPost({ request, env }) {
  if (!await isAdminAuthorized(request, env)) {
    return errorJson("No autorizado.", 401);
  }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object' || Array.isArray(body)) return errorJson('Datos de invitación no válidos.');
  const mode = body.game_mode ?? 'vicolo';
  if (!validMode(mode)) return errorJson('Elige una modalidad de invitación válida.');
  // La etiqueta histórica es privada, incluso si se cambia la modalidad en el historial.
  const guest = mode === 'sellada' ? (body.guest_name ?? '') : '';
  if (typeof guest !== 'string' || guest.length > 160 || /[\x00-\x1f]/.test(guest)) {
    return errorJson('Indica un nombre de hasta 160 caracteres.');
  }
  const count = Math.min(50, Math.max(1, parseInt(body.count || 1, 10)));
  const maxPizzas = Math.min(20, Math.max(1, parseInt(body.max_pizzas_allowed || 4, 10)));
  if (!Number.isInteger(count) || !Number.isInteger(maxPizzas)) return errorJson('Revisa la cantidad y el máximo de pizzas.');
  const label = String(body.label || "").trim().slice(0, 80);

  const percent=Number(body.discount_percent ?? 0);
  if(![0,50,100].includes(percent))return errorJson('Elige tarifa normal, 50 % o gratis.');
  const created = [];
  for(let i=0;i<count;i++)created.push({
    code:generateInviteCode(),max_pizzas_allowed:maxPizzas,label,status:'active',discount_percent:percent,game_mode:mode
  });
  const settings = {invite_discount:percent, invite_game:mode};
  if (guest.trim()) settings.invite_name = guest.trim();
  const statements=[];
  for(let offset=0;offset<created.length;offset+=25) {
    const chunk=created.slice(offset,offset+25);
    statements.push(env.DB.prepare("INSERT INTO invite_tokens(code,status,max_pizzas_allowed,label) VALUES "+chunk.map(()=>"(?, 'active', ?, ?)").join(','))
      .bind(...chunk.flatMap(t=>[t.code,maxPizzas,label])));
    for (const [prefix, value] of Object.entries(settings)) {
      statements.push(env.DB.prepare("INSERT INTO app_settings(key,value_json) VALUES "+chunk.map(()=>"(?,?)").join(','))
        .bind(...chunk.flatMap(t=>[prefix+':'+t.code,JSON.stringify(value)])));
    }
  }
  await env.DB.batch(statements);

  return json({ ok: true, created });
}

// PATCH /api/tokens (Admin) -> Revocar o reactivar un token
export async function onRequestPatch({ request, env }) {
  if (!await isAdminAuthorized(request, env)) {
    return errorJson("No autorizado.", 401);
  }
  const body = await request.json().catch(() => null);
  if (body && Object.hasOwn(body,'game_mode')) {
    const code=typeof body.code==='string'?body.code.trim().toUpperCase():'';
    if (!code || code.length>128 || !validMode(body.game_mode) || Object.hasOwn(body,'status')) {
      return errorJson('Selecciona una invitación y un juego válidos.');
    }
    const change=await env.DB.prepare(`
      INSERT INTO app_settings(key,value_json)
      SELECT 'invite_game:'||code, ? FROM invite_tokens WHERE code=? AND status='active'
      ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json
    `).bind(JSON.stringify(body.game_mode),code).run();
    if(!change.meta.changes)return errorJson('Solo se puede cambiar el juego de una invitación activa.',409);
    return json({ok:true,game_mode:body.game_mode});
  }
  if (!body || !body.code || !["active", "revoked"].includes(body.status)) {
    return errorJson("Parámetros inválidos (code y status: active | revoked).");
  }

  const code = String(body.code).trim().toUpperCase();
  if (body.status === "active" && code.startsWith('FJ-')) return errorJson('Los premios de la granja son de un solo uso.',409);
  const statement = body.status === "active"
    ? "UPDATE invite_tokens SET status='active',used_at=NULL,used_by_email=NULL,order_id=NULL WHERE code=? AND NOT EXISTS (SELECT 1 FROM orders WHERE id=invite_tokens.order_id AND status!='cancelled')"
    : "UPDATE invite_tokens SET status='revoked' WHERE code=?";
  const updated = await env.DB.prepare(statement).bind(code).run();
  if (!updated.meta.changes) return errorJson('No se puede cambiar este código. Comprueba si tiene un pedido asociado.',409);
  return json({ ok: true });
}
