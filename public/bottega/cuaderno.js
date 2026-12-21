import {busquedas,medir} from './metricas.js';
import {mesas} from '../ediciones/mesas.js';
import {byId} from './biblioteca-data.js';
import {findRecipes,kitchens,times,duration} from './indexer.js';

const drawings={Pizza:'pizza',Arroces:'arroz',Guisos:'olla',Bocados:'bao',Fideos:'fideos',Dulces:'dulce'};

export function cookbook(cover){
  return `<section class="banner quaderno cuaderno-portada">
    <div><small>01 // Il Quaderno</small><h1>Cuaderno de recetas</h1></div>
    ${cover('quaderno')}
  </section>
  <nav class="cuaderno-enlaces" aria-label="Consultar en La Bottega">
    <a href="#ricettario">Ricettario</a><a href="#guias">Técnicas</a><a href="#glosario">Glosario</a>
    <a href="#despensa">Despensa</a><a href="#ensayos">Ensayos</a><a href="#estanteria">Estantería</a>
  </nav>
  <a class="edicion-portada" href="#quaderno/mesas-01">
    <img src="/ediciones/reparto.svg#pomina" width="70" height="70" alt="">
    <span><small>Edición 01 · 30 recetas</small>Diez mesas, tres cocinas</span><span aria-hidden="true">→</span>
  </a>
  <section id="cuaderno" aria-label="Recetas por cocina y tiempo">
    <form role="search" aria-label="Recetas">
      <label class="buscar-receta">
        <svg width="22" height="22" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="10" cy="10" r="7"/><path d="M16 16l5 5"/></svg>
        <input type="search" aria-label="Buscar recetas" placeholder="Busca sushi, masa, 48 h…" autocomplete="off">
      </label>
      <div class="cocinas" role="group" aria-label="Cocina">
        <button type="button" data-kitchen="">Todas</button>
        ${Object.entries(kitchens).map(([id,label])=>`<button type="button" data-kitchen="${id}">${label}</button>`).join('')}
      </div>
      <select aria-label="Tiempo de preparación">
        <option value="">Cualquier duración</option>
        ${Object.entries(times).filter(([time])=>findRecipes({time}).length).map(([id,[label]])=>`<option value="${id}">${label}</option>`).join('')}
      </select>
      <div class="resumen-recetas"><strong role="status"></strong><button type="reset">Limpiar filtros</button></div>
    </form>
    <p class="note" hidden>Prueba con otro nombre, cambia la cocina o quita el límite de tiempo.</p>
    <ul class="platos" aria-label="Recetas"></ul>
  </section>`;
}

function card(recipe){
  const {source,id,title,tags,minutes,url}=recipe;
  const local=source!=='asia';
  const illustration=drawings[tags[0]]||'olla';
  const li=document.createElement('li');
  li.innerHTML=`<a class="plato">
    <svg class="vineta" width="72" height="72" aria-hidden="true"><use href="/bottega/platos.svg#${illustration}"/></svg>
    <span class="texto-plato"><small></small><b></b><span class="duracion"></span></span>
    <span aria-hidden="true" class="flecha">${local?'→':'<svg width="18" height="18"><use href="/bottega/platos.svg#salir"/></svg>'}</span>
  </a>`;
  const link=li.firstElementChild;
  if(recipe.cromo){
    const retrato=new Image(72,72);
    retrato.alt='';
    retrato.loading='lazy';
    retrato.className='vineta';
    retrato.src=mesas.find(m=>m.cromo===recipe.cromo).imagen;
    link.firstElementChild.replaceWith(retrato);
  }
  link.href=url;
  link.dataset.key=source+':'+id;
  if(!local)link.rel='noopener noreferrer';
  link.querySelector('small').textContent=kitchens[source]+' · '+(local?tags[0]:tags[1]);
  link.querySelector('b').textContent=title;
  const details=[];
  if(!title.includes(duration(minutes)))details.push(duration(minutes));
  if(byId.has(id)&&!byId.get(id).confirmed)details.push('Pendiente de confirmar');
  link.querySelector('.duracion').textContent=details.join(' · ');
  return li;
}

export function mountCookbook(root){
  const input=root.querySelector('input'), select=root.querySelector('select');
  const buttons=root.querySelectorAll('[data-kitchen]'), list=root.querySelector('ul');
  const medidas=busquedas(input);
  const saved=history.state?.cuaderno;
  let kitchen=saved?.kitchen||'';
  input.value=saved?.query||'';
  select.value=saved?.time||'';

  // El historial de esta pestaña conserva cada consulta, incluida la vuelta
  // desde otro origen. Ni el texto de búsqueda ni la posición salen en la URL.
  const filters=()=>({query:input.value,kitchen,time:select.value});
  function save(key){
    const cuaderno={...filters(),y:window.scrollY,key};
    history.replaceState({...history.state,cuaderno},'');
  }
  function paint(){
    const items=findRecipes(filters());
    for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.kitchen===kitchen));
    root.querySelector('[role=status]').textContent=items.length===0?'Sin resultados':
      items.length===1?'1 receta':items.length+' recetas';
    root.querySelector('.note').hidden=items.length!==0;
    list.replaceChildren(...items.map(card));
  }
  function update(){
    paint();
    medidas.actualizar(!list.childElementCount);
    save();
  }
  input.oninput=select.onchange=update;
  for(const button of buttons)button.onclick=()=>{
    kitchen=button.dataset.kitchen;
    update();
  };
  input.form.onsubmit=e=>{e.preventDefault();medidas.confirmar();list.querySelector('a')?.focus()};
  input.form.onreset=e=>{
    e.preventDefault();
    kitchen=input.value=select.value='';
    update();
    input.focus();
  };
  list.onclick=e=>{
    const link=e.target.closest('a');
    if(link){
      save(link.dataset.key);
      if(link.origin!==location.origin)medir('receta_abierta');
    }
  };
  paint();
  if(saved){
    const link=[...list.querySelectorAll('a')].find(a=>a.dataset.key===saved.key);
    link?.focus({preventScroll:true});
    window.scrollTo(0,saved.y);
  }
}
