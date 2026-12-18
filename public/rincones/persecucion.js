// El caso 112 tiene un reparto y unas calles propios. Las distancias están en
// coordenadas del mundo, de modo que ambos pisan los mismos obstáculos.
const routes = {
  mercado: ['El mercado', '¡Cuidado con los tomates!', '¡Por aquí no se reparte!'],
  canal: ['El puente del canal', '¡Por el puente gano tiempo!', '¡Tengo la manguera más larga!'],
  tejados: ['Los tejados', '¡Arriba no hay tráfico!', '¡También subimos escaleras!']
};
let previous;
export function choose(request, random = Math.random) {
  if(Object.hasOwn(routes,request))return request;
  try { previous=sessionStorage.getItem('ifj_112') || previous; } catch {}
  const options=Object.keys(routes).filter(key=>key!==previous);
  return options[Math.floor(random()*options.length)];
}
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const clamp=x=>Math.min(1,Math.max(0,x));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
const arch=x=>4*clamp(x)*(1-clamp(x));
const hues=['#df884f','#efbd79','#c56850','#f3ac68'];
const windowArt=`<rect width="43" height="65" rx="13" fill="#87432e"/>
 <rect x="6" y="6" width="31" height="53" rx="9" fill="#ffdb7a" stroke-width="2"/>
 <path d="M22 5v54M6 32h31"/><path d="M-5 63h54" stroke-width="8"/>`;
