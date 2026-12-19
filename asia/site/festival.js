import {puestos,acceso,encendidos,wok,calor,fuegos,melodia,rio,bento,cajas,hueco,girar} from './festival-reglas.js';
import {amigo,street,gameScene,taza,bocadito,nombres,desfile,personajes} from './fiesta-arte.js';
import {guardar,progreso,aviso,sobre} from './album.js';

const names={wok:'A golpe de wok',te:'La casa del té',bento:'El bentō de Mochi',rio:'El río de las estrellas'};
const labels=['Wok','Té','Bentō'];
const descriptions=['Precisión','Memoria','Puzle'];
const recipes={wok:['yakisoba','Yakisoba'],te:['dorayaki','Dorayaki'],bento:['onigiri','Onigiri'],rio:['luna','Lunas de sésamo']};
const go=id=>'#juego/'+id;
export function festival(){
  const s=progreso(),n=encendidos(s),won=s.luces.includes('rio');
  return `<section class="night-market paper" id="festival" aria-labelledby="market-title">
    <div class="night-sign"><small>Juegos de la Bottega · ${n}/3 faroles</small>
    <h2 id="market-title">El festival de los faroles</h2>
    <p>${won?'El dragón vuelve cada noche. ¿Le acompañas otra vez?':n===3?'¡Mira al río! Alguien ha visto tus tres faroles.':'Elige un puesto y enciende su farol. Algo duerme bajo el río…'}</p></div>
    <div class="market-scene">${street(puestos.map(id=>s.luces.includes(id)))}
      <div class="stalls">${puestos.map((id,i)=>`<a href="${go(id)}" aria-label="${labels[i]} · ${descriptions[i]}${s.luces.includes(id)?', farol encendido':''}">
        <span><b>${s.luces.includes(id)?'★ ':''}${labels[i]} →</b>${descriptions[i]}</span></a>`).join('')}</div>
    </div>
    <div class="river-gate">${n<3?`<span class="tiny-lamps" aria-label="${n} de 3 faroles">${puestos.map(id=>`<i class="${s.luces.includes(id)?'lit':''}"></i>`).join('')}</span>
      <span>${n===2?'Falta un farol para abrir el río':'Enciende los tres para abrir el río'}</span>`:
      `<a class="btn" href="#juego/rio">El río de las estrellas →</a>${won?'<a class="prize" href="#receta/luna">La receta del dragón →</a>':''}`}
      ${won?sobre(s):''}
    </div>
    <a class="farol-entry" href="./farol.html"><span class="farol-icon" aria-hidden="true">🏮</span><span><small>Nueva aventura · Mundo I</small><b>La prisión del farol</b><span>Cinco habitaciones mágicas con Jaume, Neko y PoliGato.</span></span><strong aria-hidden="true">Entrar →</strong></a>
  </section>`;
}

