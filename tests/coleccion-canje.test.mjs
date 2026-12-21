import test from 'node:test';
import assert from 'node:assert/strict';
import {a,b,conCampanas,orden,sesion} from './soporte/coleccion.mjs';
import {aplicar,crearRegistro,nueva,reproducir,siguienteSobre} from '../public/coleccion/reglas.js';
import {comparar,CuentaT1} from '../public/coleccion/nube.js';

const pares = ['S1-02','S1-03','S1-05','S1-07','S1-19','S1-21'];
const url = '/api/coleccion/canje';

test('Un sobre extra sustituye el primer hueco, mantiene el saldo diario y cuenta las rarezas finales',()=>{
  const inicio = Date.now();
  for (const id of pares) {
    const inicial = {...nueva(17,inicio), disponibles:0, sinEpica:5, ids:[id]};
    const nuevo = aplicar(inicial,'extra:'+id,inicio);
    assert.equal(nuevo.disponibles,0);
    assert.equal(nuevo.abiertos,1);
    assert.equal(nuevo.ultimo.length,3);
    assert.equal(nuevo.ultimo[0].id,id);
    assert.ok(nuevo.ultimo[0].harina>0);
    assert.equal(nuevo.sinEpica,0);
    assert.equal(aplicar(nuevo,'extra:'+id,inicio),null);
    const garantia = aplicar({...inicial,sinLegendaria:9,ids:['S1-06','S1-12','S1-34']},'extra:'+id,inicio);
    assert.equal(garantia.ultimo[2].id,'S1-24');
    assert.equal(garantia.sinLegendaria,0);
    assert.equal(garantia.salioLegendaria,true);
  }
  assert.equal(aplicar(nueva(8,inicio),'extra:S1-24',inicio),null);
});

test('Seis correspondencias de servidor. Ningún código activo al migrar, sin afectar a 005 ni a reservas',async t=>{
  const {granja,reservas,activar,canjear,administrar,pedir,migrar} = await conCampanas(t);
  await pedir(orden('iniciar'));
  const {campanas} = await (await administrar()).json();
  assert.equal(campanas.length,6);
  for (const [i,c] of campanas.entries()) {
    assert.equal(c.codigo,'CASO0'+(i+1));
    assert.equal(c.destacado,pares[i]);
    assert.equal(c.activa,0);
    assert.equal((await canjear(c.codigo)).status,410);
    assert.equal((await activar(c.codigo)).status,200);
    const r = await (await canjear(c.codigo)).json();
    assert.equal(r.sobre.ultimo[0].id,pares[i]);
    assert.equal(r.estado.disponibles,1);
    assert.equal(r.estado.abiertos,i+1);
    assert.equal(r.revision,i+2);
  }
  migrar();
  assert.equal(granja.prepare('SELECT SUM(activa) n FROM coleccion_campanas').get().n,6);
  assert.throws(()=>reservas.prepare('SELECT * FROM coleccion_canjes'));
  assert.equal((await pedir(orden('extra:S1-02',7))).status,400);
});

test('Canjes concurrentes, también con otra campaña. Repetir tras gastar y pausar recupera la tirada original',async t=>{
  const {activar,canjear,granja,pedir} = await conCampanas(t);
  await activar();
  await activar('CASO02');
  const envios = await Promise.all([canjear(),canjear(),canjear('CASO02')]);
  const [uno,dos,otro] = await Promise.all(envios.map(r=>r.json()));
  assert.deepEqual(uno.sobre,dos.sobre);
  assert.equal(+uno.aceptado + +dos.aceptado,1);
  assert.equal(otro.aceptado,true);
  const normal = await (await pedir(orden('sobre:3',2))).json();
  assert.equal(normal.estado.abiertos,3);
  assert.equal(normal.estado.disponibles,0);
  await activar('CASO01',{activa:false,revision:1});
  const repetido = await (await canjear()).json();
  assert.deepEqual(repetido.sobre,uno.sobre);
  assert.deepEqual(repetido.estado,normal.estado);
  assert.equal(repetido.aceptado,false);
  assert.equal((await canjear('CASO01',b)).status,410);
  assert.equal(granja.prepare('SELECT COUNT(*) n FROM coleccion_canjes').get().n,2);
  assert.doesNotMatch(JSON.stringify(repetido),/owner|semilla|token|CASO/);
});

