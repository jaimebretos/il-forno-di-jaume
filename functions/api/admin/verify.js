import { json, errorJson, isAdminAuthorized } from '../_utils.js';
import { openSession, closeSession } from '../_admin.js';

export async function onRequestPost({ request, env }) {
  if (!await isAdminAuthorized(request, env)) {
    return errorJson('Acceso denegado. Si has hecho varios intentos, espera un minuto.', 401);
  }
  const result = json({ok: true, siteUrl: env.SITE_URL || '', whatsappConfigured: Boolean(env.WHATSAPP_PHONE)});
  if (request.headers.has('Authorization')) {
    result.headers.set('Set-Cookie', await openSession(request, env));
  }
  return result;
}

export async function onRequestDelete({request, env}) {
  if (request.headers.get('X-Forno-Panel') !== '1') return errorJson('Acceso denegado.', 403);
  const result = json({ok: true});
  result.headers.set('Set-Cookie', await closeSession(request, env));
  return result;
}
