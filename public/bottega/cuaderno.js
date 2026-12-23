import {busquedas,medir} from './metricas.js';
import {byId,revision} from './biblioteca-data.js';
import {findRecipes,kitchens,times,duration,origin} from './indexer.js';
import {capitulos,capituloDe} from './capitulos.js';

const dibujo=id=>`<svg class="vineta" width="56" height="56" aria-hidden="true"><use href="/bottega/platos.svg?v=2#${id}"/></svg>`;
const total=n=>n===1?'1 receta':n+' recetas';

export function cookbook(cover){
  return `<section class="banner quaderno cuaderno-portada">
    <div><small>01 // Il Quaderno</small><h1>Cuaderno de recetas</h1></div>
    ${cover('quaderno')}
  </section>
  <nav class="cuaderno-enlaces" aria-label="Consultar en La Bottega">
    <a href="#ricettario">Ricettario</a><a href="#guias">Técnicas</a><a href="#glosario">Glosario</a>
    <a href="#despensa">Despensa</a><a href="#ensayos">Ensayos</a><a href="#estanteria">Estantería</a>
  </nav>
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
    <nav class="indice" aria-label="Capítulos">
      ${capitulos.map(c=>`<button type="button" data-capitulo="${c.id}">${dibujo(c.dibujo)}<span>${c.titulo}</span><small></small></button>`).join('')}
    </nav>
    <div class="capitulos"></div>
  </section>
  <a class="edicion-portada" href="#quaderno/mesas-01">
    <img src="/ediciones/reparto.svg#pomina" width="70" height="70" alt="">
    <span><small>Edición 01 · 30 recetas</small>Diez mesas, tres cocinas</span><span aria-hidden="true">→</span>
  </a>`;
}

function card(recipe){
  const {source,id,title,minutes,url}=recipe;
  const local=url.startsWith('/');
  const li=document.createElement('li');
  li.innerHTML=`<a class="plato"><b></b><span class="tiempo"></span><small></small>${local?'':
    '<svg class="salida" width="14" height="14" aria-hidden="true"><use href="/bottega/platos.svg?v=2#salir"/></svg>'}</a>`;
  const link=li.firstElementChild;
  link.href=url;
  link.dataset.key=source+':'+id;
  if(!local)link.rel='noopener noreferrer';
  link.querySelector('b').textContent=title;
  const details=[origin(recipe)];
  if(minutes==null)details.push(duration());
  else link.querySelector('.tiempo').textContent=duration(minutes);
  if(byId.has(id)&&revision(byId.get(id)))details.push(revision(byId.get(id)));
  link.querySelector('small').textContent=details.join(' · ');
  return li;
}

function capitulo({id,titulo,dibujo:arte},recetas){
  const section=document.createElement('section');
  section.className='capitulo';
  section.innerHTML=`<header>${dibujo(arte)}<h2 id="cap-${id}" tabindex="-1">${titulo}</h2><small>${total(recetas.length)}</small></header>
    <ul class="platos" aria-labelledby="cap-${id}"></ul>`;
  section.lastElementChild.append(...recetas.map(card));
  return section;
}

export function mountCookbook(root){
  const input=root.querySelector('input'), select=root.querySelector('select');
  const buttons=root.querySelectorAll('[data-kitchen]'), list=root.querySelector('.capitulos'), indice=root.querySelector('.indice');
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
    root.querySelector('[role=status]').textContent=items.length?total(items.length):'Sin resultados';
    root.querySelector('.note').hidden=items.length!==0;
    const grupos=new Map();
    for(const receta of items){
      const c=capituloDe(receta);
      grupos.set(c,[...(grupos.get(c)||[]),receta]);
    }
    list.replaceChildren(...capitulos.filter(c=>grupos.has(c)).map(c=>capitulo(c,grupos.get(c))));
    // Al escribir, los resultados quedan justo debajo del buscador.
    indice.hidden=Boolean(input.value.trim());
    for(const c of capitulos){
      const boton=indice.querySelector(`[data-capitulo=${c.id}]`), n=grupos.get(c)?.length||0;
      boton.disabled=!n;
      boton.querySelector('small').textContent=n;
      boton.setAttribute('aria-label',c.titulo+', '+total(n));
    }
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
  indice.onclick=e=>{
    const boton=e.target.closest('button');
    if(!boton)return;
    const titulo=list.querySelector('#cap-'+boton.dataset.capitulo);
    titulo.focus({preventScroll:true});
    titulo.closest('section').scrollIntoView();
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
