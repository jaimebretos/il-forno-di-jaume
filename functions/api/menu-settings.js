import { ensurePriceRevision } from './_pricing.js';
import { json, errorJson, isAdminAuthorized } from "./_utils.js";

async function ensureTable(env) {
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )`
  ).run();
  await ensurePriceRevision(env.DB);
}

// GET /api/menu-settings -> Público: ingredientes desactivados, ingredientes personalizados y pizzas destacadas (hasta 10)
export async function onRequestGet({ env }) {
  try {
    await ensureTable(env);
    const { results } = await env.DB.prepare(
      "SELECT key, value_json FROM app_settings WHERE key IN ('disabled_ingredients', 'custom_ingredients', 'featured_pizzas')"
    ).all();

    let disabled_ingredients = [];
    let custom_ingredients = [];
    let featured_pizzas = null;

    for (const row of results || []) {
      if (row.key === "disabled_ingredients") {
        disabled_ingredients = JSON.parse(row.value_json);
      }
      if (row.key === "custom_ingredients") {
        custom_ingredients = JSON.parse(row.value_json);
      }
      if (row.key === "featured_pizzas") {
        featured_pizzas = JSON.parse(row.value_json);
      }
    }

    if (!Array.isArray(disabled_ingredients) || !Array.isArray(custom_ingredients) ||
        (featured_pizzas !== null && !Array.isArray(featured_pizzas))) throw Error('Carta no válida');
    return json({ ok: true, disabled_ingredients, custom_ingredients, featured_pizzas });
  } catch (err) {
    return errorJson('No se pudo cargar la carta.',503);
  }
}

// PUT /api/menu-settings (Admin) -> Guarda ingredientes desactivados, personalizados y hasta 10 pizzas destacadas
export async function onRequestPut({ request, env }) {
  if (!isAdminAuthorized(request, env)) {
    return errorJson("No autorizado.", 401);
  }
  const body = await request.json().catch(() => null);
  if (!body) return errorJson("JSON inválido.");

  await ensureTable(env);

  const writes = [];
  if (Array.isArray(body.disabled_ingredients)) {
    const cleanIds = [...new Set(body.disabled_ingredients.map(x => String(x).trim()).filter(Boolean))];
    writes.push(env.DB.prepare(
      `INSERT INTO app_settings (key, value_json, updated_at)
       VALUES ('disabled_ingredients', ?, CURRENT_TIMESTAMP)
       ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = CURRENT_TIMESTAMP`
    ).bind(JSON.stringify(cleanIds)));
  }

  if (Array.isArray(body.custom_ingredients)) {
    if (body.custom_ingredients.length > 40) return errorJson('Máximo de 40 ingredientes personalizados.');
    const cleanCustom = body.custom_ingredients.map((ing, idx) => ({
      id: String(ing.id || `custom_${Date.now()}_${idx}`).trim(),
      name: String(ing.name || "Ingrediente").trim().slice(0, 50),
      category: ["Proteínas", "Fruta", "Otros"].includes(ing.category) ? ing.category : "Otros",
      tier: Number(ing.price) >= 1.5 ? "premium" : "basico",
      price: Math.max(0, Number(ing.price) || 0.80),
      piecesPerDose: [1, 7, 11].includes(Number(ing.piecesPerDose)) ? Number(ing.piecesPerDose) : 7,
      momento: ing.momento === "post-horno" ? "post-horno" : "pre-horno",
      tags: Array.isArray(ing.tags) ? ing.tags : [],
      allergens: Array.isArray(ing.allergens) ? ing.allergens : [],
      icon: String(ing.icon || "/assets/cartoon/ing-basil.svg").trim(),
      color: String(ing.color || "#F29B26").trim()
    }));
    writes.push(env.DB.prepare(
      `INSERT INTO app_settings (key, value_json, updated_at)
       VALUES ('custom_ingredients', ?, CURRENT_TIMESTAMP)
       ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = CURRENT_TIMESTAMP`
    ).bind(JSON.stringify(cleanCustom)));
  }

  if (Array.isArray(body.featured_pizzas)) {
    if (body.featured_pizzas.length > 10) {
      return errorJson("Puedes configurar un máximo de 10 pizzas destacadas.", 400);
    }
    const cleanPizzas = body.featured_pizzas.slice(0, 10).map((p, idx) => ({
      id: String(p.id || `destacada_${idx + 1}`).trim(),
      name: String(p.name || "Pizza Destacada").trim().slice(0, 60),
      desc: String(p.desc || "").trim().slice(0, 180),
      badge: p.badge ? String(p.badge).trim().slice(0, 24) : "",
      img: String(p.img || "/assets/cartoon/pizza-margherita.svg").trim(),
      price: Math.max(0, Number(p.price) || 10.00),
      base: String(p.base || "tomato").trim(),
      cheese: Math.max(0, Math.min(2, parseInt(p.cheese ?? 1, 10))),
      toppings: p.toppings && typeof p.toppings === "object" ? p.toppings : {},
      tags: Array.isArray(p.tags) ? p.tags : [],
      active: p.active !== false
    }));

    writes.push(env.DB.prepare(
      `INSERT INTO app_settings (key, value_json, updated_at)
       VALUES ('featured_pizzas', ?, CURRENT_TIMESTAMP)
       ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = CURRENT_TIMESTAMP`
    ).bind(JSON.stringify(cleanPizzas)));
  }

  if(writes.length) await env.DB.batch(writes);
  return json({ ok: true });
}

