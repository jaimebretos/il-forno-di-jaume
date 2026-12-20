import {sesion,limit,lane,center,cycle,delta} from './sesion.js';
import {gold,paper,ink,red,pick,ease} from './arte.js';
import {shuffled,foods,names} from './reglas.js';

export function maledizione(g,q){
  return sesion('maledizione',g,q,s=>{
    let target=0,round=0,lights=0,windows,charmed;
    function change(){
      windows=shuffled(['ghost','tomato','pina','box','box','box']);
      charmed=pick([0,1,2,3,4,5].filter(i=>windows[i]!=='box'))
    }
    change();
    function hit(i){
      if(!windows[i])return;
      const ok=windows[i]!=='box';
      const extra=i===charmed;
      lights=Math.max(0,lights+(extra?2:ok?1:-1));windows[i]=null;
      s.mark(ok,extra?'¡Ventana encantada! +2':ok?'¡Otra luz!':'¡Era el vecino!',extra?2:1)
    }
    return {
      won:()=>lights>=12,action:()=>'Ventana '+(target+1),fire:()=>hit(target),
      key(k){if(+k>6)return;target=cycle(target,k,6);if(+k)hit(target)},
      down(x,y){if(y>220&&y<510)hit(lane(x)+(y>363?3:0))},
      step(dt,t){if(Math.floor(t/2.5)!==round){round=Math.floor(t/2.5);change()}},
      draw(t){
        s.label('Luces · '+lights+'   /   12     ★ vale doble');
        g.box(19,213,352,305,['#b45639','#704673','#447276'][s.variant],16,4);
        windows.forEach((v,i)=>{
          const x=center(i%3),y=i<3?290:431;
          g.box(x-46,y-59,92,118,'#281834',[42,42,4,4],4,i===target?gold:ink);
          g.text(i+1,x,y+50,16,paper);
          if(i===charmed&&v)g.star(x+32,y-34,12+3*Math.sin(t*7),gold);
          g.place(x,y+5*Math.sin(t*4+i),1,()=>{
            if(v==='ghost'){
              g.path('M-29 24V-7A29 29 0 0 1 29 -7V24L15 15L0 25L-15 15Z',paper);g.face(0,-8)
            }else if(v==='box'){
              g.oval(0,-10,24,24,'#ffb989',3);g.face(0,-15,true);g.box(-31,5,62,24,paper,4,3);g.text('PIZZA',0,23,14,red)
            }else if(v){g.ingredient(v,0,-6,1.35);g.path('M-14 -2H14L9 10L4 2H-4L-9 10Z',paper,2)}
            else g.star(0,0,22)
          });
          if(!q){
            const w=46*(1-ease((s.t%2.5)/.29));
            if(w>0)for(const d of [-1,1])g.box(x+d*(46-w/2)-w/2,y-58,w,116,'#61324a',5,2)
          }
        });
        for(let i=0;i<12;i++)g.oval(41+i*28,212,7,7,i<lights?gold:ink,2)
      }
    }
  })
}

