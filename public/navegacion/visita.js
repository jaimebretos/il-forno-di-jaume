// Cuenta, aviso legal y preferencias de las dos entradas. El marcado es fijo.
// Se instala antes de que dialogos.js registre los paneles y su orden de foco.
document.body.insertAdjacentHTML('beforeend', `
  <!-- BANNER DE COOKIES (Normativa Española AEPD / LSSI-CE) -->
  <div id="cookie-banner" tabindex="-1" aria-modal="true" role="dialog" aria-label="Aviso de cookies" class="fixed bottom-20 sm:bottom-4 left-3 right-3 sm:left-auto sm:right-4 sm:max-w-md z-50 hidden">
    <div class="bg-white rounded-3xl p-4 sm:p-5 shadow-2xl border border-black/10 space-y-3 text-xs">
      <div class="font-bold text-sm text-[var(--carbon)]">Uso de cookies</div>
      <p class="text-[var(--corteza)] leading-relaxed">
        Usamos cookies técnicas para la sesión y la reserva. Con tu permiso medimos el uso del configurador de pizzas, las recetas abiertas y las búsquedas sin resultados en La Bottega. Consulta nuestra <a href="/legal/cookies" class="underline font-semibold text-[var(--carbon)]">Política de cookies</a>.
      </p>
      <div class="flex flex-wrap gap-2">
        <button onclick="setCookieConsent(true)" class="tap-btn flex-1 px-3 py-2 rounded-full bg-[var(--carbon)] text-white font-bold">Aceptar todas</button>
        <button onclick="setCookieConsent(false)" class="tap-btn flex-1 px-3 py-2 rounded-full bg-[var(--crema-horneada)] text-[var(--carbon)] font-bold">Rechazar</button>
        <button onclick="openCookieSettings()" class="tap-btn w-full sm:w-auto px-3 py-2 rounded-full border border-black/15 text-[var(--carbon)] font-semibold">Configurar</button>
      </div>
    </div>
  </div>

  <!-- MODAL CONFIGURACIÓN DE COOKIES -->
  <div id="cookie-settings-modal" role="dialog" aria-modal="true" aria-label="Preferencias de cookies" tabindex="-1" class="fixed inset-0 z-50 hidden flex items-center justify-center p-4">
    <div onclick="closeCookieSettings()" class="absolute inset-0 bg-black/45 backdrop-blur-xs"></div>
    <div class="relative bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl space-y-4 text-xs">
      <div class="flex items-center justify-between">
        <h3 class="text-base font-bold">Configurar cookies</h3>
        <button onclick="closeCookieSettings()" aria-label="Cerrar" class="w-11 h-11 rounded-full bg-[var(--crema-horneada)] text-xs font-bold">✕</button>
      </div>
      <div class="p-3 rounded-2xl bg-[var(--crema-horneada)] flex items-center justify-between gap-3">
        <div>
          <div class="font-bold text-[var(--carbon)]">Cookies técnicas (necesarias)</div>
          <div class="text-[11px] text-[var(--corteza)]">Reserva, código QR y sesión.</div>
        </div>
        <span class="text-[11px] font-bold text-green-700">Siempre activas</span>
      </div>
      <label class="p-3 rounded-2xl bg-[var(--crema-horneada)] flex items-center justify-between gap-3 cursor-pointer">
        <div>
          <div class="font-bold text-[var(--carbon)]">Cookies analíticas</div>
          <div class="text-[11px] text-[var(--corteza)]">Medimos el pedido y el uso de La Bottega sin guardar lo que buscas.</div>
        </div>
        <input id="cookie-analytics-toggle" type="checkbox" class="w-5 h-5" />
      </label>
      <button onclick="saveCookieSettings()" class="tap-btn w-full py-3 rounded-full bg-[var(--carbon)] text-white font-bold text-sm">Guardar preferencias</button>
    </div>
  </div>

  <div id="auth-modal" role="dialog" aria-modal="true" aria-label="Tu cuenta" tabindex="-1" class="fixed inset-0 z-50 hidden flex items-center justify-center p-4">
    <div onclick="closeAuthModal()" class="absolute inset-0 bg-black/40 backdrop-blur-xs"></div>
    <div class="relative bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-base font-bold">Tu cuenta</h3>
          <p class="text-[11px] text-[var(--corteza)]">Guarda tu historial entrando con tu cuenta (opcional)</p>
        </div>
        <button aria-label="Cerrar" onclick="closeAuthModal()" class="w-11 h-11 rounded-full bg-[var(--crema-horneada)] text-xs font-bold shrink-0">✕</button>
      </div>
      <div id="auth-logged-in-view" class="hidden space-y-3 text-center">
        <a href="/fattoria/" class="inline-block rounded-full bg-green-800 px-5 py-2 font-bold text-white">Mi granja</a>
        <div class="p-3 rounded-2xl bg-[var(--crema-horneada)] text-xs">Conectado como <strong id="auth-user-email-display"></strong></div>
        <button onclick="signOutUser()" class="w-full py-2.5 rounded-full bg-red-50 text-red-600 text-xs font-bold">Cerrar sesión</button>
      </div>
      <div id="auth-logged-out-view" class="space-y-3">
        <button id="auth-google" onclick="signInOAuth('google')" class="tap-btn w-full py-2.5 rounded-xl border border-black/10 bg-white text-sm font-semibold"><img width="20" height="20" alt="" loading="lazy" src="https://developers.google.com/identity/images/g-logo.png" style="display:inline-block;margin-right:8px">Continuar con Google</button>
        <button id="auth-apple" onclick="signInOAuth('apple')" class="tap-btn w-full py-2.5 rounded-xl bg-[var(--carbon)] text-white text-sm font-semibold"><img width="240" height="44" alt="Continuar con Apple" style="margin:auto;max-width:100%" loading="lazy" src="https://appleid.cdn-apple.com/appleid/button?color=black&amp;border_radius=8&amp;height=44&amp;width=240&amp;type=continue&amp;locale=es_ES"></button>
        <form novalidate onsubmit="signInWithEmail(event)" class="space-y-2.5 pt-2 border-t border-black/10">
          <input id="auth-email-input" aria-label="Correo electrónico" autocomplete="email" type="email" required placeholder="tu@correo.com" class="w-full px-4 py-2.5 rounded-xl bg-[var(--crema-horneada)] outline-none" />
          <button type="submit" class="tap-btn w-full py-2.5 rounded-xl bg-[var(--tomate)] text-white text-sm font-bold">Entrar con Correo</button>
        </form>
        <p id="auth-modal-msg" role="status" class="text-[11px] text-[var(--corteza)] text-center"></p>
      </div>
    </div>
  </div>

  <!-- Toast -->
  <div id="order-toast" role="status" class="fixed top-20 left-1/2 -translate-x-1/2 z-50 hidden bg-[var(--carbon)] text-white px-4 py-2.5 rounded-full shadow-xl text-xs font-semibold w-max max-w-[90vw] text-center">
    <span id="order-toast-text"></span>
  </div>
`);

