const CFG = window.IFJ_CONFIG || {};
const MENU = window.IFJ_MENU;
let supabaseClient;

if (CFG.SHOW_PRICES === false) document.querySelectorAll(".price-ui").forEach(el => el.classList.add("hidden"));

let state = {
  mode: 'classics', selectedClassicId: 'margherita', dough: 'gluten', base: 'tomato',
  baseMenuOpen: true,
  cheeseDoses: 1, customToppings: {}, renderedPieces: [], isBaked: false,
  dietFilter: 'all', cart: [],
  customPizzasEnabled: false, disabledIngredients: new Set(),
  featuredPizzas: [...MENU.CLASSICS],
  invite: { code: null, valid: false, maxPizzas: 4 },
  user: null, availableDates: [], lastCreatedOrder: null, activeManage: null
};

const getActiveFeatured = () => state.featuredPizzas.filter(p => p.active !== false);

const pizzaCount = () => state.cart.filter(it=>!it.extra).length;
const invitationTotal = () => IFJ_EXTRAS.quote(state.cart,state.invite.discountPercent||0,
  /^FJ-(WINE|DESSERT|PIZZA|ORDER)-/.exec(state.invite.code||'')?.[1].toLowerCase()).total;
const pedido = iniciarRecogida(state, pizzaCount);

const formatEuro = v => Number(v).toFixed(2).replace('.', ',') + ' €';
const getTotalExtraDoses = () => Object.values(state.customToppings).reduce((s, v) => s + v, 0);
const getBaseObj = id => MENU.BASES.find(b => b.id === id) || MENU.BASES[0];
const getIngObj = id => MENU.INGREDIENTS.find(i => i.id === id);

document.getElementById('gf-price-tag').textContent = `+${formatEuro(MENU.PRICES.glutenFreeExtra)}`;

function calculateCurrentPrice() {
  const doughExtra = state.dough === 'nogluten' ? MENU.PRICES.glutenFreeExtra : 0;
  if (state.mode === 'classics') {
    const list = getActiveFeatured(); const c = list.find(x => x.id === state.selectedClassicId) || list[0] || MENU.CLASSICS[0];
    return c.price + doughExtra;
  }
  const bObj = getBaseObj(state.base);
  let total = MENU.PRICES.customBasePizza + doughExtra + (bObj.price || 0) + (state.cheeseDoses === 2 ? MENU.PRICES.extraCheeseDose : 0);
  for (const [id, d] of Object.entries(state.customToppings)) {
    const ing = getIngObj(id);
    if (ing && d > 0) total += ing.price * d;
  }
  return total;
}

// ---- VISUAL PIZZA ----
function renderCheeseLayer() {
  const c = document.getElementById('pizza-cheese');
  if (state.cheeseDoses === 0) { c.innerHTML = ''; return; }
  // Mozzarella Fior di Latte en tiras (no lonchas redondas)
  const baseStrips = [
    {x:22,y:28,w:18,h:4.2,r:-28},{x:46,y:20,w:20,h:4.2,r:18},{x:66,y:32,w:17,h:4.0,r:52},
    {x:18,y:50,w:19,h:4.2,r:15},{x:42,y:44,w:21,h:4.4,r:-16},{x:64,y:54,w:18,h:4.2,r:-34},
    {x:28,y:68,w:19,h:4.2,r:26},{x:50,y:74,w:20,h:4.2,r:-12},{x:34,y:34,w:16,h:3.8,r:48},
    {x:58,y:40,w:17,h:4.0,r:-42},{x:38,y:60,w:18,h:4.0,r:62},{x:66,y:68,w:16,h:3.8,r:22},
    {x:24,y:40,w:15,h:3.8,r:-55},{x:54,y:62,w:17,h:4.0,r:-24}
  ];
  const extraStrips = [
    {x:30,y:20,w:18,h:4.2,r:32},{x:58,y:24,w:17,h:4.0,r:-22},{x:72,y:44,w:17,h:4.2,r:75},
    {x:16,y:60,w:16,h:4.0,r:-38},{x:48,y:34,w:19,h:4.2,r:8},{x:32,y:52,w:18,h:4.2,r:-48},
    {x:60,y:74,w:17,h:4.0,r:40},{x:40,y:78,w:18,h:4.0,r:-20},{x:22,y:74,w:15,h:3.8,r:-15},
    {x:46,y:52,w:19,h:4.2,r:36},{x:68,y:24,w:15,h:3.8,r:-60},{x:26,y:30,w:16,h:4.0,r:68}
  ];
  const strips = state.cheeseDoses === 1 ? baseStrips : [...baseStrips, ...extraStrips];
  const fill = state.isBaked ? '#FFEFC2' : '#FFFDF7';
  const stroke = state.isBaked ? '#E5C687' : '#EFE6D5';
  c.innerHTML = `<svg viewBox="0 0 100 100" class="w-full h-full">${strips.map(s =>
    `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="${s.h/2}" fill="${fill}" stroke="${stroke}" stroke-width="0.6" opacity="0.95" transform="rotate(${s.r} ${s.x + s.w/2} ${s.y + s.h/2})"/>`
  ).join('')}</svg>`;
}

function generateWavePositions(count, existing) {
  if (count === 1) {
    return [{ x: 50, y: 50, rot: 0 }];
  }
  const pos = [];
  for (let i = 0; i < count; i++) {
    let best = null, bestD = -1;
    for (let a = 0; a < 30; a++) {
      const ang = Math.random() * Math.PI * 2, rad = 10 + Math.sqrt(Math.random()) * 33;
      const x = 50 + Math.cos(ang) * rad, y = 50 + Math.sin(ang) * rad;
      let minD = 999;
      [...existing, ...pos].forEach(p => { minD = Math.min(minD, Math.hypot(p.x - x, p.y - y)); });
      if (minD > bestD) { bestD = minD; best = { x, y, rot: Math.floor(Math.random() * 360) }; }
      if (minD > 13) break;
    }
    pos.push(best);
  }
  return pos;
}

// Cada pieza conserva su posición y su animación al tocar otro ingrediente.
const toppingNodes = new Map();
function renderToppingsDOM() {
  const container = document.getElementById('pizza-toppings');
  const current = new Set(state.renderedPieces);
  for (const [piece, node] of toppingNodes) {
    if (current.has(piece)) continue;
    node.remove();
    toppingNodes.delete(piece);
  }
  state.renderedPieces.forEach((piece, idx) => {
    if (toppingNodes.has(piece)) return;
    const ing = getIngObj(piece.id);
    if (!ing) return;
    const el = document.createElement('div');
    el.className = 'topping-piece';
    el.style.left = piece.x + '%'; el.style.top = piece.y + '%';
    el.style.setProperty('--rot', piece.rot + 'deg');
    el.style.animationDelay = (idx % 7) * 22 + 'ms';
    // Tamaño proporcional según ración: 1 grande (burrata), 11 pequeños (aceitunas/guanciale), 7 estándar
    const sizePx = ing.piecesPerDose === 1 ? 64 : (ing.piecesPerDose >= 11 ? 18 : (ing.vip ? 28 : 25));
    el.innerHTML = `<img src="${FornoArt.esc(ing.icon)}" alt="" width="${sizePx}" height="${sizePx}" style="width:${sizePx}px;height:${sizePx}px;display:block;pointer-events:none;${ing.vip ? 'filter:drop-shadow(0 0 6px rgba(255,215,0,0.95));' : ''}" />`;
    container.appendChild(el);
    toppingNodes.set(piece, el);
  });
}

function showFloatBadge(text, isGold = false) {
  const stage = document.getElementById('pizza-stage');
  const b = document.createElement('div');
  b.className = 'float-badge';
  if (isGold) { b.style.background = 'linear-gradient(135deg,#D4AF37,#AA8018)'; b.style.color = 'var(--carbon)'; }
  b.textContent = text; b.style.left = '50%'; b.style.top = '36%';
  stage.appendChild(b); setTimeout(() => b.remove(), 950);
}

// ---- ALLERGENS AUTO SUMMARY ----
function updatePizzaAllergensSummary() {
  const set = new Set();
  if (state.dough === 'gluten') set.add('gluten');
  const bObj = getBaseObj(state.base);
  (bObj.allergens || []).forEach(a => set.add(a));
  if (state.cheeseDoses > 0) set.add('lacteos');

  if (state.mode === 'classics') {
    const list = getActiveFeatured(); const c = list.find(x => x.id === state.selectedClassicId) || list[0] || MENU.CLASSICS[0];
    (c.extraAllergens || []).forEach(a => set.add(a));
    for (const id of Object.keys(c.toppings || {})) {
      const ing = getIngObj(id);
      if (ing) (ing.allergens || []).forEach(a => set.add(a));
    }
  } else {
    for (const [id, d] of Object.entries(state.customToppings)) {
      if (d > 0) {
        const ing = getIngObj(id);
        if (ing) (ing.allergens || []).forEach(a => set.add(a));
      }
    }
  }

  const el = document.getElementById('pizza-allergens-summary');
  if (!el) return;
  if (set.size === 0) {
    el.innerHTML = `<span class="px-2 py-0.5 rounded-full bg-green-100 text-green-800 font-semibold">Consulta con Jaume si tienes alguna alergia.</span>`;
  } else {
    el.innerHTML = [...set].map(aid => {
      const meta = MENU.EU_ALLERGENS.find(x => x.id === aid);
      return `<span class="px-2 py-0.5 rounded-full bg-white border border-black/10 font-semibold text-[var(--carbon)]">${FornoArt.esc(meta ? meta.short : aid)}</span>`;
    }).join('');
  }
}

