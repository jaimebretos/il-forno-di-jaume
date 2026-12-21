import test from 'node:test';
import assert from 'node:assert/strict';
import {visita,forno,asia} from './entorno.mjs';
import {games} from '../../public/juegos/catalogo.js';
import {generos} from '../../public/juegos/cartelera.js';
import {newFarm,act,DEFAULTS} from '../../public/fattoria/game-rules.js';
import {route,places} from '../../public/viaje.js';

const guest='ifj_viaje_1/guest';
const prologo=route.slice(0,5).map(l=>l.id);
const completa={version:2,places:[...places,'falsa'],done:prologo,cards:[0,0,49],films:[0],found:[0]};
async function iniciar(page,partida) {
  await page.addInitScript(({guest,partida,forno})=>{
    if(location.origin!==forno)return;
    localStorage.setItem('ifj_cookie_consent','{"analytics":false}');
    if(partida&&!localStorage.getItem(guest))localStorage.setItem(guest,JSON.stringify(partida));
    window.senales=[];
    window.cromos=0;
    window.addEventListener('forno:cromo',()=>window.cromos++);
    window.addEventListener('forno:senal',e=>window.senales.push(e.detail));
  },{guest,partida,forno});
}
const senales=page=>page.evaluate(()=>window.senales);
async function comprobarHito(page,id) {
  await page.waitForFunction(()=>window.cromos===1);
  const guardado=await page.evaluate(async()=>{
    const {turno}=await import('/coleccion/archivo.js');
    const {estado,temporal}=await turno('invitado');
    return {ids:estado.ids,sobres:estado.disponibles,temporal};
  });
  assert.deepEqual(guardado,{ids:[id],sobres:1,temporal:false});
}
const elegir=(page,id)=>page.locator('.opciones a[href="#'+id+'"]').press('Enter');
const animadas=page=>page.locator('.ifj-pelicula').evaluateAll(cards=>
  cards.filter(c=>c.querySelector('svg').getAnimations({subtree:true}).length).map(c=>c.dataset.id));
const enlaces=locator=>locator.evaluateAll(links=>links.map(a=>a.getAttribute('href')));

for(const width of [360,768,1440]){
  test('Universo a '+width+' px · portada, cuatro destinos, filtros y teclado con movimiento reducido',async t=>{
    const {page}=await visita(t,{width,height:width===768?480:800});
    await iniciar(page);
    await page.goto('/',{waitUntil:'networkidle'});
    await page.locator('.accesos a[href="/universo/"]').press('Enter');
    await page.waitForURL(forno+'/universo/');
    const cards=page.locator('.ifj-pelicula');
    await cards.first().waitFor();
    assert.equal(await page.locator('#cabecera [aria-current=page]').getAttribute('href'),'/universo/');
    assert.deepEqual(await page.locator('.opciones a').allTextContents(),
      ['Partida rápida','Aventuras','Mis rincones','Colecciones']);
    assert.equal(await cards.locator('svg').count(),21);
    assert.deepEqual(await enlaces(cards),games.map(id=>'/juegos/?juego='+id));
    for(const genero of [...new Set(Object.values(generos)),'Todos']){
      const filtro=page.getByRole('button',{name:genero,exact:true});
      await filtro.press('Space');
      const ids=games.filter(id=>genero==='Todos'||generos[id]===genero);
      assert.deepEqual(await enlaces(page.locator('.ifj-pelicula:visible')),ids.map(id=>'/juegos/?juego='+id));
      assert.equal(await page.locator('#cartelera small').textContent(),ids.length+' demos');
    }
    await cards.first().focus();
    assert.deepEqual(await animadas(page),[]);
    for(const id of ['aventuras','mis-rincones','colecciones','rapida']){
      await elegir(page,id);
      await page.locator('#'+id).waitFor();
      assert.equal(await page.locator('.opciones a:focus-visible').getAttribute('href'),'#'+id);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth &&
        [...document.querySelectorAll('main a,main button')].every(el=>!el.offsetHeight||el.offsetHeight>=44)));
    }
    assert.equal(await page.locator('a[href^="/secreto/"],a[href^="/rincones/"]').count(),0);
    assert.deepEqual(await senales(page),[]);
  });
}

