import test from 'node:test';
import assert from 'node:assert/strict';
import {forno, visita} from './entorno.mjs';
import {conCampanas, orden, sesion} from '../soporte/coleccion.mjs';
import {perfilLocal} from '../../public/coleccion/perfil.js';

const sinDesbordar = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth &&
  [...document.querySelectorAll('#campana form, #lista-campanas form, #tab-campanas input, .teatro')]
    .every(el=>el.scrollWidth <= el.clientWidth+1));
const responder = async (ruta,respuesta) => ruta.fulfill({
  status:respuesta.status, contentType:'application/json',body:await respuesta.text()
});

test('El enlace solo propone. Confirmar dos veces, recargar y volver a canjear conserva un solo sobre local', async t=>{
  const {page} = await visita(t,{width:320,height:480});
  const local = await conCampanas(t);
  await local.activar('CASO03');
  let peticiones = 0;
  await page.route(forno+'/api/coleccion/canje',async ruta=>{
    const req = ruta.request();
    peticiones++;
    assert.deepEqual(req.postDataJSON(),{modo:'local',temporada:'T1',codigo:'CASO03'});
    assert.equal(req.headers().referer,undefined);
    assert.equal(req.headers().authorization,undefined);
    await responder(ruta, await local.canjear('CASO03',null));
  });
  await page.goto('/coleccion/?c=caso03&codigo=IFJ-DEMO',{waitUntil:'networkidle'});
  assert.equal(new URL(page.url()).search,'?codigo=IFJ-DEMO');
  assert.equal(await page.locator('#clave-campana').inputValue(),'CASO03');
  assert.equal(peticiones,0);
  assert.ok(await sinDesbordar(page));
  await page.locator('#canjear').evaluate(el=>{el.click();el.click()});
  await page.locator('.teatro .numero').first().waitFor();
  assert.equal(await page.locator('.teatro .numero').first().innerText(),'S1-05');
  assert.equal(await page.locator('.teatro .revelando').count(),0);
  assert.equal(peticiones,1);
  assert.ok(await sinDesbordar(page));
  await page.keyboard.press('Escape');
  await page.locator('#canjear:focus').waitFor();
  await page.goto('/coleccion/?c=CASO03',{waitUntil:'networkidle'});
  await page.locator('#clave-campana').press('Enter');
  await page.getByText(/Ya has usado esta campaña/).waitFor();
  assert.equal(await page.locator('#sobres').innerText(),'1 sobre listo');
  const operaciones = await page.evaluate(async ()=>(await (await import('/coleccion/archivo.js')).leerLocal('invitado')).operaciones);
  assert.deepEqual(operaciones.map(op=>op.id),['extra:S1-05']);
  await page.goto('/coleccion/?codigo=IFJ-DEMO',{waitUntil:'networkidle'});
  assert.equal(await page.locator('#campana[open]').count(),0);
  assert.equal(await page.locator('#clave-campana').inputValue(),'');
});

test('Cuenta con teclado. La respuesta se pierde, reintento tras 429, recuperación de la misma tirada', async t=>{
  const {page,errors} = await visita(t,{width:360,auth:true});
  const local = await conCampanas(t);
  await local.activar();
  await local.pedir(orden('iniciar'));
  const perfil = await perfilLocal(sesion());
  await page.addInitScript(p=>localStorage.setItem('ifj_coleccion/T1/'+p,'cuenta'),perfil);
  await page.route('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2',r=>r.fulfill({
    contentType:'text/javascript',body:`window.supabase={createClient:()=>({auth:{
      getSession:async()=>({data:{session:${JSON.stringify(sesion())}}}),onAuthStateChange:()=>{}
    }})}`
  }));
  let intentos=0;
  await page.route(forno+'/api/coleccion',async r=>responder(r,await local.pedir()));
  await page.route(forno+'/api/coleccion/canje',async r=>{
    assert.equal(r.request().headers().authorization,'Bearer '+sesion().access_token);
    assert.equal(r.request().postDataJSON().modo,'cuenta');
    if (++intentos===2) return r.fulfill({status:429,json:{error:'Espera'}});
    const respuesta = await local.canjear();
    if (intentos===1) return r.abort('failed');
    return responder(r,respuesta);
  });
  await page.goto('/coleccion/?c=CASO01',{waitUntil:'networkidle'});
  for(const texto of [/No se pudo confirmar/,/Espera un minuto/,/Ya has usado/]){
    await page.locator('#clave-campana').press('Enter');
    await page.locator('#resultado-canje',{hasText:texto}).waitFor();
  }
  await page.locator('.teatro .numero').first().waitFor();
  assert.equal(await page.locator('.teatro .numero').first().innerText(),'S1-02');
  assert.equal((await (await local.pedir()).json()).estado.abiertos,1);
  assert.equal(intentos,3);
  assert.equal(errors.filter(e=>e.startsWith('429 ')).length,1);
  assert.equal(errors.filter(e=>e.startsWith('net::ERR_FAILED ')).length,1);
  assert.ok(errors.every(e=>/429|net::ERR_FAILED/.test(e)));
  errors.length=0;
});

