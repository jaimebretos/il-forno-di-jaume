// Cada decorado pasa entre la cocina y la celda. La lámpara, el umbral
// y el encuadre del último fotograma son comunes a las tres tomas.
const luces=Array.from({length:12},(_,i)=>{
  const x=35+42*i,y=87+42*(1-((x-260)/265)**2);
  return `<g transform="translate(${x} ${y})"><path d="M0 0v9" stroke-width="3"/><circle cy="11" r="6" fill="${i%2?'#ffcd53':'#fff4c4'}" stroke-width="2"/></g>`;
}).join('');
const casas=Array.from({length:11},(_,i)=>{
  const y=240+17*Math.cos(4*i);
  return `<g transform="translate(${i*54} ${y})"><path d="M0 135V0l26-10 28 10v135" fill="${['#ae5342','#de9461','#984436'][i%3]}"/>
    <path d="M13 18v12m23-12v12m-23 23v12m23-12v12" stroke="#ffe590" stroke-width="8"/></g>`;
}).join('');
const calle=`
<path fill="#31315a" d="M0 0H595V413H0Z"/>
<circle cx="331" cy="93" r="34" fill="#ffe59e" stroke="none"/>
<circle cx="345" cy="78" r="29" fill="#31315a" stroke="none"/>
<path d="M0 244Q124 221 202 142L229 148 246 141Q346 223 452 222L582 192V357H0Z" fill="#654260"/>
<path d="M178 169l24-27 27 6 17-7 32 25-42-9-8 22-10-19Z" fill="#ef7244" stroke="none"/>
<path d="M0 216H590V340H0Z" fill="#4a879c"/>
<path d="M81 226h50m159 4h51m-143 1h45m118-6h69" stroke="#8bd4d2" stroke-width="3"/>
<g stroke-width="3">${casas}</g>
<path d="M0 369H590V409H0Z" fill="#845357"/>
<path d="M0 87Q257 171 530 87" fill="none" stroke-width="3"/>${luces}
<path d="M0 115Q116 168 208 145M399 128l190-23" stroke-width="3" fill="none"/>
<path d="M77 139l18 3q8 17 20 3l20 4 9 23-19 6-7 24-40-7 5-27-15-9Z" fill="#5cafdf" stroke-width="3"/>
<path d="M150 148l30 1v30h-30z" fill="#ffebce" stroke-width="3"/>
<g stroke="none" fill="#ffe78b"><circle cx="128" cy="88" r="3"/><circle cx="95" cy="63" r="2"/><circle cx="399" cy="82" r="3"/><circle cx="187" cy="81" r="3"/></g>`;
export const caja=`<g stroke="#281720" stroke-width="4" stroke-linejoin="round">
 <g fill="#e13924"><circle cx="-24" cy="-32" r="15"/><circle cx="23" cy="-34" r="16"/><circle cy="-33" r="16"/></g>
 <path d="M-21-46l-6-5 4 9 9-5M20-44l6-8 1 11-13-7" fill="#78a341" stroke="#405431"/>
 <rect x="-47" y="-30" width="94" height="32" fill="#cc7238" rx="4"/>
 <path d="M-45-16h90"/><rect x="-40" y="-32" width="12" height="35" rx="3" fill="#ffc16b"/><rect x="28" y="-32" width="12" height="35" rx="3" fill="#ffc16b"/>
 <rect x="-19" y="-26" width="38" height="20" rx="4" fill="#ffe1a0" stroke-width="2"/><circle cy="-16" r="7" stroke="none" fill="#bf3221"/>
</g>`;
const lift=`
<rect width="500" height="413" fill="#312331"/>
<path d="M24 409V35H476V409M64 409V42H436V409" fill="#7e443a" stroke="#311922" stroke-width="12"/>
<path d="M75 310V52H425V310Z" fill="#532c38" stroke="#e29452"/>
<g class="cables" stroke="#ba7456" stroke-width="8" fill="none">
 ${[39,457].map(x=>`<path d="M${x} -550v970" stroke-dasharray="31 25"/>`).join('')}
</g>
<path d="M105 328V178l49-33v183m237 0V178l-49-33v183" fill="#985243" stroke="#c27f56"/>
<rect x="134" y="65" width="232" height="110" rx="35" fill="#ae653d"/>
<rect x="145" y="77" width="210" height="86" rx="27" fill="#271c2a" stroke="#ffbf60" stroke-width="4"/>
<g class="display" fill="#ffcb58" font-family="monospace" font-size="38" font-weight="900" stroke="none" text-anchor="middle">
 <text class="digit1" x="264" y="128">−1</text><text class="digit2" x="264" y="128">−2</text><text class="digit3" x="264" y="128">404</text>
 <path class="arrow" d="M314 96h13v17h10l-17 18-17-18h11Z"/>
</g>
<path d="M52 260h396" stroke="#fdc475" stroke-width="12"/>
<rect x="24" y="366" width="452" height="24" rx="6" fill="#ffc14a"/>
<path d="M34 378h430" stroke="#422b33" stroke-width="20" stroke-dasharray="22 19" transform="translate(178 0) skewX(-24)"/>`;

