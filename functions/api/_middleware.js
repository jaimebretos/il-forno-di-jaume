import { errorJson } from './_utils.js';

const limits = new Map([
  ['/api/coleccion', 64 * 1024],
  ['/api/aventura', 256 * 1024],
  ['/api/order', 128 * 1024],
  ['/api/menu-settings', 128 * 1024],
  ['/api/fattoria/settings', 64 * 1024]
]);

async function checkRequest(request, env) {
  const url = new URL(request.url);
  // El dominio alternativo de producción queda fuera de las reglas de la zona.
  if (env.SITE_URL === 'https://fornodijaume.com' && url.hostname.endsWith('.pages.dev')) {
    return errorJson('Utiliza fornodijaume.com.', 403);
  }
  if (request.method === 'GET' || request.method === 'HEAD') return;
  const site = request.headers.get('Sec-Fetch-Site');
  const origin = request.headers.get('Origin');
  if ((origin !== null && origin !== url.origin) || (site && site !== 'same-origin')) {
    return errorJson('Origen no permitido.', 403);
  }
  if (!request.body) return;
  const limit = limits.get(url.pathname) || 8192;
  const tooLarge = () => errorJson('Solicitud demasiado grande.', 413);
  const length = request.headers.get('Content-Length');
  if (Number(length) > limit) return tooLarge();
  if (length === '0') return;
  if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return errorJson('Se requiere JSON.', 415);
  }
  // Para transferencias sin Content-Length, limitar antes de llamar a request.json().
  if (length === null) {
    const reader = request.clone().body.getReader();
    let size = 0;
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        void reader.cancel().catch(() => {});
        return tooLarge();
      }
    }
  }
}

export async function onRequest({request, env, next}) {
  let response;
  try {
    response = await checkRequest(request, env) || await next();
  } catch {
    console.error('Error interno en la API', request.method, request.headers.get('cf-ray'));
    response = errorJson('No se pudo completar la operación.', 500);
  }
  const result = new Response(response.body, response);
  result.headers.set('Cache-Control', 'private, no-store');
  result.headers.set('X-Robots-Tag', 'noindex, nofollow');
  result.headers.set('X-Content-Type-Options', 'nosniff');
  result.headers.set('Referrer-Policy', 'no-referrer');
  result.headers.set('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'; base-uri 'none'");
  result.headers.set('Strict-Transport-Security', 'max-age=2592000');
  return result;
}
