(()=>{
const chapters=[
 [0,'El origen','Cuatro ingredientes.','Ningún atajo.','Harina de fuerza, agua fría, sal y levadura. Antes de encender el horno, hacemos un hueco en la harina y vertemos el agua.','El origen'],
 [14,'La hidratación','El punto exacto','de agua.','Al principio, la mezcla es áspera y se pega a los dedos. Amasamos despacio hasta que se vuelve lisa y elástica, capaz de atrapar el aire.','La hidratación'],
 [27,'La espera','48 horas','de silencio.','En frío, la masa madura poco a poco. Bajo la superficie asoman burbujas diminutas. Con cada hora, el aroma se hace más intenso y el sabor gana profundidad.','La espera'],
 [43,'El boleado y el estirado','Manos,','nunca rodillo.','Boleamos cada porción y, con las yemas de los dedos, empujamos el aire hacia fuera. Dejamos intacto el borde, el cornicione, para que se hinche en el horno.','El estirado'],
 [56,'El equilibrio','Menos','es más.','Extendemos el tomate triturado a mano, repartimos la mozzarella fresca y terminamos con albahaca y aceite de oliva. Lo justo para que la base conserve su textura.','El equilibrio'],
 [73,'El golpe de calor','Más de 400 °C.','Dos minutos.','El aire atrapado se expande y el borde se hincha. Mientras el queso burbujea, la corteza se llena de pequeñas manchas tostadas, como la piel de un leopardo.','El horneado'],
 [88,'El corte','Crujiente por fuera,','nube por dentro.','Al cortar el borde se escucha un crujido. Dentro, entre los huecos de la miga, están esas 48 horas de espera. Bienvenido a Il Forno di Jaume.','El corte']
];
const $=s=>document.querySelector(s),root=$('.historia'),scene=$('.escena'),art=$('.story-art'),copy=$('.story-text'),foot=$('.story-foot');
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const spark='<path d="M0 -14Q1 -2 11 0Q1 2 0 14Q-2 2 -11 0Q-2 -2 0 -14Z" fill="#ffbe30" stroke-width="2.5"/>';
const wheat=`<path d="M0 10Q-3 -65 0 -98" fill="none"/>${repeat(4,i=>`<path transform="translate(0 ${-16-i*17})" d="M0 0Q-21 -2 -17 -22Q0 -17 0 0Q21 -2 17 -22Q0 -17 0 0" fill="#fcbb43"/>`)}<path d="M0 -85Q-15 -99 0 -119Q15 -99 0 -85" fill="#ffda75"/>`;
const leaf='<path d="M0 0Q-50 0 -56 -51Q-4 -46 0 0" fill="#6ba755"/><path d="M-5 -5L-34 -31" fill="none" stroke-width="3"/>';
const trees=repeat(3,i=>`<path transform="translate(${i*33} ${i%2*19})" d="M0 8Q-21 6 -10 -54Q0 -116 11 -49Q21 5 0 8" fill="#728548"/>`);
scene.insertAdjacentHTML('afterbegin',`<svg class="land" aria-hidden="true" viewBox="0 0 1400 230" preserveAspectRatio="none">
<g id="hills"><path d="M0 48Q220 13 465 151T920 135T1400 58V230H0Z" fill="#efd29a"/>
<g transform="translate(1170 83)">${trees}<path fill="#fff3cd" d="M95 30V-30l40 -30 40 30v60Z"/><path d="M85 -26l50 -41 50 41Z" fill="#cb5832"/><path d="M126 12v-19a9 9 0 0 1 18 0v19" fill="#834f2c"/></g>
<g transform="translate(54 97)">${trees}</g>
<path d="M0 99Q135 49 437 152T966 149T1400 76V230H0Z" fill="#bbc277"/>
<path d="M0 84Q230 116 363 178T747 177T1110 149T1400 110V230H0Z" fill="#f3c778"/>
<path d="M0 140Q105 133 350 209M0 174Q95 163 275 230M1400 151Q1298 125 1120 190M1400 184Q1301 162 1180 220" fill="none" stroke="#dc9850" stroke-width="8"/>
<path d="M0 196Q200 166 383 207T851 196T1400 199V230H0Z" fill="#f7dfb2"/></g></svg>`);
art.innerHTML=`<svg viewBox="-250 -250 500 500" stroke="#41261c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Una bolita de masa se convierte en tu pizza">
<defs><pattern id="cloth" patternUnits="userSpaceOnUse" width="36" height="36" patternTransform="rotate(12)"><rect width="36" height="36" fill="#fff8e4"/><path d="M9 0V36M0 9H36" stroke="#e55039" opacity=".54" stroke-width="18" stroke-linecap="butt"/></pattern></defs>
<g id="halo"><path d="M-192 -18C-204 -138 -87 -184 17 -165S204 -131 198 -11S93 166 -34 163S-198 94 -192 -18" fill="#ffe2a4" stroke="none"/>
<g id="rays" stroke="#e68330" stroke-width="4">${repeat(16,i=>`<path transform="rotate(${i*22.5})" d="M0 -180v-${i%2?7:15}"/>`)}</g></g>
<g id="board"><ellipse cy="131" rx="186" ry="19" fill="#ca8945" opacity=".25" stroke="none"/>
<path d="M-208 103L-76 68L195 99L99 154Q91 160 75 158L-209 116Z" fill="url(#cloth)" stroke-width="3"/>
<path d="M-165 78v16a165 35 0 0 0 330 0V78" fill="#c57837"/>
<ellipse cy="77" rx="165" ry="36" fill="#ffcf83"/><path d="M-125 81q32 8 62 7M90 88l34 -6M-77 108l26 2" fill="none" stroke="#c37a36" stroke-width="3"/></g>
<g id="grain" stroke-width="3.6"><g transform="translate(-130 39) rotate(-35)">${wheat}</g><g transform="translate(-111 30) rotate(-14) scale(.91)">${wheat}</g>
<g transform="translate(136 45) rotate(112)">${leaf}</g><g transform="translate(131 33) rotate(71) scale(1.3)">${leaf}</g></g>
<g id="sky"><circle cx="-137" cy="-111" r="36" fill="#ffbf35"/><path id="night" d="M-117 -142a37 37 0 1 0 10 54q-52 -1 -10 -54" fill="#fffbce"/>
<g transform="translate(117 -112)"><circle r="49" fill="#fcab37"/><circle r="40" fill="#fff8e2" stroke-width="3"/><path id="hand" d="M0 -28V0L17 7" fill="none"/><circle r="5" fill="#dc4a2d"/></g></g>
<g id="origin">
 <g id="bag"><path d="M-50 -43L-60 -76L-37 -72L-19 -78L2 -73L26 -79L54 -73L47 -43C86 36 61 66 44 66H-52Q-92 59 -50 -43" fill="#ffda91"/>
 <path d="M-53 -45Q0 -38 50 -45" fill="none" stroke="#984d21" stroke-width="9"/>
 <path d="M-63 -15Q0 -5 61 -15L66 34Q0 45 -68 34Z" fill="#cc3b26" stroke-width="3"/>
 <text y="20" text-anchor="middle" stroke="none" fill="#fff9db" font-family="Fredoka" font-size="26" font-weight="600">Harina</text></g>
 <g id="pour"><path d="M-30 -48Q-9 -125 22 -61L61 43L-76 48Z" fill="#fff9ed" stroke="none"/>
 ${repeat(18,i=>`<circle class="snow" cx="${i*37%83-41}" cy="${-93+i*27%95}" r="${2+i%5}" fill="#fff" stroke="none" style="animation-delay:-${i*.083}s"/>`)}</g>
 <g id="pitcher">
 <path d="M38 -36Q98 -55 65 21L39 35" fill="none" stroke-width="13"/>
 <path d="M-72 -59H45Q34 -19 50 9Q73 70 0 70Q-69 70 -49 10Q-31 -26 -72 -59Z" fill="#ceebec"/>
 <path d="M-36 0Q-16 -9 7 0T39 0Q75 61 0 62Q-59 60 -36 0" fill="#75bfd3" stroke="none"/>
 <path d="M-31 16l-2 15" stroke="#fff" stroke-width="8"/>
 </g>
 <path id="water" d="M9 -103Q-5 -90 0 0" stroke="#67b1d0" stroke-width="15" fill="none" pathLength="1" stroke-dasharray="1"/>
 <g id="salt"><rect x="-32" y="-35" width="64" height="80" rx="14" fill="#fffbeb"/><path d="M-33 -29Q-35 -65 0 -62T33 -29Z" fill="#83ac97"/><path d="M-15 -44h1m13 -5h1m14 4h1" stroke-width="6"/><path d="M-6 2h12v17H-6Z" fill="#ffcc5d"/></g>
 <g id="crystals">${repeat(12,i=>`<rect class="snow" style="animation-delay:-${i*.084}s" x="${-72+i*5}" y="${-103+i*8}" width="7" height="7" fill="#fff" stroke-width="1"/>`)}</g>
 <g id="flour"><path d="M-144 72Q-147 57 -113 44L-71 4Q-51 -26 -14 -15L38 -16Q64 -13 94 27L126 47Q177 77 103 83Q-6 104 -127 83Z" fill="#fff9e8"/>
 <path d="M-58 3Q0 27 52 0M-90 53l24 -18M81 42l13 12" fill="none" stroke="#ebcc91" stroke-width="8"/>
 <ellipse id="pool" cy="0" rx="47" ry="9" stroke="none" fill="#81cde0"/></g>
</g>
<g id="rough"><path d="M-124 46Q-150 19 -103 -8Q-89 -52 -57 -40Q-35 -76 2 -51Q42 -76 66 -32Q101 -43 111 2Q154 32 118 63Q63 107 -84 78Q-120 77 -124 46Z" fill="#f3c779"/>
<path d="M-106 4Q-92 -11 -52 6Q-58 -30 -17 -16M32 52Q16 16 48 7Q63 -14 87 2M-52 43L-18 54" stroke="#fff1cb" stroke-width="13" fill="none"/></g>
<g id="oven"><path d="M-202 126V28a202 202 0 0 1 404 0V126Z" fill="#ac482c"/>
<g transform="translate(0 26)">${repeat(11,i=>`<path transform="rotate(${i*16.36-81.8})" d="M-26 -197L26 -197L19 -148L-19 -148Z" fill="${i%2?'#ee8838':'#ffc065'}" stroke-width="3"/>`)}</g>
<path d="M-148 107V24a148 148 0 0 1 296 0V107Z" fill="#481f1b"/>
<path d="M-204 95H204V128H-204Z" fill="#ec963f"/><path d="M-201 64H-151M151 64H201" fill="none"/>
${repeat(5,i=>`<g transform="translate(${(i-2)*51} 72)"><g class="fire" style="animation-delay:-${i*.23}s"><path d="M-31 0Q-42 -46 -16 -77L-8 -52Q12 -80 1 -${i%2?139:108}Q61 -62 29 0" fill="#ff6c20" stroke="#ff9d1c"/><path d="M-17 0Q-19 -32 7 -67Q7 -42 19 -28L15 0" fill="#ffdc54" stroke="none"/></g></g>`)}
<path d="M-116 88Q0 65 119 89L209 130L192 146L70 106Q-123 120 -116 88" fill="#cf8539"/></g>
<g id="dough"><g class="breathe">
<path d="M-132 28C-129 -30 -91 -82 -18 -89C56 -101 119 -62 131 15Q147 94 0 92Q-141 94 -132 28Z" fill="#f6c477"/>
<path d="M-127 19C-109 -99 69 -128 115 -15C139 42 79 74 -19 70Q-129 66 -127 19" fill="#fff2c9" stroke="none"/>
<path d="M-90 -22Q-77 -44 -54 -51M-42 -57l7 -2" stroke="#fffef0" stroke-width="10" fill="none"/>
<g id="face"><g fill="#f89774" stroke="none"><ellipse cx="-70" cy="33" rx="17" ry="9"/><ellipse cx="70" cy="33" rx="17" ry="9"/></g>
<g class="blink" id="eyes">${[-49,49].map(x=>`<ellipse cx="${x}" cy="13" rx="9" ry="13" fill="#3c2018" stroke="none"/><circle cx="${x-2}" cy="9" r="3" fill="white" stroke="none"/>`).join('')}</g>
<path id="sleep" d="M-63 13q13 14 26 0M37 13q13 14 26 0" fill="none"/>
<path d="M-13 25Q0 43 13 25" fill="none"/></g>
<g id="sprout" transform="translate(6 -86)"><g transform="rotate(-14) scale(.78)">${leaf}</g><g transform="scale(-1 1) rotate(7)">${leaf}</g></g>
</g></g>
<g id="air" fill="#ffe4a3" stroke="#dc9d47" stroke-width="2">${repeat(10,i=>`<circle transform="rotate(${i*36})" cy="-${65+i%3*7}" r="${4+i%4}"/>`)}</g>
<g id="stars">${[[-170,-128],[160,-98],[196,40],[-180,64],[76,-161]].map(([x,y],i)=>`<g transform="translate(${x} ${y}) scale(${i%2?.74:1.15})"><g class="float" style="animation-delay:-${i*.44}s">${spark}</g></g>`).join('')}</g>
<g id="steam" fill="none" stroke="#b65d28">${repeat(3,i=>`<path class="steam" style="animation-delay:-${i*.6}s" d="M${(i-1)*38} -137q-15 -15 0 -29t0 -28"/>`)}</g>
<g id="pizza">
 <circle r="138" fill="#edac53"/>
 <circle r="132" fill="#ffdf94" stroke="none"/>
 <g id="toast" stroke="none">
 <circle r="122" fill="none" stroke="#d88a39" stroke-width="24"/>
 ${repeat(39,i=>`<ellipse transform="rotate(${i*137})" cy="-${119+i%12}" rx="${2+i%7}" ry="${2+i%4}" fill="${i%3?'#8a401f':'#512618'}"/>`)}</g>
 <g id="tomato"><circle r="110" fill="#ce3821" stroke="#96361d" stroke-width="3"/><path d="M-89 15A91 91 0 0 1 36 -82M84 -20Q103 28 56 70" fill="none" stroke="#ef6240" stroke-width="8"/></g>
 <g id="cheese" stroke-width="2" stroke="#f4d198" fill="#fffbed">
 ${repeat(17,i=>`<g transform="rotate(${i*137}) translate(0 -${Math.sqrt(i)*20})"><rect width="43" height="12" rx="6" x="-21" y="-6" transform="rotate(${i*31})"/></g>`)}</g>
 <g id="herbs">${repeat(7,i=>`<g transform="rotate(${i*137}) translate(0 -${30+i*8})"><g transform="rotate(${i*17}) scale(.59)">${leaf}</g><path d="M-39 17Q-50 30 -39 31T-39 17" fill="#ffc739" stroke-width="2"/></g>`)}</g>
</g>
<g id="hands">${[-1,1].map(x=>`<g transform="scale(${x} 1)"><g class="palm"><path d="M205 40L153 54Q76 27 80 5Q80 -4 105 3Q73 -20 87 -28Q94 -34 114 -20Q93 -41 106 -46Q116 -50 148 -24Q129 -61 148 -55L201 -4Z" fill="#f9b985"/><path d="M205 -12L223 38L195 49L175 -6Z" fill="#df482a"/></g></g>`).join('')}</g>
<g id="dust">${repeat(13,i=>`<circle transform="rotate(${i*27.7})" cy="-155" r="${3+i%5}" fill="white" stroke="none"/>`)}</g>
<g id="cut">
 <ellipse cy="111" rx="180" ry="19" fill="#bd7931" opacity=".22" stroke="none"/>
 <path d="M-185 55Q-198 -46 -99 -75Q11 -122 115 -62Q193 -29 191 68Q142 111 -32 102Q-178 100 -185 55Z" fill="#cd7530"/>
 <path d="M-180 62Q-187 -24 -81 -52Q46 -89 126 -21Q174 9 166 75Q87 108 -81 94Q-161 90 -180 62Z" fill="#ffce71"/>
 <path d="M-164 56Q-169 -15 -63 -41Q54 -66 122 1Q150 27 148 64Q39 97 -108 77Q-151 73 -164 56" fill="#fff0bc" stroke="#f7ad50"/>
 <g fill="#eaba70" stroke="#c78648" stroke-width="3">
 <path d="M-141 48Q-154 13 -100 -4Q-70 2 -94 43Q-119 66 -141 48Z"/>
 <path d="M-73 7Q-57 -36 -16 -25Q4 6 -39 31Q-80 36 -73 7Z"/>
 <path d="M9 35Q14 -4 47 -8Q93 2 65 43Q37 64 9 35Z"/>
 <path d="M85 56Q75 9 106 21Q137 30 134 54Q107 78 85 56Z"/>
 <ellipse cx="-38" cy="56" rx="31" ry="10"/><ellipse cx="-11" cy="22" rx="9" ry="13"/>
 <ellipse cx="9" cy="-19" rx="10" ry="8"/><ellipse cx="-87" cy="60" rx="10" ry="6"/>
 <ellipse cx="19" cy="65" rx="12" ry="5"/><ellipse cx="72" cy="61" rx="8" ry="5"/></g>
 <path d="M-121 -50l14 -6M-77 -67l24 -6M-6 -80h16M51 -72l29 10M131 -36l14 11M165 1l4 14" stroke="#71351a" stroke-width="13"/>
 <g transform="translate(39 -77) rotate(-23) scale(.8)">${leaf}</g><g transform="translate(37 -75) scale(-1 1)">${leaf}</g>
</g>
</svg>`;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=v=>Math.min(1,Math.max(0,v)),mix=(a,b,t)=>a+(b-a)*t;
const ease=v=>v*v*(3-2*v);
const nodes=Object.fromEntries([...scene.querySelectorAll('[id]')].map(n=>[n.id,n]));
const show=(id,v)=>{nodes[id].style.opacity=clamp(v);nodes[id].style.visibility=v<=0?'hidden':'visible'};
const move=(id,x,y,sx=1,sy=sx,r=0)=>nodes[id].setAttribute('transform',`translate(${x} ${y}) rotate(${r}) scale(${sx} ${sy})`);
const palms=art.querySelectorAll('.palm');
const title=copy.querySelector('h1'),eyebrow=copy.querySelector('small'),desc=copy.querySelector('p');
const nav=document.createElement('nav');
nav.className='chapters';nav.ariaLabel='Capítulos de la historia';
scene.append(nav);
const go=i=>{
  const pct=[0,19,37,50,71,82,100][i];
  scrollTo({top:root.offsetTop+(root.offsetHeight-scene.offsetHeight)*pct/100,behavior:'smooth'});
};
chapters.forEach((c,i)=>{
  const button=document.createElement('button');
  button.ariaLabel=button.title=c[5];
  button.onclick=()=>i===6?scrollTo({top:root.offsetTop+root.offsetHeight-scene.offsetHeight,behavior:'smooth'}):go(i);
  nav.append(button);
});
foot.innerHTML='<button><span></span><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v15m-6 -6 6 6 6 -6"/></svg></button><a href="https://fornodijaume.com/bottega/">Ver recetas en La Bottega →</a>';
const hint=foot.querySelector('span');
let active=-1;
foot.querySelector('button').onclick=()=>nav.children[active+1]?.click();
function chapter(i){
  if(i===active)return;
  active=i;
  $('#counter').textContent='0'+(i+1)+' / 07';
  root.dataset.act=i;
  const c=chapters[i];
  eyebrow.textContent=c[1];
  title.replaceChildren(c[2],Object.assign(document.createElement('em'),{textContent:c[3]}));
  desc.textContent=c[4];
  hint.textContent=i===0?'Mezcla los ingredientes':'Siguiente paso';
  [...nav.children].forEach((btn,j)=>j===i?btn.setAttribute('aria-current','step'):btn.removeAttribute('aria-current'));
  art.firstChild.setAttribute('aria-label',c[2]+' '+c[3]);
}
const color=(a,b,f)=>'rgb('+a.map((v,i)=>Math.round(mix(v,b[i],f))).join(',')+')';
function bake(p,oven,reveal,F){
  show('pizza',reveal);
  show('toast',F(77,87));
  nodes.cheese.classList.toggle('melting',oven>.7);
  const sauce=F(55,61);
  move('tomato',0,0,sauce);
  for(const [id,start,delta] of [['cheese',59,.31],['herbs',65,.75]]){
    [...nodes[id].children].forEach((piece,i)=>{
      const t=F(start+i*delta,start+i*delta+3);
      piece.style.opacity=t;
      piece.style.translate='0 '+(-65*(1-t))+'px';
    });
  }
}
let frame=0,progress=0;
function draw(snap=false){
  frame=0;
  const box=root.getBoundingClientRect(),h=scene.offsetHeight;
  const release=Math.max(0,h-box.bottom);
  document.body.classList.toggle('in-story',box.bottom>h*.87&&!reduced.matches);
  if(reduced.matches)return;
  const goal=100*clamp(-box.top/Math.max(1,box.height-h));
  progress=snap||release||Math.abs(progress-goal)<.025?goal:mix(progress,goal,.24);
  if(progress!==goal)queue();
  paint(progress,goal);
}
function paint(p,goal=p){
  const F=(a,b)=>ease(clamp((p-a)/(b-a)));
  document.documentElement.style.setProperty('--p',p/100);
  const index=chapters.reduce((n,c,i)=>p>=c[0]?i:n,0);
  chapter(index);
  const enter=index?F(chapters[index][0],chapters[index][0]+2.6):1;
  const next=chapters[index+1]?.[0]||105,exit=F(next-2.6,next);
  copy.style.opacity=1-.64*Math.min(1,Math.abs(progress-goal))*(1-enter+exit);
  copy.style.transform='translateY('+((1-enter-exit)*22)+'px)';
  const rest=F(24,30)-F(39,44),flat=F(41,45),round=F(44,49),hands=F(42,46)-F(53,57),reveal=F(46,49),oven=F(72,79)-F(84,90),ready=F(86,92),cut=F(92,99);
  const press=Math.sin(Math.PI*3*clamp((p-44)/11))**2;
  const dark=F(70,77)-F(85,91),night=rest*.5*(1-Math.cos(4*Math.PI*clamp((p-27)/14)));
  const base=[255,244,223].map((v,i)=>mix(mix(v,[247,222,178][i],F(0,14)-F(85,96)),[215,219,240][i],night));
  scene.style.background=color(base,[53,28,30],dark);
  document.body.classList.toggle('story-dark',dark>.53);
  show('hills',1-.65*rest-dark);show('halo',1-rest-dark);
  move('halo',0,0,1,1,p*.39);
  nodes.hills.setAttribute('transform','translate(0 '+(p<50?p:100-p)+')');
  show('rays',1-F(1,9)+ready);move('rays',0,0,1,1,p*.5);
  show('board',1-round);move('board',0,60*round);
  show('grain',1-F(1,6));move('grain',0,0,1);
  const flour=F(0,6),water=F(5,9),salt=F(9,12),rough=F(14,18),smooth=F(18,25);
  show('origin',1-rough);
  move('bag',-108+62*flour,-66-61*flour,.85,.85,-9+145*flour);
  show('bag',1-F(4,7));show('pour',F(0,2)-F(5,7));
  move('flour',0,39*(1-flour),.54+.46*flour);
  move('pitcher',111-24*water,-52-56*water,.85,.85,-46*water);
  show('pitcher',1-F(8,10));show('water',F(6,7)-F(9,10));
  nodes.water.style.strokeDashoffset=1-water;
  show('pool',water);show('salt',F(7,9)-F(12,14));
  move('salt',-99,-126,.8,.8,143*salt);show('crystals',F(9,10)-F(12,14));
  show('rough',rough-smooth);move('rough',0,0,1+.07*Math.sin(p*1.7),1-.1*Math.sin(p*1.7));
  show('sky',rest);move('sky',0,-44*(1-rest));show('night',night);
  move('hand',0,0,1,1,720*clamp((p-27)/14));
  show('dough',smooth-reveal);show('sprout',0);
  show('face',1-F(42,45));show('sleep',rest);show('eyes',1-rest);
  const grow=F(27,42),size=.8+.36*grow;
  move('dough',0,16-32*grow+58*(flat-round),size+.21*flat-.33*round+.06*press,size-.8*flat+1.12*round-.09*press,round*9);
  show('air',grow*(1-F(41,44)));move('air',0,0,.7+grow*.3);
  show('hands',hands);palms.forEach(n=>n.setAttribute('transform',`translate(${105*(1-hands)-60*press} ${14*press}) rotate(${-9*press})`));
  show('dust',hands*press);move('dust',0,0,.85+press*.42);
  show('oven',oven);move('oven',0,160*(1-oven),.78+.22*oven);
  show('stars',.8-rest-.6*hands-oven);move('stars',0,0,1,1,6*Math.sin(p*.1));
  show('steam',ready);move('steam',0,65*cut);
  if(index===2||index===5){
    const value=index===2?'La espera · '+Math.round(48*clamp((p-27)/14))+' h':'El golpe de calor · '+Math.round(20+430*F(73,80))+' °C';
    if(eyebrow.textContent!==value)eyebrow.textContent=value;
  }
  bake(p,oven,reveal*(1-cut),F);
  const zoom=(1-.14*(1-F(46,55))+.04*press)*(1-.28*oven)*(1+.08*F(78,87)+.46*cut);
  move('pizza',0,65*oven-32*cut+22*(1-F(46,50)),zoom,zoom*(1-.72*oven)*(1-.55*cut)*(.65+.35*F(46,50)),-23*(1-F(48,55)));
  show('cut',cut);move('cut',0,38*(1-cut),.72+.28*cut,.55+.45*cut,-5*(1-cut));

}
function queue(){if(!frame)frame=requestAnimationFrame(()=>draw())}
function init(){
  const cards=$('.story-cards');
  cards.replaceChildren();
  if(reduced.matches){
    chapters.forEach((c,i)=>{
      paint([4,18,37,50,71,82,100][i]);
      const card=document.createElement('article'),svg=art.firstChild.cloneNode(true);
      svg.querySelectorAll('[id]').forEach(n=>{
        if(n.id==='cloth')n.id='cloth'+i;else n.removeAttribute('id');
      });
      svg.querySelectorAll('[fill="url(#cloth)"]').forEach(n=>n.setAttribute('fill','url(#cloth'+i+')'));
      card.innerHTML='<h2>'+c[2]+' '+c[3]+'</h2><p>'+c[4]+'</p>';
      card.prepend(svg);cards.append(card);
    });
    cards.insertAdjacentHTML('beforeend','<a class="recipes" href="https://fornodijaume.com/bottega/">Ver recetas en La Bottega →</a>');
    chapter(0);title.textContent='La historia de una pizza';desc.textContent='';eyebrow.textContent='Il Forno di Jaume';
    active=-1;copy.style.cssText='';scene.style.cssText='';
    document.body.classList.remove('story-dark');
    document.documentElement.style.setProperty('--p',0);
    return;
  }
  draw(true);
}
new IntersectionObserver(([e])=>root.classList.toggle('visible',e.isIntersecting)).observe(root);
window.addEventListener('scroll',queue,{passive:true});
window.addEventListener('resize',queue);
window.addEventListener('pageshow',init);
reduced.addEventListener('change',init);
init();
})();
