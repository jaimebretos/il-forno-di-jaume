import { elenco, sorteo, dibujo, gestos } from './reparto.js';
import { recorrido, paso } from './rutas.js';
import { portada } from './calabozo.js';

// La portada se conserva detrás de la toma. Al terminar también se recuperan
// el parpadeo, la lámpara, el interruptor y la entrada al juego original.
export function arresto(root, dialog, bag, reduced, fijar=[]){
  root.innerHTML=portada;
  const find=s=>root.querySelector(s);
  const main=find('main'), play=find('a'), back=find('.back');
  back.onclick=()=>dialog.close();
  if(bag){
    play.target='_blank';
    play.setAttribute('aria-label','Iniciar la fuga en otra pestaña. Tu bolsa se queda aquí.');
    play.textContent='Iniciar la fuga ↗';
  }
  main.tabIndex=-1;
  main.autofocus=true;
  const light=find('#switch');
  light.onchange=()=>light.setAttribute('aria-label',light.checked?'Encender la luz':'Apagar la luz');
  if(reduced||!main.animate){
    if(!dialog.open)dialog.showModal();
    return;
  }
  const {ruta,guardia}=sorteo(fijar);

  let replay;
  if(location.hostname.endsWith('.pages.dev') || location.hostname==='127.0.0.1'){
    replay=document.createElement('button');
    replay.type='button';
    replay.style.visibility='hidden';
    replay.textContent='↻ Otra toma';
    replay.onclick=()=>arresto(root,dialog,bag,matchMedia('(prefers-reduced-motion: reduce)').matches);
    find('label').after(replay);
  }
  rodaje(root,dialog,{ruta,guardia,replay});
}

// El obrador entra por aquí una vez preparada su propia portada. El decorado,
// el reparto y el tiempo de viaje cambian. La reja y el menú son los mismos.
export function rodaje(root,dialog,{ruta,guardia,replay,caso='404',titular='¡Han detenido al pizzero!',
  protagonista='El pizzero',texto=elenco[guardia],agente,prueba,viaje,limpiar}){
  const find=s=>root.querySelector(s);
  const main=find('main'), play=find('a'), back=find('.back'), light=find('#switch');
  const [name,excuse,reply]=texto;
  const cover=find('.scene'), scene=cover.cloneNode(true);
  scene.setAttribute('aria-hidden','true');
  scene.dataset.ruta=ruta;
  scene.dataset.guardia=guardia;
  cover.replaceWith(scene);
  // Los rótulos ocupan el mismo sitio que el menú desde el primer fotograma.
  // El navegador conserva así la altura de la escena al cambiar los textos.
  const overlays=[];
  function overlay(el, text, cls){
    const box=document.createElement('span');
    box.className='slot';
    el.before(box);
    box.append(el);
    el.setAttribute('aria-hidden','true');
    const label=document.createElement('span');
    label.className=cls;
    label.textContent=text;
    box.append(label);
    overlays.push([el,box]);
    return label;
  }
  const brand=overlay(find('.brand'),`Brigada del Forno · Caso ${caso}`,'kicker');
  const header=overlay(find('h1'),titular,'headline');
  const quote=overlay(find('p'),'','quote');
  quote.innerHTML=`<span>«${excuse}»</span><span>«${reply}»</span>`;
  const speaker=overlay(find('strong'),'','speaker');
  speaker.innerHTML=`<span>${protagonista}</span><span>${name}</span>`;
  const skip=document.createElement('button');
  skip.type='button';
  skip.className='skip';
  skip.textContent='Saltar escena →';

  const anchor=overlay(play,'','action');
  anchor.append(skip);
  const style=document.createElement('style');
  style.textContent=`
    main{isolation:isolate;overflow:hidden}
    .scene{overflow:hidden}
    .slot{display:grid;place-items:center;width:100%;position:relative}
    .slot>[hidden]{display:none}
    .slot>:last-child{position:absolute;width:100%;text-align:center}
    .speaker span,.quote span{position:absolute;top:50%;left:0;right:0;transform:translateY(-50%)}
    .skip{min-height:48px;color:#ffdc92;padding:0 20px;font-size:15px;border:1px solid #ffdc9255}
    .speaker{transform:translateY(7px);color:#ffce72;font:800 12px/1.5 system-ui;letter-spacing:2px;text-transform:uppercase}
    .quote{font:900 clamp(18px,5.1vw,25px)/1.15 Georgia,serif;color:#fff2d6;letter-spacing:-.02em;top:39%}
    .kicker{color:#ffcc71;font-size:clamp(9px,2.7vw,12px);letter-spacing:2px;text-transform:uppercase}
    .headline{font:900 clamp(23px,7.6vw,47px)/1 Georgia,serif;letter-spacing:-.045em;top:12px}
    @media (max-height:680px) and (orientation:landscape) and (min-width:560px){
      .headline{top:0;font-size:clamp(20px,3.8vw,33px)}
      .quote{font-size:clamp(15px,2.4vw,20px)}
    }
    .scene *{animation:none}
  `;
  root.append(style);
  play.inert=true;
  light.disabled=true;
  if(!dialog.open)dialog.showModal();
  else main.focus({preventScroll:true});
  const tracks=[];
  let done=false;
  function end(){
    if(done)return;
    done=true;
    dialog.removeEventListener('close',end);
    for(const track of tracks)track.cancel();
    limpiar?.();
    if(!dialog.open)return;
    const keepFocus=[back,play,light].includes(root.activeElement);
    scene.replaceWith(cover);
    for(const [el,box] of overlays){
      el.removeAttribute('aria-hidden');
      box.replaceWith(el);
    }
    style.remove();
    play.inert=false;
    light.disabled=false;
    if(replay)replay.style.visibility='';
    if(!keepFocus)main.focus({preventScroll:true});
  }
  skip.onclick=end;
  dialog.addEventListener('close',end,{once:true});
  try{
    stage(scene,guardia,agente,prueba);
    take(scene,tracks,header,brand,speaker,quote,overlays,find('label'),end,ruta,guardia,viaje);
  }catch(error){
    console.warn('Se abre el calabozo sin la escena.',error);
    end();
  }
}

