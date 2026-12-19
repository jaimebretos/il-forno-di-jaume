import {recetas,despensa,taller,weights,formula,escalar} from './cocina.js';
import {food,shop,paperLamp,neko} from './arte.js';
import {shelf,mountShelf} from './estanteria.js';
import {invitation,school,lesson} from './escuela.js';
import {lecciones} from './preguntas.js';
import {festival,montarJuego} from './festival.js';
import {banquete} from './banquete.js';
import {cromo} from './fiesta-arte.js';
import {album,progreso,recetasAbiertas,premioOculto,descubrir,tienda,activarTienda,esPina,fuga} from './album.js';

const main=document.getElementById('contenido'), $=s=>main.querySelector(s);
// Al pulsar la sección actual no se emite otro hashchange.
document.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#"]');
  if(!link||link.hash!==location.hash||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  if(['#estanteria','#festival'].includes(link.hash))$(link.hash)?.scrollIntoView({block:'center'});
  else window.scrollTo(0,0);
});
const dialog=document.getElementById('indice');
document.getElementById('menu').onclick=()=>dialog.showModal();
dialog.onclick=e=>{if(e.target.closest('button,a')||e.target===dialog)dialog.close()};
document.querySelector('.skip').onclick=e=>{e.preventDefault();main.focus()};
const byId=id=>recetas.find(r=>r.id===id);
const num=n=>n.toLocaleString('es-ES',{maximumFractionDigits:2});
const search=`<form class="search" role="search"><input type="search" aria-label="Buscar recetas" placeholder="Prueba con arroz, curry o Japón…"><button aria-label="Buscar"><svg width="25" height="25" viewBox="0 0 28 28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="m17 17 8 8"/></svg></button></form>`;
const back='<a class="back" href="#inicio">← La Bottega</a>';
const intro=(title,desc,art)=>`${back}<div class="intro"><div><small>La Bottega de Asia</small><h1>${title}</h1><p>${desc}</p></div>${food(art)}</div>`;
const recipeLink=id=>`<a class="link" href="#receta/${id}">${byId(id).name} →</a>`;
const pillars=[
  ['recetas','El recetario','De arroz a dorayaki','pot'],
  ['laboratorio','Laboratorio','Calculadora de arroz','cooker'],
  ['despensa','La despensa','Ingredientes y usos','jars'],
  ['taller','El taller','Utensilios y técnicas','pan']
];
let cleanup,query='',group='Todas',lastRice='gohan',lastWeight=160;
function home(){
  main.innerHTML=`<section class="hero"><div>
    <small>Cuaderno de cocina · Vol. 02</small>
    <h1>La Bottega <br>de <em>Asia</em></h1>
    <p>De día, Neko te enseña a cocinar. Al caer la noche, los puestos del festival cobran vida.</p></div>
    ${tienda(shop)}
    <div class="explore">${search}
      <div class="playlinks"><a href="#festival">✦ Jugar en el festival</a>
        <a href="#album">Álbum <b data-album>${progreso().cromos.length}/4</b></a></div>
    </div></section>
    <nav class="pillars" aria-label="Explorar la Bottega">
    ${pillars.map(([href,title,hint,art],i)=>`<a class="tile paper" href="#${href}">
      <div class="corner">0${i+1}</div>${food(art)}<h2>${title}</h2><span>${hint}</span>
      <b aria-hidden="true">→</b></a>`).join('')}</nav>
    <nav class="shortcut"><a href="#estanteria">La biblioteca ↓</a><a href="#accademia">Ir a la Accademia →</a></nav>
    ${festival()}${shelf()}${invitation()}`;
  $('.search').onsubmit=e=>{
    e.preventDefault();
    query=$('input').value.trim();group='Todas';location.hash='recetas';
  };
  $('#lib-title').textContent='Biblioteca de la luna';
  $('.lib-swing').innerHTML=paperLamp();
  const stopShop=activarTienda($('.puesto'));
  const stopShelf=mountShelf($('.lib'),{
    titles:['El libro rojo','El arroz','El agua','El jengibre','La pala','La soja','El fuego'],
    openBook:()=>{location.hash='accademia'}
  });
  cleanup=()=>{stopShop();stopShelf()};
}
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const readKey='ifj_asia_recetas_v1';
let tried=new Set();
try{tried=new Set(JSON.parse(localStorage.getItem(readKey)).filter(id=>byId(id)))}catch{}
function cookbook(){
  const categories=['Todas',...new Set(recetas.map(r=>r.type)),'Cocinadas'];
  main.innerHTML=intro('El recetario','<span id="available"></span> Elige un plato y ajusta las raciones.','pot')+`
    <div class="filter">${search}<div class="actions">
    ${categories.map(name=>`<button>${name}</button>`).join('')}</div></div>
    <div id="rastro"></div><p class="count" role="status"></p><div class="recipes"></div>
    <div class="actions cookbook-more"></div>`;
  const input=$('input'),buttons=main.querySelectorAll('.filter .actions button');
  function filter(){
    for(const button of buttons)button.setAttribute('aria-pressed',String(group===button.textContent));
    const available=recetasAbiertas(recetas);
    $('#available').textContent=`${available.length} de ${recetas.length} recetas disponibles.`;
    const found=available.filter(r=>(group==='Todas'||group===r.type||group==='Cocinadas'&&tried.has(r.id))&&
      norm([r.name,r.place,r.type,r.desc,...r.ingredients.map(row=>row[2])].join(' ')).includes(norm(query.trim())));
    $('#rastro').innerHTML=esPina(query)?fuga():'';
    if($('#fugitiva'))$('#fugitiva').onclick=()=>{
      query=input.value='';group='Todas';
      input.focus({preventScroll:true});
      descubrir('fugitiva');filter();
    };
    $('.cookbook-more').innerHTML=recetas.filter(r=>!available.includes(r)).map(r=>r.unlock==='dragon'?
      '<a class="btn" href="#festival">✦ Receta secreta del festival →</a>':
      '<a class="btn" href="#album">✦ Receta secreta del álbum →</a>').join('');
    $('.count').textContent=found.length?found.length+(found.length===1?' receta':' recetas'):
      esPina(query)?'¡Se estaba escondiendo entre las fichas!':group==='Cocinadas'&&!tried.size?'Marca «Ya la he cocinado» dentro de una receta para guardarla aquí.':'Sin resultados. Prueba otro término o cambia el filtro.';
    $('.recipes').innerHTML=found.map(r=>`<a class="paper recipe" href="#receta/${r.id}">
      <div class="cover ${r.type}">${food(r.art)}${tried.has(r.id)?'<b class="tick">✓ Cocinada</b>':''}</div>
      <div class="pad"><small>${r.place} · ${r.time} min</small><h2>${r.name}</h2>
      <p>${r.desc}</p><strong>Ver receta →</strong></div></a>`).join('');
  }
  input.value=query;
  input.oninput=()=>{query=input.value;filter()};
  $('.search').onsubmit=e=>{e.preventDefault();filter()};
  for(const button of buttons)button.onclick=()=>{group=button.textContent;filter()};
  filter();
}
function recipe(r){
  if(!recetasAbiertas(recetas).includes(r))return premioOculto(main,r);
  let count=2;
  const other=byId(r.next);
  const lessonIndex=lecciones.findIndex(l=>l[1]===r.id);
  main.innerHTML=`<a class="back" href="#recetas">← Todas las recetas</a>
    <div class="intro plate"><div><small>${r.place} · ${r.type} · ${r.time} min</small>
    <h1>${r.name}</h1><p>${r.desc}</p></div>${food(r.art)}</div>
    <div class="columns"><aside class="paper pad"><h2>Ingredientes</h2>
      <div class="serves"><button aria-label="Quitar una ración">−</button>
      <b role="status"></b><button aria-label="Añadir una ración">+</button></div>
      <div class="prep">
        <span role="status"></span>${neko('happy')}
        <progress value="0" max="${r.ingredients.length}" aria-label="Ingredientes preparados"></progress>
      </div>
      <div class="ingredients">${r.ingredients.map(([,,k])=>`<label><input type="checkbox"><span><strong></strong> ${k}</span></label>`).join('')}</div>
      <button class="btn red" id="cook" hidden>¡A los fogones! ↓</button>
      ${weights[r.id]?'<a class="link" id="lab">Calcular por peso →</a>':''}
    </aside>
    <article><h2 tabindex="-1">Paso a paso</h2><ol>${r.steps.map(s=>`<li>${s}</li>`).join('')}</ol>
    <div class="tip"><b>El truco del gato</b><p>${r.tip}</p></div>
    <div class="actions"><button class="btn red" id="tried"></button>
      ${lessonIndex>=0?`<a class="btn" href="#leccion/${lessonIndex+1}">Practicar en la Accademia →</a>`:''}</div>
    <span class="note" role="status"></span></article></div>
    <a class="follow" href="#receta/${other.id}">${food(other.art)}<div><small>Para seguir cocinando</small><h2>${other.name} →</h2></div></a>`;
  const [less,more]=main.querySelectorAll('.serves button');
  const amounts=main.querySelectorAll('.ingredients strong');
  const checks=main.querySelectorAll('.ingredients input');
  function prepare(){
    const n=main.querySelectorAll('.ingredients input:checked').length;
    const ready=n===checks.length;
    $('.prep span').textContent=ready?'¡Todo listo para cocinar!':`Preparados · ${n} de ${checks.length}`;
    $('.prep progress').value=n;
    $('.prep').classList.toggle('ready',ready);
    $('#cook').hidden=!ready;
  }
  $('.ingredients').onchange=prepare;
  $('#cook').onclick=()=>{
    const steps=$('article h2');
    steps.focus({preventScroll:true});
    steps.scrollIntoView({block:'start'});
  };
  function scale(n){
    if(n!==count)for(const check of checks)check.checked=false;
    prepare();
    count=n;
    const pieces=n*(r.pieces||0);
    $('.serves b').textContent=n+(n===1?' ración':' raciones')+
      (pieces?' · '+pieces+(pieces===1?' ud.':' uds.'):'');
    less.disabled=n===1;more.disabled=n===10;
    escalar(r.ingredients,n).forEach(([q,u],i)=>{
      amounts[i].textContent=num(q)+' '+(q===1&&['hojas','láminas','discos'].includes(u)?u.slice(0,-1):u)+' de';
    });
    if($('#lab'))$('#lab').href='#laboratorio/'+r.id+'/'+n*r.ingredients[0][0]/2;
  }
  less.onclick=()=>scale(count-1);more.onclick=()=>scale(count+1);scale(count);
  const mark=$('#tried');
  function label(){
    mark.setAttribute('aria-pressed',String(tried.has(r.id)));
    mark.textContent=tried.has(r.id)?'✓ Cocinada · Desmarcar':'Ya la he cocinado';
  }
  mark.onclick=()=>{
    if(tried.has(r.id))tried.delete(r.id);else tried.add(r.id);
    try{localStorage.setItem(readKey,JSON.stringify([...tried]))}
    catch{$('.note').textContent=' No se pudo guardar en el navegador.'}
    label();
  };
  label();
}
function lab(id,g){
  if(formula(id,Number(g))){lastRice=id;lastWeight=Number(g)}
  main.innerHTML=intro('Laboratorio','Calcula el líquido de cocción para una olla con tapa. Pesa el arroz en seco antes de lavarlo.','cooker')+`
  <div class="columns lab">
    <div class="paper pad"><label>Preparación<select>${Object.keys(weights).map(k=>`<option value="${k}">${byId(k).name}</option>`).join('')}</select></label>
    <label>Arroz en crudo (g)<input type="number" inputmode="numeric" min="50" max="1000" step="1" required></label>
    <div class="actions">${[100,160,250,500].map(g=>`<button>${g} g</button>`).join('')}</div>
    <div id="origami"></div>
    <p class="note">Entre 50 y 1.000 g. Si usas arrocera, sigue la marca del depósito para ese arroz.</p></div>
    <div class="sheet paper pad" aria-live="polite"></div></div>`;
  const select=$('select'),input=$('input');
  select.value=lastRice;input.value=lastWeight;
  function calculate(){
    const recipe=byId(select.value),values=formula(recipe.id,input.valueAsNumber);
    $('#origami').innerHTML=input.valueAsNumber===888?`<button class="grab-sticker" aria-haspopup="dialog">${cromo('grulla')} Abrir la grulla</button>`:'';
    if($('#origami button'))$('#origami button').onclick=()=>descubrir('grulla');
    if(!values){$('.sheet').textContent='Introduce un peso entero entre 50 y 1.000 g.';return}
    lastWeight=input.valueAsNumber;lastRice=recipe.id;
    const desc={agua:[lastRice==='congee'?'Caldo suave':'Agua','ml'],vinagre:['Vinagre de arroz','ml'],azucar:['Azúcar','g'],sal:['Sal','g']};
    $('.sheet').innerHTML=`<small>Para ${num(lastWeight)} g de arroz</small><h2>${recipe.name}</h2>
      ${Object.entries(values).map(([k,n])=>`<div class="row"><b>${desc[k][0]}</b><strong>${num(n)} ${desc[k][1]}</strong></div>`).join('')}
      <p>${recipe.tip}</p><p class="note">Cantidades orientativas. La variedad de arroz y el vapor que pierde tu olla influyen en el resultado.</p>
      <a class="link" href="#receta/${recipe.id}">Ver el paso a paso →</a>`;
  }
  select.onchange=calculate;input.oninput=calculate;
  for(const b of main.querySelectorAll('.actions button'))b.onclick=()=>{input.value=parseInt(b.textContent,10);calculate()};
  calculate();
}
function glossary(){
  main.innerHTML=intro('La despensa',despensa.length+' ingredientes para empezar. Abre cada ficha para ver cómo se usa.','jars')+
    '<div class="gloss">'+despensa.map(([name,desc,r],i)=>`<details ${!i?'open':''}><summary>${name}</summary><p>${desc}</p>${recipeLink(r)}</details>`).join('')+'</div>';
}
function tools(){
  main.innerHTML=intro('El taller','Desde la olla hasta el último golpe de comino. Prueba cada técnica en una receta.','pan')+
    '<div class="worlds">'+taller.map(([title,art,desc,tip,id])=>`<article class="paper pad tool">${food(art)}<h2>${title}</h2><p>${desc}</p><p>${tip}</p>${recipeLink(id)}</article>`).join('')+'</div>';
}
function route(){
  cleanup?.();cleanup=null;
  document.getElementById('descubrimiento').close();
  const [page,id,g]=location.hash.slice(1).split('/');
  if(page==='recetas')cookbook();
  else if(page==='juego')cleanup=montarJuego(main,id);
  else if(page==='album')album(main);
  else if(page==='banquete')cleanup=banquete(main);
  else if(page==='receta'&&byId(id))recipe(byId(id));
  else if(page==='laboratorio')lab(id,g);
  else if(page==='despensa')glossary();
  else if(page==='taller')tools();
  else if(page==='accademia')school(main);
  else if(page==='leccion'||page==='repaso')lesson(main,page==='repaso'?page:id);
  else home();
  for(const a of document.querySelectorAll('.mast nav a')){
    const section=({receta:'recetas',leccion:'accademia',repaso:'accademia',juego:'festival'})[page]||page;
    if(a.hash==='#'+section)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  }
  document.title=main.querySelector('h1').textContent+' · Il Forno di Jaume';
  if(page==='estanteria'||page==='festival')$('#'+page).scrollIntoView({block:'center'});
  else window.scrollTo(0,0);
  if(!main.inert&&!main.contains(document.activeElement))main.focus({preventScroll:true});
}
window.addEventListener('hashchange',route);
route();
