import test from 'node:test';
import assert from 'node:assert/strict';
import {prison} from '../workers/fuga.js';
import jail from '../workers/jail.js';

const paths=[
  'URUUUUDDRRRRUURU',
  'URRRUURRRLLLUUURRLLDDLLUUL',
  'URRUUUUUDUDULLRRDDLLRRDRRUUURR',
  'UUULLUUURRDRRURR',
  'UDLLLUURRRUURRRUUDDLLUULLDDLLUU',
  'UURUDRULULUUDDRDRRRRRUUU',
  'UULLDLLDLLUUUURUULRDRRURRR',
  'RRRRRUULULLDLURURRUURRLLDLLULL',
  'UURRDRRDULLUUULUUDULRDDRRUURRDDLLUURRR',
  'UUUUUURDLDDDDRRRUURRRUUULLRRDDDDDD',
  'UURLDRRRRDRRULUUURUUDDLLLLUULL',
  'LLULLDLLUURRRRUUULLUDRRURR',
  'LULRRRURURRUUUDLLLDDLLLUUU',
  'UUUUUURDDRRDDRDDRRUULLLRRRUUUU',
];
const {room,levels,dirs,undoStock}=prison();
assert.equal(paths.length,levels.length);
paths.forEach((path,id)=>test('Fuga con porción solo con las flechas · '+levels[id][0],()=>{
  const r=room(id);
  assert.equal(r.map.length,49);
  for(const route of r.routes){
    route.forEach((cell,j)=>{
      const next=route[(j+1)%route.length];
      assert.ok(r.valid(cell,next)&&dirs.includes(next-cell));
    });
  }
  assert.match(path,/^[UDLR]+$/);
  let s=r.init;
  assert.ok(!r.open(s));
  for(const step of path){
    assert.ok(!s.won);
    s=r.move(s,({U:-7,R:1,D:7,L:-1,W:0})[step]);
    assert.ok(s&&!s.caught);
  }
  assert.ok(s.won&&s.pie);
  assert.equal(r.init.t,0);
}));
test('Juego independiente, solo recursos propios',async()=>{
  const get=path=>jail.fetch(new Request('https://jail.fornodijaume.com'+path));
  const html=await get('/fuga/');
  assert.match(html.headers.get('content-security-policy'),/script-src 'self'/);
  assert.match(await html.text(),/src="\/fuga\/game.js"/);
  const js=await get('/fuga/game.js');
  assert.match(js.headers.get('content-type'),/javascript/);
  assert.match(await js.text(),/function prison\(/);
  assert.doesNotMatch(await (await get('/')).text(),/<script/);
});

test('Deshacer conserva el tiempo acumulado y regenera una carga cada 10 min',()=>{
  const now=1730000000000;
  let full=0;
  assert.equal(undoStock(full,now).count,3);
  full=undoStock(full,now).afterUse;
  assert.equal(undoStock(full,now).seconds,600);
  full=undoStock(full,now+90_000).afterUse;
  assert.equal(undoStock(full,now+90_000).seconds,510);
  full=undoStock(full,now+91_000).afterUse;
  assert.deepEqual(undoStock(full,now+599_999),{count:0,seconds:1,afterUse:null});
  assert.equal(undoStock(full,now+600_000).count,1);
  assert.equal(undoStock(full,now+1_200_000).count,2);
  assert.deepEqual(undoStock(full,now+1_800_000),{count:3,seconds:0,afterUse:now+2_400_000});
  assert.equal(undoStock(full,now+86_400_000).count,3);
});

test('El mando solo tiene cuatro flechas y la pista se encuentra en la barra superior',async()=>{
  const html=await (await jail.fetch(new Request('https://jail.fornodijaume.com/fuga/'))).text();
  const pad=html.split('<div id="pad">')[1].split('</div>')[0];
  assert.equal(pad.match(/<button/g).length,4);
  assert.doesNotMatch(html,/data-dir="0"/);
  for(const id of ['help','turn','undo','retry','stats']){
    assert.ok(html.indexOf('id="'+id+'"')>0&&html.indexOf('id="'+id+'"')<html.indexOf('id="pad"'));
  }
  assert.match(html,/-webkit-user-select:none/);
  assert.match(html,/-webkit-touch-callout:none/);
});

test('Cocina de noche · la caja en la placa no bloquea el turno 18',()=>{
  const r=room(8);
  let s=r.init;
  for(const key of 'UURRDRRDURUUULLRRU'){
    s=r.move(s,({U:-7,R:1,D:7,L:-1})[key]);
    assert.ok(s&&!s.caught);
  }
  assert.deepEqual([s.t,s.p,s.b,s.k,s.pie],[18,12,[16],true,false]);
  const [guard]=r.guards(s);
  assert.deepEqual([guard.cell,guard.next,guard.sight],[15,14,[14]]);
  const up=r.move(s,-7);
  assert.equal(r.guards(up)[0].cell,14);
  assert.equal(r.guards(s)[0].cell,15); // El historial conserva la posición anterior.
  assert.ok(r.move(up,1).won);
});

test('La ronda se detiene si no hay salida y se reanuda al retirar la caja',()=>{
  const r=room(8);
  const s={...r.init,b:[16]};
  const a=r.move(s,-7);
  assert.equal(a.t,1);
  assert.equal(r.guards(a)[0].cell,17);
  assert.deepEqual(r.guards(a)[0].sight,[]);
  const free=r.move({...a,b:[18]},-7);
  assert.equal(r.guards(free)[0].cell,16);
});

test('Una caja en el camino de una patrulla no detiene la segunda',()=>{
  const r=room(9);
  const a=r.move({...r.init,b:[9]},-7);
  assert.deepEqual(r.guards(a).map(g=>g.cell),[2,11]);
  assert.deepEqual(r.guards(r.init).map(g=>g.cell),[2,4]);
});
