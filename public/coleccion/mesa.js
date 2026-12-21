import * as opciones from './activacion.js';
import {proponer, canjearLocal, indicarError} from './canje.js';
import {PanelCuenta, descargar} from './cuenta.js';
import {montarAlbum} from './album.js';
import {rarezas, cromos} from './temporada.js';
import {diaMadrid, hitos, precio, repetida, siguienteSobre} from './reglas.js';
import {alCambiar, perfilLocal, turno, validarCopia} from './archivo.js';
import {revelar, celebrar} from './teatro.js';
import '../universo/senales.js';

const el = id => document.getElementById(id);
const aviso = texto => { el('noticia').textContent = texto; };
let partida, perfil, actualizarAlbum, pendiente, enCurso, identidad, panel;

function ofrecerForja(cromo) {
  const accion = el('accion');
  if (!partida) return accion.replaceChildren();
  const coste = precio[cromo.rareza];
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'destino';
  boton.textContent = 'Forjar por ' + coste + ' de Harina Dorada';
  const saldo = document.createElement('p');
  const cantidad = partida.estado.harina;
  boton.disabled = cantidad < coste;
  saldo.textContent = boton.disabled ? 'Te faltan ' + (coste - cantidad) + ' de harina.' :
    'Tienes ' + cantidad + '. Después te quedarán ' + (cantidad - coste) + '.';
  boton.onclick = () => jugar({id:'forja:' + cromo.id});
  const foco = accion.contains(document.activeElement);
  accion.replaceChildren(boton, saldo);
  if (foco && !boton.disabled) boton.focus({preventScroll:true});
}

function mostrar(resultado) {
  const {estado, temporal} = resultado;
  const inicioTemporal = temporal && !partida?.temporal;
  partida = resultado;
  if (!actualizarAlbum) actualizarAlbum = montarAlbum(estado.ids, ofrecerForja);
  else actualizarAlbum(estado.ids);
  el('mesa').hidden = false;
  el('familias').inert = false;
  el('temporal').hidden = !temporal;
  el('copias').hidden = !!panel?.activa;
  el('ambito-canje').textContent = panel?.activa ? 'Un canje por campaña en tu cuenta.' :
    temporal ? 'Activa el almacenamiento y recarga para canjear.' :
    'Un canje por campaña en este perfil local. El límite no se comparte entre dispositivos anónimos.';
  el('canjear').disabled = !!temporal || !!enCurso?.canje;
  el('acceso-cuenta').hidden = !!panel || !opciones.nubeActiva;
  if (inicioTemporal) el('copias').open = true;
  el('perfil').textContent = (perfil === 'invitado' ? 'Invitado' : 'Perfil actual') +
    (temporal ? ' · Partida temporal.' : ' · Guardado solo en este dispositivo.');
  el('sobres').textContent = ['Sin sobres', '1 sobre listo', '2 sobres listos'][estado.disponibles];
  el('proximo').textContent = estado.disponibles ? 'Un sobre al día. Guarda hasta dos.' :
    'El próximo llega a medianoche en Madrid.';
  el('abrir').disabled = !estado.disponibles;
  el('repetir').hidden = !estado.abiertos;
  el('harina').textContent = estado.harina;
  const ganados = estado.hitos.map(tipo => hitos[tipo]);
  el('logros').textContent = 'Hitos de juego · ' + ganados.length + '/4' +
    (ganados.length ? ' · ' + ganados.join(', ') : '. También puedes ganar cromos jugando en el Forno.');
  el('emblema').hidden = !estado.emblema;
  el('emblema').querySelector('strong').textContent = estado.ids.length === cromos.length
    ? 'La mesa de los ' + cromos.length : 'La mesa de los 24 · Edición original';
}

function cancelar() {
  pendiente = null;
  el('vista').hidden = true;
  el('mensaje').textContent = '';
}