export function recorrido(svg,ruta,move,fade,burst,group){
  const q=s=>svg.querySelector(s);
  if(ruta==='pasillo'){
    move('.pan',0,0,[1890,0,0],[3470,1010,0]);
    for(const sel of ['.corridor','.web'])move(sel,0,0,[2370,-564,0],[3470,0,0]);
    return;
  }
  const pan=q('.pan');
  pan.replaceChildren(pan.firstElementChild);
  const fondo=group('via',ruta==='vicolo'?calle:lift);
  q('.pan').before(fondo);
  if(ruta==='vicolo'){
    move('.pan',0,0,[1650,0,0],[2240,610,0],[3340,1240,0]);
    move(fondo,0,0,[1650,-595,0],[2240,0,0],[2800,52,0],[3390,614,0]);
    for(const sel of ['.corridor','.web'])move(sel,0,0,[2750,-564,0],[3440,0,0]);
    const obstaculo=group('pomodori',caja);
    q('.swing').before(obstaculo);
    move(obstaculo,0,0,[2170,-95,402,0,1,1,'linear'],[3200,562,402]);
    burst(103,386,2330,'#ffecb6',.48);
    burst(325,386,2640,'#ffecb6',.48);
  }else{
    q('.pan').setAttribute('clip-path','url(#wall)');
    move('.pan',0,0,[1720,0,0],[2160,0,-413]);
    move(fondo,0,0,[1720,0,413],[2160,0,0],[2300,0,8],[2450,0,0],[2970,0,0],[3430,0,-420]);
    move('.cables',0,0,[2000,0,0],[3070,0,-440]);
    fade('.digit1',[2270,1],[2300,0]);
    fade('.digit2',[2270,0],[2300,1],[2570,1],[2600,0]);
    fade('.digit3',[2570,0],[2600,1]);
    move('.arrow',305,122,[2000,0,-4],[2250,0,5],[2500,0,-4],[2740,0,5],[2970,0,-4]);
    for(const sel of ['.corridor','.web'])move(sel,0,0,[2960,0,417],[3380,0,-8],[3470,0,0]);
    burst(322,116,2640,'#ffd267',.52);
    burst(146,389,3280,'#f2bc93',.6);
  }
}

// Desfase en el salto para que cada personaje esquive el cajón a su paso.
// En el montacargas ambos flotan a la vez y se comprimen en la frenada.
export function paso(ruta,i){
  const curva=(centro,radio)=>Math.max(0,1-((i-centro)/radio)**2);
  if(ruta==='vicolo'){
    const salto=curva(5,2),sigue=curva(7.5,2);
    return {y:-84*salto,g:-82*sigue,giro:-14*salto,bote:-104*salto,vuelta:-30*salto,aplastar:0};
  }
  if(ruta==='ascensor'){
    const salto=curva(6,4),freno=curva(11,1.3);
    return {y:-55*salto+21*freno,g:-44*salto+16*freno,giro:10*salto,bote:-111*salto+20*freno,vuelta:33*salto,aplastar:.13*freno};
  }
  return {y:0,g:0,giro:0,bote:0,vuelta:0,aplastar:0};
}
