import {grimoire} from './estanteria-art.js?v=2';
import {icon,professor,medallion,wheat,geometry,landscape,sparkle} from './accademia-art.js';
import {catalog,restore,legacy,key,prologue,xpPerLesson,streak,attempt,tick,finish,rank,sealCount,questionId} from './accademia-rules.js';

const root=document.querySelector('#academy'), stats=document.querySelector('#stats');
const panel=document.querySelector('#panel'), saveLabel=document.querySelector('#save');
const small=matchMedia('(max-width: 680px)');
const base=new URL('./accademia-content/',import.meta.url);
const esc=value=>String(value).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const words=['Descubrir','Aplicar','Resolver','Dominar'];
const family={concept:'Concepto',application:'Práctica',diagnosis:'Diagnóstico',calculation:'Cálculo',decision:'Decisión'};
const chapterHints=['Reconoce las pistas','Aplica lo aprendido','Investiga los fallos','Compara las medidas','Relaciona las pruebas','Resuelve el encargo'];
const missionText=[
  '',
  'Ponte el delantal. Il Professore deja cinco fichas en la mesa y te encarga elegir las herramientas y los gestos adecuados.',
  'Llega una nota del turno de anoche. Sigue los indicios y averigua qué pasó antes de proponer un cambio.',
  'Sobre la mesa hay una regla, una balanza y un registro de pruebas. Busca las diferencias que el ojo pasa por alto.',
  'Dos páginas del archivo se han mezclado. Cruza sus datos y comprueba qué explicaciones encajan.',
  'Ha llegado el encargo de verdad. Tu última decisión resolverá la historia de este capítulo.'
];
const intro={title:'Il Libro Proibito',intro:'¡Has encontrado el libro rojo! Completa las cinco lecciones de aprendiz para abrir el mapa de los diez sellos.'};
let worlds,lessons,state,area=0,section=0,selected=0,mode='loading',storageOK=true,sound,playing,request=0,reviewing=false;
const cache=new Map(), locations=new Map();
const todayTarget=()=>Math.min(state.done.length,lessons.length-1);
const badges=()=>sealCount(state);
const homeIcon=()=>icon('map')+' Mapa';
const btn=(action,body,cls='',attrs='')=>`<button type="button" class="${cls}" data-do="${action}" ${attrs}>${body}</button>`;
const close=()=>btn('close',icon('close'),'round','aria-label="Cerrar"');
const soundBtn=()=>btn('audio',icon(state.sound?'sound':'mute'),'round',`aria-pressed="${state.sound}" aria-label="Sonido" title="Sonido"`);

