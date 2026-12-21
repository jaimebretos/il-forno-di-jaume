import test from 'node:test';
import assert from 'node:assert/strict';
import {CuentaT1, comparar} from '../public/coleccion/nube.js';
import {perfilLocal} from '../public/coleccion/perfil.js';
import {a,b,sesion,servidor,muestra} from './soporte/coleccion.mjs';

test('Dos dispositivos, 409, GET y reintento con el mismo ordinal. No se gasta el segundo sobre',async t=>{
  const {enviar}=servidor(t);
  const uno=new CuentaT1(sesion(),enviar);
  const pasos=[];
  const dos=new CuentaT1(sesion(),async (ruta,init)=>{
    const respuesta=await enviar(ruta,init);
    pasos.push([init.method,init.body && JSON.parse(init.body).id,respuesta.status]);
    return respuesta;
  });
  const partida=await uno.ejecutar('adoptar',muestra());
  await dos.consultar();
  pasos.length=0;
  const id='sobre:'+(partida.estado.abiertos+1);
  const primero=await uno.ejecutar(id);
  const segundo=await dos.ejecutar(id);
  assert.deepEqual(pasos,[['POST',id,409],['GET',undefined,200],['POST',id,200]]);
  assert.equal(primero.aceptado,true);
  assert.equal(segundo.aceptado,false);
  assert.equal(segundo.estado.disponibles,1);
  assert.deepEqual(primero.estado,segundo.estado);
  await uno.ejecutar('hito:cell');
  await dos.ejecutar('hito:first_mission');
  assert.deepEqual((await uno.consultar()).estado, dos.actual.estado);
  assert.deepEqual(dos.actual.estado.hitos,['cell','first_mission']);
});

test('Respuesta perdida después del commit. Repetir la intención recupera las mismas tres cartas',async t=>{
  const {enviar}=servidor(t);
  let perdida=true, confirmado;
  const cliente=new CuentaT1(sesion(),async (ruta,init)=>{
    const respuesta=await enviar(ruta,init);
    if (perdida && init.body && JSON.parse(init.body).id==='sobre:1') {
      perdida=false;
      confirmado=await respuesta.json();
      throw new TypeError('desconexión simulada');
    }
    return respuesta;
  });
  const inicio=await cliente.ejecutar('iniciar');
  await assert.rejects(cliente.ejecutar('sobre:1'),TypeError);
  assert.deepEqual(cliente.actual,inicio);
  const recobrado=await cliente.ejecutar('sobre:1');
  assert.equal(recobrado.aceptado,false);
  assert.equal(recobrado.revision,2);
  assert.deepEqual(recobrado.estado,confirmado.estado);
});

test('Una vista previa obsoleta no autoriza la unión con otra revisión. Copia repetida sin duplicados',async t=>{
  const {enviar}=servidor(t);
  const uno=new CuentaT1(sesion(),enviar);
  const dos=new CuentaT1(sesion(),enviar);
  const origen=muestra();
  const previo=comparar(origen,'invitado',await uno.consultar());
  assert.equal(previo.total,previo.nuevos.length);
  const vigente=await dos.ejecutar('iniciar');
  await assert.rejects(uno.ejecutar('adoptar',origen),{status:409});
  assert.equal(uno.actual.revision,vigente.revision);
  await dos.ejecutar('sobre:1');
  await assert.rejects(uno.ejecutar('unir',origen),{status:409});
  assert.equal(uno.actual.revision,2);
  const vista=comparar(origen,'invitado',uno.actual);
  const confirmado=await uno.ejecutar('unir',origen);
  assert.equal(confirmado.estado.ids.length,vista.total);
  assert.deepEqual(confirmado.locales,vista.nuevos);
  const repetido=await uno.ejecutar('unir',origen);
  assert.equal(repetido.revision,confirmado.revision);
  assert.deepEqual(repetido.estado,confirmado.estado);
});

test('401, 503, desconexión, respuesta HTML o JSON inconsistente conservan el último estado confirmado',async t=>{
  const {enviar}=servidor(t);
  let error;
  const cliente=new CuentaT1(sesion(),(ruta,init)=>error ? error() : enviar(ruta,init));
  const previo=await cliente.ejecutar('iniciar');
  for(const fallo of [()=>new Response(null,{status:401}),()=>new Response(null,{status:503}),
    ()=>{throw Error('offline')},()=>new Response('<html>'),()=>Response.json({}),
    ()=>Response.json({...previo,estado:{...previo.estado,ids:['S2-01']}})]) {
    error=fallo;
    await assert.rejects(cliente.ejecutar('sobre:1'));
    assert.equal(cliente.actual,previo);
  }
  error=null;
  assert.equal((await cliente.consultar()).estado.abiertos,0);
  assert.equal((await cliente.ejecutar('sobre:1')).estado.abiertos,1);
});

test('Salida de perfil con una respuesta en vuelo. No hay mezcla local ni remota',async t=>{
  const {enviar}=servidor(t);
  const tardia=Promise.withResolvers();
  const uno=new CuentaT1(sesion(a),()=>tardia.promise);
  const pendiente=uno.consultar();
  const otro=new CuentaT1(sesion(b),enviar);
  uno.cerrar();
  const datos=await otro.ejecutar('adoptar',muestra(13,2,[],await perfilLocal(sesion(b))));
  tardia.resolve(Response.json(datos));
  await assert.rejects(pendiente,{name:'AbortError'});
  assert.equal(uno.actual,null);
  assert.equal((await new CuentaT1(sesion(a),enviar).consultar()).estado,null);
  assert.equal((await otro.consultar()).revision,1);
});
