import {before, after} from 'node:test';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';

const port = Number(process.env.FORNO_PORT || 8788);
export const forno = new URL('http://127.0.0.1:' + port).origin;
export const asia = 'http://127.0.0.1:8263';
let browser;
before(async () => {
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args:['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']
  });
});
after(() => browser?.close());

// Ni credenciales, ni SDK real. Comprueba también que se limpia la URL antes del intercambio.
const sdk = `window.supabase = {createClient(url, key, options) {
  return {auth: {
    async exchangeCodeForSession(code) {
      if (code !== 'retorno-local' || location.search || location.hash ||
          options.auth.flowType !== 'pkce' || options.auth.detectSessionInUrl) return {error:true};
      sessionStorage.setItem('intercambio', 'ok');
      return {data:{session:{}}};
    },
    async getSession() { return {data:{session:null}} },
    onAuthStateChange(fn) { fn('INITIAL_SESSION', null) }
  }};
}};`;

export async function visita(t, {width = 360, height = 800, motion = 'reduce', auth = false} = {}) {
  const context = await browser.newContext({
    baseURL: forno, viewport: {width, height}, isMobile: width < 1000, hasTouch: width < 1000,
    deviceScaleFactor: 2, locale: 'es-ES', timezoneId: 'Europe/Madrid',
    reducedMotion: motion, serviceWorkers: 'block'
  });
  const errors = [];
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, [], 'Errores del navegador o tráfico no previsto');
  });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) });
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + new URL(r.url()).pathname) });
  page.on('requestfailed', r => errors.push(r.failure().errorText + ' ' + new URL(r.url()).pathname));

  // Lista cerrada. Los casos que necesitan datos privados registran su respuesta en page.route.
  await context.route('**/*', route => {
    const req = route.request();
    const {origin, pathname, search} = new URL(req.url());
    if (auth && req.url() === 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2') {
      return route.fulfill({contentType:'text/javascript', body:sdk});
    }
    if (origin === 'https://fonts.googleapis.com' && pathname === '/css2' && req.resourceType() === 'stylesheet') {
      return route.fulfill({contentType:'text/css', body:'@import url("' + asia + '/forno.css")'});
    }
    if (['https://developers.google.com','https://appleid.cdn-apple.com'].includes(origin)
        && req.resourceType() === 'image') {
      return route.fulfill({contentType:'image/svg+xml', body:'<svg xmlns="http://www.w3.org/2000/svg"/>'});
    }
    if (req.method() === 'GET' && [forno, asia].includes(origin)) {
      if (!pathname.startsWith('/api/')) return route.continue();
      if (origin === forno && pathname === '/api/auth/config') {
        return route.fulfill({json:auth ? {url:'https://auth.example.invalid', key:'local'} : {}});
      }
      if (origin === forno && ['/api/menu-settings', '/api/dates'].includes(pathname) && !search) {
        return route.continue();
      }
    }
    errors.push('Bloqueado ' + req.method() + ' ' + origin + pathname);
    return route.abort();
  });
  return {page, errors};
}

export async function invitacion(page) {
  await page.route(forno + '/api/tokens?code=IFJ-DEMO', route => route.fulfill({
    json:{ok:true, valid:true, code:'IFJ-DEMO', game:'vicolo', max_pizzas_allowed:2}
  }));
}
