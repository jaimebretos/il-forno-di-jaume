// Credenciales opacas por navegador. En D1 solo guardamos su HMAC y la caducidad.
// Rotar ADMIN_SECRET invalida todas las sesiones, incluido el acceso de otras pestañas.
const encoder = new TextEncoder();
const lifetime = 2 * 60 * 60;
const cookie = '__Host-ifj-panel';
const cookieFlags = 'Path=/; Secure; HttpOnly; SameSite=Strict';

async function digest(env, purpose, value) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(env.ADMIN_SECRET),
    {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']);
  const bytes = await crypto.subtle.sign('HMAC', key, encoder.encode(purpose + ':' + value));
  return Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2, '0')).join('');
}

async function sessionKey(request, env) {
  if (!env.ADMIN_SECRET || request.headers.get('X-Forno-Panel') !== '1') return;
  const value = request.headers.get('Cookie')?.split(';').map(s => s.trim()).find(s => s.startsWith(cookie + '='));
  const id = value?.slice(cookie.length + 1);
  if (!/^[a-f0-9-]{36}$/.test(id)) return;
  return 'panel:session:' + await digest(env, 'session', id);
}

export async function openSession(request, env) {
  const id = crypto.randomUUID();
  const key = 'panel:session:' + await digest(env, 'session', id);
  const old = await sessionKey(request, env);
  const now = Date.now();
  await env.DB.batch([
    env.DB.prepare("DELETE FROM app_settings WHERE (key GLOB 'panel:session:*' AND CAST(value_json AS INTEGER)<=?) OR key=?")
      .bind(now, old || key),
    env.DB.prepare('INSERT INTO app_settings(key,value_json) VALUES(?,?)').bind(key, String(now + lifetime * 1000))
  ]);
  return cookie + '=' + id + '; Max-Age=' + lifetime + '; ' + cookieFlags;
}

export async function closeSession(request, env) {
  const key = await sessionKey(request, env);
  if (key) await env.DB.prepare('DELETE FROM app_settings WHERE key=?').bind(key).run();
  return cookie + '=; Max-Age=0; ' + cookieFlags;
}

export async function isAdminAuthorized(request, env) {
  if (!env.ADMIN_SECRET) return false;
  const auth = request.headers.get('Authorization');
  if (!auth) {
    const key = await sessionKey(request, env);
    if (!key) return false;
    const session = await env.DB.prepare('SELECT value_json FROM app_settings WHERE key=?').bind(key).first();
    return Number(session?.value_json) > Date.now();
  }
  if (!auth.startsWith('Bearer ') || auth.length > 1024) return false;
  // El mismo límite se aplica a los clientes administrativos anteriores con Bearer.
  const ip = request.headers.get('CF-Connecting-IP') || 'local';
  const minute = Math.floor(Date.now() / 60000);
  const key = 'panel:attempt:' + minute + ':' + await digest(env, 'source', ip);
  const attempts = await env.DB.prepare(
    "INSERT INTO app_settings(key,value_json) VALUES(?,'1') ON CONFLICT(key) DO UPDATE SET value_json=CAST(value_json AS INTEGER)+1 WHERE CAST(value_json AS INTEGER)<8 RETURNING value_json"
  ).bind(key).first();
  if (!attempts) return false;
  if (Number(attempts.value_json) === 1) {
    await env.DB.prepare("DELETE FROM app_settings WHERE key GLOB 'panel:attempt:*' AND key<?")
      .bind('panel:attempt:' + (minute - 1) + ':').run();
  }
  const supplied = await digest(env, 'auth', auth.slice(7).trim());
  const expected = await digest(env, 'auth', env.ADMIN_SECRET);
  if (supplied !== expected) return false;
  await env.DB.prepare('DELETE FROM app_settings WHERE key=?').bind(key).run();
  return true;
}
