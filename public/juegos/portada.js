import {portadaSVG} from './escenas.js';
import {protagonistas,retrato} from './elenco.js';
import {animar} from './vector.js';
import {sesiones,cargar} from './sesiones.js';
import {art} from './arte.js';
import {titles} from './catalogo.js';

const historias={
  vicolo:['El ticket dorado','Ciro te ha robado la invitación.\n¡Píllalo antes de que se enfríe la pizza!','Perseguir a Ciro'],
  navidad:['Una entrega de alto vuelo','Esta noche, Papá Noel reparte pizzas.\n¿Le echas una mano?','Lanzar la primera pizza'],
  doomsday:['El último horno','Il Basilico ha roto tu ticket.\nSalta de un mundo a otro para recuperarlo.','Atravesar el portal'],
  nonna:['La prueba de la Nonna','Recuerda el orden de los ingredientes.\nY por lo que más quieras, ni una piña.','Aceptar el desafío'],
  ...Object.fromEntries(Object.entries(sesiones).map(([id,ficha])=>[id,ficha.slice(1,4)])),
};

export function mount(root,id,start,exit){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const events=new AbortController(),on=(el,name,fn)=>el.addEventListener(name,fn,{signal:events.signal});
  const ficha=protagonistas[id],svg=portadaSVG(id);
  const [label,copy,verb]=historias[id];
  root.style.setProperty('--tono',sesiones[id]?.[4]||({vicolo:'#194659',nonna:'#235346',navidad:'#712239',doomsday:'#014944'})[id]);
  root.innerHTML=`<div class="cartel">
    <header><div class="marca-forno">Il Forno di Jaume</div><h1></h1></header>
    <div class="escaparate">
      <div class="lamina"><canvas hidden aria-hidden="true"></canvas>
        <div class="reverso" id="ficha-forno" aria-hidden="true"><div class="medallon"></div><q></q></div>
      </div>
      <button type="button" class="reparto" aria-controls="ficha-forno" aria-expanded="false">
        <span><strong></strong><small></small></span><b>Ver ficha</b>
      </button>
    </div>
    <section>
      <div aria-live="polite" aria-atomic="true"><h2></h2><p class="cuento"></p></div>
      <button class="jugar" id="start"><span></span><span aria-hidden="true">→</span></button>
      <div class="finales" hidden><button type="button" aria-pressed="false">Final cómico</button><button type="button" aria-pressed="false">Final de éxito</button></div>
      <p class="aviso" role="status"></p>
    </section>
    <footer><button class="otra"></button><button class="salida" aria-pressed="false">Apagar la luz</button></footer>
  </div>`;
  const $=s=>root.querySelector(s),btn=$('.jugar'),canvas=$('canvas'),finales=$('.finales');
  $('.cartel').dataset.portada=id;
  $('h1').textContent=titles[id];
  $('h2').textContent=label;
  $('.lamina').prepend(svg);
  $('.reparto strong').textContent=ficha.nombre;
  $('.reparto small').textContent=ficha.rol;
  $('.reverso q').textContent=ficha.frase;
  $('.reverso').style.setProperty('--acento',ficha.color);
  $('.cuento').textContent=copy;
  $('.jugar span').textContent=verb;
  $('.otra').textContent=exit?'Ver invitación':'Ver todos los juegos';
  finales.hidden=!!exit||!sesiones[id];
  let preview,game,frame,portrait,revision=0,playing=false,turned=false;
  function motion(){
    const active=!playing&&!document.hidden&&!reduced.matches;
    animar(svg,active&&!turned&&preview===undefined);
    if(portrait)animar(portrait,active&&turned)
  }
  function flip(back){
    turned=back;
    if(back&&!portrait){
      portrait=retrato(ficha.id,{saludo:1,gesto:1});
      $('.medallon').append(portrait)
    }
    $('.escaparate').classList.toggle('volteada',back);
    $('.reparto').setAttribute('aria-expanded',String(back));
    $('.reverso').setAttribute('aria-hidden',String(!back));
    $('.reparto b').textContent=back?'Ver juego':'Ver ficha';
    motion()
  }
  on($('.reparto'),'click',()=>{
    revision++;
    if(preview!==undefined)show(undefined);
    flip(!turned)
  });
  function show(ending){
    if(turned)flip(false);
    cancelAnimationFrame(frame);
    preview=ending;
    const menu=ending===undefined;
    svg.style.display=menu?'':'none';
    canvas.hidden=menu;
    for(const [i,b] of [...finales.children].entries())b.setAttribute('aria-pressed',String(ending===!!i));
    $('.cuento').textContent=menu?copy:game.preview(ending);
    motion();
    if(menu)return;
    const from=performance.now();
    function draw(now){
      const t=reduced.matches?game.finalSeconds:Math.max(0,now-from)*.001;
      game.poster(t,ending);
      if(t<game.finalSeconds)frame=requestAnimationFrame(draw)
    }
    draw(from)
  }
  on(reduced,'change',()=>turned?motion():show(preview));
  on(document,'visibilitychange',motion);
  motion();
  // El motor y el lienzo de los desenlaces solo se crean al pedir un adelanto.
  Array.from(finales.children).forEach((button,i)=>on(button,'click',async()=>{
    const seq=++revision;
    $('.aviso').textContent='';
    if(!game){
      try{
        const make=await cargar(id);
        if(seq!==revision)return;
        game=make(art(canvas,390,324),reduced.matches)
      }catch{
        if(seq===revision)$('.aviso').textContent='No se pudo cargar el final. Puedes iniciar la partida.';
        return
      }
    }
    show(preview===!!i?undefined:!!i)
  }));
  on(btn,'click',async()=>{
    btn.disabled=true;playing=true;revision++;show(undefined);
    try{
      await start(id);
      const dialog=document.querySelector('dialog[open]');
      if(dialog&&root.isConnected){
        const observer=new MutationObserver(()=>{
          if(document.querySelector('dialog[open]'))return;
          observer.disconnect();playing=false;motion();btn.focus({preventScroll:true})
        });
        observer.observe(document.body,{childList:true})
      }else if(root.isConnected){playing=false;motion()}
    }catch{
      playing=false;motion();$('.aviso').textContent='No se pudo abrir la partida. Vuelve a intentarlo.'
    }finally{btn.disabled=false}
  });
  on($('.otra'),'click',()=>exit?exit():location.assign('/juegos/'));
  on($('.salida'),'click',()=>{
    const off=root.classList.toggle('apagada');
    $('.salida').setAttribute('aria-pressed',String(off));
    $('.salida').textContent=off?'Encender la luz':'Apagar la luz'
  });
  return ()=>{revision++;cancelAnimationFrame(frame);animar(svg,false);if(portrait)animar(portrait,false);events.abort()}
}

export function recibir(invitation,play){
  const modal=document.createElement('dialog');
  modal.id='forno-entrada';modal.className='forno-sala';
  modal.setAttribute('aria-label',titles.navidad);
  function close(){dispose();modal.close();modal.remove()}
  function exit(){close();if(invitation.onExit)invitation.onExit();else location.hash='carta'}
  const dispose=mount(modal,'navidad',()=>{close();play()},exit);
  modal.addEventListener('cancel',e=>{e.preventDefault();exit()});
  document.body.append(modal);modal.showModal()
}
