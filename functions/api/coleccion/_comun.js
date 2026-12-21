import {privateReply, sameOrigin, SessionError} from '../fattoria/_session.js';
import {temporada} from '../../../public/coleccion/temporada.js';
import {actualizar, version} from '../../../public/coleccion/reglas.js';

export function limitar(ahora) {
  return privateReply({error:'Demasiadas consultas.'}, 429, {'Retry-After':String(60 - Math.floor(ahora/1000)%60)});
}

export async function permitir(db, owner, ahora, maximo = 60) {
  const minuto = Math.floor(ahora / 60000);
  const cambio = await db.prepare(`INSERT INTO coleccion_limites (owner, ventana, usadas) VALUES (?, ?, 1)
    ON CONFLICT(owner) DO UPDATE SET ventana=excluded.ventana,
      usadas=CASE WHEN ventana=excluded.ventana THEN usadas+1 ELSE 1 END
    WHERE ventana<>excluded.ventana OR usadas<?`).bind(owner, minuto, maximo).run();
  return cambio.meta.changes === 1;
}

// También acotar el cuerpo real si el encabezado se omite o declara menos bytes.
export async function leerJSON(request, limite = 1024) {
  const tipo = request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase();
  if (tipo !== 'application/json') throw new SessionError('Se requiere JSON.', 415);
  if (!request.body) return null;
  const reader = request.body.getReader();
  const decodificador = new TextDecoder();
  let bytes = 0, texto = '';
  for (;;) {
    const {value, done} = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > limite) {
      void reader.cancel().catch(() => {});
      throw new SessionError('Solicitud demasiado grande.', 413);
    }
    texto += decodificador.decode(value, {stream:true});
  }
  let orden;
  try { orden = JSON.parse(texto + decodificador.decode()); } catch { return null; }
  return orden;
}

export async function leer(db, owner, ahora) {
  const fila = await db.prepare('SELECT revision, partida FROM coleccion_partidas WHERE owner=? AND temporada=?')
    .bind(owner, temporada).first();
  if (!fila) return {revision:0, estado:null, locales:[]};
  const guardada = JSON.parse(fila.partida);
  if (![1, version].includes(guardada.version)) throw Error();
  return {...guardada, revision:fila.revision, estado:actualizar(guardada.estado, ahora)};
}

export function respuesta(actual, aceptado = false, status = 200, sobre) {
  const {revision, locales} = actual;
  let estado = null;
  if (actual.estado) {
    // Solo el servidor necesita la semilla y los contadores de garantía.
    const {fecha, dia, disponibles, abiertos, ids, harina, hitos, emblema, ultimo} = actual.estado;
    estado = {fecha, dia, disponibles, abiertos, ids, harina, hitos, emblema, ultimo};
  }
  return privateReply({temporada, version, revision, estado, locales, aceptado, sobre}, status);
}

export const semilla = () => crypto.getRandomValues(new Uint32Array(1))[0];

export function validarPeticion(request, metodos) {
  if (!metodos.includes(request.method)) return privateReply({error:'Método no permitido.'}, 405);
  const origen = request.headers.get('Origin');
  const sitio = request.headers.get('Sec-Fetch-Site');
  const url = new URL(request.url);
  if (((request.method !== 'GET' || origen !== null) && !sameOrigin(request)) ||
      (sitio && sitio !== 'same-origin')) return privateReply({error:'Origen no permitido.'}, 403);
  if (url.search) return privateReply({error:'No se admiten parámetros.'}, 400);
}

export const formato = codigo => typeof codigo === 'string' && /^CASO0[1-6]$/.test(codigo);
export const invalida = () => privateReply({error:'Solicitud no válida.'}, 400);
export const fallo = e => e instanceof SessionError ? privateReply({error:e.message}, e.status) :
  privateReply({error:'Servicio no disponible.'}, 503);
