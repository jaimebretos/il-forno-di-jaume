// Adaptadores de las fuentes editoriales. Nada de asia/site se importa en el navegador del Forno.
import {writeFile} from 'node:fs/promises';
import {library,protocols} from '../public/bottega/biblioteca-data.js';
import {recetas} from '../asia/site/cocina.js';
import {regalos} from '../asia/site/puestos.js';
import {normalizar,visible} from '../asia/site/festival-reglas.js';

import {platos} from '../public/ediciones/recetas-01.js';
import {mesas} from '../public/ediciones/mesas.js';

function edicion({source,id,title,tags,minutes,cromo}){
  const mesa=mesas.find(m=>m.cromo===cromo);
  if(!mesa||!/^M01-\d{2}$/.test(id))throw Error('Mesa o receta desconocida '+id);
  return {...ficha(source,id,title,[...tags,mesa.nombre,mesa.tema,cromo],minutes,
    '/bottega/#quaderno/'+id),cromo};
}

const salida=new URL('../public/bottega/recetas-publicas.js',import.meta.url);
const visitaNueva=normalizar();
const reservadas=new Set(regalos.map(r=>r.id));

function ficha(source,id,title,tags,minutes,url){
  if(![title,...tags].every(s=>typeof s==='string' && s.trim() && !/[<>\n\r]/.test(s)))
    throw Error('Metadatos incompletos en '+source);
  if(minutes!=null && (!Number.isSafeInteger(minutes)||minutes<=0))
    throw Error('Duración incorrecta en '+source);
  return {source,id,title,tags,...(minutes==null?{}:{minutes}),url};
}

function italia(){
  return library.filter(e=>e.group==='ricettario' && e.state==='published').map(e=>{
    if(!/^REC-\d+$/.test(e.id))throw Error('Identificador del Ricettario no admitido');
    const p=protocols[e.id];
    const minutes=p && (p.roomHours+p.coldHours)*60;
    return ficha('italia',e.id,e.title,e.tags,minutes,'/bottega/#'+e.id);
  });
}

function asia(){
  return recetas.filter(r=>!reservadas.has(r.id) && !r.unlock && visible(visitaNueva,r)).map(r=>{
    if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(r.id))throw Error('Identificador de Asia no admitido');
    return ficha('asia',r.id,r.name,[r.type,r.place],r.time,'https://asia.fornodijaume.com/#receta/'+r.id);
  });
}

export function generar(){
  const listado=[...italia(),...asia(),...platos.map(edicion)];
  const claves=new Set(listado.map(r=>r.source+':'+r.id));
  if(claves.size!==listado.length || new Set(listado.map(r=>r.url)).size!==listado.length)
    throw Error('Ficha o destino repetido en el Cuaderno');
  return '// Generado con npm run prepare. Edita el catálogo de origen.\nexport const recipes=[\n'+
    listado.map(r=>'  '+JSON.stringify(r)).join(',\n')+'\n];\n';
}

if(import.meta.main)await writeFile(salida,generar());
