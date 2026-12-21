import test from 'node:test';
import assert from 'node:assert/strict';
import {story} from '../public/bottega/ingegnere.js';
import {carta,stages,hitos} from '../public/sobre-mi/relato.js';

test('La página propia y el volumen de La Bottega comparten la carta y las cuatro etapas',()=>{
  assert.deepEqual(stages.map(s=>s[0]),['I','II','III','IV']);
  for(const propia of [false,true]){
    const html=story({propia});
    assert.ok(html.includes(propia?'<h1>Sobre mí</h1>':'<h1>L’Ingegnere</h1>'));
    for(const text of [...Object.values(carta),...stages.map(s=>s[2])]){
      assert.equal(html.split(text).length,2);
    }
    assert.ok(html.includes('href="/historia/"'));
  }
});

test('Cada hito identifica su destino y separa el cambio en Git de la publicación en Pages',()=>{
  assert.equal(hitos.length,5);
  for(const h of hitos){
    assert.ok(h.enlaces.length && h.fechas.length);
    for(const [,href] of h.enlaces){
      const url=new URL(href,'https://fornodijaume.com/');
      assert.ok(['https://fornodijaume.com','https://asia.fornodijaume.com'].includes(url.origin));
      assert.equal(url.search,'');
    }
    for(const [nombre,dia,cambio,publicacion] of h.fechas){
      assert.ok(nombre);
      assert.match(dia,/^\d{4}-\d\d-\d\d$/);
      assert.ok(Date.parse(dia+'T'+cambio+'+01:00')<=Date.parse(dia+'T'+publicacion+'+01:00'));
    }
  }
});