test('Solo la miniatura activa, incluso al filtrar, cambiar de vista o reducir el movimiento',async t=>{
  const {page}=await visita(t,{motion:'no-preference'});
  await page.goto('/universo/',{waitUntil:'networkidle'});
  await page.waitForFunction(()=>document.querySelector('.ifj-pelicula svg')?.getAnimations({subtree:true}).length>0);
  assert.deepEqual(await animadas(page),['vicolo']);
  await page.locator('[data-id=navidad]').focus();
  assert.deepEqual(await animadas(page),['navidad']);
  await elegir(page,'aventuras');
  assert.deepEqual(await animadas(page),[]);
  await page.goBack();
  await page.getByRole('button',{name:'Ritmo'}).tap();
  await page.locator('[data-id=radio]').focus();
  assert.deepEqual(await animadas(page),['radio']);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(()=>!document.querySelector('.ifj-peliculas').getAnimations({subtree:true}).length);
  assert.deepEqual(await animadas(page),[]);
});

test('Partida rápida · demo directa, pausa, sonido y retorno con filtro y foco',async t=>{
  const {page}=await visita(t);
  await page.goto('/universo/?codigo=FICTICIO',{waitUntil:'networkidle'});
  await page.evaluate(()=>sessionStorage.setItem('ifj_mute','1'));
  await page.getByRole('button',{name:'Ritmo'}).press('Enter');
  await page.locator('[data-id=radio]').press('Enter');
  await page.waitForURL(forno+'/juegos/?juego=radio');
  await page.locator('#start').press('Enter');
  await page.locator('#festival[open]').waitFor();
  assert.equal(await page.locator('#festival .audio').getAttribute('aria-pressed'),'false');
  await page.keyboard.press('p');
  await page.locator('.descanso').waitFor();
  await page.keyboard.press('p');
  await page.locator('.descanso').waitFor({state:'hidden'});
  await page.keyboard.press('Escape');
  await page.locator('#start:focus').waitFor();
  assert.equal(await page.evaluate(()=>sessionStorage.getItem('ifj_mute')),'1');
  await page.goBack();
  await page.locator('[data-id=radio]:focus').waitFor();
  assert.equal(await page.locator('.ifj-generos [aria-pressed=true]').textContent(),'Ritmo');
  await page.locator('#rapida a[href="/juegos/"]').click();
  await page.locator('.ifj-pelicula').first().waitFor();
  assert.equal(await page.locator('.ifj-pelicula:visible').count(),21);
  await page.locator('a[href="/universo/"]').click();
  await page.waitForURL(forno+'/universo/');
});