const NS='http://www.w3.org/2000/svg';
function group(name,markup=''){
  const g=document.createElementNS(NS,'g');
  g.setAttribute('class',name);
  g.innerHTML=markup;
  return g;
}

function stage(svg,guardia,agente=dibujo(guardia),prueba='<image href="/secreto/pina.svg" x="-60" y="-60" width="120" height="120"/>'){
  const q=s=>svg.querySelector(s);
  q('defs').insertAdjacentHTML('beforeend',`
    <linearGradient id="glass" x2="0" y2="1"><stop stop-color="#b84936"/><stop offset="1" stop-color="#ffbf64"/></linearGradient>
    <radialGradient id="red"><stop stop-color="#ff4e3d" stop-opacity=".62"/><stop offset="1" stop-color="#ff2e45" stop-opacity="0"/></radialGradient>
    <radialGradient id="blue"><stop stop-color="#4f9dff" stop-opacity=".75"/><stop offset="1" stop-color="#416afa" stop-opacity="0"/></radialGradient>
    <clipPath id="shutter"><rect x="95" y="98" width="310" height="270"/></clipPath>
    <path id="shine" d="M0-18Q2-3 14 0Q2 3 0 18Q-2 3-14 0Q-2-3 0-18" fill="#fff3ac"/>
    <g id="vent" stroke="#1b131b" stroke-width="6">
      <path d="M-50 0V-61a50 50 0 0 1 100 0V0Z" fill="#56404a"/>
      <path d="M-38-9V-60a38 38 0 0 1 76 0V-9Z" fill="#211823"/>
      <path d="M-16-95v85m32-85v85" stroke="#715e62"/>
      <rect x="-60" y="-9" width="120" height="14" rx="4" fill="#76534d"/>
    </g>
    <g id="pizzaBox" stroke="#21141a" stroke-width="4" stroke-linejoin="round"><rect width="119" height="28" fill="#e89c53" rx="4"/><rect width="119" height="10" rx="3" fill="#ffe2aa"/><path d="M52 11q8 11 16 0" fill="#784336"/></g>
  `);
  const room=group('room',`
    <g clip-path="url(#wall)" stroke="#21141a" stroke-width="5" stroke-linejoin="round">
      <g class="pan">
        <g transform="translate(0 10)">
          <path d="M48 333V198a123 120 0 0 1 246 0v135Z" fill="#965043"/>
          <path d="M64 327V202a107 104 0 0 1 214 0v125Z" fill="url(#glass)"/>
          <path d="M135 105v220m73-220v220M63 202h216" stroke="#603032" stroke-width="10"/>
          <path d="M13 325H488V391H13Z" fill="#994e35"/><rect x="8" y="315" width="484" height="18" rx="5" fill="#ecac61"/>
          <use href="#pizzaBox" x="331" y="286"/><use href="#pizzaBox" x="340" y="258"/><use href="#pizzaBox" x="332" y="230"/>
          <path d="M343 198V134q49-50 98 0v64Z" fill="#35202a"/>
          <path d="M361 184v-35q32-32 62 0v35Z" fill="#fd9c43"/>
          <path d="M383 177q-12-10 5-33 0 12 13 14 10 18-3 20Z" fill="#fff2a1" stroke="none"/>
          <g transform="translate(8 78)">
            ${Array.from({length:10},(_,i)=>'<path d="M'+i*49+' 0h49v38a24.5 23 0 0 1-49 0Z" fill="'+(i%2?'#ffebc1':'#d94c34')+'"/>').join('')}
            <path d="M0 33h490" opacity=".17"/>
          </g>
        </g>
        <use href="#vent" x="-112" y="259"/><use href="#vent" x="-393" y="259"/>
        <g transform="translate(-263 190) rotate(-5)"><path d="M-72 0l44-39v15h98v50h-98v15Z" fill="#b44130"/>
          <text x="15" y="13" text-anchor="middle" fill="#ffe4ae" stroke="none" font-size="35" font-weight="900">404</text>
        </g>
      </g>
      <rect width="500" height="410" fill="url(#vignette)" stroke="none"/>
      <ellipse class="sirena-r" cx="80" cy="250" rx="270" ry="240" fill="url(#red)" stroke="none"/>
      <ellipse class="sirena-b" cx="420" cy="250" rx="270" ry="240" fill="url(#blue)" stroke="none"/>
    </g>`);
  q('.web').before(room);
  const corridor=group('corridor');
  q('.cell').before(corridor);
  const rail=q('.rail');
  corridor.append(q('.cell'),rail.cloneNode(true));
  rail.classList.add('front');
  const curtain=group('curtain');
  curtain.setAttribute('clip-path','url(#shutter)');
  q('.gate').before(curtain);
  curtain.append(q('.gate'));
  // Al cruzar el umbral la misma moldura pasa delante del personaje.
  q('.gate').insertAdjacentHTML('beforeend','<path d="M107 369H393" stroke="#322631" stroke-width="13"/>');
  const pizza=group('pizza'),lock=group('padlock');
  q('.slice').before(pizza,lock);
  pizza.append(q('.slice'));
  lock.append(q('.lock'));
  // El mismo pizzero de la portada, con zapatos y mangas para andar.
  const walk=group('walk',`
    <g class="boots" fill="#633e3b">
      <path class="shoe1" d="M183 364h57v43q-8 9-74 5-12-22 17-28Z"/>
      <path class="shoe2" d="M269 364h52v43q-8 9-69 5-12-22 17-28Z"/>
      <path fill="#fff1d2" d="M132 367Q145 389 250 385Q354 391 368 369"/>
    </g>`);
  q('.chef').before(walk);
  walk.append(q('.chef'));
  walk.insertAdjacentHTML('beforeend',`
    <g class="arms" fill="#ffb778" stroke-width="5">
     <g class="arm1"><rect x="130" y="322" width="59" height="50" rx="24" fill="#fff1d2"/><circle cx="138" cy="330" r="22"/><path d="M118 327l10 2m-8 9 10 1" stroke-width="3"/></g>
     <g class="arm2"><rect x="306" y="322" width="59" height="50" rx="24" fill="#fff1d2"/><circle cx="360" cy="330" r="22"/><path d="M380 327l-10 2m8 9-10 1" stroke-width="3"/></g>
    </g>
    <path class="sweat" fill="#94def1" stroke-width="4" d="M335 200q-20 27-4 31 22 3 4-31Z"/>
  `);
  const floor=group('floor','<ellipse class="shade" cx="250" cy="403" rx="103" ry="11" fill="#140c18" stroke="none" opacity=".45"/>');
  q('.web').before(q('.step'),floor);
  q('.step').setAttribute('stroke-linejoin','round');
  q('.step').setAttribute('stroke','#1a1119');
  q('.step').setAttribute('stroke-width',5);
  const agent=group('agent',agente);
  const fruit=group('fruit',prueba);
  q('.swing').before(agent,fruit);
  const fx=group('fx',`
    <g class="alarm" stroke="#2b1922" stroke-width="4" fill="#ffda66" stroke-linejoin="round">
      <path d="M-15-39h28l-8 40h-13Z"/><circle cx="-2" cy="15" r="8"/>
      <path d="M17 1l15-33 18 12L27 7Z"/>
    </g>
    <g class="stamp" transform="translate(243 375) rotate(-8)">
      <rect x="-119" y="-34" width="238" height="68" rx="10" fill="#ffebca" stroke="#281521" stroke-width="5"/>
      <rect x="-111" y="-26" width="222" height="52" rx="5" fill="none" stroke="#bf3527" stroke-width="4"/>
      <text y="13" font-size="35" font-weight="1000" letter-spacing="1" fill="#bc3023" text-anchor="middle" font-family="system-ui,sans-serif">DETENIDO</text>
    </g>
    <g class="clack"><text text-anchor="middle" fill="#ffdd74" font-size="38" stroke="#21121d" stroke-width="9" stroke-linejoin="round" paint-order="stroke" font-family="system-ui,sans-serif" font-weight="1000">¡CLAC!</text></g>
    <use href="#shine" class="twinkle"/>
    <use href="#shine" class="glint"/>
    <use href="#shine" class="gold"/>
  `);
  svg.append(fx);
  const stamp=group('seal');
  fx.prepend(stamp);
  stamp.append(q('.stamp'));
}

