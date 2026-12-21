import {grimoire} from './estanteria-art.js?v=2';
import {icon,professor,medallion,wheat,geometry,landscape,sparkle} from './accademia-art.js?v=viaje4';
import {connect} from '../pasaporte.js';
import {notes,envelope} from './accademia-postales.js';
import {ink} from './accademia-atlas.js';
import {catalog,prologue,xpPerLesson,streak,attempt,tick,finish,rank,sealCount,questionId,drawFilm} from './accademia-rules.js';
import {maestro,clues,charm,hints} from './accademia-taller.js?v=viaje4';
import {halls,hallStories} from './accademia-campus.js?v=viaje3';
import {films,filmArt,passage} from './accademia-cine.js?v=viaje3';
import {orchestra} from './accademia-buhardilla.js?v=viaje3';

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
let worlds,lessons,state,area=0,section=0,selected=0,mode='loading',passport,sound,playing,request=0,reviewing=false;
const cache=new Map(), locations=new Map();
const todayTarget=()=>Math.min(state.done.length,lessons.length-1);
const badges=()=>sealCount(state);
const homeIcon=()=>icon('map')+' Mapa';
const btn=(action,body,cls='',attrs='')=>`<button type="button" class="${cls}" data-do="${action}" ${attrs}>${body}</button>`;
const close=()=>btn('close',icon('close'),'round','aria-label="Cerrar"');
const soundBtn=()=>btn('audio',icon(state.sound?'sound':'mute'),'round',`aria-pressed="${state.sound}" aria-label="Sonido" title="Sonido"`);

const band=orchestra({panel,sheet,btn,soundBtn,chime,save,getState:()=>state});
const moves=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
const teacher=(academic=area===10)=>maestro(state.hat&&!academic,academic);
const num=n=>String(n).padStart(2,'0');

