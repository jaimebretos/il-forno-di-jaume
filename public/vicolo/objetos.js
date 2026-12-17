// Artwork is rasterised once per run at the maximum display size. The same
// silhouettes and signs are used on the track, on the demo and in the HUD.
import {bonuses,hazards} from './pista.js';

const ink='#321c14',paper='#fff8e4',red='#df3822',leaf='#238047',yellow='#ffcb32';
const color={tomate:'#f14426',queso:'#fffdf1',albahaca:'#56bb50','café':'#fac43d'};

function make(id){
  const sprite=document.createElement('canvas');
  sprite.width=288;sprite.height=320;
  const g=sprite.getContext('2d');
  g.setTransform(2,0,0,2,144,288);
  g.lineJoin=g.lineCap='round';
  function draw(path,fill,w=3,stroke=ink){
    if(fill){g.fillStyle=fill;g.fill(path)}
    if(w){g.lineWidth=w;g.strokeStyle=stroke;g.stroke(path)}
  }
  const path=(d,...args)=>draw(new Path2D(d),...args);
  function circle(x,y,r,fill,w,stroke){
    const p=new Path2D();p.arc(x,y,r,0,Math.PI*2);draw(p,fill,w,stroke)
  }
  function box(x,y,w,h,r,fill,b,stroke){
    const p=new Path2D();p.roundRect(x,y,w,h,r);draw(p,fill,b,stroke)
  }
  function tomato(){
    path('M0 -15 C-26 -26 -27 13 -7 18 Q0 21 6 18 C28 14 26 -26 0 -15Z',color.tomate);
    path('M-16 7Q5 23 19 0Q15 20 -3 18Q-13 18 -16 7','#cb2d1f',0);
    path('M0 -13L-4 -24L1 -24L3 -16L12 -20L8 -14L16 -9L5 -10L0 -5L-4 -11L-15 -8L-10 -14L-14 -19Z','#56a33d',2.4);
    path('M-14 0Q-14 -4 -10 -5',null,4,paper)
  }
  function prize(){
    circle(0,-50,43,'#ffb312',4,'#fffdda');
    circle(0,-50,40,'#ffdb55',2.5,'#995608');
    circle(0,-50,33,'#f9ffdb',3,leaf);
    path('M-29 -75Q-14 -91 7 -87M28 -25L23 -21',null,4,'#fff8c4');
    g.save();g.translate(0,-49);
    if(id==='tomate'){g.scale(1.12,1.12);tomato()}
    if(id==='albahaca'){
      path('M-19 18Q-27 -17 22 -21Q27 14 -11 19Z',color.albahaca);
      path('M-19 16L20 -19Q20 9 -10 17','#2e9651',0);
      path('M-21 21L11 -11M-7 6L-7 -5M0 -1L10 0',null,3,'#ecffbf')
    }
    if(id==='queso'){
      path('M-22 4C-27 -8 -9 -24 7 -18Q21 -14 18 -2C17 16 -17 21 -22 4Z','#fffdf7');
      path('M-14 -3Q-9 -13 3 -12',null,4,'#f9ca77');
      path('M-8 9Q-3 -5 16 -5Q27 -4 23 10Q19 22 -1 18Q-10 17 -8 9Z','#fff');
      path('M-3 11Q12 16 21 6Q18 19 0 16Z','#ffd882',0)
    }
    if(id==='café'){
      path('M12 -5Q31 -10 22 3Q19 9 10 8',paper,3.8);
      path('M-20 -8L15 -8Q15 15 0 15Q-18 17 -20 -8Z','#ff9e38');
      path('M-20 -8Q-4 -16 15 -8Q0 0 -20 -8Z','#784124');
      path('M-23 14Q-2 23 21 14',null,4);
      path('M-9 -15Q-13 -18 -9 -23M1 -15Q-3 -19 1 -24',null,3,'#8f4223');
      path('M-12 -1L-10 5',null,3,paper)
    }
    g.restore();
    circle(29,-80,15,'#168946',3,'#fffce0');
    path('M29 -87V-73M22 -80H36',null,5,'#fff')
  }
  function scooter(){
    for(const x of [-32,33]){
      circle(x,-18,17,'#48382e',3.5);
      circle(x,-18,9,'#fff0c1',2);
      circle(x,-18,3,'#a86436',1.8)
    }
    path('M-53 -22Q-52 -49 -24 -50L-3 -48L4 -26L13 -26Q23 -33 17 -60L28 -61L35 -34L20 -14L-2 -14L-8 -20Z','#e84226',3.6);
    path('M-53 -22Q-49 -43 -28 -42Q-8 -42 -7 -21Z','#ff6442',3.4);
    path('M-39 -35L-25 -35M-37 -29H-23',null,2.4);
    path('M14 -23Q32 -46 53 -24L53 -20L14 -19Z','#fa5a32');
    path('M21 -58L9 -63H0M20 -59L8 -75',null,4);
    circle(7,-76,6,'#a8def1',2.6);
    box(-38,-54,40,11,5,'#523029');
    box(15,-68,24,16,6,'#ff5533');
    circle(36,-60,8,'#ffec92');
    path('M26 -48L27 -41M-48 -29Q-47 -33 -44 -35',null,3.4,'#ffe9be')
  }
  function crate(){
    box(-44,-54,88,48,4,'#a45027');
    for(let i=0;i<5;i++){
      g.save();g.translate(i<2?i*37-18:(i-3)*29,i<2?-60:-46);g.scale(.8,.8);tomato();g.restore()
    }
    for(const y of [-44,-24]){
      box(-49,y,98,19,3,'#f59d41',3.2);
      path('M-43 '+(y+4)+'h85',null,2.5,'#ffd57c')
    }
    for(const x of [-45,31]){
      box(x,-49,14,47,2,'#ce6d30');
      for(const y of [-39,-12])circle(x+7,y,2,ink,0)
    }
    path('M-23 -34L-7 -34M7 -13L23 -13',null,2,'#ad5623')
  }
  function table(){
    path('M-29 -3L30 -41M-30 -41L29 -3',null,9);
    path('M-29 -3L30 -41M-30 -41L29 -3',null,4,'#be693b');
    box(-43,-47,86,20,4,paper);
    for(let i=-3;i<=3;i+=2)box(i*12-6,-46,12,18,1,red,0);
    path('M-43 -47L-32 -62H32L43 -47Z','#ffdba2');
    path('M-18 -62L-22 -48M15 -62L20 -48',null,7,red);
    path('M-10 -55L-15 -74H14L10 -55Z','#40a9a9');
    path('M0 -74Q-20 -65 -21 -86Q-7 -85 0 -74Q4 -89 17 -86Q17 -74 0 -74Z',leaf,2.5);
    for(const x of [-6,4])circle(x,-82+Math.sign(x)*3,6,'#ff794e',2)
  }
  function puddle(){
    path('M-52 -12Q-45 -23 -25 -21Q-13 -35 10 -24Q42 -28 42 -18Q67 -10 41 -5Q15 4 -14 -3Q-55 1 -52 -12Z','#49afdc',3.4);
    path('M-37 -12L-17 -12M15 -9H28M-4 -21H4',null,3.7,'#cffbff');
    path('M-25 -27Q-49 -27 -45 -40Q-35 -49 -25 -27M29 -24Q33 -44 43 -37Q48 -29 29 -24Z','#55bcea',2.7);
    path('M-10 -32L-10 -53L8 -53L8 -43Q27 -45 24 -30Z','#ffd43f',3);
    box(-13,-60,25,9,3,'#ee6031');
    path('M-9 -34L23 -33',null,4)
  }
  function cat(){
    path('M-20 -9Q-49 -8 -43 -44Q-41 -52 -34 -49Q-28 -47 -30 -38Q-32 -21 -16 -22Z','#ffad44',3.5);
    path('M-42 -34L-31 -36M-39 -23L-29 -27',null,4,'#9b461f');
    box(-23,-53,51,48,18,'#ffad44',3.5);
    box(-10,-40,26,34,12,paper,1.8);
    path('M-27 -57L-26 -84L-10 -74Q2 -77 14 -74L30 -84L32 -59Q37 -37 3 -36Q-33 -36 -27 -57Z','#ffab48',3.5);
    path('M-23 -65L-22 -76L-14 -69M19 -69L26 -76L26 -65','#f57964',1.8);
    for(const x of [-10,15]){
      circle(x,-56,4.2,ink,0);circle(x-1,-57,1.5,paper,0);
      box(x-9,-16,18,12,5,paper);
    }
    path('M-3 -48L2 -45L7 -48M-32 -50L-20 -48M37 -50L25 -48M2 -73V-65',null,3)
  }
  if(bonuses.includes(id))prize();
  else{
    ({moto:scooter,caja:crate,mesa:table,gato:cat,agua:puddle})[id]();
    // Warning triangle stays in the same position for all five silhouettes.
    g.translate(0,({agua:-84,caja:-93,moto:-99,mesa:-110,gato:-105})[id]);
    const sign='M-5 -19Q0 -27 5 -19L23 10Q27 18 18 18H-18Q-27 18 -23 10Z';
    path(sign,paper,9,paper);
    path(sign,red,3);
    path('M0 -10V3',null,6,'white');circle(0,11,3.1,'white',0)
  }
  return sprite
}

let atlas;
export function sprites(){
  return atlas??=Object.fromEntries([...bonuses,...hazards].map(id=>[id,make(id)]))
}
