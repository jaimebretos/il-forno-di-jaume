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

import {crearSonido} from '../asia/site/farol-sonido.js';
test('El sonido espera al contexto, se recupera tras una interrupción y respeta el silencio',async()=>{
  let state='suspended',fail=false,created=0,stopped=0,stored,visibility;
  const button={setAttribute(){}};
  const view={
    navigator:{audioSession:{type:'auto'}},
    document:{addEventListener(_,fn){visibility=fn}},
    localStorage:{getItem(){return stored},setItem(_,v){stored=v}},
    AudioContext:class{
      currentTime=0;
      get state(){return state}
      async resume(){if(fail)throw Error();state='running'}
      async suspend(){state='suspended'}
      createGain(){return {connect(){},gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}}}}
      createOscillator(){return {frequency:{},connect(){},disconnect(){},start(){created++},stop(at){if(!at)stopped++}}}
    }
  };
  const play=crearSonido(view,button);
  await play([440]);assert.equal(created,0);
  button.onclick();await new Promise(r=>setImmediate(r));assert.equal(created,3);
  assert.equal(view.navigator.audioSession.type,'playback');
  view.document.hidden=true;visibility();assert.equal(stopped,3);
  view.document.hidden=false;state='interrupted';await play([330]);assert.equal(created,4);
  state='suspended';fail=true;await play([220]);assert.equal(button.textContent,'Reintentar sonido');
  fail=false;button.onclick();button.onclick();await new Promise(r=>setImmediate(r));
  assert.equal(created,4);assert.equal(stored,'0');
});
