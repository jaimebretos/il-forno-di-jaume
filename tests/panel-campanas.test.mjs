import test from 'node:test';
import assert from 'node:assert/strict';
import {conCampanas} from './soporte/coleccion.mjs';

test('Panel con cookie y cabecera, vigencia estricta, conflicto entre pestañas y pausa sin borrar totales',async t=>{
  const {panel,administrar,activar,canjear,api} = await conCampanas(t);
  const datos = {temporada:'T1',codigo:'CASO01',activa:true,inicio:1,fin:Date.now()+3600000,revision:0};
  for (const headers of [{},{Cookie:panel.Cookie},{'X-Forno-Panel':'1'}]) {
    assert.equal((await administrar(null,headers)).status,401);
    assert.equal((await administrar(datos,headers)).status,401);
  }
  assert.equal((await administrar(datos,{...panel,Origin:'https://otro.invalid'})).status,403);
  assert.equal((await api('/api/coleccion/campanas',datos,panel,'PUT')).status,405);
  for (const extra of [{activa:1},{inicio:null},{inicio:datos.fin},{fin:1},{fin:2.5},{inicio:'hoy'},
    {fin:null},{revision:-1},{solicitudes:14},{destacado:'S1-09'},{codigo:'CASO07'}]) {
    assert.equal((await administrar({...datos,...extra})).status,400);
  }
  assert.equal((await administrar(datos)).status,200);
  assert.equal((await administrar(datos)).status,409);
  await canjear();
  await canjear();
  await canjear('CASO01',null);
  await canjear('CASO01',null);
  assert.equal((await activar('CASO01',{activa:false,revision:1})).status,200);
  assert.equal((await canjear('CASO01',null)).status,410);
  const panelFinal = await (await administrar()).json();
  assert.equal(panelFinal.campanas[0].confirmados,1);
  assert.equal(panelFinal.campanas[0].solicitudes,2);
  assert.equal(panelFinal.campanas[0].activa,0);
  assert.deepEqual(panelFinal.metricas,{aperturas:0,vacias:0});
  assert.doesNotMatch(JSON.stringify(panelFinal),/user:|owner|email|resultado|perfil/);
});

test('Contadores consentidos en D1 sin texto ni sesión. No hay éxito si falla el guardado',async t=>{
  const {api,granja,reservas,administrar} = await conCampanas(t);
  const evento = {evento:'receta_abierta',consentimiento:true};
  const medir = (extra,headers)=>api('/api/metricas',{...evento,...extra},headers);
  for(const extra of [{consentimiento:false},{consentimiento:1},{evento:'CASO01'},{q:'texto'},
    {ip:'local'},{email:'x'},{session_id:'sesion'},{codigo:'x'},{meta:{}}]) {
    assert.equal((await medir(extra)).status,400);
  }
  assert.equal((await medir({},{Origin:''})).status,403);
  await Promise.all([medir(),medir(),medir({evento:'sin_resultados'})]);
  assert.deepEqual(granja.prepare('SELECT * FROM bottega_metricas ORDER BY evento').all().map(r=>({...r})),
    [{evento:'receta_abierta',total:2},{evento:'sin_resultados',total:1}]);
  assert.deepEqual((await (await administrar()).json()).metricas,{aperturas:2,vacias:1});
  assert.throws(()=>reservas.prepare('SELECT * FROM bottega_metricas'));
  granja.exec('DROP TABLE bottega_metricas');
  assert.equal((await medir()).status,503);
});