test('Rincones · vacío, diez llaves reales, diálogos integrados y Escape tras volver a portada',async t=>{
  const {page}=await visita(t);
  await iniciar(page);
  await page.goto('/universo/#mis-rincones',{waitUntil:'networkidle'});
  assert.equal(await page.locator('#secret-count').textContent(),'0 de 10');
  assert.equal(await page.locator('[data-corner],#postales[href],a[href*="jail."],a[href*="caso-"]').count(),0);
  assert.ok(await page.locator('#en-portada').isHidden());
  await page.evaluate(([key,partida])=>localStorage.setItem(key,JSON.stringify(partida)),[guest,completa]);
  await page.reload({waitUntil:'networkidle'});
  assert.equal(await page.locator('#secret-count').textContent(),'10 de 10');
  const keys=page.locator('[data-corner]');
  assert.deepEqual(await keys.evaluateAll(els=>Object.fromEntries(els.map(e=>
    [e.dataset.corner,e.getAttribute('href')||e.tagName]))),{
    academy:'/bottega/accademia/#libro',album:'/bottega/accademia/#album',cinema:'/bottega/accademia/#cinema',
    loft:'/bottega/accademia/#loft',ticket:'/vicolo/',cell:'https://jail.fornodijaume.com/',
    escape:'https://jail.fornodijaume.com/fuga/#entrada',brigade:'BUTTON',memory:'BUTTON',oven:'BUTTON'
  });
  assert.equal(await page.locator('#secret-shelf [target=_blank][rel="noopener noreferrer"]').count(),2);
  assert.equal(await page.locator('#en-portada').getAttribute('href'),'/#segreti');
  for(const id of ['memory','oven','brigade']){
    const boton='button[data-corner='+id+']';
    await page.locator(boton).press('Enter');
    await page.waitForURL(forno+'/#segreti');
    await page.locator(id==='brigade'?'dialog.caso[open]':'#place-game[open]').waitFor();
    if(id==='brigade'){
      await page.locator('.brand',{hasText:'Caso 112'}).waitFor();
      await page.waitForFunction(()=>window.senales.length);
      assert.deepEqual(await senales(page),['cell']);
    }else{
      assert.match(await page.locator('#game-title').textContent(),id==='memory'?/parejas/i:/pizza/i);
      assert.deepEqual(await senales(page),[]);
    }
    await page.keyboard.press('Escape');
    await page.locator(boton+':focus').waitFor();
    assert.equal(await page.evaluate(()=>sessionStorage.getItem('ifj_abrir_rincon')),null);
    await page.goBack();
    await page.locator(boton+':focus').waitFor();
  }
});

test('El cambio de perfil no importa llaves ni postales. Una intención sin llave no abre la partida',async t=>{
  const {page}=await visita(t,{auth:true});
  await iniciar(page,completa);
  await page.route('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2',r=>r.fulfill({
    contentType:'text/javascript',
    body:`window.supabase={createClient:()=>({auth:{
      getSession:async()=>({data:{session:null}}),
      onAuthStateChange:fn=>{window.perfil=fn}
    }})}`
  }));
  await page.route(forno+'/api/aventura',r=>{
    assert.equal(r.request().method(),'GET');
    return r.fulfill({json:{revision:1,state:{version:2,places:['ticket']}}});
  });
  await page.goto('/universo/#mis-rincones',{waitUntil:'networkidle'});
  assert.equal(await page.locator('#secret-count').textContent(),'10 de 10');
  await page.evaluate(()=>window.perfil('SIGNED_IN',{user:{id:'perfil-local'},access_token:'ficticio'}));
  await page.getByText('Partida sincronizada').waitFor();
  assert.equal(await page.locator('#secret-count').textContent(),'1 de 10');
  assert.deepEqual(await enlaces(page.locator('[data-corner]')),['/vicolo/']);
  assert.ok(await page.locator('#postales').isHidden());
  assert.equal(await page.locator('#postales').getAttribute('href'),null);
  await page.evaluate(()=>window.perfil('SIGNED_OUT',null));
  assert.equal(await page.locator('#secret-count').textContent(),'10 de 10');
  await page.evaluate(key=>{
    localStorage.setItem(key,JSON.stringify({version:2,places:['ticket']}));
    sessionStorage.setItem('ifj_abrir_rincon',JSON.stringify({id:'oven',hasta:Date.now()+10000}));
  },guest);
  await page.goto('/#segreti',{waitUntil:'networkidle'});
  assert.equal(await page.locator('dialog[open],button[data-corner]').count(),0);
  assert.equal(await page.locator('#secret-count').textContent(),'1 de 10');
});

