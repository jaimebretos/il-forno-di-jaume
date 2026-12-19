// El portal viaja con la página de destino para evitar una pausa de red al salir del torii.
const screen=document.querySelector('#portal'), svg=screen.querySelector('svg');
const skip=screen.querySelector('button'), caption=screen.querySelector('#frase');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let stop;
function cross(){
  if(location.hash!=='#portal'){stop?.();return}
  history.replaceState(null,'',location.pathname+location.search+'#inicio');
  const main=document.querySelector('main');
  if(reduce.matches||!svg?.animate){main.focus({preventScroll:true});return}
  const playing=[], timers=[];
  const controls=[...document.querySelectorAll('body > :is(header,main,footer,.skip)')];
  let closed=false;
  function end(){
    if(closed)return;
    closed=true;
    for(const a of playing)a.cancel();
    timers.forEach(clearTimeout);
    screen.hidden=true;
    document.body.classList.remove('viajando');
    for(const el of controls)el.inert=false;
    document.removeEventListener('keydown',key);
    reduce.removeEventListener('change',end);
    stop=null;
    main.focus({preventScroll:true});
  }
  const key=e=>{if(e.key==='Escape')end()};
  function animate(el,frames){
    const from=frames[0][0], ms=frames.at(-1)[0]-from;
    const a=el.animate(frames.map(([t,props,easing='ease-in-out'])=>({
      offset:(t-from)/ms,easing,...props
    })),{duration:ms,delay:from,fill:'both'});
    playing.push(a);
    return a;
  }
  function move(name,x,y,...frames){
    const el=typeof name==='string'?svg.querySelector('#'+name):name;
    el.style.transformOrigin=el===svg?'50% 45.49%':x+'px '+y+'px';
    animate(el,frames.map(([t,u,v,angle=0,w=1,h=w,e])=>[t,{
      transform:`translate(${u}px,${v}px) rotate(${angle}deg) scale(${w},${h})`
    },e]));
  }
  function fade(el,...frames){return animate(el,frames.map(([t,opacity])=>[t,{opacity}]))}
  stop=end;
  skip.onclick=end;
  for(const el of controls)el.inert=true;
  document.addEventListener('keydown',key);
  reduce.addEventListener('change',end);
  document.body.classList.add('viajando');
  screen.hidden=false;
  skip.focus({preventScroll:true});
  caption.textContent='Sigue al gato…';
  timers.push(setTimeout(end,7000));
  try{
    // Agacha la cabeza, carga la pata y suelta la estrella en una parábola.
    const star=svg.querySelector('#star');
    svg.append(star);
    move('cat-head',0,-75,[0,0,0],[510,0,1,-9],[830,0,0,6],[1300,0,0],[4060,0,0],[4470,0,-8,-12],[4820,0,0]);
    move('toss',55,-42,[0,0,0],[650,0,0,18],[900,0,0,-32],[1110,0,0,-88],[1460,0,0,-8],[3800,0,0,8],[4400,0,-6,-43]);
    move('paw',-38,-43,[0,0,0],[690,0,0,47],[1140,0,0,-18],[1430,0,0],[4190,0,0],[4510,0,-5,75]);
    move('scarf',52,-65,[0,0,0],[1030,0,0,15],[1380,0,0,-11],[2280,0,0,7],[2910,0,0,-14],[3540,0,0,16],[4030,0,0,-21],[4580,0,0,26]);
    move('star',0,0,[0,445,370,0],[620,456,379,35],[910,439,338,-25],
      [1230,465,202,198,1.12,1.12,'linear'],[1520,422,146,416],[1890,360,232,720,.74],
      [2070,360,232,805,1.28],[2330,360,232,1080,0]);
    move('ninja',0,0,[0,360,452],[650,362,452,2,1.06,.92],[999,356,436,-7,.98,1.05],
      [1260,360,452,4,1.06,.94],[1470,360,452],[3540,338,452,-7],
      [4110,340,454,-6,1.16,.71],[4460,385,286,33,.88,1.01],[4780,372,208,184,.59],[5240,360,232,469,0]);
    fade(svg.querySelector('#cat-shadow'),[0,.49],[4110,.49],[4290,0]);
    // La estrella dibuja el remolino. Los pétalos se aceleran hacia el centro.
    const ring=svg.querySelector('#spiral');
    fade(ring,[1770,0],[1930,1]);
    move(ring,0,0,[1790,360,232,0,0],[2210,360,232,155,.4],[2490,360,239,236,.31],
      [3430,360,244,532,.81,.81,'linear'],[4820,360,238,978,.96],[5240,360,231,1238,.67],[6160,360,231,1640,7.6]);
    svg.querySelectorAll('#petals g').forEach((el,i)=>{
      const x=i*139%708,y=i*101%477, t=2150+i*65;
      const orbit=Array.from({length:10},(_,k)=>{
        const a=i*2.39+k*.59,r=(245+i%4*29)*(1-k/10);
        return [t+k*185,360+r*Math.cos(a),232+r*.72*Math.sin(a),k*87,1.15-k*.07,1.15-k*.07,'linear'];
      });
      move(el,0,0,[0,x,y,i*37],[t-500,x-23,y+61,i*37+140],...orbit,[t+1860,360,232,850,0]);
    });
    move('mist',360,210,[0,0,0],[5400,-92,2]);
    move('shrine',360,232,[0,0,0],[1930,0,0],[2070,2,7,-1],[2180,0,-3,1],[2300,0,0],[4350,0,0],[5880,0,0,0,1.65]);
    move('branches',360,0,[0,0,0],[4600,0,-11,0,1.1],[5660,0,-74,0,1.7]);
    move(svg,360,232,[0,0,0,0,1.04],[1730,0,0,0,1],[4400,0,0,0,1.11],[5240,0,0,0,1.04],[6150,0,0,0,2.1]);
    timers.push(setTimeout(()=>caption.textContent='¡El portal está abierto!',2500),
      setTimeout(()=>caption.textContent='Bienvenido a Asia',5130));
    fade(caption,[0,0],[410,1],[2140,1],[2440,0],[2510,0],[2840,1],[4770,1],[5050,0],[5150,0],[5400,1]);
    fade(screen,[5930,1],[6620,0]).onfinish=end;
  }catch{end()}
}
window.addEventListener('pagehide',()=>stop?.());
window.addEventListener('hashchange',cross);
cross();
