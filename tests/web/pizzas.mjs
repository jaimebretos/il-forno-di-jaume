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
    return r.fulfill({json:{ok:true, order_id:'PED-DEMO', token_code:'IFJ-DEMO', total_pizzas:1, total_price:12}});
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

test('Patata · abre días adicionales con los ajustes de tarde y conserva el control de las franjas',async t=>{
  const {page} = await visita(t);
  const datos=[];
  // Aislar el generador de QR que normalmente se sirve por CDN.
  await page.route(forno+'/patata/', async ruta=>{
    const res = await ruta.fetch();
    await ruta.fulfill({response:res,body:(await res.text()).replace(/<script defer src="https:\/\/cdnjs[^>]+><\/script>/,'')});
  });
  for (const ruta of ['admin/verify','order','tokens?buscar=','menu-settings']) {
    await page.route(forno+'/api/'+ruta,r=>r.fulfill({json:{ok:true,tokens:[],orders:[]}}));
  }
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
