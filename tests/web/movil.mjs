import test from 'node:test';
import assert from 'node:assert/strict';
import {forno, visita, invitacion} from './entorno.mjs';

// Una sesión nueva por muestra. Cuenta cuerpos descomprimidos, incluidos módulos y respuestas simuladas.
for (const [nombre, ruta, listo] of [
  ['Portada', '/', '.ifj-cuenta'],
  ['Pizzas', '/pizzas/', '#menu-cards article'],
  ['QR', '/?codigo=ifj-demo', '#vicolo-jugar:not([hidden])'],
  ['Cuaderno', '/bottega/#quaderno', 'body[data-space="quaderno"] #page h1'],
  ['Universo', '/universo/', '.ifj-pelicula'],
  ['Juegos', '/juegos/', '.ifj-pelicula']
]) {
  test(nombre + ' · tres cargas móviles', async t => {
    const muestras = [];
    for (let i = 0; i < 3; i++) {
      const {page, errors} = await visita(t, {motion:'no-preference'});
      await invitacion(page);
      const respuestas = [];
      let peticiones = 0;
      page.on('request', () => peticiones++);
      // Chromium descarta el cuerpo de / al saltar a /pizzas/. Conservar sus bytes
      // en tránsito, sin volver a pedir el HTML ni sustituirlo por una copia local.
      let entrada;
      if (nombre === 'QR') await page.route(forno + ruta, async route => {
        const response = await route.fetch();
        entrada = (await response.body()).length;
        await route.fulfill({response});
      });
      page.on('response', r => respuestas.push(r));
      await page.goto(ruta, {waitUntil:'networkidle'});
      await page.locator(listo).first().waitFor({state:'attached'});
      await page.evaluate(() => document.fonts.ready);
      const tiempos = await page.evaluate(() => ({
        fcp: Math.round(performance.getEntriesByName('first-contentful-paint')[0].startTime),
        carga: Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd)
      }));
      let bytes = 0;
      for (const r of respuestas) {
        if (r.status() >= 300) continue;
        bytes += entrada && new URL(r.url()).pathname === '/' ? entrada : (await r.body()).length;
      }
      assert.equal(peticiones, respuestas.length);
      muestras.push({...tiempos, bytes, peticiones, errores:errors.length});
      if (!i) t.diagnostic('Chromium ' + page.context().browser().version());
      await page.context().close();
    }
    t.diagnostic(JSON.stringify(muestras));
  });
}
