import {efectos,tau} from './efectos.js';
import {gold} from './arte.js';

export const worlds=['Castel Nuovo','Bajo el golfo','Neón 3049','Vesubio','Gigantes'];
const mint='#37ffa0',lime='#b5ff84';
const palettes=[
  ['#072035','#117560','#003945','#002337','#edc580'],
  ['#064566','#06b7ac','#063655','#021b36','#5cfff8'],
  ['#140f35','#65249e','#33185b','#150e3b','#ff78d0'],
  ['#410d39','#ff663a','#992e3f','#220e28','#ffbe3a'],
  ['#074634','#d79d33','#086554','#003040','#ffdc6b']
];

export function universos(g,quiet){
  const {c,sky,place,star,line,oval,box,path}=g;
  const {tint,layer,halo,ring}=efectos(g,quiet);
  const strips=new Map();
  function scenery(id,t){
    if(!strips.has(id))strips.set(id,layer(a=>{
      const {path,box,line,oval,place,ingredient,pizza,star}=a;
      const [,,far,near,accent]=palettes[id];
      if(id===1){
        for(let i=0;i<15;i++){
          place(i*29,147,1,()=>{
            path('M-25 16L-13 -21Q-11 -54 0 -67Q20 -25 24 4L27 27Z',far,0);
            path('M0 10Q-27 -12 -16 -54Q16 -18 0 10Z',i%2?'#018770':near,1.8,near);
            line(0,0,9,-66,near,7);line(9,-41,24,-56,near,6);
            oval(10,-66,4,4,accent);oval(24,-56,3,3,accent)
          },i%3*.34)
        }
        for(const x of [68,133,271,336]){
          box(x-8,43,16,130,'#135367',1,2,near);line(x-4,47,x-4,144,'#358a92',3);
          box(x-17,35,34,11,'#167276',3,2,near)
        }
        path('M46 34L100 10L160 34ZM249 34L303 10L363 34Z',near,2,'#369385');
        return
      }
      if(id===3){
        path('M-20 142L93 59L138 80L214 10L235 21L267 14L371 126L413 145V190H-20Z',far,2,near);
        path('M51 130L190 63L173 110L223 35L275 130L266 73L367 155V190H36Z',near,0);
        path('M222 20L211 56L222 55L190 114L202 108L183 166M248 22L256 62L249 58L276 118L295 122L309 163',null,7,'#ed4b32');
        path('M222 20L211 56L222 55L190 114M248 22L256 62L249 58L276 118',null,3,accent);
        oval(240,15,28,5,accent);return
      }
      if(id===4){
        for(let i=0;i<7;i++){
          const x=i*68,y=74+(i*83%55);
          place(x,y,1,()=>i===2?pizza(0,0,1.35):ingredient(['tomato','cheese','olive','basil'][i%4],0,0,1.85),i*.95)
        }
        return
      }
      for(let j=0;j<2;j++)for(let i=0;i<13;i++){
        const color=j?near:far,x=i*30,y=82+j*48-(i*69+17*j)%64;
        box(x,y,31,168-y,color,1);
        if(id===0&&i%3===0){
          for(let k=0;k<4;k++)box(x+k*8,y-7,5,9,color);
          box(x-3,y,36,6,color);line(x+13,y,x+13,y-23,near,2);
          box(x+13,y-21,13,6,accent)
        }else if(id===0&&i%3===1){
          oval(x+15,y,15,23,color);line(x+15,y-20,x+15,y-33,accent,2)
        }else if(id===2){
          line(x+8,y,x+8,y-29,accent,1);star(x+8,y-30,4,accent);
          box(x+1,y+1,28,3,accent);box(x+1,y+5,3,113-y,'#65ffe8')
        }
        for(let l=0;l<7;l++)if((i+l)%3)box(x+7+l%3*8,y+12+Math.floor(l/3)*14,4,8,accent,1)
      }
    },390,168));
    const offset=quiet?0:t*27%390;
    const strip=strips.get(id);
    strip(-offset,0);if(offset)strip(390-offset,0)
  }
  function arena(t,ids,phase){
    const lower=palettes[ids[1]];
    sky('#001b20','#088453',364);
    // El portal enmarca la ciudad del norte, suspendida boca abajo.
    box(0,234,390,526,tint(235,437,'#004c41',palettes[ids[0]][0],lower[0],lower[1],lower[3]));
    halo(192,202,234,mint,.7);
    place(390,249,1,()=>{c.rotate(Math.PI);scenery(ids[0],t*.54)},0,.55);
    place(0,499,1,()=>scenery(ids[1],t));
    box(0,638,390,122,tint(638,106,'#02121d00','#02121d'));
    if(!quiet)for(let i=0;i<30;i++){
      const x=(i*67+4000-t*(47+i*3))%430-12,y=210+i*97%394;
      if(ids[1]===1&&i%2)oval(x,y,3+i%4,3+i%4,null,1,'#73ffe49e');
      else line(x,y,x+6+i%4*4,y,i%3?mint+'80':'#ffffa466',1.7)
    }
    for(let i=0;i<2;i++){
      const y=324+126*i,active=phase===i,color=i?mint:gold;
      box(0,y-57,390,114,active?color+'18':'#010b1a33');
      line(0,y+48,390,y+48,color+'65',1);
      if(active)halo(70,y,93,color,.28)
    }
    path('M0 389L72 383L112 393L150 380L235 387L310 381L342 391L394 386',null,6,'#12ff9030');
    path('M0 389L72 383L112 393L150 380L235 387L310 381L342 391L394 386',null,1.6,'#93ffdaaa')
  }
  function vortex(x,y,r,t,fracture=0){
    halo(x,y,r*1.78,mint,.61);
    place(x,y,r/100,()=>{
      oval(0,0,92,92,'#01202d',3,mint);
      ring(0,0,100,t*.43,mint);
      ring(0,0,82,-t*.54,lime,9);
      for(let i=0;i<10;i++)place(0,0,1,()=>{
        path('M20 87L31 109L19 104L34 151L9 112L17 115L2 89Z',i%2?'#32ff8966':'#87ffbcb0',0);
        if(i%2||fracture)path('M0 72L8 100L1 114L17 140',null,2.4,'#eaffb5')
      },i*tau/10+(quiet?0:Math.sin(4*t+i)*.15))
    })
  }
  return {arena,vortex}
}
