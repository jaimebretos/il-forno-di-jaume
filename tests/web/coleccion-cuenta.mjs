import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {visita, forno} from './entorno.mjs';
import {a,b,sesion,servidor,orden,muestra} from '../soporte/coleccion.mjs';

async function navegador(t, servidorLocal, width, filtro) {
  const {page,errors} = await visita(t,{auth:true,width,height:width===320 ? 480 : 800});
  const eventos = [];
  await page.route('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2', r=>r.fulfill({
    contentType:'text/javascript',
    body:`let actual=JSON.parse(sessionStorage.getItem('perfil-prueba'));
      window.supabase={createClient:()=>({auth:{
        getSession:async()=>({data:{session:actual}}),
        onAuthStateChange:fn=>{window.cambiar=sesion=>{
          actual=sesion;
          sessionStorage.setItem('perfil-prueba',JSON.stringify(sesion));
          fn('CAMBIO',sesion);
        }}
      }})}`
  }));
  await page.route(forno+'/api/coleccion',async ruta=>{
    const req=ruta.request();
    const body=req.postData() || undefined;
    const id=body ? JSON.parse(body).id : 'GET';
    eventos.push(id);
    if (filtro && await filtro(id,ruta)) return;
    if (body) assert.equal(req.headers().origin,forno);
    const respuesta=await servidorLocal.enviar('/api/coleccion',{
      method:req.method(), headers:{Authorization:req.headers().authorization,'Content-Type':'application/json'},body
    });
    await ruta.fulfill({status:respuesta.status,contentType:'application/json',body:await respuesta.text()});
  });
  await page.goto('/coleccion/',{waitUntil:'networkidle'});
  const cambiar=async id=>{
    await page.evaluate(s=>window.cambiar(s),id ? sesion(id) : null);
    await page.locator('#mesa').waitFor();
  };
  return {page,cambiar,eventos,errors};
}

async function medir(page) {
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth &&
    [...document.querySelectorAll('#nube, #nube button, #nube select, #opciones-copia')].every(el=>
      !el.offsetWidth || (el.scrollWidth<=el.clientWidth+1 && el.offsetHeight>=44))));
  assert.equal(await page.locator('#nube').evaluate(el=>el.getAnimations({subtree:true}).length),0);
}

test('320 px · copia previa, teclado, decisión explícita, perfiles, pausa y vuelta al invitado',async t=>{
  const local=servidor(t);
  const {page,cambiar,eventos}=await navegador(t,local,320);
  await page.locator('#abrir').tap();
  await page.locator('.premio').first().waitFor();
  await page.keyboard.press('Escape');
  const cantidad=await page.textContent('#cuenta');
  await cambiar(a);
  assert.deepEqual(eventos,[]);
  assert.equal(await page.textContent('#cuenta'),'0/34');
  await page.locator('#consultar').press('Enter');
  await page.locator('#titulo-cuenta:focus').waitFor();
  await medir(page);
  await page.keyboard.press('Tab');
  await page.locator('#origen-local:focus').waitFor();
  await page.locator('#separar').press('Space');
  await page.locator('#consultar:focus').waitFor();
  assert.deepEqual(eventos,['GET']);
  assert.equal(local.granja.prepare('SELECT COUNT(*) n FROM coleccion_partidas').get().n,0);
  await page.locator('#consultar').press('Enter');
  await page.locator('#titulo-cuenta:focus').waitFor();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.locator('#unir:focus').waitFor();
  await page.keyboard.press('Enter');
  await page.locator('#estado-nube',{hasText:'Guardado en tu cuenta'}).waitFor();
  assert.equal(await page.textContent('#cuenta'),cantidad);
  assert.equal(eventos.filter(x=>x==='adoptar').length,1);
  const descarga=page.waitForEvent('download');
  await page.locator('#respaldos button').tap();
  const copia=JSON.parse(await readFile(await (await descarga).path(),'utf8'));
  assert.equal(copia.perfil,'invitado');
  assert.deepEqual(copia.operaciones.map(x=>x.id),['sobre:1']);
  await page.reload({waitUntil:'networkidle'});
  await page.locator('#respaldos button').waitFor();
  assert.equal(await page.textContent('#cuenta'),cantidad);
  assert.ok(await page.locator('#abrir').isDisabled());
  await page.locator('#consultar').tap();
  await page.locator('#comparar').waitFor();
  assert.ok(await page.locator('#unir').isDisabled());
  await page.locator('#separar').tap();
  await cambiar(b);
  assert.equal(await page.textContent('#cuenta'),'0/34');
  assert.equal(await page.locator('#respaldos button').count(),0);
  await cambiar(a);
  await page.locator('#desconectar').tap();
  await page.locator('#cuenta',{hasText:'0/34'}).waitFor();
  await cambiar(null);
  assert.equal(await page.textContent('#cuenta'),cantidad);
  assert.ok(await page.locator('#nube').isHidden());
});

