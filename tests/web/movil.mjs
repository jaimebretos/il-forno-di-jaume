import test from 'node:test';
import assert from 'node:assert/strict';
import {visita, invitacion} from './entorno.mjs';

// Una sesión nueva por muestra. Cuenta cuerpos descomprimidos, incluidos módulos y respuestas simuladas.
for (const [nombre, ruta, listo] of [
  ['Portada', '/', '#menu-cards article'],
  ['QR', '/?codigo=ifj-demo', '#vicolo-jugar:not([hidden])'],
  ['Cuaderno', '/bottega/#quaderno', 'body[data-space="quaderno"] #page h1'],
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
      page.on('response', r => respuestas.push(r));
      await page.goto(ruta, {waitUntil:'networkidle'});
      await page.locator(listo).first().waitFor({state:'attached'});
      await page.evaluate(() => document.fonts.ready);
      const tiempos = await page.evaluate(() => ({
        fcp: Math.round(performance.getEntriesByName('first-contentful-paint')[0].startTime),
        carga: Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd)
      }));
      let bytes = 0;
      for (const r of respuestas) if (r.status() < 300) bytes += (await r.body()).length;
      assert.equal(peticiones, respuestas.length);
      muestras.push({...tiempos, bytes, peticiones, errores:errors.length});
      if (!i) t.diagnostic('Chromium ' + page.context().browser().version());
      await page.context().close();
    }
    t.diagnostic(JSON.stringify(muestras));
  });
}
