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

// Tanto el botón como espacio alternan presión y suelta.
function carga(id,g,q,dino){
  return sesion(id,g,q,s=>{
    let start=null,goal=pick([.4,.62,.84]),shot=null,streak=0;
    const speed=[1.45,1.55,1.7][s.variant];
    const power=()=>start===null?0:limit((s.t-start)/speed,0,1);
    function down(){if(!shot)start=s.t}
    function up(){
      if(start===null)return;
      shot={p:power(),time:s.t,ok:Math.abs(power()-goal)<.105};start=null
    }
    return {
      down,up,cancel(){start=null},fire(){if(start===null)down();else up()},
      action:()=>start===null?(dino?'Cargar tiro':'Iniciar derrape'):'¡Soltar!',
      step(){
        if(!shot||s.t-shot.time<.72)return;
        streak=shot.ok?streak+1:0;
        s.mark(shot.ok,shot.ok?(dino?'¡Buon appetito!':streak%2?'¡Buena curva!':'¡Espresso turbo!'):shot.p<goal?'Un poco más':'Demasiada fuerza',streak&&streak%2===0?2:1);
        shot=null;goal=pick([.32,.52,.7,.87].filter(n=>Math.abs(n-goal)>.15))
      },
      draw(t){
        const p=shot?shot.p:power(),f=shot?limit((s.t-shot.time)/.72,0,1):0;
        s.label(dino?(goal<.5?'Bocado corto':'Pizza familiar'):'Curvas seguidas · '+streak);
        if(dino){
          const x=60+290*goal;
          g.path('M0 391Q81 305 183 394Q270 310 390 362V439H0Z','#487448');
          g.place(x,365+3*Math.sin(t*4),goal<.5 ? .8:1,()=>{
            g.path('M-17 63Q0 24 -14 5Q-55 2 -43 -21Q-39 -37 -17 -31Q-2 -57 16 -34L33 -40L26 -20L42 -19L29 -5L46 10L32 16L42 61Z',['#88cd68','#70c6bd','#efac51'][s.variant],4);
            g.oval(-6,-24,8,9,paper,2);g.oval(-9,-25,4,5,ink);g.oval(-26,-6,14,shot?.ok?2+8*f:2,ink);
            if(shot?.ok)g.star(23,-44,16*f)
          });
          g.box(12,382,95,39,red,9,3);for(const u of [30,85])g.oval(u,424,12,12,ink);
          const arc=u=>[60+290*p*u,363-395*u*(1-u)];
          for(let i=1;i<=12;i++)g.oval(...arc(i/12),3,3,paper);
          g.pizza(...arc(f),goal<.5 ? .35:.49,['basil','tomato'])
        }else{
          g.path('M-50 434Q108 447 180 323T449 250',null,104,paper);
          g.path('M-50 434Q108 447 180 323T449 250',null,90,'#3b3943');
          for(let i=0;i<9;i++){
            const x=(i*50+t*80)%440-25;
            g.oval(x,336-93*Math.tanh((x-172)/69),6,3,gold)
          }
          const rival=335-(t*67+80*s.variant)%360;
          g.place(rival,312-93*Math.tanh((rival-172)/69),.65,()=>{
            g.box(-32,-12,64,24,ink,9);g.oval(0,0,15,15,['#8dcfff','#ff89b6','#9cea81'][s.variant],3)
          },-.5);
          const x=72+160*p+f*104;
          g.place(x,336-93*Math.tanh((x-172)/69)+(!shot||shot.ok?0:55*f),1,()=>{
            if(shot?.ok&&streak%2===1)g.path('M-28 -10L-100 0L-28 10Z',gold,2);
            if(shot&&!shot.ok)g.oval(-49,15,18*f,18*f,'#fff5d677');
            g.box(-35,-9,74,18,ink,8);g.box(-26,-15,53,30,red,9,3);g.oval(5,0,18,18,gold,3);g.line(12,-11,12,11,ink,6)
          },-p)
        }
        g.box(45,477,300,30,ink,15);
        g.box(45+300*(goal-.105),477,63,30,gold,6);
        g.text('✓',45+300*goal,499,20);
        g.box(40+300*p,469,10,46,paper,4,2)
      }
    }
  })
}
export const premio=(g,q)=>carga('premio',g,q,false);
export const jurassic=(g,q)=>carga('jurassic',g,q,true);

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
