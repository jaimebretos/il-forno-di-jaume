import { test } from 'node:test';
import assert from 'node:assert/strict';
import { elenco, elegir, dibujo, rutas } from '../public/secreto/reparto.js';
import { paso } from '../public/secreto/rutas.js';

test('Caso 404 · los doce enlaces de prueba seleccionan el guardia y la ruta',()=>{
  const tomas=new Set();
  for(const guardia of Object.keys(elenco)){
    const actor=dibujo(guardia);
    for(const pieza of ['push','badge','eyes','paw1','paw2','head'])assert.ok(actor.includes('class="'+pieza+'"'));
    for(const ruta of rutas){
      const toma=elegir({},[guardia,ruta]);
      assert.deepEqual(toma,{guardia,ruta});
      tomas.add(JSON.stringify(toma));
    }
  }
  assert.equal(tomas.size,12);
  for(const id of ['constructor','__proto__','toString','<script>']){
    const toma=elegir({},[id,id]);
    assert.ok(Object.hasOwn(elenco,toma.guardia)&&rutas.includes(toma.ruta));
  }
});

test('El inspector tiene una oportunidad entre 200 y nunca hay dos tomas seguidas con la misma ruta o agente',()=>{
  let apariciones=0;
  for(let i=0;i<200;i++){
    const azar=()=>i/200;
    if(elegir({},[],azar).guardia==='jaume')apariciones++;
    for(const guardia of Object.keys(elenco))for(const ruta of rutas){
      const otra=elegir({guardia,ruta},[],azar);
      assert.notEqual(otra.guardia,guardia);
      assert.notEqual(otra.ruta,ruta);
    }
  }
  assert.equal(apariciones,1);
});

test('La caja se salta por turnos y en el montacargas ambos flotan antes de frenar',()=>{
  assert.equal(paso('pasillo',5).y,0);
  assert.ok(paso('vicolo',5).y<0 && paso('vicolo',5).g===0);
  assert.ok(paso('vicolo',8).g<0 && paso('vicolo',8).y===0);
  const aire=paso('ascensor',6);
  assert.ok(aire.g<0&&aire.y<0&&aire.bote<aire.y);
  assert.ok(paso('ascensor',11).aplastar>0);
});