function openAllergenModal(ingId, e) {
  if (e) e.stopPropagation();
  if (!CFG.alergenosVerificados) return;
  const ing = getIngObj(ingId);
  if (!ing) return;
  document.getElementById('alg-modal-title').textContent = ing.name;
  document.getElementById('alg-modal-moment').textContent = ing.momento === 'post-horno'
    ? 'Se añade al salir del horno · ' + ing.category
    : 'Se hornea a 450 °C · ' + ing.category;

  const present = new Set(ing.allergens || []);
  document.getElementById('alg-modal-grid').innerHTML = MENU.EU_ALLERGENS.map(a => {
    const has = present.has(a.id);
    return `<div class="px-2.5 py-1.5 rounded-xl flex items-center justify-between ${has ? 'bg-red-100 text-red-900 font-bold' : 'bg-[var(--crema-horneada)] text-[var(--corteza)]'}">
      <span>${a.short}</span><span>${has ? 'Sí' : 'No'}</span>
    </div>`;
  }).join('');
  document.getElementById('allergen-modal').classList.remove('hidden');
}
function closeAllergenModal() { document.getElementById('allergen-modal').classList.add('hidden'); }

// ---- CONTROLS ----
function openPizzaPanel(mode) {
  if (mode === 'custom' && !state.customPizzasEnabled) return showToast('Elige una pizza de la carta.');
  cancelCartEdit();
  switchMode(mode);
  const panel = document.getElementById('panel-' + mode);
  panel.tabIndex = -1;
  panel.focus({preventScroll:true});
  panel.style.scrollMarginTop = (document.querySelector('.forno-header').offsetHeight + 10) + 'px';
  panel.scrollIntoView({block:'start', behavior:'instant'});
}

function switchMode(mode, classicId = state.selectedClassicId) {
  if (mode === 'custom' && !state.customPizzasEnabled) return;
  state.mode = mode; state.isBaked = false;
  document.getElementById('pizza-crust').classList.remove('baked');
  const isC = mode === 'classics';
  document.getElementById('panel-classics').classList.toggle('hidden', !isC);
  document.getElementById('panel-custom').classList.toggle('hidden', isC);
  document.getElementById('custom-hud-counter').classList.toggle('hidden', isC);
  if (isC) selectClassic(classicId); else syncCustomPizzaVisuals();
}

function setDough(t) {
  state.dough = t;
  document.getElementById('pizza-crust').classList.toggle('gluten-free', t === 'nogluten');
  document.getElementById('gluten-free-warning').classList.toggle('hidden', t !== 'nogluten');
  document.getElementById('dough-gluten').className = t === 'gluten' ? 'tap-btn text-left p-3 rounded-2xl border-2 border-[var(--carbon)] bg-[var(--carbon)]/[0.03] flex items-center gap-2.5' : 'tap-btn text-left p-3 rounded-2xl border-2 border-transparent bg-[var(--crema-horneada)] flex items-center gap-2.5';
  document.getElementById('dough-nogluten').className = t === 'nogluten' ? 'tap-btn text-left p-3 rounded-2xl border-2 border-[var(--carbon)] bg-[var(--carbon)]/[0.03] flex items-center gap-2.5' : 'tap-btn text-left p-3 rounded-2xl border-2 border-transparent bg-[var(--crema-horneada)] flex items-center gap-2.5';
  updateSummaryUI();
}

function selectClassic(id) {
  state.selectedClassicId = id;
  const c = getActiveFeatured().find(x => x.id === id) || MENU.CLASSICS.find(x => x.id === id);
  if (!c) return;
  state.base = c.base; state.cheeseDoses = c.cheese;
  document.getElementById('pizza-sauce').style.backgroundColor = getBaseObj(c.base).color;
  renderCheeseLayer();
  state.renderedPieces = [];
  for (const [ingId, doses] of Object.entries(c.toppings || {})) {
    const ing = getIngObj(ingId);
    if (!ing) continue;
    for (let d = 1; d <= doses; d++) {
      generateWavePositions(ing.piecesPerDose, state.renderedPieces).forEach(pt => state.renderedPieces.push({ id: ingId, doseIndex: d, ...pt }));
    }
  }
  renderToppingsDOM();
  for (const card of document.getElementById('classics-list').children) {
    const selected = card.dataset.classic === id;
    card.classList.toggle('ring-2', selected);
    card.classList.toggle('ring-[var(--carbon)]', selected);
  }
  updateSummaryUI();
}

function setBase(bId, collapse = true) {
  state.base = bId;
  const bObj = getBaseObj(bId);
  document.getElementById('pizza-sauce').style.backgroundColor = bObj.color;
  const dot = document.getElementById('base-selected-dot');
  const lbl = document.getElementById('base-selected-label');
  if (dot) dot.style.background = bObj.color;
  if (lbl) lbl.textContent = bObj.name;
  if (collapse) {
    state.baseMenuOpen = false;
    syncBaseAccordionUI();
  }
  renderBasesGrid(); updateSummaryUI();
}

function toggleBaseMenu() {
  state.baseMenuOpen = !state.baseMenuOpen;
  syncBaseAccordionUI();
}

function syncBaseAccordionUI() {
  const wrap = document.getElementById('bases-grid-wrapper');
  const pill = document.getElementById('base-toggle-pill');
  const btn = document.getElementById('base-accordion-btn');
  if (wrap) wrap.classList.toggle('hidden', !state.baseMenuOpen);
  if (pill) pill.textContent = state.baseMenuOpen ? 'Ocultar ▴' : 'Cambiar ▾';
  if (btn) btn.setAttribute('aria-expanded', state.baseMenuOpen ? 'true' : 'false');
}

function renderStageIngredientsList() {
  const box = document.getElementById('stage-ingredients-list');
  if (!box) return;
  const bObj = getBaseObj(state.base);
  const rows = [];

  rows.push(`<div class="flex items-center gap-1.5 px-2 py-1 rounded-xl bg-[var(--crema-horneada)] text-[var(--carbon)] font-bold">
    <span class="w-2.5 h-2.5 rounded-full border border-[var(--carbon)] shrink-0" style="background:${bObj.color};"></span>
    <span class="truncate">${bObj.name}</span>
  </div>`);

  if (state.cheeseDoses > 0) {
    rows.push(`<div class="flex items-center justify-between gap-1 px-2 py-1 rounded-xl bg-[var(--crema-horneada)]/75 text-[var(--carbon)]">
      <span class="truncate font-semibold">Mozzarella</span>
      <span class="text-[10px] font-bold text-[var(--corteza)]">${state.cheeseDoses}x</span>
    </div>`);
  }

  const activeToppings = state.mode === 'classics'
    ? ((getActiveFeatured().find(x => x.id === state.selectedClassicId) || getActiveFeatured()[0] || MENU.CLASSICS[0]).toppings || {})
    : state.customToppings;

  const entries = Object.entries(activeToppings).filter(([, d]) => d > 0);
  if (entries.length === 0 && state.mode === 'custom') {
    rows.push(`<div class="text-[10px] text-[var(--corteza)] px-1 pt-0.5 leading-snug">Toca ingredientes abajo para añadirlos aquí.</div>`);
  } else {
    entries.forEach(([id, d]) => {
      const ing = getIngObj(id);
      if (!ing) return;
      const removeBtn = state.mode === 'custom'
        ? `<button onclick="removeIngredientDose('${id}', event)" aria-label="Quitar ${FornoArt.esc(ing.name)}" class="ml-1 w-4 h-4 rounded-full bg-[var(--carbon)] text-[var(--crema)] text-[10px] flex items-center justify-center shrink-0">✕</button>`
        : '';
      rows.push(`<div class="flex items-center justify-between gap-1 px-2 py-1 rounded-xl bg-white border border-[var(--corteza)]/25 text-[var(--carbon)]">
        <div class="flex items-center gap-1.5 min-w-0">
          <img src="${FornoArt.esc(ing.icon)}" alt="" width="16" height="16" class="w-4 h-4 shrink-0" />
          <span class="truncate font-semibold">${FornoArt.esc(ing.name)}</span>
        </div>
        <div class="flex items-center shrink-0">
          <span class="text-[10px] font-bold text-[var(--corteza)]">${d}x</span>
          ${removeBtn}
        </div>
      </div>`);
    });
  }

  box.innerHTML = rows.join('');
}

