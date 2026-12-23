import test from 'node:test';
import assert from 'node:assert/strict';
import {forno, visita, invitacion} from './entorno.mjs';

const rechazar = page => page.getByRole('button', {name:'Rechazar',exact:true}).click();
const guardado = page => page.evaluate(() => sessionStorage.getItem('ifj_invite_code'));
const activa = {ok:true, valid:true, code:'IFJ-DEMO', game:'directo', max_pizzas_allowed:2};
const api = forno + '/api/tokens?code=IFJ-DEMO';

for (const [status, reason] of [['used', 'Invitación utilizada'], ['revoked', 'Invitación revocada']]) {
  test('QR ' + status + ' · borra el anterior y deja corregir el código', async t => {
    const {page, errors} = await visita(t);
    await page.addInitScript(() => sessionStorage.setItem('ifj_invite_code','OTRA'));
    await page.route(api, r => r.fulfill({status:410,json:{valid:false,status,reason}}));
    await page.goto('/pizzas/?codigo=IFJ-DEMO');
    await rechazar(page);
    await page.getByText(reason).waitFor();
    assert.equal(page.url(), forno + '/pizzas/');
    assert.equal(await guardado(page), null);
    assert.ok(await page.locator('#checkout-btn').isDisabled());
    assert.ok(await page.locator('#vicolo-jugar').isHidden());
    // Chromium también notifica por consola la respuesta HTTP provocada.
    assert.deepEqual(errors.splice(0).sort(), ['410 /api/tokens', 'Failed to load resource: the server responded with a status of 410 (Gone)']);
  });
}

test('Carta, bolsa y recogida · se puede reintentar sin activar la reserva antes de validar', async t => {
  const {page} = await visita(t);
  const pedidos = [];
  let intentos = 0;
  await page.route(api, r => ++intentos === 1
    ? r.fulfill({body:'sin conexión',contentType:'text/plain'})
    : r.fulfill({json:activa}));
  await page.route(forno + '/api/dates', r => r.fulfill({json:{ok:true, dates:[
    {service_date:'2099-12-10',remaining_pizzas:2,slots:[{label:'21:00',remaining_pizzas:2}]}
  ]}}));
  await page.route(forno + '/api/order', r => {
    pedidos.push(r.request().postDataJSON());
    return r.fulfill({json:{ok:true, order_id:'PED-DEMO', token_code:'IFJ-DEMO',
      service_date:'2099-12-10',pickup_slot:'21:00',total_pizzas:1,total_price:12}});
  });
  await page.goto('/pizzas/');
  await rechazar(page);
  await page.getByText('Pizzas · Solo por invitación', {exact:true}).waitFor();
  assert.equal(await page.locator('#invite-start').textContent(), 'Tengo invitación');
  await page.locator('#menu-cards [data-pizza] button').first().click();
  await page.getByRole('button',{name:'Abrir tu pedido'}).click();
  await page.locator('#siguiente').press('Enter');
  const input = page.getByLabel('Código de invitación', {exact:true});
  await input.fill('ifj-demo');
  await input.press('Enter');
  await page.getByText(/Vuelve a intentarlo/).waitFor();
  assert.ok(await page.locator('#checkout-btn').isDisabled());
  assert.equal(await guardado(page), null);
  assert.deepEqual(pedidos, []);
  await page.locator('#invite-validate').press('Enter');
  await page.locator('#invite-modal').waitFor({state:'hidden'});
  assert.equal(await guardado(page), 'IFJ-DEMO');
  assert.equal(await page.locator('#cart-badge').textContent(), '1');
  assert.ok(await page.locator('#vicolo-jugar').isHidden());
  await page.locator('#siguiente').press('Enter');
  await page.locator('#hours label').first().click();
  await page.locator('#siguiente').click();
  await page.locator('#checkout-name').fill('Cliente de prueba');
  await page.locator('#checkout-phone').fill('+12025550123');
  await page.locator('#checkout-rgpd').check();
  await page.locator('#siguiente').click();
  await page.locator('#checkout-btn').click();
  await page.locator('#success-modal').waitFor();
  assert.equal(await page.locator('#success-title').textContent(),'Reserva recibida');
  assert.doesNotMatch(await page.locator('body').innerText(),/€|Total:|ahorras/);
  assert.equal(await page.locator('.escena-caja').evaluate(el=>el.getAnimations({subtree:true}).length),0);
  assert.equal(pedidos.length, 1);
  assert.equal(pedidos[0].token_code, 'IFJ-DEMO');
  assert.equal(pedidos[0].pickup_slot, '21:00');
  assert.ok(pedidos[0].items[0].meta.classicId);
  assert.equal(await guardado(page), null);
  assert.equal(await page.locator('#cart-badge').textContent(), '0');
});

