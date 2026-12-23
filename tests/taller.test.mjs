import test from 'node:test';
import assert from 'node:assert/strict';
import {model,mesh,stl,scad} from '../public/bottega/indicador.js';
import {fromHash,drawing} from '../public/bottega/officina.js';
import {taller,elegirEnsayo} from '../public/bottega/taller.js';
import {library,byId,spaces} from '../public/bottega/biblioteca-data.js';

test('La altura fija del recipiente no se multiplica al fermentar',()=>{
  const base=model();
  assert.deepEqual([base.inicio,base.meta,base.width,base.depth,base.height],[35,50,40,22,60]);
  const m=fromHash('6-32-100');
  assert.deepEqual([m.inicio,m.meta,m.height],[38,70,80]);
  assert.match(drawing(m,true),/>38 mm</);
  assert.match(drawing(m,true),/>70 mm</);
  assert.match(scad(m),/subida = 100;/);
  assert.match(stl(m),/^solid CAD_01/);
  assert.equal(fromHash('2-31-77').meta,56.87)
});

test('El taller rechaza medidas imposibles y recupera enlaces inválidos sin interpolar texto',()=>{
  for(const params of [{masa:0},{masa:66},{fondo:21},{subida:NaN},{subida:49},{subida:101},{fondo:1.5}]){
    assert.throws(()=>model({...model(),...params}),RangeError)
  }
  for(const input of ['4-20-10','foo','5--3-50','<svg>','21-30-60'])assert.deepEqual(fromHash(input),model())
});

function verify(m){
  // Cada arista de una malla cerrada tiene dos caras con orientaciones opuestas.
  const edges=new Set(),triangles=mesh(m);
  let volume=0;
  for(const [a,b,c] of triangles){
    for(const [p,q] of [[a,b],[b,c],[c,a]]){
      const edge=p+'>'+q;
      assert.notEqual(p.join(),q.join());
      assert.ok(!edges.has(edge));edges.add(edge)
    }
    const vx=b.map((x,i)=>x-a[i]),vy=c.map((x,i)=>x-a[i]);
    const n=[0,1,2].map(i=>vx[(i+1)%3]*vy[(i+2)%3]-vx[(i+2)%3]*vy[(i+1)%3]);
    assert.ok(Math.hypot(...n)>1e-6);
    volume+=n.reduce((acc,v,i)=>acc+a[i]*v,0)/6
  }
  for(const edge of edges)assert.ok(edges.has(edge.split('>').reverse().join('>')));
  // Base + fuste + dos puntas trapezoidales.
  const area=40*5+12*(m.height-5)+2*(13*8+6*(8+1.2)/2);
  assert.ok(Math.abs(volume-area*m.depth)<1e-6);
  assert.equal(triangles.length,76)
}
test('STL cerrado, orientación exterior y volumen del perfil en los extremos y en medidas intermedias',()=>{
  for(const fondo of [0,5,20])for(const masa of [20,30,53,65])for(const subida of [50,77,100]){
    verify(model({fondo,masa,subida}))
  }
});
test('Las fichas técnicas y las capas del anexo comparten destinos válidos',()=>{
  assert.equal(spaces.ingegnere.n,'04');
  const design=byId.get('CAD-01');
  assert.ok(design.links.includes('OFF-03')&&design.links.includes('LAB-2.3'));
  assert.equal(design.design.generator,'nivel');
  assert.equal(design.design.duration,null);
  const pilots=library.filter(e=>e.modeloIngenieria);
  assert.ok(pilots.length>=3);
  for(const e of pilots){
    assert.ok(e.enLaMesa&&e.mecanismo.length&&e.modeloIngenieria.steps.length);
    assert.ok(e.links.includes(e.modeloIngenieria.tool));
    assert.equal(byId.get(e.modeloIngenieria.tool.split('/')[0]).group,'herramientas')
  }
});

test('El Taller distingue el prototipo, los bocetos y las fórmulas sin confirmar',()=>{
  const html=taller(()=>''),receta=byId.get('REC-02'),pieza=byId.get('CAD-01');
  assert.ok(receta.links.includes('CAD-01')&&pieza.links.includes(receta.id));
  assert.ok(!receta.confirmed);
  assert.match(html,/REC-02 · Revisada técnicamente/);
  assert.equal(pieza.state,'prototype');
  assert.equal(byId.get('CAD-02').state,'soon');
  assert.match(html,/CAD-02 · Boceto sin archivo/);
  for(const id of ['REC-03','REC-04']){
    assert.equal(byId.get(id).state,'lab');
    assert.ok(html.includes(id+' · Fórmula en pruebas'));
  }
});

test('El selector de mediciones conserva exactamente los identificadores de los ensayos',()=>{
  const pruebas=library.filter(e=>e.group==='ensayos');
  const select=elegirEnsayo(pruebas);
  assert.deepEqual([...select.matchAll(/href="#([^"]+)\/medir"/g)].map(m=>m[1]),pruebas.map(e=>e.id));
});