function read(k){
  try{return JSON.parse(localStorage.getItem(k))}catch{storageOK=false;return null}
}
function save(){
  try{localStorage.setItem(key,JSON.stringify(state))}catch{storageOK=false}
  saveLabel.textContent=storageOK?'Progreso guardado en este dispositivo.':'Progreso temporal. No se pudo guardar en este dispositivo.';
}
function status(){
  stats.innerHTML=`<span title="Racha de días">${icon('fire')}${streak(state.days)} <span class="unit">${streak(state.days)===1?'día':'días'}</span></span>
   <span title="Experiencia">${icon('xp')}${state.done.length*xpPerLesson} XP</span>
   ${btn('journal',icon('book')+'<span>Mi cuaderno</span>','journal','aria-label="Mi cuaderno"')}`;
}
function chime(notes){
  if(!state.sound)return;
  try{
    sound??=new AudioContext();sound.resume().catch(()=>{});
    notes.forEach((hz,i)=>{
      const osc=sound.createOscillator(),gain=sound.createGain(),t=sound.currentTime+i*.09;
      osc.type='sine';osc.frequency.value=hz;
      gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(.065,t+.025);
      gain.gain.exponentialRampToValueAtTime(.001,t+.31);
      osc.connect(gain);gain.connect(sound.destination);osc.start(t);osc.stop(t+.32)
    })
  }catch{/* La lección también funciona sin audio. */}
}
function display(screen,html,top=true){
  mode=screen;
  if(panel.open)panel.close();
  root.innerHTML=html;
  root.dataset.view=screen;
  if(top){root.focus({preventScroll:true});window.scrollTo(0,0)}
}
function sheet(title,body){
  panel.innerHTML=`<div class="sheet-title"><h2 id="sheet-title">${esc(title)}</h2>${close()}</div>${body}`;
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;panel.querySelector('[data-do=close]').focus({preventScroll:true});
}
async function loadJSON(file){
  const res=await fetch(new URL(file,base));
  if(!res.ok)throw Error('Libro no disponible');
  return res.json()
}
async function lessonData(index){
  const lesson=lessons[index];
  if(lesson.questions)return lesson.questions;
  const w=worlds[lesson.world];
  if(!cache.has(w.id))cache.set(w.id,loadJSON('worlds/'+w.id+'.json').then(rows=>{
    if(!Array.isArray(rows)||rows.length!==300)throw Error('Tomo incompleto');
    return new Map(rows.map(q=>[q.id,q]))
  }).catch(e=>{cache.delete(w.id);throw e}));
  const bank=await cache.get(w.id);
  return Array.from({length:lesson.count},(_,i)=>{
    const q=bank.get(questionId(lesson,i));
    if(!q||q.missionId!==lesson.id||q.options.length!==3||!q.options[q.correctIndex])throw Error('Ficha incompleta');
    return q
  })
}
async function start(){
  try{
    const manifest=await loadJSON('manifest.json');
    worlds=[intro,...manifest.worlds];lessons=catalog(manifest);
    lessons.forEach((l,i)=>{for(let j=0;j<l.count;j++)locations.set(questionId(l,j),[i,j])});
    state=restore(lessons,read(key),read(legacy));
    save();status();
    let entered=location.hash==='#libro';
    try{entered ||= sessionStorage.getItem('ifj_academia_entered')==='1'}catch{}
    if(entered)openBook();
    else{
      stats.hidden=true;
      display('cover',`<section class="paper centered book-cover">
        <small>Il Forno di Jaume · Società Segreta</small>
        <div class="lib-stage">${grimoire()}</div>
        <h1>Il Libro Proibito</h1>
        <p>Il Professore guarda los secretos del verdadero pizzaiolo. ¿Te atreves a entrar?</p>
        ${btn('enter','Abrir el libro '+icon('arrow'),'primary wide')}</section>`)
    }
  }catch(e){
    console.error(e);
    display('error',`<section class="paper centered">${professor()}<h1>No se ha podido abrir el libro</h1>
      <p>Comprueba la conexión e inténtalo otra vez.</p>${btn('reload','Volver a intentar','primary')}</section>`)
  }
}
function openBook(){
  try{sessionStorage.setItem('ifj_academia_entered','1')}catch{}
  stats.hidden=false;
  document.body.classList.add('from-book');
  goMap(todayTarget())
}
function goMap(i){
  request++;
  selected=i;
  const l=lessons[selected];area=l.world;section=l.chapter;
  playing=null;reviewing=false;
  status();map();
}
function map(top=true){
  const world=worlds[area],nodes=lessons.filter(l=>l.world===area&&l.chapter===section);
  const first=selected-lessons[selected].node, layout=geometry(small.matches,nodes.length);
  const complete=state.done.length===lessons.length;
  display('map',`<div class="mast">${wheat}<h1>La Accademia</h1>${wheat}</div>
    <section class="atlas" aria-label="${esc(world.title)}">
      <div class="atlas-art">
        ${landscape(layout,area,Math.max(0,state.done.length-first),section)}
        <div class="ribbon"><span>${area?'Mundo '+area:'Prólogo'}</span><strong>${esc(world.title)}</strong></div>
        ${btn('worlds',icon('map')+' Mundos '+icon('chev'),'worlds')}
        <nav aria-label="${area?'Misiones':'Lecciones de aprendiz'}">
         ${nodes.map((l,i)=>{
           const ix=first+i,[x,y]=layout.coords[i],done=ix<state.done.length,locked=ix>state.done.length,current=ix===selected;
           const symbol=done?'check':locked?(l.exam?'crown':'lock'):'play';
           const label=area?(l.exam?'Desafío':'Misión '+(i+1)):l.title;
           const flags=`class="node ${done?'done':locked?'locked':'next'} ${current?'selected':''} ${l.exam?'exam':''}" style="left:${100*x/layout.w}%;top:${100*y/layout.h}%"`;
           return `<button data-do="node" data-index="${ix}" ${flags} aria-label="${esc(l.title)} · ${done?'Completado':locked?'Bloqueado':'Disponible'}" ${current?'aria-current="step"':''}>
             <span class="coin">${icon(symbol)}${!done&&!locked?sparkle()+sparkle():''}</span>
             <span class="tag">${esc(label)}</span></button>`
         }).join('')}
        </nav>
      </div>
      <div class="tray">
        ${btn('prof',professor(complete),'mentor','aria-label="Hablar con Il Professore"')}
        <div class="brief"></div>
        <div class="tray-actions"></div>
      </div>
    </section>
    <div class="map-foot">
       ${btn('journal',icon('seal')+`${badges()} de 10 sellos`,'collection')}
       ${area?btn('chapters','Capítulos '+icon('chev'),'chapters'):''}
       ${btn('practice',icon('retry')+' Repasar'+(state.errors.length?' ('+state.errors.length+')':''),'practice')}
       ${soundBtn()}
    </div>`,top);
  brief();
}
function brief(){
  const l=lessons[selected],world=worlds[area],chapter=world.chapters?.[section];
  const done=selected<state.done.length,now=selected===state.done.length;
  const count=area?6:5,cleared=Math.max(0,Math.min(count,state.done.length-selected+l.node));
  const resumed=state.run?.id===l.id&&state.run.picks.length>0;
  const text=area?l.title+' · '+l.count+' preguntas':l.scene+' · 3 preguntas';
  const heading=area?chapter.title:l.title;
  const tag=area?`Capítulo ${section+1} · ${l.exam?'Desafío':'Misión '+(l.node+1)}`:'Lección '+(l.node+1)+' de 5';
  root.querySelector('.brief').innerHTML=`<small>${tag}</small><h2>${esc(heading)}</h2><p>${esc(text)}</p>`;
  root.querySelector('.tray-actions').innerHTML=`${btn('begin',(resumed?'Continuar':done?'Repasar':selected===0?'Empezar aventura':l.exam?'Aceptar desafío':'Empezar')+' '+icon('arrow'),'primary')}
     ${!now&&state.done.length<lessons.length?btn('return','Volver a mi misión','link'):`<div class="meter" aria-label="${cleared} de ${count} completadas">${nodesMeter(count,cleared)}</div>`}`;
}
function nodesMeter(n,x,missed=[]){return Array.from({length:n},(_,i)=>`<i class="${missed.includes(i)?'miss':i<x?'on':''}"></i>`).join('')}
function worldList(){
  sheet('El mapa de los mundos',`<p>Recupera los diez sellos de Il Libro dei Maestri.</p><div class="rows">${worlds.map((w,i)=>{
    const first=i?(i-1)*30+prologue:0,count=i?30:5,n=Math.min(count,Math.max(0,state.done.length-first));
    return btn('world',`${i?medallion(i-1):icon('book')}<span><small>${i?'Mundo '+i:'Prólogo'}</small><b>${esc(w.title)}</b></span>${state.done.length<first?icon('lock'):n===count?icon('check'):n+'/'+count}`,i===area?'chosen':'',`data-index="${i}"`)
  }).join('')}</div>`)
}
function chapterList(w){
  if(!w){goMap(Math.min(4,state.done.length));return}
  const world=worlds[w],first=5+30*(w-1),locked=first>state.done.length;
  sheet(world.title,`<div class="postcard">${landscape(geometry(false,6),w,Math.max(0,state.done.length-first),0,'postal')}</div><p>${esc(world.intro)}</p><div class="rows">${world.chapters.map((c,i)=>{
    const ix=first+i*6,count=Math.min(6,Math.max(0,state.done.length-ix));
    return btn('chapter',`<span><small>Capítulo ${i+1}</small><b>${esc(c.title)}</b></span>${state.done.length<ix?icon('lock'):count===6?icon('check'):count+'/6'}`,'',`data-index="${ix+Math.min(count,5)}" ${state.done.length<ix?'disabled':''}`)
  }).join('')}</div>${locked?`<p>Completa ${w===1?'el prólogo':'el mundo anterior'} para entrar. Puedes probar tres preguntas sin alterar tu partida.</p>${btn('sample','Probar 3 preguntas '+icon('arrow'),'primary wide',`data-index="${w}"`)}`:''}${btn('worlds',icon('left')+' Todos los mundos','link')}`)
}
function journal(){
  sheet('Mi cuaderno',`<div class="rank">${professor(true)}<div><small>${rank(state)}</small><h3>${state.done.length*xpPerLesson} XP · ${badges()}/10 sellos</h3><p>${Math.max(0,state.done.length-5)} de 300 misiones</p></div></div>
   <div class="seals">${worlds.slice(1).map((w,i)=>btn('world',medallion(i)+`<span>${esc(w.seal)}</span>`,i<badges()?'won':'waiting',`data-index="${i+1}" aria-label="${esc(w.seal)} · ${i<badges()?'conseguido':'pendiente'}"`)).join('')}</div>
   ${state.done.length>=5?btn('diploma',icon('crown')+(badges()===10?' Diploma de Maestro':' Diploma de aprendiz'),'secondary wide'):''}
   ${btn('practice','Repasar mis preguntas '+icon('arrow'),'primary wide')}`)
}
function practice(){
  sheet('Tu mesa de repaso',`<p>Practica a tu ritmo. Un acierto retira la pregunta de la lista de fallos. Las guardadas se quedan hasta que quites la marca.</p>
    <div class="rows">${[['errors','Fallos pendientes','retry'],['marks','Preguntas guardadas','save']].map(([list,title,sym])=>btn('study',icon(sym)+`<b>${title}</b><span>${state[list].length}</span>`,'',`data-list="${list}" ${state[list].length?'':'disabled'}`)).join('')}</div>
    <p>También puedes volver a cualquier parada completada desde el mapa. El repaso no duplica los XP.</p>${btn('worlds','Ver mundos '+icon('map'),'secondary wide')}`)
}
function talk(){
  const world=worlds[area],ch=world.chapters?.[section];
  sheet('Il Professore',`<div class="centered">${professor(true)}<p>${esc(world.intro)}</p>${ch?`<p>${esc(ch.scene)}</p>`:''}</div>${btn('close','¡Andiamo!','primary wide')}`);
  chime([523,659]);
}
function diploma(){
  sheet('Il Forno di Jaume',`<div class="certificate">${icon('crown')}<small>La Accademia · Società Segreta</small><h2>${badges()===10?'Maestro del Forno':'Diploma de aprendiz'}</h2><p>${badges()===10?'Has reunido los diez sellos y superado las 300 misiones del libro.':'Has superado las cinco lecciones del Libro Proibito.'}</p>${professor(true)}<i>Il Professore</i></div><p><a href="/bottega/#REC-01">Ponerlo en práctica en La Bottega →</a></p>`)
}
function help(){
  sheet('Cómo jugar',`<p>Elige la ficha roja del mapa. En el prólogo necesitas 3 de 3. Después, cada capítulo tiene cinco misiones y un desafío.</p>
   <p>Necesitas 8 aciertos de 10 en las misiones y 9 en los desafíos. Si alcanzas la nota, corrige los fallos para avanzar. Si te quedas corto, vuelve a intentarlo sin perder puntos.</p>
   <p>Ganas 30 XP una sola vez por cada parada. Supera el último desafío de cada mundo para recuperar su sello. Los premios son simbólicos.</p>
   <p>Tu racha suma los días en que completas o repites con éxito una lección. El progreso se guarda en este navegador. Las cifras de los ejercicios y los registros de ensayo son simulaciones didácticas.</p>
   <p>Con teclado, usa 1, 2 o 3 para elegir y Entrar para continuar. Puedes cambiar el sonido aquí. ${soundBtn()}</p>`)
}