async function jugar(accion = {}) {
  if (!perfil || panel?.ocupada || panel?.origenes) return;
  const canje = !!accion.codigo;
  const lectura = !accion.id && !accion.copia && !canje;
  // No perder una señal que llegue durante una escritura ni un clic al recuperar el foco.
  if (enCurso) {
    if (lectura) enCurso.refrescar = true;
    else if (enCurso.lectura) enCurso.despues ??= {...accion, semilla:partida?.estado.semilla};
    return;
  }
  const operacion = enCurso = {lectura, canje};
  if (canje) {
    operacion.cierre = new AbortController();
    el('canjear').disabled = el('clave-campana').readOnly = true;
    el('resultado-canje').textContent = 'Comprobando la campaña…';
  }
  const anterior = partida?.estado;
  const cuenta = panel?.activa ? panel : null;
  if (cuenta) {
    cuenta.enviando = true;
    if (accion.id) el('estado-nube').textContent = 'Esperando la confirmación de tu cuenta…';
  }
  try {
    let resultado;
    if (canje) {
      resultado = cuenta ? await cuenta.api.canjear(accion.codigo) :
        await canjearLocal(perfil, anterior.semilla, accion.codigo, operacion.cierre.signal);
    } else resultado = cuenta ? await cuenta.turno(accion) : await turno(perfil, {semilla:anterior?.semilla, ...accion});
    if (enCurso !== operacion) return;
    const {estado, aceptado} = resultado;
    mostrar(resultado);
    if (canje) {
      el('resultado-canje').textContent = aceptado ? 'Sobre extra abierto.' :
        'Ya has usado esta campaña. No se ha añadido otro sobre.';
      if (cuenta) cuenta.confirmada();
      if (aceptado || resultado.sobre) revelar(resultado.sobre ?? estado, el('canjear'), aceptado);
      else el('clave-campana').focus();
    } else if (accion.copia) {
      cancelar();
      el('mensaje').textContent = 'Partida recuperada.';
    } else if (accion.id && !aceptado) {
      aviso('El álbum ha cambiado. Hemos actualizado tu progreso sin volver a gastar.');
    } else if (accion.id?.startsWith('sobre:')) {
      aviso('');
      revelar(estado, estado.disponibles ? el('abrir') : el('repetir'), true);
    } else if (accion.id) {
      aviso('Cromo forjado · ' + accion.id.slice(6));
    } else if (anterior && estado.hitos.length > anterior.hitos.length) {
      aviso('¡Has ganado un cromo jugando!');
    }
    if (anterior && anterior.ids.length < cromos.length && estado.ids.length === cromos.length) aviso('¡' + cromos.length + ' de ' + cromos.length + '! Ya puedes ver la escena de tu emblema.');
  } catch (error) {
    if (enCurso !== operacion) return;
    if (canje) {
      indicarError(error);
      el('clave-campana').focus();
      return;
    }
    if (cuenta) {
      cuenta.error(error);
      if (el('detalle').open) history.back();
      el('abrir').disabled = true;
      el('familias').inert = true;
      return;
    }
    if (accion.copia) el('mensaje').textContent = 'Esta copia no continúa tu partida. Conservas el progreso actual.';
    else aviso('No se pudo verificar la partida. Conserva tu copia y vuelve a cargar la página.');
  } finally {
    if (cuenta) cuenta.enviando = false;
    if (enCurso === operacion) {
      enCurso = null;
      if (canje) {
        el('canjear').disabled = !!partida?.temporal;
        el('clave-campana').readOnly = false;
      }
      if (operacion.despues || operacion.refrescar) jugar(operacion.despues);
    }
  }
}

function limpiarCanje() {
  enCurso?.cierre?.abort();
  el('clave-campana').readOnly = false;
  el('resultado-canje').textContent = '';
}

