export const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

export class SessionError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export function privateReply(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store', ...headers }
  });
}

export async function account(request, env) {
  const token = request.headers.get('Authorization');
  if (!token?.startsWith('Bearer ')) throw new SessionError('Inicia sesión desde la pizzería.', 401);
  if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) throw new SessionError('Falta configurar Supabase.', 503);
  let response;
  try {
    response = await fetch(new URL('/auth/v1/user', env.SUPABASE_URL), {
      headers: { Authorization: token, apikey: env.SUPABASE_ANON_KEY }
    });
  } catch {
    throw new SessionError('No se pudo verificar tu sesión. Inténtalo de nuevo.', 503);
  }
  if (!response.ok) throw new SessionError('Vuelve a iniciar sesión.', 401);
  const user = await response.json();
  if (typeof user.id !== 'string' || !uuid.test(user.id)) throw new SessionError('Sesión no válida.', 401);
  return { owner: 'user:' + user.id, email: typeof user.email === 'string' ? user.email.trim().toLowerCase() : null,
    confirmed: Boolean(user.email_confirmed_at) };
}

export function guestOwner(request) {
  const cookie = (request.headers.get('Cookie') || '').match(/(?:^|;\s*)__Host-fattoria=([^;]+)/)?.[1];
  return cookie && uuid.test(cookie) ? 'guest:' + cookie : null;
}

export function sameOrigin(request) {
  return request.headers.get('Origin') === new URL(request.url).origin;
}
