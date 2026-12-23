import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { ECONOMY, resolveConfig } from '../public/fattoria/economy.js';
import { act, newFarm, normalize } from '../public/fattoria/game-rules.js';
import { onRequest as game } from '../functions/api/fattoria/game.js';
import { onRequestPost as action } from '../functions/api/fattoria/action.js';
import { onRequest as settings } from '../functions/api/fattoria/settings.js';
import { onRequest as prizes } from '../functions/api/fattoria/prizes.js';
import { onRequestPost as claimGuest } from '../functions/api/fattoria/claim-guest.js';
import { onRequestGet as orders } from '../functions/api/fattoria/orders.js';
import { madridDayKey, missionServices, nextMadridDayAt, prepareMissions } from '../functions/api/fattoria/_missions.js';
import { buyTicket, drawReward, drawPrize, DAY, revealTicket, rolloverTickets } from '../functions/api/fattoria/_tickets.js';

const userId = 'c10872ff-9600-4bfc-b21b-d405d072f667';
const owner = 'user:' + userId;
const origin = 'http://localhost:4890';
const roll = () => 1;
const play = (farm, kind, now, options = {}, random = roll) => act(farm, { kind, ...options }, now, ECONOMY, random);

function createDb() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(readFileSync(new URL('../migrations/002_la_fattoria.sql', import.meta.url), 'utf8'));
  sqlite.exec(readFileSync(new URL('../migrations/003_la_fattoria_phase2.sql', import.meta.url), 'utf8'));
  sqlite.exec('CREATE TABLE app_settings (key TEXT PRIMARY KEY, value_json TEXT NOT NULL)');
  const adapter = {
    prepare(statement) {
      const stmt = sqlite.prepare(statement);
      function bound(values) {
        return {
          bind: (...args) => bound(args),
          first: async () => stmt.get(...values),
          all: async () => ({ results: stmt.all(...values) }),
          run: () => ({ meta: stmt.run(...values) })
        };
      }
      return bound([]);
    },
    batch(statements) {
      sqlite.exec('BEGIN');
      try {
        const results = statements.map(statement => statement.run());
        sqlite.exec('COMMIT');
        return results;
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    }
  };
  return { sqlite, env: { DB: adapter, FATTORIA_DB: adapter, ADMIN_SECRET: 'test-secret',
    SUPABASE_URL: 'https://auth.example.invalid', SUPABASE_ANON_KEY: 'test-key' } };
}

test('una granja sin dinero ni recursos se recupera con leña, venta y semilla', () => {
  const farm = newFarm();
  assert.equal(farm.schemaVersion, 3);
  assert.equal(farm.coins, 60);
  assert.equal(farm.wood, 4);
  assert.equal(farm.storageCap, 50);
  Object.assign(farm, { coins: 0, wood: 0, plots: Array(6).fill(null) });
  play(farm, 'collect_wood', 0);
  assert.throws(() => play(farm, 'collect_wood', 14999), /reponiendo/);
  play(farm, 'sell_resource', 0, { resource: 'wood', amount: 1 });
  play(farm, 'plant', 0, { slot: 0, crop: 'tomato' });
  assert.equal(farm.coins, 0);
  play(farm, 'harvest', 40000, { slot: 0 });
  assert.equal(farm.tomato, 3);
  assert.equal(farm.xp, 2);
});

test('migra edificios ocupados, existencias, saldo y premios sin reiniciar', () => {
  const prize = { code: 'DEMO-TEST', demo: true, redeemed: false };
  const farm = { coins: 137, xp: 20, pizza: 7, tomato: 9, wheat: 8, flour: 1,
    plots: [{ crop: 'wheat', ready: 50, super: true }], levels: [3],
    ovens: [30, null], mills: [20, null], ovenLevels: [2, 1], millLevels: [3, 1], prizes: [prize] };
  normalize(farm);
  const firstMigration = structuredClone(farm);
  assert.deepEqual(normalize(farm), firstMigration);
  assert.equal(farm.coins, 137);
  assert.equal(farm.pizzas.margherita, 7);
  assert.equal(farm.millLevels[0], 3);
  assert.equal(farm.ovens.length, 2);
  assert.deepEqual(farm.prizes, [prize]);
  play(farm, 'mill_collect', 20);
  play(farm, 'oven_collect', 30);
  play(farm, 'harvest', 50, { slot: 0 });
  assert.deepEqual([farm.flour, farm.pizza, farm.wheat, farm.coins, farm.xp], [2, 8, 10, 143, 25]);
});

test('cultivos, ampliaciones, bonus y recogidas respetan la capacidad', () => {
  const farm = newFarm();
  Object.assign(farm, { coins: 2000, xp: 2980, wheat: 6, tomato: 49, flour: 49, storageCap: 50 });
  farm.millLevels[0] = 3;
  farm.ovenLevels[0] = 3;
  play(farm, 'mill_start', 0, {}, () => 0);
  assert.equal(farm.coins, 2000);
  assert.throws(() => play(farm, 'mill_collect', 16000), /espacio/);
  assert.equal(farm.mills[0].quantity, 2);
  play(farm, 'upgrade_storage', 16000);
  assert.equal(farm.coins, 1920);
  assert.equal(farm.storageCap, 75);
  play(farm, 'mill_collect', 16000);
  play(farm, 'oven_start', 16000, { recipe: 'margherita' }, () => 0);
  play(farm, 'oven_collect', 34000);
  assert.equal(farm.pizzas.margherita, 2);
  assert.equal(farm.xp, 2980 + 3 + 28);
  play(farm, 'sell_pizza', 34000, { recipe: 'margherita', amount: 'all' });
  assert.equal(farm.coins, 1980);
  play(farm, 'unlock_plot', 34000);
  assert.equal(farm.coins, 1910);
  play(farm, 'plant', 36000, { slot: 2, crop: 'pistachio' }, () => 0);
  assert.equal(farm.plots[2].super, true);
  play(farm, 'harvest_all', 116000);
  assert.equal(farm.pistachio, 6);
});

test('las seis recetas consumen sus ingredientes y se venden al precio de mostrador', () => {
  for (const [recipeId, recipe] of Object.entries(ECONOMY.recipes)) {
    const farm = newFarm();
    const requiredXp = ECONOMY.levelsXp[recipe.level - 1];
    Object.assign(farm, recipe.input);
    if (requiredXp > 0) {
      farm.xp = requiredXp - 1;
      assert.throws(() => play(farm, 'oven_start', 0, { recipe: recipeId }), /nivel/);
    }
    farm.xp = requiredXp;
    play(farm, 'oven_start', 0, { recipe: recipeId });
    for (const resource of Object.keys(recipe.input)) assert.equal(farm[resource], 0);
    assert.throws(() => play(farm, 'oven_collect', 31999), /lista/);
    play(farm, 'oven_collect', 32000);
    assert.equal(farm.pizzas[recipeId], 1);
    assert.equal(farm.xp, requiredXp + recipe.xp);
    play(farm, 'sell_pizza', 32000, { recipe: recipeId, amount: 1 });
    assert.equal(farm.coins, 60 + recipe.sell);
    assert.equal(farm.pizza, 0);
  }
});