test('Cuenta existente · unir IDs verificados, conservar saldo y confirmar el siguiente sobre antes de revelarlo',async t=>{
  const local=servidor(t);
  await local.pedir(orden('iniciar'));
  const recibido=Promise.withResolvers(), seguir=Promise.withResolvers();
  const {page,cambiar,eventos}=await navegador(t,local,768,async id=>{
    if (id==='sobre:1') { recibido.resolve(); await seguir.promise; }
  });
  await page.evaluate(async copia=>{
    const {turno}=await import('/coleccion/archivo.js');
    await turno('invitado',{copia});
  },muestra(13,10));
  await cambiar(a);
  await page.locator('#consultar').click();
  await page.locator('#unir').waitFor();
  await medir(page);
  assert.match(await page.textContent('#detalle-union'),/Solo se añaden/);
  assert.deepEqual(eventos,['GET']);
  await page.locator('#unir').click();
  await page.locator('#estado-nube',{hasText:'Guardado en tu cuenta'}).waitFor();
  assert.equal(await page.textContent('#harina'),'0');
  assert.equal(await page.textContent('#sobres'),'1 sobre listo');
  await page.locator('#abrir').evaluate(b=>{b.click(); b.click()});
  await recibido.promise;
  assert.equal(await page.locator('.premio').count(),0);
  assert.equal(await page.textContent('#sobres'),'1 sobre listo');
  seguir.resolve();
  await page.locator('.premio').first().waitFor();
  assert.equal(await page.locator('.premio').count(),3);
  assert.equal(eventos.filter(x=>x==='sobre:1').length,1);
  await page.keyboard.press('Escape');
  await page.evaluate(async ()=>(await import('/universo/senales.js')).mision(true,'W01-C01-M01'));
  await page.waitForFunction(()=>document.querySelector('#logros').textContent.includes('1/4'));
  const remoto=await (await local.pedir()).json();
  assert.deepEqual(remoto.estado.hitos,['first_mission']);
  assert.equal(remoto.estado.abiertos,1);
});

test('Dos dispositivos y JSON inválido · la cuenta conserva la última apertura y permite volver a consultar',async t=>{
  const local=servidor(t);
  const uno=await navegador(t,local,1280);
  let roto=false;
  const dos=await navegador(t,local,360,async(id,ruta)=>{
    if (!roto) return;
    roto=false;
    await ruta.fulfill({status:200,contentType:'application/json',body:'<html>'});
    return true;
  });
  for (const equipo of [uno,dos]) {
    const {page,cambiar}=equipo;
    await cambiar(a);
    await page.locator('#consultar').click();
    await page.locator('#usar-cuenta').click();
    await page.locator('#estado-nube',{hasText:'Guardado en tu cuenta'}).waitFor();
    await medir(page);
  }
  await uno.page.locator('#abrir').click();
  await uno.page.locator('.premio').first().waitFor();
  const cartas=await uno.page.locator('.premio').allTextContents();
  roto=true;
  await dos.page.reload({waitUntil:'networkidle'});
  await dos.page.locator('#reintentar').waitFor();
  assert.ok(await dos.page.locator('#abrir').isHidden());
  await dos.page.locator('#reintentar').click();
  await dos.page.locator('#repetir').click();
  await dos.page.locator('.premio').first().waitFor();
  assert.deepEqual(await dos.page.locator('.premio').allTextContents(),cartas);
  assert.equal(dos.eventos.filter(x=>x!=='GET').length,0);
});

