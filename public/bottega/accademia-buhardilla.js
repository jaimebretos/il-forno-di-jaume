import {maestro,loft,singer,names,tones,newPhrase,clues} from './accademia-taller.js?v=viaje3';
import {musicRounds} from './accademia-rules.js';

// Solo vive mientras la sala está abierta. No se toca el intento de la aventura.
export function orchestra({panel,sheet,btn,soundBtn,chime,save,getState}){
  let room=null;
  const timers=new Set();
  function later(fn,ms){
    const id=setTimeout(()=>{timers.delete(id);if(room)fn()},ms);
    timers.add(id);
  }
  function stop(){
    timers.forEach(clearTimeout);
    timers.clear();
    room=null;
  }
  panel.addEventListener('close',()=>{if(!panel.open)stop()});
  const el=sel=>panel.querySelector(sel);
  function open(){
    const state=getState();
    if(!state.found.length)return;
    const complete=state.found.length===clues.length;
    sheet('La buhardilla de Jaume',`
      <div class="loft-stage">${loft()}
        ${btn('poke',maestro(state.hat),'director','aria-label="Saludar al profesor Jaume"')}
      </div>
      <div class="keys">${names.map((name,i)=>btn('note',singer(i)+`<span><b>${i+1}</b> ${name}</span>`,'key',`data-index="${i}"`)).join('')}</div>
      <div class="record">${soundBtn()}<div><small>La orquesta de masas</small><b>Récord de rondas · <span id="record">${state.record}</span>/${musicRounds}</b></div></div>
      <div class="scoreboard" role="status" aria-atomic="true">Toca para improvisar. Cuando Jaume dirija, repite el orden en que se iluminan las masas.</div>
      ${btn('conduct','Jugar con Jaume','primary wide')}
      ${complete?btn('concert','Tocar la partitura de los once secretos','secondary wide'):''}
      <p class="aside" aria-live="polite">${state.hat?'¡Qué bien le sienta el gorro al director!':'Dicen que, si saludas tres veces al director, se pone de gala.'}</p>
      ${btn('treasures','Ver mis secretos','link wide')}`);
    room={phase:'free',phrase:[],index:0,taps:0};
  }
  function poke(_,b){
    if(!room)return;
    const state=getState();
    room.taps++;
    chime([392,523+room.taps%3*110]);
    if(state.hat){el('.aside').textContent='¡Un bis para el público de la buhardilla!';return}
    if(room.taps<3){el('.aside').textContent=room.taps===1?'¡Buonasera! ¿Me llamabas?':'Un momento, que me preparo…';return}
    state.hat=true;save();
    b.innerHTML=maestro(true);
    el('.aside').textContent='¡Gorro de gala conseguido! Jaume lo llevará también en el mapa.';
    const portrait=document.querySelector('body:not(.campus) #academy .mentor .maestro');
    if(portrait)portrait.outerHTML=maestro(true);
  }
  function message(text,label=''){
    el('.scoreboard').textContent=text;
    const next=el('[data-do=conduct]');
    next.disabled=!label;
    next.textContent=label||'Sigue el ritmo…'
  }
  function sound(i){
    const key=el(`.key[data-index="${i}"]`);
    const id=(Number(key.dataset.strike)||0)+1;
    key.dataset.strike=id;
    key.classList.add('lit');
    later(()=>{if(Number(key.dataset.strike)===id)key.classList.remove('lit')},465);
    chime([tones[i]])
  }
  function perform(sequence,concert=false){
    room.phase='show';
    room.index=0;
    if(getState().sound)chime([330]);
    const start=concert?'¡El gran concierto!':'Ronda '+(sequence.length-2)+' · Fíjate en las luces';
    message(start);
    el('[data-do=concert]')?.setAttribute('disabled','');
    sequence.forEach((v,i)=>later(()=>{
      sound(v);
      message((concert?'Forno Mágico':'Jaume toca')+' · '+(v+1)+' '+names[v]);
    },510+i*695));
    later(()=>{
      el('[data-do=concert]')?.removeAttribute('disabled');
      if(concert){room.phase='free';message('Las once piezas ya suenan juntas. ¡Bravissimo!','Jugar con Jaume')}
      else{room.phase='play';message('Tu turno · 0 de '+sequence.length+' notas','Volver a escuchar')}
    },510+sequence.length*695)
  }
  function conduct(){
    if(!room||room.phase==='show')return;
    if(room.phase==='free')room.phrase=[];
    if(['free','next'].includes(room.phase))room.phrase=newPhrase(room.phrase);
    perform(room.phrase)
  }
  function note(i){
    if(!room||room.phase==='show')return;
    sound(i);
    const {phrase,phase}=room;
    if(phase!=='play')return;
    if(phrase[room.index]!==i){
      room.phase='retry';
      message('¡Casi! Aquí tocaba '+names[phrase[room.index]]+'. Conservas esta ronda.','Repetir la melodía');
      return
    }
    room.index++;
    if(room.index<phrase.length){
      message('Tu turno · '+room.index+' de '+phrase.length+' notas','Volver a escuchar');
      return
    }
    const n=phrase.length-2,state=getState();
    if(n>state.record){state.record=n;el('#record').textContent=n;save()}
    const full=n===musicRounds;
    room.phase=full?'free':'next';
    message(full?'¡Ovación en el ático! Has dirigido las cinco rondas.':'¡A tempo! La siguiente lleva una nota más.',full?'Otra partida':'Siguiente ronda');
    chime(full?[392,494,587,784,988,1175]:[587,784])
  }
  function concert(){
    if(room&&room.phase!=='show'&&getState().found.length===clues.length)perform([0,2,1,3,2,0,1,2,3,1,3],true)
  }
  function hotkey(e){
    if(room&&panel.open&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&/^[1234]$/.test(e.key))note(Number(e.key)-1)
  }
  return {stop,hotkey,actions:{loft:open,poke,note,conduct,concert}}
}
