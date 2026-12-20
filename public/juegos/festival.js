import {sesiones,cargar} from './sesiones.js';
import {soundtrack} from './sonido.js';
import {art} from './arte.js';
import {titles} from './catalogo.js';
import {foods,names} from './reglas.js';

export const editions={
  navidad:{tag:'Nochebuena',greeting:'¡Buon Natale!',tip:'Mantén y suelta para lanzar. A para Diavola, D para Margherita. S activa el turbo, P pausa.',color:'#a41831',paper:'#ffefc7',load:()=>import('./navidad.js')},
  doomsday:{tag:'Batalla final',greeting:'¡Nápoles a salvo!',tip:'Toca para cambiar de altura. En el duelo toca al coincidir los aros.',color:'#00583e',paper:'#aaffce',load:()=>import('./doomsday.js')},
  nonna:{tag:'La famiglia',tip:'Repite la receta en el mismo orden',color:'#21604a',paper:'#ffe1a3',load:()=>import('./nonna.js')}
};

for(const [id,[,tag,tip,,color]] of Object.entries(sesiones)){
  editions[id]={tag,tip,color,paper:'#fff2d6',load:async()=>({[id]:await cargar(id)})}
}

export async function prepare(id){
  if(id==='vicolo')return (await import('../vicolo/carrera.js')).play;
  const edition=editions[id];
  if(!document.querySelector('link[href="/juegos/festival.css"]')){
    await new Promise((resolve,reject)=>{
      const css=document.createElement('link');
      css.rel='stylesheet';css.href='/juegos/festival.css';
      css.onload=resolve;css.onerror=()=>{css.remove();reject(Error('Estilos no disponibles'))};
      document.head.append(css)
    })
  }
  const make=(await edition.load())[id];
  const {recibir}=id==='navidad'?await import('./portada.js'):{};
  return invitation=>{
    const play=()=>openGame(id,edition,make,invitation);
    if(recibir&&invitation&&!document.querySelector('dialog[open]'))return recibir(invitation,play);
    play()
  };
}

