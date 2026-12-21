import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {visita, forno} from './entorno.mjs';
import {aplicar, crearRegistro, nueva, precio, siguienteSobre} from '../../public/coleccion/reglas.js';
import {cromos} from '../../public/coleccion/temporada.js';

const abrir = async page => {
  await page.goto('/coleccion/', {waitUntil:'networkidle'});
  await page.locator('#mesa').waitFor();
};
const esperar = (page, selector, texto) => page.locator(selector,{hasText:texto}).waitFor();
const leer = page => page.evaluate(async () => {
  const db = await new Promise((ok,fallo) => {
    const req = indexedDB.open('ifj-coleccion');
    req.onsuccess = () => ok(req.result);
    req.onerror = () => fallo(req.error);
  });
  const peticion = db.transaction('partidas').objectStore('partidas').get('T1/invitado');
  const registro = await new Promise(ok => { peticion.onsuccess = () => ok(peticion.result); });
  db.close();
  return registro;
});
const cargar = (page, registro) => page.locator('#archivo').setInputFiles({
  name:'partida.json', mimeType:'application/json', buffer:Buffer.from(JSON.stringify(registro))
});
const sinDesbordar = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth &&
  [...document.querySelectorAll('.mostrador, .premio, .teatro, .funcion, #emblema, .papel')]
    .every(el => el.scrollWidth <= el.clientWidth + 1));

test('Universo, doble gesto, saltar y recuperar el sobre tras recargar sin gastar el segundo', async t => {
  const {page} = await visita(t, {width:360, motion:'no-preference'});
  await page.clock.setFixedTime(new Date('2026-03-28T22:59:58Z'));
  await page.goto('/universo/#colecciones', {waitUntil:'networkidle'});
  await page.locator('#coleccion').press('Enter');
  await esperar(page, '#sobres', '1 sobre listo');
  await page.evaluate(async () => { await document.activeViewTransition?.finished; });
  await page.clock.setFixedTime(new Date('2026-03-28T23:00:00Z'));
  await page.reload({waitUntil:'networkidle'});
  await esperar(page, '#sobres', '2 sobres listos');
  await page.locator('#abrir').evaluate(b => { b.click(); b.click(); });
  await page.getByRole('button',{name:'Saltar',exact:true}).press('Enter');
  const resultado = await page.locator('.premio').allTextContents();
  assert.equal(resultado.length, 3);
  assert.ok(await sinDesbordar(page));
  assert.equal(await page.locator('.revelando').count(),0);
  const guardado = await leer(page);
  assert.deepEqual(guardado.operaciones.map(x=>x.id), ['sobre:1']);
  await page.reload({waitUntil:'networkidle'});
  assert.equal(await page.textContent('#sobres'),'1 sobre listo');
  await page.locator('#repetir').press('Space');
  await page.locator('.premio').first().waitFor();
  assert.deepEqual(await page.locator('.premio').allTextContents(),resultado);
  await page.keyboard.press('Escape');
  await page.locator('#repetir:focus').waitFor();
  assert.deepEqual(await leer(page),guardado);
  await page.locator('#abrir').press('Enter');
  await page.locator('.revelando').waitFor();
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('.revelando').waitFor({state:'detached'});
  await page.keyboard.press('Escape');
  await page.clock.setFixedTime(new Date('2026-03-27T23:01Z'));
  await page.reload({waitUntil:'networkidle'});
  assert.ok(await page.locator('#abrir').isDisabled());
  await page.clock.setFixedTime(new Date('2026-03-29T21:59Z'));
  await page.reload({waitUntil:'networkidle'});
  assert.ok(await page.locator('#abrir').isDisabled());
  await page.clock.setFixedTime(new Date('2026-03-29T22:00Z'));
  await page.reload({waitUntil:'networkidle'});
  assert.equal(await page.textContent('#sobres'),'1 sobre listo');
});

test('Dos pestañas solicitan sobre:1 cuando hay dos. Una sola escritura y actualización de las dos vistas', async t => {
  const {page} = await visita(t,{width:768});
  const otra = await page.context().newPage();
  otra.setDefaultTimeout(6000);
  await page.clock.setFixedTime(new Date('2026-10-24T00:00Z'));
  await abrir(page);
  await page.clock.setFixedTime(new Date('2026-10-26T00:00Z'));
  await abrir(otra);
  await esperar(page,'#sobres','2 sobres listos');
  await esperar(otra,'#sobres','2 sobres listos');
  // Las dos intenciones parten de la misma vista incluso si una pestaña termina antes.
  const solicitar = p => p.evaluate(async () => {
    const {turno} = await import('/coleccion/archivo.js');
    const {aceptado,estado} = await turno('invitado',{id:'sobre:1'});
    window.dispatchEvent(new Event('focus'));
    return {aceptado,ids:estado.ids};
  });
  const resultados = await Promise.all([solicitar(page),solicitar(otra)]);
  assert.equal(resultados.filter(x=>x.aceptado).length,1);
  assert.deepEqual(resultados[0].ids,resultados[1].ids);
  for (const p of [page,otra]) {
    await esperar(p,'#sobres','1 sobre listo');
    assert.equal((await leer(p)).operaciones.length,1);
  }
  await otra.locator('#abrir').click();
  await esperar(page,'#sobres','Sin sobres');
  assert.equal((await leer(page)).operaciones.length,2);
  assert.ok(await sinDesbordar(otra));
});