function changeCheese(delta) {
  state.cheeseDoses = Math.max(0, Math.min(2, state.cheeseDoses + delta));
  document.getElementById('cheese-dose-label').textContent = state.cheeseDoses + 'x';
  renderCheeseLayer(); updateSummaryUI();
}

function toggleDietFilter(tag) {
  state.dietFilter = tag;
  ['all', 'Vegetariano', 'Vegano', 'Picante'].forEach(k => {
    const btn = document.getElementById(`flt-${k}`);
    if (btn) btn.className = k === tag
      ? 'tap-btn px-3 py-1 rounded-full text-xs font-bold bg-[var(--carbon)] text-white'
      : 'tap-btn px-3 py-1 rounded-full text-xs font-semibold bg-[var(--crema-horneada)] text-[var(--carbon)]';
  });
  renderIngredientsByCategory();
}

function addIngredientDose(ingId) {
  if (!state.customPizzasEnabled) return;
  if (state.mode !== 'custom') switchMode('custom');
  const ing = getIngObj(ingId);
  const cur = state.customToppings[ingId] || 0;
  if (cur >= MENU.PRICES.maxDosesPerIngredient) return showFloatBadge(`Máx. 2 de ${ing.name}`);
  if (getTotalExtraDoses() >= MENU.PRICES.maxTotalExtraDoses) return showFloatBadge('Límite de 5 dosis');
  state.customToppings[ingId] = cur + 1;
  trackFunnelStep('add_ingredient', { ingredient: ingId });
  generateWavePositions(ing.piecesPerDose, state.renderedPieces).forEach(pt => state.renderedPieces.push({ id: ingId, doseIndex: cur + 1, ...pt }));
  renderToppingsDOM(); syncIngredientCards(); updateSummaryUI();
  showFloatBadge(ing.vip ? `Piña Oro (${formatEuro(ing.price)})` : `+${ing.name}`, ing.vip);
}

function removeIngredientDose(ingId, e) {
  if (e) e.stopPropagation();
  const cur = state.customToppings[ingId] || 0;
  if (cur <= 0) return;
  state.renderedPieces = state.renderedPieces.filter(p => !(p.id === ingId && p.doseIndex === cur));
  if (cur === 1) delete state.customToppings[ingId]; else state.customToppings[ingId] = cur - 1;
  renderToppingsDOM(); syncIngredientCards(); updateSummaryUI();
}

function resetCustomPizza() {
  state.customToppings = {}; state.renderedPieces = []; state.cheeseDoses = 1; state.base = 'tomato';
  syncCustomPizzaVisuals();
}

function syncCustomPizzaVisuals() {
  if (!document.getElementById('jaume-presets-grid').childElementCount) renderJaumePresets();
  const bObj = getBaseObj(state.base);
  document.getElementById('pizza-sauce').style.backgroundColor = bObj.color;
  const dot = document.getElementById('base-selected-dot');
  const lbl = document.getElementById('base-selected-label');
  if (dot) dot.style.background = bObj.color;
  if (lbl) lbl.textContent = bObj.name;
  syncBaseAccordionUI();
  document.getElementById('cheese-dose-label').textContent = state.cheeseDoses + 'x';
  renderBasesGrid(); renderCheeseLayer();
  state.renderedPieces = [];
  for (const [ingId, doses] of Object.entries(state.customToppings)) {
    const ing = getIngObj(ingId);
    if (!ing) continue;
    for (let d = 1; d <= doses; d++) {
      generateWavePositions(ing.piecesPerDose, state.renderedPieces).forEach(pt => state.renderedPieces.push({ id: ingId, doseIndex: d, ...pt }));
    }
  }
  renderToppingsDOM(); renderIngredientsByCategory(); updateSummaryUI();
}

let draggedIngId = null;
function handleDragStart(e, id) { draggedIngId = id; e.dataTransfer.setData('text/plain', id); }
function handleDragOver(e) { e.preventDefault(); }
function handleDrop(e) { e.preventDefault(); const id = e.dataTransfer.getData('text/plain') || draggedIngId; if (id) addIngredientDose(id); }

function bakePizza() {
  const stage = document.getElementById('pizza-stage');
  stage.classList.remove('baking'); void stage.offsetWidth; stage.classList.add('baking');
  state.isBaked = true;
  setTimeout(() => { document.getElementById('pizza-crust').classList.add('baked'); renderCheeseLayer(); showFloatBadge('🔥 Horneada 450°C'); }, 550);
}

// ---- RENDERERS ----
function renderDietTags(tags) {
  const colors = { Vegetariano: 'bg-green-100 text-green-800', Vegano: 'bg-emerald-100 text-emerald-900', Picante: 'bg-red-100 text-red-800' };
  return (tags || []).map(t => `<span class="text-[9px] font-bold px-1.5 py-0.5 rounded-full ${colors[t] || 'bg-gray-100'}">${FornoArt.esc(t)}</span>`).join('');
}

