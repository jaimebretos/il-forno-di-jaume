// Una sola ilustración para la portada y Pizzas. Los efectos y las acciones
// del horno se añaden al mismo SVG únicamente al jugar.
import {jaume} from '/secreto/reparto.js?v=obrador';

export const scene = document.querySelector('#obrador-escena');
export const node = selector => scene.querySelector(selector);
export const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const repeat = (size, fn) => Array.from({length:size}, (_,i) => fn(i)).join('');

const art = `<svg class="obrador-reposo" viewBox="0 0 720 510" aria-hidden="true" fill="none" stroke="#301c18" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round">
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
 </defs>
 <g class="cocida">
   <use href="#obr-pizza" transform="translate(158 310) scale(.76 .55)"/>
   <path d="M110 279q-12-11 0-21t0-17m41 28q-12-11 0-21t0-17m44 40q-12-11 0-21" stroke="#fff0b4" class="vapor"/>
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
 </g>
 <g class="disco">
   <ellipse rx="110" ry="35" fill="#eaa457"/>
   <ellipse cy="-9" rx="110" ry="33" fill="#ffdc90"/>
   <path d="M-88-13Q-67-35-9-31" stroke="#fff3c7" stroke-width="9"/>
   <path d="M-47 4Q18 19 72-5" stroke="#edb665" stroke-width="5"/>
   <path d="M-24-14h1m33 9h2m39-17h1M-68-5h1" stroke="#c57a35" stroke-width="5"/>
 </g>
 ${repeat(2,i=>`<g class="arm-${i}">
   <path class="sleeve-edge" stroke-width="58"/>
   <path class="sleeve" stroke-width="47" stroke="#fff5da"/>
   <g class="wrist"><rect width="51" height="19" x="-25" y="-31" rx="8" fill="#f5dca9" stroke-width="4"/><use href="#obr-hand"/></g>
 </g>`)}
</svg>`;

node('.obrador-reposo')?.remove();
scene.querySelector('a').insertAdjacentHTML('afterend', art);
const rig = node('.face-rig'), gaze = node('.eyes'), glasses = node('.specs');
const arms = [0,1].map(i=> {
  const part = node('.arm-' + i);
  return {sleeve:part.querySelector('.sleeve'), outline:part.querySelector('.sleeve-edge'), wrist:part.querySelector('.wrist')};
});

const disc=node('.disco'), steam=node('.vapor');
export function move(el,x,y,angle=0,sx=1,sy=sx){
  el.setAttribute('transform', `translate(${x} ${y}) rotate(${angle}) scale(${sx} ${sy})`);
}
function arm(i,x,y,angle){
  const {sleeve,outline,wrist}=arms[i];
  const sign=i===0?-1:1, sx=495+sign*65, sy=337;
  const elbowX=(sx+x)/2+sign*40, elbowY=Math.min(388,(sy+y)/2+37);
  const d=`M${sx} ${sy}Q${elbowX} ${elbowY} ${x} ${y-10}`;
  outline.setAttribute('d',d);
  sleeve.setAttribute('d',d);
  move(wrist,x,y,angle,-sign,1);
}

// Mantener los apoyos de las dos manos sobre la misma masa al empezar a jugar.
let clock=0;
export function amasar(knead){
  const beat=reduce.matches?0:Math.sin(clock*4.2), press=(beat+1)/2;
  const left=[393-press*21*knead,423+press*15*knead,-14];
  const right=[524+press*21*knead,423+press*15*knead,14];
  move(disc,458,451,0,1+press*.17*knead,1-press*.12*knead);
  move(steam,0,beat*6);
  return {left,right,tilt:beat*1.7*knead,dy:press*5*knead};
}

export function posar({left,right,tilt,dy,eyeX=4,eyeY=4,slip=0}){
  rig.setAttribute('transform',`translate(495 ${207+dy}) rotate(${tilt}) scale(1.23) translate(-114 -76)`);
  const blink=!reduce.matches&&clock%4.6<.12;
  gaze.setAttribute('transform',`translate(${eyeX} ${96+eyeY}) scale(1 ${blink ? .14 : 1}) translate(0 -96)`);
  glasses.setAttribute('transform',`translate(0 ${slip*9}) rotate(${slip*11} 114 96)`);
  arm(0,...left);arm(1,...right);
}

// Un solo reloj. En reposo basta un fotograma al reducir el movimiento.
let visible=!('IntersectionObserver' in window), frame=0, previous=0;
let paint=()=>posar(amasar(1));
let step=()=>{paint();return !reduce.matches};
export function animar(draw,advance){
  paint=draw;
  step=advance;
  paint();
  resume();
}
export function schedule(){
  if(visible&&!document.hidden&&!frame)frame=requestAnimationFrame(tick);
}
function tick(now){
  frame=0;
  if(!visible||document.hidden)return;
  if(previous&&now-previous<30){schedule();return;}
  const dt=previous?Math.min(.1,(now-previous)/1000):0;
  previous=now;
  if(!reduce.matches)clock+=dt;
  if(step(dt))schedule();
}
function resume(){
  previous=0;
  schedule();
}
if('IntersectionObserver' in window){
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    resume();
  }).observe(scene);
}
document.addEventListener('visibilitychange',resume);
reduce.addEventListener('change',()=>{paint();resume()});
paint();
schedule();
