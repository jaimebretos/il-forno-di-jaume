// Utilidades compartidas para Cloudflare Pages Functions

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

export function errorJson(message, status = 400, extra = {}) {
  return json({ ok: false, error: message, ...extra }, status);
}

export function isAdminAuthorized(request, env) {
  const secret = env.ADMIN_SECRET;
  if (!secret) return false;
  const auth = request.headers.get("Authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  return token.length > 0 && token === secret;
}

export function generateInviteCode() {
  // Caracteres sin ambigüedad (sin 0, O, 1, I, L)
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let part1 = "";
  let part2 = "";
  for (let i = 0; i < 4; i++) part1 += chars[bytes[i] % chars.length];
  for (let i = 4; i < 8; i++) part2 += chars[bytes[i] % chars.length];
  return `IFJ-${part1}-${part2}`;
}

export function isDateBookable(serviceDateStr, cutoffHours = 48) {
  // Se toma como referencia las 20:00 UTC del día de servicio
  const serviceTime = new Date(`${serviceDateStr}T20:00:00Z`).getTime();
  if (Number.isNaN(serviceTime)) return false;
  const cutoffMs = cutoffHours * 60 * 60 * 1000;
  return Date.now() <= (serviceTime - cutoffMs);
}
