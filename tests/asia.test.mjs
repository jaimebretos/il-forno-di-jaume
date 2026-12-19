import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,readdirSync,rmSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {runInNewContext} from 'node:vm';
import {recetas,despensa,taller,weights,formula,escalar} from '../asia/site/cocina.js';
import {food,shop,neko,landscape} from '../asia/site/arte.js';
import {mundos,lecciones,total,opciones} from '../asia/site/preguntas.js';
import {progress} from '../asia/site/escuela.js';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');

test('El portal es el último rincón y anima la misma ilustración en el destino',()=>{
  const front=read('public/index.html'),portal=read('asia/site/portal.js');
  const start=front.indexOf('id="portal-asia"');
  assert.ok(start>front.indexOf('</footer>'));
  const block=front.slice(start,front.indexOf('</section>',start));
  assert.equal((block.match(/https:\/\/asia\.fornodijaume\.com\/#portal/g)||[]).length,2);
  assert.match(block,/portal-asia\.svg/);
  const gate=read('public/rincones/portal-asia.svg');
  for(const [,id] of portal.matchAll(/(?:\bmove\('|querySelector\('#)([\w-]+)'/g)){
    assert.ok((gate+read('asia/site/index.html')).includes('id="'+id+'"'),id);
  }
  assert.match(portal,/prefers-reduced-motion/);
  assert.match(portal,/Escape/);
  assert.match(portal,/6620,0/);
});

test('El movimiento reducido omite el viaje y no atrapa el foco al entrar',()=>{
  const scene={hidden:true,querySelector:()=>({animate:()=>assert.fail('Animación inesperada')})};
  let destination,focused=false;
  const main={focus:()=>{focused=true}};
  runInNewContext(read('asia/site/portal.js'),{
    location:{hash:'#portal',pathname:'/',search:''},
    history:{replaceState:(_data,_title,path)=>{destination=path}},
    document:{querySelector:s=>s==='#portal'?scene:main},
    window:{addEventListener(){}},
    matchMedia:query=>({matches:query==='(prefers-reduced-motion: reduce)'})
  });
  assert.equal(scene.hidden,true);
  assert.equal(focused,true);
  assert.equal(destination,'/#inicio');
});

test('El sitio independiente incluye el juego y resuelve las importaciones sin API',()=>{
  const script=fileURLToPath(new URL('../asia/preparar.mjs',import.meta.url));
  const folder=execFileSync(process.execPath,[script],{encoding:'utf8'}).trim();
  try{
    const files=readdirSync(folder);
    const html=readFileSync(folder+'/index.html','utf8');
    assert.ok(html.includes(read('public/rincones/portal-asia.svg')));
    assert.ok(files.includes('estanteria.css'));
    for(const f of files.filter(x=>x.endsWith('.js')||x.endsWith('.html'))){
      const src=readFileSync(folder+'/'+f,'utf8');
      assert.doesNotMatch(src,/\/api\/|supabase\.co|\/patata\//);
      for(const [,path] of src.matchAll(/(?:from |src=|href=)['"]\.\/([\w.-]+)/g))assert.ok(files.includes(path),path);
    }
    const ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(new Set(ids).size,ids.length);
    for(const m of (shop()+neko()+mundos.map((_,n)=>landscape(n)).join('')).matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(m[1]));
  }finally{rmSync(folder,{recursive:true})}
});

test('Las fichas, el taller y la despensa enlazan a platos que existen',()=>{
  const ids=new Set(recetas.map(r=>r.id));
  assert.equal(ids.size,24);
  assert.equal(despensa.length,24);
  assert.equal(taller.length,12);
  assert.equal(new Set(recetas.map(r=>food(r.art))).size,ids.size);
  assert.equal(recetas.filter(r=>r.type==='Guisos').length,6);
  for(const r of recetas){
    assert.ok(ids.has(r.next)&&r.steps.length>=3&&r.time>0);
    assert.ok(r.ingredients.every(([q,u,label])=>Number.isFinite(q)&&q>0&&u&&label));
    assert.doesNotMatch(food(r.art),/undefined/);
    const samples=escalar(r.ingredients,1);
    assert.deepEqual(escalar(r.ingredients,2),r.ingredients);
    assert.equal(samples[0][0]*2,r.ingredients[0][0]);
    assert.equal(escalar(r.ingredients,10)[0][0],5*r.ingredients[0][0]);
  }
  for(const card of [...despensa,...taller])assert.ok(ids.has(card.at(-1)));
  for(const n of [0,1.3,11,NaN])assert.throws(()=>escalar([],n),RangeError);
});

test('El laboratorio parte de arroz crudo, coincide con las recetas y limita las entradas',()=>{
  for(const r of recetas.filter(r=>Object.hasOwn(weights,r.id))){
    for(const n of [1,2,3,10]){
      const [[g],[agua],...aliño]=escalar(r.ingredients,n);
      const values=formula(r.id,g);
      assert.equal(values.agua,agua);
      if(r.id==='sushi')assert.deepEqual(Object.values(values).slice(1),aliño.map(row=>row[0]));
    }
  }
  assert.deepEqual(formula('sushi',160),{agua:200,vinagre:32,azucar:13,sal:3.2});
  assert.equal(formula('congee',50).agua,450);
  assert.equal(formula('jazmin',1000).agua,1500);
  for(const n of [-1,0,49,1001,NaN,Infinity,'160',100.1])assert.equal(formula('sushi',n),null);
  for(const id of ['pasta','__proto__','toString'])assert.equal(formula(id,120),null);
});

test('Ocho etapas de tres sellos. Preguntas distintas, con explicación y receta',()=>{
  const unique=new Set();
  assert.equal(lecciones.length,mundos.length*3);
  assert.equal(total,96);
  assert.ok(total<=100);
  assert.equal(mundos.length,8);
  assert.equal(new Set(mundos.map((_,n)=>landscape(n))).size,8);
  for(const [i] of mundos.entries())assert.doesNotMatch(landscape(i),/undefined|NaN/);
  const old=progress({hits:Array.from({length:48},(_,i)=>Math.floor(i/4)+'-'+(i%4))});
  assert.equal(old.hits.size,48);
  assert.equal(old.next().index,12);
  for(const [name,id,...items] of lecciones){
    assert.ok(name&&recetas.some(r=>r.id===id));
    assert.equal(items.length,4);
    for(const q of items){
      assert.ok(q.length===5&&q.every(s=>s.trim()));
      assert.equal(new Set(q.slice(1,4)).size,3);
      assert.deepEqual(opciones().sort(),[1,2,3]);
      unique.add(q[0]);
    }
  }
  assert.equal(unique.size,total);
});

test('El repaso elimina fallos resueltos, conserva sellos y descarta datos extraños',()=>{
  const p=progress({hits:['-2','0-0','0-0','13-6'],review:42});
  assert.equal(p.hits.size,1);
  assert.equal(p.review.size,0);
  p.score('0-1',false);p.score('0-1',false);
  assert.equal(p.review.size,1);
  assert.equal(p.next().index,0);
  for(let i=1;i<4;i++)p.score('0-'+i,true);
  assert.equal(p.review.size,0);
  p.score('0-0',false);
  assert.equal(p.next().index,1);
  const reload=progress({hits:[...p.hits],review:[...p.review]});
  assert.deepEqual([...reload.review],['0-0']);
  for(let i=0;i<lecciones.length;i++)for(let j=0;j<4;j++)reload.score(i+'-'+j,true);
  assert.equal(reload.hits.size,total);
  assert.equal(reload.review.size,0);
  assert.equal(reload.next(),undefined);
});