test('HTTP valida nivel, protege revisión e idempotencia y permite canjear un premio histórico', async t => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ id: userId }));
  const { sqlite, env } = createDb();
  const headers = { Authorization: 'Bearer test-token', Origin: origin };
  const get = () => game({ request: new Request(origin + '/api/fattoria/game', { headers }), env });
  const post = cmd => action({ request: new Request(origin + '/api/fattoria/action', {
    headers, method: 'POST', body: JSON.stringify(cmd)
  }), env });
  const state = await (await get()).json();
  Object.assign(state.farm, { tomato: 8, flour: 8, gold_pineapple: 8 });
  const code = 'PIZZA-00112233445566778899';
  state.farm.prizes = [{ code, demo: false, redeemed: false, at: 1 }];
  sqlite.prepare('UPDATE fattoria_farms SET state=?,last_request=?,last_action=? WHERE owner=?')
    .run(JSON.stringify(state.farm), crypto.randomUUID(), 'fixture', owner);
  const invalid = [
    { kind: 'oven_start', recipe: 'imperial_oro', building: 0, level: 10 },
    { kind: 'plant', crop: 'pistachio', slot: 2, level: 10 },
    { kind: 'plant', crop: '__proto__', slot: 2 },
    { kind: 'buy_ingredient', resource: 'pepperoni' }
  ];
  for (const payload of invalid) {
    const response = await post({ ...payload, revision: 0, id: crypto.randomUUID() });
    assert.equal(response.status, 409);
    assert.match((await response.json()).error, /nivel|semilla/i);
  }
  const wood = { kind: 'collect_wood', revision: 0, id: crypto.randomUUID() };
  const [first, competing] = await Promise.all([post(wood), post({ ...wood, id: crypto.randomUUID() })]);
  assert.deepEqual([first.status, competing.status].sort(), [200, 409]);
  const replay = await (await post(wood)).json();
  assert.equal(replay.revision, 1);
  assert.equal(replay.farm.wood, 5);
  const sale = { kind: 'sell_resource', resource: 'tomato', amount: 1, revision: 1, id: crypto.randomUUID() };
  assert.equal((await post(sale)).status, 200);
  assert.equal((await post({ ...sale, amount: 2 })).status, 409);
  assert.equal((await (await get()).json()).farm.tomato, 7);
  const redeem = await prizes({ request: new Request(origin + '/api/fattoria/prizes', {
    method: 'POST', headers: { Authorization: 'Bearer test-secret', Origin: origin }, body: JSON.stringify({ code })
  }), env });
  assert.equal(redeem.status, 200);
  assert.equal((await (await get()).json()).farm.prizes[0].redeemed, true);
  sqlite.close();
});

test('el panel lee, valida y guarda fattoria_config sin arrastrar los tiempos de prueba v1', async () => {
  const { sqlite, env } = createDb();
  sqlite.prepare('INSERT INTO app_settings VALUES (?,?)').run('fattoria_config',
    JSON.stringify({ seconds: 5, millSeconds: [5, 4, 3], prizeChance: 0.02 }));
  const read = () => settings({ request: new Request(origin + '/api/fattoria/settings'), env });
  const initial = await (await read()).json();
  assert.deepEqual(initial.mill.seconds, [28, 22, 16]);
  assert.equal(initial.speedMultiplier, 1);
  assert.equal(initial.realPrizes, false);
  assert.equal(initial.prizeChance, undefined);
  const save = (data, authorized) => settings({ request: new Request(origin + '/api/fattoria/settings', {
    method: 'PUT', headers: authorized ? { Authorization: 'Bearer test-secret' } : {},
    body: JSON.stringify(data)
  }), env });
  const changes = { ...resolveConfig(), speedMultiplier: 0.1, millSeconds: [28, 22, 16], ovenSeconds: [32, 25, 18] };
  assert.equal((await save(changes, false)).status, 401);
  assert.equal((await save({ ...changes, ovenSeconds: [20, 25, 18] }, true)).status, 400);
  assert.equal((await save(changes, true)).status, 200);
  assert.equal((await (await read()).json()).speedMultiplier, 0.1);
  assert.equal(JSON.parse(sqlite.prepare('SELECT value_json FROM app_settings').get().value_json).schemaVersion, 3);
  sqlite.close();
});

test('preserva una partida v2 y aplica mejoras secuenciales y precios redondeados', () => {
  const farm = newFarm();
  farm.schemaVersion = 2;
  farm.misses = 9;
  farm.coins = 4000;
  farm.xp = 240;
  farm.pizzas.diavola = 2;
  farm.ovens = [{ ready: 500, recipe: 'diavola', quantity: 1, xp: 22 }];
  const previous = structuredClone(farm);
  normalize(farm);
  assert.deepEqual(farm.ovens, previous.ovens);
  assert.deepEqual(farm.pizzas, previous.pizzas);
  assert.equal(farm.misses, 0);
  assert.throws(() => play(farm, 'upgrade_pizzeria', 0, { tier: 3 }), /anterior/);
  play(farm, 'upgrade_pizzeria', 0, { tier: 2 });
  assert.throws(() => play(farm, 'upgrade_pizzeria', 0, { tier: 3 }), /nivel 6/);
  play(farm, 'sell_pizza', 0, { recipe: 'diavola', amount: 2 });
  assert.equal(farm.coins, 4000 - 250 + 2 * 57);
});

test('el día de Madrid cambia a medianoche en invierno y verano', () => {
  assert.equal(madridDayKey(Date.parse('2026-01-03T22:59:59Z')), '2026-01-03');
  assert.equal(madridDayKey(Date.parse('2026-01-03T23:00:00Z')), '2026-01-04');
  assert.equal(madridDayKey(Date.parse('2026-07-03T21:59:59Z')), '2026-07-03');
  assert.equal(madridDayKey(Date.parse('2026-07-03T22:00:00Z')), '2026-07-04');
  assert.equal(nextMadridDayAt(Date.parse('2026-03-29T00:00:00Z')), Date.parse('2026-03-29T22:00:00Z'));
  assert.equal(nextMadridDayAt(Date.parse('2026-10-25T00:00:00Z')), Date.parse('2026-10-25T23:00:00Z'));
});

