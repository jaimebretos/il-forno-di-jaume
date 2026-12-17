import {ink,paper,red,gold,pick,ease,clamp} from './arte.js';
import {portals} from './reglas.js';

export function doomsday(a,reduced=false){
  const {c,sky,box,oval,line,path,star,place,text,face,ticket}=a;
  const colors=['#ffba31','#52f5df'],names=['Sol','Luna'];
  const settings=pick([
    {hues:['#e35135','#423395'],places:['Vesubio','Órbita']},
    {hues:['#b73354','#08668c'],places:['Pompeya','Atlántida']}
  ]);
  let phase=0,timer=0,score=0,combo=0,best=0,stamp=-1,changed=-1,cleared=false;
  const series=portals(), blocks=Array.from({length:42},()=>[Math.random()*65,Math.random()>.5]);
  function symbol(id,x,y,scale){
    place(x,y,scale,()=>{
      oval(0,0,29,29,'#211934',3.3,colors[id]);
      if(id===0){
        for(let i=0;i<8;i++)place(0,0,1,()=>line(0,16,0,21,gold,3.8),i*Math.PI/4);
        oval(0,0,11,11,gold)
      }else{
        path('M7 -18A19 19 0 1 0 18 10Q-8 9 7 -18',colors[1],0);
        star(12,-7,7,paper)
      }
    })
  }
  function city(id,offset){
    const shift=offset%42;
    for(let i=0;i<12;i++){
      const index=(i+Math.floor(offset/42)+id*11)%42;
      const [n,dome]=blocks[index];
      const x=i*42-shift-7,y=-n;
      box(x,y,43,n+173,id?'#29274e':'#54263f',2,2);
      if(dome){
        oval(x+20,y,17,14,id?'#453178':'#983858',2);
        line(x+20,y-12,x+20,y-24,colors[id],2)
      }
      box(x-1,y,45,5,id?'#806ec9':'#ed7353',1,1.8);
      for(let j=0;j<4;j++)for(let k=0;k<3;k++){
        if((index+2*j+k)%3)box(x+6+k*12,y+11+j*16,6,9,colors[id],2)
      }
    }
  }
  function world(t){
    const color=colors[phase],distance=timer*32;
    sky(phase?'#171436':'#491634',settings.hues[phase],440);
    oval(291,325,108,108,phase?'#5171ba':'#ff995d');
    oval(291,325,84,84,phase?'#7b94eb':'#ffd170');
    for(let i=0;i<15;i++)star((i*73+3900-distance*.28)%390,151+i*107%382,2+i%4,paper);
    path('M0 516L106 411L136 419L165 414L285 511L390 443V760H0Z',phase?'#323467':'#993346',0);
    path('M106 411L136 419L165 414L135 433L124 429L96 467Z',color,0);
    place(0,565,1,()=>city(phase,distance));
    c.save();c.translate(390,151);c.scale(-1,-1);city(1-phase,distance*.68);c.restore();
    // Una grieta que une las dos ciudades.
    place(0,0,1,()=>{
      path('M-3 219L83 193L133 220L201 183L255 201L354 169L399 177',null,7,colors[1-phase]+'66');
      path('M-3 219L83 193L133 220L201 183L255 201L354 169L399 177',null,2.4,paper)
    },0,.84);
    if(!reduced)for(let j=0;j<10;j++){
      const x=(j*107+15600-timer*208)%425-20,y=244+j*31;
      line(x,y,x+12+j%4*6,y,'#ffffff55',1.8)
    }
  }
  function rider(t){
    const tint=colors[phase];
    for(const dir of [-1,1]){
      const x=dir*31;
      oval(x,25,16,16,'#29283c',3);oval(x,25,10,10,tint,2);oval(x,25,4,4,ink)
    }
    for(let i=0;i<3;i++){
      const len=19+(reduced?0:Math.sin(t*21+i)*7);
      line(-44,8+i*7,-44-len-i*5,8+i*7,i===1?paper:tint,4)
    }
    box(-49,-21,32,28,'#ffb938',4,3);
    for(let j=0;j<3;j++)line(-45,-15+8*j,-22,-15+8*j,red,2);
    path('M-42 22Q-42 -2 -17 -7H3L10 13H18L23 -14L35 -15L40 10L23 24H-4L-13 21Z',red,3);
    path('M-50 20Q-48 -3 -28 0Q-11 0 -7 20Z',tint,3);
    path('M17 16Q34 -9 52 15Z',tint,3);
    box(-29,-11,32,9,ink,4);
    box(-18,-45,29,36,'#fff2cb',8,3);
    path('M-10 -25L10 -15L9 7H17',null,10,ink);
    path('M-10 -25L10 -15L9 7H17',null,5,'#615a87');
    line(7,-32,23,-23,ink,12);line(7,-32,23,-23,paper,6);
    oval(23,-22,5.5,6,'#ed774c',2);
    line(21,-26,35,-20);oval(36,-17,9,9,white,3);
    place(-11,-42,1,()=>path('M0 0L-27 -12L-48 -5L-40 1L-51 9L-22 5L0 10Z',red),reduced?0:Math.sin(t*9)*.13);
    oval(-3,-59,24,24,'#f9ab6a',3);
    path('M-26 -45Q-37 -86 -4 -86Q20 -86 23 -65L-7 -64L-11 -45Z',tint,3);
    box(-6,-68,31,16,'#352749',6,2.4);line(3,-62,13,-62,paper,3);
    box(-28,-65,11,16,red,5,2);
    path('M6 -47Q13 -42 17 -49',null,2.4)
  }
  function gate(g,t){
    const d=g.at-t;
    const x=98+d*141;
    const ready=g.phase===phase, color=colors[g.phase];
    const alpha=ease((x+30)/78)*ease((453-x)/78);
    place(x,371,1,()=>{
      oval(0,0,39,119,ready?'#ffffff30':'#29173299',14,color+'55');
      oval(0,0,36,118,null,7,color);
      oval(0,0,36,118,null,2,paper);
      if(!ready){
        for(let j=-2;j<=2;j++){
          const w=30-Math.abs(j)*3;
          line(-w,j*30+9,w,j*30-9,'#301632',12);
          line(-w,j*30+9,w,j*30-9,'#fe6548',6)
        }
      }else{
        star(0,0,25,color);star(0,0,15,paper);
        for(let i=0;i<4;i++)star(23*Math.sin(t*3+i*1.6),69*Math.cos(t*3+i*1.6),5,color)
      }
      symbol(g.phase,0,-103,1.12);
      oval(0,107,16,16,ready?'#198253':'#c42e28',2.4,paper);
      path(ready?'M-8 106L-2 112L9 101':'M-6 101L6 113M6 101L-6 113',null,4,white)
    },0,alpha)
  }
  const white='#fff';
  function fire(){
    phase=1-phase;
    changed=timer
  }
  function step(dt,t){
    timer=t;
    for(const g of series){
      if(g.at>timer)break;
      if(g.done)continue;
      g.done=true;stamp=t;cleared=g.phase===phase;
      if(cleared){score++;combo++;best=Math.max(best,combo)}else combo=0
    }
  }
  function nextPhaseDiffers(){
    const next=series.find(g=>!g.done);
    return Boolean(next&&next.phase!==phase)
  }
  function render(t,intro,end){
    world(t);
    const flash=timer-changed;
    if(flash<.35&&!reduced)oval(98,371,42+flash*400,42+flash*400,null,5,colors[phase]+'99');
    if(!intro&&!end){
      for(const g of series)if(g.at-timer<2.6 && g.at-timer>-.91)gate(g,timer);
    }
    const bump=timer-stamp;
    const fly=intro?ease(t/1.6):1;
    const y=371+Math.sin(t*4)*6;
    place(-86+fly*184,y,1,()=>rider(t),!reduced&&!cleared&&bump<.44?Math.sin(bump*13)*.32:-.03);
    symbol(phase,98,253,.8);
    if(!reduced&&bump<.52){
      for(let i=0;i<9;i++){
        const a=i/9*2*Math.PI;
        star(98+(40+bump*104)*Math.cos(a),y+(30+bump*90)*Math.sin(a),12*(1-bump/.52),cleared?gold:'#fc7541')
      }
    }
    if(intro){
      const crack=ease((t-1.1)/.8);
      ticket(246,354,1.2*(1-crack*.85),.16);
      for(let i=0;i<7;i++)star(246+crack*91*Math.cos(i*1.5),354+crack*99*Math.sin(i*1.5),crack*17,gold)
    }else if(end){
      // Cada mitad del horno viene de una de las dos ciudades.
      const k=reduced?1:ease(end/1.35);
      const arrive=reduced?1:ease(end/.68);
      place(247,398,1,()=>{
        for(const dir of [-1,1]){
          c.save();c.translate(dir*(1-arrive)*116,0);c.scale(dir,1);
          path('M0 10V-122Q96 -122 96 -13V10Z',colors[dir===1?1:0],4);
          path('M0 2V-83Q62 -83 62 -8V2Z','#35203a',4);
          c.restore()
        }
        box(-110,4,220,18,'#793642',5,4);
        for(let i=-1;i<=1;i++)place(i*26,-7,.9,()=>{
          path('M-16 9Q-25 -9 -6 -37L0 -16L13 -47Q29 -2 17 9Z','#ff9a32',2);
          path('M-10 7L4 -17L11 7Z','#fff2bc',0)
        },Math.sin(t*7+i)*.12)
      },0,arrive);
      for(let i=0;i<10;i++)star(234+(1-k)*165*Math.cos(i*2+end),347+(1-k)*165*Math.sin(i*2+end),13,gold);
      ticket(234,347-80*k,.25+1.55*k,(1-k)*4-.12)
    }else{
      const next=series.find(g=>!g.done);
      if(next){
        box(68,525,254,44,'#1b152ee8',22,2,colors[next.phase]);
        text(nextPhaseDiffers()?'Cambia a '+names[next.phase]:'✓ Mantén '+names[phase],195,554,20,paper)
      }
    }
  }
  return {
    duration:43,nextPhaseDiffers,action:'Cambiar dimensión',fire,step,render,
    intro:t=>t<1.6?'¡Dos Nápoles van a chocar!':'Tu ticket se ha hecho pedazos',
    hint:()=>timer-stamp<.58?(cleared?'+1 fragmento':'¡Choque! Sigue volando'):names[phase]+' · '+settings.places[phase],
    score:()=>score+' / '+series.length,end:'¡Las dos ciudades están a salvo!',
    result:()=>[score>=series.length-2?'Guardián del multiverso':score>=8?'Piloto dimensional':'Viajero del Forno',score+(score===1?' fragmento':' fragmentos')+' · Racha de '+best],
    poster(){world(0);place(140,268,1.47,()=>rider(.4),-.16);symbol(0,290,219,1.13);symbol(1,317,305,.96)}
  }
}
