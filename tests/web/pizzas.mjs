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
