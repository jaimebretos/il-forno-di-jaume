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
  'UURRULULUWUDDRDRRRRRUUU',
  'LLULLDLLUUUWURUULRDRRURRR',
  'RRRRRUULULLDLURURRUURRLLDLLULL',
  'UURRURUUDLLUUDULRDDRRDLRLDDRRDURUUUWLLUURRR',
  'UUUUUURDLDDDDRRRUWUURURULRRDDDDDD',
  'UUDRRRULUURWRUURRDDLDDRDDUULUULLLUULL',
  'LLULLDLLUURRRRUUULLUDRRURR',
  'LULRRRURURRUUUDLLLDDLLLUUU',
  'UUUUUURDDRRDDRDDRRUULLLRRRUUUU',
];
const {room,levels,dirs}=prison();
assert.equal(paths.length,levels.length);
paths.forEach((path,id)=>test('Fuga con porción · '+levels[id][0],()=>{
  const r=room(id);
  assert.equal(r.map.length,49);
  for(const route of r.routes){
    route.forEach((cell,j)=>{
      const next=route[(j+1)%route.length];
      assert.ok(r.valid(cell,next)&&dirs.includes(next-cell));
    });
  }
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
