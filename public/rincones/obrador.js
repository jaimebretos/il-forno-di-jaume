// El traslado se prepara mientras llega el camión. Si no carga, queda la celda.
let pelicula;
function preparar(){
  return pelicula??=import('./persecucion.js').catch(()=>{pelicula=null;return null;});
}
// La misma cara en el obrador, en la Brigada y tras los barrotes.
import { jaume } from '/secreto/reparto.js?v=obrador';
import { portada } from '/secreto/calabozo.js';

const scene = document.querySelector('#obrador-escena');
const node = selector => scene.querySelector(selector);
const dough = node('.masa'), oven = node('.piedra'), message = node('.obrador-aviso');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const repeat = (size, fn) => Array.from({length:size}, (_,i) => fn(i)).join('');

const helmet = `  <rect x="-33" y="-116" width="66" height="66" rx="26" fill="#ffbc82"/>
  <path d="M-34-91q1-38 34-38 34 0 34 38Z" fill="#ed442a"/>
  <rect x="-42" y="-98" width="84" height="12" rx="5" fill="#ffb434"/>
  <path d="M-10-113 0-117l10 4v13L0-95l-10-5Z" fill="#fff095" stroke-width="3"/>
  <path d="M-14-76v4m26-4v4" stroke-width="8"/>
  <path d="m-23-83 12 4m34-4-12 4m-18 17q8-5 14 0" stroke-width="4"/>`;
const fireman = `
  <path d="M-32 0v-53q32-20 64 0V0Z" fill="#294461"/>
  <path d="M-32-14h64m-34-45v54" stroke="#fcdc47" stroke-width="8"/>
  <path d="M-27 4h16m23 0h17" stroke-width="15"/>
${helmet}`;

