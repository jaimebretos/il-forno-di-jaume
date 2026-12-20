import {ink,paper,gold,red} from './arte.js';

// Retratos articulados. El origen coincide con la cara y el suelo queda en y=85.
// Pelaje, hocico y chaqueta. El pañuelo cambia de color en cada función.
const telas={
  maledizione:['#ffbb82','#ffdeb1',paper],vesuvio:['#ff713b','#ffcf69','#9f2929'],
  premio:['#fff0d6','#ffd5c1','#108c93'],jurassic:['#7bca65','#dfff9c','#4f9d65'],
  golpe:['#536076','#e9dfc7','#384265'],amore:['#fffdf4','#fff4d7','#dc6078'],
  houston:['#b5e3dd','#234358','#44899c'],encierro:['#a35c3f','#ffc390',paper],
  porcion:['#ea964c','#ffedc5','#37866c'],ayer:['#69bfb6','#ffedc9','#41506e'],
  radio:['#30334d','#fff3d4','#953564'],sombra:['#f07434','#ffe7bd','#4d3260'],
  juicio:['#97543c','#ffdf9e','#34243e'],belen:['#ffba87','#ffdfbb','#328457'],
  fantasma:['#bcf7f5','#ecffff','#74bbcc'],mantel:['#dd8953','#ffcc98','#3f3247'],
  pizzaiolo:['#96979e','#f6f1dc','#57525a']
};
export function actor(g,id,t,accent,emotion=0,pose=0){
  const {c,place,path,box,oval,line,star}=g;
  const [fur,cream,coat]=telas[id],human=['maledizione','mantel','belen'].includes(id);
  const breathe=Math.sin(t*3.1),wave=Math.sin(t*6.4),blink=t%3.8>3.64;
  const sides=fn=>{for(const d of [-1,1])place(0,0,1,()=>{c.scale(d,1);fn(d)})};
  const glasses=(radius,frame)=>{
    line(-8,0,8,0,frame,5);
    sides(()=>{oval(20,-1,radius,radius,'#ffffff2b',4,frame);line(10,-6,16,-11,paper,3)})
  };
  if(id==='jurassic'||id==='vesuvio'){
    place(-24,58,1,()=>path('M0 10Q-50 37 -66 -15Q-45 0 -41 -23Q-32 0 0 -20Z',fur,4),wave*.12)
  }
  if(id==='fantasma'){
    path('M-54 -3H54Q45 57 70 68Q59 87 30 66Q6 96 -11 71Q-45 93 -64 69Q-48 38 -54 -3Z',fur,4)
  }else{
    sides(()=>oval(23,78,19,10,ink));
    path('M-43 70Q-45 15 0 12Q45 15 43 70Q33 86 -43 70Z',coat,4);
    if(human||id==='porcion')path('M-23 74L-17 36H17L23 74Z',paper,3);
    else oval(0,55,22,18,cream,2);
    if(id==='ayer'){
      oval(0,56,20,20,paper,4);
      place(0,56,1,()=>line(0,0,0,-15,ink,3),t*3);line(0,0,10,3,red,3)
    }else if(id==='houston'){
      box(-22,46,44,21,ink,5);for(let i=0;i<3;i++)oval(-13+i*13,56,4,4,[gold,accent,paper][i])
    }else star(0,59,11,accent)
  }
  // Brazos separados para saludar, celebrar y taparse la cara.
  sides(d=>place(33,39,1,()=>{
    line(0,0,21,17,ink,22);line(0,0,21,17,coat,15);
    oval(24,18,13,12,human?fur:cream,3.8);
    if(id==='houston')line(19,14,30,22,ink,3)
  },d===1?-.7-.95*pose+.24*wave:emotion>0?-1.5+.2*wave:.18*breathe,1,d===1?'saludo':null));
  path('M-39 24Q0 38 39 24L34 40Q2 51 -34 39Z',id==='encierro'?red:accent,3);
  if(id==='mantel'||id==='pizzaiolo'||id==='radio'){
    path('M0 39L-21 29V50L0 43L21 50V29Z',accent,3);oval(0,40,6,6,gold,3)
  }
  place(0,-2+breathe*2.1,1,()=>{
    if(id==='premio'){
      sides(d=>place(25,-27,1,()=>{
        oval(0,-29,14,42,fur,4);oval(0,-30,6,30,'#f59692')
      },.25+d*.12*wave))
    }else if(id==='encierro'){
      sides(()=>path('M22 -23Q57 -23 62 -57Q83 -4 34 3Z',paper,4))
    }else if(id==='jurassic'||id==='vesuvio'){
      for(let i=-1;i<=1;i++)place(i*27,-35+8*Math.abs(i),1,()=>{
        path('M-17 7Q-8 -14 0 -30Q15 -15 16 6Z',id==='jurassic'?gold:red,4)
      },i*.5+.09*breathe)
    }else if(['porcion','golpe','sombra','juicio'].includes(id)){
      sides(()=>{path('M10 -23L50 -61L56 -1Z',fur,4);path('M29 -22L45 -45L48 -13Z','#ed8e79',0)})
    }else if(id==='pizzaiolo'){
      sides(()=>{oval(40,-29,20,20,fur,4);oval(40,-29,12,12,ink)})
    }else if(human){
      sides(()=>oval(52,1,12,14,fur,4))
    }else if(id==='houston'||id==='ayer'){
      line(0,-41,0,-66,ink,5);oval(0,-68,9,9,accent,4);sides(()=>box(44,-10,17,26,coat,7,4))
    }
    if(id==='houston'||id==='ayer'){
      box(-52,-42,104,79,fur,25,4);box(-43,-30,86,56,cream,19,4);
      line(-30,-35,-6,-35,paper,3)
    }else if(id==='fantasma'){
      path('M-52 28Q-65 -50 -11 -52Q35 -54 54 -72Q56 -51 39 -36Q61 -23 52 28',fur,4)
    }else{
      oval(0,-3,54,43,fur,4);
      if(id==='radio'||id==='juicio')sides(()=>oval(21,-2,25,29,cream,1));
      if(id==='sombra'||id==='porcion'||id==='golpe'){
        sides(()=>path('M0 29Q14 2 52 0L45 11L57 11Q43 30 0 34Z',cream,2));
        if(id==='porcion')for(const i of [-1,0,1])line(i*14,-37,i*12,-23,'#9b4828',6);
        if(id==='golpe'||id==='porcion')sides(()=>{line(31,13,63,8,ink,2.4);line(30,18,60,24,ink,2.4)})
      }
      if(id==='pizzaiolo')sides(()=>oval(24,-1,22,17,'#393344'));
      if(['jurassic','encierro','vesuvio'].includes(id)){
        oval(0,17,38,21,cream,3);sides(()=>oval(11,10,3,3,ink))
      }
    }
    if(human){
      path('M-53 2Q-72 -50 -15 -48Q33 -65 56 -23L51 1L41 -21Q18 -6 0 -24Q-24 -6 -37 -17Z',ink,3);
      if(id==='maledizione')path('M-46 4Q-31 50 0 29Q31 50 46 4Q54 41 0 44Q-54 41 -46 4Z','#713d33',3);
      if(id==='mantel')path('M0 12Q13 1 32 12L27 6Q36 24 0 18Q-36 24 -27 6L-32 12Z',ink,2)
    }
    const light=id==='houston'||id==='pizzaiolo',eye=light?paper:ink;
    sides(d=>{
      oval(35,8,7,4,'#ff836e',0);
      if(blink||(emotion>0&&d===-1))path('M13 0Q20 -12 27 0',null,4,eye);
      else {
        oval(20,-2,5.6,8,eye);oval(19,-5,2,2,light?ink:paper);
        if(emotion<0)line(13,-18,27,-12,eye,3)
      }
    });
    if(id==='radio'||id==='juicio')path('M-9 7L0 17L9 7L0 2Z',gold,2.8);
    else {
      const y=['jurassic','encierro','vesuvio','mantel'].includes(id)?21:13;
      place(0,y,1,()=>{
        if(emotion<0)oval(0,3,5,6,ink);
        else if(emotion>0){path('M-13 0H13Q0 20 -13 0Z',ink,3);oval(0,6,5,2,'#ff786a')}
        else path('M-8 0Q0 9 8 0',null,3.6,eye)
      });
      if(['porcion','sombra','golpe','pizzaiolo'].includes(id))oval(0,8,6,4,ink);
      if(id==='jurassic')sides(()=>path('M15 20L20 30L23 18Z',paper,2))
    }
    if(id==='maledizione'||id==='porcion'){
      path('M-37 -29Q-69 -52 -41 -64Q-31 -86 -9 -77Q18 -93 30 -69Q65 -64 40 -33L37 -22H-36Z',paper,4);
      box(-38,-40,76,15,paper,5,3);line(-14,-42,-20,-55,'#e8cfad',4);line(12,-42,18,-57,'#e8cfad',4)
    }else if(id==='premio'){
      path('M-55 -4Q-64 -59 0 -55Q64 -59 55 -4Q0 -32 -55 -4Z',coat,4);
      path('M-8 -55H8L12 -21H-12Z',gold,2);glasses(17,ink)
    }else if(id==='golpe'||id==='pizzaiolo'){
      path('M-37 -34L-50 -54Q0 -87 50 -54L37 -34Z',coat,4);
      oval(0,-35,41,9,ink);star(0,-52,12,gold)
    }else if(id==='radio'){
      path('M-56 -2Q-57 -64 0 -60Q57 -64 56 -2',null,10,ink);
      sides(()=>box(46,-17,18,37,accent,8,4))
    }else if(id==='juicio'||id==='ayer')glasses(17,id==='juicio'?ink:'#9d6133');
    else if(id==='amore'){
      for(let i=0;i<5;i++)oval(-32+13*Math.cos(i*1.257),-34+13*Math.sin(i*1.257),10,10,'#ff7388',2);
      oval(-32,-34,8,8,gold,2)
    }else if(id==='belen'){
      path('M-49 -28Q-7 -119 69 -48L38 -52L43 -22Z',coat,4);oval(68,-45,14,14,paper,3);
      box(-51,-39,99,19,paper,9,3);star(-16,-51,12,gold)
    }else if(id==='sombra')path('M-32 -33L-7 -97L1 -70L31 -33Z',coat,4);
    else if(id==='fantasma')box(-33,-56,64,28,ink,6,2,gold);
    if(id==='fantasma')g.text('7',0,-35,20,gold)
  },.035*breathe+.06*emotion,1,'cabeza')
}