test('el sorteo rechaza el tramo sesgado y el cofre concede monedas, nunca un código', () => {
  const samples = [4294967295, 999];
  assert.equal(drawPrize(0.001, () => samples.shift()), true);
  assert.equal(samples.length, 0);
  assert.equal(drawPrize(0.001, () => 1000), false);
  const farm = newFarm();
  const config = ECONOMY;
  Object.assign(farm, { coins: 2200, misses: 9, wood: 49, pizza: 9 });
  rolloverTickets(farm, '2026-01-01');
  assert.equal(buyTicket(farm, config, { now: 0, mode: 'guest', pick: () => null, draw: () => true }), undefined);
  assert.equal(farm.coins, 1470);
  assert.equal(farm.wood, 49);
  assert.equal(farm.pizza, 9);
  assert.equal(farm.misses, 0);
  assert.deepEqual(farm.lastBox.consolation, { chestCoins: 150, coins: 120 });
  assert.throws(() => buyTicket(farm, config, { now: 2999, mode: 'guest' }), /Espera/);
  farm.ticketsToday = 30;
  assert.throws(() => buyTicket(farm, config, { now: 3000, mode: 'guest' }), /cupo/);
  rolloverTickets(farm, '2026-01-02');
  assert.equal(farm.ticketsToday, 0);
  const demo = buyTicket(farm, config, { now: DAY, mode: 'guest', pick: () => 'invite', draw: () => true });
  assert.match(demo.code, /^DEMO-/);
  assert.equal(farm.misses, 1);
  revealTicket(farm, DAY, farm.lastBox.id);
  assert.equal(farm.scratchedToday, 1);
  assert.throws(() => revealTicket(farm, DAY, farm.lastBox.id), /pendiente/);
});

test('misiones avanzan por acciones, se reclaman una vez y las diarias se fijan por día y nivel', () => {
  const farm = newFarm();
  const day = '2026-01-01';
  const services = missionServices(farm, ECONOMY);
  act(farm, { kind: 'harvest', slot: 0 }, 0, ECONOMY, roll, services);
  assert.equal(farm.onboarding.progress, 3);
  act(farm, { kind: 'claim_mission', mission: 'welcome-tomato' }, 0, ECONOMY, roll, services);
  assert.equal(farm.coins, 75);
  assert.equal(farm.xp, 12);
  assert.throws(() => act(farm, { kind: 'claim_mission', mission: 'welcome-tomato' }, 0, ECONOMY, roll, services), /no puede/);
  farm.xp = 240;
  prepareMissions(farm, ECONOMY, owner, day);
  const first = structuredClone(farm.daily);
  assert.equal(first.missions.length, 3);
  assert.ok(first.missions.every(mission => mission.id !== 'daily-mushroom'));
  prepareMissions(farm, ECONOMY, owner, day);
  assert.deepEqual(farm.daily, first);
  prepareMissions(farm, ECONOMY, owner, '2026-01-02');
  assert.equal(farm.daily.dayKey, '2026-01-02');
  const mission = ECONOMY.dailyMissions.find(item => item.id === farm.daily.missions[0].id);
  services.emit(mission.event, mission.goal);
  act(farm, { kind: 'claim_mission', mission: mission.id }, 0, ECONOMY, roll, services);
  assert.equal(farm.daily.missions[0].claimed, true);
});

test('compra, premio y auditoría se guardan una vez y los canjes respetan caducidad', async t => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ id: userId, email: 'me@example.test' }));
  t.mock.method(crypto, 'getRandomValues', array => array.fill(0));
  let now = Date.parse('2026-01-03T13:00Z');
  t.mock.method(Date, 'now', () => now);
  const { sqlite, env } = createDb();
  sqlite.prepare('INSERT INTO app_settings VALUES (?,?)').run('fattoria_config',
    JSON.stringify({ schemaVersion: 3, realPrizes: true, rewardVersion: 2 }));
  const farm = newFarm();
  farm.coins = 6000;
  sqlite.prepare('INSERT INTO fattoria_farms(owner,revision,state) VALUES(?,0,?)').run(owner, JSON.stringify(farm));
  const headers = { Authorization: 'Bearer test-token', Origin: origin };
  const post = cmd => action({ request: new Request(origin + '/api/fattoria/action', {
    headers, method: 'POST', body: JSON.stringify(cmd)
  }), env });
  const first = { kind: 'box', revision: 0, id: crypto.randomUUID() };
  const replies = await Promise.all([post(first), post(first)]);
  assert.deepEqual(replies.map(response => response.status), [200, 200]);
  const bought = await replies[0].json();
  const code = bought.farm.lastBox.code;
  assert.match(code, /^FJ-INVITE-/);
  assert.equal(bought.farm.coins, 5000);
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM fattoria_prizes').get().n, 1);
  assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM fattoria_audit_log WHERE event_type='ticket_bought'").get().n, 1);
  assert.equal((await post({ ...first, revision: 1, id: crypto.randomUUID() })).status, 409);
  now += 3000;
  const second = await (await post({ ...first, revision: 1, id: crypto.randomUUID() })).json();
  assert.match(second.farm.lastBox.code, /^DEMO-/);
  createOrders(sqlite);
  assert.equal((await reserve(env,code)).status,200);
  assert.equal((await reserve(env,code)).status,409);
  now += 7 * DAY;
  const third = await (await post({ ...first, revision: 2, id: crypto.randomUUID() })).json();
  assert.match(third.farm.lastBox.code, /^FJ-INVITE-/);
  now += 14 * DAY;
  assert.equal((await reserve(env,third.farm.lastBox.code)).status, 409);
  assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM fattoria_audit_log WHERE event_type='prize_redeemed'").get().n, 1);
  sqlite.close();
});

test('bienvenida exige invitado válido y protege pedidos por correo verificado', async t => {
  const otherId = crypto.randomUUID();
  t.mock.method(globalThis, 'fetch', async (_url, options) => Response.json({
    id: options.headers.Authorization === 'Bearer other' ? otherId : userId,
    email: 'ME@example.test',
    email_confirmed_at: options.headers.Authorization === 'Bearer unconfirmed' ? null : '2026-01-03'
  }));
  const { sqlite, env } = createDb();
  sqlite.exec("INSERT INTO app_settings(key,value_json) VALUES ('prices_enabled','true')");
  sqlite.exec(readFileSync(new URL('../schema.sql', import.meta.url), 'utf8'));
  sqlite.exec('PRAGMA foreign_keys=OFF');
  sqlite.exec("INSERT INTO orders(id,token_code,user_email,user_name,service_date,pickup_slot,items_json,total_pizzas,total_price) VALUES" +
    "('a','na','me@example.test','Yo','2026-01-10','20:00','[]',2,27)," +
    "('b','na','other@example.test','Otro','2026-01-10','20:00','[]',1,12)");
  const created = await game({ request: new Request(origin + '/api/fattoria/game?modo=juego'), env });
  const cookie = created.headers.get('Set-Cookie').split(';')[0];
  const guestKey = 'guest:' + cookie.split('=')[1];
  const guest = newFarm();
  guest.xp = 90;
  sqlite.prepare('UPDATE fattoria_farms SET revision=1,state=?,last_request=?,last_action=? WHERE owner=?')
    .run(JSON.stringify(guest), crypto.randomUUID(), 'fixture', guestKey);
  const claim = (token, body) => claimGuest({ request: new Request(origin + '/api/fattoria/claim-guest', {
    method: 'POST', headers: { Authorization: 'Bearer ' + token, Cookie: cookie, Origin: origin }, body: JSON.stringify(body)
  }), env });
  assert.equal((await claim('me', { welcome: true, coins: 9999 })).status, 400);
  assert.equal((await claim('me', { welcome: true })).status, 200);
  assert.equal((await claim('other', { welcome: true })).status, 409);
  const saved = JSON.parse(sqlite.prepare('SELECT state FROM fattoria_farms WHERE owner=?').get(owner).state);
  assert.deepEqual([saved.xp, saved.coins, saved.level, saved.plots.length], [90, 120, 2, 6]);
  const history = token => orders({ request: new Request(origin + '/api/fattoria/orders?email=other@example.test', {
    headers: { Authorization: 'Bearer ' + token }
  }), env });
  assert.equal((await history('unconfirmed')).status, 403);
  assert.deepEqual((await (await history('me')).json()).orders, [
    { date: '2026-01-10', slot: '20:00', status: 'confirmed', pizzas: 2, total: 27 }
  ]);
  sqlite.close();
});

