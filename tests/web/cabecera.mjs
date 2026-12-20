import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {visita, forno} from './entorno.mjs';

const destinos = [
  ['Cuaderno de recetas', '/bottega/#quaderno'],
  ['Taller', '/bottega/#officina'],
  ['Juegos y secretos', '/juegos/'],
  ['Sobre mí', '/bottega/#ingegnere']
];
const legales = [
  ['/legal/privacidad', 'Política de Privacidad'],
  ['/legal/aviso-legal', 'Aviso Legal'],
  ['/legal/cookies', 'Política de Cookies']
];

async function aislada(t, width, motion = 'reduce') {
  const {page} = await visita(t, {width, height:width === 768 ? 480 : 800, motion});
  // La página de prueba queda fuera del directorio que sirve Pages.
  await page.route(forno + '/prueba-local/', r => r.fulfill({
    path:fileURLToPath(new URL('cabecera.html', import.meta.url)), contentType:'text/html; charset=utf-8'
  }));
  await page.goto('/prueba-local/');
  await page.locator('.ifj-cabecera').waitFor();
  await page.evaluate(() => document.fonts.ready);
  return page;
}

for (const width of [360, 768, 1440]) {
  test('Cabecera a ' + width + ' px · teclado, foco, destinos, SVG y tacto', async t => {
    const page = await aislada(t, width);
    const menu = page.getByRole('button', {name:'Menú'});
    const links = page.locator('header nav a');
    const pizza = page.getByRole('link', {name:'Pizzas · Solo por invitación'});
    const cuenta = page.getByRole('link', {name:'Mi cuenta'});
    const tab = async selector => {
      await page.keyboard.press('Tab');
      assert.ok(await selector.evaluate(el => el === document.activeElement && el.matches(':focus-visible')
        && parseFloat(getComputedStyle(el).outlineWidth) >= 3), 'Foco visible en ' + selector);
    };
    await tab(page.locator('.saltar'));
    await tab(page.locator('.ifj-marca'));
    if (width < 1440) {
      assert.ok(await links.first().isHidden());
      await tab(menu);
      await page.keyboard.press('Enter');
      assert.equal(await menu.getAttribute('aria-expanded'), 'true');
      await tab(links.first());
      await page.keyboard.press('Escape');
      assert.ok(await links.first().isHidden());
      assert.ok(await menu.evaluate(b => b === document.activeElement));
      await page.keyboard.press('Space');
    } else assert.ok(await menu.isHidden());

    assert.deepEqual(await links.evaluateAll(as => as.map(a => [a.textContent.trim(), a.getAttribute('href')])), destinos);
    assert.equal(await links.first().getAttribute('aria-current'), 'page');
    assert.equal(await pizza.getAttribute('href'), '/#pedido');
    assert.equal(await cuenta.getAttribute('href'), '/#cuenta');
    const pie = page.locator('footer a');
    assert.deepEqual(await pie.evaluateAll(as => as.map(a => a.getAttribute('href'))), legales.map(([ruta]) => ruta));
    const medidas = await page.evaluate(() => {
      const area = a => a.getBoundingClientRect();
      return {
        desborda:document.documentElement.scrollWidth > innerWidth,
        pequenos:[...document.querySelectorAll('a,button')].filter(a => area(a).width &&
          (area(a).width < 44 || area(a).height < 44)).map(a => a.textContent),
        sinDibujo:[...document.querySelectorAll('header svg')].filter(s => area(s).width && !s.getBBox().width).length,
        transiciones:[...document.querySelectorAll('header svg')].some(s => getComputedStyle(s).transitionDuration !== '0s')
      };
    });
    assert.deepEqual(medidas, {desborda:false, pequenos:[], sinDibujo:0, transiciones:false});
    for (const enlace of await links.all()) await tab(enlace);
    await tab(pizza);
    await tab(cuenta);
    for (const enlace of await pie.all()) await tab(enlace);
    if (width < 1440) {
      assert.equal(await menu.getAttribute('aria-expanded'), 'false');
      await menu.tap();
      await links.nth(1).tap();
      await page.locator('body[data-space="officina"]').waitFor();
    }
  });
}

test('Saltar al contenido y acceder a la cuenta sin ratón', async t => {
  const page = await aislada(t, 1440, 'no-preference');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await page.locator('main:focus').waitFor();
  await page.evaluate(() => localStorage.setItem('ifj_cookie_consent', JSON.stringify({necessary:true,analytics:false})));
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Enter');
  await page.getByRole('dialog', {name:'Tu cuenta'}).waitFor();
  await page.keyboard.press('Escape');
  await page.locator('#auth-modal').waitFor({state:'hidden'});
});

test('El pie abre las tres páginas legales de Pages', async t => {
  const page = await aislada(t, 360);
  for (const [href, titulo] of legales) {
    await page.locator('footer a[href="' + href + '"]').press('Enter');
    await page.waitForURL(forno + href, {waitUntil:'networkidle'});
    assert.equal(await page.locator('main h1').textContent(), titulo);
    await page.goBack();
  }
});