function awning(n,color){
  return repeat(n,i=>`<path d="M${i*32} 0h32v29a16 16 0 0 1-32 0Z" fill="${i%2?'#fff1c8':color}"/>`);
}
function facade(i){
  return `<g transform="translate(${i*165} ${75+i%3*25})">
    <rect width="165" height="290" fill="${hues[i%4]}"/>
    <path d="M-7 0 83-47 172 0v9H-7Z" fill="#ac4934"/>
    <use href="#arc" x="30" y="39"/><use href="#arc" x="96" y="39"/>
    <path d="M18 115h127M29 166h29m10 17h20" stroke="#98432d"/>
  </g>`;
}
const boxes=[570,905,1250];
const stacks=[690,1005,1320];
function street(route){
  if(route==='mercado')return `
    ${repeat(4,i=>`<g transform="translate(${400+268*i} 165)">
      <path d="M6 165V0H219v165" stroke-width="10"/>
      ${awning(7,i%2?'#427961':'#e45335')}
      <rect x="2" y="114" width="218" height="56" fill="#aa623c"/>
      ${repeat(9,j=>`<circle cx="${19+23*j}" cy="${106-j%2*10}" r="14" fill="${['#f5ba31','#e04928','#93af42'][j%3]}"/>`)}
    </g>`)}
    ${boxes.map(x=>`<g transform="translate(${x} 345)">
      ${repeat(3,i=>`<use href="#tom" x="${i*23-23}" y="-33"/>`)}
      <path d="M-40 0v-32h80V0Z" fill="#eb9c4a"/><path d="M-38-16h76M-27-24h1m52 16h1"/>
    </g>`).join('')}`;
  if(route==='canal')return `
    <path d="M396 264h1080v154H396Z" fill="#35849b"/>
    ${repeat(18,i=>`<path d="M${417+55*i} ${278+i%4*32}h33" stroke="#8fdadd"/>`)}
    <path d="M390 345H470Q895 93 1320 345h155v57h-235Q895 132 550 402H390Z" fill="#ffcd88"/>
    <path d="M470 345Q895 93 1320 345M470 305Q895 53 1320 305" stroke-width="9"/>
    ${repeat(11,i=>`<path d="M${470+85*i} ${345-126*arch(i/10)}v-40"/>`)}
    <g transform="translate(915 368)"><path d="M-70-15Q0 3 70-15L53 8H-49Z" fill="#673a2c"/>
    <path d="M0-15v-74l42 65H0" fill="#fff5ce"/></g>
    ${[455,1330].map(x=>`<g transform="translate(${x} 332)"><path d="M0 0v-149" stroke-width="9"/><rect x="-14" y="-180" width="28" height="42" rx="7" fill="#ffe478"/><path d="m-20-180 20-18 20 18Z" fill="#573341"/></g>`).join('')}`;
  return `
    ${repeat(8,i=>`<g transform="translate(${390+22*i} ${333-12*i})"><rect width="24" height="${14+i*12}" fill="#fcb561"/><rect x="${988-44*i}" width="24" height="${14+i*12}" fill="#fcb561"/></g>`)}
    <path d="M566 249h812v162H566Z" fill="#be5439"/>
    ${repeat(3,j=>`<g transform="translate(566 ${249+j*45})">${awning(25,j===1?'#cf5934':'#e78240')}</g>`)}
    ${stacks.map(x=>`<g transform="translate(${x} 249)"><rect x="-21" y="-49" width="42" height="49" fill="#984128"/><rect x="-29" y="-55" width="58" height="15" rx="3" fill="#ffad6a"/></g>`).join('')}`;
}
function elevation(route,x){
  if(route==='canal')return 126*arch((x-470)/850);
  const roof=route==='tejados';
  const base=roof?96*(clamp((x-378)/176)-clamp((x-1378)/176)):0;
  return base+(roof?stacks:boxes).reduce((h,c)=>h+(roof?96:84)*arch((x-c+104)/208),0);
}
function runner(chef,face,helmet){
  const suit=chef?'#fff2cd':'#2e4965';
  return `<g class="${chef?'runner':'firefighter'}">
   ${repeat(2,i=>`<g class="leg${i}"><path d="M0-46V-9" stroke-width="21"/><path d="M0-46V-12" stroke="${suit}" stroke-width="12"/><path d="M-9-13H8q21 2 17 13H-9Z" fill="#624134"/></g>`)}
   <g class="upper">
    <path d="M-32-37v-41q34-30 64 0v41Z" fill="${suit}"/>
    ${chef?'<path d="M-17-37v-41l17 11 18-11v41Z" fill="#d23824"/>':'<path d="M-28-49h56" stroke="#ffdf54" stroke-width="8"/>'}
    <g class="reach"><path d="M-13-68 17-44" stroke-width="22"/><path d="M-13-68 17-44" stroke="${suit}" stroke-width="13"/><circle cx="20" cy="-41" r="11" fill="#ffb881"/></g>
    ${chef?`<g transform="translate(-71 -175) scale(.63)" fill="#ffbc82" stroke-width="6">${face}</g><path d="M-57-143q-22 26-4 26t4-26Z" fill="#75deff"/>`:
      `<g transform="translate(0 -11) scale(1.19)">${helmet}</g>`}
   </g>
  </g>`;
}
export function frame(route,face,helmet){
  return `<svg xmlns="http://www.w3.org/2000/svg" class="scene chase" viewBox="0 0 500 410" fill="none" stroke="#2b1920" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Jaume sale de la pizzería perseguido por un bombero">
   <defs>
    <linearGradient id="sky112" x2="0" y2="1"><stop stop-color="#343658"/><stop offset="1" stop-color="#f49163"/></linearGradient>
    <g id="arc">${windowArt}</g>
    <g id="tom"><circle r="14" fill="#ee4326"/><path d="m-7-13 6 4 6-7" stroke="#356637"/></g>
   </defs>
   <rect width="500" height="410" fill="url(#sky112)"/>
   <circle cx="399" cy="51" r="30" fill="#ffe29a" stroke="none"/>
   <g class="distant" opacity=".8">${repeat(6,i=>`<path d="M${i*150} 285v-${152+i%3*28}l75-36 75 36v260Z" fill="#70506a"/>`)}</g>
   <g class="street">
    ${repeat(12,facade)}
    <rect y="319" width="2050" height="94" fill="#c37e52"/>
    ${repeat(36,i=>`<path d="M${i*53} ${367+i%3*16}h24" stroke="#854536"/>`)}
    <g transform="translate(0 53)">
     <rect width="350" height="276" fill="#ffbe63"/>
     <path d="M60 282V165a68 68 0 0 1 136 0v117Z" fill="#41202b"/>
     <use href="#arc" x="237" y="150"/>
     <rect width="352" height="54" rx="12" fill="#285944"/>
     <text x="176" y="38" text-anchor="middle" fill="#fff2bc" stroke="none" font-family="Georgia,serif" font-size="32" font-weight="bold">Il Forno di Jaume</text>
     <g transform="translate(0 56)">${awning(11,'#cc3922')}</g>
    </g>
    ${street(route)}
    <g transform="translate(1545 59)">
      <rect width="468" height="267" fill="#61404a"/>
      <path d="M116 285V120Q116 43 219 43T322 120V285Z" fill="#281927"/>
      <rect x="91" y="10" width="257" height="54" rx="9" fill="#b53e2b"/>
      <text x="218" y="46" font-family="system-ui" font-weight="900" font-size="26" text-anchor="middle" stroke="none" fill="#ffeab8">CALABOZO</text>
      <use href="#arc" x="30" y="110"/><use href="#arc" x="366" y="110"/>
    </g>
   </g>
   <g class="pursuit">${runner(false,face,helmet)}${runner(true,face,helmet)}</g>
   <g class="grille">${repeat(6,i=>`<rect x="${146+39*i}" y="98" width="13" height="273" rx="4" fill="#78636d"/>`)}
    <path d="M130 95h240v19H130Zm0 259h240v19H130Z" fill="#544553"/>
    <rect x="228" y="335" width="44" height="44" rx="8" fill="#ffab31"/><path d="M250 352v10" stroke-width="8"/>
   </g>
  </svg>`;
}