test('Aventuras y colecciones · pasaporte, estantería, portal y contadores de Asia en su propio origen',async t=>{
  const {page}=await visita(t);
  await iniciar(page,completa);
  await page.addInitScript(asia=>{
    const cromos=location.origin===asia?['gato','grulla']:[];
    localStorage.setItem('ifj_asia_faroles_v1',JSON.stringify({luces:['te'],cromos}));
  },asia);
  await page.route('https://asia.fornodijaume.com/**',r=>r.fulfill({status:302,headers:{location:asia+'/'}}));
  await page.goto('/universo/#aventuras',{waitUntil:'networkidle'});
  assert.deepEqual(await enlaces(page.locator('#aventuras a')),[
    '/fattoria/','/bottega/accademia/','https://asia.fornodijaume.com/#festival',
    '/bottega/#estanteria','/#portal-asia'
  ]);
  assert.equal(await page.locator('.ifj-pelicula').count(),0);
  await page.locator('#aventuras .asia').click();
  await page.locator('#market-title').waitFor();
  assert.equal(page.url(),asia+'/#festival');
  await page.goBack();
  await page.locator('#aventuras .asia:focus').waitFor();
  await elegir(page,'colecciones');
  await page.locator('#postales').waitFor();
  assert.match(await page.locator('#postales').textContent(),/1 de 50/);
  assert.deepEqual(await enlaces(page.locator('#colecciones a')),
    ['/coleccion/','/bottega/accademia/#album','https://asia.fornodijaume.com/#album']);
  await page.locator('#colecciones .asia').click();
  await page.locator('.album-title').waitFor();
  assert.equal(page.url(),asia+'/#album');
  assert.match(await page.locator('.album-title small').textContent(),/2 \/ 4/);
  await page.goBack();
  await page.locator('#colecciones .asia:focus').waitFor();
  await page.locator('#postales').click();
  await page.locator('.post-album').waitFor();
  assert.equal(page.url(),forno+'/bottega/accademia/#album');
  await page.goBack();
  await page.locator('#postales:focus').waitFor();
});

test('Caso 404 · una señal por celda, la fuga conserva su enlace y no envía el estado',async t=>{
  const {page}=await visita(t);
  await iniciar(page);
  await page.goto('/#caso-404',{waitUntil:'networkidle'});
  await page.locator('dialog.caso[open]').waitFor();
  await page.waitForFunction(()=>window.senales.length);
  assert.deepEqual(await senales(page),['cell']);
  await comprobarHito(page,'S1-23');
  const fuga=page.locator('dialog.caso a[href$="/fuga/#entrada"]');
  await fuga.evaluate(a=>{
    a.addEventListener('click',e=>e.preventDefault(),{once:true});
    a.click();
  });
  await page.keyboard.press('Escape');
  await page.locator('.pista-forno:focus').waitFor();
  assert.deepEqual(await enlaces(page.locator('[data-corner]')),
    ['https://jail.fornodijaume.com/','https://jail.fornodijaume.com/fuga/#entrada']);
  assert.deepEqual(await senales(page),['cell']);
});

test('Vicolo · la salida y la invitación no cuentan. La carrera libre avisa al mostrar el resultado',async t=>{
  const {page}=await visita(t);
  await iniciar(page);
  await page.goto('/vicolo/',{waitUntil:'networkidle'});
  const start=page.locator('#demo-start');
  await start.press('Enter');
  await page.keyboard.press('p');
  assert.equal(await page.locator('.pause').getAttribute('aria-label'),'Reanudar');
  await page.keyboard.press('Escape');
  await page.locator('#demo-start:focus').waitFor();
  assert.deepEqual(await senales(page),[]);
  // Avanzar el reloj de dibujo sin saltar la lógica de la carrera.
  async function correr(libre){
    await page.evaluate(async libre=>{
      const {play}=await import('/vicolo/carrera.js');
      const original=window.requestAnimationFrame;
      let frame;
      window.requestAnimationFrame=fn=>{frame=fn;return 0};
      try {
        play(libre?null:{onExit(){}});
        for(let i=0;i<700&&document.querySelector('#vicolo .result').hidden;i++)frame(i*100);
      } finally {window.requestAnimationFrame=original}
    },libre);
    await page.locator('#vicolo .result').waitFor();
    await page.locator('#vicolo .go').press('Enter');
  }
  await correr(false);
  assert.deepEqual(await senales(page),[]);
  await correr(true);
  await page.waitForFunction(()=>window.senales.length);
  assert.deepEqual(await senales(page),['vicolo_result']);
  await comprobarHito(page,'S1-16');
  await page.locator('a[href="/universo/"]').press('Enter');
  await page.waitForURL(forno+'/universo/');
});