export function vesuvio(g,q){
  return sesion('vesuvio',g,q,s=>{
    const recipe=shuffled([0,1,2,3,4]);
    let x=195,y=230,order=recipe[0],count=0,items=shuffled([order,recipe[1],-1]),baked=-2;
    const set=u=>x=limit(u,50,340);
    return {
      action:()=>'Mover pala →',fire:()=>set(center((lane(x)+1)%3)),
      down:set,move:set,key:k=>set(center(cycle(lane(x),k))),
      step(dt){
        y+=dt*(140+Math.min(70,count*6));
        if(y<475)return;
        const got=items[lane(x)],ok=got===order;
        s.mark(ok,ok?'¡Al horno!':got<0?'¡Lava!':'Esa no era la receta');
        if(ok){count++;order=recipe[count%recipe.length];if(count%3===0)baked=s.t}
        items=shuffled([order,(order+1)%5,-1]);y=230
      },
      draw(t){
        s.label('Recoge '+names[order]+'  ·  '+count%3+'/3');
        g.path('M0 485L146 246L180 261L228 241L390 485Z','#603539');
        g.path('M114 299L146 246L180 261L228 241L279 319L218 285L168 374L168 290Z','#ff773e');
        for(let i=0;i<7;i++){
          const f=(t*1.1+i*.141)%1;
          g.oval(183+(i-3)*45*f,257-46*Math.sin(f*Math.PI),3,4,gold)
        }
        if(!q&&s.t-baked<.83){
          const k=(s.t-baked)/.83;
          g.place(x*(1-k)+195*k,475-195*k,.75,()=>g.pizza(0,0,1),k*6,1-k)
        }
        items.forEach((v,i)=>{
          if(v<0)g.place(center(i),y,1,()=>{g.path('M-22 16L-25 -7L0 -29L25 -6L19 19L-5 25Z',ink,4,red);g.text('×',0,10,30,gold)});
          else g.ingredient(foods[v],center(i),y,1.35)
        });
        g.box(x-9,494,18,70,'#c3834a',6,3);g.box(x-46,493,92,23,'#ffd583',9,4)
      },end:()=>Math.floor(count/3)+' pizzas horneadas'
    }
  })
}

// El derrape se sigue directamente en una curva de la carretera. El turbo
// mueve el paisaje y el rival, sin acortar la ventana para salir del giro.
export function premio(g,q){
  return sesion('premio',g,q,s=>{
    let start=null,mark=pick([.4,.62,.84]),exit=null,streak=0,turn=0;
    const duration=[1.45,1.55,1.7][s.variant];
    const distance=()=>start===null?0:limit((s.t-start)/duration,0,1);
    function down(){if(!exit)start=s.t}
    function up(){
      if(start===null)return;
      const p=distance();
      exit={at:s.t,p,hit:Math.abs(p-mark)<.105};start=null
    }
    function route(u){
      const theta=.15+u*2.88;
      return [195-144*Math.cos(theta),455-174*Math.sin(theta)]
    }
    function bike(u,rival,skid,drift){
      const [x,y]=route(u);
      g.place(x,y+drift,rival ? .62:.87,()=>{
        if(!rival&&streak%2===1&&exit?.hit)g.path('M-25 -9L-91 0L-25 9Z',gold,3);
        for(const x of [-29,32])g.box(x-13,-8,26,16,ink,6);
        g.box(-31,-16,62,32,rival?'#77c4dd':red,11,4);
        g.oval(31,0,6,12,paper,3);
        g.line(19,-21,19,21,ink,6);
        if(!rival)for(const d of [-1,1])g.oval(-20,10*d,17,6,paper,3);
        g.oval(-3,0,19,19,rival?gold:'#1996a0',3);
        g.line(-19,0,12,0,paper,4);g.line(8,-13,8,13,ink,7)
      },(u-.5)*2.8+skid)
    }
    return {
      down,up,fire(){if(start===null)down();else up()},cancel(){start=null},
      action:()=>start===null?'Derrapar':'¡Soltar!',
      hint:()=>exit?'¡A por la siguiente curva!':'Mantén y suelta la moto en el tramo dorado',
      step(){
        if(!exit||s.t-exit.at<.72)return;
        streak=exit.hit?streak+1:0;
        const turbo=streak>0&&streak%2===0;
        s.mark(exit.hit,turbo?'¡Espresso turbo!':exit.hit?'¡Buena curva!':exit.p<mark?'Has soltado pronto':'Te has pasado',turbo?2:1);
        exit=null;turn++;mark=pick([.32,.52,.7,.87].filter(n=>Math.abs(n-mark)>.15))
      },
      draw(t){
        s.label('Curva '+(turn+1)+'   ·   Racha '+streak);
        const f=exit?ease((s.t-exit.at)/.72):0;
        const u=exit?exit.p+(1-exit.p)*f:distance();
        g.c.save();
        if(turn%2){g.c.translate(390,0);g.c.scale(-1,1)}
        g.c.beginPath();g.c.ellipse(195,455,144,174,0,Math.PI,2*Math.PI);
        for(const [w,color] of [[97,ink],[90,paper],[86,red],[72,'#3b3943']]){
          g.c.lineWidth=w;g.c.strokeStyle=color;g.c.stroke()
        }
        for(let i=0;i<19;i++){
          const d=(i/19+1-(t*.27)%1)%1;
          g.line(...route(d),...route(d+.018),'#ede1d8',3)
        }
        for(let i=-10;i<=10;i++){
          const p=mark+i*.0105;
          g.line(...route(p),...route(p+.01),gold,50)
        }
        for(const d of [-1,1])g.place(...route(mark+.105*d),1,()=>g.line(0,-29,0,29,ink,4),(mark+.105*d-.5)*2.8);
        if(!q&&start!==null)for(let i=1;i<9;i++){
          const [x,y]=route(Math.max(0,u-i*.012));
          g.oval(x,y,2+i,2+i,'#fff8e360')
        }
        bike((u*.57+.29+.12*Math.sin(t*2))%1,true,0,-12);
        bike(u,false,start===null?0:.45,exit&&!exit.hit?43*Math.sin(Math.PI*f):0);
        g.c.restore();
        g.text('NAPOLI',195,403,29,paper,149);
        for(let i=0;i<8;i++)for(let j=0;j<2;j++)g.box(139+i*14,418+j*14,14,14,(i+j)%2?ink:paper)
      }
    }
  })
}