const art = `<svg class="obrador-arte" viewBox="0 0 720 510" aria-hidden="true" fill="none" stroke="#301c18" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round">
 <defs>
  <g id="obr-pizza">
   <ellipse rx="116" ry="38" fill="#d77d32"/>
   <ellipse cy="-9" rx="116" ry="36" fill="#ffc05a"/>
   <ellipse cy="-9" rx="98" ry="26" fill="#e33c20" stroke-width="4"/>
   <path d="M-75-7l19-5m14 13 23 3m-14-29 34-1M17 3l14 1m5-18 14-4m13 13 11-2" stroke="#fff1cd" stroke-width="13"/>
   <path d="M-6-10Q-8-28-28-22-25-10-6-10-4-24 13-21Q13-6-6-10Z" fill="#63af45" stroke-width="3.5"/>
   <path d="M-95 6h2m21-39h2m24 52h4m49 3h7m34-54h3m13 48h4m34-17h1" stroke="#98411d" stroke-width="6"/>
  </g>
  <g id="obr-hand" stroke-width="5">
   <path d="M-22-11Q-29 8-20 20q4 7 11 2 6 8 13 1 11 6 15-6l3-12q12 11 15-1 0-12-17-21-19-9-42 6Z" fill="#ffbc82"/>
   <path d="M-9 22v-9M4 23V12" stroke-width="3.5"/>
  </g>
  <g id="obr-star"><path d="M0-19Q3-2 17 0Q1 2 0 19Q-2 2-17 0-2-2 0-19Z" fill="#fff48f" stroke-width="3.5"/></g>
  <g id="obr-wheel"><circle r="30" fill="#433343"/><circle r="16" fill="#bbb7af"/><path d="M-9 0H9M0-9V9" stroke-width="5"/></g>
 </defs>
 <g class="cocida">
   <use href="#obr-pizza" transform="translate(158 310) scale(.76 .55)"/>
   <path d="M110 279q-12-11 0-21t0-17m41 28q-12-11 0-21t0-17m44 40q-12-11 0-21" stroke="#fff0b4" class="vapor"/>
 </g>
 <g class="served">
   <ellipse cx="241" cy="462" rx="92" ry="30" fill="#ffebbc"/>
   <use href="#obr-pizza" transform="translate(241 452) scale(.73 .70)"/>
 </g>
 <g class="cook">
   <path d="M390 409v-36q0-95 106-95 103 0 103 95v36Z" fill="#fff8dc"/>
   <path d="M424 409v-88l21-18 11 49h80l9-50 19 18v89Z" fill="#d43d22"/>
   <path d="M459 372h74v36h-74Z" fill="#b92b20"/>
   <path d="M477 289l-18 14q38 34 75 0l-18-14Z" fill="#ffad70"/>
   <path d="M451 295q39 32 91 0l-14 27-29 5 15 16-10 5-11-18-12 18-11-8 16-15-26-5Z" fill="#5a9449" stroke-width="4"/>
 </g>
 <g class="face-rig" stroke="#28161d" stroke-width="5.4" fill="#ffbc82">
   ${jaume}
   <g class="flour" fill="#fff9dc" stroke="none">
     <path d="M47 47Q57 5 102 18q22-20 56-3 40 10 25 48l-8 15q-13 9-11-15-27 2-29-8-21-1-45-21-13 11-26 8l-9 22Z"/>
     <path d="M60 119h13m67 21h7m15-22h3M99 62h11" stroke="#fff9dc" stroke-width="8"/>
   </g>
   <g class="panic" stroke-width="4" fill="#94e9ff"><path d="M196 58q-20 28 0 29 20 0 0-29Z"/><ellipse cx="114" cy="139" rx="10" ry="7" fill="#56231c"/></g>
 </g>
 <g class="disco">
   <ellipse rx="110" ry="35" fill="#eaa457"/>
   <ellipse cy="-9" rx="110" ry="33" fill="#ffdc90"/>
   <path d="M-88-13Q-67-35-9-31" stroke="#fff3c7" stroke-width="9"/>
   <path d="M-47 4Q18 19 72-5" stroke="#edb665" stroke-width="5"/>
   <path d="M-24-14h1m33 9h2m39-17h1M-68-5h1" stroke="#c57a35" stroke-width="5"/>
 </g>
 <g class="peel">
   <path d="M45 2 334 65" stroke-width="24"/><path d="M45 2 334 65" stroke="#b8773d" stroke-width="13"/>
   <path d="M-125 2q2-36 110-38Q54-36 118-10l26 27-29 24Q-81 73-125 2Z" fill="#f3bd71"/>
   <path d="M-68 32h55m44 4h42" stroke="#b66931" stroke-width="4"/>
   <use href="#obr-pizza" y="-7"/>
 </g>
 ${repeat(2,i=>`<g class="arm-${i}">
   <path class="sleeve-edge" stroke-width="58"/>
   <path class="sleeve" stroke-width="47" stroke="#fff5da"/>
   <g class="wrist"><rect width="51" height="19" x="-25" y="-31" rx="8" fill="#f5dca9" stroke-width="4"/><use href="#obr-hand"/></g>
 </g>`)}
 <g class="air">
   <path d="M-113 5C-113-40 92-47 113-7Q129 20 49 29C-32 41-109 29-113 5Z" fill="#ffdf91"/>
   <path d="M-89-6Q-53-27 28-23" stroke="#fff7d2" stroke-width="9"/>
   <path d="M-74 11Q18 33 91 1" stroke="#e89844" stroke-width="5"/>
 </g>
 <g class="dust" fill="#fff7dc" stroke="none">${repeat(22,()=>'<circle/>')}</g>
 <g class="shine"><use href="#obr-star" x="170" y="406"/><use href="#obr-star" x="277" y="393"/><use href="#obr-star" x="315" y="424"/></g>
 <g class="accident">
   <g class="embers">
     <path d="M57 324v-65q0-87 102-87t103 87v65Z" fill="#3b2a2a" stroke-width="7"/>
     <path d="M62 317q22-23 45-11t37-3q28-20 57 4 22-16 56 10Z" fill="#5f514b" stroke="none"/>
     <path d="M89 307l16-1m33 9h9m26-15 13 3m39 10h10" stroke="#f8772a"/>
   </g>
   <g class="smoke" stroke="#211924" stroke-width="3">
     ${repeat(21,i=>`<path fill="${['#28212a','#41343a','#181720'][i%3]}" d="M-41 0Q-48-25-22-28-4-55 19-30 51-33 48-5 66 19 29 25 19 46-9 30-45 43-41 19-61 7-41 0Z"/>`)}
   </g>
   <g class="engine">
     <path d="M0 308h202l48 48v96H0Z" fill="#de3a23"/>
     <path d="M8 331h110v78H8Z" fill="#aea9a0"/>
     <path d="M13 352h99m-99 18h99m-99 18h99" stroke="#61545a" stroke-width="4"/>
     <path d="M151 325h42l38 40v10h-80Z" fill="#8fe0dc"/>
     <path d="M171 360l19-20" stroke="#def6d9" stroke-width="9"/>
     <path d="M4 417h241" stroke="#ffe182" stroke-width="12"/>
     <path d="M153 393h20" stroke-width="7"/>
     <rect x="212" y="430" width="52" height="19" rx="6" fill="#afbec1"/>
     <g class="beacon"><rect x="141" y="280" width="42" height="27" rx="9" fill="#438ef7"/><path d="M154 288v7" stroke="#e5fffc" stroke-width="7"/><path d="m126 288-17-9m53-14v-18m34 34 14-10" stroke="#82f7ff" stroke-width="10"/></g>
     <g transform="translate(0 283) rotate(-8)" stroke-width="5"><path d="M0 0h127v20H0Z" fill="#ffd477"/><path d="M17 1v18M43 1v18M69 1v18M95 1v18" stroke-width="4"/></g>
     <use href="#obr-wheel" x="54" y="451"/><use href="#obr-wheel" x="199" y="451"/>
   </g>
   <g class="crew">
     <g transform="translate(272 474) scale(.92)">${fireman}<path d="M-27-44l-20 18m76-16 29 15" stroke-width="16" stroke="#294461"/></g>
     <g transform="translate(394 489) scale(1.16)">${fireman}<path d="M-24-43l-21 12m70-9 15-24" stroke-width="18" stroke="#294461"/><circle cx="40" cy="-66" r="10" fill="#ffa36c"/></g>
     <path d="M51 393C72 451 101 489 166 480S318 534 335 427" stroke-width="23"/>
     <path d="M51 393C72 451 101 489 166 480S318 534 335 427" stroke="#ffb637" stroke-width="13"/>
     <path d="m341 424-13 12-36-51 26-11Z" fill="#838894"/>
     <circle cx="341" cy="434" r="12" fill="#ffb87c"/>
   </g>
   <g class="water">
     <path d="M305 378Q258 256 146 293" stroke="#2689c8" stroke-width="22"/>
     <path d="M305 378Q258 256 146 293" stroke="#bcf6ff" stroke-width="13"/>
     <path d="M305 378Q258 256 146 293" stroke="#fff" stroke-dasharray="17 27"/>
     <path d="M155 297q-27-42-68-35m64 37q-37-4-52 28m49-36q5-45-22-61m21 67q24 0 36 27" stroke="#acf0ff" stroke-width="11"/>
     <path d="M74 267h-2m24 74-8 6m88-91 8-8m9 87 5 7m-61-119-4-6" stroke="#e7fffb" stroke-width="10"/>
   </g>
 </g>
 <g class="bars">
   <path d="M0 0H720V510H0Z" fill="#190c21" opacity=".34" stroke="none"/>
   ${repeat(8,i=>`<rect x="${26+90*i}" y="-14" width="21" height="542" fill="#554a5a"/>`)}
   <path d="M0 80h720v28H0ZM0 389h720v28H0Z" fill="#6c5a5a"/>
   <path d="M333 410v-30a27 27 0 0 1 54 0v30" stroke-width="15"/>
   <rect x="320" y="406" width="80" height="61" rx="8" fill="#ffb138"/>
   <path d="M360 426v18" stroke-width="12"/>
 </g>
</svg>`;
scene.querySelector('a').insertAdjacentHTML('afterend', art);
const rig = node('.face-rig'), gaze = node('.eyes'), glasses = node('.specs');
const arms = [0,1].map(i=> {
  const part = node('.arm-' + i);
  return {sleeve:part.querySelector('.sleeve'), outline:part.querySelector('.sleeve-edge'), wrist:part.querySelector('.wrist')};
});
const sparks = [...scene.querySelectorAll('.dust circle')];
const puffs = [...scene.querySelectorAll('.smoke path')];
const clamp = t=>Math.max(0,Math.min(1,t));
const mix = (a,b,t)=>a+(b-a)*t;
function smooth(t){ t=clamp(t);return t*t*(3-2*t); }
function move(el,x,y,angle=0,sx=1,sy=sx){
  el.setAttribute('transform', `translate(${x} ${y}) rotate(${angle}) scale(${sx} ${sy})`);
}
function show(el,visible){ el.style.display=visible?'':'none'; }
function tell(text){ if(message.textContent!==text) message.textContent=text; }
function arm(i,x,y,angle){
  const {sleeve,outline,wrist}=arms[i];
  const sign=i===0?-1:1, sx=495+sign*65, sy=337;
  const elbowX=(sx+x)/2+sign*40, elbowY=Math.min(388,(sy+y)/2+37);
  const d=`M${sx} ${sy}Q${elbowX} ${elbowY} ${x} ${y-10}`;
  outline.setAttribute('d',d);
  sleeve.setAttribute('d',d);
  move(wrist,x,y,angle,-sign,1);
}

