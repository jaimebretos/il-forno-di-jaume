import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {start,solved,move,count} from '../asia/site/farol-reglas.js';
import {festival} from '../asia/site/festival.js';

test('Las cinco habitaciones admiten solución desde todos sus estados alcanzables',()=>{
  for(let i=0;i<5;i++){
    const all=new Map(),queue=[start[i]],wins=[];
    while(queue.length){
      const s=queue.shift(),k=s.join('');
      if(all.has(k))continue;
      const next=Array.from({length:[4,3,3,3,4][i]},(_,m)=>move(i,s,m));
      all.set(k,next.map(x=>x.join('')));queue.push(...next);
      if(solved(i,s))wins.push(k);
    }
    assert.equal(all.size,[6,8,27,27,16][i]);
    assert.equal(wins.length,[1,1,2,1,1][i]);
    assert.equal(solved(i,start[i]),false);
    const good=new Set(wins);
    while(good.size!==all.size){
      const old=new Set(good);
      for(const [k,v] of all)if(v.some(m=>old.has(m)))good.add(k);
      assert.ok(good.size>old.size);
    }
  }
  assert.deepEqual(count(start[4]),[3,0]);
});
test('La prisión es accesible desde el festival sin desbloquear, y puede volver',()=>{
  assert.match(festival(),/href="\.\/farol\.html"/);
  const html=readFileSync(new URL('../asia/site/farol.html',import.meta.url),'utf8');
  assert.match(html,/href="\.\/#festival"/);
  assert.match(html,/src="\.\/farol\.js"/);
});
