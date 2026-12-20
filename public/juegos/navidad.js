import {ink,paper,red,gold,green,ease,clamp} from './arte.js';
import {dropTime,roof,flight} from './reglas.js';
import {efectos} from './efectos.js';
import {nochebuena} from './nochebuena.js';
import {personajes} from './reparto.js';
import {invitados} from './invitados-navidad.js';
import {ruta,parade,duration,flavors,labels,distance} from './ruta-navidad.js';

const white='#fff';
export function navidad(a,reduced=false){
  const {box,oval,line,path,star,place,pizza,ticket,ingredient}=a;
  const game=ruta(),{houses,drops,stats,canCatch,starX}=game;
  const {tree,gift,skyScene,snowing,fairy}=nochebuena(a,reduced,game.sky);
  const {spark,halo,burst,tint,title,badge}=efectos(a,reduced);
  const {trineo,babbo,jaume,reno}=personajes(a,reduced);
  const {ciro,gato,helicopter,panettone}=invitados(a);
  function chimney(h,t,lit,clock,danger){
    const smoky=game.smoke(h);
    place(h.x,roof,1,()=>{
      if(h.pine)tree(-79,182,.76,t,h.hit?4:2);
      if(smoky)for(let i=0;i<5;i++){
        const age=((reduced?0:t)+i*.35)%1.75;
        oval(-3+age*10,-16-age*54,11+age*8,12+age*7,'#161321ef',2,'#786471')
      }
      box(-77,84,154,259,h.color,8,3);
      path('M-83 96L-55 38H55L83 96Z','#90443c',3);
      path('M-82 89L-55 36H55L82 89Q83 109 52 95Q30 114 16 92Q-4 108 -25 93Q-60 105 -82 89Z','#f1faff',3);
      for(let i=-3;i<=3;i++){
        oval(i*20,94,16,10,'#0e593e',1.5);
        oval(i*20,95,4,4,red);star(i*20+7,93,4,gold)
      }
      fairy(-75,97,150,13,t,9);
      for(let i of [-1,1]){
        if(h.hit)halo(i*33,148,49,'#ffd57b',.85);
        box(i*33-19,131,38,56,h.hit?'#fff495':'#eba052',5,3);
        line(i*33,132,i*33,187);line(i*33-19,156,i*33+19,156)
      }
      if(h.snowman)place(-49,62,.64,()=>{
        oval(0,0,24,21,white,3);oval(0,-29,18,18,white,3);
        box(-20,-19,42,9,red,4,2);box(-16,-54,30,14,ink,3);box(-22,-45,43,5,ink);
        oval(-5,-33,2.1,2.1,ink);oval(6,-33,2,2,ink);path('M0 -29L19 -26L0 -23Z','#ff8227',1)
      });
      if(h.net&&!h.hit)place(53,42,.86,()=>ciro(t));
      const frozen=h.ice&&!h.pending;
      box(-24,0,48,66,h.special?'#06765b':'#c75238',2,3);
      for(let j=1;j<=3;j++){
        line(-22,j*15,23,j*15,'#ffb074',2);line(j%2?-8:8,j*15,j%2?-8:8,j*15+14,'#ffb074',2)
      }
      if(lit)halo(0,-8,73,'#83ff8d',.94);
      box(-37,-6,74,18,lit?'#4edf78':white,8,3);
      oval(0,0,29,6,'#472524',2);
      if(frozen){
        path('M-37 0L-29 -18L14 -23L34 -12L39 0L23 22L17 10H-4L-13 30L-18 10H-32Z','#8cdcf6',3,'#16416e');
        path('M-22 -8L-11 -15M0 -3L13 -15',null,4,white)
      }
      if(h.crack)burst(0,-14,(clock-h.crack)/.56,'#9bffff',60);
      if(h.hit){
        const age=clock-h.hit;
        halo(0,-21,48,gold);
        burst(0,-24,age/.78,gold,87);
        if(h.leap){
          place(0,-34-(reduced?0:Math.sin(Math.PI*clamp(age/.56))*33),.81,()=>gato(stats.cats>=3),.15)
        }else if(h.bonus){
          place(0,-30-(reduced?0:18*clamp(age)),1,()=>{
            path('M0 10C-43 -11 -12 -32 0 -15C16 -34 39 -10 0 10Z','#f95f65',3,paper)
          })
        }else spark(0,-30,18,gold);
        if(age<1)place(0,-85-17*clamp(age),1,()=>title(h.leap?'¡Miau! ×3':h.points?'+'+h.points:'¡Ups!',0,0,19,white,108),0,1-ease((age-.6)/.4))
      }else if(!h.closed){
        const y=-78+Math.sin(4*t+h.world)*3;
        if(h.special){halo(0,y,61,gold);star(-36,y,11,gold);star(36,y,11,gold)}
        if(h.pending&&!h.ice){star(0,-28,13,paper);return}
        oval(0,y,29,29,h.special?'#fff1af':smoky?'#321c23':frozen?'#c2faff':'#fff9ea',4,ink);
        if(h.cat)place(0,y-3,.73,()=>gato(stats.cats>=3));
        else if(h.request)ingredient(h.request,0,y,.92);
        else if(smoky)title('×',0,y+12,39,'#ff7b5d');
        else if(h.net)title('↑',0,y+11,34,gold);
        else if(frozen)title('×2',0,y+8,23,white);
        else pizza(0,y,.45);
        if(h.special)spark(23,y-21,11);
        if(lit||danger){
          const col=lit?'#67ff92':'#ff6151';
          oval(0,y,33,33,null,4,col);
          path('M-13 -33L0 -20L13 -33',null,10,ink);
          path('M-13 -33L0 -20L13 -33',null,6,col)
        }
      }
    })
  }
  function surprise(end){
    const open=reduced?1:ease((end-.42)/.76);
    const jaumeWon=stats.panettone&&stats.starWon,peace=!jaumeWon&&stats.cats>=3;
    const crash=!peace&&!stats.starWon;
    place(195,400,1,()=>{
      halo(0,-40,159,gold,.75);
      box(-110,-8,220,82,'#a32a34',10,4);
      box(-112,-14-99*open,224,98,'#8e1732',11,4);
      box(-104,-8-99*open,208,84,'#bd3c34',8,2,gold);
      if(open<1)title('IL FORNO',0,45-99*open,20,gold);
      place(0,-103*open,open,()=>{
        if(jaumeWon){
          box(-65,31,130,94,paper,35,5);box(-43,44,86,81,red,9,4);
          path('M-49 41L-8 74L43 41Z',green,4);
          jaume(end<1.6&&!reduced);place(84,4,.83,panettone,.2)
        }else if(peace)place(0,39,2.1,()=>gato(true));
        else if(crash){
          place(-38,45,1.23,()=>reno(0),.18);
          place(0,37,1,()=>path('M-122 71Q-114 1 -68 33Q-29 -11 9 23Q90 -12 119 71Z',white,3))
        }else place(0,10,1.12,()=>babbo(0))
      },crash?(1-open)*1.8:0);
      box(-110,5,220,71,'#a12c2e',9,4);box(-106,17,212,11,gold);
      place(0,37-30*open,1.48*open,()=>{
        ticket(0,0,1,-.1);
        if(peace){
          oval(11,5,6,5,ink);
          for(const d of [-1,0,1])oval(12+d*6,-3+d*d*2,2.4,2.7,ink)
        }
        if(crash)for(let i=0;i<4;i++)oval(32+i*4,-21+i*4,4,4,'#a12c2e')
      },(1-open)*Math.PI);
      if(open&&end<2.1)title(crash?'¡Era nieve!':'Buon Natale',0,60,22,paper,183,'#8e1732');
      for(const d of [-1,1])spark(87*d,-67,13)
    },(1-open)*.14)
  }
  function plaza(t,end,clock,shoot){
    const {starWon}=stats;
    const dt=clock-parade,lit=starWon||end>0;
    const arrive=reduced?1:ease(dt/.64);
    const age=starWon?clock-shoot+end:end;
    const power=reduced?1:ease(age/.95);
    // La cámara frena en la plaza. Cada fotograma cubre el anterior.
    skyScene(t,distance(parade)+200*arrive,false);
    if(arrive<1)place(-174*arrive,145*arrive,1,()=>{
      for(const h of houses)if(h.x>-110&&h.x<580)chimney(h,t,false,clock,false)
    },0,1-arrive);
    place(0,90*(1-arrive),1,()=>{
      path('M-3 513Q90 477 204 504T395 497V768H-3Z',tint(487,244,'#fff9e7','#86b2cd','#224870'),0);
      const level=lit?1+Math.floor(3*power):1;
      tree(16,525,.95,t,level,lit&&power>.77);
      tree(372,530,.85,t,level,lit&&power>.77);
      tree(195,558,1.25,t,lit?Math.ceil(4*power):0,lit);
      if(lit&&power<1){
        // Una chispa recorre la guirnalda desde la base hasta la estrella.
        for(let i=0;i<14;i++){
          const u=clamp(power-i*.014),x=195+(1-u)*106*Math.sin(22*u);
          star(x,515-229*u,18-i,gold)
        }
      }
      for(let i=0;i<6;i++)gift(84+45*i,560-13*(i%2),1+i%3*.16,i%2?red:green);
      if(!lit){
        const x=starX(),r=game.radius();
        line(47,286,343,286,'#ffeeb97f',2);
        oval(195,286,r,46,'#09162eaa',3,canCatch()?'#9affac':'#ffce61');
        for(let i=0;i<stats.stars;i++)spark(195+(i-(stats.stars-1)/2)*27,390,12,gold);
        spark(195,286,24,'#1d3e64');
        if(!reduced)for(let i=1;i<=9;i++){
          star(195+143*Math.cos((dt-i*.05)*1.57),286,13-i,paper)
        }
        halo(x,286,56,gold);spark(x,286,29);
        place(94+45*arrive,113+58*arrive,.69+.04*arrive,()=>trineo(t));
        badge(stats.stars?'★ '+stats.stars+' · Diana ampliada':'Piazza del Plebiscito',195,560,196);
        if(clock-shoot<.38)line(195,512,x,286,'#fffae7',4)
      }else{
        for(let i=0;i<5;i++)burst(48+i*73,171+i%2*71,(age-i*.18)%1.3,lightsFor(i),98,29);
        if(!end)title('¡NÁPOLES BRILLA!',195,153,26,gold)
      }
      snowing(t,8)
    });
    if(end)surprise(end)
  }
  function lightsFor(i){return [gold,'#ff5971','#60ffc5'][i%3]}
  function projectile(d,clock){
    const dt=clock-d.start,k=clamp(dt/d.time);
    let x,y;
    if(d.from){
      x=d.from.x*(1-k)+d.h.x*k;y=roof-50*(1-k)-115*Math.sin(k*Math.PI)
    }else if(d.rain){
      x=86+(d.h.x-86)*k;y=180+298*k-100*Math.sin(k*Math.PI)
    }else{
      ({x,y}=flight(dt,d.wind,d.charge));
      // La boca de una chimenea atrae el último tramo de la parábola.
      if(d.h)x+=(d.h.world-distance(d.start+dropTime)-flight(dropTime,d.wind,d.charge).x)*ease(k)
    }
    place(x,y,.49,()=>{
      halo(0,0,85,d.magic?gold:'#fff1cd',.76);
      pizza(0,0,1,[]);ingredient(d.kind,0,0,1.3)
    },reduced?0:dt*5)
  }
  function render(t,intro,end){
    const time=reduced?0:t;
    const {clock,wind,storm,hot,sleep,wake,rain,shoot,micio,held,final}=game.current;
    if(final||end){plaza(time,end,clock,shoot);return}
    const {target,charge,x,danger,ready}=game.forecast();
    skyScene(time,distance(clock),storm);
    if(micio)place(301,210+Math.cos(time*3)*12,.88,()=>helicopter(time));
    for(const h of houses)if(h.x>-101&&h.x<497)chimney(h,time,h===target&&ready,clock,h===target&&danger);
    if(hot){
      halo(124,211,137,gold,.57);
      if(!reduced)for(let i=0;i<20;i++){
        const d=(time*289+i*19)%188;
        star(180-d,235+9*Math.sin(d*.06+i),9-d*.041,i%2?gold:paper)
      }
    }
    // El arco se dibuja sobre el mapa actual del tejado. En vuelo el
    // escenario se desplaza exactamente la distancia anticipada por los puntos.
    if(clock<=parade-dropTime){
      const color=danger?'#ff7156':ready?'#8cffb5':paper;
      for(let j=1;j<=16;j++){
        const dt=dropTime*j/16,p=flight(dt,wind,charge);
        const size=held?4:3;
        oval(p.x+distance(clock+dt)-distance(clock),p.y,size,size,color,1.3,ink)
      }
      oval(x,roof,28,8,null,5,ink);oval(x,roof,28,8,null,3,color);
      if(held){
        box(28,281,129,12,ink,6,1,paper);
        box(31,284,123*charge,6,charge>=.34?gold:paper,3)
      }
    }
    const bob=4*Math.sin(time*3);
    place(96,208+bob,.69,()=>trineo(time,{sleep,wake,hot,streak:stats.streak}),-.055+bob*.014);
    if(sleep){
      title('Z z z',159,163+5*Math.sin(time*3),18);
      if(stats.taps)badge(stats.taps+' / 5',90,156,56)
    }
    if(rain<1.6){
      burst(157,171,rain/1.6,gold,116);
      place(154,178-(reduced?0:32*Math.sin(rain*2)),1.02,panettone,.15)
    }
    for(const d of drops)projectile(d,clock);
    snowing(time,wind,storm);
    badge(storm?'Ventisca':clock<14?'Chiaia':'El puerto',74,114,118);
    badge(Math.abs(wind)<1?'Sin viento':(wind<0?'← ':'→ ')+Math.round(Math.abs(wind))+' km/h',311,114,123,wind?'#c2fffa':'#ffedac');
    badge('★ '+stats.stars+'   ·   Racha '+stats.streak,99,560,170,hot?'#a1ffc0':'#ffebae')
  }
  const {start,fire,hold,cancel,secret,turbo,connect,step,hint}=game;
  return {
    duration,labels,finalSeconds:2.55,stats,render,start,fire,hold,cancel,secret,turbo,connect,step,hint,
    get turboLabel(){return game.turboLabel},
    get ready(){return game.ready},
    get guide(){return game.current.final||game.current.clock<5},
    get order(){return game.order},
    get actions(){return game.current.final?null:flavors},
    get action(){return stats.starWon?'¡Buon Natale!':'Encender la estrella'},
    score:()=>stats.points+' pts',
    get end(){
      if(stats.panettone&&stats.starWon)return '«Alguien tenía que hacer la masa»';
      if(stats.cats>=3)return '«Firmado con la pata. Miau»';
      return stats.starWon?'¡La última entrega es para ti!':'Rodolfo se ha comido la dirección'
    },
    result:()=>[game.ending(),stats.points+' pts · '+stats.score+(stats.score===1?' entrega':' entregas')+' · Mejor racha '+stats.best],
    poster(){skyScene(.8,0,false);place(153,260,1,()=>trineo(.5),-.13)}
  }
}
