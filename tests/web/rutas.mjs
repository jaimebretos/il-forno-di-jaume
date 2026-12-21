import test from 'node:test';
import assert from 'node:assert/strict';
import {forno, asia, visita, invitacion} from './entorno.mjs';

for (const campo of ['codigo', 'code']) {
  test('QR · ' + campo + ', sesión y juego opcional con movimiento reducido', async t => {
    const {page} = await visita(t);
    await invitacion(page);
    await page.goto('/?' + campo + '=ifj-demo' + (campo === 'codigo' ? '#pedido' : ''));
    await page.getByRole('button', {name:'Rechazar'}).click();
    await page.locator('#vicolo-jugar').waitFor();
    assert.equal(page.url(), forno + '/pizzas/' + (campo === 'codigo' ? '#pedido' : ''));
    assert.equal(await page.evaluate(() => sessionStorage.getItem('ifj_invite_code')), 'IFJ-DEMO');
    assert.equal(await page.locator('dialog[open]').count(), 0);
    await page.goto('/#pedido', {waitUntil:'networkidle'});
    await page.reload({waitUntil:'networkidle'});
    assert.match(await page.locator('#invite-pill-header').textContent(), /activada/);
    assert.ok(await page.locator('#carta').isVisible());
  });
}

test('Gestión · el par completo abre la reserva y tiene prioridad sobre el juego', async t => {
  const {page} = await visita(t);
  await invitacion(page);
  let consultas = 0;
  await page.route(forno + '/api/order-manage?id=PED-DEMO&token=DEMO%2B1', r => {
    consultas++;
    return r.fulfill({json:{ok:true, order:{id:'PED-DEMO', status:'pending', service_date:'2099-12-10',
      pickup_slot:'21:00', items:[{name:'Pizza de prueba'}], total_price:10}, available_slots:[]}});
  });
  await page.goto('/?manage=PED-DEMO', {waitUntil:'networkidle'});
  assert.equal(consultas, 0);
  assert.equal(page.url(), forno + '/');
  await page.getByRole('button',{name:'Rechazar'}).click();
  assert.ok(await page.locator('#manage-modal').isHidden());
  await page.goto('/?manage=PED-DEMO&token=DEMO%2B1&codigo=IFJ-DEMO', {waitUntil:'networkidle'});
  assert.equal(consultas, 1);
  assert.equal(page.url(), forno + '/pizzas/');
  assert.equal(await page.evaluate(() => sessionStorage.getItem('ifj_invite_code')), null);
  assert.ok(await page.locator('#manage-modal').isVisible());
  assert.match(await page.locator('#manage-order-details').textContent(), /Pizza de prueba/);
  assert.ok(await page.locator('#vicolo-jugar').isHidden());
});

test('Evento · el fragmento viaja en el cuerpo y se confirma la cita mostrada', async t => {
  const {page} = await visita(t);
  const citas = [];
  const cita = {date:'2099-12-10', time:'21:00'};
  await page.route(forno + '/api/events', r => {
    const datos = r.request().postDataJSON();
    citas.push(datos);
    return r.fulfill({json:{...cita, title:'Cena de prueba', place:'Aquí', menu:'Pizza',
      game:'vicolo', open:true, confirmed:datos.action === 'confirm'}});
  });
  await page.goto('/evento/#fiesta.entrada');
  await page.locator('#ev-play').waitFor();
  await page.getByRole('button', {name:'Confirmar mi asistencia'}).press('Enter');
  await page.getByText('Asistencia confirmada', {exact:false}).waitFor();
  const clave = {id:'fiesta', ticket:'entrada'};
  assert.deepEqual(citas, [{action:'view', ...clave}, {action:'confirm', ...clave, ...cita}]);
  assert.ok(await page.locator('#ev-play').isHidden());
});

test('Cuenta · retorno PKCE limpio, error recuperable y diálogo por fragmento', async t => {
  const {page} = await visita(t, {auth:true});
  await page.goto('/auth/callback/?code=invalido');
  await page.getByText('El acceso no se ha completado', {exact:false}).waitFor();
  assert.equal(page.url(), forno + '/auth/callback/');
  await page.goto('/auth/callback/?code=retorno-local');
  await page.waitForURL(forno + '/');
  assert.equal(await page.evaluate(() => sessionStorage.getItem('intercambio')), 'ok');
  await page.getByRole('button', {name:'Rechazar'}).click();
  await page.goto('/#cuenta');
  await page.getByRole('dialog', {name:'Tu cuenta'}).waitFor();
  assert.equal(page.url(), forno + '/');
  await page.keyboard.press('Escape');
  assert.ok(await page.locator('#auth-modal').isHidden());
});

