import {gold,paper,ink,red,green} from './arte.js';

// Tinta del marcador, pulso en segundos por corchea y dos compases de música.
// El pulso de Radio coincide con los cruces de sus instrumentos.
export const acentos={
  maledizione:['#ffaf50',.295,[62,65,68,0,69,68,65,0,62,0,74,0,68,65,61,0]],
  vesuvio:['#ffbc63',.198,[55,0,62,55,67,0,70,0,69,67,62,0,55,58,62,0]],
  premio:['#6cfaec',.153,[45,45,57,45,52,45,57,45,48,48,60,48,55,0,52,56]],
  jurassic:['#dbff86',.31,[48,0,55,0,60,62,63,0,55,0,58,55,53,0,51,0]],
  golpe:['#9afae2',.184,[40,0,47,0,52,0,0,51,40,0,47,52,58,0,57,0]],
  amore:['#ffbddb',.289,[72,76,79,0,77,0,74,0,71,74,77,0,76,74,72,0]],
  houston:['#98d7ff',.379,[50,57,64,69,0,76,0,69,54,61,66,73,0,78,0,0]],
  encierro:['#ffe08f',.175,[72,72,76,79,79,76,72,0,74,74,77,81,79,77,76,0]],
  porcion:['#d5ffc9',.238,[60,64,67,0,72,0,69,67,65,0,62,65,69,67,64,0]],
  ayer:['#aef7ff',.25,[50,57,62,69,74,69,62,57,50,57,62,69,74,69,62,57]],
  radio:['#72fff1',.234,[41,0,53,0,48,0,51,48,41,53,0,41,48,0,51,0]],
  sombra:['#ffd497',.357,[57,0,64,65,0,64,60,0,59,0,60,0,56,59,60,0]],
  juicio:['#ffda8b',.272,[53,0,60,0,57,60,65,0,52,0,59,0,55,59,64,0]],
  belen:['#ffed91',.329,[67,71,74,0,79,0,78,76,74,0,71,0,69,71,67,0]],
  fantasma:['#83ffee',.39,[72,0,0,63,0,68,71,0,72,0,78,0,75,0,71,0]],
  mantel:['#ffda9d',.203,[65,67,69,0,72,69,65,0,67,69,70,0,74,70,67,0]],
  pizzaiolo:['#fff5df',.164,[60,0,64,67,0,72,69,0,65,0,69,72,0,74,71,67]]
};
export function reaccion(g,id,age,ok){
  const {place,path,box,line,text,oval,star,ingredient}=g;
  const f=age/.67,lift=Math.sin(Math.PI*f);
  const color=ok?acentos[id][0]:red;
  place(0,0,1,()=>{
    switch(id){
      case 'maledizione':
        for(const x of [35,355])place(x,311-75*f,1,()=>path('M-16 24V0A16 16 0 0 1 16 0V24L0 15Z',paper,2));
        break;
      case 'vesuvio':
        for(let i=0;i<8;i++)oval(193+(i-4)*43*f,237-84*lift+127*f,5,8,color);
        break;
      case 'premio':
        for(let i=0;i<13;i++)line(470-645*f,220+i*22,620-645*f,176+i*22,color,3);
        break;
      case 'jurassic':
        for(let i=0;i<6;i++)ingredient(i%2?'basil':'tomato',154+i*34,367-86*lift+f*62,.35);
        break;
      case 'golpe':
        for(const d of [1,-1])line(195+195*d,205,195-195*d,205+326*f,color,4);
        break;
      case 'amore':
        for(let i=0;i<5;i++)place(244+i*31,420-i*17-131*f,.6+lift*.4,()=>path('M0 13Q-26 -5 -12 -13Q-5 -18 0 -9Q8 -21 16 -9Q22 -2 0 13Z','#ff89ab',2),i*.13);
        break;
      case 'houston':
        for(let i=0;i<8;i++)star(395-57*i-220*f,265+32*i,9,color);
        break;
      case 'encierro':
        for(let i=0;i<7;i++)place(68+i*44,441-f*125+31*Math.sin(i),1,()=>path('M-13 0L13 0L0 17Z',i%2?red:paper,2),f*5+i);
        break;
      case 'porcion':
        place(195,350,1,()=>{line(-185,0,185,0,color,5);oval(360*f-180,0,23,23,paper,4)},-.55);
        break;
      case 'ayer':
        for(let i=0;i<3;i++)oval(195,281,70+65*f+i*13,70+65*f+i*13,null,2,color);
        break;
      case 'radio':
        for(let i=0;i<5;i++)text('♫',49+i*72+14*Math.sin(i+f*5),431-f*138-i*18,31,color);
        break;
      case 'sombra':
        path('M7 521L40 215L373 215Z','#fff2c54d',0);
        star(39+319*f,274,24,paper);break;
      case 'juicio':
        place(196,413,1+.28*(1-f),()=>{
          box(-100,-23,200,46,paper,3,4,ok?green:red);text(ok?'PRUEBA VÁLIDA':'¡OBJECIÓN!',0,9,24,ok?green:red)
        },-.2);break;
      case 'belen':
        for(let i=0;i<9;i++)star(85+i%3*110,261+105*Math.floor(i/3),16*lift,color);
        break;
      case 'fantasma':
        for(const d of [-1,1])box(15,328+d*lift*93,360,10,ink);
        break;
      case 'mantel':
        place(194,315-56*lift,1,()=>g.ticket(0,0,1.08),.45*f);
        break;
      case 'pizzaiolo':
        for(let i=0;i<22;i++)oval(91+93*Math.cos(i)*f,332+71*Math.sin(i)*f,3,3,paper);
        break
    }
  },0,.84*(1-f*f))
}
