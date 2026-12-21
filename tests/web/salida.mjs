import test from 'node:test';
import assert from 'node:assert/strict';
import {visita,forno} from './entorno.mjs';
import {games,titles} from '../../public/juegos/catalogo.js';

// Las demos usan los mismos motores que la invitación, sin tocar un código ni hacer un pedido.
test('Las 21 intros abren ficha y motor, cierran con Escape y devuelven el foco',async t=>{
  const {page}=await visita(t);
  const api=[];
  page.on('request',r=>{if(r.url().includes('/api/'))api.push(r.url())});
  assert.equal(games.length,21);
  for(const [i,id] of games.entries()){
    await page.setViewportSize({width:[360,768,1440][i%3],height:800});
    await page.goto('/juegos/?juego='+id);
    const cartel=page.locator('[data-portada="'+id+'"]');
    await cartel.waitFor();
    assert.equal(await cartel.locator('h1').textContent(),titles[id]);
    await cartel.locator('.reparto').press('Enter');
    assert.equal(await cartel.locator('.reparto').getAttribute('aria-expanded'),'true');
    assert.ok(await cartel.locator('.medallon svg').count());
    await cartel.locator('.reparto').press('Enter');
    await page.locator('#start').press('Enter');
    const dialogo=page.locator('dialog[open]');
    await dialogo.locator('canvas').first().waitFor();
    assert.equal(await dialogo.getAttribute('id'),id==='vicolo'?'vicolo':'festival');
    await page.keyboard.press('Escape');
    await page.locator('#start:focus').waitFor();
    assert.equal(await dialogo.count(),0,id);
    t.diagnostic(id);
  }
  assert.deepEqual(api,[]);
});

test('El foco táctil se conserva al recalcular las miniaturas tras cambiar el filtro',async t=>{
  const {page}=await visita(t,{motion:'no-preference'});
  await page.goto('/universo/',{waitUntil:'networkidle'});
  await page.getByRole('button',{name:'Ritmo'}).tap();
  const radio=page.locator('[data-id=radio]');
  await radio.focus();
  // Una actualización posterior del observador no debe elegir la primera tarjeta.
  await page.evaluate(async()=>{
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    document.dispatchEvent(new Event('visibilitychange'));
  });
  assert.equal(await page.locator('.ifj-pelicula:focus').getAttribute('data-id'),'radio');
  assert.deepEqual(await page.locator('.ifj-pelicula').evaluateAll(cards=>
    cards.filter(c=>c.querySelector('svg').getAnimations({subtree:true}).length).map(c=>c.dataset.id)),['radio']);
});

test('Cuaderno sin estantería inicial. Abrir la sala bajo demanda y regresar con Atrás',async t=>{
  const {page}=await visita(t,{width:768});
  const hojas=[];
  page.on('request',r=>{if(r.resourceType()==='stylesheet')hojas.push(new URL(r.url()).pathname)});
  await page.goto('/bottega/#quaderno',{waitUntil:'networkidle'});
  const hoja='/bottega/estanteria.css';
  assert.ok(!hojas.includes(hoja));
  await page.locator('#cuaderno input').fill('48 h');
  await page.locator('#page a[href="#estanteria"]').first().press('Enter');
  await page.locator('#estanteria .lib-room').waitFor();
  assert.ok(hojas.includes(hoja));
  await page.goBack();
  await page.locator('#cuaderno input').waitFor();
  assert.equal(await page.locator('#cuaderno input').inputValue(),'48 h');
});

test('Las rutas públicas funcionan sin abrir ningún pedido y la cuenta y las campañas son optativas',async t=>{
  const {page}=await visita(t,{width:1440});
  const operaciones=[];
  page.on('request',r=>{
    const url=new URL(r.url());
    if (url.pathname.startsWith('/api/')&&!['/api/auth/config','/api/dates','/api/menu-settings'].includes(url.pathname))
      operaciones.push([r.method(),url.pathname]);
  });
  await page.addInitScript(()=>localStorage.setItem('ifj_cookie_consent','{"analytics":false}'));
  for(const ruta of ['/','/bottega/#quaderno','/bottega/#taller','/sobre-mi/','/historia/','/universo/','/coleccion/','/pizzas/']){
    const res=await page.goto(forno+ruta,{waitUntil:'networkidle'});
    if(res) assert.equal(res.status(),200,ruta); // Cambiar solo el hash conserva el documento.
    assert.equal(page.url(),forno+ruta);
    if(ruta.endsWith("#taller")) await page.locator(".tareas a").first().waitFor();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,ruta);
  }
  assert.deepEqual(operaciones,[]);
});

test('QR ficticio · las 21 intros se abren a petición y devuelven a la carta sin gastar la invitación',async t=>{
  const {page}=await visita(t);
  await page.addInitScript(()=>localStorage.setItem('ifj_cookie_consent','{"analytics":false}'));
  let juego;
  let consultas=0;
  await page.route(forno+'/api/tokens?code=IFJ-DEMO',r=>{
    assert.equal(r.request().method(),'GET');
    consultas++;
    return r.fulfill({json:{ok:true,valid:true,code:'IFJ-DEMO',game:juego,max_pizzas_allowed:2}});
  });
  for(const [i,id] of games.entries()){
    juego=id;
    await page.setViewportSize({width:[360,768,1440][i%3],height:800});
    await page.goto('/?codigo=IFJ-DEMO',{waitUntil:'networkidle'});
    await page.locator('#vicolo-jugar').waitFor();
    assert.equal(await page.locator('dialog[open]').count(),0);
    await page.locator('#vicolo-jugar').press('Enter');
    if(id==='navidad') await page.locator('#forno-entrada #start').press('Enter');
    const escena=page.locator(id==='vicolo'?'#vicolo[open]':'#festival[open]');
    await escena.locator('canvas').first().waitFor();
    if(id!=='vicolo') assert.equal(await escena.getAttribute('aria-label'),titles[id]);
    await page.keyboard.press('Escape');
    await page.waitForURL(forno+'/pizzas/#carta');
    assert.equal(await page.locator('dialog[open]').count(),0,id);
    assert.equal(await page.evaluate(()=>sessionStorage.getItem('ifj_invite_code')),'IFJ-DEMO');
  }
  assert.equal(consultas,21);
});
