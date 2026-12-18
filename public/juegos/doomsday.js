import {paper,red,gold,ease,clamp} from './arte.js';
import {portals,shuffled} from './reglas.js';
import {reparto} from './basilico.js';
import {efectos,tau} from './efectos.js';
import {universos,worlds} from './mundos.js';

const mint='#54ff9d',white='#ffffff',ink='#031822',colors=[gold,mint],names=['Sol','Luna'];
const lanes=[324,450],duel=43,duration=53;
const strikes=[45.6,48.6,51.6];

export function doomsday(a,reduced=false){
  const {c,sky,box,oval,line,path,star,place,ticket}=a;
  const {halo,tint,title,badge,burst,ring}=efectos(a,reduced);
  const {maestro,hero}=reparto(a,reduced);
  const {arena,vortex}=universos(a,reduced);
  const series=portals(),order=shuffled([0,1,2,3,4]);
  const stages=[[order[0],order[1]],[order[2],order[3]],[order[4],order[0]]];
  series.forEach((g,i)=>g.hazard=(i+order[0])%3);
  const spells=strikes.map(at=>({at,hit:false}));
  let phase=0,timer=0,score=0,combo=0,best=0,stamp=-2,changed=-2,cleared=false;
  let flight=0,shield=false,saved=false,rescues=0,ally=-3,powers=0,reflected=0;
  let sound=()=>{},lastBolt=-3,blast=-3,success=false,perfect=0,gain=0;
  const stage=()=>timer<15?0:timer<29?1:2;
  const running=()=>timer<duel;
  const next=()=>series.find(g=>!g.done);
  const incoming=()=>spells.find(b=>b.at+.35>timer);
  const opportunity=()=>{const b=incoming();return b&&!b.hit&&Math.abs(b.at-timer)<=.38};
  const heat=()=>Math.min(450,295+5*score+35*reflected+perfect*5);
  const win=()=>heat()>=450;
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
  function rider(t){
    const tint=colors[phase];
    for(const dir of [-1,1]){
      const x=dir*31;
      halo(x,25,33,tint,.8);
      path(dir===1?'M31 13L-33 25L31 36Z':'M-31 13L-95 25L-31 36Z',tint+'99',0)
    }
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
    place(-11,-42,1,()=>path('M0 0Q-26 -21 -52 -13L-88 -24L-77 -5L-92 6Q-68 -1 -48 14L-25 7L0 19Z',red),reduced?0:Math.sin(t*9)*.13);
    oval(-3,-59,24,24,'#f9ab6a',3);
    path('M-26 -45Q-37 -86 -4 -86Q20 -86 23 -65L-7 -64L-11 -45Z',tint,3);
    box(-6,-68,31,16,'#14283c',6,2.4);line(3,-62,19,-62,'#9bfff2',3);
    path('M-16 -87L-8 -78L-11 -72L5 -81L-1 -82L3 -90Z','#fffbea',1.8);
    box(-28,-65,11,16,red,5,2);
    path('M6 -47Q13 -42 17 -49',null,2.4)
  }

  function nextPhaseDiffers(){
    const n=next();
    return !!n&&n.phase!==phase
  }
  function fire(){
    if(running()){
      if(!next()||timer-changed<.11)return;
      phase=1-phase;changed=timer;sound('warp');
      return
    }
    const b=incoming();
    if(!b||b.hit||timer-blast<.5||timer-lastBolt<(success ? .93 : .52))return;
    lastBolt=timer;success=opportunity();
    if(success){
      const before=heat();
      b.hit=true;reflected++;
      if(Math.abs(b.at-timer)<.13)perfect++;
      gain=heat()-before;
      sound('super')
    }else sound('miss')
  }
  function step(dt,t){
    timer=t;
    flight+=(phase-flight)*(1-Math.exp(-22*dt));
    for(const g of series){
      if(g.at>timer)break;
      if(g.done)continue;
      g.done=true;stamp=t;saved=phase!==g.phase&&shield;
      cleared=g.phase===phase||saved;
      if(saved){shield=false;rescues++}
      if(cleared){
        score++;combo++;best=Math.max(combo,best);
        if(combo%3===0){
          ally=t;shield=true;powers++;sound('super')
        }else sound('hit')
      }else{combo=0;sound('miss')}
    }
    for(const b of spells)if(!b.hit&&!b.past&&t>=b.at+.35){
      b.past=true;blast=t;sound('miss')
    }
  }
  function hazard(n,t){
    halo(0,0,51,'#ff3159',.66);
    // Dientes de sierra, geoda y meteorito. La silueta siempre difiere de un ticket.
    oval(0,0,30,30,'#74143c',3,'#ff6881');
    place(0,0,1,()=>{
      for(let j=0;j<8;j++)place(0,0,1,()=>{
        path(n===0?'M-12 -26L8 -42L10 -25Z':n===1?'M-9 -26L0 -47L9 -26Z':'M-10 -25L-8 -36L7 -36L10 -25Z',
          j%2?'#ff3e42':'#ff964b',2.4,'#661530')
      },tau*j/8)
    },reduced?0:t*(n+1)*.92);
    oval(0,0,23,23,'#270e26',2,'#fe5875');
    path('M-10 -10L10 10M10 -10L-10 10',null,7,'#ff9286')
  }
  function drawGate(g,t){
    const x=83+(g.at-timer)*(155+g.at*1.25);
    if(x>446||g.done)return;
    const y=lanes[g.phase];
    const target=g===next();
    if(target&&phase!==g.phase){
      for(let k=112;k<x-37;k+=18)line(k,lanes[phase],k+8,lanes[phase],'#ff8591',3)
    }
    place(x,lanes[1-g.phase],.89,()=>hazard(g.hazard,t));
    place(x,y,1,()=>{
      halo(0,0,57,'#ffcc39',.81);
      ring(0,0,38,t*1.1,'#ffde6e',8);
      ticket(0,0,.72,reduced?-.1:-.12+Math.sin(t*5)*.11);
      star(22,-18,8,paper)
    })
  }
  function player(t,y){
    const impact=timer-stamp,switching=timer-changed;
    if(!reduced&&switching<.42){
      const k=switching/.42;
      place(83,lanes[1-phase],1,()=>{oval(0,0,20+53*k,38,null,6,colors[1-phase])},0,1-k);
      line(83,lanes[1-phase],83,y,colors[phase]+'94',9*(1-k))
    }
    if(shield){
      halo(83,y,85,mint,.48);
      ring(83,y,58,t*.67,mint,8)
    }
    const shake=!reduced&&!cleared&&impact<.36?Math.sin(impact*19)*.36:0;
    place(83,y+16,.78,()=>rider(t),shake+(reduced?0:(phase-flight)*.7-.035));
    if(!reduced&&impact<.65&&cleared){
      const p=ease(impact/.65);
      const x=83+90*Math.sin(p*Math.PI)-42*p,yy=y+(55-y)*p;
      halo(x,yy,37,gold,.75);
      ticket(x,yy,.44*(1-p),p*5)
    }
    if(impact<.8){
      burst(83,y,impact/.8,cleared?gold:'#ff5d43',79);
      if(timer-ally>.9)place(83,y-34-impact*29,1,()=>{
        title(saved?'¡ESCUDO!':cleared?'+1':'¡PUM!',0,0,19,cleared?gold:'#ffbba5')
      },0,1-impact)
    }
    if(timer-ally<1.17){
      const k=(timer-ally)/1.17;
      if(!reduced){
        const ax=-50+565*k,ay=275-88*Math.sin(k*3.1);
        line(ax-116,ay+35,ax,ay,'#fff68677',14);
        place(ax,ay,.74,()=>hero(t,powers%2,1),-.27+.65*k)
      }
      burst(190,191,k,white,130,21)
    }
  }
  function guardians(t,direct){
    const arrival=reduced?1:ease((timer-duel)/.92);
    const lunge=reduced||!success?0:Math.sin(Math.PI*clamp(direct/.76));
    for(let i=0;i<2;i++){
      const side=i?1:-1;
      const x=195+side*(135+147*(1-arrival)-33*lunge);
      const y=506+63*(1-arrival)-53*lunge;
      place(x,y,.76,()=>{
        if(i)c.scale(-1,1);
        hero(t,i,.36+lunge*.64)
      },side*(.56+.26*lunge));
      if(!success||direct>=.89)continue;
      // El fuego y el hielo se entrelazan desde los dos puños hasta la máscara.
      const k=ease(direct/.39);
      const color=i?'#61eaff':'#ffb638';
      place(0,0,1,()=>{
        let u=x-side*36,v=y-26;
        for(let j=1;j<=16;j++){
          const f=j/16;
          const nx=(x-side*36)*(1-f)+195*f+side*Math.sin(f*9)*23*k;
          const ny=(y-26)*(1-f)+(412-k*210)*f;
          line(u,v,nx,ny,color,11);line(u,v,nx,ny,white,3);
          u=nx;v=ny
        }
      },0,1-ease((direct-.38)/.51))
    }
  }
  function duelScene(t,end){
    const b=incoming(),hot=opportunity(),x=195,y=419;
    const p=end||reduced?1:clamp((timer-duel)/.6);
    place(0,0,1,()=>{
      box(0,0,390,760,tint(0,610,'#000d1b','#004439','#077849','#021324'));
      for(let i=0;i<36;i++){
        const d=(i*41+(reduced?0:t*76))%510;
        const u=Math.cos(i*2.4),v=Math.sin(i*2.4);
        line(x+d*u,268+d*v,x+u*(d+30),268+v*(d+30),i%3?'#44ff982e':'#c3ffbc5c',2)
      }
      vortex(x,209,111,t,1);
      const direct=timer-lastBolt;
      const recoil=!reduced&&success?Math.sin(Math.PI*clamp((direct-.28)/.51)):0;
      const vanish=reduced&&end?1:ease(end*1.7);
      place(x,218-16*recoil,.88*(1-.9*vanish),()=>maestro(t,b&&!b.hit?clamp(1.7-(b.at-timer)):0,success&&direct>.24&&direct<.84),
        reduced?0:Math.sin(3*t)*.042+recoil*.22+vanish*1.1,1-vanish);
      if(end)burst(195,218,end/.84,mint,215,42);
      if(!end){
        const number=spells.indexOf(b)+1;
        badge(number?'DUELO   ·   RAYO '+number+'/3':'DUELO FINAL',195,103,170,mint);
        guardians(t,direct)
      }
      if(b&&!b.hit&&!end&&timer-blast>.5&&(!success||direct>.93)){
        const u=clamp(1-(b.at-timer)/2.35);
        const yy=268+(y-268)*u;
        path('M195 256L173 294L191 291L169 335L185 329L195 416L208 330L227 336L205 292L223 296Z','#58ff9b40',0);
        halo(x,yy,58,mint);
        ring(x,yy,28,-t*1.4,mint,8);
        star(x,yy,22,white);
        const radius=54+(b.at-timer)*41;
        oval(x,y,54,54,'#031d28a3',4,hot?white:gold);
        oval(x,y,radius,radius,null,5,hot?mint:'#7aeaf9');
        title(hot?'¡YA!':'ESPERA',x,y+9,hot?30:17,hot?mint:gold);
        if(hot)halo(x,y,64,mint,.32)
      }
      if(success&&direct<.96&&!end){
        const k=reduced?1:clamp(direct/.36),yy=y-k*211;
        halo(x,yy,116,'#ffb126');
        burst(x,211,(direct-.26)/.67,gold,148,34);
        title(gain?'+'+gain+' °C':'¡450 °C!',195,424,32,gold)
      }
      if(timer-blast<.73)burst(x,y,(timer-blast)/.73,'#ff536b');
      furnace(t,end)
    },0,p)
  }
  function furnace(t,end){
    const k=reduced&&end?1:ease(end/1.26),cx=195,cy=573-k*160;
    place(cx,cy,.76+k*.64,()=>{
      halo(0,-37,137,'#fe9a27',.72);
      path('M-90 0Q-94 -104 0 -107Q94 -104 90 0Z',tint(-104,118,'#20e78a','#075245','#0d2028'),4,ink);
      path('M-65 0Q-65 -81 0 -81Q65 -81 65 0Z',ink,6,gold);
      for(let i=-1;i<=1;i++)place(i*27,-17,.92,()=>{
        path('M-19 18Q-28 -16 -2 -32L0 -14L13 -42Q32 -8 16 18Z','#ff522b',1.8);
        path('M-10 18L4 -17L11 18Z','#fff2bc',0)
      },Math.sin(t*7+i)*.15);
      box(-100,-3,200,16,'#042134',4,3,mint);
      title(Math.round(heat()+(450-heat())*k)+' °C',0,-14,25,white)
    });
    if(!end){
      const progress=clamp((heat()-295)/155);
      box(117,585,156,7,ink,3,1,mint);
      if(progress)box(119,587,152*progress,3,progress===1?mint:gold,2);
      return
    }
    if(k<1)for(let i=0;i<12;i++){
      const a=i*tau/12+end*3;
      ticket(cx+230*(1-k)*Math.cos(a),cy-27+350*(1-k)*Math.sin(a),.34*(1-k),a)
    }
    const open=reduced?1:ease((end-1.05)/.72);
    if(open>0)place(195,275,open,()=>{
      halo(0,0,178,mint,.73);ring(0,0,128,t*.4,mint,20);
      box(-132,-63,264,126,ink,12,4,gold);
      box(-124,-55,248,110,'#05302c',8,1,mint);
      title('IL FORNO',0,-24,14,gold);
      title('DOOMSDAY',0,10,32,mint);
      title('NAPOLI   ✦   450 °C',0,38,13,white);
      for(const d of [-1,1])star(112*d,0,11,gold)
    },-.06)
  }
  function render(t,intro,end){
    const time=reduced?0:t,ids=stages[stage()];
    if(intro){
      sky('#001424','#016040');
      vortex(195,300,163,time,1);
      const crack=ease((t-.75)/.7);
      place(195,292,1.35-.23*crack,()=>maestro(time,crack),-.045);
      if(crack<1)ticket(195,395,1.23*(1-crack),-.18);
      if(crack>0&&t<2.26){
        const split=ease((t-.75)/1.51);
        for(let i=0;i<8;i++){
          const a=tau*i/8;
          place(195+246*Math.cos(a)*split,395+167*Math.sin(a)*split,
            .94*crack*(1-split),()=>{
              path('M-20 -17L11 -17L3 -8L13 0L6 8L15 17H-20Z',gold,2.4,ink);
              line(-13,-10,-13,10,paper,3);star(0,-6,9,white)
            },a+t*4)
        }
      }
      burst(195,396,(t-.82)/1.2,gold,188,28);
      for(let i=0;i<2;i++)place(-115+ease((t-1.24-i*.26)/1.25)*(210+190*i),449+i*63,.93,
        ()=>hero(time,i,1),-.27);
      title('IL BASILICO',195,119,21,mint);
      return
    }
    if(timer>=duel+.62||end){duelScene(time,end);return}
    arena(time,ids,phase);
    const act=stage(),since=timer-[0,15,29][act];
    if(act>0&&since<.62&&!reduced){
      const r=ease(since/.62);
      oval(195,389,28+413*r,10+360*r,null,19*(1-r),mint+'88');
      oval(195,389,22+382*r,7+337*r,null,5*(1-r),white+'aa')
    }
    vortex(195,182,68,time);
    place(195,186+(reduced?0:4*Math.sin(time*3)),.55,()=>maestro(time,clamp(.7-((next()?.at??duel)-timer)),timer-ally<.65));
    badge('ACTO '+['I','II','III'][act],57,115,91,mint);
    badge(shield?'Escudo':combo+' en racha',322,115,112,shield?mint:gold);
    for(let i=0;i<3;i++)oval(308+i*14,139,4,4,combo%3>i?gold:ink,1.4,gold);
    for(let i=0;i<2;i++)symbol(i,24,lanes[i]-28,.49);
    for(const g of series)drawGate(g,time);
    player(time,lanes[0]+flight*126);
    const label=worlds[ids[phase]];
    badge(names[phase]+'  ·  '+label,195,545,212,colors[phase]);
    if(timer-ally<1.2)title((powers%2?'CENTELLA':'COMETA')+' · ESCUDO',195,259,17,mint);
    else if(since<1.15&&act>0)title('¡INCURSIÓN!',195,259,18,gold);
    if(timer>=duel)duelScene(time,end)
  }
  function hint(){
    if(!running()){
      if(timer-lastBolt<(success ? .93 : .52))return success?'¡Rayo devuelto!':'Aún no · Espera al aro';
      if(opportunity())return '¡Ahora! Devuelve el rayo';
      if(timer-blast<.62)return '¡Se escapó el rayo!';
      return incoming()?.hit||!incoming()?'Objetivo del horno · 450 °C':'Pulsa al unirse los aros'
    }
    if(!next())return '¡Prepara el contraataque!';
    if(timer<1.09)return 'Tres seguidos invocan a un héroe';
    if(timer-stamp<.46)return saved?'¡El escudo te ha salvado!':cleared?'Fragmento recuperado':'¡Impacto! Cambia de altura';
    return nextPhaseDiffers()?'Cambia a '+names[next().phase]+' · Busca el ticket':'Mantén '+names[phase]+' · No pulses'
  }
  return {
    duration,step,render,fire,hint,nextPhaseDiffers,finalSeconds:2.9,
    connect(emit){sound=emit},
    get action(){return running()?(phase?'Subir a Sol ↑':'Bajar a Luna ↓'):'Devolver rayo'},
    get ready(){return running()?nextPhaseDiffers():!!opportunity()&&timer-lastBolt>=.52},
    get stats(){return {score,combo,shield,rescues,powers,reflected,heat:heat(),stage:stage()}},
    intro:t=>t<1.6?'¡Il Basilico ha roto tu ticket!':'Recupera los trozos entre dos mundos',
    score:()=>score+' / '+series.length,
    get end(){return win()?'¡450 °C! Multiverso a salvo':'Los guardianes reavivan el horno'},
    result:()=>[win()?'Leyenda del multiverso':score>=10?'Guardián de Nápoles':'Piloto entre mundos',
      score+' fragmentos · Racha de '+best+' · '+reflected+'/3 rayos devueltos'],
    poster(){
      sky('#001725','#006049',370);
      vortex(198,248,144,.4,1);
      place(195,242,1.01,()=>maestro(.35,.76),-.055);
      place(81,309,.9,()=>hero(.7,0,1),-.31);
      place(326,337,.82,()=>{c.scale(-1,1);hero(.23,1,.6)},.26)
    }
  }
}
