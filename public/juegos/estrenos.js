import {actor} from './compania.js';
import {sesion,limit,lane,center,cycle,delta} from './sesion.js';
import {gold,paper,ink,red,pick,ease} from './arte.js';
import {shuffled} from './reglas.js';

export function encierro(g,q){
  return sesion('encierro',g,q,s=>{
    let right=pick([true,false]),big=pick([true,false]),time=0,count=0;
    const run=[3.2,3.5,3.8][s.variant];
    let direction=right?1:-1;
    function fire(){right=!right}
    return {
      fire,down:fire,key(k){right=delta(k)>0||k==='2'},
      action:()=>right?'Desviar al obrador':'Desviar al horno',
      step(dt){
        time+=dt;
        const dest=right?1:-1;
        direction+=q||time>=run?dest-direction:(dest-direction)*Math.min(1,dt*15);
        if(time<run)return;
        s.mark(right===big,right===big?'¡Viva San Fermín!':'¡Se escapó la masa!');
        big=pick([true,false]);time=0;if(++count===10)s.done=true
      },
      draw(t){
        s.label(big?'Grande · al horno':'Pequeña · al obrador');
        for(const x of [83,307]){
          g.line(195,355,x,467,'#c48558',70);
          s.pad(x,496,x===83?'Obrador':'Horno',right===(x===307),133)
        }
        g.line(195,216,195,355,'#c48558',70);
        g.place(195,355,1,()=>{
          g.box(-9,0,18,98,paper,4,3);
          for(let i=0;i<4;i++)g.box(-9,10+i*23,18,10,red);
          g.oval(0,0,14,14,gold,4)
        },-direction*.79);
        for(const x of [87,303]){
          g.box(x-38,240,76,80,'#773d2d',[38,38,5,5],4);
          if(x===87)g.ingredient('cheese',x,281,1.22);
          else g.place(x,283,1,()=>g.path('M-3 -33Q0 -7 14 -14Q39 23 0 29Q-33 22 -21 -7L-11 0Z',gold,3),.12*Math.sin(t*7))
        }
        const f=ease((time-run+.9)/.9);
        if(!q)for(let i=0;i<5;i++){
          const d=(time*2+i/5)%1;
          g.oval(195+19*Math.sin(i*3),220+83*time/run-d*43,6*d,5*d,'#fff6ddaa')
        }
        g.place(195+direction*112*f,258+95*Math.min(1,time/(run-.9))+100*f,big?1.14:.72,()=>{
          g.oval(0,0,38,34,paper,4);g.face(0,-6);
          g.path('M-34 13Q0 35 34 13L16 32L35 49L3 38L-21 34Z',red)
        },Math.sin(t*7)*.15)
      }
    }
  })
}

export function reparto(angle,goal){
  // Los dos grupos están en semicírculos opuestos. Invertir el corte conserva el reparto.
  return Math.abs(Math.cos(angle-goal))>Math.sin(.57)
}
export function porcion(g,q){
  return sesion('porcion',g,q,s=>{
    let goal=pick([.35,1,1.8,2.4]),angle=0,round=1,cut=-1;
    const move=(x,y)=>{if(Math.hypot(x-195,y-358)>25)angle=Math.atan2(y-358,x-195)};
    function fire(){
      if(!q&&s.t-cut<.38)return;
      const ok=reparto(angle,goal);
      s.mark(ok,ok?'¡Mitad y mitad!':'Se mezclaron los ingredientes');
      if(ok){if(++round>3)s.done=true;else{goal+=pick([1.13,1.43,1.91]);cut=s.t}}
    }
    return {
      fire,move,down:move,up:fire,key(k){angle+=delta(k)*.13},
      action:()=>'Cortar por la línea',
      draw(){
        s.label('Pizza '+Math.min(round,3)+' de 3 · dos mitades');
        if(!q&&s.t-cut<.38){
          const f=ease((s.t-cut)/.38);
          g.place(195,358,1,()=>{
            for(let i=-2;i<=2;i++)g.line(-175*f,42*i,175*f,42*i+16*Math.sin(f*3.14),gold,7-5*f)
          },angle-Math.PI/2);
          for(const d of [-1,1])g.place(195+d*f*188,358,1,()=>{
            g.c.beginPath();g.c.rect(d<0?-150:0,-150,150,300);g.c.clip();g.pizza(0,0,3,[])
          },angle-Math.PI/2);
          return
        }
        g.pizza(195,358,3,[]);
        g.place(195,358,1,()=>{
          for(const d of [-1,1])for(const a of [-.57,0,.57]){
            g.ingredient(d<0?'tomato':'olive',d*88*Math.sin(a),d*88*Math.cos(a),.98)
          }
        },goal);
        g.place(195,358,1,()=>{
          g.line(-157,0,157,0,ink,10);g.line(-157,0,157,0,reparto(angle,goal)?'#92ffbc':paper,5);
          for(const x of [-157,157])g.oval(x,0,11,11,gold,3)
        },angle);
        g.text(reparto(angle,goal)?'✓  Cada uno con lo suyo':'Gira el corte',195,532,18,paper)
      }
    }
  })
}