let ignoreGuest=false;
function profileBar(){
  saveLabel.textContent=passport.label;
  saveLabel.dataset.sync=passport.status;
  const join=document.querySelector('.join-trip');
  const visitor=passport.visitor;
  join.hidden=!visitor||ignoreGuest;
  if(!join.hidden)join.innerHTML=`<span>Hay otra partida en este dispositivo (${visitor.done.length*xpPerLesson} XP). ¿Es tuya?</span>
    ${btn('join','Unir a mi cuenta','secondary')} ${btn('separate','Mantener separada','link')}`
}
function joinGuest(){
  if(!passport.importVisitor())return sheet('La partida sigue en este dispositivo','<p>Comprueba el espacio de almacenamiento y vuelve a intentarlo.</p>');
  state=passport.data;
  if(!state.places.includes('academy'))state.places.push('academy');
  save();goMap(todayTarget());
}
function syncInfo(){
  const guest=passport.visitor;
  sheet('Tu partida',`<div class="rank">${teacher()}<div><small>${passport.id?'Cuenta de Il Forno':'Modo invitado'}</small><h3>${esc(passport.label)}</h3></div></div>
    <p>${passport.id?'Entra con la misma cuenta en otro dispositivo y abre La Accademia para continuar. Antes de cambiar, espera a que aparezca «Partida sincronizada».':'Para continuar en otro dispositivo, inicia sesión en la portada y elige «Unir a mi cuenta».'}</p>
    ${guest?`<p>También hay una partida de invitado con ${guest.done.length*xpPerLesson} XP. Al unirlas se conserva la ruta más avanzada.</p>${btn('join','Unir a mi cuenta','secondary wide')}`:''}
    ${!passport.id||passport.status==='login'?'<a class="primary wide" href="/#cuenta">Entrar en mi cuenta</a>':btn('refresh','Sincronizar ahora','primary wide')}`)
}
function save(){
  passport.save(state);
  profileBar()
}
function profileChange(current,external){
  if(current!==passport)return;
  profileBar();
  if(!external)return;
  const old=state;
  state=passport.data;
  const ahead=state.done.length>old.done.length;
  if(mode==='map'){
    const refresh=()=>{
      if(mode!=='map'||panel.open)return;
      if(ahead||state.arrival||selected>state.done.length)goMap(todayTarget());
      else{status();map(false)}
    };
    if(panel.open)panel.addEventListener('close',refresh,{once:true});
    else refresh()
  }else if(mode==='cover'&&state.places.includes('academy')){
    openBook()
  }else if(playing?.fresh&&(ahead||(state.run?.picks.length||0)>playing.picks.length)){
    goMap(todayTarget());
    sheet('Partida actualizada','<p>Has avanzado en otro dispositivo. El mapa ya está en tu última misión.</p>')
  }else status()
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
  band.stop();
  document.body.classList.toggle('campus',(playing?.preview||area)===10);
  if(panel.open)panel.close();
  root.innerHTML=html;
  root.dataset.view=screen;
  if(top){root.focus({preventScroll:true});window.scrollTo(0,0)}
}
function sheet(title,body){
  band.stop();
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
    if(!passport){
      await connect(profile=>{
        if(passport&&profile.id!==passport.id){
          stats.hidden=true;display('loading','<p class="loading">Cambiando de cuenta…</p>');
          location.reload();return
        }
        passport=profile;state=profile.data;profileBar()
      },profileChange);
      if(passport.active)await Promise.race([passport.active,new Promise(resolve=>setTimeout(resolve,3500))])
    }
    state=passport.data;
    status();
    const shortcut=location.hash.slice(1);
    const tour=/^visita-(10|[1-9])-([1-5])$/.exec(shortcut);
    if(tour)return openBook({world:Number(tour[1]),chapter:Number(tour[2])-1});
    const entered=['libro','loft','cinema','album','atlas'].includes(shortcut)||state.places.includes('academy');
    if(entered){
      openBook();
      if(shortcut==='atlas')worldList();
      if(shortcut==='loft'&&state.found.length)band.actions.loft();
      if(shortcut==='cinema'&&state.films.length)cinema();
      if(shortcut==='album'&&state.cards.length)album()
    }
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
function openBook(tour){
  if(!state.places.includes('academy')){state.places.push('academy');save()}
  stats.hidden=false;
  document.body.classList.add('from-book');
  if(tour){
    selected=todayTarget();
    return arrival(tour.world,true,tour.chapter)
  }
  goMap(todayTarget())
}
function goMap(i){
  if(location.hash.startsWith('#visita-'))history.replaceState(null,'','#libro');
  request++;
  selected=i;
  const l=lessons[selected];area=l.world;section=l.chapter;
  playing=null;reviewing=false;
  status();
  if(state.arrival){
    const due=state.arrival;
    state.arrival=null;save();
    return arrival(due)
  }
  map();
}
function map(top=true,enfocarSecreto=false){
  const mantenerFoco=enfocarSecreto||(!top&&root.querySelector('.secret:focus'));
  const world=worlds[area],nodes=lessons.filter(l=>l.world===area&&l.chapter===section);
  const first=selected-lessons[selected].node, layout=geometry(small.matches,nodes.length,area,section);
  const [sx,sy]=clues[area][small.matches?4:3],found=state.found.includes(area);
  const complete=state.done.length===lessons.length;
  display('map',`<div class="mast">${wheat}<h1>La Accademia</h1>${wheat}</div>
    ${area===10?`<div class="college-name">Collegio della Luna · ${halls[section]}</div>`:''}
    <section class="atlas ${area?'journey':''}" style="--region:${ink(area)||'#ae3422'}" aria-label="${esc(world.title)}">
      <div class="atlas-art" style="aspect-ratio:${layout.w}/${layout.h}">
        ${landscape(layout,area,Math.max(0,state.done.length-first),section)}
        <div class="ribbon"><span>${area?'Mundo '+area+' · Cap. '+(section+1):'Prólogo'}</span><strong>${esc(world.title)}</strong></div>
        ${btn('worlds',icon('map')+' Mundos '+icon('chev'),'worlds')}
        ${area?btn('postcard',`<span>${envelope}</span>`,'postmark'+(state.cards.includes(cardId())?' collected':''),`aria-label="Postal de Jaume · ${esc(world.chapters[section].title)}"`):''}
        ${btn('secret',found?sparkle():charm(area),'secret'+(found?' found':''),`aria-label="${found?'Recordar el secreto':'Examinar el destello'}" style="left:${100*sx/layout.w}%;top:${100*sy/layout.h}%"`)}
        <nav aria-label="${area?'Misiones':'Lecciones de aprendiz'}">
         ${nodes.map((l,i)=>{
           const ix=first+i,[x,y]=layout.coords[i],done=ix<state.done.length,locked=ix>state.done.length,current=ix===selected;
           const perfect=state.perfect.includes(l.id);
           const symbol=done?'check':locked?(l.exam?'crown':'lock'):'play';
           const label=area?(l.exam?'Desafío':'Misión '+(i+1)):l.title;
           const flags=`class="node ${done?'done':locked?'locked':'next'} ${current?'selected':''} ${l.exam?'exam':''}" style="left:${100*x/layout.w}%;top:${100*y/layout.h}%"`;
           return `<button data-do="node" data-index="${ix}" ${flags} aria-label="${esc(l.title)} · ${perfect?'Pleno':done?'Completado':locked?'Bloqueado':'Disponible'}" ${current?'aria-current="step"':''}>
             <span class="coin">${icon(symbol)}${perfect?`<span class="full-star">${sparkle()}</span>`:''}${!done&&!locked?sparkle()+sparkle():''}</span>
             <span class="tag">${esc(label)}</span></button>`
         }).join('')}
        </nav>
      </div>
      <div class="tray">
        ${btn('prof',teacher()+professor(complete),'mentor','aria-label="Hablar con Jaume e Il Professore"')}
        <div class="brief"></div>
        <div class="tray-actions"></div>
      </div>
    </section>
    <div class="map-foot">
       ${btn('journal',icon('seal')+`${badges()} de 10 sellos`,'collection')}
       ${area?btn('chapters','Capítulos '+icon('chev'),'chapters'):''}
       ${btn(found?'loft':'prof',found?'Buhardilla':'Pista de Jaume','whisper')}
       ${btn('practice',icon('retry')+(state.errors.length?' Pendientes ('+state.errors.length+')':' Repasar'),'practice')}
       ${soundBtn()}
    </div>`,top);
  brief();
  if(mantenerFoco)root.querySelector('.secret').focus({preventScroll:true});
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
    return btn('world',`${i?medallion(i-1):icon('book')}<span><small>${i===10?'Mundo 10 · Collegio della Luna':i?'Mundo '+i:'Prólogo'}</small><b>${esc(w.title)}</b></span>${state.done.length<first?icon('lock'):n===count?icon('check'):n+'/'+count}`,i===area?'chosen':'',`data-index="${i}"`)
  }).join('')}</div>`)
}
function chapterList(w){
  if(!w){goMap(Math.min(4,state.done.length));return}
  const world=worlds[w],first=5+30*(w-1),locked=first>state.done.length;
  const page=Math.min(4,Math.max(0,Math.floor((state.done.length-first)/6)));
  sheet(world.title,`<div class="postcard">${landscape(geometry(false,6,w,page),w,0,page,'postal',true)}</div>
    ${btn('visit',(w===10?'Visitar el colegio':'Explorar los 5 capítulos')+icon('play'),'secondary wide',`data-index="${w}"`)}
    <p>${esc(world.intro)}</p><div class="rows">${world.chapters.map((c,i)=>{
    const ix=first+i*6,count=Math.min(6,Math.max(0,state.done.length-ix));
    return btn('chapter',`<span><small>Capítulo ${i+1}</small><b>${esc(c.title)}</b></span>${state.done.length<ix?icon('lock'):count===6?icon('check'):count+'/6'}`,'',`data-index="${ix+Math.min(count,5)}" ${state.done.length<ix?'disabled':''}`)
  }).join('')}</div>${locked?`<p>Completa ${w===1?'el prólogo':'el mundo anterior'} para entrar. Puedes probar tres preguntas sin alterar tu partida.</p>${btn('sample','Probar 3 preguntas '+icon('arrow'),'primary wide',`data-index="${w}"`)}`:''}${btn('worlds',icon('left')+' Todos los mundos','link')}`)
}
function journal(){
  sheet('Mi cuaderno',`<div class="rank">${professor(true)}<div><small>${rank(state)}</small><h3>${state.done.length*xpPerLesson} XP · ${badges()}/10 sellos</h3><p>${Math.max(0,state.done.length-5)} de 300 misiones</p></div></div>
   <div class="rows notebook">
     ${btn('treasures',charm(state.found.at(-1)??0)+`<b>Secretos de Jaume</b><span>${state.found.length}/${clues.length}</span>`)}
     ${btn('album',envelope+`<b>Postales de Jaume</b><span>${state.cards.length}/50</span>`)}
     ${btn('cinema',icon('play')+`<b>Cine de plenos</b><span>${state.films.length}/${films.length}</span>`)}
   </div>
   ${state.found.length?btn('loft','Subir a la buhardilla','secondary wide'):''}
   <div class="seals">${worlds.slice(1).map((w,i)=>btn('world',medallion(i)+`<span>${esc(w.seal)}</span>`,i<badges()?'won':'waiting',`data-index="${i+1}" aria-label="${esc(w.seal)} · ${i<badges()?'conseguido':'pendiente'}"`)).join('')}</div>
   ${state.done.length>=5?btn('diploma',icon('crown')+(badges()===10?' Diploma de Maestro':' Diploma de aprendiz'),'secondary wide'):''}
   ${btn('sync',esc(passport.label)+' '+icon('chev'),'link wide')}
   ${btn('practice','Repasar mis preguntas '+icon('arrow'),'primary wide')}`)
}
function practice(){
  sheet('Tu mesa de repaso',`<p>Solo repites las preguntas que elijas repasar, en tandas de hasta diez. Cada acierto retira la pregunta de pendientes. Las guardadas se quedan hasta que quites la marca.</p>
    <div class="rows">${[['errors','Preguntas pendientes','retry'],['marks','Preguntas guardadas','save']].map(([list,title,sym])=>btn('study',icon(sym)+`<b>${title}</b><span>${state[list].length}</span>`,'',`data-list="${list}" ${state[list].length?'':'disabled'}`)).join('')}</div>
    <p>También puedes volver a cualquier parada completada desde el mapa. El repaso no duplica los XP.</p>${btn('worlds','Ver mundos '+icon('map'),'secondary wide')}`)
}
function talk(){
  const world=worlds[area],ch=world.chapters?.[section],found=state.found.includes(area);
  sheet('El profesor Jaume',`<div class="rank">${teacher()}<div><small>Consejo del obrador</small><p>${esc(hints[area])}</p></div></div>
    ${found?btn('loft','Entrar en la buhardilla','secondary wide'):`<p class="hint">${esc(clues[area][1])}</p>${btn('hint','Señalar el rincón '+icon('map'),'secondary wide')}`}
    <div class="rank">${professor(true)}<div><small>Il Professore</small><p>${esc(ch?ch.scene:world.intro)}</p></div></div>
    ${btn('close','¡Andiamo!','primary wide')}`);
  chime([523,659]);
}
function diploma(){
  sheet('Il Forno di Jaume',`<div class="certificate">${icon('crown')}<small>La Accademia · Società Segreta</small><h2>${badges()===10?'Maestro del Forno':'Diploma de aprendiz'}</h2><p>${badges()===10?'Has reunido los diez sellos y superado las 300 misiones del libro.':'Has superado las cinco lecciones del Libro Proibito.'}</p>${professor(true)}<i>Il Professore</i></div><p><a href="/bottega/#REC-01">Ponerlo en práctica en La Bottega →</a></p>`)
}
function help(){
  sheet('Cómo jugar',`<p>Elige la ficha roja y responde a todas las preguntas una vez. Al terminar pasas a la siguiente parada, con 30 XP la primera vez. Cada mundo acaba con un sello.</p>
   <p>Los fallos van a Pendientes. Acertar la pregunta en cualquier repaso la retira. Puedes seguir explorando y volver cuando quieras.</p>
   <p>Completa un bloque sin fallos para ganar una estrella y una de las veinte escenas del cine. También cuentan los bloques completos que repitas, sin duplicar XP.</p>
   <p>Hay un secreto en cada mapa, incluido el prólogo. Pide una pista a Jaume y busca un brillo. El primer hallazgo abre la buhardilla.</p>
   <p>Cada capítulo lleva una carta de Jaume en el decorado. Tócala para guardar su postal y un truco del oficio.</p>
   <p>Completar o repetir una lección suma el día a tu racha. Con tu cuenta, la partida se sincroniza entre dispositivos. Como invitado se queda en el navegador. Los ejercicios son simulaciones didácticas y los premios son simbólicos.</p>
   <p>Con teclado, usa 1, 2 o 3 para elegir y Entrar para continuar. Puedes cambiar el sonido aquí. ${soundBtn()}</p>`)
}

function hint(){
  panel.close();
  const target=root.querySelector('.secret');
  if(!target)return;
  target.classList.add('pointed');
  target.focus();
  setTimeout(()=>target.classList.remove('pointed'),6000)
}
function secret(){
  if(mode!=='map')return;
  const fresh=!state.found.includes(area);
  if(fresh){
    state.found.push(area);
    // El diálogo debe recordar el botón nuevo, también al girar el móvil.
    save();map(false,true);
    chime([392,494,659,784,988]);
  }
  keepsake(area,fresh)
}
function keepsake(i,fresh=false){
  if(!state.found.includes(i))return;
  const [title,,story]=clues[i];
  sheet(title,`<div class="centered"><div class="treasure">${charm(i)}</div>
    <small>${fresh?'¡Secreto descubierto!':'Colección de Jaume'} · ${state.found.length}/${clues.length}</small>
    <p>${esc(story)}</p>
    ${fresh&&state.found.length===1?'<p><b>Se ha abierto la buhardilla de Jaume.</b> Puedes volver desde tu cuaderno.</p>':''}
    ${fresh&&state.found.length===clues.length?'<p>¡Has completado la partitura de la orquesta! Suena en la buhardilla.</p>':''}
    ${btn('loft','Entrar en la buhardilla '+icon('arrow'),'primary wide')}
    ${btn('treasures','Ver la colección','link wide')}</div>`)
}
function treasures(){
  sheet('Secretos de Jaume',`<small>${state.found.length} de ${clues.length} · La partitura escondida</small>
    <p>${state.found.length?'Cada objeto guarda una nota. Reúne las once y la orquesta tocará para ti.':'En el prólogo y en cada mundo hay un objeto escondido. El primero abre mi buhardilla.'}</p>
    <div class="trinkets">${clues.map(([title],i)=>{
      const got=state.found.includes(i);
      return btn('keep',`${got?charm(i):icon('lock')}<span>${i?'M'+i:'Prólogo'}</span>`,got?'saved':'',`aria-label="${got?title:worlds[i].title+' · por descubrir'}" data-index="${i}" ${got?'':'disabled'}`)
    }).join('')}</div>
    ${state.found.length?btn('loft','Entrar en la buhardilla','primary wide'):''}
    ${!state.found.includes(area)?`<p class="hint">${esc(clues[area][1])}</p>${mode==='map'?btn('hint','Ver la pista en el mapa','secondary wide'):''}`:''}
    ${btn('journal',icon('left')+' Mi cuaderno','link wide')}`)
}
const cardId=()=>(area-1)*5+section;
function showCard(i,collect=false){
  const w=Math.floor(i/5)+1,c=i%5,chapter=worlds[w]?.chapters?.[c];
  if(!chapter)return;
  const fresh=!state.cards.includes(i);
  if(fresh){
    if(!collect||mode!=='map'||i!==cardId()||state.done.length<prologue+i*6)return;
    state.cards.push(i);save();
    root.querySelector('.postmark')?.classList.add('collected');
    chime([523,659,784,1047])
  }
  sheet(chapter.title,`<article class="letter ${fresh?'unfold':''}">
    <div class="postcard">${landscape(geometry(false,6,w,c),w,0,c,'letter',true)}</div>
    <div class="letter-head"><small>${fresh?'¡Nueva postal!':'Postal de Jaume'} · № ${num(i+1)} / 50</small>${medallion(w-1)}</div>
    <p>${esc(notes[w-1][c])}</p><i>Jaume</i></article>
    ${btn('close','Seguir explorando '+icon('arrow'),'primary wide')}
    ${btn('album','Ver mi álbum · '+state.cards.length+'/50','link wide')}`)
}
function album(){
  sheet('Postales de Jaume',`<small>${state.cards.length} de 50 · Álbum de viaje</small>
   <p>En cada capítulo, toca el sobre que hay junto a la ilustración. Guarda la postal y vuelve aquí para leer mi consejo.</p>
   <div class="post-album">${worlds.slice(1).map((w,j)=>`<div>
     <b>${j+1} · ${esc(w.title)}</b>
     <div>${w.chapters.map((c,k)=>{
       const i=j*5+k,got=state.cards.includes(i);
       return btn('card',got?medallion(j):num(i+1),got?'kept':'',`data-index="${i}" aria-label="${got?esc(c.title):'Por descubrir · '+(i+1)}" ${got?'':'disabled'}`)
     }).join('')}</div>
   </div>`).join('')}</div>
   ${btn('journal',icon('left')+' Mi cuaderno','link wide')}`)
}
function cinema(){
  sheet('Cine de plenos',`<small>${state.perfect.length} bloques con estrella · ${state.films.length}/${films.length} escenas</small>
    <p>En cada bloque sin fallos, Jaume estrena una escena. Toca una entrada dorada para volver a verla.</p>
    <div class="tickets">${films.map(([title],i)=>{
      const got=state.films.includes(i);
      return btn('replay',`<small>№ ${num(i+1)}</small>${got?icon('play'):icon('lock')}<b>${got?title:'Por descubrir'}</b>`,got?'saved':'',`data-index="${i}" ${got?'':'disabled'}`)
    }).join('')}</div>
    ${btn('journal',icon('left')+' Mi cuaderno','link wide')}`)
}
function replay(i){
  if(!state.films.includes(i))return;
  const [title,line]=films[i];
  sheet(title,`<div class="centered">${filmArt(i,state.hat,moves())}<p>${esc(line)}</p>
    ${btn('replay','Otra vez '+icon('retry'),'primary wide',`data-index="${i}"`)}
    ${btn('cinema',icon('left')+' Volver al cine','link wide')}</div>`);
  chime([523,659,784,1047])
}

const greetings=[
  '',
  'Mira la plaza desde el globo. Antes de aterrizar, elige el horno que visitarías primero.',
  'En este molino hay sacos gemelos. Uno esconde la harina que buscas. Mira bien las etiquetas.',
  'He dejado una jarra junto al acueducto. ¿Cuánta agua le falta a tu masa?',
  'Aquí hasta la masa más dormilona despierta. Acércate a los tarros y verás cómo respira.',
  'El reloj del obrador marca la hora del servicio. Para llegar a tiempo vamos a recorrerlo hacia atrás.',
  'Arriba las mangas. Hoy vas a sentir cuándo la masa se deja estirar.',
  'Los tomates han llegado antes que el tendero. Ayúdame a preparar la mesa.',
  'La llama azul ha despertado. Vigila el suelo del horno mientras yo me ocupo de la bóveda.',
  'Este telescopio también sirve para ver detalles pequeños. Busquemos la prueba que nos falta.',
  hallStories[0],
  'Recuerdo tu primera masa. Hoy cuelgo tu delantal en el gran salón, justo al lado del mío.'
];
function tourLink(w,c){
  history.replaceState(null,'',`#visita-${w}-${c+1}`)
}
function arrival(n,visit=false,c=0){
  if(visit)tourLink(n,c);
  const w=Math.min(n,10),final=n===11,destination=worlds[w];
  const heading=final?'Maestro del Forno':w===10?'Collegio della Luna':destination.title;
  const caption=final?'Ceremonia de graduación':(visit?'Visita · ':'Bienvenida · ')+'Mundo '+num(w);
  display('arrival',`<section class="paper centered welcome">
    <div class="vista">${landscape(geometry(false,6,w,c),w,0,final?4:c,'puerta',true)}${c?'':passage(n,moves())}</div>
    ${visit?`<div class="turn-pages">
      ${btn('visit',icon('left'),'round',`aria-label="Mundo anterior" data-index="${w===1?10:w-1}"`)}
      ${btn('worlds',icon('map')+' '+caption,'link')}
      ${btn('visit',icon('arrow'),'round',`aria-label="Mundo siguiente" data-index="${w===10?1:w+1}"`)}
    </div>`:`<small>${caption}</small>`}<h1>${esc(heading)}</h1>
    <div class="salute">${teacher(w===10)}<div><small>Profesor Jaume</small><p>${esc(!c?greetings[n]:w===10?hallStories[c]:notes[w-1][c])}</p></div></div>
    ${!final?`<div class="halls" aria-label="Visitar capítulos">${destination.chapters.map((chapter,i)=>btn('hall',String(i+1),'',`data-index="${i}" data-world="${w}" aria-label="${esc(chapter.title)}" aria-pressed="${i===c}"`)).join('')}</div>
      <b class="hall-name" aria-live="polite">${esc(destination.chapters[c].title)}</b>
      <p class="hall-clue">${esc(destination.chapters[c].scene)}</p>`:''}
    ${visit?btn('sample','Probar 3 preguntas '+icon('arrow'),'primary wide',`data-index="${w}" data-chapter="${c}"`):final?btn('diploma','Ver diploma '+icon('crown'),'primary wide'):btn('return','Entrar en '+esc(destination.title)+' '+icon('arrow'),'primary wide')}
    ${visit||final?btn('return',homeIcon(),'link'):''}
    ${btn('again',icon('retry')+' Repetir llegada','link',`data-index="${n}" data-visit="${visit}"`)}
  </section>`);
  document.body.classList.toggle('campus',w===10);
  chime(final?[392,494,587,784,988,1175,1568]:[392,494,587,659,784])
}
function hall(i,b){
  const w=Number(b.dataset.world),chapter=worlds[w].chapters[i];
  root.querySelector('.vista').innerHTML=landscape(geometry(false,6,w,i),w,0,i,'puerta',true);
  root.querySelector('.hall-name').textContent=chapter.title;
  root.querySelector('.hall-clue').textContent=chapter.scene;
  root.querySelector('.salute p').textContent=w===10?hallStories[i]:notes[w-1][i];
  root.querySelectorAll('.halls button').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
  const sample=root.querySelector('[data-do=sample]');
  if(sample){
    sample.dataset.chapter=i;
    tourLink(w,i)
  }
  root.querySelector('.vista').scrollIntoView({block:'nearest'});
  chime([392,494+i*55])
}

