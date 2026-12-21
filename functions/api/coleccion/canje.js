import {account, privateReply} from '../fattoria/_session.js';
import {activa, nubeActiva} from '../../../public/coleccion/activacion.js';
import {temporada} from '../../../public/coleccion/temporada.js';
import {aplicar, nueva, version} from '../../../public/coleccion/reglas.js';
import {fallo, formato, invalida, leer, leerJSON, limitar, permitir, respuesta, semilla, validarPeticion} from './_comun.js';

const cerrada = () => privateReply({error:'Campaña no disponible.'}, 410);
const vigente = 'temporada=? AND codigo=? AND activa=1 AND inicio<=? AND fin>?';

async function canjear(db, owner, codigo) {
  // Volver a calcular sobre la última revisión si coincide con otra apertura.
  for (let intento = 0; intento < 3; intento++) {
    const anterior = await db.prepare('SELECT resultado FROM coleccion_canjes WHERE owner=? AND temporada=? AND codigo=?')
      .bind(owner, temporada, codigo).first();
    const actual = await leer(db, owner, Date.now());
    if (anterior) return respuesta(actual, false, 200, JSON.parse(anterior.resultado));
    const ahora = Date.now();
    const campana = await db.prepare('SELECT destacado FROM coleccion_campanas WHERE ' + vigente)
      .bind(temporada, codigo, ahora, ahora).first();
    if (!campana) return cerrada();
    const estado = aplicar(actual.estado ?? nueva(semilla(), ahora), 'extra:' + campana.destacado, ahora);
    if (!estado) continue;
    const cambio = {version, estado, locales:actual.locales, descartados:actual.descartados ?? []};
    const sobre = {abiertos:estado.abiertos, ultimo:estado.ultimo};
    const fecha = Date.now();
    // Una transacción D1. Comprobar vigencia y revisión dentro del lote. La segunda
    // sentencia solo registra el sobre si la primera escribió la partida. Un fallo
    // de la PK o de cualquier sentencia revierte ambas.
    const [escritura] = await db.batch([
      db.prepare(`INSERT INTO coleccion_partidas(owner,temporada,revision,partida,updated_at)
        SELECT ?,?,?,?,? FROM coleccion_campanas WHERE ${vigente} AND destacado=?
          AND NOT EXISTS (SELECT 1 FROM coleccion_canjes WHERE owner=? AND temporada=? AND codigo=?)
        ON CONFLICT(owner,temporada) DO UPDATE SET revision=excluded.revision,
          partida=excluded.partida, updated_at=excluded.updated_at WHERE coleccion_partidas.revision=?`)
        .bind(owner, temporada, actual.revision+1, JSON.stringify(cambio), fecha, temporada, codigo,
          fecha, fecha, campana.destacado, owner, temporada, codigo, actual.revision),
      db.prepare(`INSERT INTO coleccion_canjes(owner,temporada,codigo,resultado,creado)
        SELECT ?,?,?,?,? WHERE changes()=1`).bind(owner, temporada, codigo, JSON.stringify(sobre), fecha)
    ]);
    if (escritura.meta.changes === 1) return respuesta({...cambio, revision:actual.revision+1}, true, 200, sobre);
  }
  return privateReply({error:'Vuelve a confirmar el código.'}, 409);
}

export async function onRequest({request, env}) {
  const error = validarPeticion(request, ['POST']);
  if (error) return error;
  const db = env.FATTORIA_DB;
  if (!activa || !db) return fallo();
  try {
    const datos = await leerJSON(request);
    if (datos?.temporada !== temporada || !formato(datos.codigo) || Object.keys(datos).length !== 3 ||
        !['local','cuenta'].includes(datos.modo)) return invalida();
    const {codigo, modo} = datos;
    if (modo === 'cuenta' && (!nubeActiva || env.COLECCION_NUBE === '0')) return fallo();
    if (modo === 'local' && request.headers.has('Authorization')) return invalida();
    const owner = modo === 'cuenta' ? (await account(request, env)).owner : null;
    const ahora = Date.now();
    if (!await permitir(db, owner ?? 'web:canje', ahora, owner ? 60 : 120)) return limitar(ahora);
    if (owner) return await canjear(db, owner, codigo);

    // Una solicitud anónima válida no acredita entrega ni identifica al navegador.
    const fecha = Date.now();
    const fila = await db.prepare(`UPDATE coleccion_campanas SET solicitudes=solicitudes+1
      WHERE ${vigente} RETURNING destacado`).bind(temporada, codigo, fecha, fecha).first();
    return fila ? privateReply({temporada, destacado:fila.destacado}) : cerrada();
  } catch (e) { return fallo(e); }
}
