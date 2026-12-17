import {art} from './arte.js';
import {titles} from './catalogo.js';
import {foods,names} from './reglas.js';

export const editions={
  navidad:{tag:'Navidad',tip:'Lanza cuando la chimenea esté verde',color:'#b22d29',paper:'#ffe6b4',load:()=>import('./navidad.js')},
  doomsday:{tag:'Multiverso',tip:'Iguala el símbolo del siguiente portal',color:'#254969',paper:'#aaf0dc',load:()=>import('./doomsday.js')},
  nonna:{tag:'La famiglia',tip:'Repite la receta en el mismo orden',color:'#21604a',paper:'#ffe1a3',load:()=>import('./nonna.js')}
};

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
  return invitation=>openGame(id,edition,make,invitation);
}

function openGame(id,edition,make,invitation){
  if(document.querySelector('dialog[open]'))return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const box=document.createElement('dialog');
  box.id='festival';
  box.style.setProperty('--acento',edition.color);
  box.style.setProperty('--papel',edition.paper);
  box.setAttribute('aria-label',titles[id]);
  box.innerHTML=`
    <div class="escenario">
      <canvas class="escena" autofocus tabindex="-1" aria-label="${edition.tip}"></canvas>
      <div class="marcador">
        <b class="puntos"></b><button class="pausa" aria-label="Pausa"></button>
        <button class="salir">${invitation?'Ir a la carta':'Salir'}</button>
      </div>
      <div class="tiempo"><i></i></div>
      <div class="pie ${id==='nonna'?'cocina':''}">
        <div class="frase"></div>
        <span class="lector" role="status"></span>
        <div class="teclas"></div>
      </div>
      <div class="descanso" hidden><button>Seguir jugando</button></div>
      <div class="fin" hidden><section>
        <small>★ IL FORNO DI JAUME ★</small>
        <h2>${invitation?'¡Invitación activa!':'¡Reto completado!'}</h2>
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
  const keys=$('.teclas'),pause=$('.pausa'),speech=$('.lector'),hint=$('.frase'),score=$('.puntos'),bar=$('.tiempo i');
  const controller=new AbortController();
  const on=(el,event,fn)=>el.addEventListener(event,fn,{signal:controller.signal});
  let elapsed=0,intro=reduced?0:3.2,finish=0,frameId,previous,paused=false,done=false,layout;
  function close(){
    controller.abort();cancelAnimationFrame(frameId);box.close();box.remove()
  }
  function exit(){
    close();
    if(invitation?.onExit)invitation.onExit();
    else if(invitation)location.hash='carta';
    else document.querySelector('#start')?.focus()
  }
  function toggle(){
    if(done)return;
    paused=!paused;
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
    if(intro>0){intro=0;return}
    game.fire(id);refresh()
  }
  function controls(){
    if(game.choices){
      if(layout!==game.choices){
        layout=game.choices;
        keys.replaceChildren(...layout.map(id=>{
          const b=document.createElement('button'),icon=document.createElement('canvas');
          const index=foods.indexOf(id);
          b.append(icon,names[index]);b.type='button';
          b.setAttribute('aria-label',names[index]);
          const g=art(icon,64,64);g.ingredient(id,32,33,1.14);
          b.onclick=()=>fire(id);return b
        }))
      }
      const lock=!game.listening||intro>0;
      if(keys.firstChild.disabled!==lock)for(const button of keys.children)button.disabled=lock;
    }else if(!keys.firstChild){
      const b=document.createElement('button');b.textContent=game.action;
      b.onclick=()=>fire();keys.append(b)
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
    postcard.getContext('2d').drawImage(scene,0,scene.height*.25,scene.width,scene.height*.36,0,0,postcard.width,postcard.height);
    $('.pie').hidden=true;$('.marcador').hidden=true;$('.tiempo').hidden=true;
    $('.fin').hidden=false;$('.continuar').focus({preventScroll:true})
  }
  function frame(now){
    if(done||paused)return;
    if(previous!==undefined && now-previous<13){frameId=requestAnimationFrame(frame);return}
    const dt=previous===undefined?0:Math.min(.1,(now-previous)/1000);
    previous=now;
    if(intro>0)intro=Math.max(0,intro-dt);
    else if(finish)finish+=dt;
    else{
      elapsed+=dt;
      if(game.step(dt,elapsed)||elapsed>=game.duration)finish=.001
    }
    game.render(intro>0?3.2-intro:elapsed+finish,intro>0,finish);
    refresh();
    if(finish >= (reduced ? .65 : 2.2)){result();return}
    frameId=requestAnimationFrame(frame)
  }
  on(document,'visibilitychange',()=>{if(document.hidden&&!paused)toggle()});
  on(window,'pagehide',()=>{if(!paused)toggle()});
  on(box,'cancel',e=>{e.preventDefault();exit()});
  on(box,'keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||done)return;
    if(e.repeat){if(e.code==='Space')e.preventDefault();return}
    if(e.key.toLowerCase()==='p'){toggle();return}
    if(paused)return;
    if(game.choices && /^[1-6]$/.test(e.key))fire(game.choices[Number(e.key)-1]);
    if(e.code==='Space' && e.target.tagName!=='BUTTON'){
      e.preventDefault();if(!game.choices||intro>0)fire()
    }
  });
  on(scene,'pointerdown',e=>{if(e.isPrimary&&e.button===0&&(!game.choices||intro>0))fire()});
  on(pause,'click',toggle);on($('.descanso button'),'click',toggle);
  on($('.salir'),'click',exit);on($('.continuar'),'click',exit);
  on($('.repetir'),'click',()=>{close();openGame(id,edition,make,invitation)});
  refresh();
  document.body.append(box);box.showModal();
  frameId=requestAnimationFrame(frame)
}