async function launch(list=null,preview=0,subset=null,chapter=0){
  const token=++request;
  if(panel.open)panel.close();
  display('loading','<p class="loading" role="status">Buscando la página…</p>');
  try{
    const lesson=lessons[selected];
    let questions;
    if(preview){
      const first=prologue+(preview-1)*30+chapter*6;
      const starters=(await Promise.all([0,1,2].map(k=>lessonData(first+k)))).flat();
      questions=['concept','calculation','diagnosis'].map((f,i)=>starters.find(q=>q.family===f&&(i!==2||q.data)));
    }else if(list){
      const ids=(subset?subset.filter(id=>state[list].includes(id)):state[list]).slice(0,10);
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
    playing={questions,lesson:rules,picks,fresh,list,preview,chapter,answered:false};
    if(picks.length||reviewing||selected<prologue||selected<state.done.length)paint();
    else{
      const w=worlds[area],c=w.chapters[section];
      display('intro',`<section class="paper centered">
        ${btn('home',homeIcon(),'link quit')}
        ${lesson.node===0?`<div class="postcard intro-view">${landscape(geometry(false,6,area,section),area,0,section,'intro',true)}</div>`:lesson.exam?medallion(area-1):teacher()}
        <small>${esc(w.title)} · ${lesson.exam?'Desafío':'Misión '+(lesson.node+1)}</small>
        <h1>${esc(c.title)}</h1>
        ${lesson.node===0&&section===0?`<p>${esc(w.intro)}</p>`:''}
        <p>${esc(lesson.node===0||lesson.exam?c.scene:missionText[lesson.node])}</p>${lesson.exam?`<p>${missionText[5]}</p>`:''}<p><strong>${chapterHints[lesson.node]} · Meta orientativa de ${lesson.required}/10</strong></p>
        ${btn('go','¡Vamos! '+icon('arrow'),'primary wide')}</section>`)
    }
  }catch(e){
    console.error(e);
    if(token!==request)return;
    display('error',`<section class="paper centered">${professor()}<h1>No llega este tomo</h1><p>El mapa sigue disponible. Comprueba tu conexión y vuelve a intentarlo.</p>
      ${btn('retryLoad','Reintentar','primary')} ${btn('home',homeIcon(),'link')}</section>`)
    root.querySelector('[data-do=retryLoad]').addEventListener('click',()=>launch(list,preview,subset,chapter),{once:true});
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
  const label=playing.preview?'Visita · '+worlds[playing.preview].chapters[playing.chapter].title:reviewing?(playing.list==='errors'?'Pendientes':'Guardadas'):area?worlds[area].chapters[section].title:lesson.title;
  const progress=`${picks.length+1} / ${count}`;
  display('lesson',`<section class="paper quiz">
   <div class="quiz-top">${btn('home',icon('left')+' Mapa','link')}
      <span>${esc(label)}</span>${soundBtn()}${playing.preview?'':markButton(q)}</div>
   <div class="progress"><div class="meter">${nodesMeter(count,Math.min(picks.length,count),r.missed)}</div><b>${progress}</b></div>
   <div class="guide">${r.index%2===0?teacher((playing.preview||area)===10):professor()}<small>${q.skill==='desenlace'?'Desenlace del capítulo':q.family?esc(family[q.family])+' · '+words[q.difficulty-1]:'Il Libro Proibito · Aprendiz'}</small></div>
   <h1>${esc(q.question)}</h1>
   ${q.data?dataTable(q):`<div class="answers">${q.options.map((o,i)=>btn('answer',`<span>${'ABC'[i]}</span><b>${esc(o)}</b>`,'option',`data-index="${i}"`)).join('')}</div>`}
   <div class="feedback" aria-live="polite"></div></section>`)
}
function answer(p){
  if(mode!=='lesson'||playing.answered)return;
  const {q,picks,lesson,questions,fresh}=playing;
  if(!q.options[p])return;
  playing.answered=true;
  const ok=p===q.correctIndex,wasPending=!playing.preview&&state.errors.includes(q.id);
  picks.push(p);if(!playing.preview)tick(state,q.id,ok);
  if(fresh&&lesson.id===lessons[state.done.length]?.id)state.run={id:lesson.id,picks:[...picks]};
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
  const endLabel=r.finished?'Ver resultado':'Continuar';
  box.innerHTML=`<div><strong>${ok?(wasPending?'¡Pendiente resuelta!':'¡Bravissimo!'):playing.preview?'Aprendemos del fallo':'Queda pendiente para después'}</strong>
    <p>${!ok?'La respuesta es «'+esc(q.options[q.correctIndex])+'». ':''}${esc(q.explanation)}</p>
    ${source?`<a href="/bottega/#${encodeURIComponent(source)}" target="_blank" rel="noopener">Consultar La Bottega ↗</a>`:''}
    </div>${btn('next',endLabel+' '+icon('arrow'),'primary')}`;
  const cat=root.querySelector('.guide .prof');
  if(cat)cat.outerHTML=professor(ok);
  if(ok)root.querySelector('.guide svg').classList.add('hop');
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
  const film=!reviewing&&r.perfect?drawFilm(state):null;
  const left=preview?0:questions.filter(q=>state.errors.includes(q.id)).length;
  const title=preview?'Fin de la visita':reviewing?(left?'Repaso terminado':'¡Todo al día en esta tanda!'):final?'Maestro del Forno':
    seal?worlds[area].seal:grad?'¡Diploma de aprendiz!':film!==null?films[film][0]:r.pass?'¡Bravissimo!':'¡Bloque completado!';
  const after=preview?'Tu partida sigue intacta.':reviewing?`Te quedan ${state.errors.length} preguntas pendientes en total.`:
    won?'+'+xpPerLesson+' XP · '+(seal?'Sello recuperado':grad?'Primer mundo desbloqueado':lesson.exam?'Capítulo completado':'Nueva parada desbloqueada'):'Bloque repasado';
  const action=final?'Ir a la graduación':grad?'Entrar en el primer mundo':seal?'Descubrir el próximo mundo':'Siguiente parada';
  save();status();
  if(won&&selected===prologue)import('../universo/senales.js').then(s=>s.mision(won,lesson.id)).catch(()=>{});
  if(won||film!==null)chime(seal||grad?[392,523,659,784,1047]:film!==null?[523,659,784,988,1047]:[523,659,784]);
  display('result',`<section class="paper centered result">
    ${film!==null?`<div class="screening">${filmArt(film,state.hat,moves())}</div>`:seal?medallion(area-1):teacher((preview||area)===10)}
    <small>${r.score} de ${questions.length} aciertos${film!==null?' · Pleno · Escena '+num(film+1):''}</small>
    <h1>${esc(title)}</h1>
    ${film!==null?`<p>${esc(films[film][1])}</p>`:''}
    <b>${after}</b>
    ${won&&lesson.exam?`<p>${esc(worlds[area].chapters[section].resolution)} ${seal?esc(worlds[area].ending):''}</p>`:''}
    ${left?`<p class="hint">${left===1?'Queda una pregunta de esta tanda':'Quedan '+left+' preguntas de esta tanda'} en <b>Pendientes</b>. Puedes seguir y volver cuando quieras.</p>`:''}
    ${won?btn('advance',action+' '+icon('arrow'),'primary wide'):
      preview?btn('worlds','Ver otros mundos '+icon('map'),'primary wide'):btn('return','Volver al mapa '+icon('map'),'primary wide')}
    ${left?btn('resolve',(left===1?'Resolver la pendiente':'Resolver solo estas '+left)+' '+icon('retry'),'secondary wide'):''}
    ${grad||final?btn('diploma','Ver diploma '+icon('crown'),'secondary wide'):''}
    ${list&&state[list].length?btn('practice','Volver al repaso','secondary wide'):''}
    ${film!==null?btn('cinema','Mi cine '+icon('play'),'link'):''}
    ${won||preview?btn('home',homeIcon(),'link'):''}
    </section>`);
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
  sync:syncInfo,refresh:async()=>{await passport.sync(true);if(panel.open)syncInfo()},join:joinGuest,
  separate:()=>{ignoreGuest=true;profileBar()},
  postcard:()=>showCard(cardId(),true),album,card:i=>showCard(i),
  ...band.actions,hint,secret,keep:i=>keepsake(i),treasures,cinema,replay,
  visit:w=>arrival(w,true),again:(i,b)=>arrival(i,b.dataset.visit==='true'),hall,
  resolve:()=>launch('errors',0,playing.questions.map(q=>q.id)),
  enter:()=>openBook(),sample:(w,b)=>launch(null,w,null,Number(b.dataset.chapter)||0),reload:start,close:()=>panel.close(),prof:talk,worlds:worldList,chapters:()=>chapterList(area),world:chapterList,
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
  if(panel.open)return band.hotkey(e);
  if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||mode!=='lesson')return;
  if(/^[123]$/.test(e.key))answer(Number(e.key)-1);
  if(e.key==='Escape')actions.home();
});
small.addEventListener('change',()=>{
  if(mode!=='map')return;
  if(panel.open)panel.addEventListener('close',()=>{if(mode==='map')map(false)},{once:true});
  else map(false)
});
start();
