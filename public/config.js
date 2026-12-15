// ============================================================
// Configuración pública del frontend — Il Forno di Jaume
// ============================================================
const CONFIG = window.IFJ_CONFIG = {
  // Datos públicos. Una cadena vacía oculta el dato hasta que Jaume lo confirme.
  // Recogida por invitación. No modifica las franjas disponibles en D1.
  // Tras cambiar estos datos o la carta, ejecutar node scripts/seo.mjs
  recogida: { calle: "Miguel Astrain 32", cp: "31006", ciudad: "Pamplona",
    dias: ["Thursday", "Friday", "Saturday"], inicio: "20:00", fin: "23:00" },
  get direccion() { const r=this.recogida; return r.calle + ", " + r.cp + " " + r.ciudad; },
  get horarios() {
    const dias = {Monday:"lunes",Tuesday:"martes",Wednesday:"miércoles",Thursday:"jueves",Friday:"viernes",Saturday:"sábados",Sunday:"domingos"};
    const r=this.recogida;
    return new Intl.ListFormat("es").format(r.dias.map(d=>dias[d])) + " de " + r.inicio + " a " + r.fin;
  },
  perfiles: { instagram:"", googleMaps:"", appleMaps:"", tripadvisor:"" },
   diasHorneado: "", formaPago: "",
  politicaCancelacion: "", plazoConfirmacion: "", recompensaFattoria: "",
  whatsapp: "34711295901", // Número ya publicado en la web.
  cierrePedidos: 48, tipoConfirmacion: "manual", alergenosVerificados: false,
  respuestaCeliacos: "", // Indicar expresamente sí o no tras revisar el obrador.
  legal: {titular:"Fornodijaume SL", nif:"", domicilio:"", email:"hola@fornodijaume.com", telefono:"", fechaActualizacion:""},
  // La carta y la disponibilidad operativa tienen sus propias fuentes.
  get ingredientes() { return window.IFJ_MENU?.INGREDIENTS || []; },
  franjas: [], capacidades: {},
  // Tu dominio público (se usa para generar los enlaces de los QR en /patata)
  SITE_URL: window.location.origin,

  // Teléfono de WhatsApp de respaldo (el backend también devuelve el enlace oficial)
  get WHATSAPP_PHONE() { return this.whatsapp; },

  // Muestra u oculta los precios en la web (true = visibles, false = modo invitación sin precios)
  SHOW_PRICES: true,

  // Autenticación con Supabase (Google, Apple y Email)
  // 1. Crea un proyecto gratis en https://supabase.com
  // 2. Activa Google, Apple y Email en Authentication > Providers
  // 3. Pega aquí tu Project URL y tu anon public key:
  SUPABASE_URL: "",
  SUPABASE_ANON_KEY: ""
};