const control=(cmd,label,cls='')=>`<button class="btn ${cls}" data-cmd="${cmd}">${label}</button>`;
const fiestas={wok:saltear,te:servir,bento:colocar,rio:remar};
let audio=false,ctx;
function note(i){
  if(!audio)return;
  try{
    ctx??=new AudioContext();
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    const osc=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime;
    osc.type='sine';osc.frequency.value=[392,440,523.25,659.26,784,1046.5][i]||330;
    gain.gain.setValueAtTime(.0001,now);
    gain.gain.exponentialRampToValueAtTime(.075,now+.017);
    gain.gain.exponentialRampToValueAtTime(.0001,now+.39);
    osc.connect(gain);gain.connect(ctx.destination);
    osc.start(now);osc.stop(now+.4);
  }catch{audio=false}
}
function dance(root,reduce){
  if(reduce.matches)return;
  const chain=root.querySelectorAll('.dragon-tramo');
  chain.forEach((g,i)=>{
    const tail=chain.length-1-i;
    const steps=Array.from({length:101},(_,k)=>{
      // Llega desde el puente y posa bajo los fuegos en la postura del dibujo estático.
      const t=k/100,phase=(1-t)*Math.PI*3.5+tail*.47;
      const x=552-720*(1-t)**2-tail*23;
      const y=155+Math.sin(phase)*(39+13*(1-t));
      return {transform:`translate(${x}px,${y}px) rotate(${-Math.cos(phase)*15*(1-t)}deg)`};
    });
    g.animate(steps,{duration:4600,easing:'linear',iterations:1});
  });
}
// Un mismo reloj para el movimiento y las pausas entre jugadas. El índice y
// las pestañas en segundo plano congelan también la secuencia de las tazas.
export function scope(reduce,view=window){
  const timers=new Set(),events=new AbortController();
  const {document}=view;
  const index=document.getElementById('indice');
  let frame=0,ended=false,previous,paint;
  const paused=()=>document.hidden||index.open;
  const listen=(el,name,fn)=>el.addEventListener(name,e=>{if(!paused())fn(e)},{signal:events.signal});
  function schedule(){
    if(ended||frame||(!paint&&!timers.size))return;
    frame=view.requestAnimationFrame(tick);
  }
  function tick(now){
    frame=0;
    if(ended)return;
    const dt=previous===undefined?0:Math.min(now-previous,70);
    previous=now;
    if(!paused()){
      const due=[...timers];
      paint?.(dt);
      for(const timer of due){
        if(ended)return;
        timer.ms-=dt;
        if(timer.ms<=0){timers.delete(timer);timer.fn()}
      }
    }
    if(!paint&&!timers.size)previous=undefined;
    schedule();
  }
  function after(ms,fn){
    if(ended)return;
    timers.add({ms,fn});
    schedule();
  }
  function stop(){paint=null}
  function clock(draw){
    let elapsed=0;
    paint=dt=>{elapsed+=dt;if(draw(elapsed)===false)stop()};
    schedule();
  }
  function close(){
    ended=true;
    view.cancelAnimationFrame(frame);stop();events.abort();timers.clear();
  }
  return {reduce,listen,after,clock,stop,close};
}
export function montarJuego(main,id){
  const s=progreso();
  if(!acceso(s,id)){
    main.innerHTML=`<section class="locked paper pad"><small>El río está en calma</small><h1>El dragón duerme</h1>
      <p>Enciende un farol en cada puesto. Llevas ${encendidos(s)} de 3.</p><a class="btn red" href="#festival">Ir al festival →</a></section>`;
    return;
  }
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let slow=reduce.matches,level=0,run;
  const timed=id==='wok'||id==='rio';
  main.innerHTML=`<section class="arcade game-${id}">
    <div class="arc-nav"><a class="back" href="#festival">← Festival</a>
      <div>${timed?control('mode',''):''}${control('audio','')}</div></div>
    <div class="arc-title"><small>${personajes[id]} · ${id==='rio'?'Reto secreto':'Puesto 0'+(puestos.indexOf(id)+1)}</small><h1>${names[id]}</h1></div>
    <section class="arena paper"></section>
    <div class="arc-foot"><a class="link" href="#festival">Ver los faroles</a>${control('reset','Reiniciar ↻')}</div>
  </section>`;
  const root=main.querySelector('.arena'), $=sel=>root.querySelector(sel);
  const nav=cmd=>main.querySelector(`[data-cmd="${cmd}"]`);
  const focus=el=>{el.focus({preventScroll:true});el.scrollIntoView({block:'nearest'})};
  function renderSound(){
    nav('audio').textContent=audio?'Sonido sí':'Sonido no';
    nav('audio').setAttribute('aria-pressed',String(audio));
  }
  renderSound();
  nav('audio').onclick=()=>{audio=!audio;note(2);renderSound()};
  function start(){
    run?.close();
    run=scope(reduce);
    if(timed){
      nav('mode').textContent='Sin reloj';
      nav('mode').setAttribute('aria-pressed',String(slow));
      nav('mode').hidden=reduce.matches;
      nav('mode').disabled=false;
    }
    nav('reset').hidden=false;
    root.classList.remove('finished');
    const on=(cmd,fn)=>nav(cmd).onclick=fn;
    const tell=message=>{$('.speak').textContent=message};
    const status=message=>{$('.score').textContent=message};
    const lockMode=()=>{if(timed)nav('mode').disabled=true};
    const panel=(scene,instruction,controls)=>root.innerHTML=`<div class="game-art">${scene}</div>
      <div class="game-ui"><div class="score"></div><p class="speak" role="status" aria-atomic="true">${instruction}</p>
      <div class="game-controls">${controls}</div></div>`;
    fiestas[id]({root,$,nav,on,slow,level,panel,status,tell,lockMode,finish,...run});
    if(id==='bento')on('box',()=>{level=(level+1)%cajas.length;restart()});
  }
  function finish(ok,message){
    run.close();
    if(timed)nav('mode').disabled=false;
    nav('reset').hidden=true;
    const s=ok?guardar(id):progreso(),num=encendidos(s),dragon=ok&&id==='rio';
    const next=puestos.find(k=>!s.luces.includes(k));
    const [recipe,title]=recipes[id];
    root.classList.add('finished');
    root.innerHTML=`<div class="ending ${dragon?'dragon':''}">
      ${dragon?desfile():`<div class="portrait">${amigo(id)}${ok?'<span>★</span>':''}</div>`}
      <div class="pad"><small>${num} de 3 faroles · ${names[id]}</small>
      <h2 tabindex="-1">${dragon?'¡El dragón ha despertado!':ok?'¡Farol encendido!':'Casi lo tienes'}</h2><p>${message}</p>
      ${ok&&!next&&!dragon?'<p>La luz llega a la otra orilla. Un dragón te espera en el río.</p>':''}
      <div class="actions">
        ${ok?dragon?'<a class="btn red" href="#receta/luna">Abrir la receta del dragón →</a>':
           `<a class="btn red" href="${go(next||'rio')}">${next?'Siguiente · '+names[next]:'Jugar en el río'} →</a>`:''}
        ${dragon?sobre(s):''}
        ${control('again',ok?'Volver a jugar':'Reintentar',ok?'':'red')}
        ${ok&&id==='bento'?control('next','Otra caja →'):''}
        ${dragon?control('fire','Repetir desfile'):''}
      </div>
      ${id!=='rio'?`<a class="link" href="#receta/${recipe}">Cocina en casa · ${title} →</a>`:''}
      ${ok?`<p class="note">${aviso()}</p>`:''}</div></div>`;
    if(ok){
      note(5);
      if(dragon){
        dance(root,reduce);
        nav('fire').hidden=reduce.matches;
        nav('fire').onclick=()=>{root.querySelectorAll('.dragon-tramo').forEach(g=>g.getAnimations().forEach(a=>a.cancel()));dance(root,reduce)};
      }
    }
    nav('again').onclick=restart;
    if(nav('next'))nav('next').onclick=()=>{level=(level+1)%cajas.length;restart()};
    focus($('h2'));
    if(dragon)root.scrollIntoView({block:'start'});
  }
  function restart(){
    start();
    main.querySelector('.arc-title').scrollIntoView({block:'start'});
    const target=$('button:not(:disabled)');
    target?.focus({preventScroll:true});
  }
  nav('reset').onclick=restart;
  if(timed)nav('mode').onclick=()=>{slow=!slow;start()};
  function preference(){
    slow=reduce.matches;
    if(!root.classList.contains('finished'))start();
    else if(reduce.matches)root.getAnimations({subtree:true}).forEach(a=>a.cancel());
  }
  reduce.addEventListener('change',preference);
  start();
  return ()=>{run.close();reduce.removeEventListener('change',preference)};
}

