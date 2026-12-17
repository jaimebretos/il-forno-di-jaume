import {ink,paper,red,gold,green,pick,ease,clamp} from './arte.js';
import {dropTime,roof,flight,landingError} from './reglas.js';

export function navidad(a,reduced=false){
  const {c,sky,box,oval,line,path,star,place,text,face,pizza,ticket}=a;
  const colors=['#c84c36','#308878','#5480a9','#c87c44'];
  const wind=pick([-25,0,23]),speed=pick([88,94,100]);
  const houses=[];
  const snow=Array.from({length:62},()=>[Math.random()*390,Math.random()*760,1+Math.random()*2.2]);
  let drops=[],cool=0,score=0,streak=0,stars=0,clock=0,until=0,response='',target=false;
  for(let i=0,x=382;x<5100;i++,x+=152+Math.random()*46)
    houses.push({x,color:pick(colors),special:i%5===3,hit:false,cat:i%6===2});
  function mountain(t){
    sky('#172043','#477fa9',525);
    oval(305,144,61,61,'#fff5b11c');oval(305,144,43,43,'#ffe7a4');
    oval(294,137,8,7,'#f8d990');oval(316,161,10,9,'#f8d990');
    for(let i=0;i<24;i++)star(i*43%390,i*71%300,2+i%4,paper);
    path('M0 341L134 224L161 231L186 224L318 349L390 316V480H0Z','#365584',2,'#192748');
    path('M96 257L134 224L161 231L186 224L242 278L183 246L175 263L151 247L124 269L132 246Z','#c6ebff',0);
    for(let i=0;i<2;i++){
      const progress=t*speed*(.11+i*.15);
      for(let j=0;j<12;j++){
        const x=j*44-progress%44-44,h=313+i*68+((j+Math.floor(progress/44))*37%47);
        box(x,h,44,154,i?'#203651':'#2e4773',3);
        box(x,h-2,44,5,'#c8dcf5',2);
        for(let l=0;l<3;l++)box(x+8+l*12,h+14,6,11,l%2?'#ffcd68':'#77a4b9',1)
      }
    }
  }
  function sleigh(t){
    // Reindeer and reins.
    line(12,2,69,-4,ink,4);line(12,2,69,-4,gold,2);
    place(85,-4+Math.sin(6*t)*3,1,()=>{
      for(const dir of [-1,1]){
        const u=dir*13;
        line(u,5,u+dir*11,15+Math.sin(t*9)*dir*6,ink,9);
        line(u,5,u+dir*11,15+Math.sin(t*9)*dir*6,'#ac6337',4)
      }
      oval(0,0,25,14,'#bb703c',3);oval(-23,-6,6,4,paper,2);
      path('M2 -9L10 9',null,6,red);oval(8,6,4,4,gold,1);
      path('M12 -19L4 -39L4 -48M4 -39L-5 -43M20 -23L19 -46L25 -51M19 -41L14 -47',null,5);
      oval(20,-19,16,15,'#c98048',3);oval(27,-14,13,9,'#ffdea2',2);
      oval(22,-23,2.7,3.8,ink);oval(39,-17,9,9,'#ff624344');oval(39,-17,5,5,'#fe432b',2);
      oval(38,-19,1.5,1.5,paper)
    });
    place(-11,-28,1,()=>{
      oval(-37,18,23,26,green,3);
      path('M-42 -2L-51 -15L-29 -14L-36 0Z',green);
      box(-20,11,45,36,red,13,3);
      oval(0,-2,26,26,'#ffc091',3);
      path('M-26 -5Q-35 22 -12 23Q0 41 13 22Q32 21 27 -6L16 3L0 0L-16 4Z',paper,2.4);
      face(0,-7,Math.sin(t*3)>.94);
      oval(0,-1,6,4,'#ef8964',1.8);
      path('M-25 -22Q-16 -57 34 -35L43 -22Q24 -35 24 -19Z',red);
      box(-29,-25,58,11,paper,5,2.4);oval(42,-22,8,8,white,2.5);
      place(25,21,1,()=>{line(0,0,13,-13,ink,15);line(0,0,13,-13,red,9);oval(14,-15,8,8,green,2)},Math.sin(t*5)*.24)
    });
    path('M-51 26L-47 38M17 25L21 38M-64 39H28Q47 39 40 29',null,5,gold);
    path('M-76 -4L14 -1Q36 0 34 -14Q53 -9 36 11L23 27H-53Z',red,3.4);
    line(-71,1,31,5,gold,5);star(-14,14,10,gold);
    for(let j=0;j<3;j++){box(-62,4-j*8,34,8,'#e7ab62',2,1.8);line(-53,7-j*8,-38,7-j*8,red,2)}
  }
  const white='#fff';
  function chimney(h,t,lit){
    place(h.x,roof,1,()=>{
      box(-77,84,154,259,h.color,8,3);
      path('M-83 96L-55 38H55L83 96Z','#90443c',3);
      path('M-82 89L-55 36H55L82 89Q83 109 52 95Q30 114 16 92Q-4 108 -25 93Q-60 105 -82 89Z','#f1faff',3);
      line(-64,105,64,105,ink,2);
      for(let i=-3;i<=3;i++)oval(i*20,111,4,6,i%2?gold:'#f46143',1.6);
      for(let i of [-1,1]){
        box(i*33-19,131,38,56,h.hit?'#fff495':'#ffb541',5,3);
        line(i*33,132,i*33,187);line(i*33-19,156,i*33+19,156)
      }
      if(h.cat){
        path('M37 62L34 34L45 42L56 35L58 63Z','#263548',2);
        oval(42,49,2,3,gold);oval(51,49,2,3,gold)
      }
      box(-24,0,48,66,'#c75238',2,3);
      for(let j=1;j<=3;j++){line(-22,j*15,23,j*15,'#ffb074',2);line(j%2?-8:8,j*15,j%2?-8:8,j*15+14,'#ffb074',2)}
      box(-34,-6,68,18,lit?'#4ed67b':white,8,3);
      oval(0,0,29,6,'#472524',2);
      if(h.hit){
        star(0,-23,22,gold);text('✓',0,-14,26,ink)
      }else if(h.special){star(0,-24,14+Math.sin(t*6)*2,gold)}
      if(lit&&!h.hit)path('M-13 -32L0 -19L13 -32',null,6,'#82ff9b')
    })
  }
  function fire(){
    if(cool>0||clock>44-dropTime)return;
    drops.push({t:0});cool=.39
  }
  function step(dt,t){
    clock=t;cool=Math.max(0,cool-dt);
    for(const h of houses)h.x-=speed*dt;
    target=t<=44-dropTime&&houses.some(h=>!h.hit&&Math.abs(landingError(h,wind,speed))<=32);
    for(const d of drops){
      const previous=d.t;d.t+=dt;
      if(previous<dropTime&&d.t>=dropTime){
        const x=flight(dropTime,wind).x;
        const h=houses.find(h=>Math.abs(h.x+speed*(d.t-dropTime)-x)<=32);
        if(h){
          d.done=true;
          if(h.hit)continue;
          h.hit=true;streak++;score++;if(h.special)stars++;
          response=h.special?'¡Entrega estelar!':streak>=2?'¡Racha de '+streak+'!':'¡Buon Natale!';
          until=t+.7
        }else{streak=0;response='¡Casi! Busca el verde';until=t+.55}
      }
    }
    drops=drops.filter(d=>!d.done&&d.t<1.38)
  }
  function render(t,intro,end){
    mountain(clock);
    for(const h of houses)if(h.x>-90&&h.x<480)chimney(h,t,target&&Math.abs(landingError(h,wind,speed))<=32);
    if(!intro&&!end){
      for(let j=1;j<=10;j++){
        const {x,y}=flight(dropTime*j/10,wind);
        oval(x,y,3,3,target?'#75ffad':'#fff4d8',1.5)
      }
      const x=flight(dropTime,wind).x;
      oval(x,roof,27,6,null,3,target?'#64ffa4':paper);
      for(const d of drops){
        const p=flight(d.t,wind);
        place(p.x,p.y,.46,()=>pizza(0,0),d.t*6)
      }
    }
    const u=intro?ease(t/1.6):1;
    place(-150+250*u,219+Math.sin(3*t)*4+(1-u)*73,.95,()=>sleigh(t),-.04);
    if(!reduced)for(const [x,y,r] of snow)oval((x+wind*t*.45+3900)%390,(y+t*r*22)%760,r,r,'#ffffffaa');
    if(intro){
      place(202,381,1,()=>ticket(0,0,1.12,-.16+Math.sin(t*3)*.06))
    }
    if(end){
      place(195,411,1.25*ease(end/.45),()=>{
        box(-86,-44,172,111,'#ffcc6d',9,4);
        pizza(0,12,1.02);
        const lift=ease(end/.82);
        box(-86,-44-111*lift,172,111,red,8,4);
        text('IL FORNO',0,19-111*lift,24,paper);
        ticket(0,17-49*lift,1.2,-.12)
      })
    }
  }
  return {
    duration:44,action:'Lanzar pizza',fire,step,render,
    intro:t=>t<1.6?'¡El trineo ha perdido el rumbo!':'Ayuda a Babbo Natale con el reparto',
    hint:()=>clock>44-dropTime?'¡Última parada!':clock<until?response:target?'¡Ahora! Lanza la pizza':clock<7?'Espera al borde verde':wind?'Viento '+(wind<0?'←':'→')+' · Sigue los puntos':'Apunta a las chimeneas',
    score:()=>score+(score===1?' entrega':' entregas'),end:'La última caja es para ti',
    result:()=>[score>=15?'Estrella de Nápoles':score>=7?'As de los tejados':'Ayudante de Babbo Natale',score+(score===1?' entrega':' entregas')+' · '+stars+(stars===1?' estelar':' estelares')],
    poster(){mountain(0);place(178,226,1.45,()=>sleigh(.5),-.11);pizza(245,324,.65);for(let i=0;i<21;i++)star(i*79%390,90+i*61%260,3,white)}
  }
}
