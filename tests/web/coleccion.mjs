import test from 'node:test';
import assert from 'node:assert/strict';
import {visita, forno} from './entorno.mjs';
import {catalogo, destino} from '../../public/coleccion/catalogo.js';
import {cromos} from '../../public/coleccion/temporada.js';

const todos = cromos.map(c => c.id);
const cromo = id => 'button[data-cromo="' + id + '"]';

// Sustituir solo la entrada de este navegador. No se envían muestras al servidor.
async function muestra(page, ids) {
  await page.route(forno + '/coleccion/entrada.js', ruta => ruta.fulfill({
    contentType:'text/javascript',
    body:"import {montarAlbum} from './album.js'; montarAlbum(" + JSON.stringify(ids) + ");"
  }));
}

async function comprobarFoco(page, selector) {
  await page.waitForFunction(s => document.activeElement === document.querySelector(s), selector);
}

async function comprobarMovimiento(page, selector) {
  await page.waitForFunction(s => {
    const animaciones = document.getAnimations().filter(a => a.playState === 'running');
    const activos = document.querySelectorAll('.activo');
    if (!s) return !activos.length && !animaciones.length;
    const tarjeta = document.querySelector(s);
    return activos.length === 1 && activos[0] === tarjeta &&
      animaciones.some(a => a.animationName === 'brillo') &&
      animaciones.every(a => tarjeta.contains(a.effect.target));
  }, selector);
}

async function comprobarAncho(page) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth &&
    [...document.querySelectorAll('.fila button,dialog[open]')].every(el =>
      el.scrollWidth <= el.clientWidth && el.offsetWidth >= 44 && el.offsetHeight >= 44)));
}

test('0/34 · solo consulta de sesión, sin retratos ni muestras por URL. Pistas y vuelta con teclado', async t => {
  const {page} = await visita(t, {width:320, height:480});
  const rutas = [];
  page.on('request', r => rutas.push(new URL(r.url()).pathname));
  await page.addInitScript(ids => localStorage.setItem('coleccion', JSON.stringify(ids)), todos);
  await page.goto('/coleccion/?demo=1&cromo=S1-23#completo', {waitUntil:'networkidle'});
  assert.equal(await page.textContent('#cuenta'), '0/34');
  assert.deepEqual(await page.locator('.contador').allTextContents(), Array(4).fill('0/6').concat('0/5','0/5'));
  assert.equal(await page.locator('button.hueco').count(), 34);
  await comprobarAncho(page);
  await page.keyboard.press('Tab');
  await comprobarFoco(page, '.saltar');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await comprobarFoco(page, '.volver');
  for (const control of ['#abrir','#reglas summary','#campana summary','#copias summary']) {
    await page.keyboard.press('Tab');
    await comprobarFoco(page, control);
  }
  await page.keyboard.press('Tab');
  await comprobarFoco(page, cromo('S1-01'));
  await page.keyboard.press('Space');
  await comprobarFoco(page, '.cerrar');
  assert.equal(await page.textContent('#pista'), cromos.find(c => c.id === 'S1-01').pista);
  assert.equal(await page.locator('dialog a, dialog svg, dialog img').count(), 0);
  await comprobarMovimiento(page, null);
  await page.keyboard.press('Escape');
  await comprobarFoco(page, cromo('S1-01'));
  await page.waitForFunction(() => !history.state?.cromo);
  await page.locator(cromo('S1-23')).tap();
  await page.goBack();
  await comprobarFoco(page, cromo('S1-23'));
  assert.ok(!rutas.some(r => /^\/(?:juegos|secreto|fattoria)\/|\/(?:catalogo|pasaporte)\.js$/.test(r)));
  assert.deepEqual(rutas.filter(r=>r.startsWith('/api/')), ['/api/auth/config']);
});