test('Bottega · espacios, alias, fichas, subruta, Atrás y recarga', async t => {
  const {page} = await visita(t);
  for (const [hash, titulo] of [
    ['quaderno','Cuaderno de recetas'], ['biblioteca','Cuaderno de recetas'], ['recetas','Ricettario'], ['ricettario','Ricettario'],
    ['guias','Guías de ejecución'], ['glosario','Conceptos básicos'], ['despensa','Despensa del obrador'],
    ['REC-01','Masa directa'], ['laboratorio','Il Laboratorio'], ['ensayos','Registro de ensayos'],
    ['calculadora','Calculadora de masas'],
    ['ddt','Calculadora de masas'], ['TOOL-02/ddt','Calculadora de masas'],
    ['officina','L’Officina'], ['OFF-01','Horno eléctrico'], ['CAD-01/6-32-100','Indicador de nivel'],
    ['ingegnere','L’Ingegnere'],
    ['estanteria','La Bottega']
  ]) {
    await page.goto('/bottega/#' + hash);
    await page.locator('#page h1').filter({hasText:titulo}).first().waitFor();
    if (hash === 'ddt' || hash === 'TOOL-02/ddt') {
      await page.locator('#page a[href="#TOOL-02/ddt"][aria-current="true"]').waitFor();
    }
    if (hash.startsWith('CAD-01/')) {
      assert.match(await page.locator('#page .reading').textContent(), /38\s*mm.*70\s*mm/);
    }
  }
  await page.locator('#estanteria').waitFor();
  await page.goBack();
  await page.locator('body[data-space="ingegnere"]').waitFor();
  await page.reload({waitUntil:'networkidle'});
  assert.equal(new URL(page.url()).hash, '#ingegnere');
  assert.equal(await page.locator('#page h1').textContent(), 'L’Ingegnere');
});

test('Llaves · invitado, destinos fijos, acciones y persistencia', async t => {
  const {page} = await visita(t);
  await page.goto('/', {waitUntil:'networkidle'});
  await page.getByRole('button', {name:'Rechazar'}).click();
  assert.ok(await page.locator('#segreti').isHidden());
  await page.evaluate(() => window.dispatchEvent(new Event('forno:ticket')));
  await page.locator('#secret-jump').click();
  assert.equal(new URL(page.url()).hash, '#segreti');
  assert.equal(await page.locator('[data-corner]').count(), 1);
  await page.evaluate(() => {
    const key = 'ifj_viaje_1/guest';
    const partida = JSON.parse(localStorage.getItem(key));
    partida.places.push('cell', 'escape', 'brigade', 'memory', 'oven', 'desconocido');
    partida.done = ['tradizione','farina','acqua','lievito','tempo'];
    Object.assign(partida, {films:[0], cards:[0], found:[0]});
    localStorage.setItem(key, JSON.stringify(partida));
  });
  await page.reload({waitUntil:'networkidle'});
  const llaves = await page.locator('[data-corner]').evaluateAll(nodes =>
    Object.fromEntries(nodes.map(el => [el.dataset.corner, el.getAttribute('href') || el.getAttribute('aria-haspopup')])));
  assert.deepEqual(llaves, {
    academy:'/bottega/accademia/#libro', album:'/bottega/accademia/#album',
    loft:'/bottega/accademia/#loft', cinema:'/bottega/accademia/#cinema',
    cell:'https://jail.fornodijaume.com/', escape:'https://jail.fornodijaume.com/fuga/#entrada',
    brigade:'dialog', memory:'dialog', oven:'dialog', ticket:'/vicolo/'
  });
  const horno = page.locator('button[data-corner="oven"]');
  await horno.press('Enter');
  await page.locator('#place-game[open]').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('[data-corner="oven"]:focus').waitFor();
});