function addClassicDirect(id) {
  cancelCartEdit();
  if (state.customPizzasEnabled) switchMode('classics', id);
  else state.selectedClassicId = id;
  addCurrentPizzaToCart();
}
function renderClassicsList() {
  document.getElementById('classics-list').innerHTML = getActiveFeatured().map(c => `
    <div data-classic="${c.id}" onclick="selectClassic('${c.id}')" class="tap-btn apple-card p-3 cursor-pointer ${c.id === state.selectedClassicId ? 'ring-2 ring-[var(--carbon)]' : ''}">
      <div class="flex items-center justify-between gap-3">
        <img src="${miniaturaForno(c)}" alt="Ilustración cenital de pizza ${FornoArt.esc(c.name)}" width="54" height="54" loading="lazy" class="w-13 h-13 shrink-0" />
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="font-bold text-sm leading-tight">${FornoArt.esc(c.name)}</span>
            ${c.badge ? `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-pink-100 text-pink-800">${FornoArt.esc(c.badge)}</span>` : ''}
            ${renderDietTags(c.tags)}
          </div>
          <div class="text-xs text-[var(--corteza)] mt-0.5 leading-snug">${FornoArt.esc(c.desc)}</div><button type="button" class="min-h-[44px] underline font-bold" onclick="event.stopPropagation();addClassicDirect('${c.id}')">Añadir al pedido</button>
        </div>
        <div class="font-bold text-sm shrink-0 price-ui">${formatEuro(c.price)}</div>
      </div>
    </div>
  `).join('');
}

function renderMenu() {
  pedido.carta();
  const schema = document.querySelector('script[type="application/ld+json"]');
  const restaurant = JSON.parse(schema.textContent);
  if (CFG.direccion) restaurant.address = CFG.direccion;
  if (CFG.horarios) restaurant.openingHours = CFG.horarios;
  restaurant.hasMenu.hasMenuSection[0].hasMenuItem = getActiveFeatured().map(pizza => ({
    '@type':'MenuItem', name:pizza.name, description:pizza.desc,
    ...(CFG.SHOW_PRICES !== false && {offers:{'@type':'Offer',price:pizza.price,priceCurrency:'EUR'}})
  }));
  schema.textContent = JSON.stringify(restaurant);
}

function renderBasesGrid() {
  document.getElementById('bases-grid').innerHTML = MENU.BASES.map(b => `
    <button onclick="setBase('${b.id}')" class="tap-btn text-left p-2.5 rounded-2xl border-2 ${state.base === b.id ? 'border-[var(--carbon)] bg-[var(--carbon)]/[0.04]' : 'border-transparent bg-[var(--crema-horneada)]'}">
      <div class="flex items-center gap-2">
        <span class="w-4 h-4 rounded-full border border-black/15 shrink-0" style="background:${b.color};"></span>
        <span class="text-xs font-bold leading-tight truncate">${b.name}</span>
      </div>
      <div class="flex items-center justify-between mt-1">
        <div class="flex gap-1">${renderDietTags(b.tags)}</div>
        <span class="text-[10px] font-semibold text-[var(--corteza)] price-ui">${b.price > 0 ? '+' + formatEuro(b.price) : 'Incluida'}</span>
      </div>
    </button>
  `).join('');
}

function syncIngredientCards() {
  const full = getTotalExtraDoses() >= MENU.PRICES.maxTotalExtraDoses;
  for (const card of document.querySelectorAll('#ingredients-categories-container [data-ingredient]')) {
    const doses = state.customToppings[card.dataset.ingredient] || 0;
    const maxed = full || doses >= MENU.PRICES.maxDosesPerIngredient;
    const draggable = !maxed;
    if (card.draggable !== draggable) card.draggable = draggable;
    card.classList.toggle('opacity-45', full && !doses);
    if (card.dataset.doses === String(doses)) continue;
    card.dataset.doses = doses;
    card.classList.toggle('ring-2', doses > 0);
    card.classList.toggle('ring-[var(--carbon)]', doses > 0);
    card.querySelector('[data-plus]').classList.toggle('hidden', doses > 0);
    const counter = card.querySelector('[data-counter]');
    counter.classList.toggle('hidden', !doses);
    counter.firstElementChild.textContent = doses + '/' + MENU.PRICES.maxDosesPerIngredient;
  }
}

function renderIngredientsByCategory() {
  const filtered = MENU.INGREDIENTS.filter(ing =>
    !state.disabledIngredients.has(ing.id) &&
    (state.dietFilter === 'all' || (ing.tags || []).includes(state.dietFilter))
  );

  const categoryOrder = ['Proteínas', 'Fruta', 'Otros'];
  const extraCats = [...new Set(filtered.map(i => i.category))].filter(c => !categoryOrder.includes(c));
  const categories = [...categoryOrder, ...extraCats].filter(cat => filtered.some(i => i.category === cat));
  const container = document.getElementById('ingredients-categories-container');
  if (!categories.length) {
    container.innerHTML = `<p class="text-xs text-[var(--corteza)]">No hay ingredientes con este filtro.</p>`;
    return;
  }

  container.innerHTML = categories.map(cat => {
    const items = filtered.filter(i => i.category === cat);
    return `
      <div>
        <div class="text-[11px] font-bold uppercase tracking-wider text-[var(--corteza)] mb-2">${cat}</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          ${items.map(ing => `
              <div data-ingredient="${ing.id}" ondragstart="handleDragStart(event,'${ing.id}')" onclick="addIngredientDose('${ing.id}')"
                   class="tap-btn p-2.5 rounded-2xl cursor-pointer ${ing.vip ? 'vip-gold-card sm:col-span-2' : 'bg-[var(--crema-horneada)]'}">
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-2 min-w-0">
                    <img src="${FornoArt.esc(ing.icon)}" alt="Icono cartoon de ${FornoArt.esc(ing.name)}" width="30" height="30" loading="lazy" class="w-7 h-7 shrink-0" />
                    <div class="min-w-0">
                      <div class="flex items-center gap-1 flex-wrap">
                        <span class="text-xs font-bold leading-tight">${FornoArt.esc(ing.name)}</span>
                        ${ing.momento === 'post-horno' ? `<span class="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-orange-100 text-orange-800">Al salir del horno</span>` : ''}
                      </div>
                      <div class="flex items-center gap-1.5 mt-0.5 flex-wrap">
                        <span class="text-[11px] font-semibold text-[var(--corteza)] price-ui">+${formatEuro(ing.price)}</span>
                        ${renderDietTags(ing.tags)}
                      </div>
                    </div>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    ${CFG.alergenosVerificados ? `<button onclick="openAllergenModal('${ing.id}', event)" title="Ver 14 alérgenos" class="w-6 h-6 rounded-full bg-white text-[var(--corteza)] text-[11px] font-bold">ⓘ</button>` : ''}
                    <div data-counter class="hidden flex items-center gap-1 bg-[var(--carbon)] text-white px-2 py-1 rounded-full text-[11px] font-bold"><span></span><button aria-label="Quitar una dosis de ${FornoArt.esc(ing.name)}" onclick="removeIngredientDose('${ing.id}',event)" class="w-4 h-4 rounded-full bg-white/25">✕</button></div>
                    <span data-plus class="w-6 h-6 rounded-full bg-white flex items-center justify-center text-xs font-bold">+</span>
                  </div>
                </div>
              </div>
            `).join('')}
        </div>
      </div>
    `;
  }).join('');
  syncIngredientCards();
}

function updateSummaryUI() {
  const p = formatEuro(calculateCurrentPrice());
  document.getElementById('stage-pizza-price').textContent = p;
  const tot = getTotalExtraDoses();
  document.getElementById('hud-count-val').textContent = tot;

  document.getElementById('dose-counter-badge').textContent = `${tot}/5 dosis`;
  const bar = document.getElementById('dose-progress-bar');
  bar.style.width = `${(tot / 5) * 100}%`;
  bar.className = tot >= 5 ? 'h-full bg-amber-500 rounded-full transition-all duration-300' : 'h-full bg-[var(--tomate)] rounded-full transition-all duration-300';
  document.getElementById('dose-limit-banner').classList.toggle('hidden', tot < 5);

  const hasPine = state.mode === 'custom' && Boolean(state.customToppings['pineapple_vip']);
  document.getElementById('polemic-badge').classList.toggle('hidden', !hasPine);
  document.getElementById('pizza-stage').classList.toggle('golden-aura', hasPine);
  const title = state.mode === 'classics'
    ? ((getActiveFeatured().find(x => x.id === state.selectedClassicId) || getActiveFeatured()[0] || MENU.CLASSICS[0]).name)
    : (hasPine ? 'Pizza Imperial Oro 24k' : (tot === 0 ? 'Base Artesanal' : 'Pizza a Medida'));
  document.getElementById('pizza-rank-badge').textContent = title;
  const sn = document.getElementById('stage-pizza-name'); if (sn) sn.textContent = title;
  renderStageIngredientsList();
  updatePizzaAllergensSummary();
}

function renderJaumePresets() {
  document.getElementById('jaume-presets-grid').innerHTML = MENU.JAUME_PRESETS.map(p => `
    <button onclick="loadJaumePreset('${p.id}')" class="tap-btn text-left p-2.5 rounded-2xl bg-[var(--crema-horneada)]">
      <div class="text-xs font-bold">${p.name}</div>
      <div class="text-[11px] text-[var(--corteza)] leading-snug mt-0.5">${p.desc}</div>
    </button>
  `).join('');
}

function loadJaumePreset(id) {
  if (!state.customPizzasEnabled) return;
  const p = MENU.JAUME_PRESETS.find(x => x.id === id);
  if (!p) return;
  state.base = p.base; state.cheeseDoses = p.cheese; state.customToppings = { ...p.toppings };
  syncCustomPizzaVisuals(); showToast(`Cargada: ${p.name}`);
}

function shareMyPizza() {
  const text = `He creado mi pizza en Il Forno di Jaume (${formatEuro(calculateCurrentPrice())}) con Polémica Imperial 100%.`;
  if (navigator.share) navigator.share({ title: 'Il Forno di Jaume', text, url: window.location.origin }).catch(() => {});
  else if (navigator.clipboard) navigator.clipboard.writeText(`${text} ${window.location.origin}`).then(() => showToast('Enlace copiado'));
}

function dismissTutorial() {
  document.getElementById('quick-tutorial').classList.add('hidden');
  localStorage.setItem('ifj_tutorial_dismissed', '1');
}

// ---- INVITE & AUTH ----
async function validateInviteCode(code) {
  const clean = (code || "").trim().toUpperCase();
  if (!clean) return false;
  try {
    const res = await fetch(`/api/tokens?code=${encodeURIComponent(clean)}`);
    const data = await res.json();
    if (res.ok && data.valid) {
      state.invite = { code: data.code, valid: true, game: data.game || "vicolo", maxPizzas: data.max_pizzas_allowed, reward: data.reward, discountPercent: data.discount_percent || 0 };
      sessionStorage.setItem("ifj_invite_code", data.code);
      updateInviteUI(); showToast(`🎟️ Invitación ${data.code} activa`);
      return true;
    }
  } catch {}
  state.invite = { code: null, valid: false, maxPizzas: 4 };
  updateInviteUI(); return false;
}

function updateInviteUI() {
  document.getElementById('vicolo-jugar').hidden = !state.invite.valid ||
    state.invite.game === 'directo' || params.has('manage');
  const have=document.querySelector('.choose button');
  have.textContent=state.invite.valid?'Código activo ✓':'Ya tengo código';
  document.querySelector('.choose p').textContent=state.invite.valid?'Tu invitación está activada.':'Para reservar necesitas invitación.';
  const pill = document.getElementById("invite-pill-header"), chk = document.getElementById("checkout-token-status");
  chk.closest("button").disabled = state.invite.valid;
  updateCartUI();
  if (state.invite.valid) {
    pill.textContent = "Invitación activada ✓"; pill.className = "text-[11px] font-semibold text-green-700 leading-none";
    chk.textContent = state.invite.reward || "Invitación activada ✓"; chk.className = "font-bold truncate mt-0.5 text-green-700";
  } else {
    pill.textContent = "Tengo invitación"; pill.className = "text-[11px] font-semibold text-amber-700 leading-none";
    chk.textContent = "Sin código"; chk.className = "font-bold truncate mt-0.5 text-amber-700";
  }
}

function openInviteModal() { document.getElementById("invite-code-input").value = state.invite.code || ""; document.getElementById("invite-modal").classList.remove("hidden"); }
function closeInviteModal() { document.getElementById("invite-modal").classList.add("hidden"); }
async function validateInviteFromInput() {
  const ok = await validateInviteCode(document.getElementById("invite-code-input").value);
  const msg = document.getElementById("invite-modal-msg");
  if (ok) closeInviteModal();
  else { msg.textContent = "Código no válido o ya utilizado."; msg.className = "text-xs text-red-600"; }
}

function openAuthModal() {
  const logged = Boolean(state.user);
  document.getElementById("auth-logged-in-view").classList.toggle("hidden", !logged);
  document.getElementById("auth-logged-out-view").classList.toggle("hidden", logged);
  if (logged) document.getElementById("auth-user-email-display").textContent = state.user.email;
  document.getElementById("auth-modal").classList.remove("hidden");
}
function closeAuthModal() { document.getElementById("auth-modal").classList.add("hidden"); }

function getSavedLastOrder(email) {
  try {
    const raw = localStorage.getItem(`ifj_last_order_${email}`);
    if (raw) { const p = JSON.parse(raw); if (Array.isArray(p) && p.length) return { items: p, isExample: false }; }
  } catch {}
  return { isExample: true, items: [{ id: Date.now(), name: 'Margherita Verace', details: 'Masa Con Gluten', price: 10.00, meta: { dough: 'gluten', base: 'tomato', cheese: 1, toppings: { basil: 1 } } }] };
}

function updateUserUI() {
  updateHeaderCta();
  const btn = document.getElementById("user-btn"), chk = document.getElementById("checkout-user-status");
  const repeatBox = document.getElementById("repeat-order-box"), repeatDesc = document.getElementById("repeat-order-desc");
  if (state.user) {
    const lbl = document.getElementById("user-btn-label"); if (lbl) lbl.textContent = state.user.email.split("@")[0]; chk.textContent = state.user.email;
    const nameEl = document.getElementById("checkout-name");
    if (!nameEl.value && state.user.name) nameEl.value = state.user.name;
    repeatBox.classList.remove("hidden");
    const saved = getSavedLastOrder(state.user.email);
    repeatBox.classList.toggle("hidden",saved.isExample);
    repeatDesc.textContent = saved.isExample ? "Ejemplo: 1x Margherita Verace" : `${saved.items.length} producto(s): ${saved.items.map(i => i.name).join(', ')}`;
  } else {
    const lbl = document.getElementById("user-btn-label"); if (lbl) lbl.textContent = "Entrar"; chk.textContent = "Pedir como invitado";
    repeatBox.classList.add("hidden");
  }
}

function repeatLastOrder() {
  if (!state.user) return openAuthModal();
  const saved = getSavedLastOrder(state.user.email);
  if (saved.isExample) return;
  state.cart = saved.items.map((it, idx) => {
    if(it.extra) return {...IFJ_EXTRAS.line(it.extra), id:Date.now()+idx};
    const c = getActiveFeatured().find(c=>c.id===it.meta?.classicId || (!it.meta?.classicId && !it.meta?.toppings && c.name===it.name));
    const m=it.meta;
    if(!m || (!c && (m.classicId || !state.customPizzasEnabled)))return null;
    const price=(c?c.price:MENU.PRICES.customBasePizza+(getBaseObj(m.base).price||0)+(m.cheese===2?MENU.PRICES.extraCheeseDose:0)+Object.entries(m.toppings||{}).reduce((sum,[id,doses])=>sum+(getIngObj(id)?.price||0)*doses,0))+(m.dough==='nogluten'?MENU.PRICES.glutenFreeExtra:0);
    return {...it,price,id:Date.now()+idx,...(c?{name:c.name,meta:{classicId:c.id,dough:m.dough,base:c.base,cheese:c.cheese,toppings:c.toppings||{}}}:{})};
  }).filter(Boolean);
  updateCartUI(); openCart(); showToast(state.cart.length < saved.items.length ? 'Pedido cargado sin pizzas que ya no están disponibles' : 'Último pedido cargado');
}

const authMessage = text => document.getElementById("auth-modal-msg").textContent = text;
const authReturn = location.origin + "/auth/callback/";
async function startLogin(method) {
  const client = await window.ifjAuthReady;
  if (!client) return authMessage("El acceso con cuenta está pendiente de activación. Puedes pedir como invitado.");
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
let farmView=0;
async function refreshFarmLink(session){
  const version=++farmView;
  const link=document.querySelector('.farm-visit'), start=document.getElementById('farm-start');
  const quick=document.getElementById('play-link');
  link.href=quick.href='/fattoria/';
  start.textContent='Entrar en la granja';
  quick.textContent=location.hostname.endsWith('.pages.dev')?'Probar la granja':'Prueba suerte en la granja';
  if(!session?.access_token)return;
  try{
    const res=await fetch('/api/fattoria/game',{headers:{Authorization:'Bearer '+session.access_token},cache:'no-store'});
    if(!res.ok)return;
    const {farm,now}=await res.json();
    if(version!==farmView)return;
    const reward=farm.prizes.find(p=>p.type&&!p.demo&&!p.redeemed&&p.expiresAt>now&&(p.code!==farm.lastBox?.code||farm.lastBox.revealedAt));
    if(reward)link.href=quick.href='/fattoria/#pass';
    start.textContent=quick.textContent=reward?'Tu invitación está lista':'Continuar · Nivel '+farm.level;
  }catch{}
}
async function initAuth() {
  localStorage.removeItem("ifj_user");
  supabaseClient = await window.ifjAuthReady;
  if (!supabaseClient) {
    authMessage("El acceso con cuenta está pendiente de activación. Puedes pedir como invitado.");
    return updateUserUI();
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
    refreshFarmLink(session);
    state.user = user?.email ? {id:user.id, email:user.email, name:user.user_metadata?.full_name || user.email.split("@")[0]} : null;
    updateUserUI();
    if (!document.getElementById("auth-modal").classList.contains("hidden")) openAuthModal();
  });
}

// ---- CART, DATES & SLOT CAPACITY ----
let editingItem=null;
function cancelCartEdit() {
  editingItem = null;
  syncOrderLayout();
  document.getElementById('pizza-action-label').textContent = '+ Añadir a tu pedido';
  document.getElementById('cancel-edit').hidden = true;
}
function editPizza(id) {
  const item=state.cart.find(it=>it.id===id);
  if(!item?.meta)return;
  const classic=getActiveFeatured().find(c=>c.id===item.meta.classicId || c.name===item.name);
  if (!classic && !state.customPizzasEnabled) return showToast('Retira esta pizza personalizada de tu pedido.');
  if (!state.customPizzasEnabled) renderClassicsList();
  closeCart(); openPizzaPanel(classic?'classics':'custom'); setDough(item.meta.dough);
  if(classic)selectClassic(classic.id);
  else {state.base=item.meta.base;state.cheeseDoses=item.meta.cheese;state.customToppings={...item.meta.toppings};syncCustomPizzaVisuals()}
  editingItem=id;
  syncOrderLayout();
  if (!state.customPizzasEnabled) document.getElementById('pizza-editor').scrollIntoView({block:'center'});
  document.getElementById('pizza-action-label').textContent = 'Guardar cambios';
  document.getElementById('cancel-edit').hidden = false;
}
function addCurrentPizzaToCart() {
  if (state.mode === 'custom' && !state.customPizzasEnabled) return showToast('Elige una pizza de la carta.');
  const price = calculateCurrentPrice();
  const doughLabel = state.dough === 'gluten' ? 'Con Gluten' : 'Sin Gluten';
  let name = '', details = '', meta = {};
  if (state.mode === 'classics') {
    const list = getActiveFeatured(); const c = list.find(x => x.id === state.selectedClassicId) || list[0] || MENU.CLASSICS[0];
    name = c.name; details = `Masa ${doughLabel} · ${getBaseObj(c.base).name} · ${c.desc}`;
    meta = { classicId: c.id, dough: state.dough, base: c.base, cheese: c.cheese, toppings: c.toppings || {} };
  } else {
    const bObj = getBaseObj(state.base);
    const extras = Object.entries(state.customToppings).filter(([,d]) => d > 0).map(([id,d]) => `${getIngObj(id).name} (${d}x)`);
    name = state.customToppings['pineapple_vip'] ? 'Pizza Imperial Oro 24k' : 'Pizza a Medida';
    details = `Masa ${doughLabel} · ${bObj.name} · Queso ${state.cheeseDoses}x` + (extras.length ? ` · ${extras.join(', ')}` : '');
    meta = { dough: state.dough, base: state.base, cheese: state.cheeseDoses, toppings: { ...state.customToppings } };
  }
  const index=state.cart.findIndex(it=>it.id===editingItem);
  if(index<0)state.cart.push({id:Date.now()+state.cart.length,name,details,price,meta});
  else {
    state.cart[index] = {id:editingItem, name, details, price, meta};
    cancelCartEdit();
    openCart();
  }
  updateCartUI(); showToast(`Añadida: ${name}`);
}

function removeCartItem(id) { state.cart = state.cart.filter(x => x.id !== id); updateCartUI(); populateSlotsForDate(); }

function updateCartUI() {
  const count = state.cart.length;
  document.getElementById('cart-badge').textContent = count;
  let sum = 0;
  if (!count) {
    const list = document.getElementById('cart-items');
    list.innerHTML = `<div class="text-center py-5 space-y-2"><img src="/assets/cartoon/bolsa-vacia.svg" alt="Caja de pizza abierta vacía" width="110" height="86" loading="lazy" class="w-28 h-auto mx-auto" /><div class="text-xs font-medium text-[var(--corteza)]">Tu pedido está vacío</div></div>`;
  } else {
    sum = state.cart.reduce((n,it)=>n+it.price,0);
    if (!document.getElementById('cart-modal').classList.contains('hidden')) pedido.bolsa(document.getElementById('cart-items'));
  }
  const total = invitationTotal();
  const fSum = formatEuro(total);
  const discount=document.getElementById('invitation-saving');
  discount.hidden=!state.invite.valid || sum-total<0.005;
  discount.textContent='Con tu invitación ahorras '+formatEuro(sum-total);
  pedido.cantidades();
  document.getElementById('cart-total').textContent = fSum;
  document.getElementById('bottom-bar-count').textContent = count === 1 ? '1 producto' : count+' productos';
  document.getElementById('bottom-bar-total').textContent = fSum;
  updateHeaderCta();
}

let dateRequest = 0;
async function loadAvailableDates() {
  const attempt = ++dateRequest;
  const sel = document.getElementById("checkout-date");
  const pill = document.getElementById("daily-quota-pill");
  pill.setAttribute('aria-busy','true');
  pill.textContent = 'Consultando disponibilidad…';
  const previousDate = sel.value;
  const previousSlot = document.getElementById('checkout-slot').value;
  document.getElementById('retry-dates').hidden = true;
  sel.disabled = true;
  try {
    const res = await fetch("/api/dates");
    const data = await res.json();
    if (attempt !== dateRequest) return;
    if (!res.ok || !data.ok) throw Error();
    if (!data.dates.length) {
      sel.innerHTML = `<option value="">No hay fechas abiertas ahora</option>`;
      pill.textContent = "Próxima horneada: " + (CFG.diasHorneado || "fecha por anunciar");
      if (CFG.whatsapp) { const a=document.createElement("a"); a.href="https://wa.me/"+CFG.whatsapp+"?text="+encodeURIComponent("Avísame de la próxima horneada."); a.textContent=" · Avísame por WhatsApp"; pill.append(a); }
      state.availableDates = [];
      populateSlotsForDate();
      return;
    }
    state.availableDates = data.dates;
    const next = data.dates.find(d => !d.sold_out) || data.dates[0];
    pill.textContent = 'Masas para ' + next.service_date + ': quedan ' + next.remaining_pizzas;
    sel.innerHTML = `<option value="">Selecciona una fecha...</option>` +
      data.dates.map(d => {
        const label = d.sold_out
          ? `${d.service_date} — AGOTADA`
          : `${d.service_date} (quedan ${d.remaining_pizzas} masas)`;
        return `<option value="${FornoArt.esc(d.service_date)}" ${d.sold_out ? 'disabled' : ''}>${FornoArt.esc(label)}</option>`;
      }).join("");
    sel.value = data.dates.some(d => d.service_date === previousDate && !d.sold_out) ? previousDate : '';
    populateSlotsForDate();
    if (previousSlot && Array.from(document.getElementById('checkout-slot').options).some(o => o.value === previousSlot && !o.disabled))
      document.getElementById('checkout-slot').value = previousSlot;
  } catch {
    if (attempt !== dateRequest) return;
    state.availableDates = [];
    sel.innerHTML = `<option value="">Error cargando fechas</option>`;
    populateSlotsForDate();
    document.getElementById('retry-dates').hidden = false;
    pill.innerHTML = '<button type="button" onclick="loadAvailableDates()">Error al cargar · Reintentar</button>';
  } finally {
    if (attempt === dateRequest) {
      sel.disabled = false;
      pedido.fechas();
      pill.removeAttribute('aria-busy');
    }
  }
}

function populateSlotsForDate() {
  const dateVal = document.getElementById("checkout-date").value;
  const slotSel = document.getElementById("checkout-slot");
  const warn = document.getElementById("slot-capacity-warning");
  warn.classList.add("hidden");

  const found = state.availableDates.find(d => d.service_date === dateVal);
  document.getElementById("cutoff-date").textContent=found ? "Cierre: "+new Date(Date.parse(found.service_date+"T20:00:00Z")-(found.cutoff_hours??CFG.cierrePedidos)*3600000).toLocaleString("es-ES",{timeZone:"Europe/Madrid"}) : "";
  if (!found || !found.slots.length) {
    slotSel.innerHTML = `<option value="">Elige primero una fecha</option>`;
    return;
  }

  slotSel.innerHTML = `<option value="">Selecciona una franja...</option>` +
    found.slots.map(s => {
      const text = s.is_full
        ? `${s.label} — Completa`
        : `${s.label} (quedan ${s.remaining_pizzas} ${s.remaining_pizzas === 1 ? 'pizza' : 'pizzas'})`;
      return `<option value="${FornoArt.esc(s.label)}" ${s.is_full ? 'disabled' : ''}>${FornoArt.esc(text)}</option>`;
    }).join("");
}

function checkSelectedSlotCapacity() {
  const dateVal = document.getElementById("checkout-date").value;
  const slotVal = document.getElementById("checkout-slot").value;
  const warn = document.getElementById("slot-capacity-warning");
  warn.classList.add("hidden");

  const found = state.availableDates.find(d => d.service_date === dateVal);
  if (!found || !slotVal) return true;
  const slot = found.slots.find(s => s.label === slotVal);
  if (!slot) return true;

  if (pizzaCount() > slot.remaining_pizzas) {
    const alt = found.slots.find(s => s.remaining_pizzas >= pizzaCount());
    warn.textContent = alt
      ? `Tu pedido tiene ${pizzaCount()} pizzas y en ${slot.label} solo quedan ${slot.remaining_pizzas}. Te sugerimos la franja ${alt.label} (quedan ${alt.remaining_pizzas}).`
      : `Tu pedido tiene ${pizzaCount()} pizzas y en ${slot.label} solo quedan ${slot.remaining_pizzas}. Prueba otra fecha o divide el pedido.`;
    warn.classList.remove("hidden");
    return false;
  }
  return true;
}

function openCart() {
  document.getElementById('cart-modal').classList.remove('hidden');
  updateInviteUI(); updateUserUI(); loadAvailableDates();
  pedido.paso(0);
  trackFunnelStep('open_order', { pizzas: pizzaCount() });
}
function closeCart() { document.getElementById('cart-modal').classList.add('hidden'); }

function validatePhone() {
  const field=document.getElementById('checkout-phone'), digits=field.value.replace(/[\s()-]/g,'');
  const valid=/^(?:\+34[6789]\d{8}|[6789]\d{8}|\+(?!34)[1-9]\d{7,14})$/.test(digits);
  document.getElementById('phone-error').textContent=valid?'':'Revisa el prefijo y el número.';
  return valid;
}
async function submitOrder() {
  if (!state.customPizzasEnabled && state.cart.some(it=>!it.extra && !it.meta?.classicId)) return alert('Retira las pizzas personalizadas para continuar.');
  if (!pizzaCount()) return alert("Añade al menos una pizza.");
  if (!state.invite.valid) return openInviteModal();
  if (pizzaCount() > state.invite.maxPizzas) return alert(`Tu código permite máx. ${state.invite.maxPizzas} pizzas.`);
  if (!checkSelectedSlotCapacity()) return alert("No caben todas tus pizzas en esa franja. Elige la franja sugerida.");

  const service_date = document.getElementById("checkout-date").value;
  const pickup_slot = document.getElementById("checkout-slot").value;
  const user_name = document.getElementById("checkout-name").value.trim();
  const user_phone = document.getElementById("checkout-phone").value.trim();
  const customer_notes = document.getElementById("checkout-notes").value.trim();
  const allergies = document.getElementById("checkout-allergies").value.trim();
  const allergy_consent = document.getElementById("allergy-consent").checked;
  if (allergies && !allergy_consent) return alert("Para incluir tus alergias, marca la casilla de consentimiento.");
  const rgpd = document.getElementById("checkout-rgpd").checked;

  if (!service_date || !pickup_slot) return alert("Elige fecha y franja horaria.");
  if (!user_name) return alert("Indica tu nombre.");
  if (!validatePhone()) return alert("Introduce un teléfono válido para recibir el WhatsApp.");
  if (!rgpd) return alert("Acepta la casilla de privacidad.");

  const btn = document.getElementById("checkout-btn");
  btn.disabled = true; btn.textContent = "Confirmando reserva...";
  const itemsSnapshot = [...state.cart];

  try {
    const headers = { "Content-Type": "application/json" };
    if (state.user && supabaseClient) {
      const {data: {session}} = await supabaseClient.auth.getSession();
      if (!session || session.user.id !== state.user.id) return alert('Vuelve a iniciar sesión para asociar el pedido a tu cuenta.');
      headers.Authorization = 'Bearer ' + session.access_token;
    }
    const res = await fetch("/api/order", {
      method: "POST",
      headers,
      body: JSON.stringify({
        token_code: state.invite.code,
        user_name, user_phone, service_date, pickup_slot, customer_notes, allergies, allergy_consent,
        items: itemsSnapshot
      })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) return alert(data.error || "No se pudo registrar el pedido.");

    try { if (state.user?.email) localStorage.setItem(`ifj_last_order_${state.user.email}`, JSON.stringify(itemsSnapshot)); } catch {}
    state.lastCreatedOrder = { id: data.order_id, token: data.token_code, service_date, pickup_slot, items: itemsSnapshot, total: data.total_price };

    document.getElementById("checkout-allergies").value = "";
    document.getElementById("allergy-consent").checked = false;
    document.getElementById("checkout-notes").value = "";
    const wa=document.getElementById('success-wa');
    if(CFG.whatsapp){wa.hidden=false;wa.href='https://wa.me/'+CFG.whatsapp+'?text='+encodeURIComponent('Pedido '+data.order_id+' · '+service_date+' · '+pickup_slot+' · '+itemsSnapshot.map(i=>i.name).join(', '))}
    state.cart = [];
    state.invite = { code: null, valid: false, maxPizzas: 4 };
    sessionStorage.removeItem("ifj_invite_code");
    updateInviteUI(); closeCart(); bakePizza(); loadAvailableDates();

    document.getElementById("success-order-id").textContent = data.order_id;
    document.getElementById("success-summary-box").innerHTML = `
      <div><strong>Fecha:</strong> ${FornoArt.esc(service_date)}</div>
      <div><strong>Franja:</strong> ${FornoArt.esc(pickup_slot)}</div>
      <div><strong>Pedido (${data.total_pizzas} pizzas):</strong> ${FornoArt.esc(itemsSnapshot.map(i => i.name).join(', '))}</div>
      <div><strong>Total:</strong> ${formatEuro(data.total_price)}</div>
    `;
    trackFunnelStep('submit_reservation', { pizzas: data.total_pizzas, total: data.total_price });
    document.getElementById("success-modal").classList.remove("hidden");
  } catch {
    alert('No se pudo comprobar el resultado. Consulta con Jaume antes de repetir el pedido.');
  } finally {
    btn.disabled = false; btn.textContent = "Confirmar reserva";
  }
}

// ---- SELF-SERVICE MANAGE ORDER (CHANGE SLOT / CANCEL) ----
function downloadPickup(){
  const o=state.lastCreatedOrder;if(!o)return;
  const time=o.pickup_slot.match(/\d{1,2}:\d{2}/)?.[0];
  const day=o.service_date.replaceAll('-','');
  const when=time?'DTSTART;TZID=Europe/Madrid:'+day+'T'+time.replace(':','').padStart(4,'0')+'00':'DTSTART;VALUE=DATE:'+day;
  const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
  const body=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Il Forno//Recogida//ES','BEGIN:VEVENT','UID:'+o.id+'@fornodijaume.com','DTSTAMP:'+stamp,when,'SUMMARY:Recogida Il Forno '+o.id,'END:VEVENT','END:VCALENDAR',''].join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:'text/calendar'}));a.download='recogida.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
async function openManageCurrentOrder() {
  if (!state.lastCreatedOrder) return;
  document.getElementById("success-modal").classList.add("hidden");
  await openManageModalByParams(state.lastCreatedOrder.id, state.lastCreatedOrder.token);
}

async function openManageModalByParams(id, token) {
  const res = await fetch(`/api/order-manage?id=${encodeURIComponent(id)}&token=${encodeURIComponent(token)}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) return alert(data.error || "No se pudo cargar la reserva.");

  state.activeManage = { id, token, order: data.order };
  document.getElementById("manage-order-details").innerHTML = `
    <div><strong>Pedido:</strong> ${FornoArt.esc(data.order.id)} (${FornoArt.esc(data.order.status)})</div>
    <div><strong>Fecha actual:</strong> ${FornoArt.esc(data.order.service_date)} · ${FornoArt.esc(data.order.pickup_slot)}</div>
    <div><strong>Pedido:</strong> ${FornoArt.esc(data.order.items.map(i => i.name).join(', '))}</div>
    <div><strong>Total:</strong> ${formatEuro(data.order.total_price)}</div>
  `;
  document.getElementById("manage-new-slot").innerHTML = (data.available_slots || []).map(s =>
    `<option value="${FornoArt.esc(s.label)}" ${!s.fits ? 'disabled' : ''} ${s.label === data.order.pickup_slot ? 'selected' : ''}>${FornoArt.esc(s.label)} (${s.fits ? `quedan ${s.remaining_pizzas}` : 'sin hueco suficiente'})</option>`
  ).join("");
  document.getElementById("manage-actions-box").classList.toggle("hidden", ["cancelled", "delivered"].includes(data.order.status));
  document.getElementById("manage-modal").classList.remove("hidden");
}

