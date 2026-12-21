import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generar} from '../scripts/cuaderno.mjs';
import {recipes} from '../public/bottega/recetas-publicas.js';
import {library,byId} from '../public/bottega/biblioteca-data.js';
import {find,findRecipes,duration} from '../public/bottega/indexer.js';
import {recetas} from '../asia/site/cocina.js';
import {regalos} from '../asia/site/puestos.js';
import {normalizar,visible} from '../asia/site/festival-reglas.js';

const read=path=>readFileSync(new URL('../public/'+path,import.meta.url),'utf8');
const index=read('bottega/recetas-publicas.js');
const ids=items=>items.map(r=>r.id);

test('El índice se regenera byte a byte desde las fuentes y solo contiene metadatos públicos',()=>{
  assert.equal(generar(),index,'Ejecuta npm run prepare y guarda el índice');
  const local=library.filter(e=>e.group==='ricettario' && e.state==='published');
  const publicas=recetas.filter(r=>visible(normalizar(),r));
  assert.deepEqual(ids(local),['REC-01','REC-02','REC-05']);
  assert.ok(local.every(e=>!e.confirmed));
  assert.equal(publicas.length,22);
  assert.deepEqual(recipes.filter(r=>!r.cromo),[
    ...local.map(({id,title,tags})=>({
      source:'italia',id,title,tags,...(id==='REC-05'?{}:{minutes:id==='REC-01'?1440:2880}),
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
  assert.deepEqual(ids(findRecipes({time:'unknown'})),['REC-05']);
  assert.equal(duration(undefined),'Sin tiempo indicado');
  assert.equal(duration(2880),'48 h');
  for(const time of ['30','60','long']){
    const results=findRecipes({time});
    assert.ok(results.length && results.every(r=>time==='long'?r.minutes>60:r.minutes<=Number(time)));
  }
});
