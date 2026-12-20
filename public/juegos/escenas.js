import {ink,paper,red,gold,green} from './arte.js';
import {protagonistas,interpretar} from './elenco.js';
import {mover,vector} from './vector.js';

export function portadaSVG(id){
  const g=vector('0 0 360 252');
  escena(g,id);
  g.svg.setAttribute('data-escena',id);
  return g.svg
}

// Capas en unidades lógicas. Se componen una vez en el menú y se dibujan
// con el reloj de la partida al pasar de la presentación al juego.
export function escena(g,id,t=0){
  const {box,oval,line,place,path,star,pizza,ingredient,ticket}=g;
  const hero=protagonistas[id];
  const fondo=color=>box(0,0,360,252,color);
  const moverEn=(x,y,d,keys,fn)=>place(x,y,1,()=>mover(g,t,d,keys,fn));
  const giro=(x,y,d,fn)=>moverEn(x,y,d,[[],[0,0,360]],fn);
  const vaiven=(x,y,d,dx,dy,a,fn)=>moverEn(x,y,d,[[],[dx,dy,a],[],[-dx,-dy,-a],[]],fn);
  const actor=(x,y,s,a=0,gesto=0,saludo=.8)=>place(x,y,s,()=>{
    interpretar(g,hero.id,{t:t+.55,gesto,saludo})
  },a);
  function rayos(x,y,color,n=12){
    for(let i=0;i<n;i++)place(x,y,1,()=>path('M0 0L-84 -460H84Z',color,0),i*2*Math.PI/n)
  }
  function noche(bg,light=paper){
    fondo(bg);
    for(let i=0;i<18;i++)star(10+(i*137)%343,12+(i*63)%217,3+i%7,light)
  }
  function toldo(c1,c2){
    for(let i=0;i<8;i++)box(i*46-4,-23,46,57,i%2?c2:c1,15,3)
  }
  function ventanas(x,y,n,color){
    for(let i=0;i<n;i++){
      const u=x+i*64;
      box(u,y,46,68,ink,18,3);
      box(u+5,y+5,36,55,color,15);
      line(u+23,y+2,u+23,y+61);line(u+4,y+29,u+42,y+29);
      box(u-4,y+60,54,10,paper,4,3)
    }
  }
  function teatro(color){
    for(const x of [0,360])place(x,0,1,()=>{
      if(x)g.c.scale(-1,1);
      path('M-3 -5H86Q80 82 31 130L67 254H-3Z',color,4);
      path('M44 -2Q46 69 14 127L31 251',null,10,'#260e313f');
      box(-5,119,43,16,gold,7,3)
    })
  }
  function destello(x,y,r,color=paper){
    moverEn(x,y,2.1,[[],[0,0,30,.4],[0,0,0,1.2],[]],()=>star(0,0,r,color))
  }
  function fantasma(x,y,s,d){
    vaiven(x,y,d,-5,13,9,()=>place(0,0,s,()=>{
      path('M-30 30V-4A30 30 0 0 1 30 -4V30L15 20L0 32L-15 20Z',paper,4);
      oval(-10,-5,4,8,ink);oval(10,-5,4,8,ink);oval(0,11,4,5,ink)
    }))
  }
  function cielo(sol){
    fondo('#79d5e5');oval(sol,66,50,50,'#fff6b8');
    path('M-20 142L86 67L126 79L151 70L290 147L366 110V189H-20Z','#569487',3);
    box(0,148,360,104,'#198aa3');
    for(let i=0;i<6;i++)line(14+i*60,159+i%2*13,54+i*60,159+i%2*13,paper,4)
  }
  function mesa(y,cloth=red){
    box(0,y,360,120,paper);
    for(let i=0;i<8;i++)box(i*50,y,25,100,cloth+'61');
    for(let i=0;i<2;i++)box(0,y+15+i*49,360,24,cloth+'61');
    line(0,y,360,y,ink,4)
  }
  function llama(){
    path('M0 36Q-47 20 -25 -19L-15 -4Q-4 -21 -7 -50Q56 7 11 35Z','#ff5422',4);
    path('M-5 32Q-21 22 -6 2L1 11L7 -9Q28 26 -5 32Z',gold,0)
  }
  switch(id){
    case 'vicolo':
      cielo(246);
      path('M121 148H208L327 252H-28Z','#edb479',4);
      for(const x of [-23,269]){
        box(x,8,114,216,x<0?'#f98756':'#ffd36d',8,4);
        ventanas(x+6,30,2,paper);ventanas(x+6,124,2,'#315578')
      }
      path('M-12 0Q122 94 360 9',null,3);
      for(let i=0;i<7;i++)place(27+i*50,18+24*Math.sin(i*.49),1,()=>{
        path('M-16 0L-2 27L15 0Z',[green,paper,red][i%3],2)
      },.34-i*.11);
      oval(150,225,59,9,'#301d1a42');
      moverEn(151,133,.66,[[],[4,-8,5],[0,0,0],[-4,-8,-5],[]],()=>actor(0,0,1.07,-.09));
      vaiven(255,97,1.7,7,-13,14,()=>ticket(0,0,1.11,-.32));
      destello(291,50,16);break;
    case 'navidad':
      noche('#213969');oval(264,94,77,77,'#fff1c1');
      for(let i=0;i<7;i++)place(i*60,190+i%3*13,1,()=>{
        box(-30,0,60,90,'#36538a',4,3);
        path('M-40 5L0 -29L40 5Z',paper,3);box(-12,19,24,28,gold,5,3)
      });
      vaiven(176,121,3.8,11,-11,-6,()=>{
        actor(-25,-15,1.05);
        path('M-126 11Q-19 35 74 9L92 -18Q131 -29 119 0L78 62H-78Z',red,5);
        path('M-98 77H83Q135 77 129 51M-49 57L-58 77M55 59L62 77',null,8,gold);
        star(-7,40,17,gold)
      });
      moverEn(288,69,2.7,[[],[19,-20,60],[31,6,135],[16,18,270],[0,0,360]],()=>pizza(0,0,.65));
      destello(51,68,17);break;
    case 'doomsday':
      noche('#092b39','#4ee6a5');
      giro(180,126,17,()=>{
        for(let i=0;i<12;i++)place(0,0,1,()=>{
          path('M0 -105Q34 -109 54 -101L51 -125Q17 -135 -9 -125Z',i%3?'#007460':'#65ffb0',3,'#06212a')
        },i*Math.PI/6)
      });
      oval(180,126,99,99,'#013735',5,'#4ff898');
      vaiven(180,124,2.8,1,7,3,()=>actor(0,0,1.19));
      for(const x of [36,324])vaiven(x,83,x===36?2:3,2,16,30,()=>ingredient('basil',0,0,.85));
      break;
    case 'nonna':
      fondo('#ffd086');box(53,5,254,175,'#9dddde',16,5);
      line(180,9,180,158,ink,7);line(55,83,302,83,ink,7);
      toldo(red,paper);mesa(184);
      actor(180,137,1.13);
      vaiven(49,116,2.4,6,-13,23,()=>ingredient('tomato',0,0,1.26));
      vaiven(306,96,3,-4,12,26,()=>ingredient('basil',0,0,1.22));
      break;
    case 'maledizione':
      noche('#452e66','#ffee8e');
      oval(71,54,34,34,'#ffe992');oval(85,39,29,30,'#452e66');
      box(-6,92,372,179,'#755284',12,4);ventanas(-5,107,6,'#ffa837');
      box(65,24,230,252,'#5b315a',112,6);
      box(82,39,196,260,'#281833',98,4,gold);
      actor(181,141,1.2,.03,-1);
      fantasma(64,156,1.06,2.8);fantasma(291,82,.94,2.1);
      box(-3,227,366,25,'#412040',5,4);
      for(let i=0;i<9;i++)oval(20+i*40,239,7,7,i%2?'#ff8b38':'#ffffa0',2);
      break;
    case 'vesuvio':
      fondo('#ff7854');rayos(123,94,'#ffb643',10);
      path('M-4 213L81 69L120 81L156 67L337 238H-4Z','#713042',5);
      path('M52 119L81 69Q120 44 156 67L214 126L159 99L151 145L118 96L85 164L84 103Z','#ff4e21',4);
      oval(119,68,39,12,gold,4);
      moverEn(118,28,2.2,[[],[4,-11,5,1.2],[0,10,-10,.7],[]],llama);
      actor(233,137,1.32,-.1,1);
      moverEn(61,178,2.3,[[],[0,63,45,.8,0],[0,-215,-120,.7,0],[-12,-120,-50],[]],()=>ingredient('tomato',0,0,1.15));
      path('M-10 237Q59 194 143 226T365 215V264H-10Z','#fc491d',4);
      line(24,240,92,228,gold,7);break;
    case 'premio':
      cielo(280);box(0,181,360,71,'#3b3b50');
      for(let i=0;i<5;i++)line(i*82,219,i*82+42,219,paper,6);
      for(let i=0;i<3;i++)for(let j=0;j<5;j++)box(19+j*17,20+i*17,17,17,(i+j)%2?ink:paper);
      line(18,19,18,128,ink,5);
      moverEn(185,140,1.5,[[],[-7,-4,-3],[6,0,2],[5,-3],[]],()=>{
        actor(-12,-19,1.02,.16,1,0);
        for(const x of [-68,76]){
          oval(x,62,32,32,ink);oval(x,62,19,19,paper);
          giro(x,62,.42,()=>line(-12,0,12,0,red,7))
        }
        path('M-106 57Q-110 8 -46 15L-22 52H24L54 -23L73 -21L87 41Q57 37 46 69H-35Q-50 29 -106 57Z','#f85331',5);
        line(51,-19,14,-19,ink,8);oval(66,-18,17,15,gold,4);
        line(-92,34,-65,30,paper,5)
      });
      for(let i=0;i<3;i++)line(21-i*12,131+i*14,81-i*9,131+i*14,paper,5);
      break;
    case 'jurassic':
      fondo('#f9c95e');oval(190,123,110,110,'#ffea94');
      path('M-5 185Q29 28 93 141L159 79L258 172L365 42V257H-5Z','#348b62',4);
      actor(222,115,1.55,-.12,1,0);
      moverEn(86,111,2.6,[[],[47,23,100,.62],[69,43,162,.15,0],[-120,58,-120,1,0],[-69,9,-65],[]],()=>pizza(0,0,.87));
      for(const x of [3,65,278,344])place(x,232,1.8,()=>ingredient('basil',0,0,1.26),x<150?-.95:.12);
      break;
    case 'golpe':
      fondo('#323552');
      oval(213,126,140,140,'#697498',6);oval(213,126,119,119,'#22223b',5);
      giro(212,126,14,()=>{
        for(let i=0;i<12;i++)place(0,0,1,()=>box(-6,-133,12,15,paper,3,2),i*Math.PI/6)
      });
      for(const y of [56,202])vaiven(0,y,3.4,0,0,9,()=>line(0,0,370,y<100?74:-74,'#ff4a75',5));
      actor(212,131,1.16,.06,-1);
      box(30,160,91,97,'#8388a2',8,4);
      vaiven(77,124,2.6,0,-9,4,()=>{
        path('M-42 22V-11L21 -37L42 -9V22Z',gold,4);
        line(-41,-10,41,-10,ink,4);
        for(const x of [-25,-7,22])oval(x,x===-7?12:2,6,6,'#ea8629')
      });
      destello(110,69,16);break;
    case 'amore':
      fondo('#ffa3a2');rayos(180,100,'#ffc2a7',9);
      for(const x of [-16,244])box(x,9,133,271,'#c84a61',68,4);
      actor(97,130,1.1,-.12,1);
      vaiven(282,140,3,0,-10,7,()=>{ingredient('tomato',0,0,1.78);g.face(0,2)});
      moverEn(190,57,2,[[],[0,-5,6,1.26],[],[0,2,-5,.9],[]],()=>path('M0 29C-75 -13 -18 -46 0 -18C19 -46 74 -14 0 29Z','#ec3251',4));
      for(const x of [-8,235]){
        for(let i=0;i<5;i++)line(x+13+i*26,180,x+13+i*26,250,ink,6);
        box(x,174,135,13,paper,6,4);box(x,225,135,32,'#f9ab55',7,4)
      }
      path('M126 197Q180 236 236 197',null,10,ink);
      path('M126 197Q180 236 236 197',null,5,paper);break;
    case 'houston':
      noche('#202854');oval(62,67,33,33,'#f78a69',4);
      place(62,67,1,()=>oval(0,0,59,10,null,6,'#ffcd76'),-.36);
      oval(195,309,252,117,'#b3c9df',5);
      for(const x of [71,155,287])oval(x,x===155?212:230,25,8,'#7489b3');
      path('M-5 169Q104 259 176 129T368 65',null,2,'#86b6db');
      vaiven(167,108,5,12,18,17,()=>actor(0,0,1.07,-.23));
      moverEn(287,118,4.2,[[],[-19,-24,90],[-39,6,180],[-23,42,270],[0,0,360]],()=>pizza(0,0,.67));
      break;
    case 'encierro':
      fondo('#ffdab0');
      path('M60 252L173 80H193L314 252Z','#edb475',0);
      for(const x of [0,360])place(x,0,1,()=>{
        if(x)g.c.scale(-1,1);
        box(-8,-5,107,185,paper,8,4);ventanas(0,8,2,'#483941');
        for(let i=0;i<3;i++)line(-8,105+i*64,122,109+i*13,'#9b5039',14);
        line(32,94,32,220,ink,9)
      });
      path('M0 43Q160 -19 360 35L345 60Q161 12 0 74Z',red,4);
      oval(184,229,97,11,'#97342b5e');
      moverEn(181,131,.72,[[],[-4,-13,-5],[],[4,-13,5],[]],()=>actor(0,0,1.14,0,-1));
      for(const x of [57,300])vaiven(x,204,x===57?1.1:.85,4,18,14,()=>{
        oval(0,0,38,31,'#ffecb6',4);path('M-16 -5Q-3 -18 13 -9M-2 2L8 -4',null,5,'#ce914f')
      });break;
    case 'porcion':
      fondo('#309579');
      for(let i=0;i<7;i++)line(i*74-110,250,i*74+90,0,'#22735e',18);
      oval(230,136,104,104,paper,5);oval(230,136,92,92,'#ffdda0',3);
      giro(230,136,25,()=>pizza(0,0,1.68,['tomato','olive','tomato','olive']));
      actor(87,122,1.15,-.14,1);
      vaiven(219,102,3,33,45,-40,()=>{
        line(-12,-19,-48,-67,ink,19);line(-12,-19,-48,-67,'#ec4d42',11);
        oval(0,0,27,27,'#bdd6d7',4);oval(0,0,6,6,ink);
        path('M-18 2Q-17 16 1 19',null,5,paper)
      });break;
    case 'ayer':
      noche('#55438a','#eed4ff');
      oval(179,126,150,150,'#d4914d',6);oval(179,126,137,137,'#ffe6b7',4);
      for(let i=0;i<24;i++)place(179,126,1,()=>line(0,-129,0,i%2?-119:-108,ink,i%2?4:8),i*Math.PI/12);
      giro(179,126,9,()=>line(0,0,-97,-62,'#cb4639',10));
      giro(179,126,30,()=>line(0,0,89,-27,ink,13));
      for(const d of [-1,1])place(180+d*85,140,.72,()=>actor(0,0,1,d*.2,d),0,.38);
      vaiven(180,126,2,9,-2,7,()=>actor(0,0,1.17));
      break;
    case 'radio':
      fondo('#43214a');
      for(let i=0;i<13;i++){
        const color=[gold,'#fa6b90','#49ddc9'][i%3];
        const high=2+(i*7)%6;
        for(let j=0;j<high;j++)box(3+i*28,176-j*16,21,11,color,4);
        moverEn(13+i*28,173-high*16, .468*(1+i%3),[[],[0,-12,0,1,0],[]],()=>box(-10,0,21,11,color,4))
      }
      oval(180,111,96,96,'#cb4370',5);
      vaiven(180,108,.936,7,-6,9,()=>actor(0,0,1.27,0,1));
      box(-3,183,366,80,'#364261',13,5);
      for(const x of [77,283]){
        oval(x,213,66,29,ink,4,'#67f6df');oval(x,213,42,18,null,2,'#ad839f');
        oval(x,213,20,10,'#ff608a',3);oval(x,213,4,3,paper);
        moverEn(x,213,1.872,[[-45,0],[0,-19],[45,0],[0,19],[-45,0]],()=>star(0,0,7,paper))
      }
      for(let i=0;i<3;i++){line(157+i*23,200,157+i*23,238,ink,7);box(149+i*23,203+8*i,16,10,gold,3,2)}
      break;
    case 'sombra':
      fondo('#47243b');oval(180,134,144,144,'#ed8044',4);
      oval(180,134,119,119,'#ffcd72');
      vaiven(221,105,4,9,-7,-13,()=>{
        path('M-49 57L-42 5L-56 -54L-8 -29L47 -66L44 0L71 53Q0 77 -49 57Z','#52263c',4);
        path('M-32 -6L-7 0Q-25 16 -32 -6M12 -1L36 -12Q33 12 12 -1',gold,0)
      });
      teatro('#9b3346');actor(126,149,1.05,-.2,1);
      line(199,195,255,124,ink,9);
      vaiven(257,112,1.7,2,-6,9,()=>place(0,0,.7,llama));
      destello(223,155,13);break;
    case 'juicio':
      fondo('#6c3641');
      for(const x of [20,167,314]){
        box(x,0,30,200,'#de9853',5,4);box(x-10,15,50,23,gold,4,3)
      }
      box(69,12,175,208,'#934356',66,5,gold);
      actor(151,115,1.32,-.02,-1,0);
      box(-5,182,370,76,'#a75238',5,4);box(-5,182,370,17,'#e7a65a',4,4);
      oval(177,223,31,20,gold,3);star(177,222,16,red);
      vaiven(285,147,1.3,4,0,8,()=>{ingredient('pina',0,0,1.8);g.face(0,8)});
      moverEn(108,149,2.4,[[0,0,14],[0,0,55],[0,0,55],[0,0,-24],[0,0,-16],[0,0,-24],[0,0,14]],()=>{
        box(-63,-6,71,13,gold,6,3);box(-76,-33,34,65,'#bf783c',6,4);box(-80,-9,42,18,gold,4,3)
      });break;
    case 'belen':
      noche('#114450');
      for(let i=0;i<2;i++){
        const x=i?258:-8;
        box(x,30,110,239,i?'#be4836':'#3e9678',9,4);
        box(x-6,24,122,18,paper,9,3);
        for(let j=0;j<2;j++){
          ventanas(x+1,60+84*j,2,gold);
          moverEn(x,60+84*j,3+i+j,[[0,0,0,1,0],[0,0,0,1,.62],[0,0,0,1,0],[]],()=>{
            for(const u of [5,69])box(u,5,37,55,'#1b2434',13)
          })
        }
      }
      actor(182,141,1.07,0,1);
      path('M-4 170Q158 293 364 157',null,5);
      for(let i=0;i<9;i++)oval(20+i*40,185+42*Math.sin(i*.39)-i,10,10,[gold,red,paper][i%3],3);
      destello(188,37,28,gold);break;
    case 'fantasma':
      noche('#303659');
      path('M-5 215L360 -17V161L-5 237Z','#d4fff438',0);
      for(let i=0;i<5;i++)box(i*82-21,138,76,76,'#803350',15,4);
      vaiven(182,104,3.8,14,18,7,()=>actor(0,0,1.09));
      vaiven(73,98,2.9,5,-11,-22,()=>ingredient('olive',0,0,1.25));
      vaiven(290,66,3,6,18,30,()=>ingredient('tomato',0,0,1.16));
      for(let i=0;i<4;i++){
        box(91*i,196,86,67,'#ba4861',17,4);box(91*i+8,204,70,6,'#ed878b',3)
      }
      break;
    case 'mantel':
      fondo('#ce4543');rayos(168,175,'#ef694b',10);
      actor(257,123,1.19,.1,-1,0);
      box(-4,197,370,60,'#633747',7,4);
      moverEn(0,186,3.6,[[],[],[159,1],[176,1],[45,0],[]],()=>{
        path('M-16 0H366V31Q184 67 -16 29Z',paper,4);
        for(let i=0;i<9;i++)star(17+i*41,19,10,red)
      });
      moverEn(112,179,3.6,[[],[],[0,-26,-9],[0,0,4],[],[]],()=>{
        oval(0,0,70,10,paper,4);
        for(let i=0;i<3;i++)box(-52,-12-9*i,104,10,paper,5,3);
        path('M-37 -86H28V-49Q26 -28 -34 -35Z',paper,4);
        path('M28 -76Q66 -83 51 -60L28 -49Z',null,7);
        oval(-4,-87,33,8,'#743631',4);star(-5,-63,14,red)
      });destello(42,56,17,gold);break;
    case 'pizzaiolo':
      fondo('#e2d5b9');rayos(110,121,'#c7b598',11);
      for(const y of [0,224]){
        box(0,y,360,29,ink);
        for(let i=0;i<12;i++)box(6+i*30,y+6,18,16,paper,3)
      }
      actor(126,129,1.08,-.14,1);
      place(202,132,.95,()=>{
        box(0,0,138,82,'#3c3438',6,4);
        line(12,46,124,46,paper,3);line(65,46,65,75,paper,3);
        for(let i=0;i<2;i++)line(16,28+i*33,46,28+i*33,paper,4);
        moverEn(0,0,2.4,[[0,0,-24],[0,0,-34],[0,0,-34],[],[],[0,0,-24]],()=>{
          box(0,-24,138,24,ink,3,4);
          for(let i=0;i<4;i++)line(8+i*34,-21,23+i*34,-3,paper,11)
        })
      },-.09);
      destello(302,51,17,gold);break;
    default:throw new RangeError('Juego desconocido')
  }
}
