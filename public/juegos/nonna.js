import {ink,paper,red,gold,green,pick,ease} from './arte.js';
import {recipes,shuffled,foods,names} from './reglas.js';

export function nonna(a,reduced=false){
  const {c,sky,box,oval,line,path,star,place,text,face,pizza,ticket,ingredient}=a;
  const list=recipes(),apron=pick([green,'#ce4534','#367799']);
  const sayings=['¡Bravissimo!','¡Mamma mia, qué arte!','¡Te contrato!','¡La receta es tuya!'];
  let round=0,index=0,mode='mirar',since=0,time=0,wrong=0,points=0,order=foods.slice(),last='';
  const recipe=()=>list[round];
  function kitchen(){
    sky('#ffe6aa','#ffd587');
    for(let i=0;i<11;i++)for(let j=0;j<7;j++){
      box(i*38-14,j*38+95,38,38,(i+j)%2?'#f7cf8e':'#ffe6b4',2,1,'#d9a95e');
      if((i+j)%2)star(i*38+5,j*38+114,6,'#dd9c59')
    }
    box(75,90,240,197,'#bf7944',20,4);
    box(85,101,220,170,'#8bd3df',15,3);
    oval(249,152,29,29,gold);
    path('M85 210L138 171L155 175L171 171L225 210L261 181L305 213V271H85Z','#739289',1.8);
    box(85,218,220,52,'#4bb7bf');
    line(195,100,195,264,'#a85e32',8);line(86,181,300,181,'#a85e32',8);
    for(const dir of [-1,1]){
      c.save();c.translate(195,0);c.scale(dir,1);
      path('M118 91H62Q58 146 99 190L68 270H121Z','#eb6043',3);
      path('M84 94Q75 134 108 188L96 263',null,7,'#ffb287');
      box(91,184,30,11,gold,4,2);
      place(154,154,.9,()=>{
        line(0,-69,0,0);
        box(-6,-46,12,54,'#965438',4,3);
        oval(0,27,34,34,dir===1?'#c96332':'#545a68',3);
        oval(0,27,25,25,dir===1?'#e59255':'#757787',2);
        path('M-16 21Q-11 11 0 11',null,3,'#fff3d4')
      });
      c.restore()
    }
    box(-6,292,402,90,'#ac5934',6,3);
    for(let i=0;i<5;i++)ingredient(['basil','tomato'][i%2],26+i*20,282,.73);
    box(11,285,104,28,'#ed984a',6,3);line(16,298,109,298,ink,2);
    for(let i=0;i<2;i++){
      const x=298+47*i;
      box(x,246+i*17,38,65-i*17,i?gold:red,7,3);box(x-2,241+i*17,42,12,green,5,3);
      box(x+3,268+i*7,32,24,paper,5,2);star(x+19,280+i*7,8,green)
    }
  }
  function grandma(t,mad,proud){
    // Bob, spectacles and an articulated rolling pin.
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
    },mad?.1*Math.sin(t*22):.045*Math.sin(t*2));
    place(0,120,1,()=>{
      box(-130,-6,260,12,'#ba6e35',5,3);
      box(-80,-14,160,29,'#ffc075',12,3);
      line(-67,-7,63,-7,'#ffe7b0',3);
      for(const dir of [-1,1])oval(dir*96,0,16,13,'#ffb479',3)
    },mad?.2*Math.sin(t*9):.025*Math.cos(t*4))
  }
  function cloth(){
    box(0,348,390,412,'#fff1c8');
    for(let i=0;i<7;i++){
      box(i*64,348,32,412,'#d632233e');box(0,348+i*64,390,32,'#d632233e')
    }
    line(0,348,390,348)
  }
  function step(dt,t){
    time=t;
    if(mode==='mirar'&&t-since>=recipe().length*1.04+.48){
      mode='jugar';since=t;
      if(round>=2)order=shuffled(foods)
    }
    if(mode==='fallo'&&t-since>1.25){
      mode='mirar';since=t;index=0
    }
    if(mode==='bien'&&t-since>1.48){
      if(round===3)return true;
      round++;index=0;mode='mirar';since=t
    }
  }
  function fire(id){
    if(mode!=='jugar')return;
    if(id!==recipe()[index]){
      wrong++;last=id;mode='fallo';since=time;return
    }
    index++;
    if(index===recipe().length){points++;since=time;mode='bien'}
  }
  const showing=()=>Math.min(recipe().length-1,Math.floor((time-since)/1.04));
  function hint(){
    if(mode==='mirar')return 'Memoriza · '+(showing()+1)+' de '+recipe().length;
    if(mode==='jugar')return 'Tu turno · '+(index+1)+' de '+recipe().length;
    if(mode==='fallo')return last==='pina'?'¡La piña va al calabozo!':'¡Ay! Te la repito';
    return sayings[round]
  }
  function render(t,intro,end){
    kitchen();
    place(195,211+Math.cos(t*3)*2,1,()=>grandma(t,mode==='fallo'&&!end,mode==='bien'||end>0));
    cloth();
    if(intro||end){
      pizza(195,459,1.88);
      if(end)ticket(195,459,1.65*ease(end/.6),-.16);
      else if(t>1.55)ticket(195,459,ease((t-1.55)/.55),-.08);
      return
    }
    const age=time-since;
    if(mode==='mirar'){
      const id=recipe()[showing()];
      oval(195,410,62,50,'#ab432e',3);oval(195,405,62,50,paper,3);
      place(195,405,reduced?1:1+.18*Math.sin(Math.PI*clampAge(age)),()=>ingredient(id,0,0,1.62));
      box(93,458,204,36,ink,18);
      text(names[foods.indexOf(id)],195,483,21,paper);
      for(let i=0;i<recipe().length;i++)oval(195+(i-(recipe().length-1)/2)*23,510,7,7,i===showing()?gold:paper,2);
    }else{
      pizza(195,437,1.53,recipe().slice(0,index));
      if(mode==='fallo'&&!reduced){
        const k=ease(age/.85);
        place(80+k*363,322-126*Math.sin(Math.PI*k)+165*k,1.2,()=>{
          box(-33,-17,66,34,'#973323',17,3);box(-32,-22,38,33,red,13,3);star(-14,-6,10,paper)
        },k*8)
      }
      if(mode==='bien')for(let j=0;j<8;j++)star(195+106*Math.cos(j*.785+t),435+74*Math.sin(j*.785+t),11,gold)
    }
  }
  function clampAge(t){return Math.min(1,(t%1.04)/.32)}
  return {
    duration:55,step,render,fire,hint,
    get choices(){return order},get listening(){return mode==='jugar'},
    get spoken(){return mode==='mirar'?names[foods.indexOf(recipe()[showing()])]+' · '+(showing()+1):hint()},
    score:()=>points+' / 4 recetas',end:'¡Bienvenido a la famiglia!',
    intro:t=>t<1.6?'«Antes de comer, aprende la receta»':'Recuerda el orden de los ingredientes',
    result:()=>[points===4&&!wrong?'Heredero de la receta':points>=2?'Orgullo de la famiglia':'Aprendiz de la Nonna',points+(points===1?' receta':' recetas')+' · '+wrong+(wrong===1?' zapatillazo':' zapatillazos')],
    portrait(t){grandma(t,false,true)},
    poster(){kitchen();place(195,213,1.18,()=>grandma(.4,false,false));cloth();pizza(195,382,1.54)}
  }
}