test('Asia · enlaces de ida y vuelta, bolsa protegida y portal local', async t => {
  const {page} = await visita(t);
  await page.goto('/#portal-asia', {waitUntil:'networkidle'});
  const portal = page.locator('#portal-asia a');
  const destino = 'https://asia.fornodijaume.com/#portal';
  assert.deepEqual(await portal.evaluateAll(nodes => nodes.map(a => a.href)), [destino,destino]);
  await page.getByRole('button',{name:'Rechazar'}).click();
  await page.goto('/pizzas/', {waitUntil:'networkidle'});
  // Comprobar el manejador real sin abrir pestañas ni contactar con otro origen.
  const cruzar = () => portal.evaluateAll(nodes => nodes.map(a => {
    a.addEventListener('click', e => e.preventDefault(), {once:true});
    a.click();
    return [a.href, a.target, a.rel];
  }));
  for (const target of ['_self','_blank']) {
    if (target === '_blank') await page.locator('#menu-cards [data-pizza] button').first().click();
    assert.deepEqual(await cruzar(), Array(2).fill([destino, target, 'noopener noreferrer']));
  }
  assert.equal(await page.locator('#cart-badge').textContent(), '1');
  await page.goto(asia + '/#portal', {waitUntil:'networkidle'});
  assert.equal(page.url(), asia + '/#inicio');
  assert.equal(await page.locator('#indice a[href^="https:"]').getAttribute('href'),
    'https://fornodijaume.com/#portal-asia');
  await page.goto(asia + '/#accademia');
  await page.locator('nav a[href="#accademia"][aria-current="page"]').waitFor({state:'attached'});
});

test('Portada · Cuaderno, pistas, cuenta y juegos bajo demanda con teclado', async t => {
  const {page} = await visita(t);
  const rutas = [];
  page.on('request', r => rutas.push(new URL(r.url()).pathname));
  await page.goto('/', {waitUntil:'networkidle'});
  await page.getByRole('button',{name:'Rechazar'}).click();
  assert.equal(await page.locator('h1').textContent(), '¿Qué cocinamos hoy?');
  const cuaderno = page.getByRole('link',{name:'Abrir el Cuaderno'});
  assert.equal(await cuaderno.getAttribute('href'), '/bottega/#quaderno');
  await page.locator('.ifj-cuenta').press('Enter');
  await page.locator('#auth-modal').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('.ifj-cuenta:focus').waitFor();
  await page.locator('.hen').press('Enter');
  assert.equal(await page.locator('.hen').getAttribute('aria-pressed'),'true');
  await page.locator('#el-obrador').scrollIntoViewIfNeeded();
  await page.waitForLoadState('networkidle');
  assert.deepEqual(rutas.filter(r => /^\/(?:api\/(?:menu-settings|dates|tokens)|portada\.js|recoger\/|menu-config|complementos|juegos\/|vicolo\/|rincones\/(?:juegos|obrador|persecucion)|secreto\/traslado)/.test(r)), []);
  assert.equal(await page.locator('#cart-modal,#pedido,#carta').count(),0);
  await page.locator('[data-game=memory]').press('Enter');
  await page.locator('#game-board.pairs').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('[data-game=memory]:focus').waitFor();
  await page.locator('.obrador-toque.masa').press('Enter');
  await page.locator('.obrador-arte').waitFor();
  assert.ok(rutas.includes('/rincones/juegos.js') && rutas.includes('/rincones/obrador.js'));
  await cuaderno.press('Enter');
  await page.locator('body[data-space="quaderno"] #page h1').first().waitFor();
});

test('Enlaces antiguos · solo el documento inicial y la validación reciben el código', async t => {
  const {page} = await visita(t);
  const peticiones = [];
  await invitacion(page);
  page.on('request', req => {
    const url = new URL(req.url());
    if (/demo|secreto/i.test(url.search) || /demo|secreto/i.test(req.headers().referer || '')) peticiones.push(url.pathname);
  });
  await page.goto('/?codigo=IFJ-DEMO&destino=SECRETO#carta',{waitUntil:'networkidle'});
  assert.equal(page.url(), forno + '/pizzas/#carta');
  assert.deepEqual(peticiones, ['/','/api/tokens']);
  await page.getByRole('button',{name:'Rechazar'}).click();
  await page.goto('/',{waitUntil:'networkidle'});
  await page.evaluate(() => { location.hash = 'pedido' });
  await page.waitForURL(forno + '/pizzas/#pedido',{waitUntil:'networkidle'});
  await page.goBack({waitUntil:'networkidle'});
  assert.equal(page.url(), forno + '/');
});

test('Caso 404 · el fragmento abre la misma pista pública y devuelve el foco', async t => {
  const {page} = await visita(t);
  await page.addInitScript(() => localStorage.setItem('ifj_cookie_consent','{"analytics":false}'));
  await page.goto('/#caso-404');
  await page.locator('dialog.caso[open]').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('.pista-forno:focus').waitFor();
});
