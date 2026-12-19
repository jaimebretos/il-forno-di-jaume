import {neko,landscape} from './arte.js';
import {mundos,lecciones,total,opciones} from './preguntas.js';
import {recetas} from './cocina.js';

const key='ifj_asia_accademia_v1';
const series=lecciones.map(([title,recipe,...items],i)=>({
  title,recipe:recetas.find(r=>r.id===recipe),index:i,
  questions:items.map((q,j)=>({q,id:i+'-'+j,lesson:i}))
}));
const all=series.flatMap(l=>l.questions);
export function progress(data){
  const valid=new Set(all.map(x=>x.id));
  const read=list=>new Set(Array.isArray(list)?list.filter(x=>valid.has(x)):[]);
  const hits=read(data?.hits),review=read(data?.review);
  function score(id,correct){
    if(!valid.has(id))return;
    if(correct){hits.add(id);review.delete(id)}
    else review.add(id);
  }
  const done=l=>l.questions.every(x=>hits.has(x.id));
  const next=()=>series.find(l=>!done(l));
  return {hits,review,score,done,next};
}
let data;
try{data=JSON.parse(localStorage.getItem(key))}catch{}
const state=progress(data);
const {hits,review,score,done,next}=state;
export const etapasCompletas=(completed=done)=>mundos.map((_,i)=>series.slice(i*3,i*3+3).every(completed));
// Actualiza la siguiente jugada cuando se avanza en otra pestaña de este dominio.
if(typeof window!=='undefined')window.addEventListener('storage',e=>{
  if(e.key!==key&&e.key!==null)return;
  let latest;
  try{latest=progress(JSON.parse(e.newValue))}catch{return}
  for(const name of ['hits','review']){
    state[name].clear();
    for(const id of latest[name])state[name].add(id);
  }
  if(location.hash==='#accademia')school(document.getElementById('contenido'));
});
let saved=true;
function save(){
  try{
    localStorage.setItem(key,JSON.stringify({hits:[...hits],review:[...review]}));
    saved=true;
  }catch{saved=false}
}
const status=()=>saved?'Tu progreso se guarda en este navegador.':'Solo se conservará el progreso mientras la página siga abierta.';
const route=l=>'#leccion/'+(l.index+1);
const direct=()=>next()?route(next()):review.size?'#repaso':route(series[0]);
const resume=()=>next()?(hits.size?'Continuar':'Empezar'):review.size?'Repasar':'Jugar otra vez';
const meter=(num,max,label)=>`<progress max="${max}" value="${num}" aria-label="${label}"></progress>`;
export function invitation(){
  return `<a class="invite" href="#accademia">${neko()}<div>
    <small>La Accademia · ${hits.size} de ${total} aciertos</small>
    <h2>¿Te atreves con el gato?</h2>${meter(hits.size,total,'Preguntas acertadas')}
    </div><span class="btn">Ir a clase →</span></a>`;
}
export function school(main){
  function world(name,w){
    const part=series.slice(3*w,3*w+3);
    return `<section class="world paper"><div class="trail">${landscape(w)}
      ${part.map((l,i)=>`<a href="${route(l)}" aria-label="${l.title}${done(l)?', completada':''}" class="node ${done(l)?'won':l===next()?'current':''}" style="left:${17+33*i}%;top:${[69,55,69][i]}%">${done(l)?'★':l.index+1}</a>`).join('')}</div>
      <div class="pad"><small>Etapa 0${w+1} · ${part.filter(done).length}/3 sellos</small>
      <h2>${name}</h2>${part.map(l=>`<a class="row" href="${route(l)}">
      <b>${l.index+1}. ${l.title}</b><span>${done(l)?'★':l.questions.filter(x=>hits.has(x.id)).length+'/4'} →</span></a>`).join('')}</div>
      </section>`;
  }
  main.innerHTML=`<a class="back" href="#inicio">← La Bottega</a>
    <div class="academy"><div><small>Escuela de cocina · Asia</small>
      <h1>La Accademia</h1>
      <p>${hits.size===total?'¡Has reunido los 24 sellos!':'Gana un sello por cada lección en la que aciertes las cuatro preguntas.'}</p>
      <div class="actions"><a class="btn red" href="${direct()}">${resume()} →</a>
        ${review.size&&next()?`<a class="btn" href="#repaso">Repasar fallos (${review.size})</a>`:''}</div>
    </div><div class="tally">${neko()}<b>${hits.size} de ${total} aciertos</b>${meter(hits.size,total,'Preguntas acertadas')}</div></div>
    <div class="worlds">${mundos.map(world).join('')}</div>
    <p class="note">${status()}</p>`;
}