test('Los cuatro hitos se conservan una vez por perfil. Al salir se recupera el invitado', async t => {
  const {page} = await visita(t, {auth:true});
  await page.route('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2', r => r.fulfill({
    contentType:'text/javascript',
    body:`let actual=null;
      window.supabase={createClient:()=>({auth:{
        getSession:async()=>({data:{session:actual}}),
        onAuthStateChange:fn=>{window.cambiar=id=>{
          actual=id?{user:{id},access_token:'ficticio'}:null;
          fn('CAMBIO',actual);
        }}
      }})}`
  }));
  await abrir(page);
  const emitir = () => page.evaluate(async () => {
    const s = await import('/universo/senales.js');
    for (let i=0; i<2; i++) {
      s.horno('oven_collect',1,2);
      s.carrera(true);
      s.mision(true,'W01-C01-M01');
      s.celda();
    }
  });
  await emitir();
  await esperar(page,'#cuenta','4/34');
  assert.deepEqual(await page.locator('button.cromo:not(.hueco)').evaluateAll(botones =>
    botones.map(b=>b.dataset.cromo)),['S1-10','S1-16','S1-17','S1-23']);
  const invitado = await leer(page);
  assert.equal(invitado.operaciones.length,4);
  assert.equal(await page.textContent('#harina'),'0');
  await page.evaluate(()=>window.cambiar('perfil-A'));
  await esperar(page,'#cuenta','0/34');
  await page.locator('#mesa').waitFor();
  await emitir();
  await esperar(page,'#cuenta','4/34');
  await page.locator('#copias summary').click();
  await cargar(page,invitado);
  await esperar(page,'#mensaje','no válida');
  await page.evaluate(()=>window.cambiar('perfil-B'));
  await page.locator('#mesa').waitFor();
  assert.equal(await page.textContent('#cuenta'),'0/34');
  await page.evaluate(()=>window.cambiar(null));
  await esperar(page,'#cuenta','4/34');
  assert.deepEqual(await leer(page),invitado);
});

test('Sin almacenamiento se avisa, se descarga una copia y solo se recupera tras validación y confirmación', async t => {
  const {page} = await visita(t,{width:320,height:480});
  await page.addInitScript(() => {
    for (const nombre of ['indexedDB','sessionStorage','localStorage']) {
      Object.defineProperty(window,nombre,{get(){throw new DOMException('Bloqueado','SecurityError')}});
    }
  });
  await abrir(page);
  await page.locator('#temporal').waitFor();
  await page.locator('#reglas summary').tap();
  assert.ok(await sinDesbordar(page));
  await page.locator('#reglas summary').tap();
  await page.locator('#abrir').tap();
  await page.locator('.premio').first().waitFor();
  assert.ok(await sinDesbordar(page));
  assert.equal(await page.locator('.teatro').evaluate(el=>el.getAnimations({subtree:true}).length),0);
  await page.keyboard.press('Escape');
  const cantidad = await page.textContent('#cuenta');
  const descarga = page.waitForEvent('download');
  await page.locator('#guardar').tap();
  const copia = JSON.parse(await readFile(await (await descarga).path(),'utf8'));
  assert.equal(copia.operaciones.length,1);
  await page.reload({waitUntil:'networkidle'});
  assert.equal(await page.textContent('#cuenta'),'0/34');
  await cargar(page,{...copia,harina:100000});
  await esperar(page,'#mensaje','no válida');
  assert.ok(await page.locator('#importar').isHidden());
  await cargar(page,copia);
  await page.locator('#importar').waitFor();
  assert.equal(await page.textContent('#cuenta'),'0/34');
  await page.locator('#importar').tap();
  await esperar(page,'#mensaje','recuperada');
  assert.equal(await page.textContent('#cuenta'),cantidad);
  assert.ok(await page.locator('#abrir').isDisabled());
});

// Partida real del motor, sin totales prefijados. Dejar la última forja al navegador.
function casiCompleto() {
  const inicio = Date.parse('2026-01-05T12:00Z');
  const registro = crearRegistro('invitado',777,inicio);
  let estado = nueva(777,inicio);
  const jugar = (id, fecha) => {
    estado = aplicar(estado,id,fecha);
    registro.operaciones.push({id,fecha});
    registro.fecha=fecha;
  };
  for (let d=0; d<100; d++) {
    const fecha = inicio + d*86400000;
    jugar(siguienteSobre(estado),fecha);
    const faltan = cromos.filter(c=>!estado.ids.includes(c.id));
    if (estado.harina < faltan.reduce((n,c)=>n+precio[c.rareza],0)) continue;
    const ultima = faltan.pop();
    for (const c of faltan) jugar('forja:'+c.id,fecha);
    return {registro, ultima, saldo:estado.harina-precio[ultima.rareza]};
  }
  throw Error('Se esperaba una partida próxima a 34/34');
}

