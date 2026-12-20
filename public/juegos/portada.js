import {cargarCartel,lamina} from './carteles.js';
import {sesiones,cargar} from './sesiones.js';
import {art} from './arte.js';
import {titles} from './catalogo.js';
import {personajes} from './reparto.js';
import {efectos} from './efectos.js';

const historias={
  vicolo:['El ticket dorado','Ciro te ha robado la invitación.\n¡Píllalo antes de que se enfríe la pizza!','Perseguir a Ciro'],
  navidad:['Una entrega de alto vuelo','Esta noche, Papá Noel reparte pizzas.\n¿Le echas una mano?','Lanzar la primera pizza'],
  doomsday:['El último horno','Il Basilico ha roto tu ticket.\nSalta de un mundo a otro para recuperarlo.','Atravesar el portal'],
  nonna:['La prueba de la Nonna','Recuerda el orden de los ingredientes.\nY por lo que más quieras, ni una piña.','Aceptar el desafío'],
  ...Object.fromEntries(Object.entries(sesiones).map(([id,ficha])=>[id,ficha.slice(1,4)])),
};

async function ilustracion(id,g,quiet){
  if(sesiones[id]){
    const game=(await cargar(id))(g,quiet);
    return game
  }
  const {chef,trineo}=personajes(g,quiet);
  const {c,box,line,path,star,place,oval,pizza}=g;
  const {tint,halo}=efectos(g,quiet);
  if(id==='doomsday'){
    const [{universos},{reparto}]=await Promise.all([import('./mundos.js'),import('./basilico.js')]);
    const {vortex}=universos(g,quiet),{maestro,hero}=reparto(g,quiet);
    return t=>{
      vortex(195,153,106,t,1);
      place(195,148+4*Math.sin(t*2),.87,()=>maestro(t,.5+.18*Math.cos(3*t)));
      place(95,264,.77,()=>hero(t,0,.8),-.4);
      place(298,274,.77,()=>{c.scale(-1,1);hero(t,1,.6)},.35)
    }
  }
  if(id==='navidad')return (t,off)=>{
    const y=135+6*Math.sin(t*2.6);
    if(!off)halo(259,49,65,'#fbcc82',.13);
    oval(259,49,33,33,'#f9dd96');
    path('M7 282L78 240L104 245L123 232L212 278L301 245L315 251L334 241L390 279L214 269L88 254Z','#332831',0);
    for(let i=0;i<36;i++){
      const x=32+(83*i)%327,v=(i*41+t*(7+i%4*3))%300;
      if(i%5)oval(x,v,1.3,1.3,'#fff1c699');
      else star(x,v,4,'#ffecb6')
    }
    if(!off){
      path('M114 171L276 171L224 254H166Z',tint(171,85,'#f9c95b00','#ffc65677'),0);
      halo(195,254,64,'#ffd678',.45)
    }
    box(158,255,74,66,'#91483a',4,4);
    for(let i=1;i<4;i++){line(160,255+16*i,230,255+16*i,'#512729',3);line(i%2?184:207,256+16*i,i%2?184:207,270+16*i,'#512729',3)}
    box(151,244,88,22,'#ac5032',6,4);
    path('M151 248Q148 233 165 234H225Q243 234 240 248Q231 264 220 251Q207 265 197 252Q178 271 170 251Q159 260 151 248Z','#fff2d6',4);
    place(147,y+9,1,()=>trineo(t),-.07+.025*Math.sin(t*2))
  };
  const nonna=id==='nonna'?(await import('./nonna.js')).nonna(g,quiet):null;
  return (t,off)=>{
    for(let j=0;j<5;j++)for(let i=0;i<5;i++){
      const x=30+i*74-j%2*37;
      if(x<8||x>320)continue;
      box(x,45+36*j,71,33,'#38293166',4)
    }
    line(195,2,195,36,'#0e0a0e',6);
    oval(195,60,14,14,off?'#685140':'#fff0ab');
    path('M143 56L179 24H211L247 56Z','#af482e',5,'#120d11');line(169,48,221,48,'#ec9369',3);
    if(!off){
      path('M171 59H219L365 305H25Z',tint(60,253,'#ffcc6599','#ffcc650b'),0);
      for(let i=0;i<12;i++)oval(122+i*73%152,91+(i*63+13*t)%176,1.4,1.4,'#ffdb7da3')
    }
    if(nonna)place(195,186,1.03,()=>nonna.portrait(t));
    else place(195,189,.84,()=>chef(t));
    box(26,288,338,24,'#78463b',11,5,'#160e14');
    line(47,295,318,295,'#b26f56',3);
    if(nonna)place(195,293,.87,()=>{c.scale(1,.53);pizza(0,0)});
    else place(310,305,.84,()=>{
      path('M-42 0L39 -20Q48 0 39 22Z','#ffcf69',4);
      path('M38 -21Q48 -10 39 22',null,9,'#b9653d');oval(13,0,6,6,'#cb3e27',2)
    },.18)
  }
}