function cambiarModo(resultado) {
  limpiarCanje();
  enCurso = partida = null;
  cancelar();
  aviso('');
  el('familias').inert = false;
  if (resultado) mostrar(resultado);
  else {
    el('mesa').hidden = true;
    actualizarAlbum?.([]);
    jugar();
  }
}

async function leerCopia() {
  const archivo = el('archivo').files[0];
  const actual = perfil;
  el('archivo').value = '';
  cancelar();
  if (!archivo) return;
  try {
    if (archivo.size > 2 * 1024 * 1024) throw new RangeError();
    const copia = JSON.parse(await archivo.text());
    if (actual !== perfil) return;
    const estado = validarCopia(copia, perfil, Date.now());
    pendiente = copia;
    el('resumen').textContent = 'Copia T1 · ' + estado.ids.length + '/' + cromos.length + ' cromos · ' + estado.harina +
      ' de Harina Dorada. Solo se recuperará si tu álbum está vacío o la copia continúa esta partida.';
    el('vista').hidden = false;
    el('importar').focus();
  } catch {
    el('mensaje').textContent = 'Copia no válida. Comprueba perfil, fecha, versión y contenido del archivo.';
  }
}

async function seleccionar(sesion) {
  const id = sesion?.user?.id ?? null;
  if (identidad === id) {
    if (panel) panel.api.sesion = sesion;
    return;
  }
  if (identidad !== undefined) limpiarCanje();
  panel?.cerrar();
  panel = null;
  identidad = id;
  enCurso = perfil = partida = null;
  document.querySelector('.teatro[open]')?.close();
  if (el('detalle').open) history.back();
  cancelar();
  el('mesa').hidden = el('temporal').hidden = true;
  actualizarAlbum?.([]);
  aviso('');
  const clave = await perfilLocal(sesion);
  if (identidad !== id) return;
  perfil = clave;
  if (id && opciones.nubeActiva) panel = new PanelCuenta(perfil, sesion, cambiarModo);
  await jugar();
}

export async function iniciar() {
  proponer(jugar);
  for (const [r, nombre] of Object.entries(rarezas)) {
    const fila = el('tarifas').insertRow();
    for (const valor of [nombre, '+' + repetida[r], precio[r]]) fila.insertCell().textContent = valor;
  }
  el('abrir').onclick = () => {
    if (partida && !document.querySelector('dialog[open]')) jugar({id:siguienteSobre(partida.estado)});
  };
  el('repetir').onclick = () => revelar(partida.estado, el('repetir'), false);
  el('celebrar').onclick = () => celebrar(el('celebrar'), el('emblema').querySelector('strong').textContent);
  el('guardar').onclick = () => descargar(partida.registro);
  el('leer').onclick = () => el('archivo').click();
  el('archivo').onchange = leerCopia;
  el('cancelar').onclick = cancelar;
  el('importar').onclick = () => { if (pendiente) jugar({copia:pendiente}); };
  alCambiar(() => jugar());
  const refrescar = () => { if (!document.hidden) jugar(); };
  window.addEventListener('pageshow', e => { if (e.persisted) refrescar(); });
  window.addEventListener('focus', refrescar);
  window.addEventListener('online', refrescar);
  document.addEventListener('visibilitychange', refrescar);
  // También cuando se deja la página abierta durante el cambio de día.
  setInterval(() => {
    if (partida && diaMadrid(Date.now()) > partida.estado.dia) refrescar();
  }, 30000);

  // El acceso solo selecciona el perfil. La unión del invitado es voluntaria.
  const espera = setTimeout(() => {
    if (identidad === undefined) seleccionar(null);
  }, 4500);
  try {
    await import('../auth-client.js?v=2');
    const cliente = await window.ifjAuthReady;
    if (!cliente) return seleccionar(null);
    const {data} = await cliente.auth.getSession();
    cliente.auth.onAuthStateChange((_, sesion) => { seleccionar(sesion); });
    return seleccionar(data.session);
  } catch {
    return seleccionar(null);
  } finally { clearTimeout(espera); }
}
