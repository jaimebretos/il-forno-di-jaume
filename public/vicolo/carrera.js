import {paint} from './paisaje.js';
import {track,bonuses} from './pista.js';

export function play(invitation=null){
  if(document.querySelector('#vicolo')) return;
  const box=document.createElement('dialog');
  box.id='vicolo';
  box.setAttribute('aria-label','A la carrera por Nápoles');
  box.innerHTML=`
    <style>
      #vicolo{position:fixed;inset:0;margin:auto;padding:0;border:0;background:#392337;color:#fff4db;max-width:none;max-height:none;width:100%;height:100%;height:100dvh;font:800 16px/1.3 system-ui,sans-serif;overscroll-behavior:contain}
      #vicolo *{box-sizing:border-box}
      #vicolo [hidden]{display:none!important}
      #vicolo .vista{margin:auto;position:relative;width:min(100%,62dvh);height:100%;overflow:hidden;touch-action:none;user-select:none;container-type:inline-size}
      #vicolo canvas{display:block;width:100%;height:100%}
      #vicolo button{border:2px solid #392337;cursor:pointer;font:inherit;color:#392337;background:#ffcd45;border-radius:28px;min-height:44px;padding:8px 14px;box-shadow:0 3px #392337}
      #vicolo button:active{transform:translateY(3px);box-shadow:none}
      #vicolo .top,#vicolo .controls{position:absolute;left:4%;right:4%;display:flex;align-items:center;justify-content:space-between}
      #vicolo .top{top:max(12px,env(safe-area-inset-top))}
      #vicolo .top button{font-size:14px;background:#fff8dfef;padding:6px 12px}
      #vicolo .controls{bottom:max(4%,env(safe-area-inset-bottom))}
      #vicolo .arrow{font-size:36px;background:#fff7dccc;width:24%;height:clamp(54px,10dvh,88px);border-radius:24px}
      #vicolo .caption{position:absolute;bottom:19%;left:50%;transform:translateX(-50%);background:#392337ef;border-radius:19px;padding:8px 16px;white-space:nowrap;font-size:clamp(13px,4cqw,20px)}
      #vicolo .stats{background:#392337;border-radius:22px;padding:10px 12px;font-size:14px;color:#ffdd73}
      #vicolo .bar{position:absolute;top:calc(max(12px,env(safe-area-inset-top)) + 55px);left:6%;width:88%;height:9px;border-radius:10px;background:#392337;overflow:hidden}
      #vicolo .bar div{height:100%;background:#ffcf47;transform-origin:left}
      #vicolo .result{position:absolute;inset:0;background:#26192db3;display:grid;place-items:center;overflow:auto;touch-action:pan-y;padding:15px}
      #vicolo .paper{text-align:center;background:#ffda69;color:#392337;padding:24px 12px;width:94%;border-radius:20px;box-shadow:0 6px #392337,inset 0 0 0 5px #ffefad;border:3px solid #392337}
      #vicolo .paper h2{font:900 clamp(25px,8cqw,42px)/1.04 system-ui;margin:12px auto}
      #vicolo .paper p{font-size:15px;margin:12px auto;line-height:1.45}
      #vicolo .paper small{letter-spacing:.13em;font-weight:900;font-size:12px}
      #vicolo .paper hr{border:0;border-top:2px dashed #69412f;margin:18px 0}
      #vicolo .paper button{display:block;margin:10px auto;background:#fff4db}
      #vicolo .paper .go{color:white;background:#bf3223}
      @media(prefers-reduced-motion:no-preference){#vicolo .paper{animation:desplegar .58s cubic-bezier(.2,.8,.25,1.1)}@keyframes desplegar{from{transform:scale(.15) rotate(-180deg)}70%{transform:scale(1,.8) rotate(3deg)}}}
    </style>
    <div class="vista">
      <canvas aria-label="Corre por tres carriles. Usa las flechas, A y D o desliza el dedo. Recoge los círculos dorados."></canvas>
      <div class="top"><span class="stats"></span><button class="pause" aria-label="Pausa">❚❚</button><button class="skip">Ir a la carta</button></div>
      <div class="bar"><div></div></div>
      <div class="caption" role="status"></div>
      <div class="controls"><button class="arrow" aria-label="Izquierda">←</button><button class="catch" hidden>¡Atrápalo!</button><button class="arrow" aria-label="Derecha">→</button></div>
      <div class="result" hidden><div class="paper">
        <small>★ IL FORNO DI JAUME ★</small><h2></h2><p class="rank"></p><hr>
        <small class="stamp"></small><p class="info"></p>
        <button class="go">Elegir mis pizzas</button><button class="again">Otra carrera</button>
      </div></div>
    </div>`;
  const $=s=>box.querySelector(s);
  const {c,street,at,runner,ticket,item,oval,label,rect,line}=paint($('canvas'));
  const signal=new AbortController();
  const on=(target,type,fn)=>target.addEventListener(type,fn,{signal:signal.signal});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rows=track();
  const ending=Math.floor(Math.random()*4);
  const endings=['¡Era un atajo al horno!','¡El balón puede más!','¡Ese olor a pizza…!','¡Una sábana al rescate!'];
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
  let lane=0,x=0,elapsed=0,travel=0,progress=0,coins=0,hits=0,stun=0,turbo=0;
  let finalTime=-1,paused=false,done=false,raf,last,notice='',until=0,swipe;
  let intro=reduced?3.6:0;
  const controls=$('.controls'),capture=$('.catch'),caption=$('.caption'),pause=$('.pause');
  const msg=text=>{if(caption.textContent!==text)caption.textContent=text;caption.hidden=!text};
  function turn(dir){
    if(!paused && !done && finalTime<0 && stun<=0)lane=Math.min(1,Math.max(-1,lane+dir))
  }
  function stop(){
    cancelAnimationFrame(raf);signal.abort();box.close();box.remove()
  }
  function exit(){
    stop();
    if(invitation) location.hash='carta';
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
  on($('canvas'),'pointerdown',e=>{swipe=e.clientX;e.target.setPointerCapture(e.pointerId)});
  on($('canvas'),'pointerup',e=>{
    if(Math.abs(e.clientX-swipe)>24)turn(Math.sign(e.clientX-swipe))
  });
  function finish(){
    finalTime=0;capture.hidden=true;controls.hidden=true;msg(endings[ending])
  }
  on(capture,'click',()=>{if(!paused && finalTime<0)finish()});
  function result(){
    done=true;$('.top').hidden=true;
    $('.paper h2').textContent='¡Ticket recuperado!';
    const rank=coins>=16&&hits<=3?'Leyenda del Vesubio':coins>=9?'Pizzaiolo napolitano':hits<=2?'Rayo del vicolo':'Aprendiz del Forno';
    $('.rank').textContent=rank+' · '+coins+' recogidos · '+hits+' tropiezos';
    $('.stamp').textContent=invitation?'INVITACIÓN ACTIVA':'DEMO · SIN CANJE';
    $('.info').textContent=invitation?
      [invitation.max?'Hasta '+invitation.max+(Number(invitation.max)===1?' pizza.':' pizzas.'):'',invitation.address,'Elige fecha y hora al reservar.'].filter(Boolean).join(' '):
      'En una invitación real, aquí pasarías a la carta.';
    $('.result').hidden=false;$('.go').focus()
  }
  function update(dt){
    if(intro<3.6){intro+=dt;return}
    if(finalTime>=0){finalTime+=dt;if(finalTime>=3)result();return}
    elapsed+=dt;
    stun=Math.max(0,stun-dt);turbo=Math.max(0,turbo-dt);
    x+=(lane-x)*(1-Math.exp(-dt*15));
    travel+=dt*(stun>0?.25:turbo>0?1.38:1);
    progress=Math.max(progress+dt,elapsed*60/74);
    if(progress>=60||elapsed>=74){finish();return}
    if(progress>=52||elapsed>=68)capture.hidden=false;
    for(const row of rows){
      if(row.passed||travel<row.t)continue;
      row.passed=true;
      if(progress>=52||elapsed>=68)continue;
      const id=row.items[Math.round(x)+1];
      if(!id)continue;
      if(bonuses.includes(id)){
        coins++;turbo=id==='café'?1.5:0;
        progress+=turbo?1.6:.38;
        notice=turbo?'¡Espresso turbo!':'¡+1 '+id+'!'
      }else{
        hits++;stun=.9;turbo=0;progress=Math.max(elapsed*60/74,progress-3.2);
        notice=id==='gato'?'¡Cuidado con el gato!':'¡Tropiezo!'
      }
      until=elapsed+.85
    }
  }
  function draw(){
    const t=intro,run=elapsed,fin=Math.max(0,finalTime);
    const zoom=1+.32*(1-ease((t-1.6)/2));
    c.save();
    c.translate(195,350);c.scale(zoom,zoom);c.translate(-195,-350);
    street((travel+Math.min(t,3.6)*.54)*2.1);
    c.restore();
    const px=195+x*112,py=610;
    if(t<3.6){
      const pan=ease((t-1.6)/1.95),steal=ease((t-.85)/.55);
      const bx=464-240*ease(t/1.26)-29*pan,by=539-211*pan;
      const hx=112+83*pan;
      runner(hx,578+32*pan,1.48-.48*pan,false,t*6,t<2.1,-.07);
      runner(bx,by,1.1-.55*pan,true,t*15,t<2.1,-.12);
      at((hx+45)*(1-steal)+(bx-34)*steal,by*steal+510*(1-steal)-40*steal+13*pan,1.15-pan*.5,ticket,.32*Math.sin(t*7));
      if(t>1.3 && t<2.32){
        rect(bx-39,by-176,78,32,'#fff6db',15,2);
        label('¡Ciao!',bx,by-154,17)
      }
      msg(t<1.18?'Nápoles · Tu ticket dorado':t<2.35?'¡Eh! ¡Mi ticket!':'¡Síguelo!  ←   →');
      return
    }
    const close=ease((progress-43)/14);
    const chase=Math.sin(travel*1.52)*56;
    let bx=195+chase,by=316+close*85-stun*36;
    if(finalTime>=0){
      const meet=ease(fin/.85);
      bx+=(195-bx)*meet;by+=(459-by)*meet;
      rect(82,154,226,156,'#fac06e',12,3);
      rect(146,219,98,91,'#57273b',35,3);
      oval(195,284,32,21,'#ff912c');oval(195,289,19,15,'#ffdf55');
      rect(83,159,224,45,'#bc372d',7,3);label('IL FORNO',195,190,25,'#fff2c9');
      for(let j=0;j<12;j++)rect(76+j*20,201,20,23,j%2?'#fff5d9':'#e04e38',5,1.6);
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
    const s=(by-218)/295+.22;
    runner(bx,by,s,true,travel*14,fin>.3,fin?0:.08*Math.cos(travel*1.52));
    if(ending===3&&fin>0){
      const y=-130+495*ease(fin/.91);
      at(bx,y,1,()=>{
        rect(-41,-22,82,96,'#fffdf2',28,3);
        for(let i=-1;i<=1;i++)oval(i*26,68,14,13,'#fffdf2');
        for(const i of [-1,1])oval(i*11,14,4,8,'#382239')
      },.22*Math.sin(fin*9))
    }
    const fly=ease((fin-.85)/1.65);
    at((bx+28*s)*(1-fly)+195*fly,by-47*s+(335-by+47*s)*fly-86*Math.sin(fly*Math.PI),s+fly*3,ticket,fly*6.28+.18);
    if(finalTime<0)for(let i=rows.length-1;i>=0;i--){
      const row=rows[i],delta=row.t-travel;
      if(delta>3.1||delta<0||progress+delta>52||elapsed+delta>68)continue;
      const z=1/(1+delta*1.16),y=218+342*z;
      row.items.forEach((id,j)=>{
        if(!id)return;
        at(195+(j-1)*112*z,y,z,()=>{
          oval(0,0,33,7,'#45203345');
          if(bonuses.includes(id))at(0,-11+4*Math.sin(run*5),1,()=>item(id));
          else item(id)
        })
      })
    }
    const overlap=rows.some(row=>!row.passed && row.t-travel<.52 && row.items[Math.round(x)+1]);
    if(overlap && finalTime<0) c.globalAlpha=.48;
    runner(px+(195-px)*ease(fin),py,1,false,travel*13,false,(x-lane)*.2,stun);
    c.globalAlpha=1;
    if(finalTime<0)msg(elapsed<2.4?'Desliza o pulsa  ←  →':until>elapsed?notice:!capture.hidden?'¡Ya lo tienes!':'');
    else msg(endings[ending]);
  }
  function frame(now){
    if(done||paused)return;
    if(last!==undefined && now-last<15){raf=requestAnimationFrame(frame);return}
    const dt=last===undefined?0:Math.min(.1,(now-last)/1000);last=now;
    update(dt);draw();
    const text='★ '+coins+'   ·   '+(finalTime>=0?100:Math.min(100,Math.floor(progress/60*100)))+' %';
    if($('.stats').textContent!==text)$('.stats').textContent=text;
    $('.bar div').style.transform='scaleX('+(finalTime>=0?1:clamp(progress/60))+')';
    if(!done)raf=requestAnimationFrame(frame)
  }
  document.body.append(box);box.showModal();
  raf=requestAnimationFrame(frame)
}
