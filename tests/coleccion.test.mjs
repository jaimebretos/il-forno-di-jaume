import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {familias, cromos, rarezas, progreso, temporada} from '../public/coleccion/temporada.js';
import {catalogo, destino} from '../public/coleccion/catalogo.js';
import {elenco, protagonistas} from '../public/juegos/elenco.js';
import {games, titles} from '../public/juegos/catalogo.js';
import {guiones} from '../public/juegos/guiones.js';
import {doors, normalize} from '../public/viaje.js';

const leer = ruta => readFile(new URL('../public' + ruta, import.meta.url), 'utf8');
const filas = [
  ['En el horno', 'CCRREL', 'babbo nico bianca mora basilico jaume'],
  ['De viaje', 'CCCREL', 'pipo olio bruno pistachio lava lola'],
  ['A contrarreloj', 'CCCREE', 'pep txiki tic ciro nonna enzo'],
  ['Al caer la noche', 'CCRREL', 'stella lino fiamma ada gato gold_pineapple'],
  ['Día de mercado', 'CCRRE', 'pomina rullo nina violeta chicco'],
  ['Mantel de fiesta', 'CCREL', 'forna lou crosta colette nube']
];
const ids = Array.from({length:34}, (_, i) => 'S1-' + String(i+1).padStart(2,'0'));

test('La Collezione T1 conserva los 34 pares de identificadores, familias y rarezas', () => {
  assert.equal(temporada, 'T1');
  assert.deepEqual(Object.keys(catalogo), ids);
  assert.deepEqual(cromos.map(c => c.id), ids);
  assert.equal(new Set(cromos.map(c => c.personaje)).size, 34);
  assert.equal(new Set(familias.map(f => f.id)).size, 6);
  assert.deepEqual(familias.map(f => [f.nombre, f.cromos.map(c => c.rareza).join(''),
    f.cromos.map(c => c.personaje).join(' ')]), filas);
  assert.deepEqual(rarezas, {C:'Común', R:'Rara', E:'Épica', L:'Legendaria'});
  assert.deepEqual(Object.keys(rarezas).map(r => cromos.filter(c => c.rareza === r).length), [14,9,7,4]);
  for (const f of familias) for (const c of f.cromos) {
    const ficha = catalogo[c.id];
    assert.equal(ficha.id, c.id);
    assert.equal(ficha.familia, f.id);
    assert.equal(ficha.temporada, temporada);
    for (const campo of ['nombre','rol','frase','origen','pista']) {
      assert.ok(ficha[campo].trim().length > 0 && ficha[campo].length <= 90, c.id + ' ' + campo);
    }
    assert.doesNotMatch(ficha.pista, /https?:|404|112|calabozo|segreti|fuga/i);
  }
});

test('Elenco, guiones y 21 destinos de demo coinciden con la sala sin parámetros adicionales', () => {
  const sala = Object.values(catalogo).filter(f => f.juego);
  assert.deepEqual(sala.map(f => f.juego).sort(), [...games].sort());
  for (const f of sala) {
    const actor = elenco[f.personaje];
    assert.equal(protagonistas[f.juego], actor);
    assert.equal(f.nombre, actor.nombre);
    assert.equal(f.rol, actor.rol);
    assert.equal(f.frase, actor.frase);
    if (guiones[f.juego]) assert.equal(f.frase, guiones[f.juego][2]);
    assert.equal(f.origen, titles[f.juego]);
    assert.equal(destino(f.id), '/juegos/?juego=' + f.juego);
  }
});

test('Tres SVG locales y acceso al calabozo únicamente con su llave', async () => {
  const arte = {'S1-10':'/fattoria/art/pistachio.svg', 'S1-23':'/secreto/gato.svg',
    'S1-24':'/fattoria/art/gold_pineapple.svg'};
  for (const [id, ruta] of Object.entries(arte)) {
    assert.equal(catalogo[id].imagen, ruta);
    if (id !== 'S1-23') assert.equal(destino(id), '/fattoria/');
  }
  for (const ruta of [...Object.values(arte), '/coleccion/baraja.svg', '/coleccion/insignias.svg', '/coleccion/sobre.svg', '/coleccion/emblema.svg']) {
    const svg = await leer(ruta);
    assert.match(svg, /<svg [^>]*viewBox=/);
    assert.doesNotMatch(svg, /<script|<animate|href=["']https?:/i);
  }
  assert.equal(destino('S1-23'), null);
  assert.equal(destino('S1-23', doors(normalize({places:['escape','brigade','ticket']}))), null);
  assert.equal(destino('S1-23', doors(normalize({places:['cell']}))), 'https://jail.fornodijaume.com/');
  for (const id of ['S2-01', 'gato', 'toString', '__proto__', 'S1-23?cell']) assert.equal(destino(id), null);
});

test('El progreso ignora duplicados, textos, índices, otras temporadas y colecciones', () => {
  assert.equal(progreso([]).album.size, 0);
  assert.deepEqual([...progreso(ids.toReversed()).porFamilia.values()], [6,6,6,6,5,5]);
  const {album, porFamilia} = progreso(['S1-23','S1-10','S1-23',0,'Pistacho','S2-01','gato','album','S1-24']);
  assert.deepEqual([...album], ['S1-10','S1-23','S1-24']);
  assert.deepEqual(Object.fromEntries(porFamilia), {horno:0,viaje:1,reloj:0,noche:2,mercado:0,mantel:0});
});

test('El álbum se abre solo desde Universo y mantiene el control de activación', async () => {
  for (const ruta of ['/index.html','/navegacion/cabecera.js','/sitemap.xml']) {
    assert.doesNotMatch(await leer(ruta), /\/coleccion\b/);
  }
  for (const ruta of ['/universo/menu.js','/universo/senales.js','/coleccion/entrada.js']) {
    assert.match(await leer(ruta), /activacion\.js/);
  }
  assert.match(await leer('/universo/menu.js'), /'\/coleccion\/'/);
  assert.match(await leer('/coleccion/index.html'), /name="robots" content="noindex, nofollow"/);
});
