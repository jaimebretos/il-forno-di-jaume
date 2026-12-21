import {elenco, protagonistas, retrato} from '../juegos/elenco.js';
import {games, titles} from '../juegos/catalogo.js';
import {cromos} from './temporada.js';

import {mesas} from '../ediciones/mesas.js';

const extras = {
  ...Object.fromEntries(mesas.map(m => [m.personaje, {...m, origen:'Cuaderno · ' + m.tema}])),
  pistachio: {
    nombre:'Pistacho', rol:'El corazón del dulce', frase:'¡Voy de verde hasta en el postre!',
    origen:'La Fattoria', imagen:'/fattoria/art/pistachio.svg'
  },
  gold_pineapple: {
    nombre:'Piña dorada', rol:'La reina de la cosecha', frase:'Mi corona también se cultiva.',
    origen:'La Fattoria', imagen:'/fattoria/art/gold_pineapple.svg'
  },
  gato: {
    nombre:'PoliGato', rol:'Guardia de noche', frase:'Eso se lo cuentas a la Nonna.',
    origen:'El calabozo', imagen:'/secreto/gato.svg', llave:'cell'
  }
};

function ficha(cromo) {
  const id = cromo.personaje;
  if (Object.hasOwn(extras, id)) return Object.freeze({...cromo, ...extras[id]});
  const actor = elenco[id];
  if (!actor || !games.includes(actor.juego) || protagonistas[actor.juego] !== actor) {
    throw new RangeError('Protagonista desconocido en ' + cromo.id);
  }
  // El id de la ficha es siempre el del cromo, también si cambia el reparto de la sala.
  const {nombre, rol, frase, juego} = actor;
  return Object.freeze({...cromo, nombre, rol, frase, juego, origen:titles[juego]});
}

export const catalogo = Object.freeze(Object.fromEntries(cromos.map(c => [c.id, ficha(c)])));

export function destino(id, llaves = new Set()) {
  if (!Object.hasOwn(catalogo, id)) return null;
  const {juego, llave, receta} = catalogo[id];
  if (receta) return '/bottega/#quaderno/' + receta;
  if (llave) return llaves.has(llave) ? 'https://jail.fornodijaume.com/' : null;
  return juego ? '/juegos/?juego=' + juego : '/fattoria/';
}

export function ilustrar(id) {
  const {personaje, imagen} = catalogo[id];
  if (!imagen) return retrato(personaje, {gesto:1, saludo:1});
  const dibujo = new Image();
  dibujo.alt = '';
  dibujo.loading = 'lazy';
  dibujo.src = imagen;
  return dibujo;
}
