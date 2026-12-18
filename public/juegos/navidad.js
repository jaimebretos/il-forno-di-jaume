import {ink,paper,red,gold,green,pick,ease,clamp} from './arte.js';
import {dropTime,roof,flight,landingError} from './reglas.js';
import {efectos} from './efectos.js';
import {nochebuena} from './nochebuena.js';

const parade=45,duration=53;
const toppings=['tomato','basil'];
const names={tomato:'Tomate',basil:'Albahaca'};
const colors=['#9f3447','#177866','#30618e','#b66a40'];
// Calcular la distancia antes y después del vuelo mantiene la guía sincronizada
// en los cambios de velocidad. El viento de cada pizza se fija al lanzarla.
function distance(t){return 93*t+Math.max(0,t-14)*21+Math.max(0,t-30)*17}

export function navidad(a,reduced=false){
  const {box,oval,line,path,star,place,text,face,pizza,ticket,ingredient}=a;
  const {tree,gift,skyScene,snowing,fairy}=nochebuena(a,reduced);
  const {spark,halo,burst,tint,title,badge}=efectos(a,reduced);
  const houses=[],gust=pick([-1,1]),offset=Math.random()*5;
  let drops=[],cool=0,score=0,streak=0,stars=0,best=0,perfect=0,clock=0,until=0,response='',target;
  let wind=0,glow=-1,mistakes=0,catSaves=0,shots=0,starWon=false,shoot=-2,sound=()=>{};
  const final=()=>clock>=parade;
  const starX=()=>195+143*Math.cos((clock-parade)*1.57);
  const canCatch=()=>!starWon&&clock>parade+.5&&Math.abs(starX()-195)<52;
  const width=()=>clock<glow?48:32;
  for(let i=0,x=378;x<distance(parade)+162;i++,x+=157+Math.random()*40){
    houses.push({world:x,x,color:pick(colors),special:i%4===2,cat:i%5===1,
      snowman:i%4===0,pine:i%4===3,smoke:Math.random()<.42,
      request:i<2?null:pick(toppings)})
  }
  function message(msg,seconds=.65){response=msg;until=clock+seconds}
  function fire(id){
    if(final()){
      if(starWon||clock<parade+.45||(!canCatch()&&clock-shoot<.46))return;
      shoot=clock;shots++;
      if(canCatch()){
        starWon=true;sound('super')
      }else sound('miss');
      return
    }
    if(cool>0||target?.sent||clock>parade-dropTime)return;
    if(target)target.sent=true;
    const kind=toppings.includes(id)?id:'tomato';
    drops.push({start:clock,t:0,wind,kind,width:width(),magic:clock<glow});
    cool=.44;sound('launch')
  }
  function land(d){
    const x=flight(dropTime,d.wind).x+distance(d.start+dropTime);
    const h=houses.find(h=>Math.abs(h.world-x)<=d.width+(h.cat?28:0));
    if(!h){
      streak=0;mistakes++;message('¡Por poco! Busca la flecha');sound('miss');return
    }
    d.done=true;
    if(h.hit)return;
    h.saved=Math.abs(h.world-x)>d.width;
    if(h.saved)catSaves++;
    h.hit=clock;score++;
    h.bonus=!h.request||h.request===d.kind||d.magic;
    if(h.bonus){
      perfect++;streak++;best=Math.max(streak,best);
      if(h.special)stars++;
      if(streak%3===0&&clock>=glow){
        glow=clock+4.4;message('¡Magia! Vale cualquier pizza',1.25);sound('super')
      }else{
        sound('hit');message(h.saved?'¡El gato la ha salvado!':h.special?'¡Estrella de Navidad!':streak>1?'¡Racha de '+streak+'!':'¡Buon Natale!')
      }
    }else{
      streak=0;message('Entrega hecha · Revisa el pedido');sound('soft')
    }
  }
  function step(dt,t){
    clock=t;cool=Math.max(0,cool-dt);
    if(final()&&!drops.length)return starWon&&t-shoot>=1.55;
    wind=t<14?0:t<30?gust*(32+Math.sin(offset+t*.53)*9):36*Math.sin(offset+t*.63);
    const speed=(distance(t+dropTime)-distance(t))/dropTime;
    for(const h of houses)h.x=h.world-distance(t);
    target=t<=parade-dropTime&&houses.find(h=>!h.hit&&Math.abs(landingError(h,wind,speed))<=width());
    for(const d of drops){
      const previous=d.t;d.t=t-d.start;
      if(previous<dropTime&&d.t>=dropTime)land(d)
    }
    drops=drops.filter(d=>!d.done&&d.t<1.38);
    for(const h of houses)if(!h.hit&&!h.closed&&h.x<68){
      h.closed=true;streak=0
    }
  }
  function sleigh(t){
    // Carga de regalos, riendas y patas con fases opuestas.
    if(!reduced)for(let i=0;i<16;i++){
      const d=(t*128+i*43)%174;
      star(-54-d,17+12*Math.sin(d*.06+i),7-d*.037,i%2?gold:paper)
    }
    gift(-59,0,.68,'#24755a');gift(-53,-24,.49,'#b52541');
    line(12,2,69,-4,ink,4);line(12,2,69,-4,gold,2);
    place(85,-4+Math.sin(6*t)*3,1,()=>{
      for(const dir of [-1,1]){
        const u=dir*13;
        line(u,5,u+dir*11,15+Math.sin(t*9)*dir*6,ink,9);
        line(u,5,u+dir*11,15+Math.sin(t*9)*dir*6,'#ac6337',4)
      }
      oval(0,0,25,14,'#bb703c',3);oval(-23,-6,6,4,paper,2);
      path('M2 -9L10 9',null,6,red);oval(8,6,4,4,gold,1);
      path('M12 -19L4 -39L4 -48M4 -39L-5 -43M20 -23L19 -46L25 -51M19 -41L14 -47',null,5);
      oval(20,-19,16,15,'#c98048',3);oval(27,-14,13,9,'#ffdea2',2);
      oval(22,-23,2.7,3.8,ink);oval(39,-17,9,9,'#ff624344');oval(39,-17,5,5,'#fe432b',2);
      oval(38,-19,1.5,1.5,paper)
    });
    place(-11,-28,1,()=>{
      oval(-37,18,23,26,green,3);
      path('M-42 -2L-51 -15L-29 -14L-36 0Z',green);
      box(-20,11,45,36,red,13,3);
      oval(0,-2,26,26,'#ffc091',3);
      path('M-26 -5Q-35 22 -12 23Q0 41 13 22Q32 21 27 -6L16 3L0 0L-16 4Z',paper,2.4);
      face(0,-7,Math.sin(t*3)>.94);
      oval(0,-1,6,4,'#ef8964',1.8);
      path('M-25 -22Q-16 -57 34 -35L43 -22Q24 -35 24 -19Z',red);
      box(-29,-25,58,11,paper,5,2.4);oval(42,-22,8,8,white,2.5);
      place(25,21,1,()=>{line(0,0,13,-13,ink,15);line(0,0,13,-13,red,9);oval(14,-15,8,8,green,2)},Math.sin(t*5)*.24)
    });
    path('M-51 26L-47 38M17 25L21 38M-64 39H28Q47 39 40 29',null,5,gold);
    path('M-76 -4L14 -1Q36 0 34 -14Q53 -9 36 11L23 27H-53Z',tint(-9,38,'#ff6252','#dd1e30','#920d34'),3.4);
    line(-71,1,31,5,gold,5);star(-14,14,10,gold);
    for(let j=0;j<3;j++){box(-62,4-j*8,34,8,'#e7ab62',2,1.8);line(-53,7-j*8,-38,7-j*8,red,2)}
  }
  const white='#fff';
  function chimney(h,t,lit){
    place(h.x,roof,1,()=>{
      if(h.pine)tree(-79,182,.76,t,h.hit?4:2);
      if(h.smoke&&!lit&&!h.hit)for(let i=0;i<5;i++){
        const age=((reduced?0:t)+i*.35)%1.75;
        oval(9+age*26,-16-age*56,6+age*7,8+age*7,'#ebdfee59')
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
      if(h.cat){
        const leap=h.saved&&!reduced?Math.sin(Math.PI*clamp((clock-h.hit)/.54)):0;
        place(48-16*leap,47-64*leap,1,()=>{
          path('M9 10Q29 13 22 -6',null,7,'#162236');
          path('M-16 16L-17 -18L-6 -11L6 -11L16 -19L16 16Z','#263548',2);
          for(const d of [-1,1]){
            oval(7*d,-3,3,4,gold);
            oval(7*d,-3,1,3,ink);
            oval(11*d,15-20*leap,5,4,paper,1.5)
          }
          path('M-3 1L0 4L3 1Z','#ff9c9b',1);
          if(leap)star(8,-22,13*leap,paper)
        },-.21*leap)
      }
      box(-24,0,48,66,h.special?'#06765b':'#c75238',2,3);
      for(let j=1;j<=3;j++){line(-22,j*15,23,j*15,'#ffb074',2);line(j%2?-8:8,j*15,j%2?-8:8,j*15+14,'#ffb074',2)}
      if(lit)halo(0,-8,73,'#83ff8d',.94);
      box(-37,-6,74,18,lit?'#4edf78':white,8,3);
      oval(0,0,29,6,'#472524',2);
      if(h.hit){
        const age=clock-h.hit;
        halo(0,-21,48,gold);
        burst(0,-24,age/.78,gold,87);
        spark(0,-30,20,gold);
        if(age<1)place(0,-63-17*clamp(age),1,()=>title(h.saved?'¡Miau!':h.bonus?'¡Perfecta!':'+1',0,0,18,white,110),0,1-ease((age-.6)/.4))
      }else if(h.sent){
        star(0,-29,13,paper)
      }else if(!h.closed){
        const y=-73+(reduced?0:Math.sin(4*t+h.world)*3);
        if(h.special){halo(0,y,61,gold);star(-36,y,11,gold);star(36,y,11,gold)}
        oval(0,y,29,29,h.special?'#fff1af':'#fff9ea',4,ink);
        if(h.request)ingredient(h.request,0,y,.86);
        else pizza(0,y,.44);
        if(h.special)spark(23,y-21,11);
        if(lit){
          oval(0,y,33,33,null,4,'#67ff92');
          path('M-13 -33L0 -20L13 -33',null,10,ink);
          path('M-13 -33L0 -20L13 -33',null,6,'#82ff9b')
        }
      }
    })
  }

  function plaza(t,end){
    const dt=clock-parade,lit=starWon||end>0;
    const arrive=reduced?1:ease(dt/.64);
    const show=reduced&&end?1:ease(end/.91);
    const age=starWon?clock-shoot+end:end;
    const power=reduced?1:ease(age/.95);
    // La cámara frena en la plaza. Cada fotograma cubre el anterior.
    skyScene(t,distance(parade)+200*arrive,false);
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
        const x=starX();
        line(47,286,343,286,'#ffeeb97f',2);
        oval(195,286,51,51,'#09162eaa',3,canCatch()?'#9affac':'#ffce61');
        spark(195,286,24,'#1d3e64');
        if(!reduced)for(let i=1;i<=9;i++){
          star(195+143*Math.cos((dt-i*.05)*1.57),286,13-i,paper)
        }
        halo(x,286,56,gold);spark(x,286,29);
        place(105+95*arrive,214-49*arrive,.98-.13*arrive,()=>sleigh(t));
        if(clock-shoot<.38)line(195,512,x,286,'#fffae7',4)
      }else{
        for(let i=0;i<5;i++)burst(48+i*73,171+i%2*71,(age-i*.18)%1.3,lightsFor(i),98,29);
        if(!end)title('¡NÁPOLES BRILLA!',195,153,26,gold)
      }
      snowing(t,8)
    });
    if(end){
      place(195,406,1.18*show,()=>{
        const open=reduced?1:ease((end-.72)/.66);
        halo(0,-24,160,gold);
        box(-94,-45,188,119,'#f8cb7c',9,4);
        pizza(0,14,1.02);
        box(-96,-47-105*open,192,119,'#a51630',8,4);
        box(-88,-39-105*open,176,103,'#b4172e',6,2,gold);
        text('IL FORNO',0,1-105*open,20,paper);
        if(!open)box(-96,15,192,14,gold);
        place(0,22-53*open,1.55*open,()=>ticket(0,0,1,-.12));
        if(open)title('Buon Natale',0,95,24,paper,170,'#8e1732');
        for(const dir of [-1,1])star(dir*66,-74,12,gold)
      },(1-show)*.36)
    }
  }
  function lightsFor(i){return [gold,'#ff5971','#60ffc5'][i%3]}
  function render(t,intro,end){
    const time=reduced?0:t;
    if(final()||end){
      plaza(time,end);return
    }
    const storm=clock>=14&&clock<30,magic=clock<glow;
    skyScene(time,distance(clock),storm);
    if(intro){
      path('M-3 513Q90 477 204 504T395 497V768H-3Z',tint(487,244,'#fff9e7','#86b2cd','#224870'),0);
      tree(74,552,1.45,time,4);
      tree(347,540,1.1,time,4);
      const u=ease(t/1.94);
      place(-151+303*u,182+Math.sin(u*3.1)*105,1.35,()=>sleigh(time),.26-.44*u);
      const drop=ease((t-1.6)/1.3);
      place(180,266+127*drop,1.25*drop,()=>{
        halo(0,0,80,gold);ticket(0,0,1.25,.25-drop*.45)
      });
      gift(50,583,1.38);gift(103,590,1,green);
      snowing(time,6);
      return
    }
    for(const h of houses)if(h.x>-130&&h.x<574)chimney(h,time,h===target);
    if(magic){
      halo(105,220,123,gold,.62);
      for(let i=0;i<11;i++){
        const angle=i*.571+time*2;
        star(112+115*Math.cos(angle),210+64*Math.sin(angle),6+i%4,gold)
      }
    }
    if(!target?.sent&&clock<=parade-dropTime){
      for(let j=1;j<=13;j++){
        const {x,y}=flight(dropTime*j/13,wind);
        oval(x,y,target?3.7:2.7,target?3.7:2.7,target?'#8cffb5':paper,1.3,ink)
      }
      const x=flight(dropTime,wind).x;
      oval(x,roof,width()*.83,6,null,3,target?'#64ffa4':paper)
    }
    for(const d of drops){
      const p=flight(d.t,d.wind);
      place(p.x,p.y,.56,()=>{
        halo(0,0,75,d.magic?gold:'#fff1cd',.64);
        pizza(0,0,1,[]);ingredient(d.kind,0,0,1.18)
      },reduced?0:d.t*6)
    }
    const bob=reduced?0:4*Math.sin(time*3);
    place(105,214+bob,1.07,()=>sleigh(time),-.05+bob*.014);
    snowing(time,wind,storm);
    badge(storm?'Ventisca':clock<14?'Chiaia':'El puerto',74,119,118);
    badge(magic?'★ Magia':wind===0?'Sin viento':(wind<0?'← ':'→ ')+Math.round(Math.abs(wind))+' km/h',311,119,123,wind?'#c2fffa':'#ffedac');
    badge('★ '+stars+'   ·   Racha '+streak,195,565,178,magic?'#a1ffc0':'#ffebae')
  }
  function hint(){
    if(final()){
      if(starWon)return '¡Deseo concedido!';
      if(!canCatch()&&clock-shoot<.44)return 'Otro intento · Sigue la estrella';
      return canCatch()?'¡Ahora! Enciende la plaza':'Pulsa al entrar en el círculo'
    }
    if(target?.sent)return '¡Pizza en camino!';
    if(target)return '¡Ahora! '+(target.request&&clock>=glow?names[target.request]:'Cualquier pizza');
    if(clock<until)return response;
    if(clock>parade-dropTime)return 'Última parada · Piazza del Plebiscito';
    if(clock<3.6)return 'Lanza cuando veas la flecha';
    if(clock<glow)return '¡Magia! Vale cualquier pizza';
    if(streak%3===2)return '¡Una perfecta más para la magia!';
    return clock>=14&&clock<30?'¡Cuidado con el viento!':'Fíjate en el ingrediente'
  }
  return {
    duration,fire,step,render,hint,finalSeconds:2.65,
    connect(emit){sound=emit},
    get ready(){return final()?canCatch():!!target&&!target.sent},
    get order(){return !final()&&target&&clock>=glow?target.request:null},
    get actions(){return final()?null:toppings},
    get action(){return starWon?'¡Buon Natale!':'Encender la estrella'},
    get stats(){return {score,perfect,stars,best,starWon,shots,catSaves,mistakes,streak}},
    intro:t=>t<1.6?'Nochebuena en Nápoles':'¡La plaza se ha quedado sin luz!',
    score:()=>score+(score===1?' entrega':' entregas'),
    get end(){return starWon?'La última caja es para ti':'Babbo Natale trae la última caja'},
    result:()=>[perfect>=14&&starWon?'Estrella de Nápoles':perfect>=8?'As de los tejados':'Ayudante de Babbo Natale',
      (score?perfect+' de '+score+' perfectas · Racha de '+best+' · '+stars+' ★':'Babbo Natale terminó el reparto')+(starWon?' · Plaza encendida':'')],
    poster(){
      skyScene(.8,0,false);tree(340,438,.87,.3,4);tree(32,423,.71,.3,3);
      place(153,238,1.35,()=>sleigh(.5),-.13);
      gift(76,360,.94);gift(122,353,.81,green);
      place(192,328,.68,()=>pizza(0,0),.35);
      fairy(-5,96,400,29,.48,18);
      for(let i=0;i<48;i++)star(i*79%390,90+i*61%292,1.5+i%4,white)
    }
  }
}
