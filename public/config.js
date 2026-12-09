// ============================================================
// Configuración pública del frontend — Il Forno di Jaume
// ============================================================
window.IFJ_CONFIG = {
  // Tu dominio público (se usa para generar los enlaces de los QR en /patata)
  SITE_URL: window.location.origin,

  // Teléfono de WhatsApp de respaldo (el backend también devuelve el enlace oficial)
  WHATSAPP_PHONE: "34711295901",

  // Muestra u oculta los precios en la web (true = visibles, false = modo invitación sin precios)
  SHOW_PRICES: true,

  // Autenticación con Supabase (Google, Apple y Email)
  // 1. Crea un proyecto gratis en https://supabase.com
  // 2. Activa Google, Apple y Email en Authentication > Providers
  // 3. Pega aquí tu Project URL y tu anon public key:
  SUPABASE_URL: "",
  SUPABASE_ANON_KEY: ""
};