export function ayer(g,q){
  return sesion('ayer',g,q,s=>{
    let turn=0,echo=[],record=[],time=0,last=-1;
    const takes=[];
    const emergency=[[2,5,8,11],[1,3,7,9],[2,4,6,10]][s.variant];
    const belt=[109,120,128][s.variant];
    const verbs=['Amasar','Echar salsa','Hornear'];
    function fire(){
      if(time-last<.8)return;
      const ok=!turn||echo.some(n=>Math.abs(n-time)<.55&&!record.some(r=>Math.abs(r-n)<.55));
      if(ok){record.push(time);last=time}
      s.mark(ok,ok?verbs[turn]+' ✓':'Espera a tu eco')
    }
    return {
      won:()=>turn===2&&record.length>0,fire,down:fire,action:()=>verbs[turn],
      hint:()=>turn?'Pulsa cuando la pizza pase por el aro':'Pulsa varias veces para crear tu ritmo',
      step(dt,t){
        const next=Math.min(2,Math.floor(t/12));
        if(next!==turn){
          echo=record.length?record:emergency;takes.push(echo);record=[];turn=next;last=-1
        }
        time=t%12
      },
      draw(t){
        s.label('Turno '+(turn+1)+'/3 · '+Math.ceil(12-time)+' s');
        g.oval(195,281,70,70,paper,5);
        for(let i=0;i<12;i++)g.oval(195+57*Math.sin(i*Math.PI/6),281-57*Math.cos(i*Math.PI/6),4,4,ink);
        g.line(195,281,195+44*Math.sin(time*Math.PI/6),281-44*Math.cos(time*Math.PI/6),red,7);
        for(const d of [-1,1]){
          const slot=d<0?0:1,active=takes[slot]?.some(n=>Math.abs(n-time)<.22);
          g.place(195+d*121,308,.6,()=>actor(g,'ayer',t,slot?gold:'#55e1be',active?1:0,active?1:0),d*-.14,turn>slot ? .94:.28);
          if(active)g.ingredient(slot?'tomato':'cheese',195+d*104,372,.84)
        }
        g.box(10,397,370,92,'#563234',34,4);
        for(let i=0;i<12;i++){
          const x=12+(i*30+360-(t*belt)%360)%360;
          g.oval(x,475,4,4,'#efc490')
        }
        g.oval(195,443,45,45,ink,5,gold);
        if(!q&&turn&&time<.6)g.oval(195,281,70+time*125,70+time*125,null,5,'#ffdea67a');
        for(const n of echo){
          const x=195+belt*(n-time);
          if(x>-50&&x<440)g.pizza(x,443,.72,turn===1?[]:null)
        }
        if(time-last<.55)g.ingredient(turn?'tomato':'cheese',195,443,1.45);
        if(!turn&&last<0)g.text('1 · 2 · 3',195,450,20,paper)
      }
    }
  })
}

function utensil(g,i,x,y,color){
  g.place(x,y,1,()=>{
    g.box(-6,-3,12,60,color,6,3);
    if(i===0)g.oval(0,-17,23,30,color,3);
    if(i===1)g.box(-34,-46,68,61,color,9,3);
    if(i===2){g.box(-5,-63,10,26,color,4,3);g.box(-18,-45,36,77,color,12,3)}
  },[-.28,.25,0][i])
}

