import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {platos} from '../public/ediciones/recetas-01.js';
import {mesas} from '../public/ediciones/mesas.js';
import {find,findRecipes} from '../public/bottega/indexer.js';
import {vista} from '../public/bottega/edicion.js';
import {catalogo,destino} from '../public/coleccion/catalogo.js';

test('La primera edición tiene 30 enlaces locales únicos, buscables y completos',()=>{
  assert.equal(platos.length,30);
  assert.equal(new Set(platos.map(p=>p.title)).size,30);
  assert.equal(findRecipes().filter(r=>r.cromo).length,30);
  for(const [pais,n] of Object.entries({italia:15,francia:10,china:5}))
    assert.equal(platos.filter(p=>p.source===pais).length,n);
  for(const p of platos){
    assert.ok(p.ingredientes.length>=4&&p.pasos.length>=3&&p.clave.length>50&&p.raciones);
    assert.ok(Number.isInteger(p.minutes)&&p.minutes>0);
    const [f]=findRecipes({query:p.id,kitchen:p.source});
    assert.equal(f.url,'/bottega/#quaderno/'+p.id);
    assert.equal(f.cromo,p.cromo);
    assert.equal(find(p.title).filter(r=>r.id===p.id).length,1);
    const html=vista(p.id);
    for(const texto of [p.title,...p.ingredientes,...p.pasos,p.clave])assert.ok(html.includes(texto));
    assert.ok(vista('mesas-01').includes('#quaderno/'+p.id+'"'));
  }
  assert.equal(vista('__proto__'),'');
});

test('Cada cromo nuevo enlaza sus tres platos y tiene retrato propio',()=>{
  const arte=readFileSync(new URL('../public/ediciones/reparto.svg',import.meta.url),'utf8');
  assert.equal(mesas.length,10);
  assert.equal(new Set(mesas.map(m=>m.imagen)).size,10);
  for(const m of mesas){
    assert.equal(catalogo[m.cromo].personaje,m.personaje);
    assert.ok(arte.includes('id="'+m.personaje+'" class="actor"'));
    const tres=platos.filter(p=>p.cromo===m.cromo);
    assert.equal(tres.length,3);
    assert.equal(findRecipes({query:m.nombre}).length,3);
    assert.ok(tres.some(p=>destino(m.cromo)==='/bottega/#quaderno/'+p.id));
    for(const p of tres.filter(p=>p.id!==m.receta))assert.ok(vista(m.receta).includes('#quaderno/'+p.id));
  }
});