import { onRequestPost as order } from '../functions/api/order.js';
import { onRequestGet as token } from '../functions/api/tokens.js';

function createOrders(sqlite) {
  sqlite.exec(`ALTER TABLE app_settings ADD COLUMN updated_at TEXT;
    CREATE TABLE invite_tokens(code TEXT PRIMARY KEY, status, max_pizzas_allowed, label, used_at, used_by_email, order_id);
    CREATE TABLE orders(id TEXT PRIMARY KEY, token_code, user_email, user_name, user_phone, service_date, pickup_slot, items_json, total_pizzas,total_price,customer_notes,status);
    CREATE TABLE available_dates(service_date, is_open, cutoff_hours, booked_pizzas, max_pizzas,slots_json);
    INSERT INTO available_dates VALUES ('2099-12-10',1,48,0,100,'["21:00"]');`);
}
function reserve(env,code,quantity=1) {
  return order({env,request:new Request(origin+'/api/order',{method:'POST',body:JSON.stringify({
    token_code:code,user_name:'Test',user_phone:'123456789',service_date:'2099-12-10',pickup_slot:'21:00',
    items:Array(quantity).fill({meta:{classicId:globalThis.IFJ_MENU.CLASSICS[0].id,dough:'gluten'}})
  })})});
}

test('reparto exacto por 2000 resultados y descarte del resto sesgado',()=>{
  const counts={};
  for(let i=0;i<2000;i++){
    const key=drawReward(()=>i);
    counts[key]=(counts[key]??0)+1;
  }
  assert.deepEqual(counts,{invite:200,wine:8,dessert:8,pizza:2,order:1,null:1781});
  const sample=[4294967295,218];
  assert.equal(drawReward(()=>sample.shift()),'order');
});

test('dos activos por regalo, canje único con código real, trazabilidad y liberación de cupo',async t=>{
  const {sqlite,env}=createDb();
  sqlite.exec("INSERT INTO app_settings(key,value_json) VALUES ('prices_enabled','true')");
  createOrders(sqlite);
  sqlite.prepare('INSERT INTO app_settings(key,value_json) VALUES (?,?)').run('fattoria_config',
    JSON.stringify({schemaVersion:3,realPrizes:true,rewardVersion:2}));
  let slot;
  let seq=0; t.mock.method(Math,"random",()=>++seq/100);
  t.mock.method(crypto,'getRandomValues',a=>a.fill(slot));
  t.mock.method(globalThis,'fetch',async(_,init)=>Response.json({id:init.headers.Authorization.slice(7),email:'test@example.test'}));
  async function buy(){
    const id=crypto.randomUUID();
    sqlite.prepare('INSERT INTO fattoria_farms(owner,revision,state) VALUES(?,0,?)')
      .run('user:'+id,JSON.stringify({...newFarm(),coins:2000}));
    const response=await action({env,request:new Request(origin+'/api/fattoria/action',{method:'POST',
      headers:{Origin:origin,Authorization:'Bearer '+id},body:JSON.stringify({id:crypto.randomUUID(),kind:'box',revision:0})})});
    return (await response.json()).farm.lastBox;
  }
  for(const [type,n] of Object.entries({wine:200,dessert:208,pizza:216,order:218})){
    slot=n;
    const boxes=await Promise.all([buy(),buy(),buy()]);
    assert.equal(boxes.filter(b=>b.type==='invite').length,1);
    assert.equal(boxes.filter(b=>b.type===type).length,2);
    const code=boxes.find(b=>b.type===type).code;
    const validate=()=>token({env,request:new Request(origin+'/api/tokens?code='+code)});
    assert.equal((await (await validate()).json()).valid,true);
    if(type==='pizza')assert.equal((await reserve(env,code,2)).status,400);
    const result=await (await reserve(env,code,type==='order'?4:1)).json();
    assert.equal(result.ok,true);
    assert.equal(result.total_price===0,['pizza','order'].includes(type));
    assert.equal((await validate()).status,410);
    assert.equal((await buy()).type,type);
    const log=await (await prizes({env,request:new Request(origin+'/api/fattoria/prizes',{headers:{Authorization:'Bearer test-secret'}})})).json();
    assert.equal(log.active[type],2);
    assert.equal(log.prizes.find(p=>p.code===code).order,result.order_id);
  }
  assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM fattoria_audit_log WHERE event_type='reward_device'").get().n,16);
  assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM fattoria_audit_log WHERE event_type='reward_mail' AND json_extract(detail_json,'$.milestone')=1").get().n,1);
  sqlite.close();
});

test('invitado sin correo recibe demo registrada sin canje ni cupo real',async t=>{
  const {sqlite,env}=createDb();
  createOrders(sqlite);
  t.mock.method(crypto,'getRandomValues',a=>a.fill(218));
  const id=crypto.randomUUID();
  sqlite.prepare('INSERT INTO fattoria_farms(owner,revision,state) VALUES(?,0,?)')
    .run('guest:'+id,JSON.stringify({...newFarm(),coins:2000}));
  const r=await action({env,request:new Request(origin+'/api/fattoria/action?modo=juego',{method:'POST',
    headers:{Origin:origin,Cookie:'__Host-fattoria='+id},body:JSON.stringify({id:crypto.randomUUID(),kind:'box',revision:0})})});
  const box=(await r.json()).farm.lastBox;
  assert.match(box.code,/^DEMO-ORDER-/);
  assert.equal(sqlite.prepare('SELECT demo FROM fattoria_prizes').get().demo,1);
  assert.equal((await reserve(env,box.code)).status,404);
  sqlite.close();
});

