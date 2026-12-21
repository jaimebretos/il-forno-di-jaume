// Motor T1 compartido por el navegador, la simulación y la reproducción de copias.
// Ni reloj implícito, ni DOM, ni almacenamiento. Las fechas son milisegundos UTC.
import {cromos, temporada} from './temporada.js';

export const version = 2;
export const capacidad = 2;
export const precio = Object.freeze({C:30, R:90, E:240, L:540});
export const repetida = Object.freeze({C:5, R:15, E:40, L:120});
export const hitos = Object.freeze({
  oven_collect:'S1-10', vicolo_result:'S1-16', first_mission:'S1-17', cell:'S1-23'
});
// Cada destacado identifica una única campaña T1. La correspondencia con los códigos vive en D1.
export const destacados = Object.freeze(['S1-02','S1-03','S1-05','S1-07','S1-19','S1-21']);
const rarezas = ['C', 'R', 'E', 'L'];
// Milésimas acumuladas. No dependen del orden visual del álbum.
const cortes = [[900,1000,1000,1000], [800,960,995,1000], [0,750,955,1000]];
const porId = new Map(cromos.map(c => [c.id, c]));
const grupos = Object.fromEntries(rarezas.map(r =>
  [r, cromos.filter(c => c.rareza === r).map(c => c.id).sort()]));
// Las copias v1 solo guardaban la semilla. Conservar su reparto exacto.
const clasicos = Object.fromEntries(rarezas.map(r => [r, grupos[r].filter(id => id <= 'S1-24')]));
export const prefijo = registro => registro.version === 1 ? registro.operaciones.length : registro.clasicas;
const madrid = new Intl.DateTimeFormat('sv-SE', {timeZone:'Europe/Madrid'});

export function diaMadrid(fecha) {
  // Contar fechas civiles, también en jornadas de 23 o 25 horas.
  return Date.parse(madrid.format(fecha)) / 86400000;
}

export function nueva(semilla, fecha) {
  return {
    semilla, fecha, dia:diaMadrid(fecha), disponibles:1, abiertos:0,
    sinEpica:0, sinLegendaria:0, salioLegendaria:false,
    ids:[], harina:0, hitos:[], emblema:null, ultimo:[]
  };
}

export function actualizar(estado, fecha, tope = capacidad) {
  if (fecha <= estado.fecha) return estado;
  const dia = diaMadrid(fecha);
  if (dia <= estado.dia) return estado;
  // Avanza la marca incluso si el almacén estaba lleno. No hay días en reserva.
  return {...estado, fecha, dia, disponibles:Math.min(tope, estado.disponibles + dia - estado.dia)};
}

// Mulberry32. Cada sobre tiene su secuencia, sin consumir azar al visitar o forjar.
export function generador(semilla) {
  return () => {
    semilla = (semilla + 0x6d2b79f5) >>> 0;
    let x = Math.imul(semilla ^ semilla >>> 15, 1 | semilla);
    x ^= x + Math.imul(x ^ x >>> 7, 61 | x);
    return ((x ^ x >>> 14) >>> 0) / 4294967296;
  };
}

export function sortear(estado, azar, destacado) {
  const tirada = cortes.map(fila => {
    const n = Math.floor(azar() * 1000);
    return rarezas[fila.findIndex(limite => n < limite)];
  });
  if (destacado) tirada[0] = porId.get(destacado).rareza;
  const maximo = estado.salioLegendaria ? 16 : 10;
  if (!tirada.includes('L') && estado.sinLegendaria >= maximo - 1) tirada[2] = 'L';
  else if (!tirada.includes('L') && !tirada.includes('E') && estado.sinEpica >= 5) tirada[2] = 'E';
  return tirada;
}

// Solo se modifica la copia de trabajo de una operación aceptada.
function entregar(copia, id, clasica) {
  const harina = copia.ids.includes(id) ? repetida[porId.get(id).rareza] : 0;
  if (harina) copia.harina += harina;
  else copia.ids.push(id);
  if (!copia.emblema && copia.ids.length === (clasica ? 24 : cromos.length)) copia.emblema = copia.fecha;
  return {id, harina};
}

function contarRarezas(copia, tirada) {
  const legendaria = tirada.includes('L');
  copia.sinEpica = legendaria || tirada.includes('E') ? 0 : copia.sinEpica + 1;
  copia.sinLegendaria = legendaria ? 0 : copia.sinLegendaria + 1;
  copia.salioLegendaria ||= legendaria;
}

function abrir(copia, destacado, clasica) {
  if (!destacado) copia.disponibles--;
  copia.abiertos++;
  const azar = generador(copia.semilla ^ Math.imul(copia.abiertos, 0x9e3779b9));
  const tirada = sortear(copia, azar, destacado);
  contarRarezas(copia, tirada);
  copia.ultimo = tirada.map((r, i) => {
    const n = azar();
    if (!i && destacado) return entregar(copia, destacado, clasica);
    let lista = (clasica ? clasicos : grupos)[r];
    if (r === 'L') {
      const faltan = lista.filter(id => !copia.ids.includes(id));
      if (faltan.length) lista = faltan;
    }
    return entregar(copia, lista[Math.floor(n * lista.length)], clasica);
  });
}