function actor(svg,selector){
  const body=svg.querySelector(selector);
  return {body,upper:body.querySelector('.upper'),arm:body.querySelector('.reach'), legs:[...body.querySelectorAll('.leg0,.leg1')]};
}
function pose(person,route,x,camera,amount,scale,lift){
  const swing=Math.sin(x/16)*amount;
  const bounce=Math.abs(swing)*10;
  const y=345+lift-elevation(route,x)-bounce;
  person.body.setAttribute('transform',`translate(${x-camera} ${y}) scale(${scale})`);
  person.upper.setAttribute('transform',`rotate(${9*amount+swing*3} 0 -45)`);
  person.arm.setAttribute('transform',`rotate(${swing*53} -13 -68)`);
  person.legs.forEach((leg,i)=>leg.setAttribute('transform',`rotate(${(i?1:-1)*(swing*52+8)} 0 -43)`));
}
export function chase(root,dialog,face,helmet,requested){
  const route=choose(requested);
  previous=route;
  try {sessionStorage.setItem('ifj_112',route);} catch {}
  const get=s=>root.querySelector(s);
  const scene=get('.scene'),title=get('h1'),speaker=get('strong'),speech=get('p');
  const originals=[title,speaker,speech].map(el=>el.textContent);
  const controls=[get('a'),get('label'),get('input')];
  const skip=document.createElement('button');
  skip.type='button';
  skip.textContent='Saltar escena →';
  skip.style.cssText='background:#ffcb54;color:#271822;padding:0 24px';
  const [name,excuse,reply]=routes[route];
  scene.insertAdjacentHTML('beforebegin',frame(route,face,helmet));
  const svg=get('.chase');
  svg.style.cssText='overflow:hidden;border-radius:22px;border:3px solid #41232b';
  const street=svg.querySelector('.street'),sky=svg.querySelector('.distant'),gate=svg.querySelector('.grille');
  const chef=actor(svg,'.runner'),fire=actor(svg,'.firefighter');
  scene.remove();
  controls.forEach(el=>el.style.display='none');
  controls[0].before(skip);
  title.textContent=name;
  let raf,started,finished=false;
  function end(){
    if(finished)return;
    finished=true;
    cancelAnimationFrame(raf);
    dialog.removeEventListener('close',end);
    if(!dialog.open)return;
    svg.replaceWith(scene);
    skip.remove();
    controls.forEach(el=>el.style.removeProperty('display'));
    [title,speaker,speech].forEach((el,i)=>el.textContent=originals[i]);
    get('main').focus({preventScroll:true});
  }
  skip.onclick=end;
  dialog.addEventListener('close',end,{once:true});
  function draw(t){
    const progress=clamp(t/5.65);
    const x=128+1636*progress;
    const cam=Math.min(1514,Math.max(0,x-294+44*smooth((t-5)/.65)));
    const pursuit=clamp((t-.53)/5.25);
    const fx=128+1518*pursuit;
    const lift=route==="tejados"?72*(smooth((x-385)/220)-smooth((fx-1340)/240)):0;
    street.setAttribute("transform","translate("+(-cam)+" "+lift+")");
    sky.setAttribute('transform','translate('+(-cam*.19)+' 0)');
    pose(chef,route,x,cam,1-smooth((t-5.45)/.2),.53+.47*smooth(t/.48),lift);
    pose(fire,route,fx,cam,1-smooth((t-5.58)/.2),smooth((t-.43)/.28)*1.12,lift);
    gate.setAttribute('transform','translate(0 '+(-400+400*smooth((t-5.75)/.36))+')');
    const line=t<2.8?excuse:t<5.7?reply:'¡Fin de la carrera!';
    if(speech.textContent!==line){
      speaker.textContent=t<2.8?'Jaume':'El bombero';
      speech.textContent=line;
    }
  }
  function tick(now){
    started??=now;
    const t=(now-started)/1000;
    if(t>=6.55)return end();
    draw(t);
    raf=requestAnimationFrame(tick);
  }
  draw(0);
  raf=requestAnimationFrame(tick);
}