export function lesson(main,id){
  const l=series[Number(id)-1],practice=id==='repaso';
  if(!practice&&!l)return school(main);
  const pending=practice?all.filter(x=>review.has(x.id)):l.questions.filter(x=>!hits.has(x.id));
  const items=practice?pending.slice(0,4):(pending.length?pending:l.questions);
  const title=practice?'Repasa con el gato':l.title;
  let step=0,n=0;
  main.innerHTML=`<div class="lesson"><a class="back" href="#accademia">← Salir de clase</a><section class="paper pad" id="ronda"></section></div>`;
  const panel=main.querySelector('#ronda');
  function finish(){
    const retryNeeded=practice?review.size>0:!done(l);
    panel.innerHTML=`<div class="result">${neko('happy')}
      <small>${n} de ${items.length} en esta ronda</small>
      <h1 tabindex="-1">${practice?(review.size?'¡Sigue practicando!':'¡Todo al día!'):done(l)?'¡Sello conseguido!':'Un intento más'}</h1>
      <p>${practice?'Quedan '+review.size+' preguntas por repasar.':done(l)?'Has completado «'+l.title+'».':'Puedes repetir solo las preguntas que han quedado pendientes.'}</p>
      <div class="actions">${retryNeeded?'<button class="btn red">Reintentar →</button>':
        next()?`<a class="btn red" href="${route(next())}">Siguiente lección →</a>`:''}
      ${practice?'':`<a class="btn" href="#receta/${l.recipe.id}">Cocina en casa · ${l.recipe.name}</a>`}
      <a class="back" href="#accademia">Ver mis sellos →</a></div>
      <p class="note">${status()}</p></div>`;
    const retry=panel.querySelector('button');
    if(retry)retry.onclick=()=>lesson(main,id);
    panel.querySelector('h1').focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  function show(){
    if(step>=items.length)return finish();
    const item=items[step],{q}=item;
    panel.innerHTML=`<div class="questionBar"><small>${title}</small><b>${step+1}/${items.length}</b></div>
      ${meter(step,items.length,'Respuestas de esta ronda')}
      <div class="question">${neko()}<h1 tabindex="-1">${q[0]}</h1></div>
      <div class="choices">${opciones().map((ans,i)=>`<button data-index="${ans}"><b>${'ABC'[i]}</b><span>${q[ans]}</span></button>`).join('')}</div>
      <div role="status" id="why"></div><button hidden class="btn red">${step+1===items.length?'Ver resultado':'Siguiente'} →</button>`;
    const go=panel.querySelector('.btn');
    const buttons=panel.querySelectorAll('.choices button');
    for(const button of buttons)button.onclick=()=>{
      if(!go.hidden)return;
      const correct=button.dataset.index==='1';
      score(item.id,correct);
      if(correct)n++;
      save();
      for(const b of buttons){
        b.disabled=true;
        if(b.dataset.index==='1')b.classList.add('right');
      }
      if(!correct)button.classList.add('wrong');
      panel.querySelector('.neko').classList.add(correct?'happy':'oops');
      panel.querySelector('progress').value=step+1;
      panel.querySelector('#why').innerHTML=`<b>${correct?'¡Bien hecho!':'Era «'+q[1]+'».'}</b> ${q[4]}`;
      go.hidden=false;
      go.focus({preventScroll:true});
      go.scrollIntoView({block:'nearest'});
    };
    go.onclick=()=>{step++;show()};
    panel.querySelector('h1').focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  show();
}