async function launch(list=null,preview=0){
  const token=++request;
  if(panel.open)panel.close();
  display('loading','<p class="loading" role="status">Buscando la página…</p>');
  try{
    const lesson=lessons[selected];
    let questions;
    if(preview){
      const first=prologue+(preview-1)*30;
      const starters=(await Promise.all([0,1,2].map(k=>lessonData(first+k)))).flat();
      questions=['concept','calculation','diagnosis'].map((f,i)=>starters.find(q=>q.family===f&&(i!==2||q.data)));
    }else if(list){
      const ids=state[list].slice(0,10);
      if(!ids.length)return goMap(selected);
      questions=await Promise.all(ids.map(async id=>{
        const [i,j]=locations.get(id);return (await lessonData(i))[j]
      }))
    }else questions=await lessonData(selected);
    if(token!==request)return;
    const fresh=!list&&!preview&&selected===state.done.length;
    const picks=fresh&&state.run?.id===lesson.id?[...state.run.picks]:[];
    const rules=list||preview?{required:questions.length}:lesson;
    if(attempt(rules,questions,picks).invalid)picks.length=0;
    reviewing=!!(preview||list);
    playing={questions,lesson:rules,picks,fresh,list,preview,answered:false};
    if(picks.length||reviewing||selected<prologue||selected<state.done.length)paint();
    else{
      const w=worlds[area],c=w.chapters[section];
      display('intro',`<section class="paper centered">
        ${btn('home',homeIcon(),'link quit')}
        ${lesson.exam?medallion(area-1):professor()}
        <small>${esc(w.title)} · ${lesson.exam?'Desafío':'Misión '+(lesson.node+1)}</small>
        <h1>${esc(c.title)}</h1>
        ${lesson.node===0&&section===0?`<p>${esc(w.intro)}</p>`:''}
        <p>${esc(lesson.node===0||lesson.exam?c.scene:missionText[lesson.node])}</p>${lesson.exam?`<p>${missionText[5]}</p>`:''}<p><strong>${chapterHints[lesson.node]} · ${lesson.required} de 10 para superar la prueba</strong></p>
        ${btn('go','¡Vamos! '+icon('arrow'),'primary wide')}</section>`)
    }
  }catch(e){
    console.error(e);
    if(token===request)display('error',`<section class="paper centered">${professor()}<h1>No llega este tomo</h1><p>El mapa sigue disponible. Comprueba tu conexión y vuelve a intentarlo.</p>
      ${btn(preview?'sample':list?'study':'begin','Reintentar','primary',preview?`data-index="${preview}"`:list?`data-list="${list}"`:'')} ${btn('home',homeIcon(),'link')}</section>`)
  }
}
function markButton(q){
  const on=state.marks.includes(q.id);
  return btn('mark',icon('save'),'round bookmark',`title="Guardar pregunta" aria-label="Guardar pregunta" aria-pressed="${on}"`)
}
function dataTable({data,options}){
  const values=new Map(data.rows.map(([id,...row])=>[id,row]));
  return `<div class="table-wrap"><table>
   <caption>Elige una fila</caption>
   <thead><tr>${data.columns.map(h=>`<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
   <tbody>${options.map((label,i)=>`<tr><th scope="row">${btn('answer',`<span>${i+1}</span><b>${esc(label)}</b>`,'option',`data-index="${i}"`)}</th>
    ${values.get(label).map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
}
function paint(){
  const {lesson,questions,picks}=playing;
  const r=attempt(lesson,questions,picks);
  if(r.finished)return end(r);
  const q=questions[r.index],count=questions.length;
  playing.answered=false;playing.q=q;
  const label=playing.preview?'Visita · '+worlds[playing.preview].title:reviewing?'Repaso':r.correction?'Corrección':area?worlds[area].chapters[section].title:lesson.title;
  const progress=r.correction?`${r.queue.length-picks.length} por corregir`:`${picks.length+1} / ${count}`;
  display('lesson',`<section class="paper quiz">
   <div class="quiz-top">${btn('home',icon('left')+' Mapa','link')}
      <span>${esc(label)}</span>${soundBtn()}${playing.preview?'':markButton(q)}</div>
   <div class="progress"><div class="meter">${nodesMeter(count,Math.min(picks.length,count),r.missed)}</div><b>${progress}</b></div>
   <div class="guide">${professor()}<small>${q.skill==='desenlace'?'Desenlace del capítulo':q.family?esc(family[q.family])+' · '+words[q.difficulty-1]:'Il Libro Proibito · Aprendiz'}</small></div>
   <h1>${esc(q.question)}</h1>
   ${q.data?dataTable(q):`<div class="answers">${q.options.map((o,i)=>btn('answer',`<span>${'ABC'[i]}</span><b>${esc(o)}</b>`,'option',`data-index="${i}"`)).join('')}</div>`}
   <div class="feedback" aria-live="polite"></div></section>`)
}
function answer(p){
  if(mode!=='lesson'||playing.answered)return;
  const {q,picks,lesson,questions,fresh}=playing;
  if(!q.options[p])return;
  playing.answered=true;
  const ok=p===q.correctIndex;
  picks.push(p);if(!playing.preview)tick(state,q.id,ok);
  if(fresh)state.run={id:lesson.id,picks:[...picks]};
  save();
  const r=attempt(lesson,questions,picks);
  root.querySelectorAll('.option').forEach((el,i)=>{
    el.disabled=true;
    if(i===q.correctIndex||p===i){
      el.classList.add(i===q.correctIndex?'right':'wrong');
      el.querySelector('span').innerHTML=icon(i===q.correctIndex?'check':'close')
    }
  });
  const source=q.skill!=='desenlace'&&q.sourceRefs?.find(s=>/^(?:Q-00\.\d+|LAB-\d\.\d|(?:REC|GUI|TOOL|OFF)-\d\d|[a-z][a-z0-9-]+|00-[a-z]+)$/.test(s));
  const box=root.querySelector('.feedback');
  box.className+=' '+(ok?'good':'oops');
  const endLabel=r.finished?'Ver resultado':r.correction&&picks.length===questions.length?'Corregir fallos':'Continuar';
  box.innerHTML=`<div><strong>${ok?'¡Bravissimo!':'Aprendemos del fallo'}</strong>
    <p>${!ok?'La respuesta es «'+esc(q.options[q.correctIndex])+'». ':''}${esc(q.explanation)}</p>
    ${source?`<a href="/bottega/#${encodeURIComponent(source)}" target="_blank" rel="noopener">Consultar La Bottega ↗</a>`:''}
    </div>${btn('next',endLabel+' '+icon('arrow'),'primary')}`;
  root.querySelector('.prof').outerHTML=professor(ok);
  if(ok)root.querySelector('.prof').classList.add('hop');
  if(picks.length<=questions.length)root.querySelectorAll('.meter i')[picks.length-1]?.classList.add(ok?'on':'miss');
  chime(ok?[523,784]:[330,262]);
  box.querySelector('button').focus({preventScroll:true});
  if(box.getBoundingClientRect().bottom>innerHeight-16)box.scrollIntoView({block:'end'});
}
function end(r){
  const {questions,lesson,list,preview}=playing;
  const won=!reviewing&&finish(state,lessons,selected,r);
  const seal=won&&lesson.exam&&section===4;
  const grad=won&&selected===4,final=won&&state.done.length===lessons.length;
  const title=preview?'Fin de la visita':reviewing?'Repaso terminado':final?'Maestro del Forno':seal?worlds[area].seal:grad?'¡Diploma de aprendiz!':r.pass?'¡Bravissimo!':'Un repaso más';
  const after=preview?'Tu progreso se conserva. Completa las paradas del mapa para volver a este mundo.':reviewing?'Puedes seguir practicando desde tu cuaderno.':r.pass?(won?'+30 XP · '+(seal?'Sello recuperado':grad?'Primer mundo desbloqueado':lesson.exam?'Capítulo completado':'Nueva parada desbloqueada'):'Lección repasada.'):
    `Necesitas ${lesson.required} aciertos de ${questions.length}. Puedes repetir sin perder XP.`;
  const next=won&&!final;
  save();status();
  if(won)chime(seal||grad?[392,523,659,784,1047]:[523,659,784]);
  display('result',`<section class="paper centered result">
    ${won?`<div class="confetti">${Array.from({length:24},(_,i)=>`<i style="--j:${i};left:${i*37%100}%"></i>`).join('')}</div>`:''}
    ${seal?medallion(area-1):professor(r.pass||reviewing)}
    <small>${r.score} de ${questions.length} aciertos${r.pass&&r.missed.length?' · Fallos corregidos':''}</small>
    <h1>${esc(title)}</h1><p>${after}</p>${won&&lesson.exam?`<p>${esc(worlds[area].chapters[section].resolution)} ${seal?esc(worlds[area].ending):''}</p>`:''}
    ${grad||final?btn('diploma','Ver diploma '+icon('crown'),'secondary wide'):''}
    ${next?btn('advance',(grad?'Entrar en el primer mundo':seal?'Descubrir el próximo mundo':'Siguiente parada')+' '+icon('arrow'),'primary wide'):
      !reviewing&&!r.pass?btn('begin','Reintentar '+icon('retry'),'primary wide'):''}
    ${preview?btn('worlds','Ver otros mundos '+icon('map'),'secondary wide'):reviewing&&state[list].length?btn('practice','Volver al repaso','secondary wide'):''}
    ${btn('home',homeIcon(),next||!r.pass?'link':'primary wide')}
    </section>`)
  if(list==='marks'&&state.marks.length>10){
    const justSeen=new Set(questions.map(q=>q.id));
    state.marks=state.marks.filter(x=>!justSeen.has(x)).concat(state.marks.filter(x=>justSeen.has(x)));save()
  }
}
function node(i){
  if(i>state.done.length){
    const l=lessons[i];
    return sheet(l.title,`<p>${esc(l.scene)}</p><p>Completa las paradas anteriores para desbloquear esta.</p>${btn('return','Ir a mi misión '+icon('arrow'),'primary wide')}`)
  }
  selected=i;
  launch()
}
const actions={
  enter:openBook,sample:w=>launch(null,w),reload:start,close:()=>panel.close(),prof:talk,worlds:worldList,chapters:()=>chapterList(area),world:chapterList,
  chapter:i=>{if(i<=state.done.length)goMap(i)},node,journal,practice,diploma,help,
  home:()=>goMap(reviewing?todayTarget():mode==='result'&&state.done.length===selected+1?todayTarget():selected),
  return:()=>goMap(todayTarget()),advance:()=>goMap(todayTarget()),begin:()=>launch(),study:(_,b)=>launch(b.dataset.list),
  go:paint,next:()=>{if(playing?.answered)paint()},answer,
  mark:(_,b)=>{
    const id=playing.q.id,on=state.marks.includes(id);
    state.marks=on?state.marks.filter(x=>x!==id):[...state.marks,id];
    b.setAttribute('aria-pressed',String(!on));save()
  },
  audio:()=>{
    state.sound=!state.sound;save();chime([523,659]);
    document.querySelectorAll('[data-do="audio"]').forEach(el=>{
      el.setAttribute('aria-pressed',String(state.sound));
      el.innerHTML=icon(state.sound?'sound':'mute')
    })
  }
};
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-do]');
  if(b&&!b.disabled&&state)actions[b.dataset.do]?.(Number(b.dataset.index),b);
  else if(b?.dataset.do==='reload')start()
});
panel.addEventListener('click',e=>{
  const r=panel.getBoundingClientRect();
  if(e.target===panel&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))panel.close()
});
document.addEventListener('keydown',e=>{
  if(e.repeat||panel.open||e.altKey||e.ctrlKey||e.metaKey||mode!=='lesson')return;
  if(/^[123]$/.test(e.key))answer(Number(e.key)-1);
  if(e.key==='Escape')actions.home();
});
small.addEventListener('change',()=>{
  if(mode!=='map')return;
  if(panel.open)panel.addEventListener('close',()=>{if(mode==='map')map(false)},{once:true});
  else map(false)
});
start();
