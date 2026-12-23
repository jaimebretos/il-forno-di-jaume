try { sessionStorage.removeItem("ifj_admin_secret"); } catch {}
let listedTokens = [];
let PUBLIC_SITE_URL = (window.IFJ_CONFIG && window.IFJ_CONFIG.SITE_URL) || window.location.origin;
let ALL_ORDERS = [];

function apiHeaders() {
  return { "Content-Type": "application/json", "X-Forno-Panel": "1" };
}

async function handleAdminLogin(e) {
  e.preventDefault();
  const field = document.getElementById("admin-secret-input");
  const secret = field.value.trim();
  field.value = "";
  const errEl = document.getElementById("auth-error");
  errEl.classList.add("hidden");
  const res = await fetch("/api/admin/verify", { method: "POST", headers: { ...apiHeaders(), Authorization: `Bearer ${secret}` } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) {
    errEl.textContent = data.error || "Acceso denegado.";
    errEl.classList.remove("hidden");
    return;
  }
  if (data.siteUrl) PUBLIC_SITE_URL = data.siteUrl;
  enterDashboard();
}

async function logoutAdmin() {
  const result = await fetch('/api/admin/verify', { method:'DELETE', headers:apiHeaders() }).catch(() => null);
  if (!result?.ok) return alert('No se pudo cerrar la sesión. Comprueba la conexión y vuelve a intentarlo.');
  location.reload();
}

function enterDashboard() {
  document.getElementById("auth-gate").classList.add("hidden");
  document.getElementById("admin-app").classList.remove("hidden");
  loadOrders(); loadTokens(); loadDates(); loadAdminMenuSettings();
}

function switchTab(tab) {
  ["orders", "prep", "tokens", "dates", "menu", "fattoria", "campanas"].forEach(t => {
    document.getElementById(`tab-${t}`).classList.toggle("hidden", t !== tab);
    document.getElementById(`tab-btn-${t}`).setAttribute('aria-pressed',String(t===tab));
    document.getElementById(`tab-btn-${t}`).className = t === tab
      ? "px-4 py-2 rounded-full text-xs sm:text-sm font-semibold bg-white shadow-sm whitespace-nowrap"
      : "px-4 py-2 rounded-full text-xs sm:text-sm font-semibold text-[#6E6E73] whitespace-nowrap";
  });
  if (tab === "prep") renderPrepSummary();
  if (tab === "campanas") document.dispatchEvent(new Event('abrir-campanas'));
  if (tab === "fattoria") document.dispatchEvent(new Event('abrir-granja'));
}

// ---- ORDERS GROUPED BY SLOT ----
async function loadOrders() {
  const res = await fetch("/api/order", { headers: apiHeaders() });
  const data = await res.json();
  if (!data.ok) return;
  ALL_ORDERS = data.orders || [];

  const uniqueDates = [...new Set(ALL_ORDERS.map(o => o.service_date))].sort();
  ["filter-order-date", "filter-prep-date"].forEach(selId => {
    const sel = document.getElementById(selId);
    const cur = sel.value;
    sel.innerHTML = `<option value="all">Todas las fechas</option>` +
      uniqueDates.map(d => `<option value="${FornoArt.esc(d)}">${FornoArt.esc(d)}</option>`).join("");
    if (uniqueDates.includes(cur)) sel.value = cur;
  });

  renderOrdersBySlot();
  renderPrepSummary();
}

function renderOrdersBySlot() {
  const dateFilter = document.getElementById("filter-order-date").value;
  const filtered = dateFilter === "all" ? ALL_ORDERS : ALL_ORDERS.filter(o => o.service_date === dateFilter);
  const container = document.getElementById("orders-grouped-list");

  if (!filtered.length) {
    container.innerHTML = `<p class="empty-orders"><img src="/assets/cartoon/bolsa-vacia.svg" width="100" alt="">No hay pedidos para esta selección.</p>`;
    return;
  }

  // Agrupar por fecha + franja
  const groups = {};
  filtered.forEach(o => {
    const key = `${o.service_date} · ${o.pickup_slot}`;
    if (!groups[key]) groups[key] = { date: o.service_date, slot: o.pickup_slot, totalPizzas: 0, orders: [] };
    groups[key].orders.push(o);
    if (o.status !== "cancelled") groups[key].totalPizzas += Number(o.total_pizzas || 0);
  });

  const statusMap = {
    pending: { label: "Pendiente", cls: "bg-amber-100 text-amber-800" },
    validated: { label: "Validado", cls: "bg-green-100 text-green-700" },
    confirmed: { label: "Validado", cls: "bg-green-100 text-green-700" },
    delivered: { label: "Entregado", cls: "bg-blue-100 text-blue-700" },
    cancelled: { label: "Cancelado", cls: "bg-red-100 text-red-700" }
  };

  container.innerHTML = Object.values(groups).map(g => `
    <div class="rounded-2xl border border-black/10 overflow-hidden">
      <div class="bg-[#1D1D1F] text-white px-4 py-2.5 flex items-center justify-between text-xs font-bold">
        <span>${FornoArt.esc(g.date)} · ${FornoArt.esc(g.slot)}</span>
        <span class="bg-white/20 px-2.5 py-0.5 rounded-full">${g.totalPizzas} pizzas activas</span>
      </div>
      <div class="order-stack p-3 space-y-3">
        ${g.orders.map(o => {
          let items = [];
          try { items = JSON.parse(o.items_json || "[]"); } catch {}
          const st = statusMap[o.status] || { label: o.status, cls: "bg-gray-100 text-gray-700" };
          return `
            <div class="order-row p-3.5 rounded-2xl border space-y-2 text-sm">
              <div class="flex items-center justify-between gap-2 flex-wrap">
                <div class="flex items-center gap-2">
                  <span class="font-mono font-bold text-sm">${FornoArt.esc(o.id)}</span>
                  <span class="px-2.5 py-0.5 rounded-full ${st.cls} font-semibold">${FornoArt.esc(st.label)}</span>
                </div>
                <span class="font-bold">${Number(o.total_price || 0).toFixed(2).replace(".", ",")} €</span>
              </div>
              <div class="font-semibold">${FornoArt.esc(o.user_name)} ·  ${FornoArt.esc(o.user_phone || "Sin teléfono")} · ${FornoArt.esc(o.user_email)}</div>
              <ul class="list-disc pl-4 space-y-0.5">
                ${items.map(it => `<li><strong>${FornoArt.esc(it.name)}</strong> — ${FornoArt.esc(it.details)}</li>`).join("")}
              </ul>
              ${o.customer_notes ? `<div class="text-orange-700 bg-orange-50 px-2.5 py-1.5 rounded-lg">Notas · ${FornoArt.esc(o.customer_notes)}</div>` : ""}
              <div class="flex flex-wrap gap-2 pt-1">
                ${o.status === "pending" ? `<button data-panel="validate" data-key="${FornoArt.esc(o.id)}" class="px-3.5 py-1.5 rounded-full bg-[#25D366] text-white font-bold">✅ Validar y WhatsApp</button>` : ""}
                ${(o.status === "validated" || o.status === "confirmed") ? `<button data-panel="deliver" data-key="${FornoArt.esc(o.id)}" class="px-3.5 py-1.5 rounded-full bg-blue-600 text-white font-bold">📦 Marcar entregado</button>` : ""}
                ${o.status !== "cancelled" && o.status !== "delivered" ? `<button data-panel="cancel" data-key="${FornoArt.esc(o.id)}" class="px-3 py-1.5 rounded-full bg-red-50 text-red-600 font-semibold">Cancelar</button>` : ""}
              </div>
            </div>
          `;
        }).join("")}
      </div>
    </div>
  `).join("");
}

// ---- INGREDIENTS PREP AGGREGATION ----
function renderPrepSummary() {
  const dateFilter = document.getElementById("filter-prep-date").value;
  const activeOrders = ALL_ORDERS.filter(o =>
    o.status !== "cancelled" && (dateFilter === "all" || o.service_date === dateFilter)
  );

  const doughs = {};
  const bases = {};
  const preHorno = {};
  const postHorno = {};
  const ingCatalog = (window.IFJ_MENU && window.IFJ_MENU.INGREDIENTS) || [];
  const baseCatalog = (window.IFJ_MENU && window.IFJ_MENU.BASES) || [];

  const inc = (obj, k, n = 1) => { obj[k] = (Object.hasOwn(obj,k) ? obj[k] : 0) + (Number(n) || 0); };

  activeOrders.forEach(o => {
    let items = [];
    try { items = JSON.parse(o.items_json || "[]"); } catch {}
    items.forEach(it => {
      if (it.extra) { inc(postHorno,it.name,1); return; }
      // Si tiene estructura estructurada (Fase 3/4)
      if (it.meta) {
        inc(doughs, it.meta.dough === "nogluten" ? "Masa Sin Gluten" : "Masa Madre Con Gluten", 1);
        const bObj = baseCatalog.find(b => b.id === it.meta.base);
        inc(bases, bObj ? bObj.name : (it.meta.base || "Tomate"), 1);
        if (it.meta.cheese > 0) inc(preHorno, "Mozzarella Fior di Latte", it.meta.cheese);
        for (const [ingId, doses] of Object.entries(it.meta.toppings || {})) {
          const ingObj = ingCatalog.find(i => i.id === ingId);
          const label = ingObj ? ingObj.name : ingId;
          if (ingObj && ingObj.momento === "post-horno") inc(postHorno, label, doses);
          else inc(preHorno, label, doses);
        }
      } else {
        // Compatibilidad con pedidos anteriores sin meta
        inc(doughs, (it.details || "").includes("Sin Gluten") ? "Masa Sin Gluten" : "Masa Madre Con Gluten", 1);
        inc(preHorno, `${it.name} (ver detalle)`, 1);
      }
    });
  });

  const renderCard = (title, map, badgeCls) => {
    const entries = Object.entries(map).sort((a, b) => b[1] - a[1]);
    return `
      <div class="p-4 rounded-2xl bg-[#F5F5F7]">
        <h3 class="text-xs font-bold uppercase tracking-wider text-[#6E6E73] mb-2.5">${title}</h3>
        ${entries.length ? `<ul class="space-y-1.5 text-xs">${entries.map(([k, v]) =>
          `<li class="flex items-center justify-between bg-white px-3 py-2 rounded-xl">
            <span class="font-semibold">${FornoArt.esc(k)}</span>
            <span class="px-2 py-0.5 rounded-full font-bold ${badgeCls}">${FornoArt.esc(v)} dosis</span>
          </li>`).join("")}</ul>` : `<p class="text-xs text-[#6E6E73]">Nada pendiente.</p>`}
      </div>
    `;
  };

  document.getElementById("prep-summary-grid").innerHTML =
    renderCard("1. Masas (bolas)", doughs, "bg-[#1D1D1F] text-white") +
    renderCard("2. Bases", bases, "bg-red-100 text-red-700") +
    renderCard("3. Ingredientes Pre-horno", preHorno, "bg-orange-100 text-orange-800") +
    renderCard("4. Al salir del horno (Post-horno)", postHorno, "bg-green-100 text-green-800");
}

async function orderAction(id, action) {
  let body = { id, action };
  if (action === "cancel") {
    if (!confirm("¿Cancelar este pedido y liberar el cupo?")) return;
    body.reactivate_token = confirm("¿Reactivar también el código QR del cliente?");
  }
  const res = await fetch("/api/order", { method: "PATCH", headers: apiHeaders(), body: JSON.stringify(body) });
  const data = await res.json();
  if (!res.ok || !data.ok) return alert(data.error || "Error actualizando pedido.");
  loadOrders(); loadDates(); loadTokens();
  if (action === "validate") {
    if (data.whatsapp_auto_sent) alert("✅ Pedido validado y WhatsApp automático enviado.");
    else if (data.customer_whatsapp_url) window.open(data.customer_whatsapp_url, "_blank");
  }
}

// ---- TOKENS & DATES ----
const tokenMode = document.getElementById('tk-mode');
const guestName = document.getElementById('tk-name');
const previewLetter = document.getElementById('tk-preview');
tokenMode.addEventListener('change', () => {
  const sealed = tokenMode.value === 'sellada';
  document.getElementById('tk-recipient').hidden = !sealed;
  previewLetter.hidden = !sealed;
});
previewLetter.querySelector('button').addEventListener('click', async () => {
  const max = document.getElementById('tk-max');
  if (!max.reportValidity()) return;
  const {mostrarCarta} = await import('/recoger/carta-sellada.js');
  mostrarCarta({nombre:guestName.value, limite:max.valueAsNumber || 4});
});

async function generateTokens(e) {
  e.preventDefault();
  const res = await fetch("/api/tokens", {
    method: "POST", headers: apiHeaders(),
    body: JSON.stringify({
      count: parseInt(document.getElementById("tk-count").value, 10) || 1,
      max_pizzas_allowed: parseInt(document.getElementById("tk-max").value, 10) || 4,
      discount_percent: pricesToggle.checked ? Number(document.getElementById("tk-discount").value) : 0,
      game_mode: tokenMode.value,
      guest_name: tokenMode.value === 'sellada' ? guestName.value.trim() : undefined,
      label: document.getElementById("tk-label").value.trim()
    })
  });
  const data = await res.json();
  if (!data.ok) return alert(data.error || "Error");
  renderQRCards(data.created); loadTokens();
}

function renderQRCards(tokens) {
  document.getElementById("qr-preview-box").classList.remove("hidden");
  const grid=document.getElementById("qr-grid");grid.replaceChildren();
  tokens.forEach(t=>{
    const url=PUBLIC_SITE_URL.replace(/\/$/,"")+"/?codigo="+encodeURIComponent(t.code);
    const card=document.createElement("article");
    card.className="invitacion-qr";
    const preview=document.createElement("canvas");
    preview.setAttribute("aria-label","Invitación QR "+t.code);
    const note=document.createElement("p");note.className="no-print";
    const tarifa="Tarifa guardada · "+(t.discount_percent===100?"Gratis":t.discount_percent===50?"50 %":"Precio de carta");
    const label=document.createElement("label");label.className="no-print";
    label.textContent="Nombre en la tarjeta (opcional)";
    const nombre=document.createElement("input");
    nombre.type="text";nombre.maxLength=24;nombre.autocomplete="off";nombre.placeholder="Para ti";
    label.append(nombre);
    card.append(preview,label,note);grid.append(card);
    let task;
    function dibujar(){
      note.textContent=tarifa;
      preview.hidden=false;
      task=Promise.resolve(window.paintInvite(preview,url,t.code,null,nombre.value)).catch(error=>{
        note.textContent=error.message||"No se pudo crear la invitación.";
        preview.hidden=true;
      });
    }
    nombre.addEventListener("input",dibujar);
    dibujar();
    async function imagen(compartir){
      await task;
      if(!preview.hidden)await window.saveInvite(preview,t.code,compartir);
    }
    function accion(contenedor,texto,handler){
      const button=document.createElement("button");
      button.type="button";button.textContent=texto;button.className="no-print";
      button.onclick=async()=>{
        if(button.getAttribute('aria-busy')==='true')return;
        button.setAttribute('aria-busy','true');
        try{await handler()}catch(e){alert(e.message||"No se pudo preparar la descarga.")}
        finally{button.removeAttribute('aria-busy')}
      };
      contenedor.append(button);
      return button;
    }
    accion(card,"Compartir invitación",()=>imagen(true));
    accion(card,"Descargar imagen",()=>imagen(false));
    accion(card,"Copiar enlace",()=>copyText(url));

    const detalle=document.createElement('details');
    detalle.className='no-print';
    detalle.innerHTML='<summary>Ver llavero · 35 × 35 mm</summary><canvas hidden></canvas><p>Una pieza de 3,6 mm de grosor. Coloca el QR sobre la placa y el sello hacia arriba.</p><p>Bambu Lab A1 · 0,4 mm · AMS Lite<br>1 Burdeos · 2 Latón · 3 Marfil · 4 Negro</p>';
    const vista=detalle.querySelector('canvas');
    const aviso=detalle.querySelector('p');
    let dorso=false;
    const girar=accion(detalle,'Ver reverso',async()=>{
      const {pintarLlavero}=await import('./scatolina-a1.js');
      dorso=!dorso;
      pintarLlavero(vista,url,dorso);
      girar.textContent=dorso?'Ver anverso':'Ver reverso';
    });
    girar.hidden=true;
    vista.after(girar);
    detalle.addEventListener('toggle',async()=>{
      if(!detalle.open || !vista.hidden)return;
      try{
        const {pintarLlavero}=await import('./scatolina-a1.js');
        pintarLlavero(vista,url);
        vista.hidden=girar.hidden=false;
      }catch(error){aviso.textContent=error.message}
    });
    card.append(detalle);
    accion(card,"Descargar llavero 3D · 3MF",async()=>{
      const {download}=await import('./scatolina-a1.js');
      download(url,t.code);
    });
  });
}

const introNotice = document.getElementById('aviso-juego');
const introSearch = document.getElementById('buscar-codigo');
const introCatalog = () => import('/juegos/catalogo.js');
let tokenListRequest = 0;
async function loadTokens() {
  const requestId = ++tokenListRequest;
  const [{invitationModes},{selectorVisual}] = await Promise.all([introCatalog(),import('/juegos/cartelera.js')]);
  if (tokenMode.options.length === 1) {
    tokenMode.replaceChildren(...Object.entries(invitationModes).map(([id,title]) => new Option(title,id)));
  }
  const search = encodeURIComponent(introSearch.value.trim());
  const res = await fetch('/api/tokens?buscar='+search, { headers: apiHeaders() });
  const data = await res.json();
  if (!data.ok || requestId !== tokenListRequest) return;
  introNotice.textContent=data.tokens.length?"":"No se encontraron invitaciones.";
  document.getElementById("tokens-tbody").innerHTML = (listedTokens = data.tokens).map((t,index) => {
    const badge = t.status === "active" ? `<span class="px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-semibold">Activo</span>`
      : t.status === "used" ? `<span class="px-2 py-0.5 rounded-full bg-gray-200 text-gray-700 font-semibold">Usado</span>`
      : `<span class="px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-semibold">Revocado</span>`;
    return `<tr>
      <td data-title="Código" class="py-2 font-mono font-bold">${FornoArt.esc(t.code)}</td>
      <td data-title="Estado" class="py-2">${badge}</td>
      <td data-title="Máximo" class="py-2">${t.max_pizzas_allowed}<br><small>${t.discount_percent===100?"Gratis":t.discount_percent===50?"50 %":"Carta"}</small></td>
      <td data-title="Uso" class="py-2 text-[#6E6E73]">${FornoArt.esc(t.label || "")} ${t.used_by_email ? `(${FornoArt.esc(t.used_by_email)})` : ""}</td>
      <td data-title="Intro" class="py-2">
        ${t.status==="active"?`<select aria-label="Intro de ${FornoArt.esc(t.code)}" data-intro-index="${index}" style="max-width:100%">
          ${Object.entries(invitationModes).map(([id,title])=>
            `<option value="${id}" ${id===t.game_mode?'selected':''}>${title}</option>`).join('')}
        </select>`:'—'}
      </td>
      <td data-title="Acciones" class="py-2 text-right space-x-1 whitespace-nowrap">
        <button data-panel="preview" data-key="${index}" class="px-2 py-1 rounded-lg bg-[#F5F5F7]">Ver QR</button>
        <button data-panel="link" data-key="${index}" class="px-2 py-1 rounded-lg bg-[#F5F5F7]">Enlace</button>
        ${t.status === "active"
          ? `<button data-panel="revoked" data-key="${index}" class="px-2 py-1 rounded-lg bg-red-50 text-red-600">Revocar</button>`
          : `<button data-panel="active" data-key="${index}" class="px-2 py-1 rounded-lg bg-green-50 text-green-700">Reactivar</button>`}
      </td>
    </tr>`;
  }).join("");
  document.querySelectorAll("select[data-intro-index]").forEach(selectorVisual);
}

document.getElementById('buscar-invitacion').addEventListener('submit',event=>{
  event.preventDefault();
  loadTokens().catch(()=>{introNotice.textContent='No se pudo buscar la invitación.'});
});
document.getElementById('tokens-tbody').addEventListener('change',async ({target})=>{
  if(!target.matches('select[data-intro-index]'))return;
  const token=listedTokens[Number(target.dataset.introIndex)];
  const choice=target.value;
  target.disabled=true;
  introNotice.textContent='Guardando intro…';
  try{
    const response=await fetch('/api/tokens',{method:'PATCH',headers:apiHeaders(),
      body:JSON.stringify({code:token.code,game_mode:choice})});
    const result=await response.json();
    if(!response.ok)throw Error(result.error);
    token.game_mode=result.game_mode;
    introNotice.textContent='Intro guardada para '+token.code+'.';
  }catch(error){
    target.value=token.game_mode;
    introNotice.textContent=error.message||'No se pudo guardar la intro.';
  }finally{target.disabled=false;target.dispatchEvent(new Event('ifj-sync'))}
});

async function setTokenStatus(code, status) {
  const result = await fetch("/api/tokens", { method: "PATCH", headers: apiHeaders(), body: JSON.stringify({ code, status }) });
  if (!result.ok) return alert((await result.json()).error || 'No se pudo actualizar el código.');
  loadTokens();
}

async function saveDate(e) {
  e.preventDefault();
  const res = await fetch("/api/dates", {
    method: "POST", headers: apiHeaders(),
    body: JSON.stringify({
      service_date: document.getElementById("dt-date").value,
      max_pizzas: parseInt(document.getElementById("dt-max").value, 10),
      pizzas_per_slot: parseInt(document.getElementById("dt-slot-cap").value, 10),
      cutoff_hours: parseInt(document.getElementById("dt-cutoff").value, 10),
      slots: document.getElementById("dt-slots").value.split(",").map(s => s.trim()).filter(Boolean)
    })
  });
  const data = await res.json();
  if (!data.ok) return alert(data.error || "Error");
  loadDates();
}

function slotLabels(raw) {
  try {
    return JSON.parse(raw).map(s => typeof s === 'string' ? s : s.label || s.slot).join(', ');
  } catch { return 'Revisar franjas'; }
}

async function loadDates() {
  const res = await fetch("/api/dates?all=1", { headers: apiHeaders() });
  const data = await res.json();
  if (!data.ok) return;
  document.getElementById("dates-tbody").innerHTML = data.dates.map(d => `
    <tr>
      <td data-title="Fecha" class="py-2 font-semibold">${FornoArt.esc(d.service_date)}</td>
      <td data-title="Recogida" class="py-2">${FornoArt.esc(slotLabels(d.slots_json))}</td>
      <td data-title="Masas" class="py-2">${d.booked_pizzas} / ${d.max_pizzas}</td>
      <td data-title="Antelación" class="py-2">${d.cutoff_hours}h</td>
      <td data-title="Estado" class="py-2">${d.is_open ? '<span class="px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-semibold">Abierta</span>' : '<span class="px-2 py-0.5 rounded-full bg-gray-200 text-gray-600 font-semibold">Cerrada</span>'}</td>
      <td data-title="Acciones" class="py-2 text-right space-x-1">
        <button data-panel="toggleDate" data-key="${Number(d.id)}" data-open="${d.is_open ? 0 : 1}" class="px-2.5 py-1 rounded-lg bg-[#F5F5F7]">${d.is_open ? "Cerrar" : "Abrir"}</button>
        ${d.booked_pizzas === 0 ? `<button data-panel="deleteDate" data-key="${Number(d.id)}" class="px-2.5 py-1 rounded-lg bg-red-50 text-red-600">Borrar</button>` : ""}
      </td>
    </tr>
  `).join("");
}

async function toggleDate(id, is_open) {
  await fetch("/api/dates", { method: "PATCH", headers: apiHeaders(), body: JSON.stringify({ id, is_open }) });
  loadDates();
}
async function deleteDate(id) {
  if (!confirm("¿Borrar fecha?")) return;
  await fetch(`/api/dates?id=${id}`, { method: "DELETE", headers: apiHeaders() });
  loadDates();
}
function copyText(txt) { navigator.clipboard.writeText(txt).then(() => alert("Enlace copiado.")); }

{
  fetch("/api/admin/verify", { method: "POST", headers: apiHeaders() })
    .then(r => r.json())
    .then(d => { if (d.ok) { if (d.siteUrl) PUBLIC_SITE_URL = d.siteUrl; enterDashboard(); } })
    .catch(() => {});
}

// ---- CARTA: INGREDIENTES ON/OFF, PERSONALIZADOS Y HASTA 10 PIZZAS DESTACADAS ----
let ADMIN_DISABLED_INGS = new Set();
let ADMIN_CUSTOM_INGS = [];
let ADMIN_FEATURED_PIZZAS = [];

function getAllAdminIngredients() {
  const base = (window.IFJ_MENU && window.IFJ_MENU.INGREDIENTS) ? window.IFJ_MENU.INGREDIENTS : [];
  const custom = ADMIN_CUSTOM_INGS.filter(ci => !base.some(b => b.id === ci.id));
  return [...base, ...custom];
}

function normalizeAdminCat(cat) {
  if (cat === "Proteínas" || cat === "Cárnicos y mar") return "Proteínas";
  if (cat === "Fruta") return "Fruta";
  return "Otros";
}

let menuLoaded=false;
const customToggle=document.getElementById('admin-custom-pizzas');
const customStatus=document.getElementById('admin-custom-status');
const pricesToggle=document.getElementById('admin-prices');
const pricesStatus=document.getElementById('admin-prices-status');
function bindSetting(toggle,status,key) {
  const paint=()=>{
    status.textContent=toggle.checked?'Activados':'Desactivados';
    if (toggle===pricesToggle) {
      document.getElementById('tk-discount').parentElement.hidden=!toggle.checked;
    } else status.textContent=toggle.checked?'Activadas':'Desactivadas';
  };
  toggle.addEventListener('change',async()=>{
    const enabled=toggle.checked;
    toggle.disabled=true;
    status.textContent='Guardando…';
    try {
      const res=await fetch('/api/menu-settings',{method:'PUT',headers:apiHeaders(),body:JSON.stringify({[key]:enabled})});
      if(!res.ok || !(await res.json()).ok) throw Error();
      paint();
      try { localStorage.setItem('ifj_menu_updated',String(Date.now())); } catch {}
    } catch {
      toggle.checked=!enabled;
      status.textContent='Sin confirmar';
      alert('No se pudo confirmar el cambio. Recarga la carta para comprobar el estado.');
    } finally { toggle.disabled=false; }
  });
  return data=>{toggle.checked=data[key]===true;toggle.disabled=false;paint()};
}
const loadCustom=bindSetting(customToggle,customStatus,'custom_pizzas_enabled');
const loadPrices=bindSetting(pricesToggle,pricesStatus,'prices_enabled');
async function loadAdminMenuSettings() {
  menuLoaded=false;
  pricesToggle.disabled=true; pricesStatus.textContent='Cargando…';
  customToggle.disabled=true; customStatus.textContent='Cargando…';
  const MENU = window.IFJ_MENU;
  ADMIN_DISABLED_INGS = new Set();
  ADMIN_CUSTOM_INGS = [];
  ADMIN_FEATURED_PIZZAS = JSON.parse(JSON.stringify(MENU.CLASSICS));
  try {
    const res = await fetch("/api/menu-settings", {cache:"no-store"});
    const data = await res.json();
    if (!res.ok || !data.ok || data.note) throw Error();
    menuLoaded=true;
    loadCustom(data); loadPrices(data);
      if (Array.isArray(data.disabled_ingredients)) {
        ADMIN_DISABLED_INGS = new Set(data.disabled_ingredients);
      }
      if (Array.isArray(data.custom_ingredients)) {
        ADMIN_CUSTOM_INGS = data.custom_ingredients;
      }
      if (Array.isArray(data.featured_pizzas) && data.featured_pizzas.length > 0) {
        ADMIN_FEATURED_PIZZAS = data.featured_pizzas;
      }
  } catch {
    pricesStatus.textContent=customStatus.textContent='No disponible';
    document.getElementById('admin-featured-list').innerHTML = '<p>No se pudo leer la carta. Guardado bloqueado para proteger los datos.</p><button data-panel="loadAdminMenuSettings">Reintentar</button>';
    return;
  }
  renderAdminIngredientsToggles();
  renderAdminFeaturedList();
}

// Biblioteca de ilustraciones. No se añaden ingredientes ni precios al catálogo.
const artGroups = [
  ['Huevo', [['yema','Yema de huevo']]],
  ['Quesos', [['emmental','Cuña de emmental'],['feta','Dados de feta'],['cheddar','Loncha de cheddar'],['brie','Porción de brie'],['queso-rallado','Queso rallado']]],
  ['Frutas', [['higo','Higo'],['manzana','Manzana verde'],['melocoton','Melocotón'],['granada','Granada'],['uvas','Uvas negras']]],
  ['Carnes', [['chorizo','Chorizo'],['bresaola','Bresaola'],['pulled-pork','Pulled pork'],['ternera','Ternera a la parrilla'],['albondiga','Albóndiga']]]
].map(([group,items])=>[group,items.map(([id,name])=>({name,icon:'/assets/cartoon/ing-'+id+'.svg'}))]);
artGroups.push(['En la carta', [...IFJ_MENU.INGREDIENTS,{name:'Mozzarella',icon:'/assets/cartoon/ing-mozzarella.svg'}]
  .sort((a,b)=>a.name.localeCompare(b.name,'es'))]);
const artDialog=document.getElementById('ing-gallery');
const artSearch=document.getElementById('ing-search');
const artButton=document.getElementById('new-ing-art');
const artName=document.getElementById('new-ing-name');
const artKey=value=>value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
let chosenArt=null;
function previewArt(art) {
  chosenArt=art;
  const img=artButton.querySelector('img');
  img.hidden=!art;
  if(art)img.src=art.icon;
  artButton.querySelector('span').textContent=art ? art.name+' · Cambiar' : 'Elegir imagen';
}
function openArt(ingredient,button) {
  const current=ingredient||chosenArt;
  artDialog.querySelector('h2').textContent=ingredient?'Imagen de '+ingredient.name:'Elige una imagen';
  artSearch.value='';
  function draw(){
    const grid=artDialog.querySelector('.art-options');
    grid.replaceChildren();
    const query=artKey(artSearch.value);
    for(const [group,items] of artGroups){
      const matches=items.filter(item=>artKey(group+' '+item.name).includes(query));
      if(!matches.length)continue;
      const title=document.createElement('h3');
      title.textContent=group;
      grid.append(title);
      for(const art of matches){
        const option=document.createElement('button');
        option.type='button';
        option.setAttribute('aria-pressed',String(current?.icon===art.icon));
        const img=new Image(42,42);
        img.alt='';img.src=art.icon;
        option.append(img,art.name);
        option.onclick=()=>{
          if(ingredient){
            ingredient.icon=art.icon;
            ingredient.imageSelected=true;
            button.querySelector('img').src=art.icon;
            renderAdminFeaturedList();
          }else previewArt(art);
          artDialog.close();
        };
        grid.append(option);
      }
    }
    if(!grid.childElementCount)grid.textContent='Sin resultados. Prueba otro nombre.';
    grid.scrollTop=0;
  }
  artSearch.oninput=draw;
  draw();
  artDialog.showModal();
}
artButton.onclick=()=>openArt(null,artButton);
artDialog.querySelector('.art-close').onclick=()=>artDialog.close();

function renderAdminIngredientsToggles() {
  const allIngs = getAllAdminIngredients();
  const customIds = new Set(ADMIN_CUSTOM_INGS.map(c => c.id));
  const cats = ["Proteínas", "Fruta", "Otros"];
  document.getElementById("admin-ingredients-toggles").innerHTML = cats.map(cat => {
    const items = allIngs.filter(i => normalizeAdminCat(i.category) === cat);
    return `
      <div class="p-4 rounded-2xl bg-[#F5F5F7] space-y-2">
        <h3 class="text-xs font-bold uppercase tracking-wider text-[#6E6E73]">${FornoArt.esc(cat)} (${items.length})</h3>
        <div class="space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
          ${items.map(ing => {
            const enabled = !ADMIN_DISABLED_INGS.has(ing.id);
            const isCustom = customIds.has(ing.id);
            const image = '<img src="'+FornoArt.esc(FornoArt.icon(ing))+'" alt="" width="28" height="28" class="shrink-0">';
            return `
              <div class="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-xl text-xs">
                ${isCustom ? `<button type="button" class="art-edit" aria-haspopup="dialog" aria-label="Cambiar imagen de ${FornoArt.esc(ing.name)}" data-panel="image" data-key="${FornoArt.esc(ing.id)}">${image}</button>` : image}
                <label for="stock-${FornoArt.esc(ing.id)}" class="flex items-center gap-2 min-w-0 flex-1 cursor-pointer">
                  <span class="font-semibold truncate ${enabled ? '' : 'line-through text-[#6E6E73]'}">${FornoArt.esc(ing.name)}</span>
                  <span class="text-[10px] text-[#6E6E73] shrink-0">+${Number(ing.price || 0).toFixed(2).replace('.', ',')}€</span>
                </label>
                <div class="flex items-center gap-2 shrink-0">
                  ${isCustom ? `<button type="button" data-panel="remove" data-key="${FornoArt.esc(ing.id)}" class="text-[10px] text-red-600 font-bold">✕</button>` : ''}
                  <input type="checkbox" ${enabled ? 'checked' : ''} id="stock-${FornoArt.esc(ing.id)}" data-ingredient="${FornoArt.esc(ing.id)}" class="w-4 h-4 shrink-0" />
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }).join("");
}

function addCustomIngredient(e) {
  e.preventDefault();
  const name = document.getElementById("new-ing-name").value.trim();
  const category = document.getElementById("new-ing-cat").value;
  const price = parseFloat(document.getElementById("new-ing-price").value) || 0.80;
  if (!name) return;
  const slug = "custom_" + name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "_");
  if(getAllAdminIngredients().some(item=>item.id===slug))return alert("Ya existe ese ingrediente. Pulsa su imagen para cambiarla.");
  if(!chosenArt)return openArt(null,artButton);
  ADMIN_CUSTOM_INGS.push({
    id: slug,
    name,
    category,
    tier: price >= 1.5 ? "premium" : "basico",
    price,
    piecesPerDose: 7,
    momento: "pre-horno",
    tags: category === "Fruta" ? ["Vegetariano", "Vegano"] : [],
    allergens: [],
    icon: chosenArt.icon,
    imageSelected: true,
    color: "#F29B26"
  });
  artName.value = "";
  previewArt(null);
  renderAdminIngredientsToggles();
}

