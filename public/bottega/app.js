import {busquedas,medir} from './metricas.js';
import {spaces,groups,states,library,byId,owner,protocols,revision} from './biblioteca-data.js';
import {cover,diagram,sequence} from './dibujos.js';
import {find,annotate,origin} from './indexer.js';
import {KNOWLEDGE,CATEGORIES} from './bottega-data.js';

let closeBook, shelf, mountShelf, mountTool, notebook, story, icon, featured, configure;
let navigation=0,edicion,cuaderno,returnTo,workbench,lectura;
window.addEventListener('pagehide',()=>closeBook?.());
const $=s=>document.querySelector(s);
const page=$('#page'),rail=$('#rail'),drawer=$('#drawer'),definition=$('#definition');
const aliases={biblioteca:'quaderno',calculadora:'TOOL-02',recetas:'ricettario',ddt:'TOOL-02/ddt'};
let active,sub,space,current,group,filter='Todo',query='';
const modeKey='ifj_bottega_ingeniero_v1';
let engineer=false;
try{engineer=localStorage.getItem(modeKey)==='on'}catch{}
const progressKey='ifj_bottega_leidas_v1';
let read=new Set(),temporary=false;
try{read=new Set(JSON.parse(localStorage.getItem(progressKey)||'[]').filter(id=>byId.get(id)?.state==='published'))}catch{}
const published=library.filter(e=>e.state==='published');
const section=id=>library.filter(e=>e.group===id);
const type=e=>({
  ricettario:'Receta',guias:'Técnica',ensayos:'Ensayo',glosario:'Glosario',
  despensa:e.category==='harinas'?'Ingrediente':e.shelf
})[e.group];
const state=e=>`<span class="state ${e.state}">${states[e.state]}</span>`;
const tag=e=>e.shelf||(e.tag?e.id+' · '+e.tag:e.id);
const count=n=>n+(n===1?' ficha':' fichas');
const mark=id=>read.has(id)?'<span aria-label="Leída" class="tick">✓</span>':'';
const search=`<form class="search" role="search">
  <svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="10" cy="10" r="7"/><path d="M16 16l5 5"/></svg>
  <input id="search" type="search" placeholder="Busca harina, DDT, recetas…" aria-label="Buscar en toda La Bottega" autocomplete="off">
  <button aria-label="Limpiar búsqueda" type="reset" hidden>×</button></form>
  <div id="matches" hidden></div>`;