function saltear({$,panel,nav,on,slow,clock,stop,after,tell,status,finish,reduce,lockMode}){
  const juego=wok();
  let turno=0,total=0,heat=0,busy=false,running=false;
  const hits=()=>total===1?'1 acierto':total+' aciertos';
  panel(gameScene('wok'),slow?'Suma fuego hasta alcanzar la cifra exacta. Después saltea.':
    'Saltea cuando la aguja entre en la franja verde. Acierta 3 de 5 lanzamientos.',
    `<div class="gauge"><div class="zone"></div><i class="needle"></i></div>
    <div class="actions">${slow?control('dos','+2 fuego')+control('tres','+3 fuego'):''}${control('toss',slow?'Saltear':'Empezar','red')}</div>`);
  const stage=$('.stage'),button=nav('toss'),needle=$('.needle');
  function paint(value){
    heat=value;
    needle.style.left=Math.min(100,slow?value*10:value)+'%';
    if(slow)status(`Fuego ${value} / ${fuegos[turno]} · ${hits()} · ${turno+1}/5`);
  }
  function next(){
    stage.classList.remove('lost','flipping');
    busy=false;
    running=true;
    if(slow){
      $('.zone').style.left=(fuegos[turno]*10-4)+'%';$('.zone').style.width='8%';
      paint(0);
    }else{
      status(`Lanzamiento ${turno+1} de 5 · ${hits()}`);
      button.textContent='Saltear';
      clock(t=>paint(calor(t,turno)));
    }
  }
  function toss(){
    if(busy)return;
    if(slow&&heat===0){tell('Añade fuego con +2 o +3 antes de saltear.');return}
    lockMode();
    if(!running){next();return}
    busy=true;stop();
    const res=juego.lanzar(slow?(heat===fuegos[turno]?50:0):heat);
    turno=res.lanzados;total=res.aciertos;
    const ok=res.bien;
    status(`${hits()} · ${turno}/5`);
    tell(ok?['¡Todo en el wok!','¡Qué vuelta!','¡Ese es el punto!','¡Otra más!','¡Menudo salteado!'][total-1]:
      (slow?'El fuego no coincidía.':'¡Una zanahoria en la cabeza de Neko!'));
    note(ok?3:-1);
    if(!reduce.matches){
      stage.classList.add('flipping');
      if(!ok)stage.classList.add('lost');
      stage.querySelectorAll('.veg').forEach((v,i)=>{
        const miss=!ok&&i===0,h=103+((i*37+turno*7)%7)*10,dx=miss?-156:(3-i)*10;
        // Tiro parabólico respecto al plato, con giro alrededor de cada ingrediente.
        v.animate(Array.from({length:23},(_,n)=>{
          const u=n/22;
          return {transform:`translate(${dx*u+Math.sin(Math.PI*u)*20}px,${-4*h*u*(1-u)-(miss?132*u:0)}px) rotate(${u*(i%2?370:-355)}deg)`,
            opacity:miss&&n===22?0:1};
        }),{delay:155,duration:660,fill:'both'});
      });
    }
    after(reduce.matches?510:1180,()=>{
      stage.querySelectorAll('.veg').forEach(v=>v.getAnimations().forEach(a=>a.cancel()));
      if(turno===5){finish(res.gana,`${total} de 5 salteados. ${res.gana?'El wok queda limpio y la cena está lista.':'Hace falta acertar tres. Prueba también el modo sin reloj.'}`);return}
      tell(slow?'Ajusta el fuego con +2 y +3. Saltea cuando coincida.':'¡Otra tanda! Saltea en la franja verde.');
      next();
    });
  }
  if(slow){
    next();
    for(const [cmd,n] of [['dos',2],['tres',3]])on(cmd,()=>{
      if(busy)return;
      lockMode();paint(heat+n);
      if(heat>fuegos[turno])toss();
      else if(heat===fuegos[turno])tell('¡En su punto! Pulsa Saltear.');
      else tell(`Faltan ${fuegos[turno]-heat} de fuego.`);
    });
  }else status('0 de 5 lanzamientos');
  on('toss',toss);
}

