import {actor} from './compania.js';
import {atrezzo,sello} from './finales.js';
import {efectos,tau} from './efectos.js';
import {gold,paper,ink,red,green,ease,clamp} from './arte.js';

// Cada plano ocupa la franja central del lienzo. La postal captura el mismo plano al terminar.
// El tiempo viene del reloj de la partida. No hay animaciones que sobrevivan a la pausa.
export function rodaje(g,id,t,ok,variant,quiet){
  const {c,box,oval,line,star,text,path,place,pizza,ingredient}=g;
  const {halo,burst,spark,ring}=efectos(g,quiet);
  const a=ease((t-.18)/1.22),b=ease((t-1.08)/1.18),z=ease((t-2.04)/1.05);
  const clock=quiet?0:t,beat=Math.sin(clock*6),arc=Math.sin(b*Math.PI);
  const accent=['#ff6458','#62e0c3','#ffc54a'][variant];
  const hero=(x,y,k,r=0,pose=b)=>place(x,y,k,()=>actor(g,id,clock,accent,b>.42?(ok?1:-1):0,pose),r);
  const prop=(x,y,k,r=0)=>place(x,y,k,()=>atrezzo(g,id,clock,b,ok,variant),r);
  const pass=(x,y,r,k=1.1)=>{
    if(z===0)return;
    place(x,y,k,()=>{g.ticket(0,0);sello(g,id)},r);
    burst(x,y,(t-2.74)/.74,gold,81,13)
  };
  switch(id){
    case 'maledizione':{
      const moon=310-48*a;
      halo(moon,252,95,'#f8bc75');oval(moon,252,44,44,paper);
      box(36,218,180,228,'#572845',[89,89,6,6],6);
      box(53,234,146,209,ok?'#ffbf6a':'#2e1637',[73,73,3,3],4);
      hero(126,450-100*a,1.05,.08*beat);
      if(!ok||b<.87)place(126,345-(ok?159*b:0),1,()=>{
        path('M-65 71Q-78 -92 0 -89Q74 -91 65 71L41 49L20 72L0 48L-25 72L-45 53Z',paper,4);
        for(const d of [-1,1])oval(d*22,-8,10,16,ink);oval(0,16,8,11,ink)
      },beat*.09,ok?1-b:1);
      box(18,421,215,23,'#bc6348',7,4);
      for(let i=0;i<11;i++)oval(32+i*19,432,6,6,i<11*b&&ok?gold:ink,1);
      for(let i=0;i<3;i++){
        const x=254+i*50;
        ingredient('tomato',x,399+8*Math.sin(i+clock*5),1.25);
        place(x,400,1,()=>path('M-10 0H10L6 10L0 2L-5 10Z',paper,1.5))
      }
      pass(126+161*z,332-36*Math.sin(z*Math.PI),-.18+tau*z);
      break
    }
    case 'vesuvio':{
      prop(189,343,1.52);
      for(let i=0;i<15;i++){
        const f=clamp(b*1.6-.03*i),x=184+(i-7)*28*f,y=320-420*f+542*f*f;
        if(f>0&&f<1)ingredient(['basil','tomato','cheese'][i%3],x,y,.57)
      }
      hero(419-103*a,385-62*arc,.76,-.28*arc);
      pass(181-94*z,300-245*z+315*z*z,-.21+tau*z);break
    }
    case 'premio':{
      path('M-20 312L393 260V450H-20Z','#3c3742',4);
      for(let i=0;i<7;i++){
        const x=((i*92+3500-1105*a)%620)-98;
        line(x,391-x*.13,x+40,386-x*.13,paper,6)
      }
      for(let i=0;i<6;i++)for(let j=0;j<2;j++)box(277+j*27,278+i*27,27,27,(i+j)%2?ink:paper);
      prop(313,287,.72,.26);
      const x=-90+243*a+(ok?65:-54)*b;
      place(x,343-21*b,1,()=>{
        for(const u of [-48,48]){
          oval(u,50,27,27,ink);oval(u,50,15,15,paper);
          place(u,50,1,()=>line(-12,0,12,0,ink,4),11*a)
        }
        hero(0,-29,.83,-.35+(.5-b)*.21);
        path('M-77 31Q-75 -6 -37 6L20 30L34 -24H53L71 28L38 44H-50Z',red,4);
        oval(54,-21,14,14,gold,3);line(-53,16,-11,19,paper,4)
      },ok?-.08:-.15*Math.sin(arc*4));
      for(let i=0;i<9;i++)oval(x-64-i*10,393-i*3,3+i,3+i,'#fff5e3a8');
      pass(306-9*z,293+96*z,-.21-.4*(1-z));break
    }
    case 'jurassic':{
      for(let i=0;i<3;i++)place(34+i*147,454,1,()=>path('M0 0Q-70 -141 1 -47Q-7 -164 22 -61Q113 -120 39 5Z','#194835',3));
      const x=456-190*a;
      hero(x,321+9*beat-19*arc,1.42,.14-.23*b);
      prop(68,376,.7,-.09);
      place(80+151*b,334-135*arc+(ok?7:82)*b,.7,()=>pizza(0,0),b*tau,1-ease((b-.75)*4));
      pass(x-85*z,350+41*z,-.2,1.32);break
    }
    case 'golpe':{
      const x=415-170*a;
      box(12,219,206,228,'#676575',19,6);
      oval(113,333,91,91,'#242033',6);prop(110,341,.77);
      place(113,333,1,()=>{
        c.scale(1-.96*a,1);oval(0,0,91,91,'#848284',4);
        ring(0,0,67,clock,gold);line(-36,0,36,0,ink,8)
      });
      line(x,119,x,331,ink,4);hero(x,290+38*b,.99,-.42+.52*b);
      for(let i=0;i<3;i++){
        const y=390-76*i+14*beat;
        line(0,y,390,y-62,ok&&b>.3?'#61ffbb59':'#ff2a3abc',3)
      }
      pass(118+132*z,339+66*z,-.16+1.3*(1-z));break
    }
    case 'amore':{
      for(const d of [-1,1]){
        const x=195+145*d;
        box(x-51,352,102,126,'#db8766',4,4);
        for(let i=0;i<4;i++)box(x-42+i*24,359,9,65,'#853b46',3,2);
        box(x-60,330,120,23,paper,4,4)
      }
      const reach=ok?45:25;
      hero(48+reach*b,289-62*arc,.66,arc*.65);
      const x=342-reach*b,y=298-78*arc;
      ingredient('tomato',x,y,1.45);g.face(x,y,b>.7);
      if(ok)place(195,330,b,()=>prop(0,0,1.1));
      for(let i=0;i<7;i++)place(74+41*i,377-135*b+22*Math.sin(i),.48+.15*beat,()=>path('M0 15Q-34 -12 -13 -14Q-6 -15 0 -9Q8 -20 16 -11Q26 -3 0 15Z','#ff7590',3));
      pass(195,338+64*z,.1*Math.sin(z*tau),1.34);break
    }
    case 'houston':{
      oval(190,527,282,149,paper,5);
      for(let i=0;i<6;i++)oval(34+i*63,412+14*Math.cos(i),26,9,'#b3a19b');
      const x=37+123*a,y=125+163*a+51*b;
      place(x,y,1,()=>{
        if(b<.9)path('M-19 49L0 105L19 49Z',gold,3);
        box(-54,-75,108,139,'#e5603c',48,5);
        for(const d of [-1,1])line(d*36,34,d*68,70,ink,9);
        oval(0,-5,48,48,'#23263e',4);hero(0,-13,.48)
      },ok ? .4*(1-a):.55*b);
      if(!ok)oval(160,414,93,15,red,3);
      prop(288,339,.91);
      pass(262,392-106*z,.02);break
    }
    case 'encierro':{
      path('M170 220H220L484 460H-90Z','#d4a674',4);
      for(let i=0;i<4;i++){
        const f=(i*.25+a)%1;
        line(154-f*191,240+f*225,236+f*191,240+f*225,'#af7647',3)
      }
      hero(195+42*Math.sin(a*tau),255+90*a-13*Math.abs(beat),.32+.77*a,beat*.1);
      for(const d of [-1,1]){
        const x=195+d*(47+85*a-(ok?0:78)*b);
        oval(x,362+17*beat,39,35,paper,4);g.face(x,354+17*beat);
        line(x-30,382+17*beat,x+30,382+17*beat,red,9)
      }
      if(!ok)prop(192,364,1.05*b);
      pass(195,377+27*z,2*tau*(1-z),1.32);break
    }
    case 'porcion':{
      box(-2,205,394,270,'#1c625a');
      for(let i=0;i<9;i++)box(i*48,205,19,275,'#fff3d425');
      hero(330,260+12*a,.69,-.39);
      for(const d of [-1,1])place(163+d*b*(ok?52:17),347,.87,()=>{
        c.beginPath();c.rect(d===1?0:-117,-121,117,242);c.clip();pizza(0,0,2.24,[]);
        for(let i=-1;i<=1;i++)ingredient(d<0?'tomato':'olive',44*d,42*i,.74)
      },d*b*.18);
      place(178,183+a*288,1,()=>{
        oval(0,0,34,34,'#cbd2d5',4);line(0,0,0,-75,ink,10);oval(0,0,6,6,gold)
      },a*.28,1-b);
      pass(162,354,-1.34*z,1.35);break
    }
    case 'ayer':{
      ring(195,330,117,-2*a,gold,36);prop(195,338,1.47,-2*tau*a);
      for(let i=0;i<3;i++){
        const theta=i*tau/3+tau*a*1.5;
        const x=195+127*Math.sin(theta),y=327+71*Math.cos(theta);
        place(x,y,.65,()=>hero(0,0,1),theta*.025,i===0||ok?1:1-.63*b)
      }
      pass(195,325+12*z,tau*(1-z),1.23);break
    }
    case 'radio':{
      for(let i=0;i<19;i++){
        const h=35+(Math.sin(i*.72+clock*7)+1)*69;
        box(21*i,421-h,17,h,['#fe5297','#76fde2','#ffcc51'][i%3],4)
      }
      hero(195,309-12*Math.abs(beat),1.14,-.12*beat);
      box(0,358,390,124,'#301d35',0,4);
      for(const x of [83,307])place(x,388,.77,()=>{c.scale(1,.71);prop(0,0,1.26)});
      for(const x of [157,185,213]){line(x,372,x,432,paper,4);box(x-8,391+13*Math.sin(clock*5+x),16,9,red,2)}
      pass(74+116*z,382-68*Math.sin(Math.PI*z),-.12,1.18);break
    }
    case 'sombra':{
      path('M0 419L365 193L386 448Z','#ffc865',3);
      const x=111+126*a;
      place(x,333,.46+a*.75,()=>prop(0,0,1),-.27+.33*b);
      hero(78,371,.8,-.25+.16*b);
      line(92,390,158,330,ink,8);spark(159,326,16+6*beat);
      pass(159+118*z,326+74*z,.16*z);break
    }
    case 'juicio':{
      box(0,339,390,158,'#784331',3,4);
      hero(193,295+12*arc,.95);
      box(0,360,390,72,'#b47445',4,5);
      for(let i=0;i<10;i++)box(i*43+4,373,33,48,'#784331',3,3);
      prop(86,346,.92,-.12);
      if(b>.31)place(308,270,1,()=>{
        box(-66,-24,133,48,paper,3,4,red);text(ok?'INOCENTE':'¡RECESO!',0,6,21,red,124)
      },-.24);
      pass(93+108*z,348+47*z,0,1.24);break
    }
    case 'belen':{
      for(let i=0;i<9;i++){
        const x=45+i*37,y=294+50*Math.cos(i*1.41);
        box(x-14,y-27,28,57,ok&&i<a*10?gold:ink,[14,14,2,2],3);
        if(ok&&i<a*10)halo(x,y,47,gold,.48)
      }
      hero(385-273*a,359-22*arc,.89,-.26*(1-a));
      prop(237,333,1.19);spark(237,214,11+6*beat);
      pass(237-19*z,208+204*z,.16*Math.sin(z*12));break
    }
    case 'fantasma':{
      box(22,207,346,204,ink,8,5);box(37,220,316,174,'#ece1bb');
      const x=115+67*b;
      prop(241,301,1.2,-.12);
      hero(x,315-27*arc,.37+.69*b,.24*beat);
      for(let i=0;i<7;i++)box(i*63-19,393+i%2*9,58,86,'#ab303a',18,4);
      pass(x,313+67*z,-.16+.2*beat*(1-z),1.27);break
    }
    case 'mantel':{
      hero(291-147*a,315+18*arc,1.09,-.24*arc);
      box(0,393,390,69,'#823d27',4,4);
      for(let i=0;i<20;i++)box(i*22-439*b,398,22,51,i%2?red:paper);
      for(const d of [-1,1])place(185+d*135,380-90*arc,1,()=>{
        path('M-16 -57H16L11 -31L1 -23V0H15V4H-15V0H-1V-23L-11 -31Z',paper,3)
      },(ok ? .17:1.75)*arc*d);
      place(262-(ok?0:118)*b,376-106*arc-(ok?0:121)*b,1,()=>{
        for(let i=0;i<5;i++)box(-42,-15*i,84,16,i%2?paper:'#85492a',4,3);
        oval(0,-66,12,10,red,3)
      },.13*beat);
      pass(204+42*z,410-8*z,-.09);break
    }
    case 'pizzaiolo':{
      for(const y of [213,436])for(let i=0;i<19;i++)box(23*i-clock*61%23,y,13,9,paper,2);
      hero(80,349,.91,-.21);
      const x=300-67*a;
      prop(x,331,1.14,.18*(1-b));
      if(!ok)for(let i=0;i<18;i++)oval(75+76*Math.sin(i*3),248+(i*31+clock*87)%149,4,5,paper);
      pass(164,136+270*z,.21*(1-z),1.08);break
    }
  }
}
