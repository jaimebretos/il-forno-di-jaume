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
// Coordenadas del atlas de miniaturas en el orden estable del catálogo.
function mini(img,id){
  const i=Object.keys(generos).indexOf(id);
  img.hidden=i<0;
  if(i>=0)img.style.backgroundPosition=((i%7)*100/6)+'% '+(Math.floor(i/7)*50)+'%'
}
function galeria(root,choose,selected){
  const nav=node('div','ifj-generos'),grid=node('div','ifj-peliculas');
  nav.setAttribute('role','group');nav.setAttribute('aria-label','Filtrar juegos');
  for(const genre of ['Todos',...new Set(Object.values(generos))]){
    const b=node('button','',genre);
    b.setAttribute('aria-pressed',String(genre==='Todos'));
    b.onclick=()=>{
      for(const option of nav.children)option.setAttribute('aria-pressed',String(option===b));
      for(const card of grid.children)card.hidden=genre!=='Todos'&&generos[card.dataset.id]!==genre
    };
    nav.append(b)
  }
  for(const id of games){
    const card=node(choose?'button':'a','ifj-pelicula'),img=node('span','ifj-mini');
    card.dataset.id=id;mini(img,id);
    if(choose){
      card.onclick=()=>choose(id);
      card.setAttribute('aria-pressed',String(selected===id))
    }else card.href='/juegos/?juego='+id;
    const duration=sesiones[id]?.[0]||({navidad:53,nonna:55,doomsday:53})[id];
    card.append(img,node('small','',generos[id]+(duration?'  ·  '+duration+' s':'')),node('strong','',titles[id]));
    grid.append(card)
  }
  root.append(nav,grid)
}

export function sala(root){
  root.className='ifj-cartelera';
  const back=node('a','ifj-volver','← Pizzería');back.href='/';
  const random=node('a','ifj-azar','Sorpréndeme  →');
  random.href='/juegos/?juego='+games[Math.floor(Math.random()*games.length)];
  const head=node('header','ifj-marquesina');
  head.append(back,node('span','','Il Forno di Jaume'),random);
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
  galeria(dialog,choose,select.value);
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  document.body.append(dialog);dialog.showModal()
}

// Conserva el select del formulario para teclado, lectura y envío.
export function selectorVisual(select){
  if(!select||select.parentNode?.classList.contains('ifj-selector'))return;
  const wrap=node('span','ifj-selector'),b=node('button','ifj-abrir'),img=node('span','ifj-mini');
  b.setAttribute('aria-haspopup','dialog');
  b.title='Elegir por imagen';
  b.append(img,node('span','ifj-ver','Carteles'));
  b.onclick=e=>{e.preventDefault();if(!select.disabled)abrir(select)};
  select.before(wrap);wrap.append(b,select);
  const update=()=>{
    mini(img,select.value);
    b.setAttribute('aria-label','Elegir por imagen · '+(select.selectedOptions[0]?.textContent||'Intro'))
  };
  select.addEventListener('change',()=>queueMicrotask(update));
  select.addEventListener('ifj-sync',update);
  update()
}
