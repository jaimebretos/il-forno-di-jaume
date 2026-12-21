import test from 'node:test';
import assert from 'node:assert/strict';
import {cromos} from '../public/coleccion/temporada.js';
import {actualizar, aplicar, crearRegistro, diaMadrid, hitos, nueva, precio, repetida,
  reproducir, siguienteSobre, sortear} from '../public/coleccion/reglas.js';
import {perfilLocal, validarCopia} from '../public/coleccion/archivo.js';

const lunes = Date.parse('2026-12-21T12:00Z');
const dia = 86400000;
const perfil = 'invitado';
const inicial = () => nueva(20261221, lunes);
const rareza = id => cromos.find(c => c.id === id).rareza;
const cartas = (e, ...valores) => sortear(e, () => valores.shift());

test('Los tres huecos respetan los cortes exactos en las mil probabilidades de cada columna', () => {
  const tablas = Array.from({length:3}, () => ({C:0,R:0,E:0,L:0}));
  for (let i=0; i<1000; i++) sortear(inicial(), () => i / 1000).forEach((r,j) => tablas[j][r]++);
  assert.deepEqual(tablas, [
    {C:900,R:100,E:0,L:0}, {C:800,R:160,E:35,L:5}, {C:0,R:750,E:205,L:45}
  ]);
});

test('La garantía cambia solo el tercer hueco y respeta una salida natural y la prioridad de L', () => {
  const quinto = {...inicial(), sinEpica:4, sinLegendaria:8};
  assert.deepEqual(cartas(quinto,0,0,0), ['C','C','R']);
  const sexto = {...quinto, sinEpica:5};
  assert.deepEqual(cartas(sexto,0,0,0), ['C','C','E']);
  assert.deepEqual(cartas(sexto,0,.96,0), ['C','E','R']);
  const decimo = {...sexto, sinLegendaria:9};
  assert.deepEqual(cartas(decimo,.9,0,0), ['R','C','L']);
  assert.deepEqual(cartas(decimo,.9,.995,0), ['R','L','R']);
  assert.deepEqual(cartas({...decimo,salioLegendaria:true,sinLegendaria:14},0,0,0), ['C','C','E']);
  assert.deepEqual(cartas({...decimo,salioLegendaria:true,sinLegendaria:15},0,0,0), ['C','C','L']);
});

test('Sobres reproducibles, sin mutar el anterior. Límites 6, 10 y 16 y sin L repetida hasta salir todas', () => {
  const vistas = new Set();
  for (let semilla=1; semilla<=80; semilla++) {
    let estado = nueva(semilla, lunes);
    const legendarias = new Set();
    for (let i=0; i<58; i++) {
      const fecha = lunes + i*dia;
      const previo = structuredClone(estado);
      const id = siguienteSobre(estado);
      const nuevo = aplicar(estado, id, fecha);
      assert.deepEqual(estado, previo);
      assert.deepEqual(aplicar(estado, id, fecha), nuevo);
      assert.equal(nuevo.ultimo.length, 3);
      assert.ok(nuevo.sinEpica < 6 && nuevo.sinLegendaria < (nuevo.salioLegendaria ? 16 : 10));
      for (const carta of nuevo.ultimo) {
        vistas.add(carta.id);
        if (rareza(carta.id) === 'L') {
          if (legendarias.size < 4) assert.ok(!legendarias.has(carta.id));
          legendarias.add(carta.id);
        }
      }
      estado = nuevo;
    }
    assert.equal(legendarias.size, 4);
  }
  assert.equal(vistas.size, 34);
});

test('Cambio de día de Madrid en primavera, otoño, hora repetida y año nuevo', () => {
  const t = Date.parse;
  for (const [a,b,horas] of [
    ['2026-03-28T23:00Z','2026-03-29T22:00Z',23],
    ['2026-10-24T22:00Z','2026-10-25T23:00Z',25],
    ['2026-12-30T23:00Z','2026-12-31T23:00Z',24]
  ]) {
    const inicio = t(a);
    const fin = t(b);
    assert.equal(fin-inicio, horas*3600000);
    const abierto = aplicar(nueva(7,inicio),'sobre:1',inicio);
    assert.equal(actualizar(abierto,fin-1).disponibles,0);
    assert.equal(actualizar(abierto,fin).disponibles,1);
  }
  assert.equal(diaMadrid(t('2026-10-25T00:30Z')),diaMadrid(t('2026-10-25T01:30Z')));
});

test('Se empieza con uno. Tope dos, días sin visitar, sin deuda, doble gesto y reloj atrasado', () => {
  const partida = inicial();
  assert.equal(partida.disponibles,1);
  const tarde = lunes + dia*900;
  const llegada = actualizar(partida,tarde);
  assert.equal(llegada.disponibles,2);
  const uno = aplicar(llegada,'sobre:1',lunes);
  assert.equal(uno.fecha,tarde);
  assert.equal(aplicar(uno,'sobre:1',tarde),null);
  const dos = aplicar(uno,'sobre:2',tarde);
  assert.equal(dos.disponibles,0);
  assert.equal(aplicar(dos,'sobre:3',tarde),null);
  assert.equal(actualizar(dos,lunes).disponibles,0);
  assert.equal(actualizar(dos,tarde+dia).disponibles,1);
});