export function radio(g,q){
  return sesion('radio',g,q,s=>{
    const notes=Array.from({length:34},(_,i)=>({lane:pick([0,1,2]),at:(8+i*4)*.234}));
    let cursor=0,last=-1,solo=-1;
    function hit(i){
      const note=notes.find(n=>!n.hit&&n.lane===i&&Math.abs(n.at-s.t)<.28);
      if(note){note.hit=true;last=s.t;solo=i}
      s.mark(!!note,note?['¡Tin!','¡Clac!','¡Toc!'][i]:'Sigue el pulso',1,note?['campana','bajo','caja'][i]:'miss')
    }
    return {
      fire:()=>hit(cursor),down:x=>hit(lane(x)),key(k){cursor=cycle(cursor,k);if(+k)hit(cursor)},
      action:()=>['Cuchara','Pala','Rodillo'][cursor],
      draw(t){
        s.label('Toca al pasar por el oro');
        for(let i=0;i<3;i++){
          const x=center(i);
          const live=solo===i&&s.t-last<.38;
          g.box(x-43,211,86,298,live?'#a43756':'#291729',28,3,i===cursor?gold:ink);utensil(g,i,x,435,'#90534a');
          g.text(i+1,x,502,19,paper)
        }
        for(let i=0;i<37;i++){
          const h=7+(1+Math.sin(t*6.71+i*.55))*6;
          g.box(i*10+12,534-h,7,h,i%2?'#66fff0':'#ff73da',2)
        }
        g.line(30,434,360,434,gold,q?7:7+4*Math.cos(s.t*Math.PI/.468));
        for(const n of notes){
          const y=434+133*(s.t-n.at);
          if(!n.hit&&y>190&&y<513)utensil(g,n.lane,center(n.lane),y,paper)
        }
      }
    }
  })
}

export function sombra(g,q){
  return sesion('sombra',g,q,s=>{
    const targets=shuffled([0,1,2]),locked=new Set();
    let piece=s.variant,slot=0,drag=null;
    function fire(){
      if(locked.has(piece))return;
      const ok=targets[slot]===piece;s.mark(ok);
      if(ok){
        locked.add(piece);
        if(locked.size===3)s.done=true;
        else while(locked.has(piece))piece=(piece+1)%3
      }
    }
    return {
      fire,action:()=>'Encajar en '+(slot+1),
      key(k){slot=cycle(slot,k);if(+k)fire()},
      down(x,y){if(y>380){if(!locked.has(lane(x))){piece=lane(x);drag=[x,y]}}else{slot=lane(x);fire()}},
      move(x,y){if(drag)drag=[x,y]},up(x,y){if(drag&&y<380){slot=lane(x);fire()}drag=null},
      cancel(){drag=null},
      draw(t){
        s.label('Cada pieza con su sombra');
        g.path('M195 520L28 215H365Z','#fff0a840',0);
        g.box(23,209,344,166,'#e99847',29,4);
        for(let j=0;j<7;j++){
          g.box(32+j*49,205,34,11,ink,3);
          g.box(32+j*49,370,34,11,ink,3)
        }
        g.oval(195,303,145,67,'#fff19c57');
        targets.forEach((v,i)=>{
          const x=center(i);
          if(locked.has(v))g.star(x-28,237,10+4*Math.sin(t*5));
          utensil(g,v,x,281+2*Math.sin(t*3+i),locked.has(v)?paper:ink);g.text(i+1,center(i),360,20)
        });
        for(let i=0;i<3;i++)if(!locked.has(i)&&(!drag||piece!==i))utensil(g,i,center(i),465,i===piece?gold:paper);
        if(drag){
          const magnify=limit(1+(drag[1]-280)/370,.75,1.56);
          g.place(195+(drag[0]-195)*magnify,285,magnify,()=>utensil(g,piece,0,0,ink),0,.33);
          utensil(g,piece,...drag,gold)
        }
      }
    }
  })
}

