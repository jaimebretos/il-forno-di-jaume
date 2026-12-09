import { json, errorJson, isAdminAuthorized } from "../_utils.js";

export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_SECRET) {
    return errorJson("ADMIN_SECRET no está configurado en Cloudflare Pages.", 500);
  }
  if (!isAdminAuthorized(request, env)) {
    return errorJson("Clave maestra incorrecta.", 401);
  }
  return json({
    ok: true,
    siteUrl: env.SITE_URL || "",
    whatsappConfigured: Boolean(env.WHATSAPP_PHONE)
  });
}