function servir({$,root,panel,on,nav,after,listen,tell,status,finish,reduce}){
  const game=melodia(),temas=['Hoja','Ola','Sol','Monte'];
  const recipe=()=>game.ver().map(k=>temas[k]).join(' · ');
  let phase='ready',current=0,tip=false;
  panel(gameScene('te'),'Mira qué tazas enciende Yuzu. Repite el orden y añade una nota en cada ronda.',
    `<div class="teas">${temas.map((s,i)=>`<button data-tea="${i}" aria-label="${i+1} ${s}">${taza(i)}<b>${i+1} · ${s}</b></button>`).join('')}</div>
    <div class="actions">${control('listen','Ver secuencia','red')}${control('show','Ver pista')}</div>`);
  const cups=[...root.querySelectorAll('[data-tea]')];
  function feedback(){
    status(`Ronda ${game.ver().length-2} de 3 · ${current}/${game.ver().length} tazas`);
  }
  function glow(i){
    const c=cups[i];
    c.classList.add('hot');note(i);
    after(420,()=>c.classList.remove('hot'));
  }
  function prompt(){
    phase='input';
    tell(tip||reduce.matches?recipe():'Te toca. Pulsa las tazas en el mismo orden.');
    nav('listen').textContent='Ver de nuevo';
    nav('show').textContent=tip?'Ocultar pista':'Ver pista';
  }
  function listenOrder(){
    if(phase==='show'||phase==='done')return;
    current=0;feedback();game.reiniciar();
    if(reduce.matches){prompt();return}
    phase='show';
    const order=game.ver();
    $('.tetera').classList.add('pour');
    tell('Yuzu está sirviendo el té…');
    order.forEach((k,i)=>after(300+i*730,()=>{
      glow(k);tell(`${i+1}. ${temas[k]}`);
    }));
    after(300+order.length*730,()=>{$('.tetera').classList.remove('pour');prompt()});
  }
  function tap(k){
    if(phase!=='input')return;
    glow(k);
    const result=game.tocar(k);current=result.cursor;
    if(!result.bien){
      feedback();tell('¡Se mezclaron las tazas! Empieza desde la primera. '+(tip||reduce.matches?recipe():''));
    }else if(result.completa){
      tell(result.fin?'¡Concierto completo!':'¡Perfecto! Una nota más…');
      phase='done';
      if(result.fin)after(550,()=>finish(true,'Has servido las tres rondas. Yuzu te guarda un sitio junto a la ventana.'));
      else after(880,()=>{phase='ready';listenOrder()});
    }else{
      feedback();tell(tip||reduce.matches?recipe():`${temas[k]} ✓ · Sigue la melodía.`);
    }
  }
  feedback();
  on('listen',listenOrder);
  on('show',()=>{
    if(phase==='done'||phase==='show')return;
    tip=!tip;
    if(phase==='ready')listenOrder();else prompt();
  });
  if(reduce.matches)nav('show').hidden=true;
  cups.forEach((c,i)=>c.onclick=()=>phase==='ready'?listenOrder():tap(i));
  listen(window,'keydown',e=>{if(!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&/^[1-4]$/.test(e.key))tap(+e.key-1)});
}

