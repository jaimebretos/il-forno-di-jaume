import test from 'node:test';
import assert from 'node:assert/strict';
import {library,byId,spaces,groups,states,owner,protocols,terms} from '../public/bottega/biblioteca-data.js';
import {KNOWLEDGE,PRESETS} from '../public/bottega/bottega-data.js';
import {failures,flours} from '../public/bottega/lab-data.js';
import {find,annotate} from '../public/bottega/indexer.js';
import {activity,calculateDough,waterTemperature,sizeBatch,thermal,ovens} from '../public/bottega/calculator.js';

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' ≠ '+b);
test('Cada ficha tiene un dueño y un destino válido para cada enlace',()=>{
  assert.equal(byId.size,library.length);
  assert.deepEqual(Object.values(spaces).flatMap(s=>s.groups).sort(),Object.keys(groups).sort());
  const ids=[...PRESETS.map(p=>p.id),...Object.keys(protocols),'ddt'];
  function check(link){
    const [key,mode]=link.split('/');
    assert.ok(byId.has(key),link);
    if(mode){
      if(key==='TOOL-04')assert.ok(failures.some(f=>f[0]===mode),link);
      else assert.ok(key==='TOOL-02'&&ids.includes(mode),link)
    }
  }
  for(const entry of library){
    assert.ok(owner(entry.group),entry.id);
    assert.ok(states[entry.state]);
    entry.links.forEach(check);
    if(['quaderno','laboratorio'].includes(owner(entry.group))){
      const other=owner(entry.group)==='laboratorio'?'quaderno':'laboratorio';
      assert.ok(entry.links.some(l=>owner(byId.get(l.split('/')[0]).group)===other),entry.id)
    }
    if(entry.group==='ricettario'){
      assert.equal(entry.state,'published');
      assert.ok(entry.steps?.length)
    }
    if(entry.state==='lab')assert.equal(owner(entry.group),'laboratorio')
  }
  flours.forEach(f=>f.to.forEach(check));
  failures.forEach(f=>f.slice(5).forEach(check));
  for(const legacy of KNOWLEDGE)assert.equal(byId.get(legacy.id).title,legacy.title)
});

test('El buscador y las ayudas apuntan a la ficha de origen',()=>{
  assert.equal(find('AUTOLISIS')[0].id,'Q-00.6');
  assert.equal(find('REC-02')[0].id,'REC-02');
  assert.equal(find('ddt')[0].id,'TOOL-02');
  assert.ok(find('se encoge').some(e=>e.id==='TOOL-04'));
  assert.ok(find('Nuvola').some(e=>e.id==='TOOL-01'));
  for(const t of terms)for(const word of t.words)assert.ok(annotate(word).includes('"'+t.id+'"'));
  const text=annotate('W280, P/L y porcentaje panadero');
  assert.equal(text.match(/data-term=/g).length,2);
  assert.ok(text.includes('>W280</button>'));
  assert.equal(annotate('k en W/(m·K)'),'k en W/(m·K)')
});

test('Las dos escalas comparten dosis, peso total y proporción de ingredientes',()=>{
  for(const [id,p] of Object.entries(protocols)){
    assert.equal(byId.get(id).group,'ricettario');
    for(const pieces of [1,4,50])for(const ferment of ['fresh','dry'])for(const hydration of [p.hydration,p.max]){
      const {result:r,protocol}=sizeBatch(p,{pieces,oil:0,ferment,hydration},true);
      assert.ok(protocol);
      close(r.ferment/r.totalFlour*100,p[ferment]);
      close(r.water/r.totalFlour*100,hydration);
      close(r.flour+r.water+r.ferment+r.salt,pieces*p.weight);
      const warm=sizeBatch(p,{pieces,oil:0,ferment,temperature:23},true);
      const cool=sizeBatch(p,{pieces,oil:0,ferment,temperature:21},true);
      assert.ok(!warm.protocol&&!cool.protocol);
      assert.ok(warm.result.ferment<r.ferment&&cool.result.ferment>r.ferment)
    }
  }
});
test('Las fórmulas originales conservan la masa con fermentos sólidos y líquidos',()=>{
  for(const base of PRESETS)for(const ferment of ['liquid','stiff','fresh','dry']){
    const r=calculateDough({...base,ferment});
    close(r.flour+r.water+r.ferment+r.salt+r.oil,base.pieces*base.weight);
    close(r.totalFlour,r.flour+r.starterFlour);
    close(r.totalWater,r.water+r.starterWater);
    close(r.totalWater/r.totalFlour,base.hydration/100)
  }
  for(const wrong of [{pieces:1.5},{weight:NaN},{temperature:31},{coldHours:0,roomHours:0},{hydration:42}]){
    assert.throws(()=>calculateDough({...PRESETS[0],...wrong}))
  }
});
test('DDT, Q₁₀ y límites de las curvas de horno',()=>{
  close(waterTemperature({target:24,room:22,flour:21,friction:5}),24);
  assert.throws(()=>waterTemperature({target:24,room:NaN,flour:21,friction:5}));
  close(activity(26)/activity(16),2);
  for(const oven of ovens)for(const key of ['core','surface']){
    close(thermal(oven,0,key),22);
    close(thermal(oven,oven.seconds/2,key),oven[key][2]);
    close(thermal(oven,oven.seconds,key),oven[key][4]);
    assert.equal(thermal(oven,oven.seconds+1,key),null)
  }
});

test('Dos rangos de harina según el horno, iguales en calculadora, recetas y comparador',async()=>{
  const {fuerzas,secreto}=await import('../public/bottega/calculator.js');
  assert.deepEqual(fuerzas.map(f=>f.w),['W 270–300','W 310–350']);
  for(const id of ['REC-01','REC-02']){
    const [,texto]=byId.get(id).sections.find(([t])=>t==='Harina');
    for(const f of fuerzas)assert.ok(texto.includes(f.w));
    assert.ok(texto.endsWith(secreto));
  }
  assert.deepEqual(flours.find(f=>f.name.includes('Nuvola Super')).w,[320,340]);
});