test('laboratorio ×20 aplica el saldo una vez y respeta las partidas anteriores', async () => {
  const {sqlite,env}=createDb();
  const host='https://feature-granja-movil.il-forno-di-jaume.pages.dev';
  const id=crypto.randomUUID();
  const headers={Cookie:'__Host-fattoria='+id,Origin:host};
  const get=async(base=host)=> (await game({request:new Request(base+'/api/fattoria/game?modo=juego',{headers}),env})).json();
  const fresh=await get(origin);
  assert.equal(fresh.farm.coins,60);
  assert.equal(fresh.config.speedMultiplier,1);
  const old=fresh.farm;
  old.wheat=9;
  old.mills[0]={ready:Date.now()+28000,quantity:1,xp:3};
  sqlite.prepare('UPDATE fattoria_farms SET state=?,last_request=?,last_action=? WHERE owner=?').run(JSON.stringify(old),crypto.randomUUID(),'fixture','guest:'+id);
  const s=await get();
  assert.equal(s.farm.coins,100000);
  assert.equal(s.farm.level,10);
  assert.equal(s.farm.wheat,9);
  assert.ok(s.farm.mills[0].ready<=s.now+1401);
  assert.equal(s.config.ticketCooldownSeconds,0.15);
  assert.equal(s.config.speedMultiplier,0.05);
  const cmd={id:crypto.randomUUID(),revision:s.revision,kind:'plant',slot:3,crop:'tomato'};
  const r=await (await action({env,request:new Request(host+'/api/fattoria/action?modo=juego',{method:'POST',headers,body:JSON.stringify(cmd)})})).json();
  assert.ok(Math.abs(r.farm.plots[3].ready-r.now-2000)<100);
  assert.equal((await get()).farm.coins,99998);
  assert.equal((await get()).farm.mills[0].ready,s.farm.mills[0].ready);
  sqlite.close();
});

test('la tanda respeta estrellas, precio y tiempo. Repetir no pierde lo recogido',()=>{
  const f=newFarm();
  f.wheat=8;
  for (const batch of [0,2,1.2,'2',-1]) assert.throws(()=>play(f,'mill_start',0,{batch}),/Tanda/);
  f.millLevels[0]=2;
  play(f,'mill_start',0,{batch:2});
  assert.equal(f.mills[0].ready,44000);
  assert.equal(f.wheat,4);
  assert.equal(f.coins,58);
  play(f,'mill_collect',44000,{batch:2,repeat:true});
  assert.equal(f.flour,2);
  assert.equal(f.mills[0].ready,88000);
  assert.equal(f.wheat,0);
  play(f,'mill_collect',88000,{batch:2,repeat:true});
  assert.equal(f.flour,4);
  assert.equal(f.mills[0],null);
  assert.equal(f.coins,56);
  assert.equal(f.xp,12);
  Object.assign(f,{xp:5600,tomato:2,mushroom:2});
  play(f,'oven_start',90000,{recipe:'margherita'});
  play(f,'oven_collect',122000,{recipe:'funghi',repeat:true});
  assert.equal(f.pizzas.margherita,1);
  assert.equal(f.ovens[0].recipe,'funghi');
  assert.equal(f.mushroom,0);
  play(f,'oven_collect',154000,{recipe:'funghi',repeat:false});
  assert.equal(f.pizzas.funghi,1);
  assert.equal(f.ovens[0],null);
});

test('mejorar en marcha conserva la cosecha y las tandas de los tres edificios', () => {
  const farm = newFarm();
  Object.assign(farm, {xp:5600, coins:5000, wheat:30, tomato:30, flour:30, wood:30,
    millLevels:[1], ovenLevels:[1], levels:[1]});
  play(farm, 'plant', 10, {slot:3,crop:'tomato'});
  const crop = structuredClone(farm.plots[3]);
  play(farm, 'upgrade_plot', 11, {slot:3});
  assert.deepEqual(farm.plots[3],crop);
  assert.equal(farm.levels[3],2);
  for (const kind of ['mill','oven']) {
    play(farm,'buy_'+kind,12);
    play(farm,'buy_'+kind,13);
    assert.throws(()=>play(farm,'buy_'+kind,14),/máximo/);
    for(let building=0;building<3;building++){
      play(farm,kind+'_start',15,{building,recipe:'margherita'});
      const job = structuredClone(farm[kind+'s'][building]);
      play(farm,'upgrade_'+kind,16,{building});
      play(farm,'upgrade_'+kind,17,{building});
      assert.equal(farm[kind+'Levels'][building],3);
      assert.deepEqual(farm[kind+'s'][building],job);
      assert.throws(()=>play(farm,'upgrade_'+kind,18,{building}),/máximo/);
    }
  }
});

test('un QR anterior mantiene el descuento y los complementos no consumen masas', async()=>{
  const {sqlite,env}=createDb();
  sqlite.exec("INSERT INTO app_settings(key,value_json) VALUES ('prices_enabled','true')");
  createOrders(sqlite);
  sqlite.exec(`INSERT INTO invite_tokens(code,status,max_pizzas_allowed) VALUES ('ANTERIOR','active',1),('OTRO','active',3);
    INSERT INTO app_settings(key,value_json) VALUES ('invite_discount:ANTERIOR','50');`);
  const pizza={meta:{classicId:globalThis.IFJ_MENU.CLASSICS[0].id,dough:'gluten'}};
  const send=items=>order({env,request:new Request(origin+'/api/order',{method:'POST',body:JSON.stringify({
    token_code:'ANTERIOR',user_name:'Test',user_phone:'123456789',service_date:'2099-12-10',pickup_slot:'21:00',items
  })})});
  assert.equal((await send([{extra:'agua'}])).ok,false);
  assert.equal((await send([pizza,{extra:'inexistente'}])).ok,false);
  const response=await send([pizza,{extra:'agua',price:0},{extra:'cannolo',price:0}]);
  const data=await response.json();
  assert.equal(data.total_pizzas,1);
  assert.equal(data.total_price,9);
  assert.equal(sqlite.prepare('SELECT booked_pizzas FROM available_dates').get().booked_pizzas,1);
  assert.equal(sqlite.prepare("SELECT status FROM invite_tokens WHERE code='OTRO'").get().status,'active');
  assert.equal((await send([pizza])).ok,false);
});
test('cada premio cubre solo lo que le corresponde',()=>{
  const {line,quote}=globalThis.IFJ_EXTRAS;
  const items=[{price:10},...['blanco','tinto','tiramisu','cannolo'].map(line)];
  assert.equal(quote(items,0,'wine').total,26);
  assert.equal(quote(items,0,'dessert').total,24);
  assert.equal(quote(items,100,'pizza').total,20);
  assert.equal(quote(items,100,'order').total,0);
});