// Todos los tiempos son absolutos, en ms. La geometría está en las unidades
// del viewBox de la portada, también si se gira el móvil durante el traslado.
function take(svg, tracks, title, brand, who, speech, overlays, lightToggle, end, ruta, guardia, viaje){
  const q=s=>typeof s==='string'?svg.querySelector(s):s;
  let offset=0;
  function motion(target,frames){
    const from=frames[0][0], ms=frames.at(-1)[0]-from;
    const a=q(target).animate(frames.map(([t,props,easing='ease-in-out'])=>({
      offset:(t-from)/ms,easing,...props
    })),{duration:ms,delay:from+offset,fill:'both'});
    tracks.push(a);
    return a;
  }
  const fade=(el,...list)=>motion(el,list.map(([t,opacity])=>[t,{opacity}]));
  // Desplazamiento, giro y escala alrededor del punto de apoyo de cada pieza.
  function move(el,x,y,...list){
    q(el).style.transformOrigin=x+'px '+y+'px';
    return motion(el,list.map(([t,u,v,a=0,w=1,h=w,e])=>[t,{
      transform:`translate(${u}px,${v}px) rotate(${a}deg) scale(${w},${h})`
    },e]));
  }
  function burst(x,y,t,color='#fff0bb',size=1){
    const fx=q('.fx');
    for(let i=0;i<8;i++){
      const rad=i*Math.PI/4+.2,dx=Math.sin(rad)*size,dy=-Math.cos(rad)*size;
      const spark=group('spark','<path d="M0-10 3 6H-3Z" fill="'+color+'"/>');
      fx.append(spark);
      move(spark,0,0,[t,x+dx*18,y+dy*18,i*45,0],[t+100,x+dx*40,y+dy*40,i*45,size],[t+355,x+dx*67,y+dy*67,i*45+18,0]);
    }
  }
  const camara={svg,q,motion,move,fade,burst,group,title,brand,who,speech};
  if(viaje){
    // Cada toma entrega a Jaume al umbral y devuelve el tiempo extra en ms.
    offset=viaje(camara);
  }else{
    traslado404(camara,ruta,guardia);
  }
  // 3. La reja cae, la lámpara oscila, las manos agarran los barrotes.
  move('.gate',0,0,[4090,0,-296,0,1,1,'ease-in'],[4470,0,0],[4550,0,-17],[4630,0,0]);
  move(svg,0,0,[4390,0,0],[4470,0,6],[4530,2,-4],[4590,-2,2],[4660,0,0]);
  for(const [name,delay] of [['.left',0],['.right',110]]){
    move(name,0,0,[4570+delay,0,51],[4720+delay,0,-6],[4840+delay,0,0]);
    fade(name,[4570+delay,0],[4690+delay,1]);
  }
  move('.padlock',260,392,[4540,0,-55,19,0],[4720,0,-19,-9,1.35],[4830,0,2,4,.9],[4950,0,0]);
  move('.sign',424,94,[4270,0,-232,-17],[4500,0,0,21],[4770,0,0,-6],[5060,0,0,14],[5330,0,0,4],[5500,0,0,6]);
  for(const light of svg.querySelectorAll('.swing .light')){
    fade(light,[0,.9],[1830,.8],[2200,.19],[3940,.32],[4460,.38],[4510,0],[4670,1]);
  }
  move('.clack',0,0,[4770,214,386,-25,0],[4900,155,364,-13,1.16],[5010,153,366,-13,1],[5220,131,354,-16,0]);
  move('.glint',0,0,[4800,277,373,0,0],[4990,277,373,86,1.1],[5320,277,373,160,0]);
  move('.gold',0,0,[4850,250,404,0,0],[4990,244,405,31,.6],[5220,239,409,100,0]);
  burst(99,365,4450,'#ffd392',.63);
  burst(392,365,4450,'#ffd392',.63);
  for(const [el,box] of overlays){
    const t=el.matches('.brand,h1')?4230:el.matches('a')?5090:4530;
    fade(el,[t,0],[t+370,1]);
    if(el.matches('a')){
      const action=box.lastElementChild;
      fade(action,[4850,1],[5090,0]).onfinish=()=>{
        // La descarga del juego se activa en cuanto aparece su botón.
        el.inert=false;
        el.removeAttribute('aria-hidden');
        action.hidden=true;
      };
    }
  }
  fade(lightToggle,[5090,0],[5460,1]);
  const last=fade(q('.fx'),[5300,1],[5500,0]);
  last.onfinish=end;
}