async function submitSlotChange() {
  if (!state.activeManage) return;
  const new_slot = document.getElementById("manage-new-slot").value;
  const res = await fetch("/api/order-manage", {
    method: "PATCH", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: state.activeManage.id, token: state.activeManage.token, action: "change_slot", new_slot })
  });
  const data = await res.json();
  if (!res.ok || !data.ok) return alert(data.error || "No se pudo cambiar la franja.");
  showToast(`Franja cambiada a ${new_slot}`);
  document.getElementById("manage-modal").classList.add("hidden");
  loadAvailableDates();
}

async function submitOrderCancel() {
  if (!state.activeManage || !confirm("¿Seguro que quieres cancelar tu reserva? Recuperarás tu código QR.")) return;
  const res = await fetch("/api/order-manage", {
    method: "PATCH", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: state.activeManage.id, token: state.activeManage.token, action: "cancel" })
  });
  const data = await res.json();
  if (!res.ok || !data.ok) return alert(data.error || "No se pudo cancelar.");
  showToast("Pedido cancelado. Tu código QR vuelve a estar activo.");
  document.getElementById("manage-modal").classList.add("hidden");
  loadAvailableDates();
}

function showToast(msg) {
  const t = document.getElementById('order-toast');
  document.getElementById('order-toast-text').textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(window._tt);
  window._tt = setTimeout(() => t.classList.add('hidden'), 2600);
}


