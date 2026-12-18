import {ink,paper,red,gold,green} from './arte.js';

export function invitados(g){
  const {oval,path,line,box,place,star}=g;
  function gato(scarf=false){
    path('M17 25Q49 36 42 -3',null,10,ink);
    path('M17 25Q49 36 42 -3',null,5,'#465469');
    oval(0,20,23,20,'#364159',3);oval(0,24,16,13,paper);
    path('M-25 -5L-28 -29L-9 -18Q0 -22 9 -18L28 -29L25 -5Q31 18 0 18Q-30 18 -25 -5Z','#303b53',3);
    for(const d of [-1,1]){
      oval(11*d,-4,7,9,gold,1.8);
      oval(10*d,-4,3,7,ink);
      oval(17*d,28,8,7,paper,2);
      line(d*17,4,d*34,1,paper,1.6);line(d*17,6,d*33,10,paper,1.6)
    }
    path('M-5 3L0 8L5 3Z','#ff9c9b',1.8);
    if(scarf){
      path('M15 14L34 37L24 45L9 17Z',red);
      box(-24,12,48,11,red,4,2.4);line(-14,14,-14,21,paper);line(-7,14,-7,21,paper)
    }
  }
  function ciro(t){
    const kick=10*Math.sin(10*t);
    for(const d of [-1,1]){
      line(9*d,5,10*d+kick*d,29,'#253558',10);
      line(d*(10+kick),29,d*(10+kick)-6,30,paper,7)
    }
    box(-18,-24,36,39,'#70c7fa',10,3);line(0,-14,0,9,paper,6);
    oval(0,-36,23,22,'#ffb17a',3);
    path('M-24 -35Q-35 -64 -10 -60Q-4 -73 7 -62Q29 -64 23 -43L12 -49Q12 -38 3 -46L-4 -51Q-9 -41 -23 -40Z','#502d23');
    oval(-9,-36,3,4,ink);oval(5,-36,3,4,ink);path('M-11 -29Q-3 -18 6 -29Z',paper,2);
    line(-9,-9,-24,-8,ink,13);line(-9,-9,-24,-8,'#75bdec',8);
    place(-24,-8,1,()=>{
      line(6,7,-24,-45,ink,7);line(6,7,-24,-45,'#ad6339',3);
      path('M-53 -55L-23 -19L4 -57Z','#eeeeeba6',2);
      path('M-44 -52L-16 -32M-7 -50L-31 -32',null,2,paper);
      oval(-24,-55,31,9,'#301d1a85',5,ink);oval(-24,-55,31,9,null,3,'#eb3922')
    },.15*Math.sin(t*5));
    oval(-24,-8,7,7,'#ffb17a',2)
  }
  function helicopter(t){
    line(0,0,56,-23,ink,13);line(0,0,56,-23,red,8);
    line(0,-17,0,-43,ink,6);line(-55*Math.cos(t*28),-43,55*Math.cos(t*28),-43,ink,6);
    oval(0,0,40,30,red,4);oval(-9,-4,29,25,'#b2dae6',3);
    place(-11,-7,.67,()=>{
      gato();box(-25,-11,52,15,ink,7);line(-19,-8,-14,-8,paper,2);line(4,-8,10,-8,paper,2);
      path('M0 7Q-8 12 -16 8Q-12 21 0 14Q13 21 17 8Q7 12 0 7Z','#854431',2)
    });
    path('M-38 9H33Q22 34 -4 30Q-30 30 -38 9Z',red,3);
    line(-18,29,-18,36,ink,5);line(14,29,14,36,ink,5);line(-28,36,25,36,ink,5);
    star(0,18,9,paper);oval(56,-23,9,9,gold,3)
  }
  function panettone(){
    box(-21,-10,42,37,'#b46c31',6,3);
    path('M-25 0Q-28 -38 0 -29Q29 -37 25 0Z','#f3ab33',3);
    path('M-23 -14Q-19 -34 0 -28Q20 -34 23 -14Q19 -7 12 -14Q5 -5 -3 -12Q-15 -4 -23 -14Z',paper,2);
    for(let i=0;i<5;i++)line(-15+7*i,4,-15+7*i,21,gold,3);
    oval(-10,-5,3,3,red);oval(13,-6,3,3,green);star(20,-23,12,gold)
  }
  return {ciro,gato,helicopter,panettone}
}