const CFG = window.IFJ_CONFIG || {};
let supabaseClient;
let usuarioActual = null;
function openAuthModal() {
  const logged = Boolean(usuarioActual);
  document.getElementById("auth-logged-in-view").classList.toggle("hidden", !logged);
  document.getElementById("auth-logged-out-view").classList.toggle("hidden", logged);
  if (logged) document.getElementById("auth-user-email-display").textContent = usuarioActual.email;
  document.getElementById("auth-modal").classList.remove("hidden");
}
function closeAuthModal() { document.getElementById("auth-modal").classList.add("hidden"); }

const authMessage = text => document.getElementById("auth-modal-msg").textContent = text;
const authReturn = location.origin + "/auth/callback/";
async function startLogin(method) {
  const client = await window.ifjAuthReady;
  if (!client) return authMessage("El acceso con cuenta está pendiente de activación. Puedes continuar como invitado.");
  try {
    const {error} = await method(client.auth);
    if (error) throw error;
  } catch {
    authMessage("No se pudo iniciar el acceso. Inténtalo de nuevo.");
  }
}
function signInOAuth(provider) {
  return startLogin(auth => auth.signInWithOAuth({provider, options:{redirectTo:authReturn}}));
}
function signInWithEmail(e) {
  e.preventDefault();
  const email = document.getElementById("auth-email-input").value.trim();
  if (email.toLowerCase() === 'juego') { location.assign('/fattoria/?modo=juego'); return; }
  if (!document.getElementById('auth-email-input').reportValidity()) return;
  return startLogin(async auth => {
    const result = await auth.signInWithOtp({email, options:{emailRedirectTo:authReturn}});
    if (!result.error) authMessage("Revisa tu correo y abre el enlace en este navegador.");
    return result;
  });
}
async function signOutUser() {
  const {error} = await supabaseClient.auth.signOut();
  if (error) return showToast("No se ha podido cerrar la sesión.");
  closeAuthModal();
}