function traslado404({svg,q,move,fade,burst,title,brand,who,speech},ruta,guardia){
  // 1. La prueba, la placa y el sello.
  fade(svg,[0,0],[205,1]);
  fade('.sirena-r',[260,0],[580,1],[950,.1],[1330,.8],[1790,0]);
  fade('.sirena-b',[440,0],[840,1],[1230,.1],[1600,1],[2110,0]);
  move('.alarm',0,0,[530,317,150,15,0],[720,305,96,10,1.25],[820,300,102,9,1],[1220,305,90,16,0]);
  move('.sweat',335,195,[655,0,-13,0,0],[850,0,0,0,1.1],[1100,0,13],[1710,0,29,0,0]);
  move('.seal',243,375,[1090,0,-24,18,2.4],[1260,0,3,-1,.88],[1360,0,0,0,1.05],[1440,0,0],[1790,0,0],[2010,-26,100,-13,.8]);
  fade('.seal',[1090,0],[1230,1],[1820,1],[2010,0]);
  const tip=guardia==='nonna'?280:329;
  move('.twinkle',0,0,[886,433,tip,0,0],[1060,429,tip,72,1.55],[1350,429,tip,165,0]);
  // 2. Marcha hacia la celda. La pared, las ventanas y los pies se mueven
  // a distinta velocidad. La piña viaja con el pizzero hasta el empujón.
  recorrido(svg,ruta,move,fade,burst,group);
  gestos(guardia,move);
  fade('.front',[3910,0],[3930,1]);
  fade('.room',[3500,1],[4380,0]);
  fade('.spider',[2900,0],[3600,1]);
  move('.spider',0,0,[3000,0,-146],[3680,0,-17],[3960,0,-28],[4450,0,-28],[4640,0,9],[5080,0,-33],[5500,0,-28]);
  const march=[],escort=[],evidence=[],stride=[],swing=[],shadow=[];
  for(let i=0;i<=12;i++){
    const t=1950+120*i,h=i%2,side=Math.sin(i*Math.PI/2),lean=Math.sin(i*Math.PI/6);
    const {y,g,giro,bote,vuelta,aplastar}=paso(ruta,i);
    march.push([t,-111-17*lean,9-12*h+y,-6+side*2+giro,.92+aplastar/2,.92+h*.023-aplastar]);
    escort.push([t,220-17*lean,194-9*h+g,-7-side*2+giro/2,1.04+aplastar/2,1.04+h*.02-aplastar]);
    const libre=ruta==='ascensor'?Math.max(0,1-((i-6)/4)**2):0;
    evidence.push([t,104-17*lean-55*libre,326-12*h+bote-52*libre,-12+side*7+vuelta,.82-.16*libre]);
    shadow.push([t,-111-17*lean,0,0,.95-h*.12+y*.005,1]);
    stride.push([t,side*16,-12*Math.max(side,0),side*13]);
    swing.push([t,-side*16,12*Math.min(side,0),-side*13]);
  }
  move('.shoe1',210,367,...stride);
  move('.shoe2',294,367,...swing);
  move('.paw1',80,180,...swing,[3700,0,0],[3970,0,0],...stride.slice(1,9).map(([t,...k])=>[t+2020,...k]));
  move('.paw2',152,180,...stride,[3700,0,0],[3970,0,0],...swing.slice(1,9).map(([t,...k])=>[t+2020,...k]));
  move('.shade',250,403,[0,-52,0],[520,-50,0],[940,-112,0],...shadow,[3540,-120,0],[3890,0,0,0,0]);
  move('.walk',250,250,
    [0,-65,47,-10,.7],[350,-52,0,3,1],[542,-52,8,2,.98],[760,-102,-21,-13,.96,1.02],
    [974,-111,16,-7,.99,.86],[1180,-111,6,-3,.94],[1680,-111,6,-3,.94],...march,
    [3500,-124,19,-9,.96,.87],[3690,-91,-35,12,.89],[3910,-5,-26,8,.64],
    [4080,0,14,-4,.71,.62],[4210,0,4,0,.68],[4470,0,0,0,.76],
    [4720,0,-2,0,1.02],[4900,0,0]);
  move('.look',250,250,[0,6,6],[560,6,5],[760,7,-4],[1440,7,-3],[1810,6,0],[2020,-6,0],
    [3280,-6,0],[3460,7,0],[3800,3,-5],[4300,7,4],[4790,5,4],[5230,-4,0]);
  move('.blink',250,251,[0,0,0],[1190,0,0],[1260,0,0,0,1,.04],[1340,0,0],
    [3450,0,0],[3520,0,0,0,1,.05],[3700,0,0],[4410,0,0],[4500,0,0,0,1,.05],[4690,0,0]);
  move('.arm1',168,349,[0,5,0],[600,5,0],[909,7,-40,30],[1410,2,0],[1810,0,0],[2110,58,-4],
    [3400,58,-4],[3660,-6,-65,18],[4100,0,0]);
  move('.arm2',330,349,[0,-62,0],[600,-62,0],[909,-10,-54,-40],[1570,-18,-19],[2020,-19,8,7],
    [3400,-19,8,7],[3660,10,-67,-23],[4100,0,0]);
  fade('.arms',[4160,1],[4430,0]);
  fade('.boots',[4280,1],[4490,0]);
  move('.fruit',0,0,[0,253,340,19,.25],[390,250,302,12,1],[570,250,307,10,1],
    [948,215,132,-32,.94],[1280,222,286,13,.83],[1470,216,259,21,.85],[1710,200,301,6,.83],...evidence,
    [3510,95,320,-18,.83],[3850,250,110,132,.8,.8,'ease-in'],[4250,391,392,365,.42],[4320,391,397,394,0]);
  move('.pizza',387,400,[4220,0,0,-22,0],[4390,0,-14,8,1.09],[4520,0,2,-2,.94],[4690,0,0]);
  burst(391,391,4220,'#ffcb64',.84);
  // El brazo sigue apoyado en la espalda durante la marcha y se estira
  // una última vez. Después, el agente se retira por la derecha.
  move('.agent',114,104,[445,582,160,20,1.1],[873,222,180,-14,1.09],[1010,238,202,4,1.1,.98],
    [1220,237,189,-3,1.09],[1700,237,189,-3,1.09],...escort,
    [3480,232,199,8,1.07,.97],[3640,198,161,-21,1.06,1.12],[3840,238,199,5,1.04,.99],
    [4110,265,185,-5,1.04],[4280,294,194,5,1.04],[4490,316,181,-7,1.02],
    [4670,366,204,8,.99],[5010,533,169,17,1]);
  const arm=ruta==='pasillo'?[]:[[2100,0,0,22],[2520,0,0,56],[2880,0,0,-13],[3220,0,0,24]];
  move('.push',70,152,[1120,0,0],[1600,0,1,7],[1920,-4,0,43,1.7,1.05],...arm,[3380,-4,0,43,1.7,1.05],
    [3470,0,0,28,1.4,1],[3660,-4,2,47,1.35,1.05],[3990,0,0,5],[4270,0,0,27],[4670,0,0,-8]);
  move('.head',115,142,[570,0,0,-14],[1020,0,0,7],[1290,0,0,-4],[1920,0,0,0],[2100,0,4,-9],
    [2300,0,0],[3410,0,0],[3610,0,0,5],[3930,0,0,-7],[4530,0,0,3]);
  if(q('.cap'))move('.cap',115,55,[580,0,-20,9],[1030,0,0,-3],[1150,0,-6,2],[1250,0,0],[3500,0,0],[3710,0,-23,14],[3890,0,0]);
  if(q('.tail'))move('.tail',61,174,[620,0,0,-32],[1310,0,0,8],[1820,0,0,-29],[2290,0,0,15],[2830,0,0,-22],[3330,0,0,23],[3590,0,0,-23],[3960,0,0,12]);
  move('.badge',151,163,[600,0,0,43],[906,-4,-16,-15],[1180,0,-4,-7],[1790,0,0],[2190,-7,8,13],[3570,-7,8,13],[3950,0,0],[4410,0,-17,-14]);
  move('.eyes',110,99,[1750,0,0],[1840,0,0,0,1,.08],[1920,0,0],[3430,0,0],[3590,0,0,0,1,.08],[3730,0,0]);
  for(const el of [speech,who]){
    fade(el.firstElementChild,[0,0],[280,1],[1700,1],[1890,0]);
    fade(el.lastElementChild,[1940,0],[2130,1],[4060,1],[4400,0]);
  }
  for(const el of [brand,title])fade(el,[0,0],[235,1],[3870,1],[4230,0]);
  move('.swing',250,12,[0,0,0,-3],[1120,0,0,6],[1910,0,0,-6],[3020,0,0,9],[3910,0,0,-6],
    [4450,0,0,2],[4680,0,0,-13],[5100,0,0,8],[5500,0,0,-4]);
}
