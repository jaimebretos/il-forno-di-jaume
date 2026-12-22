import '../../public/menu-config.js';

export const menu = globalThis.IFJ_MENU;
const cents = value => Math.round(Number(value) * 100);
export const discountTotal = (subtotal, percent) => Math.round(cents(subtotal)*(100-percent)/100)/100;

export async function ensurePriceRevision(db) {
  // One transaction migrates only stored menu prices, preserving the previous values.
  const condition="NOT EXISTS (SELECT 1 FROM app_settings WHERE key='prices_revision_20261211')";
  await db.batch([
    db.prepare("INSERT OR IGNORE INTO app_settings(key,value_json) SELECT 'price_backup_20261211_'||key,value_json FROM app_settings WHERE key IN ('custom_ingredients','featured_pizzas') AND "+condition),
    ...['custom_ingredients','featured_pizzas'].map(key=>db.prepare(
      "UPDATE app_settings SET value_json=(SELECT json_group_array(json_set(value,'$.price',ROUND(json_extract(value,'$.price')*0.8,2))) FROM json_each(app_settings.value_json)),updated_at=CURRENT_TIMESTAMP WHERE key=? AND "+condition).bind(key)),
    db.prepare("INSERT OR IGNORE INTO app_settings(key,value_json) VALUES('prices_revision_20261211','2')")
  ]);
}
export async function inviteDiscount(db, code) {
  const row=await db.prepare("SELECT value_json FROM app_settings WHERE key=?").bind('invite_discount:'+code).first();
  const value=row?Number(JSON.parse(row.value_json)):0;
  return [0,50,100].includes(value)?value:0;
}
export async function priceItems(db, items) {
  await ensurePriceRevision(db);
  const {results}=await db.prepare("SELECT key,value_json FROM app_settings WHERE key IN ('custom_ingredients','disabled_ingredients','featured_pizzas','custom_pizzas_enabled')").all();
  const settings=Object.fromEntries(results.map(r=>[r.key,JSON.parse(r.value_json)]));
  const ingredients=[...menu.INGREDIENTS,...(settings.custom_ingredients||[])];
  const featured=settings.featured_pizzas?.length?settings.featured_pizzas:menu.CLASSICS;
  return items.map(item=>{
    const meta=item.meta;
    if(!meta || !['gluten','nogluten'].includes(meta.dough))throw Error('Edita las pizzas de tu pedido para actualizar sus precios.');
    const classic=featured.find(p=>p.id===meta.classicId || (!meta.classicId && !meta.toppings && p.name===item.name));
    let price, base;
    const names = [], toppings = {};
    const dough = meta.dough === 'nogluten' ? 'Masa Sin Gluten' : 'Masa Con Gluten';
    if(classic && classic.active!==false)price=cents(classic.price);
    else {
      if(meta.classicId)throw Error('Una pizza de tu pedido ya no está disponible.');
      if(settings.custom_pizzas_enabled !== true)throw Error('Las pizzas personalizadas no están disponibles. Elige una de la carta.');
      base=menu.BASES.find(b=>b.id===meta.base);
      if(!base || ![0,1,2].includes(meta.cheese) || !meta.toppings || Array.isArray(meta.toppings) || typeof meta.toppings!=='object')throw Error('Revisa la base y los ingredientes.');
      price=cents(menu.PRICES.customBasePizza)+cents(base.price)+(meta.cheese===2?cents(menu.PRICES.extraCheeseDose):0);
      let totalDoses=0;
      for(const [id,doses] of Object.entries(meta.toppings)) {
        const ingredient=ingredients.find(i=>i.id===id);
        if(!ingredient || settings.disabled_ingredients?.includes(id) || !Number.isInteger(doses) || doses<0 || doses>2)throw Error('Revisa los ingredientes disponibles.');
        if (doses) {
          toppings[id] = doses;
          names.push(`${ingredient.name} (${doses}x)`);
        }
        totalDoses+=doses;price+=cents(ingredient.price)*doses;
      }
      if(totalDoses>5)throw Error('El máximo es de 5 dosis por pizza.');
    }
    if(meta.dough==='nogluten')price+=cents(menu.PRICES.glutenFreeExtra);
    if(classic && classic.active!==false)return {
      name:classic.name,
      details:dough+' · '+classic.desc,
      meta:{classicId:classic.id,dough:meta.dough,base:classic.base,cheese:classic.cheese,toppings:classic.toppings||{}},
      price:price/100
    };
    return {
      name: toppings.pineapple_vip ? 'Pizza Imperial Oro 24k' : 'Pizza a Medida',
      details: [dough,base.name,`Queso ${meta.cheese}x`,names.join(', ')].filter(Boolean).join(' · '),
      meta: {dough:meta.dough,base:base.id,cheese:meta.cheese,toppings},
      price:price/100
    };
  });
}

export async function pricesEnabled(db) {
  const row = await db.prepare("SELECT value_json FROM app_settings WHERE key='prices_enabled'").first();
  return row?.value_json === 'true';
}