export function juicio(g,q){
  return sesion('juicio',g,q,s=>{
    const cases=shuffled([
      ['Solo había fruta roja',['tomato','tomato','pina'],'La piña es amarilla'],
      ['Todo eran hojas',['basil','basil','cheese'],'La mozzarella no tiene hojas'],
      ['Solo usé aceitunas',['olive','olive','pepper'],'¡Una rodaja de pepperoni!'],
      ['No había piña',['cheese','basil','pina'],'¡La piña estaba allí!']
    ]);
    let cursor=0,trial=0,until=0;
    let clues;
    function deal(){
      const [claim,items,reason]=cases[trial];
      const odd=items[items.length-1];
      clues={claim,items:shuffled(items),reason,odd}
    }
    deal();
    function hit(i){
      if(until||s.done)return;
      s.mark(clues.items[i]===clues.odd,clues.reason);until=s.t+1.6
    }
    return {
      fire:()=>hit(cursor),down:x=>hit(lane(x)),key(k){cursor=cycle(cursor,k);if(+k)hit(cursor)},
      action:()=>'Prueba '+(cursor+1),
      hint:()=>until?clues.reason:'Toca la prueba que desmiente la frase',
      step(){if(until&&s.t>=until){until=0;if(++trial===3)s.done=true;else deal()}},
      draw(t){
        s.label('Audiencia '+Math.min(3,trial+1)+' de 3');
        g.box(22,292,346,35,'#9b6041',8,3);
        for(const d of [-1,1])g.place(195+d*121,260,.57,()=>actor(g,'juicio',t,gold,until?1:0,until?1:0),d*.1);
        g.place(195,265+Math.sin(4*t)*4,1,()=>{
          g.ingredient('pina',0,0,2);g.face(0,0,!!until)
        },until ? .14*Math.sin(t*12):0);
        g.box(32,325,326,52,paper,25,3);g.text('«'+clues.claim+'»',195,358,21);
        clues.items.forEach((v,i)=>{
          const x=center(i);
          g.box(x-38,398,48,21,'#e3b46b',4,3);
          g.box(x-46,408,92,118,until&&v===clues.odd?gold:paper,12,4);
          g.ingredient(v,x,454,1.36);g.text(i+1,x,511,18)
        })
      }
    }
  })
}

// Máscara N E S O. Una conexión requiere dos extremos enfrentados.
// Cada recorrido visita las nueve casas una vez desde el horno (7).
export const recorridos=[
  [6,7,4,3,0,1,2,5,8],[6,3,0,1,4,7,8,5,2],[6,7,8,5,2,1,0,3,4]
];
export function circuito(path){
  const board=Array(9).fill(0);
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],d=[-3,1,3,-1].indexOf(b-a);
    board[a]|=1<<d;board[b]|=1<<((d+2)%4)
  }
  return board
}
export const cable=circuito(recorridos[0]);
export const rotate=n=>((n<<1)&15)|(n>>3);
export function lit(board){
  const on=new Set([6]);
  for(const i of on){
    [-3,1,3,-1].forEach((step,d)=>{
      if((d===1&&i%3===2)||(d===3&&i%3===0))return;
      if((board[i]&(1<<d))&&(board[i+step]&(1<<((d+2)%4))))on.add(i+step)
    })
  }
  return on
}

export function belen(g,q){
  return sesion('belen',g,q,s=>{
    const board=circuito(recorridos[s.variant]),rotated=Array(9).fill(-1);
    for(const i of shuffled([0,1,2,3,4,5,6,7,8]).slice(0,5))board[i]=rotate(board[i]);
    let cursor=0,on=lit(board);
    function turn(i){
      const prev=on.size;
      board[i]=rotate(board[i]);rotated[i]=s.t;on=lit(board);
      if(on.size===9){s.mark(true,'¡Buon Natale!',9);s.done=true}
      else if(on.size>prev)s.mark(true,'¡Se hizo la luz!',0)
    }
    return {
      fire:()=>turn(cursor),key(k){cursor=cycle(cursor,k,9);if(+k)turn(cursor)},
      down(x,y){if(y>=203&&y<518)turn(lane(x)+3*Math.floor((y-203)/105))},
      action:()=>'Girar balcón '+(cursor+1),
      draw(t){
        s.label('Desde el 7 · '+on.size+'/9 encendidos');
        board.forEach((bits,i)=>{
          const x=center(i%3),y=255+105*Math.floor(i/3),light=on.has(i);
          g.box(x-52,y-50,104,101,light?'#a44732':'#182638',14,3,i===cursor?paper:ink);
          for(const d of [-1,1]){
            g.box(x+31*d-11,y-42,22,32,light?'#ffd67d':'#394555',[10,10,0,0],2);
            if(light){
              g.oval(x+31*d,y-23,7,9,'#784335');
              g.oval(x+31*d,y-32+1.6*Math.sin(t*3+i+d),5,6,'#ffb375',1.6)
            }
            for(let j=0;j<4;j++)g.line(x+30*d-12+j*8,y+30,x+30*d-12+j*8,y+45,'#0f131c',3);
            g.line(x+30*d-14,y+30,x+30*d+14,y+30,light?gold:ink,3)
          }
          g.place(x,y,1,()=>{
            for(let d=0;d<4;d++)if(bits&(1<<d)){
              const dx=Math.sin(d*Math.PI/2),dy=-Math.cos(d*Math.PI/2);
              g.line(0,0,55*dx,53*dy,light?gold:paper,10);
              const f=22+(t*55)%33;
              if(light)g.oval(f*dx,f*dy,4,4,paper)
            }
          },q?0:(ease((s.t-rotated[i])/.18)-1)*Math.PI/2);
          g.oval(x,y,20,20,light?gold:paper,3);g.text(i+1,x,y+7,19)
        })
      }
    }
  })
}