const disc=node('.disco'), air=node('.air'), peel=node('.peel'), baked=node('.cocida');
const served=node('.served'), shine=node('.shine'), dust=node('.dust'), steam=node('.vapor');
const flour=node('.flour'), panic=node('.panic'), accident=node('.accident');
const embers=node('.embers');
const engine=node('.engine'), crew=node('.crew'), water=node('.water'), beacon=node('.beacon');
const duration={throw:1.75,drop:3.3,clear:1.02,load:1.12,bake:2.1,serve:1.18,alarm:4.25,cell:2.6};
let phase='idle', elapsed=2, clock=0, full=true, plated=false;
let visible=false, frame=0, previous=0;

function controls(){
  const ready=phase==='idle', hot=phase==='bake';
  dough.setAttribute('aria-disabled',String(!ready));
  oven.setAttribute('aria-disabled',String(!ready&&!hot));
  oven.setAttribute('aria-label',full?'Sacar la pizza del horno':'Tocar el horno vacío');
}
function begin(next){
  if(next==='alarm'&&!reduce.matches)preparar();
  phase=next;
  elapsed=0;
  tell('');
  controls();
  paint();
  schedule();
}
function advance(){
  switch(phase){
    case 'throw': return begin(full?'clear':'load');
    case 'drop': return begin('idle');
    case 'clear': full=false; plated=true; return begin('load');
    case 'load': full=true; return begin('bake');
    case 'bake': return begin('serve');
    case 'serve': full=false; plated=true; return begin('idle');
    case 'alarm': return prison();
    case 'cell': full=true;plated=false;return begin('idle');
  }
}
function puff(x,y,t){
  show(dust,t>0&&t<1);
  if(t<=0||t>=1)return;
  dust.style.opacity=1-t*t;
  sparks.forEach((s,i)=>{
    const a=2.4*i, r=t*(74+i%6*28);
    s.setAttribute('cx',x+Math.cos(a)*r);
    s.setAttribute('cy',y+Math.sin(a)*r*.8+74*t*t);
    s.setAttribute('r',(6+i%4*6)*(1-t*.54));
  });
}
function rescue(t){
  const arrival=smooth((t-.8)/1.15), firefighters=smooth((t-1.6)/1.1);
  move(engine,-290*(1-arrival),Math.sin(arrival*16)*3);
  move(crew,-470*(1-firefighters),-Math.abs(Math.sin(firefighters*Math.PI*4))*12);
  beacon.style.opacity=.65+.35*Math.sin(12*t);
  puffs.forEach((cloud,i)=>{
    const f=(t-i*.11)/2.25;
    show(cloud,f>=0&&f<1);
    if(f<0||f>=1)return;
    const x=151+f*97+Math.sin(i*4.4+f*4)*(18+98*f);
    move(cloud,x,303-396*f,64*Math.sin(i+f*4),.26+f*1.85);
    cloud.style.opacity=clamp(4-4*f);
  });
  const spray=clamp((t-2.66)/.28);
  embers.style.opacity=smooth((t-2.85)/.32);
  show(water,spray>0);
  water.setAttribute('transform',`translate(305 378) rotate(${Math.sin(t*13)*4}) scale(${spray}) translate(-305 -378)`);
  water.style.strokeDashoffset=-t*230;
  tell(t<1.6?'¡El horno estaba vacío!':t<3.4?'¡Paso a los bomberos!':'¡Eh, Jaume! ¿Dónde vas?');
}