// Identificadores de intención estables. Una petición repetida nunca abre el siguiente sobre.
export const siguienteSobre = estado => 'sobre:' + (estado.abiertos + 1);

export function aplicar(estado, id, fecha, tope = capacidad, clasica = false) {
  const actual = actualizar(estado, fecha, tope);
  const copia = {...actual, fecha:Math.max(fecha, actual.fecha), ids:[...actual.ids]};
  if (id === siguienteSobre(actual) && actual.disponibles) {
    abrir(copia, null, clasica);
  } else if (id.startsWith('extra:')) {
    const destacado = id.slice(6);
    if (!destacados.includes(destacado) || actual.extras?.includes(destacado)) return null;
    copia.extras = [...(actual.extras ?? []), destacado];
    abrir(copia, destacado, clasica);
  } else if (id.startsWith('forja:')) {
    const cromo = porId.get(id.slice(6));
    if (!cromo || (clasica && cromo.id > 'S1-24') || actual.ids.includes(cromo.id) || actual.harina < precio[cromo.rareza]) return null;
    copia.harina -= precio[cromo.rareza];
    entregar(copia, cromo.id, clasica);
  } else if (id.startsWith('hito:')) {
    const tipo = id.slice(5);
    if (!Object.hasOwn(hitos, tipo) || actual.hitos.includes(tipo)) return null;
    copia.hitos = [...actual.hitos, tipo];
    entregar(copia, hitos[tipo], clasica);
  } else return null;
  return copia;
}

export function crearRegistro(perfil, semilla, inicio) {
  return {temporada, version, clasicas:0, perfil, semilla, inicio, fecha:inicio, operaciones:[]};
}

function validar(condicion) {
  if (!condicion) throw new RangeError('Registro de La Collezione no válido');
}

function campos(objeto, nombres) {
  return objeto && typeof objeto === 'object' && !Array.isArray(objeto) &&
    Object.keys(objeto).length === nombres.length && nombres.every(n => Object.hasOwn(objeto, n));
}

// No se admiten saldos, cromos ni premios declarados, tampoco en el almacenamiento local.
export function reproducir(registro, perfil, {paraCuenta = false} = {}) {
  const claves = ['temporada','version','perfil','semilla','inicio','fecha','operaciones'];
  if (registro?.version === version) claves.push('clasicas');
  validar(campos(registro, claves));
  const {semilla, inicio, fecha, operaciones} = registro;
  validar(registro.temporada === temporada && [1, version].includes(registro.version) && registro.perfil === perfil);
  validar(Number.isInteger(semilla) && semilla >= 0 && semilla <= 0xffffffff);
  validar(Number.isSafeInteger(inicio) && inicio > 0 && Number.isSafeInteger(fecha) &&
    fecha >= inicio && fecha < 253402214400000 && Array.isArray(operaciones));
  const limite = prefijo(registro);
  validar(Number.isInteger(limite) && limite >= 0 && limite <= operaciones.length);
  let estado = nueva(semilla, inicio);
  let ordinaria;
  for (const [i, op] of operaciones.entries()) {
    const clasica = i < limite;
    validar(campos(op, ['id','fecha']) && typeof op.id === 'string' && op.id.length <= 40 &&
      Number.isSafeInteger(op.fecha) && op.fecha >= estado.fecha && op.fecha <= fecha);
    if (paraCuenta && !ordinaria && op.id.startsWith('extra:')) ordinaria = estado;
    estado = aplicar(estado, op.id, op.fecha, capacidad, clasica);
    validar(estado);
    if (!ordinaria) continue;
    // Un registro local no acredita canjes. Quitar el sobre entero (también los dos
    // aleatorios), su harina y las forjas que dependían de ella. No volver a sortear
    // los sobres diarios posteriores ni perder sus cromos por cambiar el ordinal.
    ordinaria = actualizar(ordinaria, op.fecha);
    if (op.id.startsWith('sobre:')) {
      ordinaria = {...ordinaria, fecha:op.fecha, ids:[...ordinaria.ids],
        abiertos:ordinaria.abiertos+1, disponibles:ordinaria.disponibles-1};
      contarRarezas(ordinaria, estado.ultimo.map(c => porId.get(c.id).rareza));
      ordinaria.ultimo = estado.ultimo.map(c => entregar(ordinaria, c.id, clasica));
    } else if (!op.id.startsWith('extra:')) {
      ordinaria = aplicar(ordinaria, op.id, op.fecha, capacidad, clasica) ?? ordinaria;
    }
  }
  return actualizar(ordinaria ?? estado, fecha);
}