test('Intro fallida · la invitación sobrevive y permite abrir la bolsa', async t => {
  const {page} = await visita(t, {motion:'no-preference'});
  await invitacion(page);
  await page.route(forno + '/juegos/festival.js', r => r.fulfill({
    contentType:'text/javascript',body:'export function prepare(){throw Error("Prueba")}'
  }));
  await page.goto('/pizzas/?code=ifj-demo');
  await rechazar(page);
  await page.getByText(/Tu invitación sigue activa/).waitFor();
  assert.equal(await guardado(page), 'IFJ-DEMO');
  assert.ok(await page.locator('#vicolo-jugar').isEnabled());
  await page.getByRole('button',{name:'Abrir tu pedido'}).click();
  assert.match(await page.locator('#checkout-token-status').textContent(), /activada/);
});

test('Patata · modo directo y premio emitido sin descargar la intro', async t => {
  const {page} = await visita(t, {motion:'no-preference'});
  const code = 'FJ-PIZZA-DEMO';
  await page.route(forno + '/api/tokens?code=' + code, r => r.fulfill({json:{...activa,code,reward:'Pizza de prueba'}}));
  await page.goto('/pizzas/?codigo=' + code);
  await rechazar(page);
  await page.getByText('Invitación activada ✓',{exact:true}).first().waitFor();
  assert.equal(await guardado(page), code);
  assert.ok(await page.locator('#vicolo-jugar').isHidden());
  assert.equal(await page.locator('#checkout-token-status').textContent(), 'Pizza de prueba');
});


const dias = ['2026-12-27','2026-12-28','2026-12-29','2026-12-30','2027-01-02','2027-01-03','2027-01-04'];
const franja = '20:30 - 21:00';
const calendario = () => dias.map(service_date => ({
  service_date, cutoff_at:service_date+'T07:30:00Z', remaining_pizzas:6,
  slots:[{label:franja,remaining_pizzas:6}]
}));