test('Accademia · reanudar la primera misión no basta. La señal espera al avance y respeta el sonido',async t=>{
  const {page}=await visita(t);
  const id=route[5].id;
  await iniciar(page,{version:2,done:prologo,run:{id,picks:Array(9).fill(0)},sound:false});
  await page.goto('/bottega/accademia/#libro',{waitUntil:'networkidle'});
  await page.locator('[data-do=begin]').press('Enter');
  await page.locator('[data-do=answer]').first().press('Enter');
  assert.deepEqual(await senales(page),[]);
  await page.locator('[data-do=next]').press('Enter');
  await page.locator('.result').waitFor();
  await page.waitForFunction(()=>window.senales.length);
  assert.deepEqual(await senales(page),['first_mission']);
  await comprobarHito(page,'S1-17');
  const saved=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),guest);
  assert.deepEqual(saved.done,[...prologo,id]);
  assert.equal(saved.sound,false);
  await page.reload({waitUntil:'networkidle'});
  assert.deepEqual(await senales(page),[]);
});

test('Granja · HTML al abrir y cobrar, recuperación sin repetir el POST y recogida confirmada',async t=>{
  const {page}=await visita(t);
  await iniciar(page);
  const farm=newFarm();
  farm.ovens[0]={ready:0,recipe:'margherita',quantity:1,batch:1,xp:14};
  const datos={farm,config:DEFAULTS,now:Date.now(),nextDayAt:Date.now()+86400000,mode:'guest',revision:7};
  const html={contentType:'text/html',body:'<html>Respuesta no válida</html>'};
  let lecturas=0,acciones=0,confirmar;
  const espera=new Promise(resolve=>{confirmar=resolve});
  await page.route(forno+'/api/fattoria/game?modo=juego',r=>{
    lecturas++;
    return r.fulfill(lecturas===1||lecturas===3?html:{json:datos});
  });
  await page.route(forno+'/api/fattoria/action?modo=juego',async r=>{
    const command=r.request().postDataJSON();
    assert.equal(command.kind,'oven_collect');
    assert.equal(command.revision,7);
    if(++acciones===1)return r.fulfill(html);
    await espera;
    act(farm,command,datos.now,DEFAULTS,()=>1);
    datos.revision++;
    return r.fulfill({json:datos});
  });
  await page.goto('/fattoria/?modo=juego',{waitUntil:'networkidle'});
  const retry=page.locator('#retry');
  await retry.waitFor();
  assert.match(await page.locator('#msg').textContent(),/No se pudo leer/);
  await retry.click();
  await page.locator('#game').waitFor();
  await page.locator('#dock [data-go=workshop]').click();
  const recoger=page.locator('#oven-buildings button',{hasText:'Recoger'});
  await recoger.click();
  await retry.waitFor();
  assert.equal(await page.locator('#resource-pizza').textContent(),'0');
  assert.equal(await page.locator('#player-coins').textContent(),String(farm.coins));
  assert.ok(await recoger.isVisible());
  assert.deepEqual(await senales(page),[]);
  await retry.click();
  await retry.waitFor({state:'hidden'});
  assert.equal(acciones,1);
  assert.equal(lecturas,4);
  await recoger.click();
  await page.waitForFunction(()=>document.querySelector('#resource-pizza').textContent==='1');
  assert.deepEqual(await senales(page),[]);
  confirmar();
  await page.waitForFunction(()=>window.senales.length);
  assert.deepEqual(await senales(page),['oven_collect']);
  await comprobarHito(page,'S1-10');
  assert.equal(await page.locator('#resource-pizza').textContent(),'1');
  assert.equal(acciones,2);
});

