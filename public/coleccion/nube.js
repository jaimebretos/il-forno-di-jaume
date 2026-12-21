import {cromos, temporada} from './temporada.js';
import {destacados, hitos, reproducir, version} from './reglas.js';

const ids = new Set(cromos.map(c => c.id));
const natural = n => Number.isSafeInteger(n) && n >= 0;
const lista = (valor, admite) => Array.isArray(valor) && valor.every(admite) && new Set(valor).size === valor.length;

function validar(datos) {
  if (datos?.temporada !== temporada || datos.version !== version || !natural(datos.revision) ||
      typeof datos.aceptado !== 'boolean' || !lista(datos.locales, id => ids.has(id))) return false;
  const e = datos.estado;
  if (!datos.revision) return e === null && !datos.locales.length && !datos.aceptado;
  return e && [e.fecha,e.dia,e.abiertos,e.disponibles,e.harina].every(natural) && e.disponibles <= 2 &&
    lista(e.ids, id => ids.has(id)) && datos.locales.every(id => e.ids.includes(id)) &&
    lista(e.hitos, t => Object.hasOwn(hitos,t)) && (e.emblema === null || natural(e.emblema)) &&
    Array.isArray(e.ultimo) && e.ultimo.length === (e.abiertos ? 3 : 0) &&
    e.ultimo.every(c => c && e.ids.includes(c.id) && natural(c.harina));
}

export function comparar(registro, perfil, actual) {
  if (registro.operaciones?.length > 1024 || registro.fecha > Date.now()) throw new RangeError();
  const local = reproducir(registro, perfil, {paraCuenta:true});
  const anteriores = actual.estado?.ids ?? [];
  const nuevos = local.ids.filter(id => !anteriores.includes(id));
  return {nuevos, total:anteriores.length + nuevos.length, local, revision:actual.revision};
}

function fallo(status) {
  return Object.assign(new Error('Guardado de cuenta interrumpido.'), {status});
}

// Una instancia por identidad. Las respuestas tardías no cambian la cuenta nueva.
export class CuentaT1 {
  constructor(sesion, enviar = fetch.bind(globalThis)) {
    this.sesion = sesion;
    this.enviar = enviar;
    this.cierre = new AbortController();
    this.actual = null;
  }

  cerrar() {
    this.cierre.abort();
    this.sesion = this.actual = null;
  }

  async peticion(orden) {
    if (!this.sesion?.access_token) throw fallo(401);
    const headers = {Authorization:'Bearer ' + this.sesion.access_token};
    if (orden) headers['Content-Type'] = 'application/json';
    const canje = orden?.modo === 'cuenta';
    const respuesta = await this.enviar(canje ? '/api/coleccion/canje' : '/api/coleccion', {
      referrerPolicy:'no-referrer',
      method:orden ? 'POST' : 'GET', cache:'no-store', headers,
      body:orden ? JSON.stringify(orden) : undefined,
      signal:AbortSignal.any([this.cierre.signal, AbortSignal.timeout(10000)])
    });
    this.cierre.signal.throwIfAborted();
    if (!respuesta.ok) throw fallo(respuesta.status);
    const datos = await respuesta.json();
    this.cierre.signal.throwIfAborted();
    if (!validar(datos) || datos.revision < (this.actual?.revision ?? 0)) throw fallo(502);
    if (canje) {
      const sobre = datos.sobre;
      if (!datos.estado || !natural(sobre?.abiertos) || !sobre.abiertos || sobre.abiertos > datos.estado.abiertos ||
          !Array.isArray(sobre.ultimo) || sobre.ultimo.length !== 3 ||
          !destacados.includes(sobre.ultimo[0]?.id) ||
          !sobre.ultimo.every(c => c && datos.estado.ids.includes(c.id) && natural(c.harina))) throw fallo(502);
    }
    this.actual = datos;
    return datos;
  }

  canjear(codigo) { return this.peticion({temporada, modo:'cuenta', codigo}); }

  consultar() { return this.peticion(); }

  async ejecutar(id, registro) {
    if (!this.actual) await this.consultar();
    for (let intento = 0; intento < 3; intento++) {
      try {
        return await this.peticion({temporada, revision:this.actual.revision, id, registro});
      } catch (error) {
        if (error.status !== 409) throw error;
        await this.consultar();
        // La confirmación de una vista previa pertenece solo a esa revisión.
        if (registro) throw error;
        // Reenviar la misma intención, nunca recalcular el ordinal del sobre.
      }
    }
    throw fallo(409);
  }
}