test('34/34 · en móvil solo se dibujan las filas visitadas. 21 retratos, trece retratos en imagen y ningún acceso sin llave', async t => {
  const {page} = await visita(t, {width:360, height:740});
  const rutas = [];
  page.on('request', r => rutas.push(new URL(r.url()).pathname));
  await muestra(page, todos.toReversed());
  await page.goto('/coleccion/', {waitUntil:'networkidle'});
  assert.equal(await page.textContent('#cuenta'), '34/34');
  assert.deepEqual(await page.locator('.contador').allTextContents(), Array(4).fill('6/6').concat('5/5','5/5'));
  assert.equal(await page.locator('.hueco').count(), 0);
  await page.locator('#horno [data-personaje="babbo"]').waitFor();
  assert.equal(await page.locator('#noche .arte > *').count(), 0);
  assert.ok(!rutas.some(r => r.startsWith('/secreto/') || r.startsWith('/fattoria/')));
  for (const id of ['viaje', 'reloj', 'noche', 'mercado', 'mantel']) {
    await page.locator('#' + id).scrollIntoViewIfNeeded();
    await page.waitForFunction(id => document.querySelectorAll('#' + id + ' .arte > *').length === document.querySelectorAll('#' + id + ' button').length, id);
  }
  await page.waitForFunction(() => [...document.querySelectorAll('.arte img')].every(img => img.naturalWidth));
  assert.equal(await page.locator('button svg[data-personaje]').count(), 21);
  assert.equal(await page.locator('button .arte img[loading=lazy]').count(), 13);
  assert.ok(!rutas.includes('/api/auth/config'));
  await comprobarAncho(page);
  await page.locator(cromo('S1-23')).tap();
  await page.locator('#nombre', {hasText:'PoliGato'}).waitFor();
  await page.waitForLoadState('networkidle');
  assert.equal(await page.locator('dialog a').count(), 0);
  assert.ok(!/calabozo|404|112|fuga|jail\./i.test(await page.locator('dialog').innerHTML()));
  await comprobarMovimiento(page, null);
  await page.locator('.cerrar').tap();
  await comprobarFoco(page, cromo('S1-23'));
  await page.locator(cromo('S1-24')).tap();
  await page.locator('#accion a').waitFor();
  assert.equal(await page.locator('#accion a').getAttribute('href'), '/fattoria/');
  await comprobarAncho(page);
  await comprobarMovimiento(page, null);
});

test('Abrir los 34 cromos seguidos con teclado conserva el dibujo y el destino de cada ficha', async t => {
  const {page} = await visita(t);
  await muestra(page, todos);
  await page.goto('/coleccion/', {waitUntil:'networkidle'});
  for (const id of todos) {
    await page.locator(cromo(id)).press('Enter');
    await page.locator('#nombre', {hasText:catalogo[id].nombre}).waitFor();
    await page.locator('#lamina .arte > *').waitFor();
    assert.equal(await page.locator('#lamina .cromo').getAttribute('data-cromo'), id);
    const href = await page.locator('#accion a').evaluateAll(enlaces => enlaces[0]?.getAttribute('href') ?? null);
    assert.equal(href, destino(id));
    await page.keyboard.press('Escape');
    await comprobarFoco(page, cromo(id));
  }
});

test('Una sola animación en ratón, teclado y detalle. Parada fuera de pantalla y al reducir movimiento', async t => {
  const {page} = await visita(t, {width:1280, motion:'no-preference'});
  await muestra(page, ['S1-01','S1-03','S1-05','S1-06','S1-17','S1-17','S2-01']);
  await page.goto('/coleccion/', {waitUntil:'networkidle'});
  assert.equal(await page.textContent('#cuenta'), '5/34');
  assert.deepEqual(await page.locator('.contador').allTextContents(), ['4/6','0/6','1/6','0/6','0/5','0/5']);
  await comprobarAncho(page);
  await page.hover(cromo('S1-01'));
  await comprobarMovimiento(page, cromo('S1-01'));
  await page.mouse.move(0,0);
  await page.focus(cromo('S1-05'));
  await comprobarMovimiento(page, cromo('S1-05'));
  await page.keyboard.press('Tab');
  await comprobarMovimiento(page, cromo('S1-06'));
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await comprobarMovimiento(page, null);
  await page.evaluate(() => window.scrollTo(0, 0));
  await comprobarMovimiento(page, cromo('S1-06'));
  await page.keyboard.press('Enter');
  await comprobarFoco(page, '.cerrar');
  await comprobarMovimiento(page, 'dialog .cromo');
  assert.equal(page.url(), forno + '/coleccion/');
  assert.equal(await page.textContent('#nombre'), 'Jaume');
  assert.equal(await page.textContent('#rol'), 'Cazafantasmas');
  assert.match(await page.textContent('#frase'), /apagado/);
  assert.match(await page.textContent('#origen'), /maledizione/);
  await page.keyboard.press('Tab');
  await comprobarFoco(page, '#accion a');
  assert.equal(await page.locator('#accion a').getAttribute('href'), '/juegos/?juego=maledizione');
  await page.emulateMedia({reducedMotion:'reduce'});
  await comprobarMovimiento(page, null);
  await page.keyboard.press('Escape');
  await comprobarFoco(page, cromo('S1-06'));
  await comprobarMovimiento(page, null);
});