export function fantasma(g,q){
  return sesion('fantasma',g,q,s=>{
    let target=pick([0,1,2]),time=0,drag=false,cursor=0,scene=1;
    const reel=shuffled(['olive','tomato','cheese','pina','pepper']).slice(0,3);
    const height=()=>Math.max(0,-Math.cos((time+.28*(s.variant-1))*Math.PI/2))*98;
    function hit(i){
      const ok=i===target&&height()>20;
      s.mark(ok,ok?'¡Fotograma atrapado!':'Busca el que levita');
      if(ok){time=0;target=(target+pick([1,2]))%3;if(++scene===4)s.done=true}
    }
    function move(x){if(drag)time=4*limit((x-40)/310,0,1)}
    function stop(){drag=false}
    return {
      fire:()=>hit(cursor),key(k){cursor=cycle(cursor,k);if(+k)hit(cursor)},
      down(x,y){if(y>462){drag=true;move(x)}else hit(lane(x))},move,up:stop,cancel:stop,
      step(dt){if(!drag)time=(time+dt*(s.t>22 ? .6:1))%4},
      action:()=>'Capturar '+(cursor+1),
      draw(){
        s.label('Fila 7 · escena '+Math.min(scene,3));
        g.box(13,214,364,230,'#f3d9ac',12,6);
        for(const x of [85,195,305]){
          g.box(x-36,239,72,111,'#c38f6b',[34,34,5,5],3);
          g.box(x-28,247,56,94,'#533650',[27,27,5,5]);
          if(x===center(target)&&height()>18)g.place(x,302,.42,()=>actor(g,'fantasma',q?0:time,gold,1,1),0,.75)
        }
        g.box(17,342,356,64,'#dea76f',4,3);
        for(let i=0;i<3;i++){
          const x=center(i);
          g.oval(x,389,45,12,paper,2);g.ingredient(reel[i],x,355-(target===i?height():0),1.45);
          if(target===i&&height()>20)g.star(x+26,373,11);
          g.text(i+1,x,430,19)
        }
        g.box(24,464,342,58,ink,7);
        for(let i=0;i<19;i++)g.box(34+i*17.5,474,9,38,paper,2);
        g.box(32+time*77.5,461,16,63,gold,4,2)
      }
    }
  })
}

