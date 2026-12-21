import {isAdminAuthorized} from '../_utils.js';
import {privateReply} from '../fattoria/_session.js';
import {temporada} from '../../../public/coleccion/temporada.js';
import {fallo, formato, invalida, leerJSON, validarPeticion} from './_comun.js';

const fecha = n => Number.isSafeInteger(n) && n > 0 && n < 253402214400000;

export async function onRequest({request, env}) {
  const error = validarPeticion(request, ['GET','PATCH']);
  if (error) return error;
  try {
    if (request.headers.get('X-Forno-Panel') !== '1' || !await isAdminAuthorized(request, env)) {
      return privateReply({error:'Acceso denegado.'}, 401);
    }
    const db = env.FATTORIA_DB;
    if (request.method === 'PATCH') {
      const datos = await leerJSON(request);
      if (datos?.temporada !== temporada || !formato(datos.codigo) || Object.keys(datos).length !== 6) return invalida();
      const {codigo, activa, inicio, fin, revision} = datos;
      const sinFechas = !activa && inicio === null && fin === null;
      if (typeof activa !== 'boolean' || !Number.isSafeInteger(revision) || revision < 0 ||
          (!sinFechas && !(fecha(inicio) && fecha(fin) && inicio < fin))) return invalida();
      const r = await db.prepare(`UPDATE coleccion_campanas SET activa=?, inicio=?, fin=?, revision=revision+1
        WHERE temporada=? AND codigo=? AND revision=?`).bind(+activa, inicio, fin, temporada, codigo, revision).run();
      if (r.meta.changes !== 1) return privateReply({error:'Actualiza antes de guardar.'}, 409);
      return privateReply({ok:true});
    }
    const {results} = await db.prepare(`SELECT c.codigo,c.destacado,c.activa,c.inicio,c.fin,c.revision,c.solicitudes,
      (SELECT COUNT(*) FROM coleccion_canjes r WHERE r.temporada=c.temporada AND r.codigo=c.codigo) AS confirmados
      FROM coleccion_campanas c WHERE c.temporada=? ORDER BY c.codigo`).bind(temporada).all();
    const metricas = await db.prepare(`SELECT COALESCE(SUM(total) FILTER (WHERE evento='receta_abierta'),0) AS aperturas,
      COALESCE(SUM(total) FILTER (WHERE evento='sin_resultados'),0) AS vacias FROM bottega_metricas`).first();
    return privateReply({temporada, ahora:Date.now(), campanas:results, metricas});
  } catch (e) { return fallo(e); }
}