function mini(forma,id){
  const min=Math.min(...forma.map(([x])=>x)),max=Math.max(...forma.map(([x])=>x));
  return `<span class="mini" style="grid-template-columns:repeat(${max-min+1},1fr)">${forma.map(([x,y],i)=>`<i class="piece-${id} ${i?'':'pin'}" style="grid-row:${y+1};grid-column:${x-min+1}"></i>`).join('')}</span>`;
}
function colocar({root,panel,$,on,status,tell,finish,after,listen,level,reduce}){
  const {formas,tabla,poner,quitar,completa,pista}=bento(level);
  const keys=Object.keys(formas);
  let picked=keys[0],guide=null,moves=0,ended=false;
  const title=pos=>`fila ${Math.floor(pos/4)+1}, columna ${pos%4+1}`;
  panel(`<div class="bento-bar">${amigo('bento')}<b>Caja 0${level+1} / 03</b></div>`,
    'Elige una pieza y toca dónde va su punto. Toca una pieza colocada para recuperarla.',
    `<div class="bento-area"><div class="lunchbox" role="group" aria-label="Caja de cuatro por cuatro">
      ${tabla.map((_,i)=>`<button data-pos="${i}"></button>`).join('')}</div>
      <div class="larder">${keys.map(id=>`<button data-piece="${id}" aria-label="${nombres[id]}"></button>`).join('')}</div>
      <div class="actions">${control('rotate','Girar ↻','red')}${control('hint','Pista')}${control('box','Cambiar caja')}</div>
    </div>`);
  const cells=[...root.querySelectorAll('[data-pos]')],tiles=[...root.querySelectorAll('[data-piece]')];
  function paint(){
    status(`${tabla.filter(Boolean).length}/16 · ${picked?nombres[picked]:'¡Listo!'} · ${moves===1?'1 movimiento':moves+' movimientos'}`);
    cells.forEach((c,i)=>{
      const id=tabla[i],help=guide?.celdas.includes(i);
      c.className=id?'piece-'+id:help?'ghost piece-'+picked:'';
      c.innerHTML=id?bocadito(id):guide?.pos===i?'<i class="pin"></i>':'';
      c.setAttribute('aria-label',title(i)+(id?', retirar '+nombres[id]:help&&guide.pos===i?', colocar aquí':', libre'));
    });
    tiles.forEach(t=>{
      const id=t.dataset.piece;
      t.setAttribute('aria-pressed',String(id===picked));
      t.setAttribute('aria-disabled',String(tabla.includes(id)));
      t.innerHTML=tabla.includes(id)?'<b>✓</b>':mini(formas[id],id);
    });
  }
  function select(id){
    if(ended||tabla.includes(id))return;
    if(id===picked){rotate();return}
    picked=id;guide=null;paint();tell('Toca una casilla para colocar el punto de la pieza.');
  }
  function rotate(){
    if(ended)return;
    guide=null;
    formas[picked]=girar(formas[picked]);
    paint();note(1);tell('Un cuarto de vuelta. El punto marca la primera casilla.');
  }
  function move(pos){
    if(ended)return;
    guide=null;
    if(tabla[pos]){
      picked=tabla[pos];quitar(picked);moves++;paint();
      tell('Has recuperado la pieza. Toca otra casilla.');return;
    }
    if(!poner(picked,pos)){
      tell('Ahí no cabe. Prueba otro hueco o gira la pieza.');paint();
      if(!reduce.matches)cells[pos].animate([{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'none'}],{duration:225});
      return;
    }
    moves++;note(tabla.filter(Boolean).length%5);
    picked=keys.find(id=>!tabla.includes(id));
    ended=completa();paint();
    tell(ended?'¡Encaja todo!':'¡Dentro! Ya tienes seleccionada la siguiente pieza.');
    if(ended)after(660,()=>finish(true,`Caja ${level+1} completada en ${moves} movimientos. Mochi ya puede cerrar la tapa.`));
  }
  function highlight(pos){
    if(ended||guide)return;
    const valid=hueco(tabla,formas[picked],pos);
    cells.forEach((c,i)=>c.classList.toggle('ghost',!!valid?.includes(i)));
  }
  cells.forEach((c,i)=>{
    c.onclick=()=>move(i);
    c.onpointerenter=()=>highlight(i);
    c.onpointerleave=()=>highlight(-1);
    c.onfocus=()=>highlight(i);c.onblur=()=>highlight(-1);
    c.onkeydown=e=>{
      const dir={ArrowUp:-4,ArrowLeft:-1,ArrowRight:1,ArrowDown:4}[e.key];
      if(dir){e.preventDefault();cells[i+dir]?.focus()}
      else if(e.key.toLowerCase()==='r'&&!e.ctrlKey&&!e.metaKey)rotate();
    };
  });
  tiles.forEach(t=>t.onclick=()=>select(t.dataset.piece));
  on('rotate',rotate);
  on('hint',()=>{
    if(ended)return;
    guide=pista();
    if(!guide){tell('Esta combinación no tiene salida. Toca una pieza de la caja para retirarla y vuelve a pedir una pista.');paint();return}
    picked=guide.id;formas[picked]=guide.forma;
    tell(`${nombres[picked]} en ${title(guide.pos)}. Ya la he girado por ti.`);
    paint();
  });
  paint();
}

