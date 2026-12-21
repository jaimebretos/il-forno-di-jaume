import {account, privateReply, sameOrigin, SessionError} from './fattoria/_session.js';
import {activa, nubeActiva} from '../../public/coleccion/activacion.js';
import {perfilLocal} from '../../public/coleccion/perfil.js';
import {cromos, temporada} from '../../public/coleccion/temporada.js';
import {actualizar, aplicar, hitos, nueva, reproducir, version} from '../../public/coleccion/reglas.js';

const limite = 64 * 1024;
const fallo = (error, status) => privateReply({error}, status);
const invalida = () => fallo('Operación o partida no válida.', 400);
const indisponible = () => fallo('Guardado de cuenta no disponible.', 503);
const tipos = new Set(['iniciar', 'adoptar', 'unir',
  ...cromos.map(c => 'forja:' + c.id), ...Object.keys(hitos).map(t => 'hito:' + t)]);

async function permitir(db, owner, ahora) {
  const minuto = Math.floor(ahora / 60000);
  const cambio = await db.prepare(`INSERT INTO coleccion_limites (owner, ventana, usadas) VALUES (?, ?, 1)
    ON CONFLICT(owner) DO UPDATE SET ventana=excluded.ventana,
      usadas=CASE WHEN ventana=excluded.ventana THEN usadas+1 ELSE 1 END
    WHERE ventana<>excluded.ventana OR usadas<60`).bind(owner, minuto).run();
  return cambio.meta.changes === 1;
}

// También acotar el cuerpo real si el encabezado se omite o declara menos bytes.
async function leerOrden(request) {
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
  if (orden?.temporada !== temporada || !Number.isSafeInteger(orden.revision) || orden.revision < 0 ||
      typeof orden.id !== 'string' || (!tipos.has(orden.id) && !/^sobre:[1-9]\d{0,8}$/.test(orden.id))) return null;
  const importa = orden.id === 'unir' || orden.id === 'adoptar';
  if (Object.keys(orden).length !== (importa ? 4 : 3)) return null;
  if (importa && (!Array.isArray(orden.registro?.operaciones) ||
      !orden.registro.operaciones.length || orden.registro.operaciones.length > 1024)) return null;
  return orden;
}

async function leer(db, owner, ahora) {
  const fila = await db.prepare('SELECT revision, partida FROM coleccion_partidas WHERE owner=? AND temporada=?')
    .bind(owner, temporada).first();
  if (!fila) return {revision:0, estado:null, locales:[]};
  const guardada = JSON.parse(fila.partida);
  if (guardada.version !== version) throw Error();
  return {...guardada, revision:fila.revision, estado:actualizar(guardada.estado, ahora)};
}

function respuesta(actual, aceptado = false, status = 200) {
  const {revision, locales} = actual;
  let estado = null;
  if (actual.estado) {
    // Solo el servidor necesita la semilla y los contadores de garantía.
    const {fecha, dia, disponibles, abiertos, ids, harina, hitos, emblema, ultimo} = actual.estado;
    estado = {fecha, dia, disponibles, abiertos, ids, harina, hitos, emblema, ultimo};
  }
  return privateReply({temporada, version, revision, estado, locales, aceptado}, status);
}

async function partidaLocal(registro, owner, ahora) {
  if (registro.fecha > ahora) return null;
  const perfil = registro.perfil === 'invitado' ? 'invitado' :
    await perfilLocal({user:{id:owner.slice('user:'.length)}});
  try { return reproducir(registro, perfil); } catch { return null; }
}

const semilla = () => crypto.getRandomValues(new Uint32Array(1))[0];

// Cada ID es una intención monotónica. Un reintento nunca se convierte en el siguiente sobre.
function yaAplicada({estado, descartados}, id) {
  if (!estado) return false;
  if (id.startsWith('sobre:')) return Number(id.slice(6)) <= estado.abiertos;
  if (id.startsWith('forja:')) return estado.ids.includes(id.slice(6));
  if (id.startsWith('hito:')) return estado.hitos.includes(id.slice(5)) || descartados.includes(id.slice(5));
  return id === 'iniciar';
}