export function mantel(g,q){
  return sesion('mantel',g,q,s=>{
    let round=1,start=null,offset=0,pulled=-1;
    const weights=shuffled([2.15,2.6,3]);
    const sway=()=>Math.sin(s.t*weights[Math.min(round,3)-1]+s.variant);
    function pull(quick){
      if(s.t-pulled<.56){start=null;offset=0;return}
      const ok=quick&&Math.abs(sway())<.38;
      if(ok)pulled=s.t;
      s.mark(ok,ok?'¡Ticket liberado!':quick?'¡Tiramisú de sombrero!':'Más rápido');
      start=null;offset=0;if(ok&&++round>3)s.done=true
    }
    return {
      fire:()=>pull(true),action:()=>'¡Tirar ahora!',
      down(x){start=[x,s.t]},move(x){if(start)offset=limit(x-start[0],-100,100)},
      up(x){if(start)pull(Math.abs(x-start[0])>52&&s.t-start[1]<.5)},
      cancel(){start=null;offset=0},
      draw(t){
        s.label('Mesa '+Math.min(round,3)+' de 3 · tira en el oro');
        const cloth=offset+(q?0:398*Math.sin(Math.PI*limit((s.t-pulled)/.56,0,1)));
        g.ticket(195,400,1.6);g.box(23+cloth,357,344,97,paper,8,3);
        for(let i=0;i<11;i++)g.box(29+cloth+i*31,360,15,91,[red,'#238451','#326186'][s.variant]);
        for(const x of [93,195,297])g.place(x,354,1,()=>{
          g.box(-35,-12,70,12,paper,6,3);
          if(x===195){
            for(let i=0;i<3;i++)g.box(-33+i*4,-38-i*26,66-i*8,26,i===1?paper:'#b86e42',4,3);
            for(let i=0;i<Math.min(round,3);i++){
              const u=(i-(round-1)/2)*15;
              g.box(u-4,-115,8,25,paper,2,2);
              g.oval(u+2*Math.sin(t*9+i),-122,4,8,gold,2)
            }
          }
          else g.path('M-20 -87H20L13 -47L0 -38V-16H16V-12H-16V-16H0V-38L-13 -47Z','#ffc192')
        },sway()*.23);
        g.line(65,498,325,498,ink,17);g.line(146,498,244,498,gold,17);
        g.oval(195+sway()*130,498,14,14,paper,3)
      }
    }
  })
}

export function pizzaiolo(g,q){
  return sesion('pizzaiolo',g,q,s=>{
    const options=[['Colador','Embudo'],['Tambor','Cojín']];
    const parts=[[0,1],[0,0],[1,1]][s.variant];
    let start=null,message='Lleva la harina hasta el horno';
    function change(i){if(start===null)parts[i]=1-parts[i]}
    function fire(){if(start===null)start=s.t}
    return {
      fire,action:()=>'¡Acción!',hint:()=>message,
      down(x,y){if(y>=207)change(x<195?0:1)},
      key(k){change(k==='1'||k==='ArrowLeft'?0:1)},
      step(){
        if(start===null||s.t-start<2.1)return;
        const ok=parts[0]&&!parts[1];
        message=!parts[0]?'La harina se escapa por los agujeros':parts[1]?'La masa necesita rebotar':'¡La primera pizza!';
        s.mark(ok,message);s.done=!!ok;start=null
      },
      draw(t){
        s.label('Toca las piezas para cambiarlas');
        g.box(17,207,356,244,'#dfdcd0',9,5);
        for(let i=0;i<15;i++)for(const y of [216,432])g.box(25+(i*23+t*24)%345,y,13,9,ink);
        for(let i=0;i<3;i++){
          const x=150+51*i,y=i===1?286:265;
          g.place(x,y,.76,()=>{
            for(let j=0;j<10;j++)g.place(0,0,1,()=>g.box(-4,20,8,14,ink,2),j*Math.PI/5);
            g.oval(0,0,26,26,'#78787a',3);g.oval(0,0,8,8,ink);
            for(const d of [-1,1])g.oval(d*17,0,6,6,paper,2)
          },t*(i===1?-1:1))
        }
        g.line(91,337,171,375,ink,6);
        g.box(272,382,72,27,'#aaa9a1',5,4);
        g.path('M40 266H141L105 313V335H78V313Z','#918e87');
        if(!parts[0])for(let i=0;i<4;i++)g.oval(66+16*i,285,4,4,ink);
        g.box(144,367,90,47,'#898682',parts[1]?23:4,4);
        g.box(269,295,75,92,ink,[35,35,3,3]);g.oval(306,339,26,29,paper);
        if(start!==null){
          const f=limit((s.t-start)/2,0,1);
          if(!parts[0])for(let i=0;i<12;i++)g.oval(90+(i-6)*11*f,248+168*f,4,4,ink);
          else if(f<.5)g.oval(90+186*f,244+212*f,16,16,paper,3);
          else if(parts[1])g.oval(186,349,26,15,paper,3);
          else g.pizza(186+242*(f-.5),344-91*Math.sin((f-.5)*Math.PI*2),.47)
        }
        for(let i=0;i<2;i++)s.pad(98+i*194,495,(i+1)+' · '+options[i][parts[i]],false,157)
      }
    }
  })
}