function removeCustomIngredient(id) {
  ADMIN_CUSTOM_INGS = ADMIN_CUSTOM_INGS.filter(i => i.id !== id);
  ADMIN_DISABLED_INGS.delete(id);
  renderAdminIngredientsToggles();
}

function toggleAdminIng(id, isEnabled) {
  if (isEnabled) ADMIN_DISABLED_INGS.delete(id);
  else ADMIN_DISABLED_INGS.add(id);
  renderAdminIngredientsToggles();
}

function renderAdminFeaturedList() {
  FornoEditor(document.getElementById('admin-featured-list'), ADMIN_FEATURED_PIZZAS,
    getAllAdminIngredients, saveMenuSettings, () => ADMIN_DISABLED_INGS);
}

async function saveMenuSettings() {
  if (!menuLoaded) return alert('Vuelve a cargar la carta antes de guardar.');
  const res = await fetch("/api/menu-settings", {
    method: "PUT",
    headers: apiHeaders(),
    body: JSON.stringify({
      disabled_ingredients: [...ADMIN_DISABLED_INGS],
      custom_ingredients: ADMIN_CUSTOM_INGS,
      featured_pizzas: ADMIN_FEATURED_PIZZAS
    })
  }).catch(() => null);
  if(!res) return alert("No se pudo comprobar el guardado. Conserva los cambios y revisa la conexión.");
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) return alert(data.error || "Error guardando la carta.");
  alert("✅ Carta y pizzas destacadas guardadas. Ya están activas en la web.");
}

