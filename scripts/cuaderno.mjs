// Adaptadores de las fuentes editoriales. Nada de asia/site se importa en el navegador del Forno.
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {library,protocols} from '../public/bottega/biblioteca-data.js';
import {recetas} from '../asia/site/cocina.js';
import {regalos} from '../asia/site/puestos.js';
import {normalizar,visible} from '../asia/site/festival-reglas.js';

import {platos} from '../public/ediciones/recetas-01.js';
import {mesas} from '../public/ediciones/mesas.js';
import {sueltas} from '../public/ediciones/recetas-sueltas.js';
import {capituloDe,kitchens} from '../public/bottega/capitulos.js';

function edicion({source,id,title,tags,minutes,cromo}){
  const mesa=mesas.find(m=>m.cromo===cromo);
  if(!mesa||!/^M01-\d{2}$/.test(id))throw Error('Mesa o receta desconocida '+id);
  return {...ficha(source,id,title,[...tags,mesa.nombre,mesa.tema,cromo],minutes,
    '/bottega/#quaderno/'+id),cromo};
}

// Una receta suelta incompleta se detiene aquí, antes de llegar a la web.
function suelta(p){
  const {source,id,title,tags,minutes}=p;
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)||id.startsWith('mesas-'))
    throw Error('Identificador no admitido en recetas-sueltas.js: '+id);
  if(!Object.hasOwn(kitchens,source))throw Error('Cocina desconocida en '+id+': '+source);
  if(source==='asia'&&!tags?.[1])throw Error('Falta el país como segunda etiqueta en '+id);
  const textos=[p.raciones,p.clave,...(p.ingredientes||[]),...(p.pasos||[])];
  if(!p.ingredientes?.length||!p.pasos?.length||!textos.every(s=>typeof s==='string'&&s.trim()&&!/[<>]/.test(s)))
    throw Error('Faltan raciones, ingredientes, pasos o clave en '+id);
  return ficha(source,id,title,tags,minutes,'/bottega/#quaderno/'+id);
}

const salida=new URL('../public/bottega/recetas-publicas.js',import.meta.url);
const visitaNueva=normalizar();
const reservadas=new Set(regalos.map(r=>r.id));

function ficha(source,id,title,tags,minutes,url){
  if(![title,...tags].every(s=>typeof s==='string' && s.trim() && !/[<>\n\r]/.test(s)))
    throw Error('Metadatos incompletos en '+source+' '+id);
  if(!capituloDe({tags}))
    throw Error('La familia «'+tags[0]+'» de '+id+' no tiene capítulo. Añádela en public/bottega/capitulos.js');
  if(minutes!=null && (!Number.isSafeInteger(minutes)||minutes<=0))
    throw Error('Duración incorrecta en '+source+' '+id);
  return {source,id,title,tags,...(minutes==null?{}:{minutes}),url};
}

function italia(){
  return library.filter(e=>e.group==='ricettario' && e.state==='published').map(e=>{
    if(!/^REC-\d+$/.test(e.id))throw Error('Identificador del Ricettario no admitido');
    const p=protocols[e.id];
    const minutes=p ? (p.roomHours+p.coldHours)*60 : e.minutes;
    return ficha('italia',e.id,e.title,e.tags,minutes,'/bottega/#'+e.id);
  });
}

function asia(){
  return recetas.filter(r=>!reservadas.has(r.id) && !r.unlock && visible(visitaNueva,r)).map(r=>{
    if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(r.id))throw Error('Identificador de Asia no admitido');
    return ficha('asia',r.id,r.name,[r.type,r.place],r.time,'https://asia.fornodijaume.com/#receta/'+r.id);
  });
}

export function generar(propias=sueltas){
  const listado=[...italia(),...asia(),...platos.map(edicion),...propias.map(suelta)];
  const claves=new Set(listado.map(r=>r.source+':'+r.id));
  if(claves.size!==listado.length || new Set(listado.map(r=>r.url)).size!==listado.length)
    throw Error('Ficha o destino repetido en el Cuaderno');
  return '// Generado con npm run prepare. Edita el catálogo de origen.\nexport const recipes=[\n'+
    listado.map(r=>'  '+JSON.stringify(r)).join(',\n')+'\n];\n';
}

// Las recetas llevan en la URL una huella de su contenido. Al cambiarlas, el
// navegador pide la lista nueva aunque conserve la anterior en caché.
export function versionar(html,archivos){
  for(const [nombre,texto] of Object.entries(archivos)){
    const huella=createHash('sha256').update(texto).digest('hex').slice(0,8);
    const enlace=new RegExp('('+nombre.replaceAll('.','\\.')+'\\?v=)\\w+','g');
    if(!enlace.test(html))throw Error('Falta '+nombre+' en el mapa de importación de bottega/index.html');
    html=html.replace(enlace,'$1'+huella);
  }
  return html;
}

if(import.meta.main){
  const entrada=new URL('../public/bottega/index.html',import.meta.url);
  const indice=generar();
  await writeFile(salida,indice);
  await writeFile(entrada,versionar(await readFile(entrada,'utf8'),{
    'recetas-publicas.js':indice,
    'recetas-sueltas.js':await readFile(new URL('../public/ediciones/recetas-sueltas.js',import.meta.url),'utf8')
  }));
}
