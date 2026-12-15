(()=>{
const chapters=[
 [0,'Pamplona · Navarra','Il Forno','di Jaume','Pizza artesanal por encargo.','El comienzo'],
 [9,'01 / Masa madre','Todo empieza','con vida','Harina, agua y un poquito de mimo cada día.','La masa madre','masa-madre'],
 [24,'02 / Reposo','48 horas','sin prisa','La masa crece y gana sabor mientras descansa.','El reposo','reposo-48h'],
 [40,'03 / A mano','Del centro','al borde','Las manos estiran la masa y dejan el aire en la orilla.','El estirado','estirada'],
 [55,'04 / Ingredientes','Ahora eliges','tú','Hasta cinco dosis, dos por ingrediente. La mozzarella va aparte.','Los ingredientes','ingredientes'],
 [74,'05 / Horno de piedra','A fuego','vivo','El borde se dora y la mozzarella empieza a burbujear.','El horno','horno-450'],
 [91,'06 / Recién hecha','¡Lista','para ti!','Elige tu pizza y reserva una franja de recogida con tu invitación.','Al pedido']
];
const $=s=>document.querySelector(s),root=$('.historia'),scene=$('.escena'),art=$('.story-art'),copy=$('.story-text'),foot=$('.story-foot'),pizza=$('#pizza-stage'),slot=pizza.parentElement;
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
<g id="jar"><path d="M-95 -93L-110 -69V82Q-110 110 -80 110H80Q110 110 110 82V-69L95 -93Z" fill="#d9efe6"/>
<path d="M-101 3Q-69 -20 10 5T101 0V82Q101 101 78 101H-78Q-101 101 -101 82Z" fill="#ffdb94" stroke="none"/>
<path d="M-92 -55v36M-92 -7v8M92 48v30" stroke="white" stroke-width="9"/>
<g id="lid"><path d="M-100 -115Q0 -130 100 -115L125 -69Q112 -50 88 -66Q60 -49 39 -66Q5 -46 -23 -65Q-54 -49 -81 -64Q-104 -48 -124 -67Z" fill="url(#cloth)"/><path d="M-106 -92Q0 -81 106 -92" fill="none" stroke-width="9"/><path d="M42 -89q-34 -46 -43 -21t43 21q50 -36 52 -12t-52 12l-18 40m18 -40 26 36" fill="none" stroke="#9a592a"/></g>
${repeat(7,i=>`<circle class="float" style="animation-delay:-${i*.34}s" cx="${i*24-72}" cy="${79-i%3*13}" r="${4+i%3*2}" fill="#fff4cc" stroke-width="2"/>`)}</g>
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
<g id="hands">${[-1,1].map(x=>`<g transform="scale(${x} 1)"><g class="palm"><path d="M205 40L153 54Q76 27 80 5Q80 -4 105 3Q73 -20 87 -28Q94 -34 114 -20Q93 -41 106 -46Q116 -50 148 -24Q129 -61 148 -55L201 -4Z" fill="#f9b985"/><path d="M205 -12L223 38L195 49L175 -6Z" fill="#df482a"/></g></g>`).join('')}</g>
<g id="dust">${repeat(13,i=>`<circle transform="rotate(${i*27.7})" cy="-155" r="${3+i%5}" fill="white" stroke="none"/>`)}</g>
<g id="stars">${[[-170,-128],[160,-98],[196,40],[-180,64],[76,-161]].map(([x,y],i)=>`<g transform="translate(${x} ${y}) scale(${i%2?.74:1.15})"><g class="float" style="animation-delay:-${i*.44}s">${spark}</g></g>`).join('')}</g>
<g id="steam" fill="none" stroke="#b65d28">${repeat(3,i=>`<path class="steam" style="animation-delay:-${i*.6}s" d="M${(i-1)*38} -137q-15 -15 0 -29t0 -28"/>`)}</g>
<circle id="anchor" r="137" opacity="0"/></svg>`;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=v=>Math.min(1,Math.max(0,v)),mix=(a,b,t)=>a+(b-a)*t;
const ease=v=>v*v*(3-2*v);
const travel=document.createElement('div');
travel.className='travel';
travel.setAttribute('aria-hidden','true');
const intro=$('#pedido > div');
const nodes=Object.fromEntries([...scene.querySelectorAll('[id]')].map(n=>[n.id,n]));
const show=(id,v)=>{nodes[id].style.opacity=clamp(v);nodes[id].style.visibility=v<=0?'hidden':'visible'};
const move=(id,x,y,sx=1,sy=sx,r=0)=>nodes[id].setAttribute('transform',`translate(${x} ${y}) rotate(${r}) scale(${sx} ${sy})`);
const palms=art.querySelectorAll('.palm');
const title=copy.querySelector('h1'),eyebrow=copy.querySelector('small'),desc=copy.querySelector('p');
const nav=document.createElement('nav');
nav.className='chapters';nav.ariaLabel='Capítulos de la historia';
scene.append(nav);
const go=i=>{
  if(i>=chapters.length){$('#pedido').scrollIntoView({behavior:'smooth'});return}
  const pct=i===0?0:(chapters[i][0]+chapters[i+1][0])*.5;
  scrollTo({top:root.offsetTop+(root.offsetHeight-scene.offsetHeight)*pct/100,behavior:'smooth'});
};
chapters.forEach((c,i)=>{
  const button=document.createElement('button');
  button.ariaLabel=button.title=c[5];
  button.onclick=()=>i===6?scrollTo({top:root.offsetTop+root.offsetHeight-scene.offsetHeight,behavior:'smooth'}):go(i);
  nav.append(button);
});
foot.innerHTML='<button><span></span><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v15m-6 -6 6 6 6 -6"/></svg></button><a href="#pedido">Haz tu pedido →</a>';
const hint=foot.querySelector('span');
let active=-1;
foot.querySelector('button').onclick=()=>nav.children[active+1]?.click();
function chapter(i){
  if(i===active)return;
  active=i;
  root.dataset.act=i;
  const c=chapters[i];
  eyebrow.textContent=c[1];
  title.replaceChildren(c[2],Object.assign(document.createElement('em'),{textContent:c[3]}));
  desc.textContent=c[4];
  hint.textContent=i===0?'Descubre la historia':'Siguiente paso';
  [...nav.children].forEach((btn,j)=>j===i?btn.setAttribute('aria-current','step'):btn.removeAttribute('aria-current'));
  art.firstChild.setAttribute('aria-label',c[2]+' '+c[3]);
}
const color=(a,b,f)=>'rgb('+a.map((v,i)=>Math.round(mix(v,b[i],f))).join(',')+')';
function restore(){
  if(!travel.isConnected)return;
  slot.append(pizza);travel.remove();
  for(const n of pizza.querySelectorAll('.pizza-cheese rect,.topping-piece')){
    if(n.classList.contains('topping-piece'))n.classList.add('landed');
    n.style.removeProperty('opacity');n.style.removeProperty('scale');n.style.removeProperty('translate');
  }
  intro.style.removeProperty('transform');
  intro.style.removeProperty('transform-origin');
}
// La pizza del editor se viste por capas, entra al horno y vuelve a su hueco.
function fly(p,release,h,oven,reveal){
  if(!reveal||release>=h*1.6){restore();return}
  const dest=slot.getBoundingClientRect(),endY=dest.top+dest.height/2;
  const t=clamp(release/Math.max(h*.4,h-110));
  if(t>=1){restore();return}
  const from=nodes.anchor.getBoundingClientRect(),b=ease(t);
  const y=mix(from.top+from.height/2+release+from.width*.235*oven,endY,t**6);
  const gap=h-release-y;
  const lane=clamp(1-gap/from.width)*clamp((intro.parentElement.getBoundingClientRect().bottom+90-y)/90)*clamp((1-t)*5);
  const left=innerWidth>=1024,edge=Math.min(48,innerWidth*.12);
  const x=mix(mix(from.left+from.width/2,dest.left+dest.width/2,b),left?edge:innerWidth-edge,lane);
  const size=mix(mix(from.width*(1-.28*oven),dest.width,b),edge*1.65,lane);
  if(!travel.isConnected){travel.append(pizza);document.body.append(travel)}
  intro.style.transformOrigin=left?'right center':'left center';
  intro.style.transform='scale('+(1-lane*edge*2/innerWidth)+')';
  travel.style.opacity=reveal;
  travel.style.transform=`translate3d(${x-size/2}px,${y-size*(1-.72*oven)/2}px,0) scale(${size/dest.width},${size*(1-.72*oven)/dest.width}) rotate(${-16*(1-b)*(1-clamp((p-50)/14))}deg)`;
  travel.style.setProperty('--toast',.45*ease(clamp((p-78)/10)));
  travel.style.setProperty('--sauce',ease(clamp((p-55)/6)));
  pizza.querySelectorAll('.pizza-cheese rect,.topping-piece').forEach((n,i)=>{
    const topping=n.classList.contains('topping-piece');
    const k=clamp((p-(topping?64:59)-(i%14)*(topping?.48:.29))/3);
    if(!topping){n.style.opacity=k;return}
    n.style.scale=k+.19*Math.sin(Math.PI*k);
    n.style.translate='0 '+(-45*(1-k)**2)+'px';
  });
}
let frame=0,progress=0;
function draw(snap=false){
  frame=0;
  const box=root.getBoundingClientRect(),h=scene.offsetHeight;
  const release=Math.max(0,h-box.bottom);
  document.body.classList.toggle('in-story',box.bottom>h*.87&&!reduced.matches);
  if(reduced.matches){
    chapter(0);restore();document.body.classList.remove('story-dark');
    copy.style.cssText=foot.style.cssText='';
    scene.style.background='';
    return;
  }
  const goal=100*clamp(-box.top/Math.max(1,box.height-h));
  progress=snap||release||Math.abs(progress-goal)<.025?goal:mix(progress,goal,.24);
  if(progress!==goal)queue();
  const p=progress,F=(a,b)=>ease(clamp((p-a)/(b-a)));
  document.documentElement.style.setProperty('--p',p/100);
  if(box.bottom<-h){restore();document.body.classList.remove('story-dark');return}
  const index=chapters.reduce((n,c,i)=>p>=c[0]?i:n,0);
  chapter(index);
  const enter=index?F(chapters[index][0],chapters[index][0]+2.6):1;
  const next=chapters[index+1]?.[0]||105,exit=F(next-2.6,next);
  copy.style.opacity=1-.64*Math.min(1,Math.abs(progress-goal))*(1-enter+exit);
  copy.style.transform='translateY('+((1-enter-exit)*22)+'px)';
  foot.style.opacity=clamp(1-release/55);
  foot.style.visibility=release>55?'hidden':'visible';
  const jar=F(5,14)-F(20,29),rest=F(21,30)-F(36,43),flat=F(39,46),round=F(45,53),hands=F(38,43)-F(50,56),reveal=F(49,54),oven=F(72,79)-F(88,95),ready=F(90,96);
  const press=Math.sin(Math.PI*3*clamp((p-41)/12))**2;
  const dark=F(71,77)-F(88,94);
  const night=rest*.5*(1-Math.cos(4*Math.PI*clamp((p-24)/16)));
  const warm=F(20,41)-F(85,97);
  const base=[255,244,223].map((v,i)=>mix(mix(v,[255,224,175][i],warm),[226,202,223][i],night));
  scene.style.background=color(base,[53,28,30],dark);
  document.body.classList.toggle('story-dark',dark>.53);
  show('hills',1-.7*warm-dark);show('halo',1-.55*jar-.6*warm-dark);
  move('halo',0,0,1+.12*rest,1+.12*rest,p*.38);
  nodes.hills.setAttribute('transform','translate(0 '+(p<50?p:100-p)+')');
  show('rays',1-F(2,10)+ready);
  move('rays',0,0,1,1,p*.6);
  show('board',1-round);move('board',0,24*jar+64*round,1);
  show('grain',1-F(3,10));move('grain',0,24*jar,1+.4*jar);
  show('sky',rest);move('sky',0,-44*(1-rest));show('night',night);
  move('hand',0,0,1,1,720*clamp((p-24)/16));
  show('jar',jar);move('jar',0,131*(1-jar),.83+.17*jar);
  move('lid',0,-150*(1-jar),1,1,22*(1-jar));
  show('dough',1-reveal);show('sprout',1-F(3,9));
  show('face',1-F(41,49));show('sleep',rest);show('eyes',1-rest);
  const size=1-.36*jar+.15*rest;
  move('dough',0,-13*jar-11*rest+49*(flat-round),size+.26*flat-.23*round+.065*press,size-.68*flat+1.15*round-.09*press,-5*jar+round*14);
  show('hands',hands);palms.forEach(n=>n.setAttribute('transform',`translate(${90*(1-hands)-20*press} ${25*press}) rotate(${-9*press})`));
  show('dust',hands*press);move('dust',0,0,.92+press*.4);
  show('oven',oven);move('oven',0,160*(1-oven),.77+.23*oven);
  show('stars',1-.65*jar-rest-.6*hands-oven);move('stars',0,0,1+.16*ready,1+.16*ready,9*Math.sin(p*.1));
  art.style.opacity=clamp(1-release/150);
  show('steam',ready*clamp(1-release/50));
  if(index===2||index===5){
    const value=index===2?Math.round(48*clamp((p-24)/15))+' h de reposo':Math.round(20+430*F(74,84))+' °C en piedra';
    if(eyebrow.textContent!==value)eyebrow.textContent=value;
  }
  fly(p,release,h,oven,reveal);
}
function queue(){if(!frame)frame=requestAnimationFrame(()=>draw())}
function init(){
  const cards=$('.story-cards');
  cards.innerHTML=reduced.matches?chapters.slice(1,6).map((c,i)=>`<article><img alt="" src="/assets/cartoon/paso${i+1}-${c[6]}.svg"><h2>${c[2]} ${c[3]}</h2>${c[4]}</article>`).join(''):'';
  draw(true);
}
new IntersectionObserver(([e])=>root.classList.toggle('visible',e.isIntersecting)).observe(root);
window.addEventListener('scroll',queue,{passive:true});
window.addEventListener('resize',queue);
window.addEventListener('pageshow',init);
reduced.addEventListener('change',init);
init();
})();