test('Si falla el registro único revierte todo. Un fallo de red tras escribir permite reintentar sin duplicar',async t=>{
  const {activar,canjear,granja,enviar} = await conCampanas(t);
  await activar();
  granja.exec("CREATE TRIGGER interrumpir BEFORE INSERT ON coleccion_canjes BEGIN SELECT RAISE(ABORT,'fallo'); END");
  assert.equal((await canjear()).status,503);
  assert.equal(granja.prepare('SELECT COUNT(*) n FROM coleccion_partidas').get().n,0);
  granja.exec('DROP TRIGGER interrumpir');
  let perdido;
  const cliente = new CuentaT1(sesion(),async (...args)=>{
    const r = await enviar(...args);
    if (!perdido) { perdido=await r.json(); throw Error('sin red'); }
    return r;
  });
  await assert.rejects(cliente.canjear('CASO01'),/sin red/);
  const reintento = await cliente.canjear('CASO01');
  assert.deepEqual(reintento.sobre,perdido.sobre);
  assert.equal(reintento.revision,1);
  assert.equal(reintento.aceptado,false);
});

test('Contrato estricto, sesión no degradable, origen, vigencia de servidor, límites y 429',async t=>{
  const {activar,canjear,api,env} = await conCampanas(t);
  const ahora = Date.now();
  t.mock.method(Date,'now',()=>ahora);
  await activar('CASO01',{fin:ahora});
  await activar('CASO02',{inicio:ahora+1});
  const local = {temporada:'T1',modo:'local',codigo:'CASO01'};
  for (const dato of [null,1,'CASO00','caso01','CASO07',' CASO01','CASO01\n']) assert.equal((await canjear(dato)).status,400);
  for (const extra of [{modo:'x'},{temporada:'T2'},{fecha:ahora},{ids:[]},{owner:a},{destacado:'S1-24'}]) {
    assert.equal((await api(url,{...local,...extra})).status,400);
  }
  assert.equal((await api(url,local,{Origin:''})).status,403);
  assert.equal((await api(url,local,{'Sec-Fetch-Site':'cross-site'})).status,403);
  assert.equal((await api(url+'?codigo=CASO01',local)).status,400);
  assert.equal((await api(url)).status,405);
  assert.equal((await api(url,{...local,codigo:'x'.repeat(1024)},{'Content-Length':'2'})).status,413);
  assert.equal((await api(url,local,{Authorization:'Bearer x'})).status,400);
  assert.equal((await canjear('CASO01','sesion-invalida')).status,401);
  assert.equal((await canjear()).status,410);
  assert.equal((await canjear('CASO02',null)).status,410);
  env.COLECCION_NUBE='0';
  assert.equal((await canjear()).status,503);
  delete env.COLECCION_NUBE;
  for(let i=1;i<60;i++) assert.equal((await canjear()).status,410);
  const limite=await canjear();
  assert.equal(limite.status,429);
  assert.ok(Number(limite.headers.get('Retry-After'))>0);
  assert.equal((await canjear('CASO01',b)).status,410);
});

test('Unión y adopción ignoran el sobre local completo, conservan el diario posterior y no acreditan canjes',async t=>{
  const {activar,canjear,pedir,granja} = await conCampanas(t);
  await activar();
  const actual = await (await canjear()).json();
  const fecha = Date.now()-10000;
  const registro = crearRegistro('invitado',25,fecha);
  registro.operaciones.push({id:'extra:S1-02',fecha});
  assert.equal(comparar(registro,'invitado',actual).nuevos.length,0);
  assert.equal((await pedir(orden('adoptar',0,registro),b)).status,400);
  const omitido = await (await pedir(orden('unir',1,registro))).json();
  assert.equal(omitido.aceptado,false);
  assert.deepEqual(omitido.estado,actual.estado);
  const extra = reproducir(registro,'invitado');
  registro.operaciones.push({id:siguienteSobre(extra),fecha});
  const local = reproducir(registro,'invitado');
  const normales = [...new Set(local.ultimo.map(c=>c.id))];
  const adopcion = await (await pedir(orden('adoptar',0,registro),b)).json();
  assert.deepEqual(adopcion.estado.ids,normales);
  assert.equal(adopcion.estado.abiertos,1);
  const union = await (await pedir(orden('unir',1,registro))).json();
  assert.deepEqual(union.estado.ids,[...new Set([...actual.estado.ids,...normales])]);
  assert.equal(union.estado.harina,actual.estado.harina);
  assert.equal(union.estado.abiertos,1);
  assert.equal(granja.prepare('SELECT COUNT(*) n FROM coleccion_canjes').get().n,1);
  assert.equal((await (await canjear()).json()).aceptado,false);
});
