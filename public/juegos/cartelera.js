import {portadaSVG} from './escenas.js';
import {animar} from './vector.js';
import {protagonistas} from './elenco.js';
import {games,titles} from './catalogo.js';
import {sesiones} from './sesiones.js';

export const generos={
  vicolo:'Carreras',navidad:'Puntería',doomsday:'Acción',nonna:'Ingenio',
  maledizione:'Acción',vesuvio:'Acción',premio:'Carreras',jurassic:'Puntería',golpe:'Ingenio',
  amore:'Puntería',houston:'Acción',encierro:'Carreras',porcion:'Ingenio',ayer:'Ritmo',
  radio:'Ritmo',sombra:'Ingenio',juicio:'Ingenio',belen:'Ingenio',fantasma:'Ingenio',
  mantel:'Ritmo',pizzaiolo:'Ingenio'
};
function node(tag,cls,copy){
  const el=document.createElement(tag);
  el.className=cls;
  if(copy)el.textContent=copy;
  if(tag==='button')el.type='button';
  return el
}
// Las filas de Patata comparten una definición por juego incluso con muchos QR.
function mini(img,id){
  img.hidden=!games.includes(id);
  img.replaceChildren();
  if(img.hidden)return;
  const ns='http://www.w3.org/2000/svg',ref='ifj-mini-'+id;
  if(!document.getElementById(ref)){
    const def=portadaSVG(id),group=document.createElementNS(ns,'g');
    group.id=ref;
    group.setAttribute('stroke-linecap','round');group.setAttribute('stroke-linejoin','round');
    group.append(...def.children);def.append(group);
    def.removeAttribute('data-escena');
    def.setAttribute('width',0);def.setAttribute('height',0);
    def.style.position='absolute';
    document.body.append(def)
  }
  const svg=document.createElementNS(ns,'svg'),use=document.createElementNS(ns,'use');
  svg.setAttribute('viewBox','0 0 360 252');svg.setAttribute('aria-hidden','true');
  use.setAttribute('href','#'+ref);use.setAttribute('width',360);use.setAttribute('height',252);
  svg.append(use);img.append(svg)
}

export function galeria(root,{choose,selected,count}={}){
  const nav=node('div','ifj-generos'),grid=node('div','ifj-peliculas');
  nav.setAttribute('role','group');nav.setAttribute('aria-label','Filtrar juegos');
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const touch=matchMedia('(hover: none)');
  const events=new AbortController();
  let active,enabled=true;
  function play(card){
    const svg=enabled&&card&&!card.hidden&&!quiet.matches&&!document.hidden
      ?card.querySelector('svg'):null;
    if(active===svg)return;
    if(active)animar(active,false);
    active=svg;
    if(active)animar(active,true)
  }
  function refresh(){
    const visible='[data-visible]:not([hidden])';
    const target=grid.querySelector(visible+(touch.matches?':focus':':focus-visible'))||
      grid.querySelector(visible+':hover')||(touch.matches?grid.querySelector(visible):null);
    play(target)
  }
  const observer=typeof IntersectionObserver==='function'
    ?new IntersectionObserver(entries=>{
      for(const entry of entries)entry.target.toggleAttribute('data-visible',entry.intersectionRatio>=.65);
      refresh()
    },{threshold:.65}):null;
  const reset=()=>play(null);
  const options={signal:events.signal};
  quiet.addEventListener('change',refresh,options);
  document.addEventListener('visibilitychange',refresh,options);
  window.addEventListener('pagehide',reset,options);
  window.addEventListener('pageshow',refresh,options);
  if(choose)root.addEventListener('close',()=>{
    reset();observer?.disconnect();events.abort()
  },{once:true});
  // Recordar solo la elección de esta entrada de historial. Patata conserva su select.
  const genres=['Todos',...new Set(Object.values(generos))];
  let filter=!choose&&genres.includes(history.state?.genero)?history.state.genero:'Todos';
  function total(){
    if(!count)return;
    const n=grid.querySelectorAll('[data-id]:not([hidden])').length;
    count.textContent=n+(n===1?' demo':' demos')
  }
  function remember(id){
    history.replaceState({...history.state,genero:filter,pelicula:id},'')
  }
  for(const genre of genres){
    const b=node('button','',genre);
    b.setAttribute('aria-pressed',String(genre===filter));
    b.onclick=()=>{
      reset();
      filter=genre;
      if(!choose)remember(null);
      for(const option of nav.children)option.setAttribute('aria-pressed',String(option===b));
      for(const card of grid.children)card.hidden=genre!=='Todos'&&generos[card.dataset.id]!==genre;
      total();refresh()
    };
    nav.append(b)
  }
  for(const id of games){
    const card=node(choose?'button':'a','ifj-pelicula'),img=node('span','ifj-mini');
    card.dataset.id=id;
    card.hidden=filter!=='Todos'&&generos[id]!==filter;
    img.append(portadaSVG(id));
    card.onpointerenter=()=>play(card);
    card.onpointerleave=()=>{if(!card.matches(':focus-visible'))reset()};
    card.onfocus=()=>play(card);card.onblur=reset;
    if(observer)observer.observe(card);
    else card.dataset.visible='';
    if(choose){
      card.onclick=()=>choose(id);
      card.setAttribute('aria-pressed',String(selected===id))
    }else{
      card.href='/juegos/?juego='+id;
      card.onclick=e=>{
        if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey)remember(id)
      }
    }
    const duration=sesiones[id]?.[0]||({navidad:53,nonna:55,doomsday:53})[id];
    card.append(img,node('small','',generos[id]+(duration?'  ·  '+duration+' s':'')),node('strong','',titles[id]));
    card.append(node('span','ifj-personaje',protagonistas[id].nombre));
    grid.append(card)
  }
  root.append(nav,grid);
  total();
  if(!choose){
    const back=[...grid.children].find(card=>card.dataset.id===history.state?.pelicula&&!card.hidden);
    if(back){
      const restore=()=>{
        if(back.offsetHeight)back.focus({preventScroll:true})
      };
      if(document.readyState==='complete')restore();
      else window.addEventListener('pageshow',restore,{once:true})
    }
  }
  return visible=>{enabled=visible;refresh()}
}

