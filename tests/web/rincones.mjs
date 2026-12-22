import test from 'node:test';
import assert from 'node:assert/strict';
import {visita, forno} from './entorno.mjs';
import {route} from '../../public/viaje.js';

async function abrir(t, opciones) {
  const {page} = await visita(t, opciones);
  await page.addInitScript(() => {
    localStorage.setItem('ifj_cookie_consent','{"analytics":false}');
  });
  return page;
}

async function centrar(locator) {
  await locator.evaluate(el => el.scrollIntoView({block:'center',behavior:'instant'}));
}

for (const [ruta,width] of [['/',320],['/',768],['/',1440]]) {
  test('Escenas a '+width+' px en '+ruta+' · imágenes, pistas y amasado antes del primer toque', async t => {
    const page = await abrir(t,{width});
    const modulos = [];
    page.on('request',req => modulos.push(new URL(req.url()).pathname));
    await page.goto(ruta);
    await page.locator('.bt-cat svg').waitFor();
    for (const id of ['la-bottega','la-fattoria','el-obrador','portal-asia']) {
      const escena = page.locator('#'+id+' .bt-scene');
      await centrar(escena);
      await escena.locator('.bt-front img').evaluate(img=>img.decode());
      assert.ok(await escena.evaluate(el => {
        const {width,height} = el.getBoundingClientRect();
        return Math.abs(width*510/720-height)<1;
      }));
      for (const control of await escena.locator('.hen,.bt-cat,.piedra,.masa').all()) {
        assert.ok(await control.evaluate(el => {
          const {x,y,width,height}=el.getBoundingClientRect();
          return width>=44 && height>=44 && el.contains(document.elementFromPoint(x+width/2,y+height/2));
        }),await control.getAttribute('class'));
      }
      if (id==='la-fattoria') {
        await escena.locator('.hen').press('Enter');
        await escena.locator('.place-bubble').waitFor();
        await escena.locator('.hen').press('Space');
        assert.equal(await escena.locator('.hen').getAttribute('aria-pressed'),'false');
      }
      if (id==='el-obrador') {
        for (const parte of ['.face-rig','.arm-0 .wrist','.arm-1 .wrist','.cocida use','.disco']) {
          await escena.locator('.obrador-reposo '+parte).waitFor();
        }
      }
    }
    assert.deepEqual(modulos.filter(r=>/\/(?:obrador|persecucion|traslado|rincones\/juegos)\.js$/.test(r)),[]);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
  });
}

test('Horno · doble toque durante la carga, vuelo, servicio, bomberos y regreso al mismo dibujo',async t=>{
  const page=await abrir(t);
  const espera=Promise.withResolvers();
  await page.route('**/rincones/obrador.js*',async req=>{
    await espera.promise;
    await req.continue();
  });
  await page.goto('/');
  const escena=page.locator('#obrador-escena');
  await centrar(escena);
  await escena.locator('.face-rig').waitFor();
  await page.evaluate(()=>{Math.random=()=>.5});
  const masa=escena.locator('.masa'),horno=escena.locator('.piedra');
  await masa.tap();
  await masa.tap();
  assert.equal(await escena.getAttribute('aria-busy'),'true');
  espera.resolve();
  await escena.locator('.air').waitFor();
  // El centro de la masa en vuelo cae fuera del botón de la mesa.
  await escena.locator('.air').tap();
  assert.equal(page.url(),forno+'/');
  await escena.locator('.served').waitFor();
  await escena.locator('.masa[aria-disabled=false]').waitFor();
  assert.equal(await horno.getAttribute('aria-label'),'Tocar el horno vacío');
  assert.equal(await escena.locator('svg').count(),1);
  assert.equal(await escena.locator('.cocida').isVisible(),false);
  await horno.press('Enter');
  await escena.locator('.crew').waitFor();
  await page.locator('dialog.caso[open] .brand',{hasText:'Caso 112'}).waitFor();
  await page.keyboard.press('Escape');
  // El navegador puede devolver el foco antes de que onclose reponga la pizza.
  await page.locator('dialog.caso').filter({hasText:'Caso 112'}).waitFor({state:'detached'});
  await escena.locator('.piedra:focus').waitFor();
  assert.equal(await horno.getAttribute('aria-label'),'Sacar la pizza del horno');
  await escena.locator('.cocida use').waitFor();
  assert.equal(await escena.locator('.served').isVisible(),false);
  assert.equal(await page.locator('[data-corner=brigade]').count(),1);
});

