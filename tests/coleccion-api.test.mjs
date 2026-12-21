import test from 'node:test';
import assert from 'node:assert/strict';
import {a,b,servidor,orden,muestra,sesion} from './soporte/coleccion.mjs';
import {reproducir,precio} from '../public/coleccion/reglas.js';
import {perfilLocal} from '../public/coleccion/perfil.js';
import {cromos} from '../public/coleccion/temporada.js';

test('005 es aditiva y repetible. D1 separadas, partida previa de 004 intacta y pausa reversible', async t=>{
  const {granja,reservas,migrar,env,pedir} = servidor(t);
  migrar();
  assert.equal(granja.prepare('SELECT revision FROM aventura_partidas').get().revision,7);
  assert.throws(()=>reservas.prepare('SELECT * FROM coleccion_partidas'));
  assert.throws(()=>granja.prepare('SELECT * FROM orders'));
  assert.equal((await pedir()).status,200);
  assert.equal(granja.prepare('SELECT COUNT(*) n FROM coleccion_partidas').get().n,0);
  assert.equal((await pedir(orden('iniciar'))).status,200);
  migrar();
  env.COLECCION_NUBE='0';
  assert.equal((await pedir(orden('sobre:1',1))).status,503);
  delete env.COLECCION_NUBE;
  assert.equal((await (await pedir()).json()).revision,1);
  env.FATTORIA_DB=env.DB;
  assert.equal((await pedir()).status,503);
  delete env.FATTORIA_DB;
  assert.equal((await pedir()).status,503);
});

test('Privacidad, Supabase, origen estricto, método, límites de bytes y JSON sin propietario ni totales', async t=>{
  const {pedir,enviar,granja} = servidor(t);
  const api='/api/coleccion';
  const headers={Authorization:'Bearer '+sesion().access_token,'Content-Type':'application/json'};
  const post=body=>enviar(api,{method:'POST',headers,body});
  const sinSesion=await enviar(api);
  assert.equal(sinSesion.status,401);
  assert.equal(sinSesion.headers.get('Cache-Control'),'private, no-store');
  assert.equal((await pedir(null,'desconocido')).status,401);
  assert.equal((await pedir(null,a,{Origin:'https://otro.invalid'})).status,403);
  assert.equal((await pedir(orden('iniciar'),a,{Origin:''})).status,403);
  assert.equal((await pedir(orden('iniciar'),a,{'Sec-Fetch-Site':'cross-site'})).status,403);
  assert.equal((await pedir(orden('iniciar'),a,{'Content-Type':'text/plain'})).status,415);
  assert.equal((await enviar(api,{headers,method:'DELETE'})).status,405);
  assert.equal((await enviar(api+'?owner=otro',{headers})).status,400);
  assert.equal((await post('{')).status,400);
  assert.equal((await post('ñ'.repeat(32769))).status,413);
  assert.equal((await pedir({...orden('iniciar'),m:'x'.repeat(66000)},a,{'Content-Length':'2'})).status,413);
  for (const extra of [{owner:a},{estado:{}},{harina:100},{semilla:1},{fecha:5},{ids:[]},{temporada:'T2'},
    {revision:0.1},{revision:'0'},{id:'hito:constructor'},{id:'canje:1'},{id:'sobre:0'}]) {
    assert.equal((await pedir({...orden('iniciar'),...extra})).status,400);
  }
  assert.equal(granja.prepare('SELECT COUNT(*) n FROM coleccion_partidas').get().n,0);
});

test('Límite compartido por titular para GET y POST, con recuperación tras la ventana', async t=>{
  const {pedir}=servidor(t);
  let ahora=Date.now();
  t.mock.method(Date,'now',()=>ahora);
  for(let i=0;i<60;i++) assert.equal((await pedir()).status,200);
  const limite=await pedir(orden('iniciar'));
  assert.equal(limite.status,429);
  assert.ok(+limite.headers.get('Retry-After')>0);
  assert.equal((await pedir(null,b)).status,200);
  ahora+=60000;
  assert.equal((await pedir()).status,200);
});

test('La cuenta adopta una sola partida reproducida y rechaza registros inválidos, excesivos o de otro perfil',async t=>{
  const {pedir}=servidor(t);
  const copia=muestra(17,12,['cell']);
  const ajeno=await perfilLocal(sesion(b));
  const fin=Date.now()+86400000;
  for (const extra of [{perfil:ajeno},{fecha:fin},{version:3},{temporada:'T2'},{semilla:-2},
    {harina:800},{ids:['S1-01']},{operaciones:[]},{operaciones:Array(1025).fill(null)},
    {operaciones:[{id:'forja:S1-01',fecha:copia.fecha}]},
    {operaciones:[...copia.operaciones,copia.operaciones.at(-1)]}]) {
    assert.equal((await pedir(orden('adoptar',0,{...copia,...extra}))).status,400);
  }
  const real=reproducir(copia,'invitado');
  const primera=await pedir(orden('adoptar',0,copia));
  assert.equal(primera.headers.get('Cache-Control'),'private, no-store');
  const datos=await primera.json();
  assert.deepEqual(datos.estado.ids,real.ids);
  assert.deepEqual(datos.locales,real.ids);
  assert.equal(datos.estado.harina,real.harina);
  assert.equal(datos.estado.abiertos,12);
  assert.equal(datos.estado.disponibles,2);
  assert.deepEqual(datos.estado.hitos,['cell']);
  assert.doesNotMatch(JSON.stringify(datos),/semilla|owner|access_token|perfil-|operaciones/);
  assert.equal((await pedir(orden('adoptar',0,copia))).status,409);
  assert.equal((await pedir(orden('adoptar',1,muestra()))).status,409);
  assert.equal((await (await pedir(null,b)).json()).estado,null);
  assert.equal((await pedir(orden('adoptar',0,{...copia,perfil:ajeno}),b)).status,200);
  assert.equal((await (await pedir()).json()).revision,1);
});