export function jurassic(g,q){
  return sesion('jurassic',g,q,s=>{
    let start=null,target=pick([.4,.62,.84]),shot=null,streak=0;
    const power=()=>start===null?0:limit((s.t-start)/[1.45,1.55,1.7][s.variant],0,1);
    function down(){if(!shot)start=s.t}
    function up(){
      if(start===null)return;
      const p=power();
      shot={p,time:s.t,ok:Math.abs(p-target)<.105};start=null
    }
    return {
      down,up,cancel(){start=null},fire(){if(start===null)down();else up()},
      action:()=>start===null?'Cargar tiro':'¡Lanzar!',
      hint:()=>'Suelta cuando la pizza apunte a la boca',
      step(){
        if(!shot||s.t-shot.time<.72)return;
        streak=shot.ok?streak+1:0;
        s.mark(shot.ok,shot.ok?'¡Buon appetito!':shot.p<target?'Un poco más':'Demasiada fuerza',streak&&streak%2===0?2:1);
        shot=null;target=pick([.32,.52,.7,.87].filter(n=>Math.abs(n-target)>.15))
      },
      draw(t){
        const p=shot?shot.p:power(),f=shot?limit((s.t-shot.time)/.72,0,1):0;
        const x=60+290*target,ready=Math.abs(p-target)<.105;
        s.label(target<.5?'Bocado corto':'Pizza familiar');
        g.path('M0 442Q81 338 183 423Q270 310 390 362V529H0Z','#487448');
        const size=target<.5 ? .78:1;
        g.place(x+27*size,371+3*Math.sin(t*4),size,()=>{
          g.path('M-23 125Q4 51 -18 13Q-53 10 -54 -14Q-58 -47 -20 -43Q-6 -69 27 -48L45 -57L37 -36L56 -31L41 -15L54 -3L41 6L68 119Z','#88cd68',4);
          g.oval(-6,-34,11,12,paper,2);g.oval(-11,-33,6,7,ink);
          const bite=shot?.ok?Math.sin(f*Math.PI):0;
          g.oval(-28,-7,26,ready?16+7*bite:6,ink);
          for(let i=0;i<4;i++)g.place(-42+11*i,ready?-20-6*bite:-12,1,()=>g.path('M-4 0L0 8L4 0Z',paper,1));
          if(shot?.ok)g.star(23,-47,16*f)
        });
        g.box(12,390,95,50,red,9,3);g.box(77,397,24,20,'#b3eeed',3,2);
        for(const u of [30,85])g.oval(u,444,12,12,ink);
        const arc=u=>[60+290*p*u,363-471*u*(1-u)];
        if(!shot){
          for(let i=1;i<=16;i++)g.oval(...arc(i/16),3,3,ready?gold:paper,1.3);
          g.oval(...arc(1),15,15,null,3,ready?gold:paper)
        }
        g.place(...arc(f),target<.5 ? .4:.51,()=>g.pizza(0,0,1,['basil','tomato']),f*8);
        for(let i=0;i<8;i++)g.place(i*53,527,1,()=>g.path('M-20 1Q-66 -58 -4 -21Q5 -80 19 -19Q32 -42 50 0Z','#214c38',3),Math.sin(t*3+i)*.15)
      }
    }
  })
}

