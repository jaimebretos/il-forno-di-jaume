// Solo se carga al abrir el índice de mesas o una receta. Todo el texto procede
// de la edición local. Nunca se interpola el hash ni una búsqueda del lector.
import {platos} from '../ediciones/recetas-01.js';
import {sueltas} from '../ediciones/recetas-sueltas.js';
import {mesas} from '../ediciones/mesas.js';
import {capituloDe} from './capitulos.js';
import {origin,duration} from './indexer.js';

const fichas=new Map([...platos,...sueltas].map(p=>[p.id,p]));
const portada='mesas-01';
export function titulo(id){
  return id===portada?'Diez mesas, tres cocinas':fichas.get(id)?.title;
}
function anfitrion(m){
  return `<header><img src="${m.imagen}" width="88" height="88" alt="">
    <div><small>${m.nombre} · ${m.cromo}</small><h2>${m.tema}</h2></div></header>`;
}
function enlaces(m,actual){
  return platos.filter(p=>p.cromo===m.cromo&&p!==actual).map(p=>
    `<a href="#quaderno/${p.id}"><span><small>${origin(p)} · ${duration(p.minutes)}</small>${p.title}</span><b aria-hidden="true">→</b></a>`).join('');
}
const volver='<a class="volver-recetas" href="#quaderno">← Volver al Cuaderno</a>';
export function vista(id,p=fichas.get(id)){
  if(id===portada)return `<section class="edicion">${volver}
    <small>Edición 01 · Italia, Francia y China</small><h1>${titulo(id)}</h1>
    <p>Un ingrediente o un gesto une los tres platos de cada mesa. Elige por dónde empezar.</p>
    <div class="mesas">${mesas.map(m=>`<article>${anfitrion(m)}${enlaces(m)}</article>`).join('')}</div>
    ${volver}</section>`;
  if(!p)return '';
  const m=mesas.find(m=>m.cromo===p.cromo);
  return `<article class="edicion">${volver}
    <small>${origin(p)} · ${capituloDe(p).titulo}${m?' · '+p.id:''}</small><h1>${p.title}</h1>
    <p>${p.raciones} · ${p.minutes==null?duration():duration(p.minutes)+' en total, aprox.'}</p>
    <div class="elaboracion">
      <section><h2>Ingredientes</h2>${p.ingredientes.map(i=>`<label><input type="checkbox">${i}</label>`).join('')}</section>
      <section><h2>Paso a paso</h2><ol>${p.pasos.map(paso=>`<li>${paso}</li>`).join('')}</ol>
        <aside><strong>${m?'La pista de '+m.nombre:'El punto'}</strong> ${p.clave}</aside></section>
    </div>
    ${m?`<div class="mesas"><section>${anfitrion(m)}${enlaces(m,p)}
      <a href="#quaderno/${portada}">Ver las diez mesas <b aria-hidden="true">→</b></a></section></div>`:''}
    ${volver}</article>`;
}
