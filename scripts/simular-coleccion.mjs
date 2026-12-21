// Node 24 · sin hitos, códigos, abandono ni forja anticipada.
import {actualizar, aplicar, generador, nueva, precio, siguienteSobre} from '../public/coleccion/reglas.js';
import {cromos} from '../public/coleccion/temporada.js';

const inicio = Date.UTC(2026, 11, 21, 12); // Lunes, también en Madrid.
const muestra = 10000;
function partida(semilla, dias, tope) {
  let estado = nueva(semilla, inicio);
  for (let dia = 1; dia <= 370; dia++) {
    if (!dias.includes((dia - 1) % 7)) continue;
    const fecha = inicio + (dia - 1) * 86400000;
    estado = actualizar(estado, fecha, tope);
    while (estado.disponibles) estado = aplicar(estado, siguienteSobre(estado), fecha, tope);
    const faltan = cromos.filter(c => !estado.ids.includes(c.id));
    if (estado.harina < faltan.reduce((suma, c) => suma + precio[c.rareza], 0)) continue;
    for (const c of faltan) estado = aplicar(estado, 'forja:' + c.id, fecha, tope);
    if (estado.emblema && estado.ids.length === cromos.length) return dia;
    throw Error('La forja no completó la colección');
  }
  throw Error('Horizonte insuficiente');
}

console.log('Visitas | Tope | Mediana | P90 | Completas D7 | D30 | D56');
for (const [nombre, dias] of [['L J',[0,3]], ['L X S',[0,2,5]], ['Diario',[0,1,2,3,4,5,6]]]) {
  for (const tope of [1,2]) {
    const azar = generador(20261221);
    const fin = Array.from({length:muestra}, () => partida(Math.floor(azar() * 4294967296), dias, tope));
    fin.sort((a,b) => a - b);
    const completas = [7,30,56].map(dia => (100 * fin.filter(d => d <= dia).length / muestra).toFixed(2) + '%');
    console.log([nombre, tope, fin[4999], fin[8999], ...completas].join(' | '));
  }
}