// Vuelo parabólico con un giro de muñeca. Al fallar cae sobre el pelo
// y resbala por las gafas en vez de volver a la mesa.
function paint(){
  if(phase==='cell'||phase==='prison')return;
  show(node('.bars'),false);
  const still=reduce.matches;
  const t=still?({throw:.9,drop:1.54,clear:.54,load:.56,bake:1,serve:.65,alarm:3.18}[phase]||2):elapsed;
  const beat=still?0:Math.sin(clock*4.2), press=(beat+1)/2;
  const throwing=phase==='throw'||phase==='drop', miss=phase==='drop';
  const pulling=phase==='serve'||phase==='clear', loading=phase==='load', fire=phase==='alarm';
  const resting=phase==='idle'||phase==='bake';
  const easeBack=smooth(t/.36);
  const knead=resting?easeBack:0;
  let left=[393-press*21*knead,423+press*15*knead,-14];
  let right=[524+press*21*knead,423+press*15*knead,14];
  let tilt=beat*1.7*knead, dy=press*5*knead, eyeY=4, eyeX=4, slip=0;
  show(air,false); show(dust,false); show(flour,false); show(panic,false);
  show(accident,fire); show(peel,loading||pulling);
  show(baked,full&&!pulling);
  show(served,plated&&!pulling);
  show(shine,false);
  show(disc,!loading);
  move(disc,458,451,0,1+press*.17*knead,1-press*.12*knead);
  if(full)move(steam,0,beat*6);
  if(resting){
    if(phase==='bake')tell('¡Ya puedes sacarla!');
    if(phase==='idle'&&plated&&t<1.35){
      tell('¡Buon appetito!');
      show(shine,true);
      shine.style.opacity=still?1:Math.sin(Math.PI*t/1.35);
    }else if(phase==='idle')tell('');
    if(t<.32)move(disc,458,451,0,.78+.22*easeBack,.84+.16*easeBack);
  }
  if(throwing){
    const lift=smooth(t/.36), land=smooth((t-1.39)/.36), up=lift-land;
    const travel=clamp((t-.34)/1.15), arc=4*travel*(1-travel);
    const radius=1+.22*travel;
    let x=458-95*arc, y=451-126*up-263*arc, sy=1-.6*Math.sin(travel*2*Math.PI)**2;
    let angle=-18*arc+14*Math.sin(travel*Math.PI*2);
    left=[393-27*up,423-127*up,-14-129*up];
    right=[524+64*up,423-147*up,14+125*up];
    eyeY=4-12*arc; eyeX=4-8*arc; tilt=-7*arc; dy=-10*arc;
    if(miss){
      const slide=smooth((t-1.68)/.7);
      x=458+37*lift+slide*95;
      y=451-124*lift-267*arc;
      if(travel>.5)y=Math.min(103,y);
      const smack=smooth((t-1.14)/.14), recover=smooth((t-2.68)/.62);
      if(t>=1.14){
        y=mix(103,598,slide);
        angle=smack*8+slide*66;
        sy=.8+smack*.44;
        dy=smack*16*(1-recover);
        slip=smack*(1-recover);
        eyeY=-7+slide*9;
        tilt=slip*(-10+4*Math.sin(t*18));
        show(flour,slip>.1);show(panic,slip>.1);
        puff(496,151,(t-1.13)/.84);
        left=[393-44*slip,423-148*slip,-14-111*slip];
        right=[524+111*slip,423-172*slip,14+123*slip];
        tell(t<2.1?'¡Mamma mia!':'Hoy se amasa con la cabeza.');
      }
      show(disc,t>2.68);
      if(t>2.68)move(disc,458,451,0,recover,recover);
    }else{
      show(disc,false);
      puff(460,429,(t-1.59)/.19);
    }
    show(air,t<2.42);
    move(air,x,y,angle,radius,sy);
  }
  if(loading||pulling){
    const f=smooth((t-.17)/.73);
    const distance=loading?1-f:f, tableX=loading?458:240;
    const x=mix(158,tableX,distance), y=mix(315,455,distance)-48*Math.sin(Math.PI*f);
    const scale=mix(.76,loading?1.12:.74,distance);
    const handleX=loading?Math.min(609,x+227*scale):x+236*scale;
    const handleY=y+(handleX-x)*.175;
    move(peel,x,y,0,scale,mix(.55,loading ? .94 : .70,distance));
    const grip=smooth(t/.17)*smooth((duration[phase]-t)/.16);
    left=[mix(left[0],handleX,grip),mix(left[1],handleY-5,grip),-27];
    right=[mix(right[0],Math.min(657,handleX+63),grip),mix(right[1],handleY+6,grip),25];
    tilt=-8+4*distance;eyeX=-4;eyeY=1;
    if(phase==='clear')move(disc,458,451,0,1.22,1);
    if(phase==='serve'&&f>.92){
      show(shine,true);
      shine.style.opacity=(f-.92)*12.5;
    }
  }
  if(fire){
    const shock=smooth(t/.54);
    left=[393-38*shock,423-169*shock,-14-137*shock];
    right=[524+127*shock,423-185*shock,14+139*shock];
    dy=-13*shock; tilt=-8*shock; slip=shock*.6;eyeX=-4;eyeY=0;
    show(panic,true);
    rescue(t);
    // Antes de arrancar echa un vistazo a la salida y se ajusta las gafas.
    const huida=smooth((t-3.3)/.72);
    tilt+=16*huida;
    eyeX+=16*huida;
    slip*=1-huida;
    if(huida){
      left=[355+50*huida,254-27*huida,-151+93*huida];
      right=[651-47*huida,238-26*huida,153-98*huida];
    }
  }
  rig.setAttribute('transform',`translate(495 ${207+dy}) rotate(${tilt}) scale(1.23) translate(-114 -76)`);
  const blink=!still&&clock%4.6<.12;
  gaze.setAttribute('transform',`translate(${eyeX} ${96+eyeY}) scale(1 ${blink ? .14 : 1}) translate(0 -96)`);
  glasses.setAttribute('transform',`translate(0 ${slip*9}) rotate(${slip*11} 114 96)`);
  arm(0,...left);arm(1,...right);
}