test('Panel móvil, sesión y cabecera, vigencia con teclado, pausa y vuelta a Códigos QR',async t=>{
  const {page} = await visita(t,{width:360});
  const local = await conCampanas(t);
  // Aislar el generador de QR que normalmente se sirve por CDN.
  await page.route(forno+'/patata/', async ruta=>{
    const res = await ruta.fetch();
    await ruta.fulfill({response:res,body:(await res.text()).replace(/<script defer src="https:\/\/cdnjs[^>]+><\/script>/,'')});
  });
  for (const ruta of ['admin/verify','order','tokens?buscar=','dates?all=1','menu-settings']) {
    await page.route(forno+'/api/'+ruta, r=>r.fulfill({json:{ok:true,tokens:[],orders:[],dates:[]}}));
  }
  await page.route(forno+'/api/coleccion/campanas',async ruta=>{
    const req=ruta.request();
    assert.equal(req.headers()['x-forno-panel'],'1');
    assert.equal(req.headers().authorization,undefined);
    await responder(ruta,await local.administrar(req.postDataJSON()));
  });
  await page.goto('/patata/',{waitUntil:'networkidle'});
  await page.locator('#tab-btn-campanas').press('Enter');
  const form=page.locator('#lista-campanas form').first();
  await form.waitFor();
  assert.equal(await page.locator('#lista-campanas form').count(),6);
  assert.ok(await sinDesbordar(page));
  await form.locator('[name=inicio]').fill('2026-01-01T10:00');
  await form.locator('[name=fin]').fill('2099-12-01T10:00');
  await form.locator('[name=activa]').press('Space');
  await form.getByText('Guardar campaña').press('Enter');
  await form.getByText('En vigor').waitFor();
  await form.getByText('Pausar').press('Enter');
  await form.getByText('Campaña en pausa.').waitFor();
  await form.locator('button:focus').waitFor();
  assert.equal((await local.canjear()).status,410);
  await page.locator('#tab-btn-tokens').press('Enter');
  await page.locator('#tab-tokens').waitFor();
});

test('La Bottega solo cuenta con consentimiento, sin texto, cookies ni URL. Al retirar deja de contar',async t=>{
  const {page} = await visita(t);
  const local=await conCampanas(t);
  const recibidos=[];
  await page.route(forno+'/api/metricas',async ruta=>{
    const req=ruta.request();
    const cuerpo=req.postDataJSON();
    assert.equal(req.headers().referer,undefined);
    assert.equal(req.headers().cookie,undefined);
    assert.deepEqual(Object.keys(cuerpo).sort(),['consentimiento','evento']);
    recibidos.push(cuerpo.evento);
    await responder(ruta,await local.api('/api/metricas',cuerpo));
  });
  const permiso=analytics=>page.evaluate(analytics=>{
    document.cookie='prueba=anonima';
    localStorage.setItem('ifj_cookie_consent',JSON.stringify({analytics}));
  },analytics);
  const buscar=async()=>{
    const campo=page.getByRole('searchbox',{name:'Buscar recetas'});
    await campo.fill('busqueda-sin-coincidencias-123');
    await campo.press('Enter');
  };
  await page.goto('/bottega/#quaderno',{waitUntil:'networkidle'});
  await buscar();
  await page.locator('#cuaderno button[type=reset]').click();
  assert.deepEqual(recibidos,[]);
  await permiso(true);
  await buscar();
  await page.locator('#cuaderno button[type=reset]').click();
  await page.locator('#cuaderno a[href$="REC-02"]').press('Enter');
  await page.waitForLoadState('networkidle');
  await page.waitForFunction(()=>location.hash==='#REC-02');
  await page.waitForTimeout(900);
  assert.deepEqual(recibidos,['sin_resultados','receta_abierta']);
  await page.goBack();
  await page.locator('.edicion-portada').press('Enter');
  await page.locator('.mesas a[href$="M01-15"]').press('Enter');
  await page.locator('.elaboracion').waitFor();
  await page.waitForTimeout(300);
  assert.deepEqual(recibidos,['sin_resultados','receta_abierta','receta_abierta']);
  await permiso(false);
  await page.locator('.mesas a[href$="M01-13"]').press('Enter');
  await page.locator('.edicion h1',{hasText:'Risotto'}).waitFor();
  await page.goBack();
  await page.goBack();
  await page.goBack();
  await buscar();
  await page.waitForTimeout(850);
  assert.deepEqual((await (await local.administrar()).json()).metricas,{aperturas:2,vacias:1});
});

test('Dos pestañas validan en paralelo. Solo una operación extra llega al registro duradero',async t=>{
  const {page}=await visita(t,{width:768});
  const otra=await page.context().newPage();
  const local=await conCampanas(t);
  await local.activar('CASO06');
  const ambas=[page,otra];
  const barrera=Promise.withResolvers();
  let confirmaciones=0;
  await page.context().route(forno+'/api/coleccion/canje',async ruta=>{
    const respuesta=await local.canjear('CASO06',null);
    if (++confirmaciones===2) barrera.resolve();
    await barrera.promise;
    await responder(ruta,respuesta);
  });
  await Promise.all(ambas.map(p=>p.goto('/coleccion/?c=CASO06',{waitUntil:'networkidle'})));
  await Promise.all(ambas.map(p=>p.locator('#canjear').press('Enter')));
  await Promise.all(ambas.map(p=>p.locator('#resultado-canje',{hasText:/Ya has usado|Sobre extra abierto/}).waitFor()));
  const mensajes=await Promise.all(ambas.map(p=>p.locator('#resultado-canje').innerText()));
  assert.equal(mensajes.filter(m=>m.includes('Ya has usado')).length,1);
  const estado=await page.evaluate(async ()=>(await (await import('/coleccion/archivo.js')).turno('invitado')).estado);
  assert.equal(estado.abiertos,1);
  assert.equal(estado.ultimo[0].id,'S1-21');
  assert.equal((await (await local.administrar()).json()).campanas[5].solicitudes,2);
  assert.ok(await sinDesbordar(page));
});
