import {recipes} from './recetas-publicas.js';
import {ordenar,kitchens} from './capitulos.js';
import {library,groups,spaces,owner,terms,byId} from './biblioteca-data.js';
import {flours,failures} from './lab-data.js';
import {PRESETS} from './bottega-data.js';

const clean=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const additions={
  'TOOL-01':flours.map(x=>x.name),'TOOL-02':['fermentacion calculadora temperatura agua DDT',...PRESETS.map(p=>p.name)],
  'TOOL-04':failures.map(x=>x.slice(1,5)), 'TOOL-03':'horno grafica calor'
};
let records;
function record(item){
  const title=clean(item.id+' '+item.title);
  const index=clean(JSON.stringify([Object.values(item),groups[item.group],spaces[owner(item.group)].title,additions[item.id]]));
  return {item,id:clean(item.id),title,index}
}
export function find(query){
  const q=clean(query),bits=q.split(' ');
  if(!q)return [];
  records??=library.map(record);
  const score=({item,title,id})=>id===q?4:
    (q==='ddt'||q==='temperatura del agua')&&item.id==='TOOL-02'?3:title.includes(q)?2:0;
  const local=records.filter(({index})=>bits.every(bit=>index.includes(bit)))
    .sort((a,b)=>score(b)-score(a)).map(r=>r.item);
  // El Ricettario ya está en library. Incorporar solo las demás fichas.
  return local.concat(findRecipes({query}).filter(r=>!byId.has(r.id)));
}

const dictionary=new Map(terms.flatMap(t=>t.words.map(w=>[w.toLowerCase(),t.id])));
const pattern=new RegExp('(^|[^a-záéíóúñ0-9])(W\\s*\\d{3}|'+[...dictionary.keys()].sort((a,b)=>b.length-a.length).join('|')+')(?![a-záéíóúñ]|/\\()','gi');
// Solo se procesa texto editorial del catálogo. Los campos del lector nunca se
// interpolan en HTML. En cada párrafo se enlaza la primera aparición del término.
export function annotate(text){
  const used=new Set();
  return text.replace(pattern,(match,prefix,word)=>{
    const id=dictionary.get(/^W\s*\d/i.test(word)?'w':word.toLowerCase());
    if(used.has(id))return match;
    used.add(id);
    return `${prefix}<button type="button" class="word" data-term="${id}" aria-haspopup="dialog">${word}</button>`
  })
}

// El Cuaderno solo indexa metadatos de recetas. Las lecturas, guías y pruebas
// siguen en la biblioteca, cada una con su grupo y su enlace de siempre.
export {kitchens};
// Asia indica el país en su segunda etiqueta. El resto lleva el de su cocina.
export const origin=({source,tags})=>source==='asia'?tags[1]:kitchens[source];
// China es también Asia. Cada receta aparece en los dos filtros, venga de donde venga.
const enCocina=(kitchen,recipe)=>kitchen===recipe.source || kitchens[kitchen]===origin(recipe) ||
  (kitchen==='asia'&&recipe.source==='china');
export const times={
  '30':['Hasta 30 min',m=>m<=30],
  '60':['Hasta 1 hora',m=>m<=60],
  long:['Más de 1 hora',m=>m>60],
  unknown:['Sin tiempo indicado',m=>m==null]
};
export function duration(minutes){
  if(minutes==null)return 'Sin tiempo indicado';
  const h=Math.floor(minutes/60), m=minutes%60;
  return [h&&h+' h',m&&m+' min'].filter(Boolean).join(' ');
}
const recipeIndex=ordenar(recipes).map(recipe=>{
  const {source,id,title,tags,minutes}=recipe;
  const text=[id,title,...tags,kitchens[source]];
  // Solo horas exactas y minutos totales. Así «45 min» no encuentra las de 4 h 45 min.
  if(minutes!=null)text.push(minutes%60?'':duration(minutes),minutes+' min');
  return {recipe,text:clean(text.join(' '))};
});
export function findRecipes({query='',kitchen='',time=''}={}){
  const term=clean(query), words=term.split(' ');
  const codigo=/^(m\d+|s\d+) \d{2}$/.test(term);
  return recipeIndex.filter(({recipe,text})=>
    (!kitchen||enCocina(kitchen,recipe)) &&
    (!time||Object.hasOwn(times,time)&&times[time][1](recipe.minutes)) &&
    (!codigo||[recipe.id,recipe.cromo].some(id=>id&&clean(id)===term)) &&
    words.every(word=>text.includes(word))
  ).map(row=>row.recipe);
}
