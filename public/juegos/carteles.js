import {ink,paper,red,gold,ease} from './arte.js';
import {efectos,tau} from './efectos.js';

// El cartel es una lámina fija. La acción en primer plano se dibuja en coordenadas 390 × 390.
export function cargarCartel(id){
  const image=new Image();
  image.decoding='async';image.src='/juegos/carteles/'+id+'.webp';
  return image
}
export function lamina(g,id,image,t,quiet){
  const {c,oval,line,box,place,star,path,text}=g;
  const {halo,spark}=efectos(g,quiet);
  c.save();c.beginPath();c.rect(0,0,390,390);c.clip();
  c.drawImage(image,0,0,390,390);
  if(quiet){c.restore();return}
  function brillo(x,y,r=17){
    halo(x,y,2*r,'#ffec92',.54);
    star(x,y,r*(.75+.25*Math.sin(t*6+x)),paper)
  }
  switch(id){
    case 'vicolo':
      for(let i=0;i<8;i++){
        const f=(t*1.6+i*.13)%1;
        line(180+(i-4)*54*f,333+f*62,180+(i-4)*67*f,333+f*83,'#ffead588',4)
      }
      brillo(342,32);brillo(183,201,23);break;
    case 'navidad':
      for(let i=0;i<36;i++)oval((i*57+24*Math.sin(i+t))%419,(i*113+t*(31+i%6*11))%397,i%3+1,i%3+1,'#fffdf5cd');
      brillo(303,43);break;
    case 'doomsday':
      for(let i=0;i<20;i++){
        const f=(t*.58+i/20)%1,a=i*2.7+f*6;
        star(127+Math.cos(a)*f*f*239,269+Math.sin(a)*f*f*177,3+6*f,'#d7ff70')
      }
      break;
    case 'nonna':
      for(let i=0;i<6;i++)place(102+i*36,379,1,()=>{
        path('M0 0Q-25 -14 0 -32T0 -64',null,4,'#fffce24a')
      },.25*Math.sin(t*2+i));
      brillo(211,103,10);break;
    case 'maledizione':
      for(let i=0;i<4;i++){
        const x=420-((t*91+46*i)%571);
        place(x,52+i*12+Math.sin(t*3+i)*12,.64+i*.11,()=>{
          c.scale(1,.63+.35*Math.sin(t*16+i));
          path('M0 0Q-9 -16 -22 -12L-16 0L-8 -2L0 8L8 -2L16 0L22 -12Q9 -16 0 0Z','#1d1029',0)
        })
      }
      break;
    case 'vesuvio':
      for(let i=0;i<21;i++){
        const f=(t*.86+i*.151)%1;
        const x=112+(i-10)*19*f,y=76-265*f+498*f*f;
        line(x,y,x-3*f*(i-10),y-(f-.25)*36,'#ff801d',2);oval(x,y,3,3,'#fff0aa')
      }
      break;
    case 'premio':
      for(let i=0;i<11;i++){
        const f=(t*1.7+i*.16)%1,x=480-690*f;
        line(x,258+i*16-x*.21,x+84,240+i*16-x*.21,'#fffcec9c',i%3+1)
      }
      brillo(128,229,19);break;
    case 'jurassic':{
      const f=(t*.6)%1;
      for(let i=0;i<7;i++)place(402-(f*510+i*78)%510,343+19*Math.sin(i+t*6),.5+i%3*.26,()=>{
        path('M-16 0Q-3 -18 15 0Q-5 18 -16 0Z','#718d31',2);line(-16,0,10,0,'#bfdb5d',1)
      },i+t*5);
      if(f<.25)for(let i=0;i<3;i++)line(171,96+i*19,171+130*f,96+i*19+(i-1)*84*f,'#fff4c9',3);break
    }
    case 'golpe':
      for(let i=0;i<3;i++){
        const y=228+116*Math.sin(t*1.6+i*2);
        line(389,105+i*59,0,y,'#ff19335c',8);
        line(389,105+i*59,0,y,'#ff9999',1.45)
      }
      brillo(279,278);break;
    case 'amore':
      for(let i=0;i<16;i++){
        const y=(t*(22+i%4*10)+i*183)%425;
        place((i*93+Math.sin(i+y*.029)*22)%390,y,1,()=>path('M0 7Q-12 -6 0 -4Q10 -7 0 7Z','#ff8aa7',0),t*2+i)
      }
      brillo(193,279,12);break;
    case 'houston':
      for(let i=0;i<11;i++){
        const f=(t*1.9+i*.27)%1,x=139-f*152,y=286+128*f+13*Math.sin(i*18);
        oval(x,y,8*(1-f),6*(1-f),i%2?'#ff9b37':'#ffef9f')
      }
      for(let i=0;i<4;i++)brillo(21+107*i,48+63*(i%2),6);break;
    case 'encierro':
      for(let i=0;i<23;i++){
        const f=(t*.67+i*.17)%1;
        place((i*59+65*Math.sin(i+f*4))%430,427*f,.4+f,()=>box(-3,-7,6,14,i%2?paper:red,1),t*6+i)
      }
      break;
    case 'porcion':
      for(let i=0;i<7;i++){
        const y=242+i*23;
        line(167-7*i,y,196-7*i+16*Math.sin(i+t*3),y+9,'#ffdf84',2+i%3)
      }
      brillo(168,195+21*Math.sin(t*3));break;
    case 'ayer':
      place(174,49,1,()=>{
        line(0,0,0,-53,'#ffe2a3',3);line(0,0,42,0,'#fff4b6',4);oval(0,0,6,6,gold,2)
      },-t*3);
      for(let i=0;i<4;i++){
        const f=(i*.25+t*.5)%1;oval(174,49,125*f,108*f,null,1.8,'#ffdfb260')
      }
      break;
    case 'radio':
      for(let i=0;i<43;i++){
        const h=12+40*(.5+.5*Math.sin(i*.62+t*6))*(.5+.5*Math.cos(t*9+i));
        box(i*9,390-h,7,h,i%2?'#17fff9bc':'#ff49cdbd',3)
      }
      for(let i=0;i<4;i++)text('♫',18+112*i,263-(i*51+t*53)%213,25,paper);
      break;
    case 'sombra':
      for(let i=0;i<32;i++){
        const f=(i*.115+t*.48)%1;
        oval(297+43*Math.sin(i+f*3.1),351-f*203,2-f,4-3*f,gold)
      }
      halo(323,317,125,'#ff9922',.36+.14*Math.sin(t*9));break;
    case 'juicio':{
      const f=(t*.73)%1;
      if(f<.32)for(let i=0;i<9;i++){
        const a=i/9*tau,r=184*f;
        line(121+r*Math.sin(a),209+r*Math.cos(a),121+2*r*Math.sin(a),209+2*r*Math.cos(a),gold,3)
      }
      brillo(248,127,11);break
    }
    case 'belen':
      for(let i=0;i<18;i++){
        const x=116+i*16,y=201+24*Math.sin(i*.3)-5*i;
        const f=(t*5+18-i)%18;
        if(f<5)halo(x,y,21,'#ffe89e',1-f/5);
        oval(x,y,3,3,f<5?paper:gold)
      }
      spark(213,34,11+5*Math.sin(3*t));break;
    case 'fantasma':
      place(175,106,1,()=>path('M0 0L260 111L220 225Z','#fff7db33',0),.22*Math.sin(t*3));
      for(let i=0;i<10;i++)star(105+Math.sin(i+t)*64,239-(t*31+i*31)%210,5,'#c7ffff');
      break;
    case 'mantel':
      for(let i=0;i<7;i++){
        const f=(i*.189+t*.67)%1;
        place(154+55*(i-3)*f,324-748*f+890*f*f,.6,()=>oval(0,0,8,3,i%2?'#f43635':gold),i+t*5)
      }
      break;
    case 'pizzaiolo':
      for(const x of [0,375]){
        box(x,0,15,390,'#130f11',0);
        for(let i=-1;i<17;i++)box(x+4,25*i+t*93%25,7,13,paper,2)
      }
      line(197+Math.sin(17*t)*6,0,201+Math.sin(22*t)*6,390,'#ffffff3c',1);break;
  }
  c.restore()
}
