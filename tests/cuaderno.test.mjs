import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generar,versionar} from '../scripts/cuaderno.mjs';
import {recipes} from '../public/bottega/recetas-publicas.js';
import {capitulos,capituloDe,ordenar} from '../public/bottega/capitulos.js';
import {sueltas} from '../public/ediciones/recetas-sueltas.js';
import {vista} from '../public/bottega/edicion.js';
import {library,byId,revision} from '../public/bottega/biblioteca-data.js';
import {find,findRecipes,duration,origin} from '../public/bottega/indexer.js';
import {recetas} from '../asia/site/cocina.js';
import {regalos} from '../asia/site/puestos.js';
import {normalizar,visible} from '../asia/site/festival-reglas.js';

const read=path=>readFileSync(new URL('../public/'+path,import.meta.url),'utf8');
const index=read('bottega/recetas-publicas.js');
const ids=items=>items.map(r=>r.id);

test('El índice se regenera byte a byte desde las fuentes y solo contiene metadatos públicos',()=>{
  assert.equal(generar(),index,'Ejecuta npm run prepare y guarda el índice');
  const entrada=read('bottega/index.html');
  assert.equal(versionar(entrada,{'recetas-publicas.js':index,'recetas-sueltas.js':read('ediciones/recetas-sueltas.js')}),
    entrada,'Ejecuta npm run prepare y guarda bottega/index.html');
  const local=library.filter(e=>e.group==='ricettario' && e.state==='published');
  const publicas=recetas.filter(r=>visible(normalizar(),r));
  assert.deepEqual(ids(local),['REC-01','REC-02','REC-05']);
  assert.ok(local.every(e=>!e.confirmed&&revision(e)==='Revisada técnicamente'));
  assert.equal(revision({}),'Pendiente de confirmar');
  assert.equal(revision({confirmed:true,reviewed:true}),'');
  assert.equal(publicas.length,22);
  assert.deepEqual(recipes.filter(r=>!r.cromo&&!sueltas.some(p=>p.id===r.id)),[
    ...local.map(({id,title,tags})=>({
      source:'italia',id,title,tags,minutes:{'REC-01':1440,'REC-02':2880,'REC-05':12}[id],
      url:'/bottega/#'+id
    })),
    ...publicas.map(({id,name,type,place,time})=>({
      source:'asia',id,title:name,tags:[type,place],minutes:time,url:'https://asia.fornodijaume.com/#receta/'+id
    }))
  ]);
  assert.equal(new Set(recipes.map(r=>r.url)).size,recipes.length);
  for(const id of ['REC-03','REC-04']){
    assert.equal(byId.get(id).group,'ensayos');
    assert.equal(byId.get(id).state,'lab');
    assert.deepEqual(findRecipes({query:id}),[]);
  }
});

test('Un premio de Asia no figura en el HTML, los datos ni los dos buscadores del Forno',()=>{
  const publicacion=[read('index.html'),read('bottega/index.html'),index].join('\n');
  for(const r of regalos){
    assert.ok(!publicacion.includes(r.name));
    assert.ok(!publicacion.includes('#receta/'+r.id));
    assert.deepEqual(find(r.name),[]);
    assert.deepEqual(findRecipes({query:r.name}),[]);
    assert.ok(!find(r.id).some(f=>f.id===r.id));
  }
});

test('Las búsquedas combinan palabras sin tildes, etiquetas, cocina y tiempo conocido',()=>{
  for(const [query,id] of [['SÚSHI','sushi'],['48 h','REC-02'],['contemporanea','REC-02'],
    ['japon kare','kare'],['banh mi','banh'],['65 min','sushi']]){
    assert.deepEqual(ids(findRecipes({query})),[id]);
    assert.equal(find(query).filter(e=>e.id===id).length,1);
  }
  assert.deepEqual(findRecipes({query:'sushi',kitchen:'italia'}),[]);
  assert.deepEqual(findRecipes({query:'sushi',time:'60'}),[]);
  assert.deepEqual(ids(findRecipes({query:'sushi',kitchen:'asia',time:'long'})),['sushi']);
  assert.deepEqual(findRecipes({time:'unknown'}),recipes.filter(r=>r.minutes==null));
  assert.equal(duration(undefined),'Sin tiempo indicado');
  assert.equal(duration(2880),'48 h');
  assert.equal(duration(285),'4 h 45 min');
  assert.ok(!ids(findRecipes({query:'45 min'})).includes('mango'));
  for(const time of ['30','60','long']){
    const results=findRecipes({time});
    assert.ok(results.length && results.every(r=>time==='long'?r.minutes>60:r.minutes<=Number(time)));
  }
});

test('Cada receta entra en un capítulo y el orden no depende de cómo se escribió la lista',()=>{
  const familias=capitulos.flatMap(c=>c.familias);
  assert.equal(new Set(familias).size,familias.length);
  assert.ok(recipes.every(capituloDe));
  assert.deepEqual(ids(ordenar([...recipes].reverse())),ids(findRecipes()));
  const posiciones=findRecipes().map(r=>capitulos.indexOf(capituloDe(r)));
  assert.deepEqual(posiciones,[...posiciones].sort((a,b)=>a-b));
  const china=findRecipes({kitchen:'china'});
  for(const id of ['congee','bao','M01-15'])assert.ok(ids(china).includes(id));
  assert.ok(china.every(r=>origin(r)==='China'));
  assert.ok(ids(findRecipes({kitchen:'asia'})).includes('M01-15'));
});

test('Una receta suelta se genera, se coloca y se lee. Las incompletas se rechazan',()=>{
  const receta={id:'ficha-de-prueba',source:'italia',title:'Tiramisú de prueba',minutes:260,raciones:'6 personas',
    tags:['Dulces','café'],ingredientes:['250 g de mascarpone'],pasos:['Monta las claras.'],clave:'Crema firme.'};
  const linea=generar([receta]).split('\n').find(l=>l.includes('"ficha-de-prueba"'));
  const ficha=JSON.parse(linea.trim().replace(/,$/,''));
  assert.equal(ficha.url,'/bottega/#quaderno/ficha-de-prueba');
  const lista=ids(ordenar([ficha,...recipes])), lugar=id=>lista.indexOf(id);
  assert.ok(lugar('M01-29')<lugar(receta.id)&&lugar(receta.id)<lugar('turon'));
  const html=vista(receta.id,receta);
  for(const texto of ['Tiramisú','Italia · Dulces','4 h 20 min','250 g de mascarpone','Monta las claras.','Crema firme.'])
    assert.ok(html.includes(texto),texto);
  assert.ok(!html.includes('undefined'));
  for(const [cambio,error] of [[{tags:['Postres']},/no tiene capítulo/],[{source:'peru'},/Cocina desconocida/],
    [{id:'Mi receta'},/Identificador/],[{pasos:[]},/Faltan/],[{source:'asia',tags:['Dulces']},/país/],[{minutes:'60'},/Duración/]])
    assert.throws(()=>generar([{...receta,...cambio}]),error);
  assert.throws(()=>generar([receta,receta]),/repetido/);
});
