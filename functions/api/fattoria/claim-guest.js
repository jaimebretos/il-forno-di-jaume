import { normalize, newFarm } from '../../../public/fattoria/game-rules.js';
import { account, guestOwner, privateReply, sameOrigin, SessionError } from './_session.js';
import { readSettings } from './settings.js';

export async function onRequestPost({ request, env }) {
  const reply = privateReply;
  if (!sameOrigin(request)) return reply({ error: 'Origen no válido.' }, 403);
  try {
    const { owner } = await account(request, env);
    const body = await request.json().catch(() => null);
    if (!body || body.welcome !== true || Object.keys(body).length !== 1) {
      return reply({ error: 'Solicitud de bienvenida no válida.' }, 400);
    }
    const guest = guestOwner(request);
    const db = env.FATTORIA_DB;
    if (!db) return reply({ error: 'La granja está pendiente de activación.' }, 503);
    const config = await readSettings(env);
    const read = key => db.prepare('SELECT state,revision FROM fattoria_farms WHERE owner=?').bind(key).first();
    const guestRow = guest && await read(guest);
    const guestFarm = guestRow && normalize(JSON.parse(guestRow.state), config);
    if (!guestFarm || (guestFarm.level < config.welcome.level && !guestFarm.prizes.some(prize => prize.demo))) {
      return reply({ error: 'La partida de invitado todavía no cumple los requisitos.' }, 409);
    }
    const initial = newFarm(config);
    await db.prepare('INSERT OR IGNORE INTO fattoria_farms(owner,revision,state) VALUES(?,0,?)')
      .bind(owner, JSON.stringify(initial)).run();
    const row = await read(owner);
    const farm = normalize(JSON.parse(row.state), config);
    if (row.revision !== 0 || farm.level !== 1 || farm.xp !== 0) {
      return reply({ error: 'El paquete solo está disponible para cuentas sin progreso.' }, 409);
    }
    const operation = crypto.randomUUID();
    initial.xp = config.levelsXp[config.welcome.level - 1];
    initial.coins = config.welcome.coins;
    initial.operation = operation;
    normalize(initial, config);
    const [result] = await db.batch([
      db.prepare("UPDATE fattoria_farms SET revision=1,state=?,last_request=?,last_action='claim_guest' " +
        "WHERE owner=? AND revision=0 AND json_extract(state,'$.xp')=0 " +
        "AND NOT EXISTS (SELECT 1 FROM fattoria_audit_log WHERE owner=? AND event_type='guest_claimed')")
        .bind(JSON.stringify(initial), operation, owner, guest),
      db.prepare("INSERT INTO fattoria_audit_log(owner,event_type,detail_json,created_at) " +
        "SELECT ?,'guest_claimed',?,? WHERE EXISTS (SELECT 1 FROM fattoria_farms WHERE owner=? AND last_request=?)")
        .bind(guest, JSON.stringify({ account: owner }), Date.now(), owner, operation)
    ]);
    return result.meta.changes ? reply({ ok: true }) : reply({ error: 'Ese paquete ya no está disponible.' }, 409);
  } catch (error) {
    if (error instanceof SessionError) return reply({ error: error.message }, error.status);
    throw error;
  }
}