function schedule(){
  if(!visible||document.hidden||frame||phase==='prison')return;
  if(reduce.matches&&phase==='idle'&&elapsed>1.4)return;
  frame=requestAnimationFrame(tick);
}
function tick(now){
  frame=0;
  if(!visible||document.hidden||phase==='prison')return;
  if(previous&&now-previous<30){schedule();return;}
  const dt=previous?Math.min(.1,(now-previous)/1000):0;
  previous=now;
  elapsed+=dt;
  if(!reduce.matches)clock+=dt;
  if(phase!=='idle'&&elapsed>=duration[phase]*(reduce.matches ? .55 : 1))advance();
  else paint();
  schedule();
}
function resume(){
  previous=0;
  schedule();
}
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  resume();
}).observe(scene);
document.addEventListener('visibilitychange',resume);
reduce.addEventListener('change',()=>{paint();resume();});

dough.onclick=()=>{
  if(phase==='idle')begin(Math.random()<.1?'drop':'throw');
};
oven.onclick=()=>{
  if(phase==='idle'||phase==='bake')begin(full?'serve':'alarm');
};
dough.hidden=oven.hidden=false;
controls();
paint();


// El final conserva el interruptor, la fuga y la bolsa de la portada original.
// Se personaliza exclusivamente esta copia, sin modificar el caso de la piña.
function prison(){
  openCell(scene);
}
async function openCell(origin){
  phase='prison';
  const blocked=()=>origin&&document.querySelector('dialog[open],[role="dialog"]:not(.hidden)');
  const film=reduce.matches||blocked()?null:await preparar();
  if(blocked()){
    // Si hay otro panel abierto, la detención termina en la ilustración.
    show(node('.bars'),true);
    tell('¡48 horas entre rejas!');
    phase='cell';
    elapsed=0;
    resume();
    return;
  }
  const modal=document.createElement('dialog');
  modal.className='caso';
  modal.setAttribute('aria-label','El calabozo del Forno');
  const host=document.createElement('div');
  modal.append(host);
  const root=host.attachShadow({mode:'open'});
  root.innerHTML=portada;
  const find=s=>root.querySelector(s);
  find('.scene').setAttribute('aria-label','Jaume entre rejas después de la visita de los bomberos.');
  if(!film||reduce.matches||!host.animate)find('.slice').remove();
  find('.chef').innerHTML=`
    <path d="M132 367Q145 309 214 307H284Q350 308 368 369" fill="#fff1d2"/>
    <path d="M198 312L249 339 302 312 278 370H220Z" fill="#cf432a"/>
    <g transform="translate(136 155)" fill="#ffbc82">${jaume}</g>`;
  find('.eyes').classList.add('blink');
  find('.eyes').style.transformOrigin='114px 96px';
  find('.brand').textContent='Brigada del Forno · Caso 112';
  find('strong').textContent='Detenido por ahumar el barrio';
  find('p').textContent='Los bomberos han apagado el horno. Te han caído 48 horas de fermentación.';
  const light=find('#switch');
  light.onchange=()=>light.setAttribute('aria-label',light.checked?'Encender la luz':'Apagar la luz');
  if(Number(document.querySelector('#cart-badge')?.textContent)>0){
    find('a').target='_blank';
    find('a').textContent='Iniciar la fuga ↗';
    find('a').setAttribute('aria-label','Iniciar la fuga en otra pestaña. Tu bolsa se queda aquí.');
  }
  find('.back').onclick=()=>modal.close();
  modal.onkeydown=event=>{
    if(event.key==='Escape'||event.key==='Tab')event.stopPropagation();
  };
  modal.onclose=()=>{
    modal.remove();
    full=true;
    plated=false;
    begin('idle');
    (origin?.matches('[data-corner]')?origin:oven).focus({preventScroll:true});
  };
  find('main').tabIndex=-1;
  find('main').autofocus=true;
  document.body.append(modal);
  if(film&&!reduce.matches&&host.animate){
    film.chase(root,modal,origin===scene?origin:null,requested);
  }else modal.showModal();
  window.dispatchEvent(new CustomEvent('forno:cell',{detail:{root,brigade:true}}));
}

// El acceso de la colección repite la detención sin reiniciar el horno.
window.addEventListener('forno:brigade',({detail})=>{
  if(phase!=='prison'&&!document.querySelector('dialog[open]'))openCell(detail)
});

// En Pages se pueden ver las tres tomas directamente sin alterar el sorteo real.
const sceneKey=location.hash.split('/')[0];
const requested=location.hostname.endsWith('.pages.dev') && sceneKey==='#caso-112' ? new URLSearchParams(location.search).get('ruta') : undefined;
if(location.hostname.endsWith('.pages.dev') && sceneKey==='#caso-112'){
  openCell();
}