test('Saldo insuficiente, última forja con doble gesto, emblema y escena repetible tras recargar', async t => {
  const {page} = await visita(t,{width:320,height:480});
  await page.clock.setFixedTime(new Date('2026-12-21T11:00Z'));
  await abrir(page);
  await page.locator('button.hueco').first().press('Enter');
  assert.ok(await page.locator('#accion button').isDisabled());
  await page.keyboard.press('Escape');
  const {registro, ultima, saldo} = casiCompleto();
  await page.locator('#copias summary').click();
  await cargar(page,registro);
  await page.locator('#importar:focus').waitFor();
  await page.keyboard.press('Enter');
  await esperar(page,'#cuenta','33/34');
  const hueco = page.locator('button.hueco');
  assert.equal(await hueco.getAttribute('data-cromo'),ultima.id);
  await hueco.press('Enter');
  await page.locator('#accion button').evaluate(b=>{b.click(); b.click()});
  await page.locator('#lamina .arte').waitFor();
  await page.keyboard.press('Escape');
  await esperar(page,'#cuenta','34/34');
  assert.equal(await page.textContent('#harina'),String(saldo));
  const fin = await leer(page);
  assert.equal(fin.operaciones.length,registro.operaciones.length+1);
  for(let i=0; i<2; i++) {
    await page.locator('#celebrar').press('Enter');
    await page.locator('.fiesta .cena').waitFor();
    assert.equal(await page.locator('.comensal').count(),3);
    assert.ok(await sinDesbordar(page));
    assert.equal(await page.locator('.fiesta').evaluate(el=>el.getAnimations({subtree:true}).length),0);
    await page.keyboard.press('Escape');
    await page.reload({waitUntil:'networkidle'});
    assert.deepEqual(await leer(page),fin);
  }
  await page.locator('#copias summary').click();
  await cargar(page,registro);
  await page.locator('#importar').click();
  await esperar(page,'#mensaje','no continúa');
  assert.deepEqual(await leer(page),fin);
});

test('Pausar T1 retira el acceso, las operaciones y las señales sin borrar el álbum', async t => {
  const {page} = await visita(t);
  await abrir(page);
  await page.locator('#abrir').click();
  await page.locator('.premio').first().waitFor();
  const previo = await leer(page);
  const ruta = forno + '/coleccion/activacion.js';
  await page.route(ruta,r=>r.fulfill({contentType:'text/javascript',body:'export const activa=false;'}));
  await page.goto('/universo/#colecciones',{waitUntil:'networkidle'});
  assert.equal(await page.locator('a[href="/coleccion/"]').count(),0);
  assert.ok(await page.locator('#colecciones .asia').isVisible());
  await page.goto('/coleccion/',{waitUntil:'networkidle'});
  await esperar(page,'#ayuda','pausa');
  assert.ok(await page.locator('#mesa').isHidden());
  await page.evaluate(async () => (await import('/universo/senales.js')).celda());
  await page.unroute(ruta);
  await abrir(page);
  assert.deepEqual(await leer(page),previo);
});

test('Una copia de 24 conserva su emblema, migra al abrir y rechaza cambiar su reparto histórico',async t=>{
  const {page}=await visita(t,{width:360});
  const inicio=1700000000000;
  const copia={temporada:'T1',perfil:'invitado',version:1,semilla:42,inicio,fecha:inicio+62*86400000,
    operaciones:Array.from({length:62},(_,i)=>({id:'sobre:'+(i+1),fecha:inicio+(i+1)*86400000}))};
  await abrir(page);
  await page.locator('#copias summary').click();
  await cargar(page,copia);
  await page.locator('#importar:focus').press('Enter');
  await esperar(page,'#emblema','Edición original');
  await esperar(page,'#cuenta','24/34');
  await page.locator('#abrir').click();
  await page.locator('.premio').first().waitFor();
  const actual=await leer(page);
  assert.equal(actual.version,2);
  assert.equal(actual.clasicas,62);
  assert.deepEqual(actual.operaciones.slice(0,62),copia.operaciones);
  await page.reload({waitUntil:'networkidle'});
  await esperar(page,'#emblema','Edición original');
  assert.equal(await page.locator('button[data-cromo="S1-24"].hueco').count(),0);
  assert.equal(await page.evaluate(async copia=>{
    const {turno}=await import('/coleccion/archivo.js');
    try{await turno('invitado',{copia});return false}
    catch(e){return e.message.includes('sustituiría')}
  },{...actual,clasicas:0}),true);
  assert.equal((await leer(page)).clasicas,62);
});