test('Si el adaptador opcional falla, el caso sigue abriendo y guardando su llave',async t=>{
  const {page}=await visita(t);
  await iniciar(page);
  await page.route(forno+'/universo/senales.js',r=>r.fulfill({
    contentType:'text/javascript',body:'throw Error("Adaptador de prueba no disponible")'
  }));
  await page.goto('/#caso-404',{waitUntil:'networkidle'});
  await page.locator('dialog.caso[open]').waitFor();
  assert.deepEqual(await senales(page),[]);
  assert.equal(await page.locator('#secret-count').textContent(),'1 de 10');
  await page.keyboard.press('Escape');
  await page.locator('.pista-forno:focus').waitFor();
});

test('Pantalla de 320 y aviso de cookies antes de un juego',async t=>{
  const {page}=await visita(t,{width:320,height:640});
  await page.addInitScript(()=>localStorage.setItem('ifj_viaje_1/guest',JSON.stringify({version:2,places:['oven']})));
  await page.goto('/universo/',{waitUntil:'networkidle'});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
  await page.locator('.opciones a[href="#mis-rincones"]').click();
  await page.locator('button[data-corner=oven]').click();
  await page.waitForURL(forno+'/#segreti',{waitUntil:'networkidle'});
  assert.equal(await page.locator('dialog[open]').count(),0);
  await page.getByRole('button',{name:'Rechazar'}).click();
  await page.locator('#place-game[open]').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('[data-corner=oven]:focus').waitFor();
});

test('Ratón en la sala y selector compartido de Patata', async t=>{
  const {page}=await visita(t,{width:1440,motion:'no-preference'});
  await page.goto('/juegos/',{waitUntil:'networkidle'});
  const animadas=()=>page.locator('.ifj-pelicula').evaluateAll(cards=>cards.filter(c=>c.querySelector('svg').getAnimations({subtree:true}).length).map(c=>c.dataset.id));
  for (const id of ['vicolo','navidad','nonna']) {
    await page.locator('[data-id='+id+']').hover();
    assert.deepEqual(await animadas(),[id]);
  }
  await page.locator('h1').hover();
  assert.deepEqual(await animadas(),[]);
  await page.goto('/universo/#aventuras',{waitUntil:'networkidle'});
  await page.evaluate(async()=>{
    const {selectorVisual}=await import('/juegos/cartelera.js');
    const select=document.createElement('select');
    for(const id of ['auto','premio','navidad'])select.add(new Option(id,id));
    document.querySelector('main').append(select);
    selectorVisual(select);
  });
  await page.locator('.ifj-abrir').click();
  await page.locator('dialog.ifj-cartelera [data-id=premio]').press('Enter');
  assert.equal(await page.locator('select').inputValue(),'premio');
  assert.deepEqual(await animadas(),[]);
});

test('Anclajes de portada y estantería', async t=>{
  const {page}=await visita(t);
  await page.addInitScript(()=>localStorage.setItem('ifj_cookie_consent','{"analytics":false}'));
  await page.goto('/',{waitUntil:'networkidle'});
  for(const id of ['la-bottega','la-fattoria','el-obrador','segreti','portal-asia','place-game'])assert.equal(await page.locator('#'+id).count(),1);
  for (const target of ['#la-fattoria [data-game=memory]','#el-obrador [data-game=oven]']){
    await page.locator(target).press('Enter');
    await page.locator('#place-game[open]').waitFor();
    await page.keyboard.press('Escape');
    await page.locator(target+':focus').waitFor();
  }
  await page.locator('.bt-cat').press('Enter');
  await page.waitForURL(forno+'/bottega/#estanteria',{waitUntil:'networkidle'});
  assert.ok(await page.locator('main button').count()>0);
});
