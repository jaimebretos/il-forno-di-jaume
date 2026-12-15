// Pages applies _headers to static assets only. Preserve cookies, status and body.
export async function onRequest({ next }) {
  const response = await next();
  const result = new Response(response.body, response);
  result.headers.set('X-Robots-Tag', 'noindex, nofollow');
  result.headers.set('X-Content-Type-Options', 'nosniff');
  return result;
}