// Los datos de los pedidos nunca forman parte de código ejecutable.
const forms = {handleAdminLogin, generateTokens, saveDate, addCustomIngredient};
for (const form of document.querySelectorAll('form[data-submit]')) {
  form.addEventListener('submit', forms[form.dataset.submit]);
}
document.addEventListener('change', ({target}) => {
  if (target.dataset.ingredient) toggleAdminIng(target.dataset.ingredient, target.checked);
  if (target.dataset.filter === 'renderOrdersBySlot') renderOrdersBySlot();
  if (target.dataset.filter === 'renderPrepSummary') renderPrepSummary();
});
document.addEventListener('click', event => {
  const button = event.target.closest('button[data-panel]');
  if (!button) return;
  const {panel, key, open} = button.dataset;
  switch (panel) {
    case 'tab': return switchTab(key);
    case 'logoutAdmin': return logoutAdmin();
    case 'print': return window.print();
    case 'loadDates': return loadDates();
    case 'loadOrders': return loadOrders();
    case 'loadTokens': return loadTokens();
    case 'loadAdminMenuSettings': return loadAdminMenuSettings();
    case 'saveMenuSettings': return saveMenuSettings();
    case 'validate': case 'deliver': case 'cancel': return orderAction(key,panel);
    case 'preview': return renderQRCards([listedTokens[key]]);
    case 'link': return copyText(PUBLIC_SITE_URL.replace(/\/$/,'') + '/?codigo=' + encodeURIComponent(listedTokens[key].code));
    case 'active': case 'revoked': return setTokenStatus(listedTokens[key].code,panel);
    case 'toggleDate': return toggleDate(Number(key),Number(open));
    case 'deleteDate': return deleteDate(Number(key));
    case 'image': return openArt(ADMIN_CUSTOM_INGS.find(ing=>ing.id===key),button);
    case 'remove': return removeCustomIngredient(key);
  }
});
