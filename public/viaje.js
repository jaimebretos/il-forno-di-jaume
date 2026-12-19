// Formato común para la portada, la aventura y Pages. La lista se reconstruye
// sin descargar las preguntas. Una prueba contrasta cada ID con el manifiesto.
import {catalog,restore,filmCount} from './bottega/accademia-rules.js';
const pad=n=>String(n).padStart(2,'0');
export const route=catalog({worlds:Array.from({length:10},(_,w)=>({
  chapters:Array.from({length:5},(_,c)=>({
    missions:Array.from({length:6},(_,m)=>({id:`W${pad(w+1)}-C${pad(c+1)}-M${pad(m+1)}`}))
  }))
}))});
export const places=['academy','cell','brigade','escape','ticket','memory','oven'];
const union=(a,b)=>[...new Set([...a,...b])];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);

export function normalize(raw,legacy){
  const progress=restore(route,raw,legacy);
  progress.days=progress.days.slice(-4096);
  progress.places=places.filter(p=>Array.isArray(raw?.places)&&raw.places.includes(p));
  if(progress.run||progress.done.length||progress.found.length||progress.cards.length||progress.errors.length||progress.marks.length){
    progress.places=union(progress.places,['academy']);
  }
  return progress;
}

export function doors(s){
  const ids=new Set(s.places);
  if(s.found.length)ids.add('loft');
  if(s.films.length)ids.add('cinema');
  if(s.cards.length)ids.add('album');
  return ids;
}

// Las bajas son operaciones reales en las dos listas editables. Conservamos
// los cambios remotos que una copia antigua no llegó a ver.
function edited(base,local,remote){
  if(same(base,local))return remote;
  if(same(base,remote))return local;
  const before=new Set(base),here=new Set(local),there=new Set(remote);
  return union(remote.filter(id=>!before.has(id)||here.has(id)),
    local.filter(id=>!before.has(id)||there.has(id)));
}

// Combinar tres instantáneas ya normalizadas. A igualdad de avance se respeta
// el intento más largo. El progreso es un prefijo, nunca la suma de dos cuentas.
export function merge(base,local,remote){
  const result={...remote};
  const n=local.done.length,m=remote.done.length;
  const ahead=n>m||n===m&&(local.run?.picks.length||0)>(remote.run?.picks.length||0);
  if(ahead){result.done=local.done;result.run=local.run}
  for(const name of ['days','perfect','films','found','cards','places']){
    result[name]=union(remote[name],local[name])
  }
  result.hat=local.hat||remote.hat;
  result.record=Math.max(local.record,remote.record);
  for(const name of ['errors','marks'])result[name]=edited(base[name],local[name],remote[name]);
  if(local.sound!==base.sound)result.sound=local.sound;
  if(n>m)result.arrival=local.arrival;
  else if(n===m&&base.done.length===n&&!local.arrival)result.arrival=null;
  if(!same(base.cycle,local.cycle)){
    result.cycle=same(base.cycle,remote.cycle)||base.cycle.length===filmCount
      ?local.cycle:union(remote.cycle,local.cycle);
  }
  return normalize(result);
}

export const hasProgress=s=>Boolean(s.done.length||s.run||s.places.length||s.found.length||s.films.length||s.marks.length||s.errors.length);
export const changed=(a,b)=>!same(a,b);
