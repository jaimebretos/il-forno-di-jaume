import {pick,clamp} from './arte.js';
import {dropTime,flight,shuffled} from './reglas.js';

export const parade=45, duration=53;
export const flavors=['pepper','basil'];
export const labels={pepper:'Diavola',basil:'Margherita'};
export const distance=t=>94*t+Math.max(0,t-14)*19+Math.max(0,t-30)*17;
const colors=['#9f3447','#177866','#30618e','#b66a40'];

// Las casas se colocan en el mundo. La trayectoria y las colisiones comparten
// el viento y el desplazamiento del trineo durante todo el vuelo.
export function ruta(){
  const sky=pick(['luna','aurora','temporal']),gust=pick([-1,1]),offset=Math.random()*6;
  const nap=pick([8,22,32]), escort=pick([15,29,37]);
  const houses=[],drops=[];
  const windAt=t=>t<8?0:(sky==='temporal'?33:24)*gust*Math.sin((t-8)*.72+offset)*clamp((t-8)/4);
  const sequence=['normal','normal','order','gold','ice','cat','smoke'];
  for(let i=0;i<4;i++)sequence.push(...shuffled(['order','net','cat','gold','ice','smoke']));
  for(let i=0,x=distance(dropTime)+flight(dropTime,0).x;x<distance(parade-.25)+124;i++,x+=174+Math.random()*22){
    const type=sequence[i];
    houses.push({world:x,x,index:i,type,color:pick(colors),ice:type==='ice',cat:type==='cat',
      special:type==='gold',net:type==='net',snowman:i%4===0,pine:i%4===3,
      request:['order','gold'].includes(type)?pick(flavors):null,pending:0})
  }
  const stats={score:0,perfect:0,streak:0,best:0,points:0,stars:0,cats:0,mistakes:0,
    starWon:false,shots:0,panettone:false,taps:0,turbos:0,ice:0,interceptions:0};
  let t=0,next=0,held=null,hotUntil=0,refill=0,rain=-5,wake=0,shoot=-2,response='',until=0,sound=()=>{};
  const final=()=>t>=parade;
  const starX=()=>195+143*Math.cos((t-parade)*1.57);
  const radius=()=>46+Math.min(5,stats.stars)*6;
  const canCatch=()=>!stats.starWon&&t>parade+.5&&Math.abs(starX()-195)<=radius();
  const sleeping=()=>t>=nap&&t<nap+7&&!stats.panettone;
  const micio=()=>t>=escort&&t<escort+5;
  const hot=()=>t<hotUntil;
  const power=()=>held?clamp((t-held.at-.1)/.58):0;
  const range=h=>(h.ice?56:h.cat?48:37)+(hot()?28:micio()?15:0);
  // El humo se despeja en el centro de la ventana de alcance de un toque corto.
  const smoke=h=>h.type==='smoke'&&!h.hit&&Math.cos((h.x-aim(0))*Math.PI/58)<0;
  const aim=p=>flight(dropTime,windAt(t),p).x+distance(t+dropTime)-distance(t);
  const full=h=>h.hit||h.pending>=(h.ice?2:1);
  function forecast(){
    const charge=power(),x=aim(charge);
    const target=houses.find(h=>!full(h)&&Math.abs(h.x-x)<=range(h));
    const danger=target&&!hot()&&(smoke(target)?'smoke':target.net&&charge<.34?'net':null);
    const ready=!!target&&!danger&&t>=next&&t<=parade-dropTime;
    return {target,charge,x,danger,ready}
  }
  function message(msg,sec=.85){response=msg;until=t+sec}
  function hold(kind){if(!final()&&!held)held={at:t,kind}}
  function cancel(){held=null}
  function fire(kind){
    if(final()){
      if(stats.starWon||t<parade+.45||(!canCatch()&&t-shoot<.46))return;
      shoot=t;stats.shots++;
      if(canCatch()){stats.starWon=true;sound('super')}else sound('miss');
      return
    }
    const {target,charge,danger}=forecast();
    const flavor=held?.kind||kind||flavors[0];
    cancel();
    if(t<next||t>parade-dropTime)return;
    const h=target&&!danger?target:null;
    if(h)h.pending++;
    drops.push({start:t,time:dropTime,h,kind:flavor,wind:windAt(t),charge,magic:hot(),danger});
    next=t+(h?.ice ? .09 : hot() ? .15 : .24);
    sound('launch')
  }
  function turbo(){
    cancel();
    if(final()||t<refill||t>parade-dropTime)return;
    stats.turbos++;hotUntil=t+3;refill=t+11;
    message('¡Turbo! Atraviesa hielo y humo',1.45);sound('warp')
  }
  function secret(x=85,y=194){
    if(!sleeping()||Math.abs(x-85)>49||Math.abs(y-196)>58)return false;
    stats.taps++;sound('soft');
    if(stats.taps===5){
      stats.panettone=true;rain=t;wake=t+1.6;
      message('¡Ho, ho, Forno! Panettone dorado',2.4);sound('super');
      for(const h of houses)if(!h.hit&&h.x>25&&h.x<411&&!h.pending){
        h.pending++;
        drops.push({start:t,time:.44+.24*h.x/411,h,kind:h.request||pick(flavors),magic:true,rain:true})
      }
    }
    return true
  }
  function land(d){
    const h=d.h;
    if(!h){
      stats.streak=0;stats.mistakes++;sound('miss');
      if(d.danger==='net')stats.interceptions++;
      message(d.danger==='net'?'¡Ciro la atrapó! Carga el tiro':d.danger?'¡Espera a que se vaya el humo!':'¡Por poco!');
      return
    }
    h.pending--;
    if(h.hit)return;
    if(h.ice){
      h.ice=false;h.crack=t;stats.ice++;
      if(!d.magic){message(h.pending?'¡Hielo roto!':'¡Otra pizza para el hielo!');sound('soft');return}
    }
    h.hit=t;stats.score++;
    h.bonus=!h.request||h.request===d.kind||d.magic;
    if(!h.bonus){
      stats.streak=0;message('Pedido cambiado · Fin de la racha');sound('soft');return
    }
    const trick=h.cat&&!d.magicBounce&&!d.rain;
    stats.perfect++;stats.streak++;stats.best=Math.max(stats.streak,stats.best);
    if(h.special)stats.stars++;
    h.points=(h.special?200:100)*(trick?3:d.magic&&!d.magicBounce?2:1);
    stats.points+=h.points;
    if(trick){
      stats.cats++;h.leap=t;
      const to=houses[h.index+1];
      if(to&&!to.hit&&!to.pending&&t<parade-.55){
        to.pending++;
        drops.push({start:t,time:.53,h:to,from:h,kind:d.kind,magic:true,magicBounce:true})
      }
      message('¡Rebote gatuno ×3!');sound('super')
    }else if(stats.streak%3===0){
      wake=t+.72;refill=t;
      message('¡Racha de '+stats.streak+'! Turbo listo');sound('super')
    }else{
      sound('hit');
      if(!d.rain&&!d.magicBounce)message(h.special?'¡Estrella de Navidad!':'¡Buon Natale!',.5)
    }
  }
  function step(dt,elapsed){
    t=elapsed;
    if(final())cancel();
    for(const h of houses)h.x=h.world-distance(t);
    for(let i=drops.length-1;i>=0;i--){
      const d=drops[i];
      if(t-d.start+1e-8>=d.time){drops.splice(i,1);land(d)}
    }
    for(const h of houses)if(!h.hit&&!h.pending&&!h.closed&&h.x<60){h.closed=true;stats.streak=0}
    return stats.starWon&&t-shoot>=1.55
  }
  function hint(){
    if(final()){
      if(stats.starWon)return '¡Deseo concedido!';
      if(!canCatch()&&t-shoot<.44)return 'Otro intento · Sigue la estrella';
      return canCatch()?'¡Ahora! Enciende la plaza':'Pulsa al entrar en el círculo'
    }
    if(t>parade-dropTime)return 'Última parada · Piazza del Plebiscito';
    if(t-rain<1.6)return '¡Ho, ho, Forno! Panettone dorado';
    const {target,danger,ready}=forecast();
    const h=target||houses.find(h=>!full(h)&&h.x>aim(0)-range(h));
    if(!h)return 'Rumbo a la plaza';
    if(t<1.35&&!held)return 'Toca una pizza al ver la flecha';
    if(h.index<3&&ready)return '¡Ahora! '+(h.request?labels[h.request]:'Cualquier pizza');
    if(t<3.6&&!held)return 'Mantén para apuntar y suelta';
    if(danger==='smoke')return 'Espera a que se disipe el humo';
    if(held&&ready)return '¡Suelta!';
    if(h.net&&!hot())return danger==='net'&&t>=refill?'¡La red! Usa el turbo':'Ciro tiene red · Carga el tiro';
    if(h.ice&&!hot())return h.pending?'¡Lanza la segunda!':'Hielo · Dos toques rápidos';
    if(t<until)return response;
    if(hot())return '¡Turbo! Vale cualquier pizza';
    if(h.cat)return 'Apunta al gato para rebotar ×3';
    if(h.special)return '¡Una estrella para la plaza!';
    if(sleeping())return '¿Se ha dormido Papá Noel?';
    if(micio())return '¡Micio amplía tu puntería!';
    if(!stats.turbos&&t>8)return 'Desliza hacia abajo para el turbo';
    return h.request?'Busca el ingrediente del pedido':'Mantén para lanzar más lejos'
  }
  function ending(){
    if(stats.panettone&&stats.starWon)return 'Jaume salva la Nochebuena';
    if(stats.cats>=3)return 'Tregua navideña';
    if(stats.starWon)return 'Navidad salvada';
    return 'Reparto con turbulencias'
  }
  return {
    houses,drops,sky,stats,forecast,smoke,hold,cancel,fire,turbo,step,hint,secret,starX,canCatch,radius,ending,
    start(){fire('basil')},connect(fn){sound=fn},
    get ready(){return final()?canCatch():forecast().ready},
    get order(){return !final()&&!hot()?forecast().target?.request:null},
    get turboLabel(){return hot()?'×2 · '+Math.ceil(hotUntil-t)+' s':refill>t?'Turbo · '+Math.ceil(refill-t)+' s':'↓ Turbo Reno'},
    get current(){return {clock:t,wind:windAt(t),storm:t>=14&&t<30,hot:hot(),sleep:sleeping(),
      wake:t<wake,rain:t-rain,shoot,micio:micio(),held:held?.kind,final:final()}}
  }
}