export function golpe(g,q){
  return sesion('golpe',g,q,s=>{
    let room=0,entered=0,choice=0,origin=pick([0,1,2]),dir=pick([1,2]);
    const age=()=>s.t-entered;
    const pulse=()=>Math.sin(age()*[2,2.25,2.5][s.variant]);
    function act(i){
      if(room>=3||(room===2&&age()<3)||(room===1&&age()<.6))return;
      const ok=room===0?pulse()<-.25:room===1?Math.abs(pulse())<.3:i===(origin+dir)%3;
      s.mark(ok,ok?'¡Prueba superada!':'¡Te han fichado!');
      if(++room===3)s.done=true;entered=s.t
    }
    return {
      hint:()=>['Cruza cuando se apaguen los láseres','Pulsa al entrar en la franja dorada','Sigue la caja del queso y tócala'][room]||'¡Caso cerrado!',
      action:()=>['Cruzar','Abrir','Caja '+(choice+1)][room]||'Salir',
      fire:()=>act(choice),down:x=>act(lane(x)),key(k){choice=cycle(choice,k);if(+k&&room===2)act(choice)},
      draw(){
        s.label(['I   El pasillo','II   La combinación','III   El cambiazo','El botín'][room]);
        if(room===0){
          g.box(103,224,184,277,ink,50,5,gold);
          g.ingredient('pina',195,429,2);
          if(pulse()>=-.25)for(let i=0;i<5;i++)g.line(54,245+i*51,336,283+i*51,'#ff524d',7);
          else g.text('¡AHORA!',195,329,32,gold)
        }else if(room===1){
          g.oval(195,355,124,124,ink,6,paper);g.box(164,235,62,39,gold,8);
          for(let i=0;i<24;i++)g.place(195,355,1,()=>g.line(0,109,0,116,gold,3),i*Math.PI/12);
          g.place(195,355,1,()=>g.line(0,0,0,-107,paper,10),pulse());g.oval(195,355,24,24,gold,4)
        }else{
          const f=ease((age()-1.35)/1.65);
          for(let i=0;i<3;i++){
            const j=(i+dir)%3,x=center(i)*(1-f)+center(j)*f,y=350+(i-1)*90*Math.sin(f*Math.PI);
            g.box(x-45,y-41,90,82,'#d58d46',9,4);g.line(x-43,y,x+43,y,ink,4);
            if(i===origin&&age()<1.35)g.ingredient('cheese',x,y,1.4);
            s.pad(center(i),480,i+1,i===choice)
          }
        }
        if(!q&&room>0&&room<3&&age()<.42){
          const w=(1-ease(age()/.42))*196;
          for(const x of [0,390-w])g.box(x,207,w,313,'#3f375a',7,4,gold)
        }
      }
    }
  })
}

