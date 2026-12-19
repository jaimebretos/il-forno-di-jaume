import {library,groups,spaces,owner,terms} from './biblioteca-data.js';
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
  return records.filter(({index})=>bits.every(bit=>index.includes(bit)))
    .sort((a,b)=>score(b)-score(a)).map(r=>r.item)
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
