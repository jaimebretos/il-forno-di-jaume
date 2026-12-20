import {ink,paper,red,gold,green} from './arte.js';

export function abuela(g,t,mad=false,proud=false,apron=green){
  const {line,box,oval,path,place}=g;
  for(const side of [-1,1]){
    line(side*48,80,side*92,114,ink,43);line(side*48,80,side*92,114,apron,36)
  }
  box(-66,56,132,108,apron,33,3);
  path('M-41 56L-34 91H34L41 56L57 62L59 150H-59L-57 62Z',paper,3);
  path('M0 114C-24 96 -25 127 0 136C24 127 24 96 0 114Z',red);
  place(0,0,1,()=>{
    oval(5,-62,36,31,'#fffaf1',3.3);
    path('M-14 -74Q8 -62 12 -84M5 -57Q23 -58 25 -73',null,4,'#dcccb6');
    box(-27,-62,62,13,red,6,2.4);
    oval(0,-4,76,65,'#fffbef',3.5);
    for(const dir of [-1,1]){
      oval(dir*63,19,12,15,'#efa470',3);
      oval(dir*68,33,6,7,gold,2.5)
    }
    oval(0,14,61,57,'#ffbd85',3.5);
    path('M-61 -1Q-82 -48 -30 -59Q-4 -73 13 -46Q4 -2 -61 -1Z',paper,3.3);
    path('M7 -44Q19 -74 53 -42Q76 -13 60 3Q19 -5 7 -44Z',paper,3.3);
    path('M-56 -17Q-30 -16 -18 -33M31 -37Q35 -22 52 -17',null,4,'#e1cfbb');
    for(const dir of [-1,1]){
      oval(dir*43,32,11,7,'#ed825c');
      oval(dir*28,14,21,19,'#fff3cd99',4);
      line(dir*49,12,dir*60,7);
      line(dir*17,mad?-3:-12,dir*34,mad?-11:-10,ink,3.5);
      if(proud||Math.cos(t*3)>.989)line(dir*27-6,15,dir*27+6,15,ink,4);
      else oval(dir*26,15,4,6,ink);
      line(dir*28-10,7,dir*28-6,4,'#fff',3)
    }
    line(-7,13,7,13);
    oval(0,26,10,7,'#ff9b65',2.2);
    path(mad?'M-14 52Q0 37 14 52':'M-14 42Q0 65 14 42Q0 47 -14 42Z',mad?null:'#ab3625',3)
  },mad?.1*Math.sin(t*22):.045*Math.sin(t*2),1,'cabeza');
  place(0,120,1,()=>{
    box(-130,-6,260,12,'#ba6e35',5,3);
    box(-80,-14,160,29,'#ffc075',12,3);
    line(-67,-7,63,-7,'#ffe7b0',3);
    for(const dir of [-1,1])oval(dir*96,0,16,13,'#ffb479',3)
  },mad?.2*Math.sin(t*9):.025*Math.cos(t*4),1,'cabeza')
}