async function initAuth(onChange = () => {}) {
  localStorage.removeItem("ifj_user");
  supabaseClient = await window.ifjAuthReady;
  if (!supabaseClient) {
    authMessage("El acceso con cuenta está pendiente de activación. Puedes continuar como invitado.");
    return onChange(null, null);
  }
  const providers=window.IFJ_AUTH_PROVIDERS || {};
  const unavailable=[];
  for(const [provider,name] of [['google','Google'],['apple','Apple']]) {
    const button=document.getElementById('auth-'+provider);
    button.disabled=providers[provider]===false;
    button.classList.toggle('opacity-50',button.disabled);
    if(button.disabled)unavailable.push(name);
  }
  if(unavailable.length)authMessage('Accede con tu correo. '+unavailable.join(' y ')+' no están disponibles en este momento.');
  supabaseClient.auth.onAuthStateChange((_event, session) => {
    const user = session?.user;
    usuarioActual = user?.email ? {id:user.id, email:user.email, name:user.user_metadata?.full_name || user.email.split("@")[0]} : null;
    onChange(usuarioActual, session);
    if (!document.getElementById("auth-modal").classList.contains("hidden")) openAuthModal();
  });
}

function showToast(msg) {
  const t = document.getElementById('order-toast');
  document.getElementById('order-toast-text').textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(window._tt);
  window._tt = setTimeout(() => t.classList.add('hidden'), 2600);
}


function hasAnalyticsConsent() {
  try {
    const c = JSON.parse(localStorage.getItem('ifj_cookie_consent') || 'null');
    return Boolean(c && c.analytics === true);
  } catch { return false; }
}

function initCookieBanner() {
  document.querySelectorAll('[data-available]').forEach(node=>node.hidden=!CFG[node.dataset.available]);
  document.querySelectorAll('[data-field]').forEach(node => {
    node.textContent = CFG[node.dataset.field] || '';
    node.hidden = !node.textContent;
  });
  const saved = localStorage.getItem('ifj_cookie_consent');
  if (!saved) {
    document.getElementById('cookie-banner').classList.remove('hidden');
  } else if (hasAnalyticsConsent()) {
    window.dispatchEvent(new Event('forno:analytics'));
  }
  // Actualizar enlace WhatsApp del pie con config.js
  if (CFG.WHATSAPP_PHONE || CFG.whatsapp) {
    const clean = String(CFG.WHATSAPP_PHONE || CFG.whatsapp).replace(/[^0-9]/g, '');
    const waLink = document.getElementById('footer-whatsapp-link');
    if (waLink && /^[1-9]\d{7,14}$/.test(clean)) { waLink.hidden=false; waLink.style.removeProperty("display"); waLink.href = `https://wa.me/${clean}?text=${encodeURIComponent('Hola Jaume, tengo una consulta sobre Il Forno di Jaume.')}`; }
  }
}

function setCookieConsent(allowAnalytics) {
  localStorage.setItem('ifj_cookie_consent', JSON.stringify({ necessary: true, analytics: Boolean(allowAnalytics), date: new Date().toISOString() }));
  document.getElementById('cookie-banner').classList.add('hidden');
  if (allowAnalytics) window.dispatchEvent(new Event('forno:analytics'));
}

function openCookieSettings() {
  document.getElementById('cookie-analytics-toggle').checked = hasAnalyticsConsent();
  document.getElementById('cookie-settings-modal').classList.remove('hidden');
}
function closeCookieSettings() { document.getElementById('cookie-settings-modal').classList.add('hidden'); }
function saveCookieSettings() {
  const allow = document.getElementById('cookie-analytics-toggle').checked;
  setCookieConsent(allow);
  closeCookieSettings();
  showToast('Preferencias de cookies guardadas');
}

// Evita apilar una entrada por enlace sobre la primera decisión de cookies.
function trasAviso(continuar) {
  const paneles = ['cookie-banner','cookie-settings-modal'].map(id => document.getElementById(id));
  const observer = new MutationObserver(comprobar);
  function comprobar() {
    if (paneles.some(node => !node.classList.contains('hidden'))) return;
    observer.disconnect();
    continuar();
  }
  for (const panel of paneles) observer.observe(panel, {attributes:true, attributeFilter:['class']});
  comprobar();
}

if (document.getElementById('cabecera')) {
  initCookieBanner();
  initAuth();
}