import { onRequestGet as readMenu, onRequestPut as saveMenu } from '../functions/api/menu-settings.js';
test('guardar la carta es atómico y conserva los QR y la configuración ajena', async()=>{
  const {sqlite,env}=createDb();
  createOrders(sqlite);
  sqlite.exec(`INSERT INTO invite_tokens(code,status,max_pizzas_allowed) VALUES ('QR-1','active',2);
    INSERT INTO app_settings(key,value_json) VALUES ('invite_discount:QR-1','100'),('fattoria_config','{}');`);
  const put=body=>saveMenu({env,request:new Request(origin+'/api/menu-settings',{method:'PUT',headers:{Authorization:'Bearer '+env.ADMIN_SECRET},body:JSON.stringify(body)})});
  const data={disabled_ingredients:['olive'],custom_ingredients:[],featured_pizzas:[globalThis.IFJ_MENU.CLASSICS[0]]};
  assert.equal((await put(data)).ok,true);
  assert.equal((await put({...data,disabled_ingredients:[],featured_pizzas:Array(11).fill(data.featured_pizzas[0])})).ok,false);
  const menu=await (await readMenu({env})).json();
  assert.deepEqual(menu.disabled_ingredients,['olive']);
  assert.equal(menu.featured_pizzas[0].name,data.featured_pizzas[0].name);
  assert.equal(sqlite.prepare("SELECT status FROM invite_tokens WHERE code='QR-1'").get().status,'active');
  assert.equal(sqlite.prepare("SELECT value_json FROM app_settings WHERE key='invite_discount:QR-1'").get().value_json,'100');
  assert.equal(sqlite.prepare("SELECT value_json FROM app_settings WHERE key='fattoria_config'").get().value_json,'{}');
});

test('invitado obtiene código real canjeable cuando los premios están activos',async t=>{
  const {sqlite,env}=createDb();
  createOrders(sqlite);
  sqlite.prepare('INSERT INTO app_settings(key,value_json) VALUES (?,?)').run('fattoria_config',
    JSON.stringify({schemaVersion:3,realPrizes:true,rewardVersion:2}));
  t.mock.method(crypto,'getRandomValues',a=>a.fill(0));
  const id=crypto.randomUUID();
  sqlite.prepare('INSERT INTO fattoria_farms(owner,revision,state) VALUES(?,0,?)')
    .run('guest:'+id,JSON.stringify({...newFarm(),coins:4000}));
  const r=await action({env,request:new Request(origin+'/api/fattoria/action?modo=juego',{method:'POST',
    headers:{Origin:origin,Cookie:'__Host-fattoria='+id},body:JSON.stringify({id:crypto.randomUUID(),kind:'box',revision:0})})});
  const box=(await r.json()).farm.lastBox;
  assert.match(box.code,/^FJ-INVITE-/);
  assert.equal(sqlite.prepare('SELECT demo FROM fattoria_prizes').get().demo,0);
  assert.equal((await reserve(env,box.code)).status,200);
  assert.equal((await reserve(env,box.code)).status,409);
  sqlite.close();
});

import { onRequest as apiGuard } from '../functions/api/_middleware.js';
import { onRequestPost as login, onRequestDelete as logout } from '../functions/api/admin/verify.js';
import { onRequestPatch as manage, onRequestGet as readOrder } from '../functions/api/order-manage.js';
import { onRequestGet as listTokens, onRequestPatch as changeToken, onRequestPost as issueTokens } from '../functions/api/tokens.js';
import { onRequestPatch as adminOrder } from '../functions/api/order.js';

test('Carta sellada · el nombre está separado de la etiqueta, solo para el código activo y sin consumirlo', async t => {
  const {env,sqlite}=createDb();
  t.after(()=>sqlite.close());
  createOrders(sqlite);
  sqlite.exec('ALTER TABLE invite_tokens ADD COLUMN created_at INTEGER');
  const admin=(api,method,body)=>api({env,request:new Request(origin+'/api/tokens',{
    method,headers:{Authorization:'Bearer '+env.ADMIN_SECRET},body:JSON.stringify(body)
  })});
  const issue=body=>admin(issueTokens,'POST',body);
  const read=async code=>(await token({env,request:new Request(origin+'/api/tokens?code='+code)})).json();
  const guest_name='María de los Ángeles <Prueba> '+ 'Á'.repeat(90);
  const draft={game_mode:'sellada',guest_name,label:'Nota privada',count:50,max_pizzas_allowed:2,discount_percent:50};
  for (const invalid of [{guest_name:'a'.repeat(161)},{guest_name:{}},{game_mode:'otro'},{game_mode:['sellada']}]) {
    assert.equal((await issue({...draft,...invalid})).status,400);
  }
  const {created}=await (await issue(draft)).json();
  assert.equal(created.length,50);
  const [{code},revoked]=created;
  for(const entry of [created[0],created[25],created[49]]) {
    const info=await read(entry.code);
    assert.equal(info.game,'sellada');
    assert.equal(info.guest_name,guest_name);
    assert.equal(info.discount_percent,50);
    assert.equal(info.max_pizzas_allowed,2);
    assert.ok(!JSON.stringify(info).includes(draft.label));
    assert.deepEqual(await read(entry.code),info);
  }
  const patch=body=>admin(changeToken,'PATCH',body);
  await patch({code:revoked.code,status:'revoked'});
  assert.equal((await read(revoked.code)).guest_name,undefined);
  await patch({code,game_mode:'directo'});
  assert.equal((await read(code)).guest_name,undefined);
  await patch({code,game_mode:'sellada'});
  assert.equal((await read(code)).guest_name,guest_name);
  const {created:[old]}=await (await issue({label:'Solo para Patata',guest_name})).json();
  assert.equal((await read(old.code)).game,'vicolo');
  await patch({code:old.code,game_mode:'sellada'});
  assert.equal((await read(old.code)).guest_name,undefined);
  const results=await Promise.all([reserve(env,code),reserve(env,code)]);
  assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
  assert.equal(sqlite.prepare('SELECT count(*) n FROM orders').get().n,1);
  assert.equal(sqlite.prepare('SELECT booked_pizzas FROM available_dates').get().booked_pizzas,1);
  assert.equal((await reserve(env,code)).status,409);
  assert.equal((await read(code)).guest_name,undefined);
});

test('QR de un uso, enlace de gestión privado y avisos simulados de reserva y validación', async t => {
  const {env,sqlite}=createDb();
  t.after(()=>sqlite.close());
  createOrders(sqlite);
  sqlite.exec("INSERT INTO invite_tokens(code,status,max_pizzas_allowed) VALUES ('IFJ-DEMO','active',1),('BAJA','revoked',1)");
  Object.assign(env,{SITE_URL:origin+'/',WHATSAPP_CLOUD_TOKEN:'local',WHATSAPP_PHONE_NUMBER_ID:'demo',WHATSAPP_PHONE:'000000000'});
  const notices=t.mock.method(globalThis,'fetch',async()=>Response.json({messages:[{id:'local'}]}));
  const check=(code='ifj-demo')=>token({env,request:new Request(origin+'/api/tokens?code='+code)});
  assert.equal((await check('BAJA')).status,410);
  assert.equal((await reserve(env,'BAJA')).status,409);
  assert.equal((await (await check()).json()).valid,true);
  const result=await (await reserve(env,'IFJ-DEMO')).json();
  assert.equal(result.status,'pending');
  assert.equal(result.admin_notified,true);
  assert.equal((await check()).status,410);
  assert.equal((await reserve(env,'IFJ-DEMO')).status,409);
  const {origin:host,pathname,searchParams}=new URL(result.manage_url);
  assert.equal(host+pathname,origin+'/');
  assert.deepEqual(Object.fromEntries(searchParams),{manage:result.order_id,token:'IFJ-DEMO'});
  const details=key=>readOrder({env,request:new Request(origin+'/api/order-manage?'+
    new URLSearchParams({id:searchParams.get('manage'),token:key}))});
  assert.equal((await details('OTRO')).status,404);
  const {order:pedido}=await (await details(searchParams.get('token'))).json();
  assert.equal(pedido.id,result.order_id);
  for(const key of ['user_name','user_email','user_phone','token_code','customer_notes'])assert.ok(!(key in pedido));
  const validated=await adminOrder({env,request:new Request(origin+'/api/order',{method:'PATCH',
    headers:{Authorization:'Bearer '+env.ADMIN_SECRET},body:JSON.stringify({id:pedido.id,action:'validate'})})});
  assert.equal((await validated.json()).whatsapp_auto_sent,true);
  assert.equal((await (await details(searchParams.get('token'))).json()).order.status,'validated');
  assert.equal(notices.mock.callCount(),2);
  for(const {arguments:[url,init]} of notices.mock.calls){
    assert.equal(new URL(url).pathname.endsWith('/demo/messages'),true);
    assert.equal(init.method,'POST');
  }
});