// Una sola vista para la sala, un enlace de demo y la invitación asignada.
export function mount(root,id,start,exit){
  const fixed=Object.hasOwn(historias,id),ids=Object.keys(historias);
  if(!fixed)id=ids[0];
  const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const events=new AbortController(),on=(el,name,fn)=>el.addEventListener(name,fn,{signal:events.signal});
  root.innerHTML=`<div class="cartel">
    <div class="marca-forno">Il Forno di Jaume</div><h1></h1>
    <div class="lamina"><canvas aria-hidden="true"></canvas>
      <button class="girar" aria-label="Juego anterior"></button><button class="girar dcha" aria-label="Juego siguiente"></button>
    </div>
    <div class="paginacion"></div>
    <div aria-live="polite" aria-atomic="true"><h2></h2><p class="cuento"></p></div>
    <button class="jugar" id="start"><span></span><span aria-hidden="true">→</span></button>
    <div class="finales" hidden><button type="button" aria-pressed="false">Final cómico</button><button type="button" aria-pressed="false">Final de éxito</button></div>
    <button class="otra"></button>
    <a class="salida" href="/">Volver a la pizzería</a>
    <p class="aviso" role="status"></p></div>`;
  const $=s=>root.querySelector(s),btn=$('.jugar'),panel=$('.lamina'),canvas=$('canvas'),dots=$('.paginacion');
  const g=art(canvas,390,390);
  let cover=null;
  let frame,last=-100,paint,off=false,revision=0;
  const finales=$('.finales');
  let preview,from;
  function draw(now){
    if(now-last>40||quiet){
      last=now;g.c.clearRect(0,0,390,390);
      const t=quiet?0:Math.max(0,now-from)*.001;
      if(preview===undefined&&cover?.naturalWidth){
        lamina(g,id,cover,t,quiet)
      }else g.place(0,30,1,()=>{
        if(paint.poster)paint.poster(t,preview);
        else paint(t,off)
      })
    }
    if(!quiet&&(preview===undefined||now-from<3750))frame=requestAnimationFrame(draw)
  }
  async function show(next){
    const seq=++revision;
    preview=undefined;finales.hidden=true;paint=null;
    for(const button of finales.children)button.setAttribute('aria-pressed','false');
    id=next;
    cover=cargarCartel(id);
    cover.onload=()=>{if(quiet&&paint&&seq===revision)draw(from)};
    const [label,copy,verb]=historias[id];
    $('.cartel').dataset.portada=id;
    $('h1').textContent=fixed?titles[id]:'La sala de juegos';
    $('h2').textContent=fixed?label:titles[id];
    if(sesiones[id])root.style.setProperty('--tono',sesiones[id][4]);
    $('.cuento').textContent=copy;
    $('.jugar span').textContent=verb;
    if(!fixed)dots.firstChild.value=id;
    $('.aviso').textContent='';
    cancelAnimationFrame(frame);
    try{
      const render=await ilustracion(id,g,quiet);
      if(seq!==revision)return;
      paint=render;last=-100;from=performance.now();
      finales.hidden=!!exit||!paint.poster;
      if(!document.querySelector('#festival[open]'))draw(from);
      if(!quiet)canvas.animate([{opacity:0,transform:'translateY(8px) scale(.96)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'})
    }catch{if(seq===revision)$('.aviso').textContent='Ilustración no disponible. Puedes iniciar la partida.'}
  }
  Array.from(finales.children).forEach((button,i)=>on(button,'click',()=>{
    if(!paint?.poster)return;
    preview=preview===!!i?undefined:!!i;
    for(const b of finales.children)b.setAttribute('aria-pressed',String(b===button&&preview!==undefined));
    $('.cuento').textContent=preview===undefined?historias[id][1]:paint.preview(preview);
    cancelAnimationFrame(frame);last=-100;from=performance.now();draw(from)
  }));
  function change(n){if(!btn.disabled)show(ids[(ids.indexOf(id)+n+ids.length)%ids.length])}
  on(btn,'click',async()=>{
    btn.disabled=true;
    try{
      await start(id);
      // El cartel no consume fotogramas detrás del juego, tampoco al repetir.
      const game=document.querySelector('dialog[open]');
      if(game&&root.isConnected){
        cancelAnimationFrame(frame);
        const observer=new MutationObserver(()=>{
          if(document.querySelector('dialog[open]'))return;
          observer.disconnect();btn.focus({preventScroll:true});
          if(!quiet&&paint)draw(performance.now())
        });
        observer.observe(document.body,{childList:true})
      }
    }
    catch{$('.aviso').textContent='No se pudo abrir la partida. Vuelve a intentarlo.'}
    finally{btn.disabled=false}
  });
  if(fixed){
    dots.hidden=true;
    for(const el of root.querySelectorAll('.girar'))el.hidden=true;
    $('.otra').textContent=exit?'Ver invitación':'Ver todos los juegos';
    on($('.otra'),'click',()=>exit?exit():location.assign('/juegos/'));
    $('.salida').removeAttribute('href');
    $('.salida').setAttribute('role','button');$('.salida').tabIndex=0;
    $('.salida').textContent='☾  Apagar la luz';
    on($('.salida'),'click',()=>{
      off=!off;root.classList.toggle('apagada',off);
      $('.salida').textContent=off?'☀  Encender la luz':'☾  Apagar la luz';
      if(quiet&&paint)draw(from)
    });
    on($('.salida'),'keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();$('.salida').click()}})
  }else{
    $('.otra').textContent='Sorpréndeme';
    on($('.otra'),'click',()=>change(1+Math.floor(Math.random()*(ids.length-1))));
    const menu=document.createElement('select');
    menu.setAttribute('aria-label','Elegir juego');
    for(const slug of ids)menu.add(new Option(titles[slug],slug));
    dots.append(menu);
    on(menu,'change',()=>{if(!btn.disabled)show(menu.value);else menu.value=id});
    let x;
    on(panel,'pointerdown',e=>{if(e.target===canvas){x=e.clientX;panel.setPointerCapture(e.pointerId)}});
    on(panel,'pointerup',e=>{if(Math.abs(e.clientX-x)>40)change(e.clientX<x?1:-1);x=undefined});
    on(panel,'pointercancel',()=>x=undefined);
    on($('.girar'),'click',()=>change(-1));on($('.dcha'),'click',()=>change(1));
    on(document,'keydown',e=>{
      if(e.target.tagName!=='SELECT'&&!document.querySelector('dialog[open]')&&['ArrowLeft','ArrowRight'].includes(e.key)){
        e.preventDefault();change(e.key==='ArrowRight'?1:-1)
      }
    })
  }
  show(id);
  return ()=>{revision++;cancelAnimationFrame(frame);events.abort()}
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