export function amore(g,q){
  return sesion('amore',g,q,s=>{
    let y=340,goal=pick([300,380,460]),start=null,tries=0;
    function move(x,v){if(start===null)y=limit(v,260,490)}
    function fire(){if(start===null)start=s.t}
    return {
      move,down:move,up:fire,fire,key(k){move(0,y+delta(k)*20)},
      action:()=>'Soltar mozzarella',
      step(){
        if(start===null||s.t-start<1.1)return;
        const ok=Math.abs(y-goal)<=28;
        s.mark(ok,ok?'¡Amore!':'Ajusta la pendiente');start=null;
        if(ok){goal=pick([300,380,460].filter(v=>v!==goal));tries=0}else tries++
      },
      draw(){
        s.label('Mueve la rampa ↑ ↓');
        g.box(0,251,73,262,'#c36a56',5,4);g.box(315,goal,80,513-goal,'#c36a56',5,4);
        for(let i=0;i<5;i++){
          g.box(i*15,251,15,20,i%2?paper:red,6,2);
          g.box(315+i*15,goal,15,20,i%2?paper:red,6,2)
        }
        if(tries>=2)g.line(60,251,326,goal,gold,4);
        g.line(60,251,326,y,ink,18);g.line(60,251,326,y,paper,10);
        g.oval(326,y,11,11,gold,3);g.ingredient('tomato',349,goal-24,1.16);
        const f=start===null?0:limit((s.t-start)/1.1,0,1)**2;
        g.face(350,goal-25,f>.77);
        const bounce=Math.max(0,(f-.61)/.39);
        g.place(60+266*f,227+(y-251)*f-42*Math.sin(Math.PI*bounce),1,()=>{
          g.ingredient('cheese',0,0,1.2);g.face(0,-3)
        },f*6.28);
        if(f>.8&&Math.abs(y-goal)<=28)g.star(328,goal-63,18)
      }
    }
  })
}

export function houston(g,q){
  return sesion('houston',g,q,s=>{
    let y=330,v=0,on=false,x=360,goal=280,landed=false;
    const gravity=[175,195,210][s.variant];
    const stop=()=>on=false;
    return {
      won:()=>landed,down(){on=true},up:stop,cancel:stop,fire(){on=!on},
      action:()=>on?'Cortar motor':'Encender motor',
      hint:()=>s.t>38?'Frena y aterriza a menos de 95 px/s':'Mantén para subir. Recoge la albahaca.',
      step(dt,t){
        // Al entrar en órbita baja todos disponen de distancia para frenar.
        if(t>38&&t-dt<=38){y=Math.min(y,305);v=0}
        v=limit(v+dt*(on?-305:gravity),-195,195);y+=v*dt;
        if(y<222){y=222;v=0}
        if(y>=462){
          if(t>38&&!landed&&y-v*dt<462){landed=v<95;s.mark(v<95,v<95?'¡Alunizaje suave!':'¡Cráter de salsa!',3);s.done=true}
          y=462;v=0
        }
        if(t<=38){
          x-=dt*115;
          if(x<85){const ok=Math.abs(y-goal)<53;s.mark(ok,ok?'¡Combustible!':'¡Asteroide!');x=395;goal=pick([260,340,425])}
        }
      },
      draw(t){
        s.label(s.t>38?'Velocidad · '+Math.round(Math.abs(v))+' px/s':s.t>33?'Alunizaje en '+Math.ceil(38-s.t):'Misión lunar');
        g.oval(195,581,284,85,paper,4);
        if(s.t<=38){
          g.ingredient('basil',x,goal,1.25);
          for(const d of [-91,91])if(goal+d>200&&goal+d<485)g.ingredient('olive',x,goal+d,1.5)
        }
        for(let i=0;i<5;i++)g.oval(42+i*77,517+i%2*14,22,6,'#d7c8b7');
        g.place(87,y,1,()=>{
          if(on)g.oval(0,43,17,19+7*Math.sin(t*23),'#fd6836');
          if(on)g.path('M-14 17L0 58L14 17Z',gold);
          g.box(-29,-31,58,61,red,19,4);g.box(-19,-18,38,35,ink,15);g.pizza(0,0,.32)
        })
      }
    }
  })
}
