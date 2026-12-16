import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../workers/jail.js';

const visit = (path, method='GET') => worker.fetch(new Request('https://jail.fornodijaume.com'+path,{method}));

test('El calabozo es estático y no usa parámetros ni credenciales',async()=>{
  const page=visit('/?codigo=valor-de-prueba');
  assert.equal(page.status,200);
  assert.match(page.headers.get('Content-Security-Policy'),/default-src 'none'/);
  assert.equal(page.headers.get('Referrer-Policy'),'no-referrer');
  assert.equal(page.headers.get('Set-Cookie'),null);
  const html=await page.text();
  assert.equal(html,await visit('/').text());
  assert.doesNotMatch(html,/<script|<form|<iframe|valor-de-prueba/i);
  assert.match(html,/prefers-reduced-motion/);
  assert.equal(await visit('/','HEAD').text(),'');
  assert.equal(visit('/','POST').status,405);
  assert.equal(visit('/otro').status,404);
  assert.equal(worker.fetch(new Request('https://fornodijaume.com/')).status,404);
});