test('Portada · se retoma el amasado al volver a la escena, fallo de la masa y reducción en caliente',async t=>{
  const page=await abrir(t,{motion:'no-preference',width:768,height:520});
  await page.goto('/');
  const escena=page.locator('#obrador-escena');
  await centrar(escena);
  const disco=escena.locator('.disco');
  const inicial=await disco.getAttribute('transform');
  await page.waitForFunction(t=>document.querySelector('#obrador-escena .disco').getAttribute('transform')!==t,inicial);
  await centrar(page.locator('#la-bottega'));
  await page.waitForFunction(()=>document.querySelector('#obrador-escena').getBoundingClientRect().top>innerHeight);
  await centrar(escena);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.evaluate(()=>{Math.random=()=>.01});
  await escena.locator('.masa').press('Enter');
  await escena.locator('.flour').waitFor();
  await escena.locator('.masa[aria-disabled=false]').waitFor();
  assert.equal(await escena.locator('.flour').isVisible(),false);
  await escena.locator('.cocida use').waitFor();
  await escena.locator('.piedra').press('Space');
  await escena.locator('.served').waitFor();
  assert.equal(await escena.locator('.obrador-aviso').textContent(),'¡Buon appetito!');
});

test('Escaparate · la piña interrumpe la salida del gato y la biblioteca sigue accesible',async t=>{
  const page=await abrir(t,{motion:'no-preference'});
  await page.goto('/',{waitUntil:'networkidle'});
  await centrar(page.locator('#la-bottega .bt-scene'));
  assert.ok(await page.evaluate(()=>{
    document.querySelector('.bt-cat').click();
    const animando=document.querySelector('#la-bottega').classList.contains('bt-found');
    document.querySelector('.pista-forno').click();
    return animando;
  }));
  await page.locator('dialog.caso[open] .skip').click();
  await page.locator('dialog.caso .back').click();
  await page.locator('.pista-forno:focus').waitFor();
  assert.equal(await page.locator('.bt-found,.bt-opening').count(),0);
  await page.locator('.bt-cat').press('Enter');
  await page.locator('#estanteria .lib-grab').waitFor();
  assert.equal(page.url(),forno+'/bottega/#estanteria');
});

test('Accademia · los once objetos se pueden tocar hasta el borde y conservan el foco',async t=>{
  const page=await abrir(t,{width:320});
  await page.goto('/bottega/accademia/#libro');
  for(let mundo=0;mundo<=10;mundo++){
    const done=route.slice(0,route.findIndex(l=>l.world===mundo)).map(l=>l.id);
    await page.evaluate(done=>localStorage.setItem('ifj_viaje_1/guest',
      JSON.stringify({version:2,places:['academy'],done})),done);
    await page.reload();
    const secreto=page.locator('.atlas-art .secret');
    await secreto.waitFor();
    assert.match(await page.locator('.ribbon span').textContent(),mundo?new RegExp('Mundo '+mundo+' '):/Prólogo/);
    await centrar(secreto);
    assert.ok(await secreto.evaluate(el=>{
      const r=el.getBoundingClientRect();
      if(r.width<46||r.height<46)return false;
      for(let x=-21;x<=21;x+=3)for(let y=-21;y<=21;y+=3){
        if(Math.hypot(x,y)<=22&&!el.contains(document.elementFromPoint(r.x+r.width/2+x,r.y+r.height/2+y)))return false;
      }
      return true;
    }),'Área del objeto '+mundo);
    await secreto.press('Enter');
    await page.locator('dialog[open] .treasure').waitFor();
    if(mundo===0)await page.setViewportSize({width:768,height:520});
    await page.keyboard.press('Escape');
    await page.locator('.secret.found:focus').waitFor();
    if(mundo===0)await page.setViewportSize({width:320,height:800});
  }
});
