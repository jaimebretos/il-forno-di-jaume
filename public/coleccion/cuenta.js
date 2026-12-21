import {cromos} from './temporada.js';
import {CuentaT1, comparar} from './nube.js';
import {leerLocal, respaldar, recuperarRespaldo} from './archivo.js';
import {usaNube, elegirNube, confirmarHitos} from './preferencia.js';

const el = id => document.getElementById(id);
const nombre = origen => origen === 'invitado' ? 'Invitado' : 'Perfil local';
const inicio = 'Consulta tu cuenta para continuar en otro dispositivo. Tú eliges si unes los cromos.';

export function descargar(registro) {
  const enlace = document.createElement('a');
  const archivo = new Blob([JSON.stringify(registro)], {type:'application/json'});
  enlace.href = URL.createObjectURL(archivo);
  enlace.download = 'La-Collezione-T1.json';
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(enlace.href), 10000);
}

// La cuenta nunca sustituye el registro de la pestaña ni la partida de invitado.
export class PanelCuenta {
  constructor(perfil, sesion, cambiar) {
    this.perfil = perfil;
    this.api = new CuentaT1(sesion);
    this.cambiar = cambiar;
    this.activa = usaNube(perfil);
    this.ocupada = false;
    el('nube').hidden = false;
    el('nube').removeAttribute('aria-busy');
    el('comparar').inert = el('desconectar').disabled = false;
    el('consultar').onclick = () => this.tarea(() => this.preparar());
    el('origen-local').onchange = () => this.previsualizar();
    el('unir').onclick = () => this.tarea(() => this.unir());
    el('usar-cuenta').onclick = () => this.tarea(async () => {
      if (!this.api.actual.estado) await this.api.ejecutar('iniciar');
      this.entrar();
    });
    el('separar').onclick = el('volver-cuenta').onclick = () => {
      this.cancelar();
      if (this.activa && this.api.actual?.estado) this.cambiar(this.api.actual);
      this.indicar('Las partidas siguen separadas.');
      el('consultar').focus();
    };
    el('desconectar').onclick = () => {
      if (this.enviando) return;
      this.activa = false;
      elegirNube(perfil, false);
      this.cancelar();
      this.indicar('La partida de cuenta se conserva. Ahora juegas en este dispositivo.');
      this.cambiar(null);
      el('consultar').focus();
    };
    el('reintentar').onclick = () => this.activa ? this.cambiar(null) : el('consultar').click();
    this.cancelar();
    this.indicar(this.activa ? 'Recuperando tu álbum…' : inicio);
    this.copias();
  }

  cerrar() {
    this.cerrada = true;
    this.api.cerrar();
    this.cancelar();
    el('nube').hidden = true;
    el('respaldos').replaceChildren();
    el('estado-nube').textContent = '';
  }

  cancelar() {
    this.origenes = null;
    this.vista = null;
    el('comparar').hidden = true;
    el('mesa').inert = el('familias').inert = false;
    el('origen-local').replaceChildren();
    for (const id of ['actual','diferencia','detalle-union']) el(id).textContent = '';
  }

  indicar(texto, error = false, sesion = false) {
    if (this.cerrada) return;
    el('modo').textContent = this.activa ? 'Álbum de tu cuenta' : 'Guardado en este dispositivo';
    el('estado-nube').textContent = texto;
    el('nube').toggleAttribute('data-error', error);
    el('consultar').textContent = this.activa ? 'Revisar partidas' : 'Consultar mi cuenta';
    el('consultar').hidden = !!this.origenes || error;
    el('desconectar').hidden = !this.activa;
    el('acceder').hidden = !sesion;
    el('reintentar').hidden = !error;
  }

  async copias() {
    const botones = [];
    for (const origen of ['invitado',this.perfil]) {
      const copia = await recuperarRespaldo(this.perfil, origen).catch(() => null);
      if (this.cerrada) return;
      if (!copia) continue;
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'texto';
      boton.textContent = 'Copia previa · ' + nombre(origen);
      boton.onclick = () => descargar(copia);
      botones.push(boton);
    }
    el('respaldos').replaceChildren(...botones);
  }

  async preparar() {
    const actual = await this.api.consultar();
    const origenes = new Map();
    for (const origen of ['invitado', this.perfil]) {
      const copia = await leerLocal(origen);
      if (copia?.operaciones?.length) origenes.set(origen, copia);
    }
    if (this.cerrada) return;
    this.origenes = origenes;
    const e = actual.estado;
    el('actual').textContent = e ? e.ids.length + '/' + cromos.length + ' cromos · ' + e.harina + ' de Harina Dorada · ' +
      e.disponibles + (e.disponibles === 1 ? ' sobre disponible.' : ' sobres disponibles.') : 'Todavía no tienes álbum en esta cuenta.';
    el('usar-cuenta').textContent = e ? 'Abrir álbum de cuenta' : 'Empezar un álbum nuevo en la cuenta';
    el('usar-cuenta').hidden = this.activa && !!e;
    el('opciones-copia').hidden = !origenes.size;
    el('origen-local').replaceChildren(...Array.from(origenes.keys(), k => new Option(nombre(k), k)));
    if (origenes.size) this.previsualizar();
    el('comparar').hidden = false;
    el('mesa').inert = el('familias').inert = true;
    this.indicar('Revisa las partidas antes de decidir. No se ha enviado ninguna copia.');
  }