function home(){
  return `<section class="intro">
    <div class="over">Il Forno di Jaume</div>
    <h1>La Bottega</h1>
    <p>Del primer amasado a la ciencia del horno.</p>
    <div class="lookup">${search}</div>
  </section>
  <nav class="covers" aria-label="Espacios">${Object.entries(spaces).map(([id,s])=>`
    <a class="volume ${id}" href="#${id}">
      <div class="kicker">${s.n} // ${s.verb}</div>
      ${cover(id)}
      <h2>${s.title}</h2><p>${s.summary}</p>
      <div class="openbook"><span>${({quaderno:'Abrir el cuaderno',laboratorio:'Abrir el laboratorio',officina:'Abrir L’Officina',ingegnere:'Leer mi historia'})[id]}</span><b>→</b></div>
    </a>`).join('')}</nav>
  ${shelf()}
  <section class="start"><h2>¿Qué tienes entre manos?</h2>
  ${[['taller','Quiero calcular, medir o fabricar','Taller'],['REC-01','Quiero hacer pizza mañana','Masa directa · 24 h'],['TOOL-02','Necesito calcular cantidades','Calculadora'],['TOOL-04/encoge','La masa se me encoge','Diagnóstico'],['CAD-01','Quiero medir cuánto sube la masa','Diseño 3D']].map(([id,title,info])=>`<a href="#${id}">${title}<span>${info} ↗</span></a>`).join('')}</section>`
}
function progress(){
  return `<div class="progress"><div><b>Mi progreso</b> ${read.size} / ${published.length}</div><progress aria-label="Fichas leídas" max="${published.length}" value="${read.size}"></progress><small>${temporary?'Solo durante esta sesión':'Lecturas en este dispositivo'}</small></div>`
}
function index(){
  return `<div class="inside"><a class="toc" href="#inicio">← La Bottega</a>${search}
    <nav class="tree" aria-label="Biblioteca">
    <a class="space-link banco" aria-current="${space==='taller'}" href="#taller">Taller</a>${Object.entries(spaces).map(([k,s])=>`
    <div class="${k}"><a class="space-link" href="#${k}" aria-current="${space===k}"><small>${s.n} //</small> ${s.title}</a>
    ${space===k?s.groups.map(g=>`<a href="#${g}" aria-current="${g===group}">${groups[g]}</a>`).join(''):''}</div>`).join('')}</nav>
    ${progress()}</div>`
}
function attachSearch(){
  const input=$('#search'),form=input.form,matches=$('#matches'),clear=form.querySelector('button');
  const medidas=busquedas(input);
  const paint=()=>{
    query=input.value.trim();
    matches.hidden=clear.hidden=!query;
    if(!query){medidas.actualizar(false);matches.replaceChildren();return}
    const result=find(query);
    if(/^(jaume|sobre m[ií]|qui[eé]n soy|ingegnere|l.ingegnere|ingeniero|mi historia)$/i.test(query))
      result.unshift({id:'ingegnere',title:'L’Ingegnere · Sobre mí'});
    if(/^taller$/i.test(query))result.unshift({id:'taller',title:'Taller · Calcular, medir y fabricar'});
    medidas.actualizar(!result.length);
    const route=e=>e.id==='TOOL-02'&&/ddt|temperatura del agua/i.test(query)?'TOOL-02/ddt':e.id;
    const info=document.createElement('div');
    info.setAttribute('role','status');
    info.textContent=result.length?count(result.length):'Sin resultados. Prueba con «agua» o «horno».';
    matches.replaceChildren(info);
    for(const entry of result){
      const a=document.createElement('a'),caption=document.createElement('small');
      if(entry.source){
        a.href=entry.url;
        if(!entry.url.startsWith('/'))a.onclick=()=>medir('receta_abierta');
        a.rel='noopener noreferrer';
        caption.textContent='Receta · '+origin(entry);
      }else{
        a.href='#'+route(entry);
        caption.textContent=entry.id==='taller'?'Il Laboratorio + L’Officina':entry.id==='ingegnere'?'04 // Jaume':
          (type(entry)||spaces[owner(entry.group)].title)+' · '+tag(entry);
      }
      a.append(caption,entry.title);
      matches.append(a);
    }
  };
  input.oninput=paint;
  form.onreset=()=>{input.value='';paint();input.focus()};
  form.onsubmit=e=>{e.preventDefault();medidas.confirmar();matches.querySelector('a')?.click()};
  input.onkeydown=e=>{if(e.key==='Escape'&&query){e.preventDefault();e.stopPropagation();form.reset()}};
}
function related(ids){
  return ids.map(id=>{
    const item=byId.get(id.split('/')[0]);
    const section=owner(item.group);
    const label=id.includes('/ddt')?'Temperatura del agua · DDT':id.includes('TOOL-04/')?'Diagnóstico para esta guía':item.title;
    return `<a href="#${id}" class="${section}"><small>${spaces[section].title} · ${tag(item)}</small><b>${label} →</b></a>`
  }).join('')
}
function crumbs(){
  return `<nav class="crumbs" aria-label="Ruta"><a href="#inicio">La Bottega</a> /
    ${['laboratorio','officina'].includes(space)?'<a href="#taller">Taller</a> / ':''}
    <a href="#${space}">${space==='taller'?'Taller':spaces[space].title}</a>${group?` / <a href="#${group}">${groups[group]}</a>`:''}</nav>`
}
function tile(e){
  const example=e.example?`<details><summary>Ejemplo práctico</summary><p>${e.example}</p><a href="#${e.links[0]}">Ver en ${spaces[owner(byId.get(e.links[0].split('/')[0]).group)].title} →</a></details>`:'';
  return `<article class="tile">
    <a href="#${e.id}"><div class="meta"><small>${tag(e)}</small>${mark(e.id)}${e.state==='published'?'':state(e)}<span class="arrow">→</span></div>
    ${owner(e.group)==='officina'?icon(e):''}${e.image?`<img width="54" height="54" alt="" loading="lazy" src="${e.image}">`:''}<h3>${e.title}</h3>
    <p>${e.summary}</p>${e.group==='ricettario'&&revision(e)?`<small>${revision(e)}</small>`:''}</a>${example}</article>`
}
function grid(list){return `<div class="grid">${list.map(tile).join('')}</div>`}
function overview(){
  if(space==='taller')return crumbs()+workbench.taller(cover);
  if(space==='quaderno')return crumbs()+(edicion?.vista(sub)||cuaderno.cookbook(cover));
  if(space==='ingegnere')return crumbs()+story();
  const s=spaces[space];
  const quick={laboratorio:['TOOL-02','TOOL-04'],officina:['OFF-01','OFF-02']};
  const cards=(list)=>list.map(g=>`<a href="#${g}"><small>${count(section(g).filter(e=>e.state!=='soon').length)} activas</small><h3>${groups[g]}</h3><span>→</span></a>`).join('');
  return `${crumbs()}<section class="banner ${space}"><div><small>${s.n} // ${s.verb}</small><h1>${s.title}</h1><p>${s.summary}</p></div>${cover(space)}</section>
    ${space==='officina'?workshop():`<h2>Herramientas</h2>${grid(section('herramientas'))}<h2>La ciencia por fases</h2><div class="sections phases">${cards(s.groups.slice(1,5))}</div>
      <a class="archive" href="#ensayos">Registro de ensayos · Ver pruebas y anotar resultados →</a>
      <h2>Modelos de ingeniería</h2><div class="related">${related(library.filter(e=>e.modeloIngenieria).map(e=>e.id))}</div>`}
    ${space==='officina'?'':`<h2>Para empezar</h2><div class="related">${related(quick[space])}</div>`}`
}
function filtered(items,options){
  return `<div class="chips">${['Todo',...options].map(k=>`<button data-filter="${k}" aria-pressed="${filter===k}">${k}</button>`).join('')}</div>
    ${grid(items.filter(e=>filter==='Todo'||e.tag===filter||e.shelf===filter))}`
}
function workshop(){
  const visible=e=>filter==='Todo'||e.tag===filter;
  const hero=byId.get('CAD-01');
  const more=section('disenos').filter(e=>e!==hero&&visible(e)),gear=section('equipo').filter(visible);
  return `<div class="chips" role="group" aria-label="Tipo de proyecto">${['Todo','Horno / Cocina','Otros diseños'].map(k=>`<button data-filter="${k}" aria-pressed="${filter===k}">${k}</button>`).join('')}</div>
    ${visible(hero)?featured(hero):''}
    ${gear.length?`<h2>Equipo del obrador</h2>${grid(gear)}`:''}
    ${more.length?`<h2>En la mesa de dibujo</h2>${grid(more)}`:''}`
}
function groupView(){
  const list=section(group);
  if(group==='ensayos'&&sub==='medir')return crumbs()+workbench.elegirEnsayo(list);
  const candidates=section('ensayos').filter(e=>e.id.startsWith('REC-')&&e.state==='lab').map(e=>e.id);
  return `${crumbs()}<h1>${groups[group]}</h1>
    ${group==='ensayos'?'<a class="archive" href="#ensayos/medir">Registrar una medición →</a>':''}
    ${group==='ricettario'?'<a class="archive" href="#quaderno">Ver todas las cocinas en el Cuaderno →</a>':''}
    ${group==='despensa'?filtered(list,CATEGORIES.slice(1).map(x=>x.name)):
      group==='disenos'?filtered(list,['Horno / Cocina','Otros diseños']):grid(list)}
    ${group==='ricettario'&&candidates.length?`<h2>Todavía en pruebas</h2><div class="related">${related(candidates)}</div>`:''}
    ${group==='ensayos'?'<p class="note">Cada ensayo incluye un espacio para registrar tus propias mediciones y una foto en este dispositivo.</p>':''}`
}
function table(rows,text=x=>x){
  return `<table>${rows.map((row,i)=>`<tr>${row.map(s=>i?`<td>${text(s)}</td>`:`<th scope="col">${text(s)}</th>`).join('')}</tr>`).join('')}</table>`
}
function design(e){
  const d=e.design;
  const generated=d.generator==='nivel';
  const fields=[['Revisión',d.revision],['Uso',d.use],['Material',d.material||'Por definir'],['Boquilla',d.nozzle||'Por definir'],['Altura de capa',d.layer],['Orientación',d.orientation],['Tiempo de impresión',d.duration||'Pendiente de medir']];
  return `${generated?'<div id="cad"></div>':''}
    <div class="build-card"><h2>Ficha de fabricación</h2>${table([['Parámetro','Especificación'],...fields.filter(([,v])=>v)])}
    ${d.photo?`<img alt="${e.title}" src="${d.photo}">`:''}
    ${d.check?`<p class="note"><b>Pendiente de prueba física.</b> ${d.check}</p>`:''}
    ${d.download?`<a class="pill" href="${d.download}" download>Descargar diseño</a>`:generated?'':'<p>Sin archivo publicado.</p>'}</div>`
}
function modeSwitch(){
  return `<div class="mode">${current?.modeloIngenieria?'':`<a href="#LAB-2.3">Ejemplo resuelto →</a>`}<button type="button" id="engineering" aria-label="Modo Ingeniero" role="switch" aria-checked="${engineer}">Modo Ingeniero <span>${engineer?'ON':'OFF'}</span></button></div>`
}
function layers(e){
  const m=e.modeloIngenieria;
  return `<section class="bench"><small>01 // En la mesa</small><p>${annotate(e.enLaMesa)}</p></section>
    <h2>02 · El mecanismo</h2>
    <dl class="metrics">${e.metrics.map(([k,v])=>`<div><dt>${annotate(k)}</dt><dd>${annotate(v)}</dd></div>`).join('')}</dl>
    ${e.mecanismo.map(([title,text])=>`<h3>${title}</h3><p>${annotate(text)}</p>`).join('')}
    ${e.table?table(e.table,annotate):''}
    <details class="engine" ${engineer?'open':''}>
      <summary>03 // Modelo de ingeniería</summary>
      <small>${m.source}</small><h3>${m.name}</h3><div class="equation">${annotate(m.equation)}</div>
      <ol class="steps">${m.steps.map(s=>`<li><div>${annotate(s)}</div></li>`).join('')}</ol>
      <p>${annotate(m.limit)}</p><a class="archive" href="#${m.tool}">${m.label} →</a>
    </details>`
}
function detail(e){
  const lab=space==='laboratorio',tool=group==='herramientas',p=protocols[e.id];
  const text=s=>lab?annotate(s):s;
  const minutes=Math.max(1,Math.ceil(JSON.stringify(e).split(' ').length/145));
  const links=e.links.filter(link=>e.id!=='REC-02'||link!=='CAD-01');
  for(const entry of library){
    if(entry.group==='ensayos'&&entry.links.includes(e.id)&&!links.includes(entry.id))links.push(entry.id)
  }
  const back=lectura && ['CAD-01','TOOL-02'].includes(e.id)?
    '<a class="volver-recetas volver-lectura" href="#REC-02">← Volver a REC-02 · Contemporánea</a>':group==='ricettario'?'<a class="volver-recetas" href="#quaderno">← Volver al Cuaderno</a>':'';
  return `${crumbs()}${back}<article class="sheet${e.design?.generator?' part':''}">
    <div class="meta">${state(e)}<small>${tag(e)} · ${e.level} · ${tool||e.design?.generator?'Interactivo':e.state==='soon'?'Avance':minutes+' min de lectura'}</small></div>
    <h1>${e.title}</h1><p class="lead">${text(e.summary)}</p>
    ${e.group==='ricettario'&&revision(e)?`<p class="note"><b>${revision(e)}.</b> ${e.reviewed?'Tiempos y cantidades orientativos. Ajústalos a tu horno y a tu masa.':'Fórmula de referencia del borrador.'}</p>`:''}
    ${e.id.startsWith('LOG-')&&e.state==='published'?'<p class="note">Ensayo del documento base · Resultados pendientes de contrastar con las mediciones del obrador.</p>':''}
    ${e.modeloIngenieria?layers(e):''}
    ${e.metrics&&!e.modeloIngenieria?`<dl class="metrics">${e.metrics.map(([k,v])=>`<div><dt>${text(k)}</dt><dd>${text(v)}</dd></div>`).join('')}</dl>`:''}
    ${e.example?`<h2>Ejemplo práctico</h2><p>${e.example}</p>`:''}
    ${e.equation?`<div class="equation">${text(e.equation)}</div>`:''}
    ${e.figure?diagram(e.figure):''}
    ${e.guide?sequence(e.guide):''}
    ${e.design?design(e):''}
    ${p?`<h2>Fórmula panadera</h2><p>Harina 100 % · Agua ${p.hydration}${p.hydration!==p.max?'–'+p.max:''} % · Sal ${String(p.salt).replace('.',',')} % · Levadura fresca ${p.fresh.toLocaleString('es-ES')} % o instantánea ${p.dry.toLocaleString('es-ES')} %</p>`:''}
    ${tool||p?'<div id="tool"></div>':''}
    ${e.id==='REC-02'?'<a class="archive con-nivel" href="#CAD-01">Ajustar el indicador exterior de nivel <small>CAD-01 · Prototipo →</small></a>':''}
    ${e.table&&!e.modeloIngenieria?table(e.table,text):''}
    ${e.timeline?`<h2>Plan de trabajo</h2><ol class="timeline">${e.timeline.map(v=>`<li>${v}</li>`).join('')}</ol>`:''}
    ${e.ingredients?`<h2>Ingredientes</h2><ul>${e.ingredients.map(v=>`<li>${v}</li>`).join('')}</ul>`:''}
    ${e.steps?`<h2>Paso a paso</h2><ol class="steps">${e.steps.map(s=>`<li>${s}</li>`).join('')}</ol>`:''}
    ${(e.sections||[]).map(([k,v])=>`<h2>${k}</h2><p>${text(v)}</p>`).join('')}
    ${e.check?`<div class="check"><h3>Cómo saber si va bien</h3>${e.check}</div>`:''}
    ${e.warning?`<div class="warning"><h3>Señal de alerta</h3>${e.warning} <a href="#${links[0]}">Ver diagnóstico →</a></div>`:''}
    ${(e.sources||[]).map(s=>`<a class="source" href="${s.url}" target="_blank" rel="noopener">${s.label} ↗</a>`).join('')}
    ${group==='ensayos'?'<div id="notebook"></div>':''}
    ${e.state==='published'?`<button id="read" class="pill" aria-pressed="${read.has(e.id)}">${read.has(e.id)?'✓ Leída · Desmarcar':'Marcar como leída'}</button>`:''}
    ${[...new Set(links.map(id=>owner(byId.get(id.split('/')[0]).group)))].map(area=>{
      const title=area===space?'Sigue leyendo':{quaderno:'Llévalo a la práctica en Il Quaderno',laboratorio:'Ver la ciencia en Il Laboratorio',officina:'Ver el equipo en L’Officina'}[area];
      const ids=links.filter(id=>owner(byId.get(id.split('/')[0]).group)===area);
      return `<h2 class="next-title">${title}</h2><div class="related">${related(ids)}</div>`
    }).join('')}
  </article>`
}
function render(){
  closeBook?.();
  closeBook=null;
  page.innerHTML=current?detail(current):group?groupView():space?overview():home();
  if ($('#estanteria')) closeBook=mountShelf($('#estanteria'));
  if(space==='laboratorio'){
    $('.crumbs').insertAdjacentHTML('afterend',modeSwitch());
    $('#engineering').onclick=()=>{
      engineer=!engineer;
      try{localStorage.setItem(modeKey,engineer?'on':'off')}catch{}
      $('#engineering').setAttribute('aria-checked',String(engineer));
      $('#engineering span').textContent=engineer?'ON':'OFF';
      for(const block of page.querySelectorAll('.engine'))block.open=engineer
    }
  }
  if($('#cad'))configure($('#cad'),sub);
  if($('#tool'))mountTool($('#tool'),active,sub);
  if($('#notebook'))notebook($('#notebook'),current);
}
// En el Cuaderno no se necesita la sala. Compartir la carga entre cambios de hash.
let estilosSala;
function cargarSala(){
  estilosSala??=new Promise((resolve,reject)=>{
    const link=document.createElement('link');
    link.rel='stylesheet';
    link.href=new URL('./estanteria.css?v=2',import.meta.url).href;
    link.onload=resolve;
    link.onerror=()=>{link.remove();estilosSala=null;reject(new Error('Estantería sin estilos'))};
    document.head.append(link);
  });
  return Promise.all([import('./estanteria.js?v=2'),estilosSala]);
}
// Conserva la vista activa hasta tener sus dependencias. El último enlace gana
// incluso si un módulo solicitado antes tarda más en llegar.
async function route(){
  const version=++navigation;
  let hash;
  try{hash=decodeURIComponent(location.hash.slice(1))}catch{hash=''}
  const [id,part]=(Object.hasOwn(aliases,hash)?aliases[hash]:hash).split('/');
  const item=byId.get(id);
  const nextGroup=item?.group||(Object.hasOwn(groups,id)?id:null);
  const nextSpace=nextGroup?owner(nextGroup):(id==='taller'||Object.hasOwn(spaces,id))?id:null;
  page.setAttribute('aria-busy','true');
  try{
    if((id==='taller'||(id==='ensayos'&&part==='medir'))&&!workbench)workbench=await import('./taller.js');
    if(id==='quaderno'&&!cuaderno)cuaderno=await import('./cuaderno.js');
    if(id==='quaderno'&&part&&!edicion)edicion=await import('./edicion.js');
    if(!nextSpace&&!shelf)[{shelf,mountShelf}]=await cargarSala();
    if(nextSpace==='ingegnere'&&!story)({story}=await import('./ingegnere.js'));
    if(nextSpace==='officina'&&!icon)({icon,featured,configure}=await import('./officina.js'));
    if(item&&(nextGroup==='herramientas'||protocols[id])&&!mountTool)({mountTool}=await import('./tools.js'));
    if(item&&nextGroup==='ensayos'&&!notebook)({notebook}=await import('./ensayo.js'));
  }catch{
    if(version!==navigation)return;
    closeBook?.();
    closeBook=null;
    page.innerHTML='<p role="alert">No se pudo abrir la sección. <button class="pill">Volver a cargar</button></p>';
    page.querySelector('button').onclick=()=>location.reload();
    page.focus();
    return;
  }finally{
    if(version===navigation)page.removeAttribute('aria-busy');
  }
  if(version!==navigation)return;
  active=id;sub=part;current=item;group=nextGroup;space=nextSpace;
  filter='Todo';query='';
  // Se guarda el punto de lectura en la entrada, nunca en la URL de la pieza.
  if(['REC-02','TOOL-02','CAD-01'].includes(id)){
    lectura=history.state?.lectura||lectura;
    if(lectura&&!history.state?.lectura)history.replaceState({...history.state,lectura},'');
  }else lectura=null;
  if(drawer.open)drawer.close();
  if(definition.open)definition.close();
  document.body.dataset.space=space||'home';
  document.title=[id==='taller'?'Taller':id==='quaderno'?(edicion?.titulo(part)||'Cuaderno de recetas'):current?.title||groups[group]||spaces[space]?.title,'La Bottega','Il Forno di Jaume'].filter(Boolean).join(' · ');
  $('#volumes').innerHTML=Object.entries(spaces).map(([id,s])=>`<a class="${id}" aria-current="${id===space}" href="#${id}">${s.title}</a>`).join('');
  rail.innerHTML=space?index():'';
  // La animación de entrada desplaza las fichas unos píxeles. Al recuperar
  // una lectura o enfocar el registro necesitamos su posición definitiva.
  page.classList.toggle('sin-entrada',Boolean((id==='REC-02'&&lectura)||(group==='ensayos'&&sub==='medir')));
  render();attachSearch();
  if(item && group==='ricettario')medir('receta_abierta');
  page.focus({preventScroll:true});
  if(active==='quaderno'&&edicion?.titulo(sub)){
    if(sub!=='mesas-01')medir('receta_abierta');
    if(returnTo)history.replaceState({cuaderno:returnTo},'');
    returnTo=history.state?.cuaderno;
    window.scrollTo(0,0);
  }
  else if(active==='quaderno'){
    if(returnTo&&!history.state?.cuaderno)history.replaceState({cuaderno:returnTo},'');
    returnTo=null;
    cuaderno.mountCookbook($('#cuaderno'));
    if(!history.state?.cuaderno)window.scrollTo(0,0);
  }
  else if(active==='REC-02'&&lectura){
    const link=[...page.querySelectorAll('a')].find(a=>a.hash===lectura.destino);
    link?.focus({preventScroll:true});
    window.scrollTo(0,link?window.scrollY+link.getBoundingClientRect().top-lectura.top:lectura.y);
  }
  else if(group==='ensayos'&&current&&sub==='medir'){
    const form=$('#notebook .log');
    form.parentElement.open=true;
    form.parentElement.querySelector('summary').focus({preventScroll:true});
    form.parentElement.scrollIntoView();
  }
  else if(active==='estanteria') $('#estanteria')?.scrollIntoView({block:'center'});
  else window.scrollTo(0,0);
}
function closeDrawer(){
  if(rail.parentNode===drawer)page.before(rail)
}
drawer.onclose=closeDrawer;
drawer.querySelector('.close').onclick=()=>drawer.close();
$('#open').onclick=()=>{drawer.append(rail);drawer.showModal()};
for(const d of [drawer,definition])d.onclick=e=>{if(e.target===d)d.close()};
document.addEventListener('click',e=>{
  const a=e.target.closest('a');
  if(a && !e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey){
    // Usar también la última selección al volver por las migas de una receta.
    if(a.closest('#cuaderno') && a.origin===location.origin)returnTo=history.state?.cuaderno;
    else if(!['#quaderno','#REC-02','#TOOL-02','#CAD-01'].includes(a.hash.split('/')[0]))returnTo=null;
    if(active==='REC-02'&&page.contains(a)&&/^#(TOOL-02|CAD-01)(\/|$)/.test(a.hash)){
      lectura={destino:a.hash,top:a.getBoundingClientRect().top,y:window.scrollY};
      history.replaceState({...history.state,lectura},'');
    }
  }
  if(a&&a.hash&&a.hash===location.hash&&a.pathname===location.pathname){
    if(drawer.open)drawer.close();if(definition.open)definition.close();window.scrollTo(0,0)
  }
  if(!e.target.closest('.lookup,.inside')&&query){const input=$('#search');if(input){input.value='';input.oninput()}}
  const btn=e.target.closest('button');
  if(!btn)return;
  if(btn.dataset.term){
    const t=byId.get(btn.dataset.term);
    definition.innerHTML=`<button class="close">Cerrar ×</button><small>Il Quaderno · ${t.id}</small><h2 id="term-title">${t.title}</h2><p>${t.summary}</p><a href="#${t.id}">Ver ejemplo práctico →</a>`;
    definition.querySelector('button').onclick=()=>definition.close();definition.showModal()
  }
  if(btn.dataset.filter){
    filter=btn.dataset.filter;render();$('#page .chips [aria-pressed=true]').focus({preventScroll:true})
  }
  if(btn.id==='read'){
    if(read.has(active))read.delete(active);else read.add(active);
    try{localStorage.setItem(progressKey,JSON.stringify([...read]))}catch{temporary=true}
    btn.setAttribute('aria-pressed',String(read.has(active)));
    btn.textContent=read.has(active)?'✓ Leída · Desmarcar':'Marcar como leída';
    $('.progress').outerHTML=progress()
  }
});
window.addEventListener('hashchange',route);
route();
const recipeGraph=KNOWLEDGE.filter(entry=>entry.ingredients&&entry.steps).map(entry=>({
  '@type':'Recipe','@id':'https://fornodijaume.com/bottega/#'+entry.id,
  url:'https://fornodijaume.com/bottega/#'+entry.id,name:entry.title,description:entry.summary,
  image:'https://fornodijaume.com'+entry.image,inLanguage:'es-ES',recipeCategory:'Preparaciones de obrador',
  recipeYield:entry.recipeYield,prepTime:entry.prepTime,cookTime:entry.cookTime,
  recipeIngredient:entry.ingredients,
  recipeInstructions:entry.steps.map(text=>({'@type':'HowToStep',text}))
}));
const schema=document.createElement('script');schema.type='application/ld+json';schema.textContent=JSON.stringify({'@context':'https://schema.org','@graph':recipeGraph});document.head.append(schema);