test('Patata: sesión caduca, exige la cabecera del panel y se revoca al salir o rotar la clave', async () => {
  const {env,sqlite}=createDb();
  const url=origin+'/api/admin/verify';
  const start=async()=>{
    const result=await login({env,request:new Request(url,{method:'POST',headers:{Authorization:'Bearer '+env.ADMIN_SECRET}})});
    assert.equal(result.status,200);
    const cookie=result.headers.get('Set-Cookie');
    for(const flag of ['Path=/','Secure','HttpOnly','SameSite=Strict','Max-Age=7200']) assert.ok(cookie.includes(flag));
    assert.ok(!cookie.includes(env.ADMIN_SECRET));
    assert.ok(!JSON.stringify(sqlite.prepare("SELECT * FROM app_settings").all()).includes(cookie.split(';')[0].split('=')[1]));
    return {'X-Forno-Panel':'1', Cookie:cookie.split(';')[0]};
  };
  const verify=headers=>login({env,request:new Request(url,{method:'POST',headers})});
  const headers=await start();
  assert.equal((await verify(headers)).status,200);
  assert.equal((await verify({Cookie:headers.Cookie})).status,401);
  assert.equal((await logout({env,request:new Request(url,{method:'DELETE',headers})})).status,200);
  assert.equal((await verify(headers)).status,401);
  const expired=await start();
  sqlite.exec("UPDATE app_settings SET value_json='0' WHERE key GLOB 'panel:session:*'");
  assert.equal((await verify(expired)).status,401);
  const rotated=await start();
  env.ADMIN_SECRET='changed-for-test';
  assert.equal((await verify(rotated)).status,401);
  assert.equal((await listTokens({env,request:new Request(origin+'/api/tokens',{headers:rotated})})).status,401);
});

test('El límite del panel es compartido entre rutas y se aísla por origen de red',async()=>{
  const {env}=createDb();
  const headers={'CF-Connecting-IP':'192.0.2.1',Authorization:'Bearer invalid-test'};
  for(let i=0;i<8;i++){
    assert.equal((await listTokens({env,request:new Request(origin+'/api/tokens',{headers})})).status,401);
  }
  const attempt=ip=>login({env,request:new Request(origin+'/api/admin/verify',{method:'POST',
    headers:{'CF-Connecting-IP':ip,Authorization:'Bearer '+env.ADMIN_SECRET}})});
  assert.equal((await attempt('192.0.2.1')).status,401);
  assert.equal((await attempt('192.0.2.2')).status,200);
});

test('La API solo admite escrituras del mismo origen con JSON acotado y no almacena respuestas',async()=>{
  const env={SITE_URL:'https://fornodijaume.com'};
  const send=(headers,body='{}',url=origin)=>apiGuard({env,request:new Request(url+'/api/order',{method:'POST',headers,body}),
    next:()=>Response.json({ok:true},{headers:{'Set-Cookie':'session=test'}})});
  const headers={Origin:origin,'Content-Type':'application/json'};
  assert.equal((await send({...headers,Origin:'https://other.invalid'})).status,403);
  assert.equal((await send({...headers,'Sec-Fetch-Site':'cross-site'})).status,403);
  assert.equal((await send({},'abc')).status,415);
  assert.equal((await send(headers,'x'.repeat(131073))).status,413);
  assert.equal((await send(headers,'{}','https://sample.pages.dev')).status,403);
  const result=await send(headers);
  assert.equal(result.status,200);
  assert.equal(result.headers.get('Set-Cookie'),'session=test');
  assert.match(result.headers.get('Cache-Control'),/no-store/);
  assert.equal(result.headers.get('X-Content-Type-Options'),'nosniff');
  const error=await apiGuard({env,request:new Request(origin+'/api/dates'),next:()=>{throw Error('interno-local')}});
  assert.equal(error.status,500);
  assert.ok(!(await error.text()).includes('interno-local'));
});

test('Última plaza: dos reservas concurrentes, un solo QR gastado, cancelación idempotente',async()=>{
  const {env,sqlite}=createDb();
  createOrders(sqlite);
  sqlite.exec(`INSERT INTO invite_tokens(code,status,max_pizzas_allowed) VALUES ('UNO','active',1),('DOS','active',1);
    UPDATE available_dates SET slots_json='[{"label":"21:00","max_pizzas":1}]';`);
  const requests=await Promise.all(['UNO','DOS'].map(code=>reserve(env,code)));
  assert.deepEqual(requests.map(r=>r.status).sort(),[200,409]);
  const all=sqlite.prepare('SELECT * FROM orders').all();
  assert.equal(all.length,1);
  assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM invite_tokens WHERE status='active'").get().n,1);
  const count=()=>sqlite.prepare('SELECT booked_pizzas AS n FROM available_dates').get().n;
  assert.equal(count(),1);
  const {id,token_code:token}=all[0];
  const change=()=>manage({env,request:new Request(origin+'/api/order-manage',{method:'PATCH',body:JSON.stringify({id,token,action:'cancel'})})});
  sqlite.exec('UPDATE available_dates SET booked_pizzas=3');
  const cancel=await Promise.all([change(),change()]);
  assert.deepEqual(cancel.map(r=>r.status).sort(),[200,409]);
  assert.equal(count(),2);
  assert.equal(sqlite.prepare("SELECT status FROM invite_tokens WHERE code=?").get(token).status,'active');
  const result=await adminOrder({env,request:new Request(origin+'/api/order',{method:'PATCH',headers:{Authorization:'Bearer '+env.ADMIN_SECRET},body:JSON.stringify({id,action:'validate'})})});
  assert.equal(result.status,409);
});