// ---- COOKIES (AEPD) Y ANALÍTICA DE EMBUDO ----
const FUNNEL_SESSION_ID = sessionStorage.getItem('ifj_sid') || (Math.random().toString(36).slice(2) + Date.now().toString(36));
sessionStorage.setItem('ifj_sid', FUNNEL_SESSION_ID);

function hasAnalyticsConsent() {
  try {
    const c = JSON.parse(localStorage.getItem('ifj_cookie_consent') || 'null');
    return Boolean(c && c.analytics === true);
  } catch { return false; }
}

function trackFunnelStep(step, meta = {}) {
  if (!hasAnalyticsConsent()) return; // Bloqueado hasta consentimiento expreso
  try {
    fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ step, session_id: FUNNEL_SESSION_ID, meta }),
      keepalive: true
    }).catch(() => {});
  } catch {}
}

function initCookieBanner() {
  document.querySelectorAll('[data-available]').forEach(node=>node.hidden=!CFG[node.dataset.available]);
  document.querySelectorAll('[data-field]').forEach(node => {
    node.textContent = CFG[node.dataset.field] || '';
    node.hidden = !node.textContent;
  });
  document.getElementById('faq-celiacos').hidden = !CFG.respuestaCeliacos;
  document.querySelectorAll('[data-confirmacion]').forEach(node => {
    node.textContent = CFG.tipoConfirmacion === 'manual' ? 'Jaume revisa tu reserva y te comunica la confirmación.' : 'Recibirás la confirmación automática de la reserva.';
  });
  const saved = localStorage.getItem('ifj_cookie_consent');
  if (!saved) {
    document.getElementById('cookie-banner').classList.remove('hidden');
  } else if (hasAnalyticsConsent()) {
    trackFunnelStep('view_pizzas');
  }
  document.querySelectorAll('[data-invite-whatsapp]').forEach(link => {
    if (/^[1-9]\d{7,14}$/.test(CFG.whatsapp)) {
      link.href = 'https://wa.me/' + CFG.whatsapp + '?text=' + encodeURIComponent('Hola Jaume, me gustaría pedir una invitación para reservar pizza.');
      link.hidden = false;
    }
  });
  // Actualizar enlace WhatsApp del pie con config.js
  if (CFG.WHATSAPP_PHONE) {
    const clean = String(CFG.WHATSAPP_PHONE).replace(/[^0-9]/g, '');
    const waLink = document.getElementById('footer-whatsapp-link');
    if (waLink && /^[1-9]\d{7,14}$/.test(clean)) { waLink.hidden=false; waLink.style.removeProperty("display"); waLink.href = `https://wa.me/${clean}?text=${encodeURIComponent('Hola Jaume, tengo una consulta sobre Il Forno di Jaume.')}`; }
  }
}