test('Carta por invitación · teclado, móvil, selección hasta enero y turno único en la bolsa',async t=>{
  const {page} = await visita(t, {width:390,motion:'reduce'});
  const rutas=[];
  page.on('request',req=>rutas.push(new URL(req.url()).pathname));
  await page.route(api,r=>r.fulfill({json:activa}));
  await page.route(forno+'/api/dates',r=>r.fulfill({json:{ok:true,dates:calendario()}}));
  await page.goto('/pizzas/?codigo=IFJ-DEMO',{waitUntil:'networkidle'});
  await rechazar(page);
  assert.equal(await page.locator('#portal-asia,#segreti,#la-bottega,#la-fattoria,#el-obrador,a[href="/fattoria/"]').count(),0);
  assert.ok(!rutas.some(r=>/^\/(secreto|rincones|bottega|juegos|fattoria)\//.test(r)));
  assert.ok(await page.locator('#order-dock').isHidden());
  assert.equal(await page.locator('#dias-carta button').count(),7);
  for(const width of [320,768,1440,390]) {
    await page.setViewportSize({width,height:800});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth &&
      [...document.querySelectorAll('.barra,#dias-carta button,#menu-cards .controls')].every(el=>{
        const {left,right}=el.getBoundingClientRect();
        return left>=0 && right<=innerWidth+1;
      })));
  }
  const dia = page.locator('#dias-carta button').nth(4);
  await dia.press('Enter');
  assert.equal(await dia.getAttribute('aria-pressed'),'true');
  assert.ok(await dia.evaluate(el=>el.matches(':focus-visible')));
  assert.equal(await page.locator('#checkout-date').inputValue(),dias[4]);
  assert.match(await page.locator('#daily-quota-pill').textContent(),/6 pizzas.*08:30/);
  await page.locator('#dough-nogluten').press('Enter');
  assert.ok(await page.locator('#gluten-free-warning').isVisible());
  await page.locator('#dough-gluten').press('Enter');
  await page.locator('[data-pizza="0"] button').press('Enter');
  await page.locator('#order-dock button').press('Enter');
  await page.locator('#siguiente').press('Enter');
  await page.locator('#checkout-date:enabled').waitFor({state:'attached'});
  assert.equal(await page.locator('#checkout-date').inputValue(),dias[4]);
  assert.equal(await page.locator('#checkout-slot').inputValue(),franja);
  assert.equal(await page.locator('#hours input:checked').count(),1);
  assert.match(await page.locator('#cutoff-date').textContent(),/2 ene.*08:30/);
  await page.locator('#dias button').last().press('Enter');
  await page.locator('#siguiente').press('Enter');
  assert.match(await page.locator('#recap').textContent(),/4 de enero.*20:30.*21:00/);
  assert.equal(await page.locator('#dias-carta button').last().getAttribute('aria-pressed'),'true');
});

test('El día elegido se agota en otra bolsa y exige seleccionar otro, sin cambiarlo a escondidas',async t=>{
  const {page} = await visita(t);
  const dates = calendario();
  await page.route(api,r=>r.fulfill({json:activa}));
  await page.route(forno+'/api/dates',r=>r.fulfill({json:{ok:true,dates}}));
  await page.goto('/pizzas/?codigo=IFJ-DEMO',{waitUntil:'networkidle'});
  await rechazar(page);
  await page.locator('#dias-carta button').nth(1).click();
  await page.locator('[data-pizza="0"] button').click();
  dates[1].sold_out=true;
  await page.locator('#order-dock button').click();
  await page.locator('#siguiente').click();
  await page.locator('#dias button:disabled').waitFor();
  assert.equal(await page.locator('#checkout-date').inputValue(),'');
  assert.equal(await page.locator('#checkout-slot').inputValue(),'');
  await page.locator('#siguiente').click();
  assert.match(await page.locator('#aviso-paso').textContent(),/Elige un día/);
  await page.locator('#dias button').last().click();
  assert.equal(await page.locator('#checkout-slot').inputValue(),franja);
});

