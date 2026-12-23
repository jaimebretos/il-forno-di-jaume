import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync, statSync} from 'node:fs';
import {conCampanas, orden} from './soporte/coleccion.mjs';

const raiz = new URL('../public/', import.meta.url);
const origen = 'https://fornodijaume.com';
const leer = archivo => readFileSync(new URL(archivo, raiz),'utf8');
const archivos = new Set(readdirSync(raiz,{recursive:true}).filter(f => statSync(new URL(f,raiz)).isFile()));
const documento = ruta => ruta.slice(1) + (ruta.endsWith('/') ? 'index.html' : '.html');

test('Salida · canónicas, metadatos y rutas privadas fuera del mapa', () => {
  const direcciones = [...leer('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
  const publicas = new Set();
  for (const direccion of direcciones) {
    const ruta = new URL(direccion).pathname;
    assert.equal(direccion, origen+ruta);
    const archivo = documento(ruta);
    const html = leer(archivo);
    publicas.add(archivo);
    assert.match(html, /<title>[^<]+<\/title>/, ruta);
    assert.match(html, /name="description" content="[^"]+"/, ruta);
    assert.deepEqual([...html.matchAll(/rel="canonical" href="([^"]+)"/g)].map(m=>m[1]), [direccion]);
    assert.doesNotMatch(html, /name="robots" content="noindex/i);
    assert.match(html, /\.pages\.dev.*noindex/);
    for(const [,url] of html.matchAll(/property="og:url" content="([^"]+)"/g)) assert.equal(url,direccion);
    for(const [,imagen] of html.matchAll(/property="og:image" content="([^"]+)"/g))
      assert.ok(archivos.has(new URL(imagen).pathname.slice(1)),imagen);
    for(const [,json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))
      if(JSON.parse(json)['@type']!=='BreadcrumbList') assert.equal(JSON.parse(json).url,direccion);
  }
  assert.equal(publicas.size,direcciones.length);
  for(const archivo of archivos) if (archivo.endsWith('.html') && !publicas.has(archivo))
    assert.match(leer(archivo), /name="robots" content="noindex/i, archivo);
  assert.match(leer('robots.txt'), /Disallow: \/patata[\s\S]*Disallow: \/api\//);
  assert.match(leer('_headers'), /\/patata\/\*\s+X-Robots-Tag: noindex, nofollow/);
});

test('Salida · destinos internos y recursos literales, sin depender de la respuesta de reserva de Pages', t => {
  const faltan = new Set();
  let total=0, bytes=0;
  for(const archivo of archivos) {
    bytes += statSync(new URL(archivo,raiz)).size;
    if(!/\.(html|css|js)$/.test(archivo)) continue;
    const codigo = leer(archivo);
    const referencias = archivo.endsWith('.html') ? /\b(?:src|href)=["']([^"'<>]+)["']/gi :
      archivo.endsWith('.css') ? /url\(\s*["']?([^"')\s]+)/g :
      /\b(?:from\s*|import\s*\(?\s*)["']([./][^"']+)["']/g;
    for(const [,ref] of codigo.matchAll(referencias)){
      if(ref.startsWith('#') || ref.includes('${')) continue;
      const {pathname,origin} = new URL(ref,origen+'/'+archivo);
      if(origin!==origen || pathname.startsWith('/api/')) continue;
      total++;
      if(!archivos.has(pathname.slice(1)) && !archivos.has(documento(pathname)))
        faltan.add(archivo+' → '+ref);
    }
  }
  t.diagnostic(JSON.stringify({archivos:archivos.size,bytes,referencias:total}));
  assert.deepEqual([...faltan],[]);
});

// Cambios de filas base. D1 también puede cobrar índices y lecturas internas.
test('Salida · coste local de T1 y agregados, sin escrituras de pedidos', async t=>{
  const {granja,reservas,api,pedir,activar,canjear,administrar}=await conCampanas(t);
  const cambios=db=>db.prepare('SELECT total_changes() AS n').get().n;
  const inicio=cambios(reservas);
  const medir=async (nombre,peticion,esperado,status=200)=>{
    const anterior=cambios(granja);
    const respuesta=await peticion();
    assert.equal(respuesta.status,status,nombre);
    assert.equal(respuesta.headers.get('X-Robots-Tag'),'noindex, nofollow');
    assert.equal(respuesta.headers.get('Cache-Control'),'private, no-store');
    assert.equal(cambios(granja)-anterior,esperado,nombre);
  };
  await medir('lectura de cuenta',()=>pedir(),1);
  await medir('inicio',()=>pedir(orden('iniciar')),2);
  await medir('sobre',()=>pedir(orden('sobre:1',1)),2);
  await medir('panel',()=>administrar(),0);
  await medir('activar',()=>activar(),1);
  await medir('confirmado',()=>canjear(),3);
  await medir('repetido',()=>canjear(),1);
  await medir('anónimo',()=>canjear('CASO01',null),2);
  const evento=consentimiento=>api('/api/metricas',{evento:'receta_abierta',consentimiento});
  await medir('rechazado',()=>evento(false),0,400);
  await medir('consentido',()=>evento(true),2);
  assert.equal(cambios(reservas),inicio);
});