test('Harina y forja de todas las rarezas. Faltan fondos, cromo ya presente, último hueco y emblema único', () => {
  assert.deepEqual(precio,{C:30,R:90,E:240,L:540});
  assert.deepEqual(repetida,{C:5,R:15,E:40,L:120});
  let estado = {...inicial(),ids:cromos.map(c=>c.id)};
  const vistas = new Set();
  for (let i=0; i<50; i++) {
    const nuevo = aplicar(estado,siguienteSobre(estado),lunes+i*dia);
    assert.equal(nuevo.harina-estado.harina,nuevo.ultimo.reduce((suma,c)=>{
      const r = rareza(c.id);
      vistas.add(r);
      assert.equal(c.harina,repetida[r]);
      return suma+c.harina;
    },0));
    estado = nuevo;
  }
  assert.equal(vistas.size,4);
  for (const {id,rareza:r} of cromos) {
    const falta = {...inicial(), ids:estado.ids.filter(x=>x!==id)};
    assert.equal(aplicar({...falta,harina:precio[r]-1},'forja:'+id,lunes),null);
    const fin = aplicar({...falta,harina:precio[r]},'forja:'+id,lunes);
    assert.equal(fin.harina,0);
    assert.equal(fin.ids.length,34);
    assert.equal(fin.emblema,lunes);
    assert.equal(aplicar({...fin,harina:999},'forja:'+id,lunes),null);
    assert.equal(aplicar(fin,'sobre:1',lunes+dia).emblema,lunes);
  }
});

test('Cada hito se aplica una vez sin gastar un sobre ni alterar las garantías', () => {
  assert.deepEqual(hitos, {oven_collect:'S1-10',vicolo_result:'S1-16',first_mission:'S1-17',cell:'S1-23'});
  let estado = inicial();
  for (const [tipo,id] of Object.entries(hitos)) {
    const op = 'hito:'+tipo;
    estado = aplicar(estado,op,lunes);
    assert.equal(estado.ids.at(-1),id);
    assert.equal(aplicar(estado,op,lunes),null);
  }
  assert.equal(estado.disponibles,1);
  assert.equal(estado.harina,0);
  assert.equal(estado.sinEpica,0);
  assert.equal(aplicar(estado,'hito:constructor',lunes),null);
  assert.equal(aplicar({...inicial(),ids:['S1-23']},'hito:cell',lunes).harina,40);
});

test('La copia solo contiene intenciones ordenadas. Recalcular y rechazar manipulación, duplicados y otras partidas', async () => {
  const registro = crearRegistro(perfil,20261221,lunes);
  const sesion = {user:{id:'perfil-ficticio'},access_token:'no-guardar'};
  const clave = await perfilLocal(sesion);
  assert.equal(perfil,await perfilLocal(null));
  assert.notEqual(clave,await perfilLocal({user:{id:'otro'}}));
  assert.doesNotMatch(clave,/ficticio|no-guardar/);
  let estado = inicial();
  for (const [id,fecha] of [['sobre:1',lunes],['hito:cell',lunes],['sobre:2',lunes+dia]]) {
    estado = aplicar(estado,id,fecha);
    registro.operaciones.push({id,fecha});
    registro.fecha=fecha;
  }
  const copia = JSON.parse(JSON.stringify(registro));
  assert.deepEqual(validarCopia(copia,perfil,lunes+dia),estado);
  assert.throws(()=>validarCopia(copia,perfil,lunes),RangeError);
  assert.throws(()=>reproducir(copia,clave),RangeError);
  const malas = [null, {temporada:'T2'}, {version:3}, {semilla:-1}, {semilla:1.5},
    {harina:5000}, {ids:['S1-06']}, {inicio:NaN}, {fecha:lunes}, {operaciones:{}},
    ...['sobre:2','sobre:4','hito:cell','forja:S2-01','forja:S1-24','__proto__',8].map(id =>
      ({operaciones:[...copia.operaciones,{id,fecha:copia.fecha}]})),
    {operaciones:[{id:'sobre:1',fecha:lunes,harina:500}]},
    {operaciones:[{id:'sobre:1',fecha:lunes+dia},{id:'hito:cell',fecha:lunes}]}];
  for (const datos of malas) assert.throws(()=>reproducir(datos && {...copia,...datos},perfil),RangeError);
});

test('Una copia v1 conserva sobres y emblema. Solo los sobres siguientes sortean entre 34',()=>{
  const inicio=1700000000000;
  // Valores de la versión de 24 cromos, antes de ampliar el reparto.
  const antiguo=n=>({temporada:'T1',version:1,perfil,semilla:42,inicio,fecha:inicio+n*dia,
    operaciones:Array.from({length:n},(_,i)=>({id:'sobre:'+(i+1),fecha:inicio+(i+1)*dia}))});
  const tres=reproducir(antiguo(3),perfil);
  assert.deepEqual(tres.ids,['S1-14','S1-18','S1-22','S1-20','S1-01','S1-11']);
  assert.equal(tres.harina,25);
  const completo=reproducir(antiguo(62),perfil);
  assert.equal(completo.emblema,1705356800000);
  assert.equal(completo.harina,2020);
  assert.equal(completo.ids.length,24);
  const mixto={...antiguo(65),version:2,clasicas:62};
  let actual=completo;
  for(const {id,fecha} of mixto.operaciones.slice(62))actual=aplicar(actual,id,fecha);
  assert.deepEqual(reproducir(mixto,perfil),actual);
  assert.ok(actual.ids.some(id=>id>'S1-24'));
  assert.equal(actual.emblema,completo.emblema);
  for(const clasicas of [-1,66,null,0.5])assert.throws(()=>reproducir({...mixto,clasicas},perfil));
  const copia=antiguo(62);
  copia.operaciones.push({id:'forja:S1-25',fecha:copia.fecha});
  assert.throws(()=>reproducir(copia,perfil));
});
