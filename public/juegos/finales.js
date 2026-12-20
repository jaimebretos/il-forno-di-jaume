import {ink,paper,gold,green,red,ease,clamp} from './arte.js';
import {efectos,tau} from './efectos.js';

// Segundo acto de cada escena. Origen (0,0) en la mitad derecha de la postal.
// u recorre la transformación, t mantiene la animación secundaria de cada objeto.
export function atrezzo(g,id,t,u,ok,variant){
  const {c,place,box,line,path,star,pizza,ingredient,text,oval,face}=g;
  const {spark}=efectos(g,false);
  const a=Math.sin(t*4),jump=Math.sin(Math.PI*u),spin=tau*u;
  const pie=(x,y,r)=>pizza(x,y,r,['tomato','cheese','basil','olive'].slice(0,variant+2));
  switch(id){
    case 'maledizione':
      box(-53,-82,106,141,'#7c3d37',[48,48,4,4],5);
      box(-43,-69,86,120,ok?'#ffbb3c':'#2f2544',[42,42,0,0],4);
      place(0,3-21*u+a*5,.95,()=>{
        path('M-34 34V-11A34 34 0 0 1 34 -11V34L17 23L0 34L-17 23Z',paper,4);face(0,-7,!ok)
      },jump*.3);
      box(-62,48,124,15,'#cb7450',4,4);
      for(let i=0;i<5;i++)oval(-48+24*i,69,7,7,ok||i%2?gold:ink,2);
      break;
    case 'vesuvio':
      path('M-89 70L-16 -23L6 -16L26 -25L85 70Z','#7e4145',4);
      path('M-51 23L-16 -23L6 -16L26 -25L57 29L22 7L4 43L-14 3Z','#ff723c',3);
      place(0,-7-34*u-60*jump,.65+.45*u,()=>{
        if(ok||u<.55)pie(0,0,1);
        else{oval(0,0,46,46,'#483334',4);oval(-11,-22,14,9,'#69423c');face(0,5)}
      },spin);
      break;
    case 'premio':
      place(-6,4,1,()=>{
        line(-40,-83,-40,72,ink,9);line(-40,-83,-40,72,paper,3);
        if(ok||u<.45){
          for(let i=0;i<5;i++)for(let j=0;j<4;j++)box(-39+i*21,-80+j*20+5*Math.sin(i+t*5),22,21,(i+j)%2?ink:paper);
          oval(-40,-85,8,8,gold,2)
        }else{
          path('M-31 -28H37L1 66Z','#ffbb61',4);
          for(let i=0;i<3;i++)oval(i===2?3:i*33-14,i===2?-62:-30,24,24,[paper,'#ff93b9','#97d788'][i],3);
          oval(4,-86,9,9,red,2)
        }
      },-.25+.24*jump);
      break;
    case 'jurassic':
      place(0,-3-jump*29,1,()=>{
        box(-57,-29,113,80,'#bf6835',8,4);
        box(-61,-42,122,28,'#ffcf7e',6,4);
        box(-30,-6,60,35,paper,6,2);text('PIPO',0,18,19);
        if(ok)pie(3,-36-11*u,.76);
        else for(let i=0;i<3;i++)oval(32+i*13,-37+9*i,9,9,'#733a27',2)
      },-.07-.3*jump);
      break;
    case 'golpe':
      ingredient('pina',40*u,-46,1.76);
      if(ok){
        place(-23,3-51*jump,1,()=>{
          path('M-50 -17L13 -47L52 -20V30L-50 37Z','#ffcf59',4);
          path('M-50 -17L52 -20V30L-50 37Z','#efa32d',3);
          for(const [x,y] of [[-25,12],[2,-4],[29,14]])oval(x,y,7,7,'#c27c22',2)
        },-.15);
        for(let i=0;i<3;i++)box(9+i*30,-99,6,108,ink,3)
      }else{
        box(-59,0,125,51,ink,6,3,paper);text('N.º 404',4,34,25,paper)
      }
      break;
    case 'amore':
      if(ok&&u>.5){
        place(0,-6,.4+.7*ease((u-.5)*2)+.04*a,()=>{
          path('M0 54Q-97 -10 -54 -48Q-29 -70 0 -41Q32 -74 56 -45Q91 -9 0 54Z','#fbb456',5);
          path('M0 41Q-80 -9 -47 -39Q-26 -58 0 -30Q32 -60 49 -38Q74 -13 0 41Z',red,2);
          ingredient('cheese',-18,-18,.72);ingredient('basil',18,-12,.72);ingredient('cheese',1,12,.43)
        })
      }else{
        ingredient('tomato',34-34*u,-8-42*jump,1.86);face(32-34*u,-8-42*jump);
        for(let i=0;i<3;i++)place(-13-19*i,-44-12*i+a*3,.45,()=>path('M0 16Q-36 -14 -15 -19Q-7 -21 0 -12Q11 -30 20 -13Q26 -4 0 16Z','#ff6f80'))
      }
      break;
    case 'houston':
      oval(5,68,104,34,paper,4);oval(3,62,69,18,ok?'#ccafb0':red,3);
      place(0,-85*(1-u),1,()=>{
        line(-28,-87,-28,62,ink,7);box(-27,-84,92,55,ok?green:red,6,3);pizza(18,-56,.47)
      },ok?-.07:.34);
      break;
    case 'encierro':
      if(!ok&&u<.6){
        for(const d of [-1,1])oval(d*(48-72*u),-10*jump,34,29,paper,3)
      }else{
        place(0,-8-36*jump,1,()=>{
          pie(0,0,ok?1.18:1.43);
          path('M-61 -45Q0 -5 61 -45L29 -9L55 7L-10 -3Z',red,3)
        },.25*a)
      }
      break;
    case 'porcion':
      for(const d of [-1,1])place(d*u*17,-8,1,()=>{
        c.beginPath();c.rect(d===1?0:-65,-68,65,136);c.clip();pizza(0,0,1.2,[]);
        for(let i=-1;i<2;i++)ingredient(d===1?'tomato':'olive',d*25,i*24,.47)
      },d*(.19*u+.08*a));
      if(!ok)for(const d of [-1,1])oval(d*62,-3,19,23,'#713c30',3);
      break;
    case 'ayer':
      oval(0,-7,65,65,ink,4,gold);
      for(let i=0;i<12;i++)oval(53*Math.sin(i*tau/12),-7+53*Math.cos(i*tau/12),3,3,paper);
      place(0,-7,1,()=>{line(0,0,0,-44,gold,5);line(0,0,28,2,paper,5)},spin*2+.3*t);
      if(!ok)pie(0,-6,u*.9);
      break;
    case 'radio':
      place(0,-8,1,()=>{
        oval(0,0,68,68,'#201934',4);
        for(let i=0;i<5;i++)oval(0,0,60-i*7,60-i*7,null,2,'#64517a');
        pizza(0,0,.4+u*(ok ? .91:.28));oval(0,0,5,5,ink);
      },t*2+spin);
      line(66,-72,45,-8,paper,7);box(37,-16,16,24,red,4,3);
      for(let i=0;i<3;i++)text('♪',-64+i*52,-76+9*Math.sin(t*5+i),29,gold);
      break;
    case 'sombra':
      place(0,7-33*jump,1,()=>{
        path('M-50 2L-58 -67L-12 -40H12L59 -67L51 -1Q80 48 0 54Q-81 48 -50 2Z',ink,3,gold);
        for(const d of [-1,1])oval(21*d,-4,6,12,gold);
        if(ok)star(0,22,18,paper);else ingredient('olive',5,33,.88)
      },a*.13);
      break;
    case 'juicio':
      ingredient(ok&&u>.6?'pepper':'pina',0,9,1.89);
      place(13,-63-34*jump,1,()=>{
        box(-8,-11,94,14,'#b76737',4,3);box(-34,-30,49,47,'#86472e',4,4);
        box(-39,-17,59,15,gold,4,2)
      },-.45+.6*jump);
      break;
    case 'belen':
      if(ok){
        for(let i=0;i<3;i++)place(0,19-i*32,1-i*.17,()=>path('M0 -47L-75 31Q0 57 75 31Z','#138762',4));
        for(let i=0;i<6;i++)oval((i%2?1:-1)*(13+i*5),i*14-36,6,6,i%2?gold:red,2);
        spark(0,-77-37*(1-u),26+3*a)
      }else{
        box(-19,-18,38,86,paper,7,3);line(0,-21,0,-36,ink,4);
        place(0,-47,1,()=>path('M0 16Q-24 5 0 -32Q27 12 0 16Z',gold,3),.15*a)
      }
      break;
    case 'fantasma':
      place(0,-14,1,()=>{
        box(-71,-62,142,124,ink,4,3,paper);
        for(const y of [-55,42])for(let i=0;i<8;i++)box(-65+i*17,y,10,12,paper,1);
        box(-63,-37,126,74,ok?'#af3c4a':'#739ea9',4);
        text('7',0,24,67,ok?gold:ink)
      },-.17+.35*jump);
      break;
    case 'mantel':
      g.oval(0,39,73,15,paper,4);
      if(ok||u<.55){
        for(let i=0;i<5;i++)box(-44,i*17-57,88,18,i%2?paper:'#985232',4,2);
        oval(0,-62,13,13,red,3)
      }
      for(let i=0;i<7;i++)box(-68+20*i+204*u,52,21,30,i%2?paper:red,2);
      break;
    case 'pizzaiolo':
      place(0,0,1,()=>{
        box(-68,-34,136,86,ink,5,3,paper);
        place(-68,-35,1,()=>{
          box(0,-19,136,19,ink,2,2,paper);
          for(let i=0;i<6;i++)line(9+i*22,-4,18+i*22,-15,paper,7)
        },-.62*(1-u));
        if(ok&&u>.4)pie(0,4,.93);else text('FIN',0,25,40,paper)
      },-.08);
      break;
  }
}

