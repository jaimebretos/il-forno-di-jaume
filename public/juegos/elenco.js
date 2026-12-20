import {actor} from './compania.js';
import {personajes} from './reparto.js';
import {reparto} from './basilico.js';
import {abuela} from './abuela.js';
import {corredores} from '../vicolo/corredores.js';
import {guiones} from './guiones.js';
import {vector} from './vector.js';

// Identidades independientes de la posición en el menú, el título y el vestuario.
const fichas=[
  ['ciro','vicolo','El diez del barrio','#59c4ee','Ciro'],
  ['babbo','navidad','Repartidor de medianoche','#ff6756','Babbo Natale'],
  ['basilico','doomsday','Guardián del horno','#55ffab','Il Basilico'],
  ['nonna','nonna','Maestra de la masa','#63da9a','Nonna'],
  ['jaume','maledizione','Cazafantasmas','#ff7055'],
  ['lava','vesuvio','Salamandra del cráter','#ffcb40'],
  ['lola','premio','Piloto del puerto','#ff6556'],
  ['pipo','jurassic','Catador del Cretácico','#ff9640'],
  ['bruno','golpe','Inspector de quesos','#74f3cd'],
  ['bianca','amore','Mozzarella enamorada','#ff7897'],
  ['olio','houston','Explorador lunar','#ffb347'],
  ['txiki','encierro','Pastor de masas','#ee4539'],
  ['mora','porcion','Chef de los bordes','#ffc859'],
  ['tic','ayer','Relojero de guardia','#f3ab53'],
  ['pep','radio','DJ del obrador','#52e5d6'],
  ['fiamma','sombra','Maga de las sombras','#f5b74c'],
  ['ada','juicio','Jueza de la piña','#ffca53'],
  ['stella','belen','Electricista de Navidad','#ed544d'],
  ['lino','fantasma','Espectador de la fila 7','#8f84f7'],
  ['enzo','mantel','Ilusionista de mesa','#ed5545'],
  ['nico','pizzaiolo','Director del primer corto','#ffbf48']
];
const frases={
  ciro:'Si me pillas, el ticket es tuyo.',
  babbo:'¿Quién ha pedido una pizza por la chimenea?',
  basilico:'¡Sin albahaca no hay universo!',
  nonna:'La masa se amasa con paciencia. ¡Y sin piña!'
};
export const elenco=Object.freeze(Object.fromEntries(fichas.map(([id,juego,rol,color,nombre])=>
  [id,Object.freeze({id,juego,rol,color,nombre:nombre??guiones[juego][0],frase:frases[id]??guiones[juego][2]})]
)));
export const protagonistas=Object.freeze(Object.fromEntries(Object.values(elenco).map(p=>[p.juego,p])));

// Encuadre común centrado, suelo en +88, sin decorado ni sombras.
export function interpretar(g,id,{t=.55,gesto=0,saludo=0,color}={}){
  if(!Object.hasOwn(elenco,id))throw new RangeError('Personaje desconocido');
  const ficha=elenco[id];
  switch(id){
    case 'ciro':{
      const correr=corredores({at:g.place,oval:g.oval,rect:g.box,shape:g.path,label:g.text,
        line:(c,w,x,y,u,v)=>g.line(x,y,u,v,c,w)},false);
      correr(0,89,1.33,true,9*t,true);
      break
    }
    case 'babbo':g.place(8,6,1.12,()=>personajes(g).babbo(t,gesto<0,gesto>0));break;
    case 'basilico':g.place(0,4,.65,()=>reparto(g,false).maestro(t,.35,gesto<0));break;
    case 'nonna':g.place(0,-29,.72,()=>abuela(g,t,gesto<0,gesto>0,color));break;
    default:actor(g,ficha.juego,t,color??ficha.color,gesto,saludo)
  }
}

// Devuelve un SVG autónomo. Puede colocarse en cualquier ficha sin cargar la sala.
export function retrato(id,opciones){
  const g=vector('-112 -112 224 224');
  interpretar(g,id,opciones);
  g.svg.removeAttribute('aria-hidden');
  g.svg.setAttribute('role','img');
  g.svg.setAttribute('aria-label',elenco[id].nombre);
  g.svg.setAttribute('data-personaje',id);
  return g.svg
}