test('Desactivar solo la nube mantiene la colección y la partida de invitado sin tocar la cuenta',async t=>{
  const {page,cambiar,eventos}=await navegador(t,servidor(t),360);
  await page.locator('#abrir').click();
  await page.locator('.premio').first().waitFor();
  const antes=await page.textContent('#cuenta');
  await page.route(forno+'/coleccion/activacion.js',r=>r.fulfill({
    contentType:'text/javascript',body:'export const activa=true, nubeActiva=false;'
  }));
  await page.reload({waitUntil:'networkidle'});
  await cambiar(a);
  assert.ok(await page.locator('#nube').isHidden());
  await cambiar(null);
  assert.equal(await page.textContent('#cuenta'),antes);
  assert.deepEqual(eventos,[]);
});

test('Si falla la copia previa, el invitado conserva sus cromos y el servidor no recibe el registro',async t=>{
  const local=servidor(t);
  const {page,cambiar,eventos}=await navegador(t,local,360);
  await page.locator('#abrir').click();
  await page.locator('.premio').first().waitFor();
  await page.keyboard.press('Escape');
  const cantidad=await page.textContent('#cuenta');
  await cambiar(a);
  await page.locator('#consultar').click();
  await page.locator('#unir').waitFor();
  await page.evaluate(()=>Object.defineProperty(window,'indexedDB',{value:null,configurable:true}));
  await page.locator('#unir').click();
  await page.locator('#estado-nube',{hasText:'No se pudo guardar la copia previa'}).waitFor();
  assert.deepEqual(eventos,['GET']);
  assert.equal(local.granja.prepare('SELECT COUNT(*) n FROM coleccion_partidas').get().n,0);
  await cambiar(null);
  await page.reload({waitUntil:'networkidle'});
  assert.equal(await page.textContent('#cuenta'),cantidad);
});

test('Cuenta sin red antes de enviar el sobre, consulta y apertura tras recuperar la conexión',async t=>{
  const local=servidor(t);
  let sinRed=true;
  const {page,cambiar,errors}=await navegador(t,local,360,async(id,ruta)=>{
    if (!sinRed || id!=='sobre:1') return;
    await ruta.abort('internetdisconnected');
    return true;
  });
  await cambiar(a);
  await page.locator('#consultar').press('Enter');
  await page.locator('#usar-cuenta').waitFor();
  await page.locator('#usar-cuenta').press('Enter');
  await page.locator('#estado-nube',{hasText:'Guardado en tu cuenta'}).waitFor();
  await page.locator('#abrir:enabled').waitFor();
  await page.locator('#abrir').press('Enter');
  await page.locator('#estado-nube',{hasText:'Sin confirmación'}).waitFor();
  assert.ok(await page.locator('#abrir').isDisabled());
  assert.equal(await page.locator('.premio').count(),0);
  assert.equal((await (await local.pedir()).json()).estado.abiertos,0);
  sinRed=false;
  await page.locator('#reintentar').press('Enter');
  await page.locator('#abrir:enabled').waitFor();
  await page.locator('#abrir').press('Enter');
  await page.locator('.premio').first().waitFor();
  assert.equal((await (await local.pedir()).json()).estado.abiertos,1);
  assert.equal(errors.filter(e=>e==='net::ERR_INTERNET_DISCONNECTED /api/coleccion').length,1);
  assert.ok(errors.every(e=>e.includes('net::ERR_INTERNET_DISCONNECTED')));
  errors.length=0;
});
