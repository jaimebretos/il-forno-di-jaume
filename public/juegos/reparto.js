// Siluetas de la guía de arte. Se comparten entre portada, juego y postal.
import {efectos} from './efectos.js';
const dark='#211619',cream='#fff1d2',red='#bc482f',skin='#ffbb80',gold='#fac760';
export function personajes(g,quiet=false){
  const {c,oval,box,path,line,star,place}=g;
  const {halo}=efectos(g,quiet);
  function ojos(sleep=false,glasses=false,joy=false){
    for(const d of [-1,1]){
      const x=d*18;
      oval(31*d,11,8,5,'#ea8660');
      if(!sleep&&!joy){
        oval(x,-2,glasses?17:13,glasses?17:15,cream,glasses?4.8:3.3,dark);
        oval(x+3,0,5,7,dark)
      }else{
        if(glasses)oval(x,-2,17,17,null,4.8,dark);
        place(x,0,1,()=>path(joy?'M-8 1Q0 -11 8 1':'M-8 -3Q0 6 8 -3',null,4,dark))
      }
    }
  }
  function bigote(color){
    path('M0 10Q-21 25 -37 14Q-31 38 0 25Q31 38 37 14Q21 25 0 10Z',color,3.8,dark);
    oval(0,9,13,9,'#f49c5d',3.3,dark)
  }
  function jaume(joy=false){
    for(const d of [-1,1])oval(d*46,7,10,12,skin,4,dark);
    oval(0,3,47,47,skin,4,dark);
    path('M-46 6Q-27 46 8 39Q34 37 45 14Q43 60 2 58Q-45 56 -46 6Z','#45231f',4,dark);
    path('M-44 4Q-63 -8 -49 -23Q-65 -43 -45 -61Q-46 -47 -32 -49Q-47 -78 -20 -86Q-22 -63 -13 -64Q-12 -103 25 -89Q4 -76 7 -64Q35 -88 51 -60Q34 -60 30 -48Q61 -53 56 -23L40 -23L29 -37Q25 -22 5 -29Q16 -35 5 -41Q-43 -54 -44 4Z','#512e25',5,dark);
    path('M-9 -63Q-8 -91 16 -89Q-4 -74 1 -55Z','#864731',0);
    for(const d of [-1,1])line(45*d,0,34*d,-1,dark,5);
    line(-24,-28,-10,-22,dark,5);line(10,-22,27,-26,dark,5);
    ojos(false,true,joy);
    path('M-4 14Q-21 14 -25 23Q-12 24 0 20Q12 25 24 22Q22 15 4 14Z',dark,2,dark);
    oval(0,8,12,9,'#f49553',3.5,dark);
    path(joy?'M-11 25Q0 43 12 25Z':'M-7 27Q1 33 10 26',joy?dark:null,3,dark);
    path('M-4 37H5L1 44Z',dark,1,dark)
  }
  function chef(t){
    box(-72,51,144,72,cream,38,5,dark);
    path('M-41 48L0 98L45 48Z',red,4,dark);
    place(0,0,1,()=>{
      oval(0,5,58,56,skin,5,dark);
      place(0,3,1.12,()=>{ojos(!quiet&&t%4.5>4.34);bigote('#5c3429')});
      path('M-71 -52C-103 -65 -79 -125 -44 -116C-26 -151 32 -144 45 -116C95 -125 95 -65 70 -53L60 -31H-60Z',cream,5,dark);
      path('M-64 -62Q0 -72 64 -62L68 -28Q0 -35 -68 -28Z','#ffe3aa',5,dark);
      path('M-51 -92L-46 -81M41 -94L37 -81',null,4,'#e1b478');
      path('M-9 42Q0 34 8 42',null,4,dark)
    },Math.sin(t*2)*.035);
    place(0,94+Math.sin(3*t)*2,1,()=>{
      path('M-87 -35H87L99 -22V23L87 35H-87L-99 23V-22Z',gold,5,dark);
      for(const d of [-1,1]){
        for(let i=0;i<5;i++)line(d*73,-26+i*12,d*73,-21+i*12,dark,3.5);
        box(d*98-17,-14,34,41,skin,13,4.5,dark);
        for(let i=0;i<2;i++)line(d*82,10*i,d*101,10*i,dark,3)
      }
      path('M0 -23L8 -8L24 -5L12 7L15 22L0 15L-15 22L-12 7L-24 -5L-8 -8Z','#996026',1.5,'#996026')
    })
  }
  function babbo(t,sleep=false,wake=false){
    box(-37,3,76,67,red,23,4,dark);
    place(0,wake?-9:0,1,()=>{
      oval(0,0,46,46,skin,4,dark);
      path('M-44 -4Q-57 21 -34 39Q-29 51 -16 51Q2 73 18 51Q39 50 42 30Q54 14 43 -5Q39 25 0 19Q-36 17 -44 -4Z',cream,3.7,dark);
      path('M-43 -27Q-47 -68 -76 -44Q-27 -120 34 -58L45 -26Z',red,4,dark);
      oval(-71,-44,14,14,cream,3.6,dark);
      path('M-48 -36Q-5 -56 46 -37Q58 -35 51 -18Q-1 -33 -48 -16Q-58 -19 -48 -36Z',cream,4,dark);
      ojos(sleep||(!quiet&&t%4.75>4.58));
      path(wake?'M-9 25Q-1 48 10 25Z':sleep?'M-4 30Q0 35 4 30':'M-8 30Q0 37 9 29',wake?dark:null,3,dark);
      bigote(cream)
    },sleep?-.32+.05*Math.sin(t*4):.035*Math.sin(t*2),1,'cabeza');
    line(21,51,51,51,dark,25);line(21,51,51,51,red,17);
    box(34,37,14,28,cream,6,3,dark);oval(55,51,11,11,'#78483a',3,dark)
  }
  function reno(t,hot=false,streak=0){
    const kick=Math.sin(t*(hot?15:8));
    for(const d of [-1,1])for(const k of [-1,1]){
      const x=21*d+k*6;
      line(x,5,x+d*18+kick*k*11,25+k*6,dark,13);
      line(x,5,x+d*18+kick*k*11,25+k*6,k===1?'#d68a4d':'#925233',7)
    }
    oval(-38,-6,9,7,cream,3,dark);oval(0,0,36,19,'#cd8144',3.5,dark);
    path('M-9 -19L-5 18M14 -18L17 16',null,6,red);oval(14,3,6,6,gold,2.7,dark);
    path('M14 -10L22 -37L47 -26L32 10','#cd8144',3.6,dark);
    place(34,-37+3*kick,1,()=>{
      path('M-9 -14L-25 -37L-21 -48M-25 -37L-37 -43M8 -19L4 -48M5 -35L16 -45',null,11,dark);
      path('M-9 -14L-25 -37L-21 -48M-25 -37L-37 -43M8 -19L4 -48M5 -35L16 -45',null,5,'#a96230');
      oval(-21,-10,11,6,'#dd9250',3,dark);
      oval(0,0,25,22,'#cd8144',3.4,dark);oval(14,6,20,13,'#f6c484',3,dark);
      oval(-1,-6,4,6,dark);
      path('M8 5Q11 12 20 7',null,2.7,dark);
      halo(31,-4,(hot?33:17)+Math.sin(t*(4+streak%6))*5,'#ff573b',.66);
      oval(31,-4,10,10,'#ee3825',2.8,dark);oval(34,-7,2.6,2.6,cream)
    },kick*.06)
  }
  function trineo(t,{sleep,wake,hot,streak}={}){
    // Origen en el centro del asiento. Ancho lógico de 313 unidades.
    for(let i=0;i<3;i++)place(-71,2-i*24,1,()=>{
      box(-33,-17,66,23,'#f5c884',3,4,dark);box(-36,-20,72,9,cream,3,3,dark);
      path('M-7 -6H8L0 2Z',red,1,red)
    },-.16+i*.18);
    path('M46 16Q109 58 154 18',null,7,dark);
    path('M46 16Q109 58 154 18',null,3,gold);
    place(-13,-40,.97,()=>babbo(t,sleep,wake));
    place(137,7+Math.sin(6*t)*5,.88,()=>reno(t,hot,streak));
    for(const d of [-1,1])line(-12+38*d,49,-8+38*d,69,'#97512e',8);
    path('M-102 5Q-55 27 34 15Q52 13 50 1Q77 -8 67 19L43 52H-71Z',red,5,dark);
    path('M-110 8Q-84 2 -71 38Q-55 73 36 52L60 23Q77 -8 55 -4Q44 -3 50 7M-95 69H43Q75 69 70 49',null,11,dark);
    path('M-110 8Q-84 2 -71 38Q-55 73 36 52L60 23Q77 -8 55 -4Q44 -3 50 7M-95 69H43Q75 69 70 49',null,6,gold);
    star(-12,36,15,cream)
  }
  return {jaume,chef,babbo,reno,trineo}
}
