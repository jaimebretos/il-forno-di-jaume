import {temporada} from './temporada.js';
import {actualizar, aplicar, crearRegistro, hitos, prefijo, reproducir, version} from './reglas.js';
import {marcarHito} from './preferencia.js';
import {perfilLocal} from './perfil.js';
export {perfilLocal};

const tabla = 'partidas';
const memoria = new Map();
const temporales = new Set();
const canal = (() => {
  if (typeof window === 'undefined') return null;
  try { return new BroadcastChannel('ifj-coleccion'); } catch { return null; }
})();

function abrirBase() {
  return new Promise((resolve, reject) => {
    const solicitud = indexedDB.open('ifj-coleccion', 1);
    solicitud.onupgradeneeded = () => solicitud.result.createObjectStore(tabla);
    solicitud.onerror = () => reject(solicitud.error);
    let bloqueada = false;
    solicitud.onblocked = () => {
      bloqueada = true;
      reject(new Error('Almacén bloqueado'));
    };
    solicitud.onsuccess = () => bloqueada ? solicitud.result.close() : resolve(solicitud.result);
  });
}

function transaccion(db, clave, resolver) {
  // Sin esperas entre get y put. Dos pestañas serializan el ciclo completo.
  return new Promise((resolve, reject) => {
    const tx = db.transaction(tabla, 'readwrite');
    const almacen = tx.objectStore(tabla);
    const lectura = almacen.get(clave);
    let resultado;
    lectura.onsuccess = () => {
      try {
        resultado = resolver(lectura.result);
        if (resultado.cambio) almacen.put(resultado.registro, clave);
      } catch (error) {
        tx.abort();
        reject(error);
      }
    };
    tx.onabort = () => reject(tx.error);
    tx.oncomplete = () => resolve(resultado);
  });
}

export function validarCopia(copia, perfil, ahora) {
  const estado = reproducir(copia, perfil);
  if (copia.fecha > ahora) throw new RangeError('Comprueba la fecha del dispositivo.');
  return estado;
}

function restaurar(anterior, copia, perfil, ahora) {
  validarCopia(copia, perfil, ahora);
  // Solo un álbum vacío o una continuación exacta. Nunca sumar dos saldos.
  if (anterior.operaciones.length && (anterior.semilla !== copia.semilla ||
      anterior.inicio !== copia.inicio || prefijo(anterior) !== Math.min(prefijo(copia), anterior.operaciones.length) ||
      anterior.operaciones.some(({id, fecha}, i) =>
        copia.operaciones[i]?.id !== id || copia.operaciones[i]?.fecha !== fecha))) {
    throw new RangeError('La copia sustituiría progreso de este álbum.');
  }
  return {...copia, fecha:Math.max(anterior.fecha, copia.fecha)};
}

function resolverTurno(perfil, guardado, {id, semilla, copia}, ahora) {
  let registro = guardado ?? crearRegistro(perfil, crypto.getRandomValues(new Uint32Array(1))[0], ahora);
  if (copia) registro = restaurar(registro, copia, perfil, ahora);
  let estado = actualizar(reproducir(registro, perfil), ahora);
  const nuevo = id && (semilla === undefined || semilla === registro.semilla) &&
    aplicar(estado, id, ahora);
  if (nuevo) {
    estado = nuevo;
    registro = {...registro, version, clasicas:prefijo(registro), operaciones:[...registro.operaciones, {id, fecha:estado.fecha}]};
  }
  if (registro.fecha !== estado.fecha) registro = {...registro, fecha:estado.fecha};
  return {registro, estado, cambio:registro !== guardado, aceptado:!!nuevo};
}

function sesionTemporal(clave) {
  try { return JSON.parse(sessionStorage.getItem('temporal/' + clave)); } catch { return null; }
}

export async function turno(perfil, accion = {}) {
  const clave = temporada + '/' + perfil;
  let ultimo, db;
  const resolver = guardado => {
    ultimo = guardado;
    return resolverTurno(perfil, guardado, accion, Date.now());
  };
  if (!temporales.has(clave)) {
    try {
      db = await abrirBase();
      const resultado = await transaccion(db, clave, resolver);
      memoria.set(clave, resultado.registro);
      // Publicar solo después del commit. Las demás pestañas vuelven a leer su propia clave.
      if (resultado.cambio) canal?.postMessage(temporada);
      return {...resultado, temporal:false};
    } catch (error) {
      // Un registro inválido nunca se reemplaza por una partida en blanco.
      if (error instanceof RangeError) throw error;
      temporales.add(clave);
    } finally { db?.close(); }
  }
  // Un canje exige una escritura duradera. El resto del juego admite el modo temporal.
  if (accion.id?.startsWith('extra:')) throw Object.assign(Error(), {status:'almacenamiento'});
  const resultado = resolver(ultimo ?? memoria.get(clave) ?? sesionTemporal(clave));
  memoria.set(clave, resultado.registro);
  try { sessionStorage.setItem('temporal/' + clave, JSON.stringify(resultado.registro)); } catch {}
  return {...resultado, temporal:true};
}

export function alCambiar(fn) {
  canal?.addEventListener('message', e => { if (e.data === temporada) fn(); });
  window.addEventListener('forno:cromo', fn);
}

export async function guardarHito(tipo, cliente) {
  if (typeof tipo !== 'string' || !Object.hasOwn(hitos, tipo)) return;
  const auth = await cliente;
  const sesion = auth && (await auth.auth.getSession()).data.session;
  const perfil = await perfilLocal(sesion);
  if (marcarHito(perfil, tipo)) {
    canal?.postMessage(temporada);
    window.dispatchEvent(new Event('forno:cromo'));
    return;
  }
  const resultado = await turno(perfil, {id:'hito:' + tipo});
  if (resultado.aceptado) window.dispatchEvent(new Event('forno:cromo'));
}

// Consultar un posible origen no crea una partida ni adelanta su reloj.
export async function leerLocal(perfil) {
  const clave = temporada + '/' + perfil;
  let db;
  try {
    db = await abrirBase();
    const {registro} = await transaccion(db, clave, registro => ({registro}));
    if (registro && !temporales.has(clave)) return registro;
  } catch { /* Comprobar la copia de esta pestaña. */ }
  finally { db?.close(); }
  return memoria.get(clave) ?? sesionTemporal(clave);
}

const respaldo = (perfil, origen) => 'respaldo/' + temporada + '/' + perfil + '/' + origen;

// No cambiar la clave original al importar. La última copia por origen queda aparte.
export async function respaldar(perfil, registro) {
  const origen = registro.perfil;
  if (origen !== perfil && origen !== 'invitado') throw new RangeError();
  validarCopia(registro, origen, Date.now());
  const db = await abrirBase();
  try {
    await transaccion(db, respaldo(perfil, origen), () => ({registro, cambio:true}));
  } finally { db.close(); }
}

export async function recuperarRespaldo(perfil, origen) {
  const db = await abrirBase();
  try {
    const {registro} = await transaccion(db, respaldo(perfil, origen), registro => ({registro}));
    if (registro) reproducir(registro, origen);
    return registro;
  } finally { db.close(); }
}