export function sala(root){
  root.className='ifj-cartelera';
  const back=node('a','ifj-volver','← Pizzería');back.href='/';
  const random=node('a','ifj-azar','Sorpréndeme  →');
  random.href='/juegos/?juego='+games[Math.floor(Math.random()*games.length)];
  const head=node('header','ifj-marquesina');
  const menu=node('a','ifj-volver','Juegos y secretos');menu.href='/universo/';
  head.append(back,menu,random);
  root.replaceChildren(head,node('h1','','La sala de juegos'));
  galeria(root)
}

function abrir(select){
  const dialog=node('dialog','ifj-cartelera');
  dialog.setAttribute('aria-label','Elegir intro');
  const head=node('div','ifj-cabecera'),close=node('button','','Cerrar');
  head.append(node('h2','','Elegir intro'),close);
  close.onclick=()=>dialog.close();
  dialog.append(head);
  const choose=id=>{
    dialog.close();
    if(!select.isConnected||select.disabled||select.value===id)return;
    select.value=id;
    select.dispatchEvent(new Event('input',{bubbles:true}));
    select.dispatchEvent(new Event('change',{bubbles:true}))
  };
  const modes=node('div','ifj-generos');
  for(const option of select.options)if(!games.includes(option.value)){
    const b=node('button','',option.textContent);
    b.setAttribute('aria-pressed',String(option.selected));
    b.onclick=()=>choose(option.value);modes.append(b)
  }
  dialog.append(modes);
  galeria(dialog,{choose,selected:select.value});
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  document.body.append(dialog);dialog.showModal()
}

// Conserva el select del formulario para teclado, lectura y envío.
export function selectorVisual(select){
  if(!select||select.parentNode?.classList.contains('ifj-selector'))return;
  const wrap=node('span','ifj-selector'),b=node('button','ifj-abrir'),img=node('span','ifj-mini');
  b.setAttribute('aria-haspopup','dialog');
  b.title='Elegir intro en la galería';
  b.append(img,node('span','ifj-ver','Galería'));
  b.onclick=e=>{e.preventDefault();if(!select.disabled)abrir(select)};
  select.before(wrap);wrap.append(b,select);
  const update=()=>{
    mini(img,select.value);
    b.setAttribute('aria-label','Elegir intro en la galería · '+(select.selectedOptions[0]?.textContent||'Intro'))
  };
  select.addEventListener('change',()=>queueMicrotask(update));
  select.addEventListener('ifj-sync',update);
  update()
}