function setCookieConsent(allowAnalytics) {
  localStorage.setItem('ifj_cookie_consent', JSON.stringify({ necessary: true, analytics: Boolean(allowAnalytics), date: new Date().toISOString() }));
  document.getElementById('cookie-banner').classList.add('hidden');
  if (allowAnalytics) trackFunnelStep('view_pizzas');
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


// ---- SCROLLYTELLING (GSAP + ScrollTrigger + Lenis) & CTA DINÁMICO ----
// Ajusta aquí la duración de cada paso (en porcentaje de altura de pantalla, 100 = 100vh por paso)
let isConfiguratorInView = false;

function scrollToOrder(e) {
  if (e) e.preventDefault();
  const target = document.getElementById(state.customPizzasEnabled ? 'pedido' : 'carta');
  if (target) target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}

function updateHeaderCta() {
  const labelEl = document.getElementById('header-cta-label');
  if (!labelEl) return;
  if ((state.user || isConfiguratorInView) && pizzaCount() > 0) {
    const sum = state.cart.reduce((acc, it) => acc + (Number(it.price) || 0), 0);
    labelEl.textContent = `Tu pedido · ${formatEuro(invitationTotal(sum))}`;
  } else {
    labelEl.textContent = 'Haz tu pedido';
  }
}

function handleHeaderCtaClick() {
  if ((state.user || isConfiguratorInView) && pizzaCount() > 0) {
    openCart();
  } else {
    scrollToOrder();
  }
}

function observeConfigurator() {
  // Observar cuándo el configurador está visible para actualizar el botón de cabecera
  const pedidoEl = document.getElementById('carta');
  const visible = new Set();
  if (pedidoEl && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      for (const en of entries) en.isIntersecting ? visible.add(en.target) : visible.delete(en.target);
      isConfiguratorInView = visible.size > 0;
      updateHeaderCta();
    }, { threshold: 0 });
    io.observe(pedidoEl);
    io.observe(document.getElementById('pizza-editor'));
  }

}