function openGame(id,edition,make,invitation){
  if(document.querySelector('dialog[open]'))return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const box=document.createElement('dialog');
  box.id='festival';
  if(sesiones[id]){
    box.classList.add('estreno');
    box.dataset.juego=id;

  }
  const audio=id==='nonna'?null:soundtrack(id);
  if(audio&&!sesiones[id])box.dataset.theme=id;
  box.style.setProperty('--acento',edition.color);
  box.style.setProperty('--papel',edition.paper);
  box.setAttribute('aria-label',titles[id]);
  box.innerHTML=`
    <div class="escenario">
      <canvas class="escena" autofocus tabindex="-1" aria-label="${edition.tip}"></canvas>
      <div class="marcador">
        <b class="puntos"></b>
        <button class="audio" aria-label="Silenciar sonido" aria-pressed="true" hidden>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 9H7L12 4V20L7 15H3Z" fill="currentColor"/>
            <path class="ondas" d="M16 8Q20 12 16 16M19 5Q26 12 19 19"/>
            <path class="mute" d="M16 9L22 15M16 15L22 9"/>
          </svg>
        </button>
        <button class="pausa" aria-label="Pausa"></button>
        <button class="salir">${invitation?'Ir a la carta':'Salir'}</button>
      </div>
      <button class="turbo" aria-keyshortcuts="s ArrowDown" hidden></button>
      <div class="tiempo"><i></i></div>
      <div class="pie ${id==='nonna'?'cocina':''}">
        <div class="frase"></div>
        <span class="lector" role="status"></span>
        <div class="teclas"></div>
      </div>
      <div class="descanso" hidden><button>Seguir jugando</button></div>
      <div class="fin" hidden><section>
        <small>★ IL FORNO DI JAUME ★</small>
        <h2>${invitation?'¡Invitación activa!':edition.greeting||'¡Reto completado!'}</h2>
        <div class="postal"><canvas width="620" height="430"></canvas><h3>${titles[id]}</h3></div>
        <strong class="rango"></strong><p class="resumen"></p>
        <hr><p class="limite"></p>
        <button class="continuar">${invitation?'Elegir mis pizzas':'Volver a los juegos'}</button>
        <button class="repetir">Otra partida</button>
      </section></div>
    </div>`;
  const $=s=>box.querySelector(s);
  if(invitation?.eventInfo){
    $('.salir').textContent='Ver invitación';
    $('.continuar').textContent='Volver a la invitación';
    $('.fin h2').textContent='¡Estás invitado!';
  }
  const scene=$('.escena'), game=make(art(scene),reduced);
  if(game.tint)box.style.setProperty('--tono',game.tint);
  const keys=$('.teclas'),pause=$('.pausa'),speech=$('.lector'),hint=$('.frase'),score=$('.puntos'),bar=$('.tiempo i');
  const controller=new AbortController();
  const on=(el,event,fn)=>el.addEventListener(event,fn,{signal:controller.signal});
  if(audio?.available){
    game.connect(audio.play);
    const button=$('.audio');
    button.hidden=false;
    const setAudio=enabled=>{
      button.setAttribute('aria-pressed',String(enabled));
      button.setAttribute('aria-label',enabled?'Silenciar sonido':'Activar sonido');
    };
    let muted=false;
    try{muted=sessionStorage.getItem('ifj_mute')==='1'}catch{}
    if(muted)setAudio(audio.toggle());
    else if((!invitation||game.start)&&navigator.userActivation?.isActive)audio.unlock();
    on(button,'click',()=>{
      const enabled=audio.toggle();
      setAudio(enabled);
      try{sessionStorage.setItem('ifj_mute',enabled?'0':'1')}catch{}
    })
  }
  const turbo=$('.turbo');
  let pointer,press;
  function reset(){
    pointer=null;press=null;game.cancel?.()
  }
  let elapsed=0,intro=(reduced||game.start)?0:3.2,finish=0,frameId,previous,paused=false,done=false,layout;
  function close(){
    audio?.close();controller.abort();cancelAnimationFrame(frameId);box.close();box.remove()
  }
  function exit(){
    close();
    if(invitation?.onExit)invitation.onExit();
    else if(invitation)location.hash='carta';
    else document.querySelector('#start')?.focus()
  }
  function toggle(){
    if(done)return;
    reset();
    paused=!paused;
    turbo.inert=paused;
    audio?.pause(paused);
    $('.pie').inert=paused;
    $('.marcador').inert=paused;
    $('.descanso').hidden=!paused;
    pause.setAttribute('aria-label',paused?'Reanudar':'Pausa');
    if(paused){
      cancelAnimationFrame(frameId);$('.descanso button').focus()
    }else{
      scene.focus({preventScroll:true});previous=undefined;frameId=requestAnimationFrame(frame)
    }
  }
  function fire(id){
    if(done||paused||finish)return;
    audio?.unlock();
    if(intro>0){intro=0;refresh();return}
    game.fire(id);refresh()
  }
  function controls(){
    const buttons=game.choices||(!intro&&game.actions);
    if(buttons){
      if(layout!==buttons){
        layout=buttons;
        keys.classList.toggle('doble',!!game.actions);
        keys.replaceChildren(...layout.map(id=>{
          const b=document.createElement('button'),icon=document.createElement('canvas');
          const index=foods.indexOf(id);
          const label=game.labels?.[id]||names[index];
          b.append(icon,label);b.type='button';
          b.dataset.kind=id;
          b.setAttribute('aria-label',label);
          const g=art(icon,64,64);g.ingredient(id,32,33,1.14);
          if(game.hold){
            b.setAttribute('aria-keyshortcuts',id===layout[0]?'a ArrowLeft':'d ArrowRight');
            b.onclick=e=>{if(e.detail===0)fire(id)}
          }else b.onclick=()=>fire(id);
          return b
        }))
      }
      const lock=!!game.choices&&(!game.listening||intro>0);
      if(keys.firstChild.disabled!==lock)for(const button of keys.children)button.disabled=lock;
    }else{
      if(!keys.firstChild||layout){
        layout=null;
        keys.classList.remove('doble');
        const b=document.createElement('button');
        b.onclick=()=>fire();keys.replaceChildren(b)
      }
      const label=intro?'Saltar intro':game.action;
      if(keys.firstChild.textContent!==label)keys.firstChild.textContent=label
    }
    if(audio){
      keys.classList.toggle('intro',intro>0);
      keys.classList.toggle('listo',!!game.ready&&!intro&&game.guide!==false);
      if(game.actions&&!intro){
        for(const b of keys.children)b.classList.toggle('pedido',!game.order||b.dataset.kind===game.order)
      }
    }
  }
  function refresh(){
    const msg=finish?game.end:intro>0?game.intro(3.2-intro):game.hint();
    const spoken=(!finish&&!intro&&game.spoken)||msg;
    if(hint.textContent!==msg)hint.textContent=msg;
    if(speech.textContent!==spoken)speech.textContent=spoken;
    if(score.textContent!==game.score())score.textContent=game.score();
    const remaining=Math.max(0,1-elapsed/game.duration);
    bar.style.transform='scaleX('+remaining+')';
    if(keys.hidden!==Boolean(finish))keys.hidden=Boolean(finish);
    if(game.turbo){
      const hide=!!finish||!game.actions;
      if(turbo.hidden!==hide)turbo.hidden=hide;
      if(!hide&&turbo.textContent!==game.turboLabel)turbo.textContent=game.turboLabel;
      if(hide&&(press||pointer))reset()
    }
    controls()
  }
  function result(){
    done=true;
    const [rank,stats]=game.result();
    $('.rango').textContent=rank;$('.resumen').textContent=stats;
    $('.limite').textContent=invitation?.eventInfo || (invitation?
      [invitation.max?'Hasta '+invitation.max+(Number(invitation.max)===1?' pizza.':' pizzas.'):'',invitation.address,'Elige fecha y hora al reservar.'].filter(Boolean).join(' '):
      'Partida de demostración · Sin canje');
    const postcard=$('.postal canvas');
    const christmas=id==='navidad';
    if(christmas)$('.postal h3').textContent=game.end;
    const crop=sesiones[id]?[202/760,258/760]:[christmas ? .24:.25,.36];
    if(sesiones[id]){
      postcard.height=410;
      postcard.style.filter=scene.style.filter;
      postcard.setAttribute('aria-label',game.end)
    }
    postcard.getContext('2d').drawImage(scene,0,scene.height*crop[0],scene.width,scene.height*crop[1],0,0,postcard.width,postcard.height);
    $('.pie').hidden=true;$('.marcador').hidden=true;$('.tiempo').hidden=true;
    $('.fin').hidden=false;$('.continuar').focus({preventScroll:true})
  }
  function frame(now){
    if(done||paused)return;
    if(previous!==undefined && now-previous<13){frameId=requestAnimationFrame(frame);return}
    const dt=previous===undefined?0:Math.min(.1,(now-previous)/1000);
    previous=now;
    if(intro>0)intro=Math.max(0,intro-dt);
    else if(finish){
      if(game.finalSound&&finish<2.1&&finish+dt>=2.1)audio?.play('launch');
      finish+=dt
    }
    else{
      elapsed+=dt;
      audio?.tick(elapsed);
      if(game.step(dt,elapsed)||elapsed>=game.duration){
        finish=.001;audio?.play(game.finalSound||'final')
      }
    }
    const finalLength=game.finalSeconds||2.2;
    const ending=reduced&&finish?finalLength:finish;
    game.render(intro>0?3.2-intro:elapsed+ending,intro>0,ending);
    refresh();
    if(finish >= (reduced ? .65 : finalLength)){result();return}
    frameId=requestAnimationFrame(frame)
  }
  on(document,'visibilitychange',()=>{if(document.hidden&&!paused)toggle()});
  on(window,'pagehide',()=>{if(!paused)toggle()});
  on(box,'cancel',e=>{e.preventDefault();exit()});
  on(box,'keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||done)return;
    if(game.key&&!paused&&!done&&!finish&&!intro&&/^(Arrow(Left|Right|Up|Down)|[1-9])$/.test(e.key)){
      e.preventDefault();audio?.unlock();game.key(e.key);refresh();return
    }
    if(e.repeat){if(e.code==='Space')e.preventDefault();return}
    if(e.key.toLowerCase()==='p'){toggle();return}
    if(paused)return;
    if(game.actions&&!intro&&!finish){
      const key=e.key.toLowerCase();
      if(game.hold){
        if(key==='s'||key==='arrowdown'){e.preventDefault();boost();return}
        if(key==='h'){game.secret();return}
        const side=['a','arrowleft','1'].includes(key)?0:['d','arrowright','2'].includes(key)?1:-1;
        if(side>=0||e.code==='Space'&&e.target.tagName!=='BUTTON'){
          e.preventDefault();
          if(!press&&!pointer){
            const kind=game.actions[Math.max(0,side)];
            press={code:e.code,kind};game.hold(kind)
          }
          return
        }
      }
      if(['a','d','arrowleft','arrowright','1','2'].includes(key)){
        e.preventDefault();fire(game.actions[['a','arrowleft','1'].includes(key)?0:1]);return
      }
    }
    if(game.choices && /^[1-6]$/.test(e.key))fire(game.choices[Number(e.key)-1]);
    if(e.code==='Space' && e.target.tagName!=='BUTTON'){
      e.preventDefault();if(!game.choices||intro>0)fire()
    }
  });
  function boost(){
    if(!game.actions||done||paused||finish)return;
    reset();audio?.unlock();game.turbo();refresh()
  }
  if(game.touch){
    const send=(e,phase)=>{
      const r=scene.getBoundingClientRect();
      game.touch(phase,390*(e.clientX-r.left)/r.width,760*(e.clientY-r.top)/r.height);
      refresh()
    };
    on(scene,'pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||paused||done||finish)return;
      if(intro){fire();return}
      audio?.unlock();scene.focus({preventScroll:true});
      pointer=e.pointerId;scene.setPointerCapture(pointer);send(e,'down')
    });
    on(scene,'pointermove',e=>{if(pointer===e.pointerId&&!finish)send(e,'move')});
    on(scene,'pointerup',e=>{
      if(pointer===e.pointerId&&!finish){pointer=null;send(e,'up')}
    });
    on(scene,'pointercancel',reset);
    on(scene,'lostpointercapture',e=>{if(pointer===e.pointerId)reset()});
    on(window,'blur',reset)
  }
  if(game.hold){
    on(turbo,'click',boost);
    on(box,'keyup',e=>{
      if(press&&e.code===press.code){const {kind}=press;press=null;fire(kind)}
    });
    on(window,'blur',reset);
    function begin(e){
      if(!e.isPrimary||e.button!==0||press||pointer||paused||done||finish||!game.actions)return;
      const btn=e.target.closest('[data-kind]');
      if(!btn&&e.target!==scene)return;
      const r=scene.getBoundingClientRect();
      const x=390*(e.clientX-r.left)/r.width,y=760*(e.clientY-r.top)/r.height;
      if(!btn&&game.secret(x,y))return;
      const kind=btn?.dataset.kind||game.actions[x<195?0:1];
      pointer={id:e.pointerId,y:e.clientY,kind};
      e.currentTarget.setPointerCapture(e.pointerId);
      game.hold(kind)
    }
    on(keys,'pointerdown',begin);
    on(scene,'pointerdown',begin);
    on(box,'pointerup',e=>{
      if(pointer?.id!==e.pointerId)return;
      const {kind,y}=pointer;pointer=null;
      if(e.clientY-y>39)boost();else fire(kind)
    });
    on(box,'pointercancel',reset);
    on(box,'lostpointercapture',e=>{if(pointer?.id===e.pointerId)reset()})
  }
  on(scene,'pointerdown',e=>{
    if(game.touch||!e.isPrimary||e.button!==0||game.choices&&!intro||game.hold&&game.actions)return;
    const side=e.offsetX<scene.clientWidth/2?0:1;
    fire(game.actions?.[side])
  });
  on(pause,'click',toggle);on($('.descanso button'),'click',toggle);
  on($('.salir'),'click',exit);on($('.continuar'),'click',exit);
  on($('.repetir'),'click',()=>{close();openGame(id,edition,make,invitation)});
  game.start?.();
  refresh();
  document.body.append(box);box.showModal();
  frameId=requestAnimationFrame(frame)
}