test('La demo recibe solo su ID. Atrás recupera la ficha y Escape devuelve el foco al cromo', async t => {
  const {page} = await visita(t, {width:768});
  await muestra(page, ['S1-13']);
  await page.goto('/coleccion/', {waitUntil:'networkidle'});
  await page.locator(cromo('S1-13')).press('Enter');
  await page.locator('#accion a').press('Enter');
  await page.waitForURL(forno + '/juegos/?juego=radio', {waitUntil:'networkidle'});
  await page.locator('#start').waitFor();
  await page.goBack();
  await page.locator('dialog[open] #nombre', {hasText:'Pep'}).waitFor();
  await page.keyboard.press('Escape');
  await comprobarFoco(page, cromo('S1-13'));
  await page.locator('.volver').click();
  await page.waitForURL(forno + '/universo/#colecciones', {waitUntil:'networkidle'});
  assert.ok(await page.locator('#colecciones').isVisible());
  assert.equal(await page.locator('#colecciones a[href="/coleccion/"]').count(), 1);
});

test('Pantalla baja · desplazamiento táctil vertical libre y detalle con vuelta al cromo', async t => {
  const {page} = await visita(t, {width:320, height:480, motion:'no-preference'});
  await muestra(page, todos);
  await page.goto('/coleccion/', {waitUntil:'networkidle'});
  await comprobarAncho(page);
  const cdp = await page.context().newCDPSession(page);
  const deslizar = async () => {
    for (const y of [420,370,310,250,180,120,70,0]) {
      await cdp.send('Input.dispatchTouchEvent', {
        type:y===420 ? 'touchStart' : y ? 'touchMove' : 'touchEnd',
        touchPoints:y ? [{x:110,y}] : []
      });
    }
  };
  await page.evaluate(() => {
    window.finDesplazamiento = new Promise(resolve => document.addEventListener('scrollend', () => resolve(scrollY), {once:true}));
  });
  await deslizar();
  assert.ok(await page.evaluate(() => window.finDesplazamiento) > 50);
  await page.locator(cromo('S1-06')).tap();
  await comprobarMovimiento(page, 'dialog .cromo');
  await comprobarAncho(page);
  await deslizar();
  await page.waitForFunction(() => document.querySelector('dialog .contenido').scrollTop > 100);
  await comprobarMovimiento(page, null);
  assert.ok(await page.locator('#accion a').evaluate(el => el.getBoundingClientRect().bottom <= innerHeight));
  await page.locator('.cerrar').tap();
  await comprobarFoco(page, cromo('S1-06'));
});

test('PoliGato · la llave del invitado habilita el destino y se retira al cambiar de perfil', async t => {
  const {page} = await visita(t, {auth:true});
  await muestra(page, ['S1-23']);
  await page.addInitScript(() => localStorage.setItem('ifj_viaje_1/guest', JSON.stringify({version:2,places:['cell']})));
  await page.route('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2', r => r.fulfill({
    contentType:'text/javascript',
    body:`window.supabase={createClient:()=>({auth:{
      getSession:async()=>({data:{session:null}}), onAuthStateChange:fn=>{window.perfil=fn}
    }})}`
  }));
  await page.route(forno + '/api/aventura', r => {
    assert.equal(r.request().method(), 'GET');
    return r.fulfill({json:{revision:1, state:{version:2,places:['ticket']}}});
  });
  await page.goto('/coleccion/', {waitUntil:'networkidle'});
  await page.locator(cromo('S1-23')).tap();
  const enlace = page.locator('#accion a');
  await enlace.waitFor();
  assert.equal(await enlace.getAttribute('href'), 'https://jail.fornodijaume.com/');
  assert.equal(await enlace.getAttribute('rel'), 'noopener noreferrer');
  assert.match(await page.textContent('#origen'), /calabozo/);
  await page.evaluate(() => window.perfil('SIGNED_IN', {user:{id:'local'},access_token:'ficticio'}));
  await enlace.waitFor({state:'detached'});
  assert.doesNotMatch(await page.textContent('#origen'), /calabozo/);
  assert.equal(await page.textContent('#cuenta'), '1/34');
  await page.evaluate(() => window.perfil('SIGNED_OUT', null));
  await enlace.waitFor();
});
