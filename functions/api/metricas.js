import {privateReply} from './fattoria/_session.js';
import {fallo, invalida, leerJSON, limitar, permitir, validarPeticion} from './coleccion/_comun.js';

export async function onRequest({request, env}) {
  const error = validarPeticion(request, ['POST']);
  if (error) return error;
  try {
    const datos = await leerJSON(request, 128);
    if (datos?.consentimiento !== true || Object.keys(datos).length !== 2 ||
        !['receta_abierta','sin_resultados'].includes(datos.evento)) return invalida();
    const db = env.FATTORIA_DB;
    const ahora = Date.now();
    if (!await permitir(db, 'web:metricas', ahora, 600)) return limitar(ahora);
    const cambio = await db.prepare(`INSERT INTO bottega_metricas(evento,total) VALUES (?,1)
      ON CONFLICT(evento) DO UPDATE SET total=total+1`).bind(datos.evento).run();
    return cambio.meta.changes === 1 ? privateReply({ok:true}) : fallo();
  } catch (e) { return fallo(e); }
}