function remar({$,root,panel,nav,on,slow,clock,stop,after,tell,status,finish,listen,reduce,lockMode}){
  const juego=rio();
  const labels=['Izquierda','Centro','Derecha'];
  let lane=1,playing=false,canMove=true,ready=false;
  panel(gameScene('rio'),slow?'Elige la calle de la estrella y pulsa Recoger. Consigue 7 de 12 y evita la tinta.':
    'Atrapa 7 de 12 estrellas. Evita las gotas de tinta o perderás una de tus 3 vidas.',
    `<div class="lanes">${labels.map((v,i)=>control('lane'+i,v)).join('')}</div>
     ${control('begin',slow?'Preparar barca':'Zarpar','red')}`);
  const boat=$('.boat'),luz=$('.luz'),tinta=$('.tinta'),begin=nav('begin');
  const put=(el,l,y)=>el.setAttribute('transform',`translate(${120+l*240} ${y})`);
  function move(i){
    if(!canMove||i<0||i>2)return;
    lane=i;
    put(boat,i,0);
    for(let n=0;n<3;n++)nav('lane'+n).setAttribute('aria-pressed',String(i===n));
  }
  function score(turn=0,stars=0,lives=3){
    status(`★ ${stars} · ${stars>=7?'Meta ✓':'Meta 7'} · ${lives===1?'1 vida':lives+' vidas'} · Ola ${Math.min(12,turn+1)}/12`);
  }
  function draw(ola,k){
    const y=42+252*(.3*k+.7*k*k);
    put(luz,ola.luz,y);
    put(tinta,ola.tinta,y);
    tinta.style.visibility=ola.tinta===-1?'hidden':'visible';
  }
  function endWave(){
    if(!ready)return;
    ready=false;stop();
    const res=juego.atrapar(lane);
    canMove=false;
    score(res.turno,res.puntos,res.vidas);
    tell(res.bien?'¡Estrella a bordo!':res.mancha?'¡Tinta en la cubierta! Pierdes una vida.':'La estrella se fue flotando.');
    note(res.bien?4:-1);
    if(!reduce.matches){
      const el=res.bien?luz:res.mancha?tinta:boat;
      el.animate([{opacity:1},{opacity:.2},{opacity:1}],{duration:310});
    }
    after(420,()=>{
      if(res.fin){
        playing=false;
        finish(res.gana,`${res.puntos} de 12 estrellas. ${res.gana?'El dragón te entrega su receta de las Lunas de sésamo.':!res.vidas?'Te has quedado sin vidas. Vigila las gotas oscuras.':'Necesitas al menos siete para despertar al dragón.'}`);
      }else wave();
    });
  }
  function wave(){
    canMove=true;ready=true;
    const ola=juego.actual();
    draw(ola,0);
    tell(`Estrella en ${labels[ola.luz].toLowerCase()}. ${ola.tinta<0?'':('Tinta en '+labels[ola.tinta].toLowerCase()+'.')}`);
    if(!slow)clock(t=>{
      const k=Math.min(1,t/ola.ms);
      draw(ola,k);
      if(k===1){endWave();return false}
    });
  }
  function launch(){
    if(playing){if(slow)endWave();return}
    lockMode();
    playing=true;
    if(slow)begin.textContent='Recoger';
    else{begin.hidden=true;nav('lane'+lane).focus({preventScroll:true})}
    wave();
  }
  move(1);score();
  on('begin',launch);
  for(let i=0;i<3;i++)on('lane'+i,()=>move(i));
  $('.stage').onclick=e=>{
    const rect=$('.stage').getBoundingClientRect();
    move(Math.floor((e.clientX-rect.x)*3/rect.width));
  };
  listen(window,'keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();move(lane+(e.key==='ArrowLeft'?-1:1));
    }else if(/^[1-3]$/.test(e.key))move(+e.key-1);
  });
}