test('Si la inserción falla, se revierten tanto el aforo como el canje del QR',async()=>{
  const {env,sqlite}=createDb();
  createOrders(sqlite);
  sqlite.exec(`INSERT INTO invite_tokens(code,status,max_pizzas_allowed) VALUES ('UNO','active',2);
    CREATE TRIGGER fallo BEFORE INSERT ON orders BEGIN SELECT RAISE(ABORT,'fallo local'); END;`);
  await assert.rejects(reserve(env,'UNO'),/fallo local/);
  assert.equal(sqlite.prepare('SELECT booked_pizzas FROM available_dates').get().booked_pizzas,0);
  assert.equal(sqlite.prepare('SELECT status FROM invite_tokens').get().status,'active');
});

test('Un pedido se asocia a Supabase verificado, con datos de carta y protección de premios',async t=>{
  const {env,sqlite}=createDb();
  sqlite.exec("INSERT INTO app_settings(key,value_json) VALUES ('prices_enabled','true')");
  createOrders(sqlite);
  sqlite.exec("INSERT INTO invite_tokens(code,status,max_pizzas_allowed) VALUES ('UNO','active',1),('DOS','active',1),('FJ-TEST','revoked',1)");
  sqlite.exec("INSERT INTO app_settings(key,value_json) VALUES ('custom_pizzas_enabled','true')");
  const send=(token_code,headers)=>order({env,request:new Request(origin+'/api/order',{method:'POST',headers,body:JSON.stringify({
    token_code,user_name:'Test',user_email:'form@example.invalid',user_phone:'123456789',service_date:'2099-12-10',pickup_slot:'21:00',
    items:[{name:'nombre de prueba',details:'texto de prueba',price:0,otro:5,meta:{dough:'gluten',base:'tomato',cheese:1,toppings:{basil:1}}}]
  })})});
  assert.equal((await send('UNO',{})).status,200);
  t.mock.method(globalThis,'fetch',async()=>Response.json({id:userId,email:'account@example.invalid',email_confirmed_at:'2026-01-03'}));
  assert.equal((await send('DOS',{Authorization:'Bearer test-token'})).status,200);
  const [a,b]=sqlite.prepare('SELECT user_email,items_json FROM orders ORDER BY rowid').all();
  assert.equal(a.user_email,'invitado');
  assert.equal(b.user_email,'account@example.invalid');
  const [item]=JSON.parse(b.items_json);
  assert.equal(item.name,'Pizza a Medida');
  assert.ok(item.price>0 && !('otro' in item) && !item.details.includes('texto de prueba'));
  for(const code of ['FJ-TEST','UNO']){
    const result=await changeToken({env,request:new Request(origin+'/api/tokens',{method:'PATCH',
      headers:{Authorization:'Bearer '+env.ADMIN_SECRET},body:JSON.stringify({code,status:'active'})})});
    assert.equal(result.status,409);
  }
});

test('Patata · invitación gratuita de inicio, tarifas opcionales y vuelta al modo gratuito',async t=>{
  const {env,sqlite}=createDb();
  t.after(()=>sqlite.close());
  createOrders(sqlite);
  sqlite.exec("INSERT INTO invite_tokens(code,status,max_pizzas_allowed) VALUES ('A','active',2),('B','active',2),('C','active',2)");
  const set=(prices_enabled,admin=true)=>saveMenu({env,request:new Request(origin+'/api/menu-settings',{method:'PUT',
    headers:admin?{Authorization:'Bearer '+env.ADMIN_SECRET}:{},body:JSON.stringify({prices_enabled})})});
  const send=(token_code,prices_enabled)=>order({env,request:new Request(origin+'/api/order',{method:'POST',body:JSON.stringify({
    token_code,prices_enabled,user_name:'Demo',user_phone:'123456789',service_date:'2099-12-10',pickup_slot:'21:00',
    items:[{meta:{classicId:globalThis.IFJ_MENU.CLASSICS[0].id,dough:'nogluten'}},{extra:'agua'},{extra:'cannolo'}]
  })})});
  assert.equal((await (await readMenu({env})).json()).prices_enabled,false);
  assert.equal((await set(true,false)).status,401);
  assert.equal((await set('false')).status,400);
  assert.equal((await (await send('A',true)).json()).total_price,0);
  assert.ok(JSON.parse(sqlite.prepare('SELECT items_json FROM orders').get().items_json).every(i=>i.price===0));
  assert.equal((await set(true)).status,200);
  assert.equal((await send('B',false)).status,409);
  assert.ok((await (await send('B',true)).json()).total_price>0);
  assert.equal((await set(false)).status,200);
  assert.equal((await (await send('C',true)).json()).total_price,0);
});

test('Avisos · una sola notificación tras insertar, sin datos de gestión ni alergias', async t=>{
  const {env,sqlite}=createDb();
  t.after(()=>sqlite.close());
  createOrders(sqlite);
  sqlite.exec("INSERT INTO invite_tokens(code,status,max_pizzas_allowed) VALUES ('PRIVADO','active',2)");
  const tasks=[], sent=[];
  env.RESERVAS={fetch:async (_,req)=>{sent.push(JSON.parse(req.body));throw Error('offline')}};
  const send=()=>order({env,waitUntil:p=>tasks.push(p),request:new Request(origin+'/api/order',{method:'POST',
    body:JSON.stringify({token_code:'PRIVADO',user_name:'María',user_phone:'123456789',service_date:'2099-12-10',
      pickup_slot:'21:00',allergies:'privado',allergy_consent:true,
      items:[{meta:{classicId:globalThis.IFJ_MENU.CLASSICS[0].id,dough:'gluten'}}]})})});
  const result=await (await send()).json();
  assert.ok(result.ok);
  assert.ok(!(await send()).ok);
  await Promise.all(tasks);
  assert.deepEqual(sent,[{id:result.order_id,name:'María',date:'2099-12-10',slot:'21:00',
    items:[globalThis.IFJ_MENU.CLASSICS[0].name]}]);
});

test('Carta · la yema antigua usa su ilustración y conserva la selección posterior', async()=>{
  const {sqlite,env}=createDb();
  createOrders(sqlite);
  await readMenu({env});
  const old={id:'custom_yema_de_huevo',name:'Yema de huevo',category:'Otros',price:1,allergens:[],icon:'/assets/cartoon/ing-basil.svg'};
  const other={...old,id:'custom_hierba',name:'Hierba'};
  sqlite.prepare("INSERT OR REPLACE INTO app_settings(key,value_json) VALUES ('custom_ingredients',?)").run(JSON.stringify([old,other]));
  const read=async()=> (await (await readMenu({env})).json()).custom_ingredients;
  const [yolk,herb]=await read();
  assert.equal(yolk.icon,'/assets/cartoon/ing-yema.svg');
  assert.deepEqual(yolk.allergens,['huevos']);
  assert.deepEqual(herb,other);
  const put=icon=>saveMenu({env,request:new Request(origin+'/api/menu-settings',{method:'PUT',headers:{Authorization:'Bearer '+env.ADMIN_SECRET},body:JSON.stringify({custom_ingredients:[{...yolk,icon,imageSelected:true}]})})});
  assert.equal((await put(old.icon)).ok,true);
  assert.equal((await read())[0].icon,old.icon);
  assert.equal((await put('https://example.org/img.svg')).ok,false);
});
