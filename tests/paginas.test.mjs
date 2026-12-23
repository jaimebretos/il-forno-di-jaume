import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {paginas,catalogo,direccion} from '../scripts/paginas.mjs';
import {capitulos} from '../public/bottega/capitulos.js';
import {recipes} from '../public/bottega/recetas-publicas.js';

const leer=ruta=>readFileSync(new URL('../public/'+ruta,import.meta.url),'utf8');
const datos=html=>[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));

test('Las páginas públicas coinciden con el catálogo y con el mapa del sitio',()=>{
  for(const [archivo,texto] of paginas())assert.equal(leer(archivo),texto,'Ejecuta npm run prepare y guarda '+archivo);
  const locales=recipes.filter(r=>r.url.startsWith('/'));
  assert.deepEqual(catalogo().map(r=>r.id).sort(),locales.map(r=>r.id).sort());
  const mapa=leer('sitemap.xml');
  for(const r of catalogo())assert.ok(mapa.includes('<loc>'+r.url+'</loc>'));
});

test('Cada receta tiene título y descripción propios, datos completos y texto sin JavaScript',()=>{
  const titulos=new Set(),descripciones=new Set();
  for(const r of catalogo()){
    const html=leer('recetas/'+r.slug+'/index.html');
    const titulo=html.match(/<title>(.*?)<\/title>/)[1],descripcion=html.match(/name="description" content="([^"]+)"/)[1];
    assert.ok(descripcion.length<=175&&descripcion.length>60,r.slug);
    titulos.add(titulo);descripciones.add(descripcion);
    assert.equal(html.match(/<h1/g).length,1);
    const ficha=datos(html).find(d=>d['@type']==='Recipe');
    assert.equal(ficha.recipeIngredient.length,r.ingredientes.length);
    assert.equal(ficha.recipeInstructions.length,r.pasos.length);
    assert.equal(ficha.totalTime,r.minutes==null?undefined:'PT'+r.minutes+'M');
    // Solo se declara imagen si hay una foto real del plato.
    assert.equal(Boolean(ficha.image),existsSync(new URL('../public/recetas/fotos/'+r.slug+'.jpg',import.meta.url)));
    for(const paso of r.pasos)assert.ok(html.includes(paso.replaceAll('"','&quot;')),r.slug);
    assert.ok(!/undefined|NaN|\[object/.test(html),r.slug);
  }
  assert.equal(titulos.size,catalogo().length);
  assert.equal(descripciones.size,catalogo().length);
  assert.equal(direccion('Fānqié chǎo dàn · Tomate con huevo'),'fanqie-chao-dan-tomate-con-huevo');
});

test('La calculadora publica las cantidades revisadas y las direcciones desconocidas no se indexan',()=>{
  const html=leer('calculadora/index.html');
  for(const fila of ['<td>4</td><td>615 g</td><td>406 g</td><td>17 g</td><td>1,2 g</td>','<td>4</td><td>613 g</td><td>429 g</td><td>17 g</td><td>0,9 g</td>'])
    assert.ok(html.includes(fila),fila);
  assert.match(leer('404.html'),/name="robots" content="noindex"/);
});

test('Todos los dibujos que se piden existen y platos.svg se pide con una única versión',()=>{
  // Sin versión, quien ya visitó la web conserva la hoja anterior y ve huecos en los iconos nuevos.
  const fuentes=['index.html','bottega/cuaderno.js','sobre-mi/relato.js','recetas/index.html'].map(leer).join('\n');
  const pedidos=[...fuentes.matchAll(/platos\.svg(\?v=\d+)?#([a-z]+)?/g)];
  assert.equal(new Set(pedidos.map(m=>m[1])).size,1);
  assert.ok(pedidos[0][1]);
  const hoja=leer('bottega/platos.svg');
  for(const id of [...pedidos.map(m=>m[2]).filter(Boolean),...capitulos.map(c=>c.dibujo)])
    assert.ok(hoja.includes('id="'+id+'"'),id);
});
