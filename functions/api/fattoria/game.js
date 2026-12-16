import { alerts } from './_alerts.js';
import { FarmError, normalize } from '../../../public/fattoria/game-rules.js';
import { readSettings } from './settings.js';
import { act, newFarm } from './_game.js';
import { account, guestOwner, privateReply, sameOrigin, SessionError, uuid } from './_session.js';
import { madridDayKey, missionServices, nextMadridDayAt, prepareMissions } from './_missions.js';
import { activeLimit } from '../../../public/fattoria/rewards.js';
import { assignReward, buyTicket, DAY, random, revealTicket, rolloverTickets } from './_tickets.js';

export async function onRequest({ request, env }) {
  const url = new URL(request.url);
  const post = request.method === 'POST';
  if (!post && request.method !== 'GET') return privateReply({ error: 'Método no permitido' }, 405);
  if (post && !sameOrigin(request)) return privateReply({ error: 'Origen no válido' }, 403);
  const db = env.FATTORIA_DB;
  if (!db) return privateReply({ error: 'La granja está pendiente de activación.' }, 503);
  const headers = {};
  const reply = (data, status) => privateReply(data, status, headers);
  let owner, email, mode, confirmed;
  try {
    if (request.headers.has('Authorization')) {
      ({ owner, email, confirmed } = await account(request, env));
      mode = 'user';
    } else if (url.searchParams.get('modo') === 'juego' ||
      (env.FATTORIA_GUEST === 'preview' && url.hostname.endsWith('.pages.dev'))) {
      owner = guestOwner(request);
      mode = 'guest';
      if (!owner) {
        if (post) return reply({ error: 'Abre primero la granja.' }, 401);
        const key = crypto.randomUUID();
        owner = 'guest:' + key;
        // Local HTTP development is allowed by modern browsers on loopback.
        headers['Set-Cookie'] = '__Host-fattoria=' + key + '; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=2592000';
      }
    } else {
      return reply({ error: 'Inicia sesión desde la pizzería.' }, 401);
    }
  } catch (error) {
    if (error instanceof SessionError) return reply({ error: error.message }, error.status);
    throw error;
  }
  const read = () => db.prepare('SELECT revision,state FROM fattoria_farms WHERE owner=?').bind(owner).first();
  const lab = url.hostname === 'feature-granja-movil.il-forno-di-jaume.pages.dev';
  const cmd = post ? await request.json().catch(() => null) : null;
  if (post && (!cmd || typeof cmd.id !== 'string' || !uuid.test(cmd.id) ||
      typeof cmd.kind !== 'string' || !Number.isSafeInteger(cmd.revision) || cmd.revision < 0)) {
    return reply({ error: 'Acción no válida' }, 400);
  }
  const priorAction = () => db.prepare('SELECT action FROM fattoria_actions WHERE owner=? AND request_id=?')
    .bind(owner, cmd.id).first();
  const [config, current, previous] = await Promise.all([readSettings(env), read(), post ? priorAction() : null]);
  if (lab) Object.assign(config, { speedMultiplier: 1/20, ticketCooldownSeconds: config.ticketCooldownSeconds/20,
    realPrizes: false, lab: true });
  function accelerate(farm, now) {
    if (!lab || farm.lab20) return;
    farm.lab20 = true;
    farm.coins = 100000;
    farm.xp = Math.max(farm.xp, config.levelsXp.at(-1));
    for (const item of [...farm.plots,...farm.mills,...farm.ovens]) {
      if (item?.ready > now) item.ready = now + (item.ready-now)/20;
    }
    if (farm.nextWoodAt > now) farm.nextWoodAt = now + (farm.nextWoodAt-now)/20;
    normalize(farm, config);
  }
  if (url.hostname.endsWith('.pages.dev') || (env.SITE_URL === 'https://fornodijaume.com' &&
      (url.hostname !== 'fornodijaume.com' || (mode === 'user' && !confirmed)))) config.realPrizes = false;
  let row = current;
  if (!row) {
    const initial = newFarm(config);
    accelerate(initial, Date.now());
    await db.prepare('INSERT OR IGNORE INTO fattoria_farms(owner,revision,state) VALUES(?,0,?)')
      .bind(owner, JSON.stringify(initial)).run();
    row = await read();
  }
  // Persistir también los tiempos ya iniciados al abrir una partida anterior.
  if (lab && !JSON.parse(row.state).lab20) {
    const existing = normalize(JSON.parse(row.state), config);
    accelerate(existing, Date.now());
    await db.prepare('UPDATE fattoria_farms SET revision=revision+1,state=?,last_request=?,last_action=? WHERE owner=? AND revision=?')
      .bind(JSON.stringify(existing),crypto.randomUUID(),'lab20',owner,row.revision).run();
    row = await read();
  }
  function prepareState(row, now) {
    const farm = normalize(JSON.parse(row.state), config);
    const dayKey = madridDayKey(now);
    rolloverTickets(farm, dayKey);
    prepareMissions(farm, config, owner, dayKey);
    return { farm, config, revision: row.revision, now, mode };
  }
  async function sendState(row) {
    const state = prepareState(row, Date.now());
    state.nextDayAt = nextMadridDayAt(state.now);
    delete state.farm.operation;
    if (mode === 'user' && state.farm.prizes.some(prize => !prize.demo && prize.expiresAt)) {
      const { results } = await db.prepare('SELECT code,redeemed_at FROM fattoria_prizes WHERE owner=?')
        .bind(owner).all();
      const redeemed = new Map(results.map(prize => [prize.code, prize.redeemed_at]));
      for (const prize of state.farm.prizes) {
        if (redeemed.has(prize.code)) prize.redeemed = redeemed.get(prize.code) !== null;
      }
    }
    return reply(state);
  }
  if (!post) return sendState(row);
  const action = JSON.stringify([cmd.kind, cmd.slot, cmd.crop, cmd.revision, cmd.building,
    cmd.recipe, cmd.resource, cmd.amount, cmd.mission, cmd.tier, cmd.ticketId, cmd.batch, cmd.repeat]);
  const replay = async () => {
    const saved = previous ?? await priorAction();
    if (!saved) return reply({ error: 'La granja ha cambiado. Revisa su estado.' }, 409);
    return saved.action === action ? sendState(await read()) : reply({ error: 'Identificador reutilizado' }, 409);
  };
  if (cmd.revision !== row.revision) return replay();
  if (previous) return reply({ error: 'Identificador reutilizado' }, 409);

  const { farm, now } = prepareState(row, Date.now());
  const services = missionServices(farm, config);
  services.revealTicket = ticketId => revealTicket(farm, now, ticketId);
  let prize;
  if (cmd.kind === 'box') {
    const cutoff = now - config.prizeSpacingDays * DAY;
    const recent = config.realPrizes && (
      farm.prizes.some(item => !item.demo && item.at > cutoff) ||
      await db.prepare('SELECT 1 FROM fattoria_prizes WHERE owner=? AND demo=0 AND created_at>? LIMIT 1')
        .bind(owner, cutoff).first());
    services.buyTicket = () => { prize = buyTicket(farm, config, { now, mode, recentRealPrize: recent }); };
  }
  try { act(farm, cmd, now, config, random, services); }
  catch (error) {
    if (error instanceof FarmError) return reply({ error: error.message }, 409);
    throw error;
  }
  prepareMissions(farm, config, owner, madridDayKey(now));
  // A fresh operation marker ties the audit and prize inserts to this exact optimistic write.
  const operation = crypto.randomUUID();
  farm.operation = operation;
  const update = db.prepare('UPDATE fattoria_farms SET revision=revision+1,state=?,last_request=?,last_action=? WHERE owner=? AND revision=?')
    .bind(JSON.stringify(farm), cmd.id, action, owner, row.revision);
  let result;
  if (cmd.kind === 'box') {
    // D1 serializa todo el batch. Si se agota el cupo, la misma tirada conserva la invitación.
    const real = prize && !prize.demo;
    const capped = real && prize.type !== 'invite';
    const writes = [];
    if (capped) {
      writes.push(db.prepare(`UPDATE fattoria_farms SET revision=revision+1,state=?,last_request=?,last_action=?
        WHERE owner=? AND revision=? AND
        (SELECT COUNT(*) FROM fattoria_prizes WHERE code GLOB ? AND demo=0 AND redeemed_at IS NULL AND expires_at>?) < ?`)
        .bind(JSON.stringify(farm), cmd.id, action, owner, row.revision, 'FJ-'+prize.type.toUpperCase()+'-*', now, activeLimit));
      assignReward(farm, prize, 'invite');
      writes.push(db.prepare('UPDATE fattoria_farms SET revision=revision+1,state=?,last_request=?,last_action=? WHERE owner=? AND revision=?')
        .bind(JSON.stringify(farm), cmd.id, action, owner, row.revision));
    } else writes.push(update);
    const committed = " FROM fattoria_farms WHERE owner=? AND json_extract(state,'$.operation')=?";
    if (prize) {
      writes.push(db.prepare(`INSERT INTO fattoria_prizes(code,owner,user_email,prize_label,demo,created_at,expires_at)
        SELECT json_extract(state,'$.lastBox.code'),owner,?,json_extract(state,'$.lastBox.label'),?,?,?` + committed)
        .bind(email ?? null, Number(prize.demo), prize.at, prize.expiresAt, owner, operation));
    }
    if (real) writes.push(...alerts(db,request,owner,operation,now,config.emailAlerts));
    writes.push(db.prepare(`INSERT INTO fattoria_audit_log(owner,event_type,detail_json,created_at)
      SELECT owner,'ticket_bought',json_set(?, '$.code',json_extract(state,'$.lastBox.code'),
      '$.type',json_extract(state,'$.lastBox.type')),?` + committed).bind(JSON.stringify({
        requestId: cmd.id, day: farm.ticketDay, cost: config.ticketCostCoins,
        outcome: prize ? (prize.demo ? 'demo' : 'real') : 'none', consolation: farm.lastBox.consolation
      }), now, owner, operation));
    const results = await db.batch(writes);
    result = results[0].meta.changes || !capped ? results[0] : results[1];
  } else {
    result = await update.run();
  }
  if (!result.meta.changes) return replay();
  // Los boletos pueden cambiar de tipo dentro del batch por el límite de premios.
  return sendState(cmd.kind === 'box' ? await read() : { revision: row.revision + 1, state: JSON.stringify(farm) });
}