  previsualizar() {
    const origen = el('origen-local').value;
    const registro = this.origenes.get(origen);
    this.vista = null;
    el('unir').disabled = true;
    el('detalle-union').textContent = '';
    try {
      const vista = comparar(registro, origen, this.api.actual);
      this.vista = {...vista, registro};
      const diferencia = el('diferencia');
      diferencia.textContent = vista.nuevos.length ?
        'Cromos nuevos · ' + vista.nuevos.length + '. Tendrás ' + vista.total + '/' + cromos.length + '. ' :
        'Ya tienes todos los cromos de esta partida en tu cuenta.';
      vista.nuevos.forEach((id, i) => {
        const cromo = document.createElement('span');
        cromo.textContent = id;
        diferencia.append(i ? ' · ' : '', cromo);
      });
      el('detalle-union').textContent = vista.revision ?
        'Solo se añaden cromos nuevos. Tu saldo, tus sobres y tus contadores se mantienen. Guardaremos una copia en este dispositivo.' :
        'La cuenta adoptará esta partida una sola vez, con ' + vista.local.harina + ' de Harina Dorada. Guardaremos una copia en este dispositivo.';
      if (registro.operaciones.some(op => op.id.startsWith('extra:'))) {
        el('detalle-union').textContent += ' Los sobres de campaña se quedan en el dispositivo. Para canjear en tu cuenta, confirma el código allí.';
        if (!vista.nuevos.length) diferencia.textContent = 'No hay cromos nuevos para unir.';
      }
      el('unir').disabled = !vista.nuevos.length;
    } catch {
      el('diferencia').textContent = 'Esta partida no se puede importar. Conserva la copia local y comprueba su fecha y tamaño.';
    }
  }

  async unir() {
    const vista = this.vista;
    if (!vista?.nuevos.length) return;
    if (vista.revision !== this.api.actual.revision) return this.preparar();
    try { await respaldar(this.perfil, vista.registro); }
    catch { throw Object.assign(Error(), {copia:true}); }
    if (this.cerrada) return;
    await this.copias();
    await this.api.ejecutar(vista.revision ? 'unir' : 'adoptar', vista.registro);
    this.entrar();
  }

  entrar() {
    if (this.cerrada) return;
    this.activa = true;
    elegirNube(this.perfil, true);
    this.cancelar();
    this.confirmada();
    this.cambiar(this.api.actual);
    el('consultar').focus();
  }

  confirmada() {
    const n = this.api.actual.locales.length;
    this.indicar('Guardado en tu cuenta.' + (n ? ' Cromos de origen local · ' + n + '. Solo cuentan en el álbum.' : ''));
  }

  error(e) {
    if (this.cerrada) return;
    this.cancelar();
    const mensajes = {
      400:'No se pudo validar la operación. Revisa la partida y vuelve a consultar.',
      401:'La sesión ha caducado. Vuelve a iniciar sesión.',
      409:'La cuenta ha cambiado. Vuelve a consultar antes de confirmar.',
      413:'La copia supera el límite de importación. Se conserva en este dispositivo.',
      429:'Demasiadas consultas. Espera un minuto antes de volver a intentarlo.'
    };
    this.indicar(e.copia ? 'No se pudo guardar la copia previa. No se ha enviado nada.' :
      mensajes[e.status] || 'Sin confirmación de la cuenta. Vuelve a consultar para comprobar el último cambio.', true, e.status === 401);
  }

  async tarea(fn) {
    if (this.ocupada || this.cerrada || this.enviando) return;
    this.ocupada = true;
    el('nube').setAttribute('aria-busy','true');
    el('comparar').inert = el('desconectar').disabled = true;
    try { await fn(); } catch (e) { this.error(e); }
    finally {
      this.ocupada = false;
      if (!this.cerrada) {
        el('nube').removeAttribute('aria-busy');
        el('comparar').inert = el('desconectar').disabled = false;
        if (this.origenes) el('titulo-cuenta').focus();
        else if (!el('reintentar').hidden) el('reintentar').focus();
      }
    }
  }

  async turno(accion) {
    const actual = accion.id ? await this.api.ejecutar(accion.id) : await this.api.consultar();
    if (!actual.estado) throw Object.assign(Error(), {status:409});
    if (!accion.id) await confirmarHitos(this.perfil, this.api);
    this.confirmada();
    return {...this.api.actual, aceptado:!!accion.id && actual.aceptado, temporal:false};
  }
}