async function simularPanel(page) {
  // Aislar el generador de QR que normalmente se sirve por CDN.
  await page.route(forno+'/patata/', async ruta=>{
    const res = await ruta.fetch();
    await ruta.fulfill({response:res,body:(await res.text()).replace(/<script defer src="https:\/\/cdnjs[^>]+><\/script>/,'')});
  });
  for (const ruta of ['admin/verify','order','tokens?buscar=','menu-settings']) {
    await page.route(forno+'/api/'+ruta,r=>r.fulfill({json:{ok:true,tokens:[],orders:[],siteUrl:forno}}));
  }
}

test('Patata · abre días adicionales con los ajustes de tarde y conserva el control de las franjas',async t=>{
  const {page} = await visita(t);
  const datos=[];
  await simularPanel(page);
  await page.route(forno+'/api/dates?all=1',r=>r.fulfill({json:{ok:true,dates:datos.map((d,id)=>({
    ...d,id,booked_pizzas:0,is_open:1,slots_json:JSON.stringify(d.slots.map(label=>({label})))
  }))}}));
  await page.route(forno+'/api/dates',r=>{
    assert.equal(r.request().method(),'POST');
    assert.equal(r.request().headers()['x-forno-panel'],'1');
    datos.push(r.request().postDataJSON());
    return r.fulfill({json:{ok:true}});
  });
  await page.goto('/patata/',{waitUntil:'networkidle'});
  await page.locator('#tab-btn-dates').press('Enter');
  await page.locator('#dt-date').fill('2027-01-09');
  await page.locator('form[data-submit=saveDate] button').press('Enter');
  await page.locator('#dates-tbody tr').waitFor();
  assert.deepEqual(datos,[{service_date:'2027-01-09',max_pizzas:6,pizzas_per_slot:6,cutoff_hours:12,slots:[franja]}]);
  assert.ok((await page.locator('#dates-tbody').textContent()).includes(franja));
  await page.locator('#dt-date').fill('2027-01-10');
  await page.locator('#dt-slots').fill('19:00,20:00');
  await page.locator('form[data-submit=saveDate] button').press('Enter');
  await page.locator('#dates-tbody tr').nth(1).waitFor();
  assert.deepEqual(datos[1].slots,['19:00','20:00']);
});

test('Editar sustituye una sola pizza y la opción de personalizar sigue dependiendo de Patata',async t=>{
  const {page} = await visita(t, {width:390});
  await page.route(forno+'/api/menu-settings',r=>r.fulfill({json:{ok:true,custom_pizzas_enabled:true}}));
  await page.goto('/pizzas/',{waitUntil:'networkidle'});
  await rechazar(page);
  await page.locator('[data-pizza="0"] button').press('Enter');
  await page.locator('#order-dock button').press('Enter');
  await page.getByRole('button',{name:'Editar',exact:true}).press('Enter');
  const otra = page.locator('#classics-list button').nth(1);
  await otra.press('Enter');
  assert.equal(await otra.getAttribute('aria-pressed'),'true');
  const nombre = await otra.locator('strong').textContent();
  await page.locator('#dough-nogluten').press('Enter');
  await page.locator('#pizza-action-label').click();
  assert.equal(await page.locator('#cart-items .line').count(),1);
  assert.equal(await page.locator('#cart-items .line b').textContent(),nombre);
  assert.match(await page.locator('#cart-items small').textContent(),/Sin Gluten/);
  await page.keyboard.press('Escape');
  await page.locator('#seg-custom').press('Enter');
  await page.locator('#panel-custom').waitFor();
  await page.getByText('Volver a las pizzas destacadas').press('Enter');
  assert.ok(await page.locator('#menu-cards').isVisible());
  assert.equal(await page.locator('#cart-badge').textContent(),'1');
});

test('Patata · previsualizar la carta no crea un código y el QR solo recibe el enlace',async t=>{
  const {page}=await visita(t,{width:320});
  await simularPanel(page);
  await page.route(forno+'/api/dates?all=1',r=>r.fulfill({json:{ok:true,dates:[]}}));
  await page.route(forno+'/patata/qr-share.js',r=>r.fulfill({
    contentType:'text/javascript',body:'window.paintInvite=(canvas,url)=>{canvas.dataset.enlace=url}'
  }));
  const issued=[];
  await page.route(forno+'/api/tokens',r=>{
    issued.push(r.request().postDataJSON());
    return r.fulfill({json:{ok:true,created:[{code:activa.code,discount_percent:0}]}});
  });
  await page.goto('/patata/',{waitUntil:'networkidle'});
  await page.locator('#tab-btn-tokens').press('Enter');
  assert.equal(await page.inputValue('#tk-mode'),'vicolo');
  await page.selectOption('#tk-mode',{label:'Carta sellada'});
  await page.fill('#tk-label','Solo administración');
  await page.fill('#tk-name','Ángela');
  await page.fill('#tk-max','1');
  await page.locator('#tk-preview button').press('Enter');
  await page.locator('.abrir:focus').press('Enter');
  assert.equal(await page.textContent('.saludo'),'Hola, Ángela.');
  assert.equal(await page.textContent('.pie-carta small'),'Hasta 1 pizza');
  assert.match(await page.locator('.tarjeta h2').evaluate(el=>getComputedStyle(el).fontFamily),/Cormorant/);
  await page.keyboard.press('Escape');
  await page.locator('#tk-preview button:focus').waitFor();
  assert.deepEqual(issued,[]);
  await page.locator('form[data-submit="generateTokens"] button[type="submit"]').press('Enter');
  const qr=page.locator('#qr-grid canvas[data-enlace]');
  await qr.waitFor({state:'attached'});
  assert.equal(await qr.getAttribute('data-enlace'),forno+'/?codigo=IFJ-DEMO');
  assert.deepEqual(issued,[{game_mode:'sellada',guest_name:'Ángela',count:1,max_pizzas_allowed:1,
    label:'Solo administración',discount_percent:0}]);
});

test('Carta sellada · texto, teclado, salida directa y repetición a 320 px con movimiento reducido',async t=>{
  const {page}=await visita(t,{width:320,height:568});
  const nombre='María de los Ángeles <b>Muñoz</b> '+'Á'.repeat(95);
  const solicitudes=[];
  page.on('request',req=>solicitudes.push(req.url()));
  await page.route(api,r=>r.fulfill({json:{...activa,game:'sellada',guest_name:nombre}}));
  await page.goto('/?codigo=IFJ-DEMO');
  await rechazar(page);
  const dialogo=page.locator('dialog.carta-sellada');
  await dialogo.locator('.abrir:focus').waitFor();
  assert.ok(await dialogo.locator('.sonido-sobre').isHidden());
  assert.equal(page.url(),forno+'/pizzas/');
  assert.ok(await dialogo.locator('article').isHidden());
  await page.keyboard.press('Enter');
  assert.ok(await dialogo.locator('h2:focus').isVisible());
  assert.equal(await dialogo.locator('h2 strong').textContent(),'Una invitación de Il Forno di Jaume');
  assert.deepEqual(await dialogo.locator('p').allInnerTexts(),['Hola, '+nombre+'.',
    'Me hace ilusión que pruebes una de mis pizzas. Te invito a elegir la tuya y reservar un día :)','Nos vemos!\nJaume']);
  assert.equal(await dialogo.locator('p strong').textContent(),'Jaume');
  assert.equal(await dialogo.locator('.saludo *').count(),0);
  assert.ok(await dialogo.evaluate(el=>el.scrollWidth<=el.clientWidth && !el.getAnimations({subtree:true}).length));
  assert.ok(!(await page.locator('head').innerHTML()).includes('Ángeles'));
  assert.ok(!solicitudes.some(url=>decodeURI(url).includes('Ángeles') || url.includes('/juegos/')));
  await page.keyboard.press('Tab');
  await dialogo.locator('.ver-carta:focus').press('Enter');
  await page.locator('#carta-titulo:focus').waitFor();
  await page.locator('#vicolo-jugar').press('Enter');
  await dialogo.locator('.abrir').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('#vicolo-jugar:focus').waitFor();
  await page.keyboard.press('Enter');
  await dialogo.getByText('Ir a la carta').press('Enter');
  await page.locator('#carta-titulo:focus').waitFor();
  assert.equal(await guardado(page),'IFJ-DEMO');
  assert.ok(!solicitudes.some(url=>url.includes('abrir-sobre.mp3')));
});

test('Carta sellada · el lacre abre una sola vez, el sonido es opcional y la firma termina antes de entrar',async t=>{
  const {page}=await visita(t,{width:375,height:720,motion:'no-preference'});
  await page.route(api,r=>r.fulfill({json:{...activa,game:'sellada',guest_name:'Sofía'}}));
  await page.addInitScript(()=>{
    window.sonidos=[];
    const play=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){
      window.sonidos.push(new URL(this.src).pathname);
      return play.call(this);
    };
  });
  await page.goto('/?codigo=IFJ-DEMO');
  await rechazar(page);
  const dialogo=page.locator('dialog.carta-sellada');
  const sonido=dialogo.getByRole('button',{name:'Sonido del sobre'});
  await sonido.tap();
  assert.equal(await sonido.getAttribute('aria-pressed'),'false');
  await dialogo.locator('.abrir').tap();
  assert.ok(await dialogo.locator('h2:focus').isVisible());
  assert.deepEqual(await page.evaluate(()=>window.sonidos),[]);
  await page.keyboard.press('Escape');
  await page.locator('#vicolo-jugar').press('Enter');
  assert.equal(await sonido.getAttribute('aria-pressed'),'false');
  await sonido.tap();
  await dialogo.locator('.abrir').tap();
  await dialogo.evaluate(async el=>{
    const animaciones=el.getAnimations({subtree:true});
    const nombres=animaciones.map(a=>a.animationName);
    for (const nombre of ['girarSolapa','extraerCarta','firmarCarta']) {
      if (!nombres.includes(nombre)) throw Error('Falta el movimiento de '+nombre);
    }
    await Promise.all(animaciones.map(a=>a.finished));
  });
  assert.deepEqual(await page.evaluate(()=>window.sonidos),['/recoger/abrir-sobre.mp3']);
  assert.equal(await dialogo.locator('.saludo').textContent(),'Hola, Sofía.');
  assert.ok(await dialogo.evaluate(el=>el.scrollWidth===el.clientWidth && el.scrollHeight===el.clientHeight));
  await dialogo.getByRole('button',{name:'Ver la carta'}).tap();
  await page.locator('#carta-titulo:focus').waitFor();
  assert.equal(await guardado(page),'IFJ-DEMO');
});

test('Resguardo · error, respuesta incompleta y doble clic, una sola animación y gestión inmediata',async t=>{
  const {page,errors}=await visita(t,{width:1280,motion:'no-preference'});
  await page.route(forno+'/api/menu-settings',r=>r.fulfill({json:{ok:true,prices_enabled:true}}));
  const respuesta={ok:true,order_id:'IFJ-20991210-DEMO',status:'validated',token_code:activa.code,
    service_date:'2099-12-10',pickup_slot:'21:00',total_pizzas:1,total_price:10};
  await page.route(api,r=>r.fulfill({json:{...activa,game:'sellada'}}));
  await page.route(forno+'/api/dates',r=>r.fulfill({json:{ok:true,dates:[
    {service_date:respuesta.service_date,remaining_pizzas:2,slots:[{label:'21:00',remaining_pizzas:2}]}
  ]}}));
  let intentos=0;
  const espera=Promise.withResolvers();
  await page.route(forno+'/api/order',async r=>{
    intentos++;
    if (intentos===1) return r.fulfill({status:500,json:{error:'Prueba de error'}});
    if (intentos===2) return r.fulfill({json:{ok:true}});
    await espera.promise;
    return r.fulfill({json:respuesta});
  });
  await page.route(forno+'/api/order-manage?id='+respuesta.order_id+'&token='+activa.code,r=>r.fulfill({
    json:{ok:true,order:{...respuesta,id:respuesta.order_id,items:[{name:'Pizza de prueba'}]},available_slots:[]}
  }));
  await page.goto('/pizzas/?code=IFJ-DEMO');
  await rechazar(page);
  await page.locator('.abrir').press('Enter');
  assert.equal(await page.textContent('.saludo'),'Hola.');
  await page.locator('.ver-carta').press('Enter');
  await page.locator('[data-pizza="0"] button').click();
  await page.locator('#order-dock button').click();
  await page.locator('#siguiente').click();
  await page.locator('#hours label').first().click();
  await page.locator('#siguiente').click();
  await page.fill('#checkout-name','Cliente ficticio');
  await page.fill('#checkout-phone','+12025550123');
  await page.check('#checkout-rgpd');
  await page.click('#siguiente');
  await page.evaluate(()=>{
    window.golpes=0;
    document.addEventListener('animationstart',e=>{if(e.animationName==='estampar')window.golpes++});
  });
  const boton=page.locator('#checkout-btn');
  for(const motivo of [/Prueba de error/,/No se pudo comprobar/]){
    const aviso=page.waitForEvent('dialog');
    await boton.evaluate(el=>{setTimeout(()=>el.click(),0)});
    const alerta=await aviso;
    assert.match(alerta.message(),motivo);
    await alerta.accept();
    await page.locator('#checkout-btn:enabled').waitFor();
    assert.ok(await page.locator('#success-modal').isHidden());
    assert.equal(await page.evaluate(()=>window.golpes),0);
    assert.equal(await guardado(page),activa.code);
  }
  assert.deepEqual(errors.splice(0).sort(),['500 /api/order','Failed to load resource: the server responded with a status of 500 (Internal Server Error)']);
  await boton.dblclick();
  assert.ok(await boton.isDisabled());
  assert.ok(await page.locator('#success-modal').isHidden());
  espera.resolve();
  await page.locator('#success-title:focus').waitFor();
  assert.equal(intentos,3);
  assert.equal(await page.textContent('#success-title'),'Reserva confirmada');
  assert.ok(await page.locator('#success-review').isHidden());
  assert.equal(await page.textContent('#success-order-id'),respuesta.order_id);
  assert.match(await page.textContent('#success-summary-box'),/2099-12-10.*21:00.*10,00 €/s);
  assert.equal(await guardado(page),null);
  const descarga=page.waitForEvent('download');
  await page.getByText('Añadir al calendario').click();
  assert.equal((await descarga).suggestedFilename(),'recogida.ics');
  await page.waitForFunction(()=>window.golpes===1);
  await page.locator('#success-manage-btn').press('Enter');
  await page.locator('#manage-modal').waitFor();
  assert.match(await page.textContent('#manage-order-details'),/Reserva confirmada/);
  await page.keyboard.press('Escape');
  assert.ok(await page.locator('#success-modal').isHidden());
  assert.equal(await page.evaluate(()=>window.golpes),1);
});

test('Patata · invita y genera un único 3MF sin enviar el QR ni la etiqueta a terceros',async t=>{
  const {page}=await visita(t,{width:360});
  await simularPanel(page);
  await page.route(forno+'/api/admin/verify',r=>r.fulfill({json:{ok:true,siteUrl:'https://fornodijaume.com'}}));
  await page.route(forno+'/api/dates?all=1',r=>r.fulfill({json:{ok:true,dates:[]}}));
  await page.route(forno+'/api/tokens',r=>r.fulfill({json:{ok:true,created:[
    {code:'IFJ-DEMO-TEST',discount_percent:50,label:'Solo administración',guest_name:'Saludo privado'}
  ]}}));
  await page.goto('/patata/',{waitUntil:'networkidle'});
  await page.evaluate(()=>{
    const original=CanvasRenderingContext2D.prototype.fillText;
    window.lineas=[];
    CanvasRenderingContext2D.prototype.fillText=function(texto,...args){
      if(this.canvas.matches('#qr-grid article > canvas'))window.lineas.push(texto);
      return original.call(this,texto,...args);
    };
  });
  await page.locator('#tab-btn-tokens').press('Enter');
  await page.locator('form[data-submit="generateTokens"] button[type="submit"]').press('Enter');
  const panel=page.locator('#qr-grid article');
  const archivo=async(nombre)=>{
    const [f]=await Promise.all([page.waitForEvent('download'),panel.getByRole('button',{name:nombre}).press('Enter')]);
    return f.suggestedFilename();
  };
  assert.equal(await archivo('Descargar imagen'),'invitacion-IFJ-DEMO-TEST.png');
  assert.equal(await panel.locator(':scope > canvas').getAttribute('height'),'1440');
  const nombre=panel.getByLabel('Nombre en la tarjeta');
  for(const [valor,dedicatoria] of [['','para ti'],['  María   José ','para María José'],['','para ti']]){
    if(await nombre.inputValue()!==valor)await nombre.fill(valor);
    await page.waitForFunction(()=>window.lineas.includes('fornodijaume.com'));
    const lineas=await page.evaluate(()=>window.lineas.splice(0));
    assert.ok(lineas.includes(dedicatoria));
    assert.ok(lineas.includes('IFJ-DEMO-TEST'));
    assert.equal(lineas.join(' ').match(/fornodijaume\.com/gi)?.length,1);
    assert.doesNotMatch(lineas.join(' '),/pamplona|recogida|administración|privado|50\s*%/i);
  }
  await panel.locator('summary').press('Enter');
  const visor=panel.locator('details canvas');
  await visor.waitFor();
  assert.match(await visor.getAttribute('aria-label'),/horno/);
  await panel.getByRole('button',{name:'Ver reverso'}).press('Enter');
  await panel.getByRole('button',{name:'Ver anverso'}).waitFor();
  assert.match(await visor.getAttribute('aria-label'),/Reverso/);
  assert.ok(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth));
  assert.equal(await archivo(/Descargar llavero/),'Sello-IFJ-DEMO-TEST.3mf');
  assert.doesNotMatch(await panel.innerText(),/STL|Solo administración/);
});

test('Patata · elegir, revisar y guardar imágenes sin cambiar los ingredientes de una pizza',async t=>{
  const {page}=await visita(t,{width:360,height:780});
  await simularPanel(page);
  let menu={ok:true,custom_ingredients:[{id:'custom_yema_de_huevo',name:'Yema de huevo',category:'Otros',price:1,icon:'/assets/cartoon/ing-yema.svg'}],
    featured_pizzas:[{id:'especial',name:'Carbonara',base:'white',price:10,cheese:1,toppings:{custom_yema_de_huevo:1,guanciale:2,parmigiano:1}}]};
  await page.route(forno+'/api/menu-settings',r=>{
    if(r.request().method()==='PUT')menu={...menu,...r.request().postDataJSON()};
    return r.fulfill({json:menu});
  });
  await page.route(forno+'/api/dates?all=1',r=>r.fulfill({json:{ok:true,dates:[]}}));
  await page.goto('/patata/',{waitUntil:'networkidle'});
  await page.locator('#tab-btn-menu').click();
  const gallery=page.locator('#ing-gallery');
  await page.locator('#new-ing-name').fill('Higo de temporada');
  await page.selectOption('#new-ing-cat','Fruta');
  await page.locator('#new-ing-art').press('Enter');
  await gallery.waitFor();
  await gallery.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
  const sources=await gallery.locator('img').evaluateAll(imgs=>imgs.map(img=>img.src));
  assert.ok(new Set(sources).size>=69);
  assert.ok(await gallery.evaluate(el=>el.clientWidth>=el.scrollWidth));
  assert.ok(await gallery.locator('.art-options button').evaluateAll(items=>items.every(b=>b.scrollHeight<=b.clientHeight+1)));
  await gallery.locator('input').fill('higo');
  await gallery.getByRole('button',{name:'Higo',exact:true}).click();
  await page.locator('[data-submit=addCustomIngredient] [type=submit]').click();
  const edit=page.getByRole('button',{name:'Cambiar imagen de Higo de temporada'});
  await edit.click();
  await page.keyboard.press('Escape');
  assert.match(await edit.locator('img').getAttribute('src'),/ing-higo.svg$/);
  await edit.click();
  await gallery.locator('input').fill('melocoton');
  await gallery.getByRole('button',{name:'Melocotón'}).click();
  const saved=page.waitForResponse(r=>r.request().method()==='PUT');
  await page.locator('[data-panel=saveMenuSettings]').click();
  await saved;
  assert.equal(menu.custom_ingredients[1].icon,'/assets/cartoon/ing-melocoton.svg');
  assert.equal(menu.custom_ingredients[1].price,.96);
  assert.equal(menu.featured_pizzas[0].toppings.custom_yema_de_huevo,1);
  await page.goto('/pizzas/');
  await rechazar(page);
  const pizza=page.locator('#menu-cards article').filter({hasText:'Carbonara'});
  await pizza.waitFor();
  assert.equal(await pizza.locator('image[href$="ing-yema.svg"]').count(),1);
  assert.equal(await pizza.locator('image[href$="ing-basil.svg"]').count(),0);
});