// Sello de la entrada, en el recuadro izquierdo del ticket de arte.js.
export function sello(g,id){
  const {oval,box,ingredient,line,path,text,star,place}=g;
  oval(-8,0,17,17,paper,2);
  place(-8,0,1,()=>{
    switch(id){
      case 'maledizione':path('M-10 10V-2A10 10 0 0 1 10 -2V10L0 6Z',paper,2);oval(-4,-2,2,2,ink);oval(4,-2,2,2,ink);break;
      case 'vesuvio':path('M-14 8L-4 -9L3 -6L13 8Z',red,2);break;
      case 'premio':
        for(let i=0;i<9;i++)box(i%3*7-10,Math.floor(i/3)*7-10,7,7,i%2?paper:ink);
        break;
      case 'jurassic':
        oval(0,4,8,7,green);for(let i=-1;i<=1;i++)oval(i*8,-6+Math.abs(i)*2,3,4,green);break;
      case 'golpe':line(2,2,9,10,ink,5);oval(-3,-3,7,7,gold,3);break;
      case 'amore':path('M0 11Q-19 -3 -9 -9Q-4 -12 0 -7Q9 -14 11 -4Q12 2 0 11Z',red,1.7);break;
      case 'houston':oval(0,0,9,9,'#52d3ce',2);oval(0,0,14,4,null,2);break;
      case 'encierro':path('M-13 -6L12 -7L2 4L10 9L-3 6Z',red,2);break;
      case 'porcion':g.pizza(0,0,.26);line(-9,9,9,-9,ink,2);break;
      case 'ayer':oval(0,0,11,11,paper,2);line(0,-7,0,0,red,3);line(0,0,7,2,ink,3);break;
      case 'radio':text('♫',0,8,23,ink);break;
      case 'sombra':path('M-10 -10L0 -5L10 -10V3Q0 16 -10 3Z',ink,2);break;
      case 'juicio':ingredient('pina',0,0,.49);break;
      case 'belen':star(0,0,14,'#dc741e');break;
      case 'fantasma':text('7',0,8,23,ink);break;
      case 'mantel':box(-4,-3,8,13,red,2,2);oval(0,-8,3,5,'#ff912a');break;
      case 'pizzaiolo':box(-10,-8,20,16,ink,2);path('M-3 -5V5L5 0Z',paper,0);break;
    }
  })
}