test('Unir solo IDs inéditos. No sumar harina, garantías, días, hitos ni repetir la importación',async t=>{
  const {pedir,granja}=servidor(t);
  await pedir(orden('iniciar'));
  await pedir(orden('sobre:1',1));
  const leer=()=>JSON.parse(granja.prepare('SELECT partida FROM coleccion_partidas').get().partida);
  const antes=leer().estado;
  const copia=muestra(23,21,['first_mission','cell']);
  const origen=reproducir(copia,'invitado');
  const nuevos=origen.ids.filter(id=>!antes.ids.includes(id));
  assert.ok(nuevos.length && origen.harina>0);
  const unido=await (await pedir(orden('unir',2,copia))).json();
  assert.deepEqual(unido.locales,nuevos);
  assert.deepEqual(leer().estado,{...antes,ids:[...antes.ids,...nuevos]});
  assert.equal(unido.revision,3);
  assert.equal((await pedir(orden('unir',2,copia))).status,409);
  assert.equal((await (await pedir(orden('unir',3,copia))).json()).aceptado,false);
  assert.equal((await (await pedir(orden('hito:cell',3))).json()).aceptado,false);
  assert.equal((await pedir(orden('sobre:2',3))).status,400);
  assert.equal((await (await pedir()).json()).revision,3);
});

test('Escritura condicional, ordinal de sobre, días de servidor y doble forja', async t=>{
  const {pedir}=servidor(t);
  let ahora=Date.now();
  t.mock.method(Date,'now',()=>ahora);
  const crear=()=>pedir(orden('iniciar'));
  assert.deepEqual((await Promise.all([crear(),crear()])).map(r=>r.status).sort(),[200,409]);
  const abrir=()=>pedir(orden('sobre:1',1));
  assert.deepEqual((await Promise.all([abrir(),abrir()])).map(r=>r.status).sort(),[200,409]);
  const actual=await (await pedir(orden('sobre:1',2))).json();
  assert.equal(actual.aceptado,false);
  assert.equal(actual.estado.abiertos,1);
  assert.equal((await pedir(orden('sobre:2',2))).status,400);
  ahora+=3*86400000;
  assert.equal((await (await pedir()).json()).estado.disponibles,2);
  const siguiente=await (await pedir(orden('sobre:2',2))).json();
  assert.equal(siguiente.estado.disponibles,1);
  const registro=muestra(77,12);
  const datos=await (await pedir(orden('adoptar',0,registro),b)).json();
  const falta=cromos.find(c=>!datos.estado.ids.includes(c.id) && precio[c.rareza]<=datos.estado.harina);
  assert.ok(falta);
  const id='forja:'+falta.id;
  const resultado=await (await pedir(orden(id,1),b)).json();
  assert.equal(resultado.estado.harina,datos.estado.harina-precio[falta.rareza]);
  const repetida=await (await pedir(orden(id,2),b)).json();
  assert.equal(repetida.aceptado,false);
  assert.deepEqual(repetida.estado,resultado.estado);
});

test('Una cuenta T1 v1 ya completa mantiene sus 24 cromos, harina y emblema al ampliar',async t=>{
  const {pedir,granja}=servidor(t);
  await pedir(orden('iniciar'));
  const leer=()=>JSON.parse(granja.prepare('SELECT partida FROM coleccion_partidas').get().partida);
  const vieja=leer();
  vieja.version=1;
  const ids=cromos.slice(0,24).map(c=>c.id);
  Object.assign(vieja.estado,{ids,harina:100,emblema:1705356800000});
  granja.prepare('UPDATE coleccion_partidas SET partida=?').run(JSON.stringify(vieja));
  const antes=await (await pedir()).json();
  assert.equal(antes.version,2);
  assert.deepEqual(antes.estado.ids,ids);
  assert.equal(leer().version,1);
  const resultado=await (await pedir(orden('forja:S1-25',1))).json();
  assert.equal(resultado.aceptado,true);
  assert.equal(leer().version,2);
  assert.deepEqual(resultado.estado.ids,[...ids,'S1-25']);
  assert.equal(resultado.estado.harina,70);
  assert.equal(resultado.estado.emblema,vieja.estado.emblema);
});