const options = document.getElementById('order-options');
const notice = document.querySelector('#pedido .invite-notice');
const cartaOptions = document.getElementById('carta-options');
const editorOptions = options.parentNode;
const noticeHome = notice.parentNode;
function syncOrderLayout() {
  const enabled = state.customPizzasEnabled;
  const editing = editingItem != null;
  document.body.classList.toggle('custom-enabled', enabled);
  document.body.classList.toggle('editing-classic', editing && state.mode === 'classics');
  const host = enabled || editing ? editorOptions : cartaOptions;
  if (options.parentNode !== host) host.prepend(options);
  if (enabled && notice.parentNode !== noticeHome) noticeHome.insertBefore(notice, document.getElementById('quick-tutorial'));
  if (!enabled && notice.parentNode !== cartaOptions) cartaOptions.prepend(notice);
  document.querySelector('.story-skip').href = enabled ? '#pedido' : '#carta';
}
function followOrderLink() {
  if (location.hash === '#pedido') scrollToOrder();
}
window.addEventListener('hashchange', followOrderLink);
let menuRequest = 0;
async function loadMenuSettings() {
  const requestId = ++menuRequest;
  try {
    const res = await fetch('/api/menu-settings', {cache:'no-store'});
    const data = await res.json();
    if (requestId !== menuRequest || !res.ok || !data.ok) return;
    const wasEnabled = state.customPizzasEnabled;
    state.customPizzasEnabled = data.custom_pizzas_enabled === true;
    document.getElementById('seg-custom').classList.toggle('hidden', !state.customPizzasEnabled);
    if (!state.customPizzasEnabled && state.mode === 'custom') { cancelCartEdit(); switchMode('classics'); }
    syncOrderLayout();
    const before = JSON.stringify(getActiveFeatured());
    const ingredientCount = MENU.INGREDIENTS.length;
    const disabled = state.disabledIngredients;
    if (Array.isArray(data.custom_ingredients) && data.custom_ingredients.length > 0) {
      data.custom_ingredients.filter(ci => /^[a-zA-Z0-9_-]+$/.test(ci?.id)).forEach(ci => {
        if (!MENU.INGREDIENTS.some(x => x.id === ci.id)) MENU.INGREDIENTS.push(ci);
      });
    }
    if (Array.isArray(data.disabled_ingredients)) {
      state.disabledIngredients = new Set(data.disabled_ingredients);
    }
    if (Array.isArray(data.featured_pizzas) && data.featured_pizzas.length > 0) {
      state.featuredPizzas = data.featured_pizzas.filter(p => /^[a-zA-Z0-9_-]+$/.test(p?.id));
    }
    const activeList = getActiveFeatured();
    if (activeList.length > 0 && !activeList.some(p => p.id === state.selectedClassicId)) {
      state.selectedClassicId = activeList[0].id;
    }
    state.cart.forEach(item => {
      const c=activeList.find(c=>c.id===item.meta?.classicId || c.name===item.name), m=item.meta;
      if(m)item.price=(c?c.price:MENU.PRICES.customBasePizza+(getBaseObj(m.base).price||0)+(m.cheese===2?MENU.PRICES.extraCheeseDose:0)+Object.entries(m.toppings||{}).reduce((sum,[id,n])=>sum+(getIngObj(id)?.price||0)*n,0))+(m.dough==='nogluten'?MENU.PRICES.glutenFreeExtra:0);
    });
    const added = ingredientCount !== MENU.INGREDIENTS.length;
    const changed = added || before !== JSON.stringify(activeList);
    const opened = !wasEnabled && state.customPizzasEnabled;
    if (changed) renderMenu();
    if (state.cart.length || changed) updateCartUI();
    if (state.mode === 'custom' && (added || disabled.size !== state.disabledIngredients.size ||
        [...disabled].some(id => !state.disabledIngredients.has(id)))) renderIngredientsByCategory();
    if ((opened || changed) && (state.customPizzasEnabled || editingItem !== null)) {
      renderClassicsList();
      if (state.mode === 'classics' && activeList.length) selectClassic(state.selectedClassicId);
    }
  } catch {}
}

// INIT
renderMenu();
updateCartUI();
if (location.hostname.endsWith('.pages.dev')) {
  document.getElementById('farm-copy').textContent='Siembra trigo, muele el grano y hornea pizzas. Aquí puedes probar la granja como invitado.';
  document.getElementById('play-link').textContent='Probar la granja';
}
const quota=document.getElementById('daily-quota-pill');
const syncQuota=()=>document.getElementById('next-bake').textContent=quota.textContent.trim();
new MutationObserver(syncQuota).observe(quota,{childList:true,subtree:true,characterData:true});
syncQuota();
initAuth();
loadAvailableDates();
syncOrderLayout();
loadMenuSettings().finally(followOrderLink);
window.addEventListener('pageshow', event => { if (event.persisted) loadMenuSettings(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) loadMenuSettings(); });
window.addEventListener('storage', event => { if (event.key === 'ifj_menu_updated') loadMenuSettings(); });
initCookieBanner();
observeConfigurator();
if (localStorage.getItem('ifj_tutorial_dismissed') === '1') document.getElementById('quick-tutorial').classList.add('hidden');

const params = new URLSearchParams(window.location.search);
const qrCode = params.get("codigo") || params.get("code");
const urlCode = qrCode || sessionStorage.getItem("ifj_invite_code");
const chase = document.getElementById('vicolo-jugar');
async function startChase() {
  if (chase.hidden || chase.disabled || document.querySelector('dialog[open],[role="dialog"]:not(.hidden)')) return;
  chase.disabled = true;
  try {
    const invitation=state.invite;
    const {prepare}=await import('/juegos/festival.js');
    const play=await prepare(invitation.game);
    if (state.invite===invitation && !chase.hidden && !document.querySelector('dialog[open],[role="dialog"]:not(.hidden)')) {
      play({max:invitation.maxPizzas,address:CFG.direccion});
      window.dispatchEvent(new Event('forno:ticket'));
    }
  } catch {
    showToast('No se pudo abrir el juego. Tu invitación sigue activa.');
  } finally { chase.disabled = false; }
}
chase.onclick = startChase;
if (urlCode) validateInviteCode(urlCode).then(valid => {
  if (!valid || chase.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cookies = new MutationObserver(launch);
  function launch() {
    if (document.querySelector('#cookie-banner:not(.hidden),#cookie-settings-modal:not(.hidden)')) return;
    cookies.disconnect();
    if (qrCode && state.invite.code===qrCode.trim().toUpperCase() && scrollY < 100 && !location.hash) startChase();
  }
  for (const id of ['cookie-banner','cookie-settings-modal']) {
    cookies.observe(document.getElementById(id),{attributes:true,attributeFilter:['class']});
  }
  launch();
});
if (params.get("manage") && params.get("token")) {
  openManageModalByParams(params.get("manage"), params.get("token"));
}