function resolver(actual, id, local, ahora) {
  if (!actual.estado) {
    if (id === 'iniciar') return {estado:nueva(semilla(), ahora), locales:[], descartados:[]};
    if (id !== 'adoptar') return null;
    // Conservar lo que resulta de la reproducción. El azar futuro se decide aquí.
    return {estado:{...actualizar(local, ahora), semilla:semilla()}, locales:local.ids, descartados:[]};
  }
  const {estado, locales, descartados} = actual;
  if (id === 'unir') {
    const nuevos = local.ids.filter(c => !estado.ids.includes(c));
    const ids = [...estado.ids, ...nuevos];
    // No ejecutar de nuevo hitos de la copia ni transferir sus contadores, días o harina.
    const emblema = estado.emblema ?? (ids.length === cromos.length ? ahora : null);
    return {estado:{...estado, ids, emblema}, locales:[...locales, ...nuevos],
      descartados:[...new Set([...descartados, ...local.hitos])]};
  }
  const siguiente = aplicar(estado, id, ahora);
  if (!siguiente) return null;
  // Los hitos tienen origen local y valor exclusivamente cosmético.
  const nuevos = id.startsWith('hito:') ? siguiente.ids.slice(estado.ids.length) : [];
  return {estado:siguiente, locales:[...locales, ...nuevos], descartados};
}

export async function onRequest({request, env}) {
  const post = request.method === 'POST';
  if (!post && request.method !== 'GET') return fallo('Método no permitido.', 405);
  const sitio = request.headers.get('Sec-Fetch-Site');
  if (((post || request.headers.has('Origin')) && !sameOrigin(request)) || (sitio && sitio !== 'same-origin')) {
    return fallo('Origen no permitido.', 403);
  }
  if (!activa || !nubeActiva || env.COLECCION_NUBE === '0' || !env.FATTORIA_DB) return indisponible();
  if (new URL(request.url).search) return invalida();
  try {
    const {owner} = await account(request, env);
    const db = env.FATTORIA_DB;
    const ahora = Date.now();
    if (!await permitir(db, owner, ahora)) {
      return privateReply({error:'Demasiadas consultas.'}, 429, {'Retry-After':String(60 - Math.floor(ahora/1000)%60)});
    }
    const orden = post ? await leerOrden(request) : null;
    if (post && !orden) return invalida();
    const actual = await leer(db, owner, ahora);
    if (!post) return respuesta(actual);
    const {id, registro, revision} = orden;
    const local = registro && await partidaLocal(registro, owner, ahora);
    if (registro && !local) return invalida();
    if (revision !== actual.revision) return respuesta(actual, false, 409);
    if (yaAplicada(actual, id)) return respuesta(actual);
    if (id === 'adoptar' && actual.estado) return respuesta(actual, false, 409);
    if (id === 'unir' && actual.estado && local.ids.every(c => actual.estado.ids.includes(c))) return respuesta(actual);
    const cambio = resolver(actual, id, local, ahora);
    if (!cambio) return invalida();
    const partida = JSON.stringify({version, ...cambio});
    // Una sola escritura condicionada incluye progreso, procedencia e idempotencia.
    const resultado = revision === 0
      ? await db.prepare(`INSERT OR IGNORE INTO coleccion_partidas(owner, temporada, revision, partida, updated_at)
          VALUES (?, ?, 1, ?, ?)`).bind(owner, temporada, partida, ahora).run()
      : await db.prepare(`UPDATE coleccion_partidas SET revision=revision+1, partida=?, updated_at=?
          WHERE owner=? AND temporada=? AND revision=?`).bind(partida, ahora, owner, temporada, revision).run();
    if (resultado.meta.changes !== 1) return respuesta(await leer(db, owner, Date.now()), false, 409);
    return respuesta({...cambio, revision:revision+1}, true);
  } catch (error) {
    if (error instanceof SessionError) return fallo(error.message, error.status);
    return indisponible();
  }
}
