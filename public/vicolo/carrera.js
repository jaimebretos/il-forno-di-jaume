import {paint} from './paisaje.js';
import {journey,track,speed,bonuses,ingredients,clamp,ease,project,lookAhead,passY,laneWidth} from './pista.js';
import {layout} from './interfaz.js';

const introLength=3.25,goal=54,limit=63;
const endings=['¡Era un atajo al horno!','¡El balón puede más!','¡Ese olor a pizza…!','¡Una sábana al rescate!'];
const prizeNames={tomate:'Tomate',queso:'Mozzarella',albahaca:'Albahaca','café':'¡Espresso turbo!'};

export function play(invitation=null){
  if(document.querySelector('#vicolo')) return;
  const box=document.createElement('dialog');
  box.id='vicolo';
  box.setAttribute('aria-label','A la carrera por Nápoles');
  box.innerHTML=layout;
  const $=s=>box.querySelector(s);
  const route=journey(),rows=track(route),ending=route.ending;
  const {c,street,forno,at,runner,ticket,item,oval,label,rect,line,star}=paint($('.calle'),route);
  const signal=new AbortController();
  const on=(target,type,fn)=>target.addEventListener(type,fn,{signal:signal.signal});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const controls=$('.controls'),capture=$('.catch'),caption=$('.caption'),pause=$('.pause');
  const legend=$('.legend'),stats=$('.stats span'),bar=$('.bar div'),slots=[...box.querySelectorAll('.recipe img')];
  let lane=0,x=0,elapsed=0,travel=0,progress=0,coins=0,hits=0,stun=0,turbo=0;
  let finalTime=-1,paused=false,done=false,raf,last,notice='',until=0,swipe;
  let intro=reduced?introLength:0;
  let pizzas=0,flash=0,impact=null,next=0,lastStretch=false;
  const active=[],recipe=new Set();
  function msg(text,kind=''){
    if(caption.textContent===text && caption.dataset.kind===kind)return;
    caption.textContent=text;caption.hidden=!text;caption.dataset.kind=kind
  }
  function turn(dir){
    if(!paused && !done && finalTime<0)lane=Math.min(1,Math.max(-1,lane+dir))
  }
  function stop(){
    cancelAnimationFrame(raf);signal.abort();box.close();box.remove()
  }
  function exit(){
    stop();
    if(invitation?.onExit) invitation.onExit();
    else if(invitation) location.hash='carta';
    else document.querySelector('#demo-start')?.focus()
  }
  function toggle(){
    if(done)return;
    paused=!paused;
    pause.textContent=paused?'▶':'❚❚';
    pause.setAttribute('aria-label',paused?'Reanudar':'Pausa');
    if(paused){cancelAnimationFrame(raf);msg('En pausa · Pulsa ▶ para seguir')}
    else{last=undefined;raf=requestAnimationFrame(frame)}
  }
  on(document,'visibilitychange',()=>{if(document.hidden&&!paused)toggle()});
  on(window,'pagehide',()=>{if(!paused)toggle()});
  on(box,'cancel',e=>{e.preventDefault();exit()});
  on(pause,'click',toggle);
  on($('.skip'),'click',exit);
  on($('.go'),'click',exit);
  on($('.again'),'click',()=>{stop();play(invitation)});
  if(invitation?.eventInfo){$('.skip').textContent='Ver invitación';$('.go').textContent='Volver a la invitación'}
  if(!invitation){$('.skip').textContent='Salir';$('.go').textContent='Salir de la demo'}
  box.querySelectorAll('.arrow').forEach((el,i)=>on(el,'click',()=>turn(i?1:-1)));
  on(box,'keydown',e=>{
    if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
    const k=e.key.toLowerCase();
    if(['arrowleft','a','arrowright','d'].includes(k)){
      e.preventDefault();turn(['arrowleft','a'].includes(k)?-1:1)
    }
    if(k==='p')toggle()
  });
  const road=$('.calle');
  on(road,'pointerdown',e=>{
    if(!e.isPrimary)return;
    swipe=e.clientX;road.setPointerCapture(e.pointerId)
  });
  const drag=e=>{
    if(e.isPrimary && swipe!=null && Math.abs(e.clientX-swipe)>24){
      turn(Math.sign(e.clientX-swipe));swipe=null
    }
  };
  on(road,'pointermove',drag);
  on(road,'pointerup',drag);
  on(road,'lostpointercapture',()=>{swipe=null});
  function finish(){
    impact=null;turbo=0;
    finalTime=0;capture.hidden=true;controls.hidden=true;msg(endings[ending])
  }
  on(capture,'click',()=>{if(!paused && finalTime<0)finish()});
  function result(){
    done=true;$('.top').hidden=true;$('.bar').hidden=true;
    const rank=pizzas>=4?'Leyenda del Vesubio':hits<=2?'Rayo del vicolo':coins>=9?'Pizzaiolo napolitano':'Aprendiz del Forno';
    $('.seal small').textContent=route.name+' · '+['Mediodía','Atardecer','Noche'][route.time];
    $('.rank').textContent=rank;
    $('.summary').textContent=coins+' estrellas · '+pizzas+' '+(pizzas===1?'Margherita':'Margheritas')+' · '+Math.round(elapsed)+' s';
    $('.stamp').textContent=invitation?'INVITACIÓN ACTIVA':'DEMO · SIN CANJE';
    $('.info').textContent=invitation?.eventInfo || (invitation?
      [invitation.max?'Hasta '+invitation.max+(Number(invitation.max)===1?' pizza.':' pizzas.'):'',invitation.address,'Elige fecha y hora al reservar.'].filter(Boolean).join(' '):
      'En una invitación real, aquí pasarías a la carta.');
    $('.result').hidden=false;$('.go').focus();
    if(!invitation)import('../universo/senales.js').then(s=>s.carrera(invitation===null)).catch(()=>{})
  }

  function collect(id){
    coins++;
    stats.textContent=coins;
    if(id==='café')turbo=1.35;
    else recipe.add(id);
    notice=id==='café'?prizeNames[id]:'+1 '+prizeNames[id];
    progress+=id==='café'?.74:.22;
    if(recipe.size===3){
      pizzas++;flash=.82;turbo=1.5;progress+=.65;
      notice='¡Margherita! Turbo activado';
      recipe.clear()
    }
    if(!reduced && stats.animate)stats.animate([{transform:'scale(1.45)'},{transform:'scale(1)'}],{duration:240})
  }
  function cross(row){
    const index=Math.round(x)+1;
    const id=row.items[index];
    if(!id)return;
    const good=bonuses.includes(id);
    row.items[index]=null;
    impact={time:elapsed,good,x:195+(index-1)*laneWidth(passY)};
    if(good)collect(id);
    else{
      hits++;stun=.58;turbo=0;progress=Math.max(elapsed*goal/limit,progress-3.2);
      notice=id==='gato'?'¡Cuidado con el gato!':'¡Tropiezo!'
    }
    until=elapsed+.8
  }
  function update(dt){
    if(intro<introLength){intro=Math.min(introLength,intro+dt);return}
    if(finalTime>=0){finalTime+=dt;if(finalTime>=2.6)result();return}
    elapsed+=dt;
    stun=Math.max(0,stun-dt);turbo=Math.max(0,turbo-dt);flash=Math.max(0,flash-dt);
    x+=(lane-x)*(1-Math.exp(-dt*19));
    const pace=speed(elapsed,stun>0,turbo>0);
    travel+=dt*pace;
    progress=Math.max(progress+dt,elapsed*goal/limit);
    if(progress>=goal||elapsed>=limit){finish();return}
    // Stop creating rows before the sprint. Already visible objects always
    // complete their journey even if a coffee changes the expected finish.
    if(progress>=goal-8)lastStretch=true;
    while(!lastStretch && next<rows.length && rows[next].t-travel<=lookAhead)active.push(rows[next++]);
    for(const row of active){
      if(!row.passed && travel>=row.t){row.passed=true;cross(row)}
    }
    while(active.length && travel-active[0].t>2.2)active.shift();
    if(lastStretch && active.every(row=>row.passed)){
      progress=Math.max(progress,goal-5);
    }
    if(progress>=goal-4.5 && active.every(row=>row.passed)){
      capture.hidden=false;legend.hidden=true
    }
    slots.forEach((slot,i)=>slot.classList.toggle('active',flash>0||recipe.has(ingredients[i])))
  }

  function fx(px,py){
    if(reduced)return;
    if(turbo>0){
      for(let i=0;i<12;i++){
        const s=i%2?1:-1,z=(elapsed*2.7+i*.23)%1;
        const u=px+s*(22+z*28+i*2),y=py-91+z*126;
        line('#fff5b4',2+i%3,u,y,u+6*s,y+13+z*17)
      }
    }
    if(!impact)return;
    const t=(elapsed-impact.time)/.56;
    if(t>1)return;
    const k=1-(1-t)**3;
    c.save();c.globalAlpha=1-t*t;
    for(let i=0;i<9;i++){
      const a=i/9*Math.PI*2;
      const x=impact.x+Math.cos(a)*(18+k*55),y=passY-31+Math.sin(a)*(22+k*43)-k*38;
      if(impact.good)star(x,y,(1-t)*10+3,i%2?'#ffcd26':'#fff7ca',.13);
      else oval(x,y,4+6*t,5+5*t,'#fff0c8',1.8)
    }
    c.restore()
  }

  function draw(){
    const t=intro,fin=Math.max(0,finalTime);
    const zoom=1+.21*(1-ease((t-1.45)/1.8));
    c.save();
    c.translate(195,350);c.scale(zoom,zoom);c.translate(-195,-350);
    street((travel+t*.54)*2.65);
    c.restore();
    const px=195+x*laneWidth(passY),py=604;
    if(t<introLength){
      const pan=ease((t-1.45)/1.8),steal=ease((t-.8)/.45);
      const bx=464-240*ease(t/1.18)-29*pan,by=539-266*pan;
      const hx=112+83*pan;
      runner(hx,578+26*pan,1.48-.63*pan,false,t*6,t<1.6,-.07);
      runner(bx,by,1.1-.55*pan,true,t*15,t<2.1,-.12);
      at((hx+45)*(1-steal)+(bx-34+51*pan)*steal,by*steal+510*(1-steal)-40*steal+13*pan,1.15-pan*.5,ticket,.32*Math.sin(t*7));
      if(t>1.2 && t<2.13){
        rect(bx-39,by-176,78,32,'#fff6db',15,2);
        label('¡Ciao!',bx,by-154,17)
      }
      msg(t<1.15?'Nápoles · '+route.name:t<2.13?'¡Eh! ¡Mi ticket!':'¡Síguelo!  ←   →');
      return
    }
    const close=lastStretch && active.every(r=>r.passed)?ease((progress-(goal-5))/4):0;
    const chase=Math.sin(travel*1.52)*50;
    let bx=195+chase,by=271+close*124-stun*31;
    if(close>0||finalTime>=0){
      const arrival=close+(1-close)*ease(fin/.6);
      c.save();c.globalAlpha=ease(arrival*3);forno(elapsed+fin,arrival);c.restore()
    }
    if(finalTime>=0){
      const meet=ease(fin/.85);
      bx+=(195-bx)*meet;by+=(459-by)*meet;
      if(ending===0 && fin>.5){
        rect(111,266,168,34,'#fff6db',15,2);
        label('¡Justo a tiempo!',195,289,17)
      }
      if(ending===1){
        const ball=384-143*ease(fin/.92);
        oval(ball,441-48*Math.abs(Math.sin(fin*7)),16,16,'white',2);
        oval(ball,441-48*Math.abs(Math.sin(fin*7)),7,7,'#332335')
      }
      if(ending===2){
        for(let i=0;i<5;i++)oval(194+27*Math.sin(fin*5+i),290+i*27,22,17,'#fffbd999');
        by-=Math.sin(clamp(fin/2)*Math.PI)*55
      }
    }
    const s=(by-218)/350+.39;
    runner(bx,by,s,true,travel*15+fin*7,fin>.3,fin?0:.08*Math.cos(travel*1.52));
    if(ending===3&&fin>0){
      const y=-130+495*ease(fin/.91);
      at(bx,y,1,()=>{
        rect(-41,-22,82,96,'#fffdf2',28,3);
        for(let i=-1;i<=1;i++)oval(i*26,68,14,13,'#fffdf2');
        for(const i of [-1,1])oval(i*11,14,4,8,'#382239')
      },.22*Math.sin(fin*9))
    }
    const fly=ease((fin-.65)/1.8);
    const arc=Math.sin(fly*Math.PI);
    const tx=(bx+28*s)*(1-fly)+195*fly+80*arc;
    const ty=by-47*s+(335-by+47*s)*fly-106*arc;
    at(tx,ty,s+fly*3,ticket,fly*2*Math.PI+.18);
    if(finalTime<0){
      for(let i=active.length-1;i>=0;i--){
        const row=active[i],delta=row.t-travel;
        const {y,width,scale,alpha}=project(delta);
        if(!alpha)continue;
        row.items.forEach((id,j)=>{
          if(!id)return;
          const grow=reduced?1:.48+.52*alpha;
          item(id,195+(j-1)*width,y,scale*grow,reduced?0:elapsed,alpha)
        })
      }
    }
    fx(px,py);
    const wobble=reduced?0:stun*Math.sin(stun*15);
    runner(px+(195-px)*ease(fin),py,.85,false,travel*14+Math.min(fin,.8)*12,false,(x-lane)*.25,wobble);
    if(done)msg('');
    else if(finalTime>=0)msg(endings[ending]);
    else if(until>elapsed)msg(notice,impact.good?'good':'bad');
    else if(elapsed<1.9)msg('Desliza o pulsa  ←  →');
    else if(!capture.hidden)msg('¡Ya lo tienes!');
    else if(elapsed>3.1 && elapsed<4.2)msg('Junta los 3 para activar el turbo');
    else if(lastStretch && active.every(r=>r.passed))msg('¡Último sprint!');
    else msg('')
  }
  function frame(now){
    if(done||paused)return;
    if(last!==undefined && now-last<13){raf=requestAnimationFrame(frame);return}
    const dt=last===undefined?0:Math.min(.1,(now-last)/1000);last=now;
    update(dt);draw();
    bar.style.transform='scaleX('+(finalTime>=0?1:clamp(progress/goal))+')';
    if(!done)raf=requestAnimationFrame(frame)
  }
  document.body.append(box);box.showModal();
  // Save a strip of this run's scenery for the printed ticket.
  street(0);
  $('.seal canvas').getContext('2d').drawImage(c.canvas,0,c.canvas.height*99/760,c.canvas.width,c.canvas.height*118/760,0,0,600,150);
  raf=requestAnimationFrame(frame)
}
