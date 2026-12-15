(()=>{
const CONFIG={
  acts:[
    [0,'Il Forno di Jaume','Pizza artesanal por encargo'],
    [6,'Todo empieza con una masa madre viva','Se cuida a diario.'],
    [22,'48 horas de paciencia','Más sabor y una corteza ligera.'],
    [38,'Estirada a mano','Cada base, una a una.'],
    [52,'Tú eliges','Hasta 5 dosis, máximo 2 por ingrediente.'],
    [74,'450° y a la brasa','Unos minutos de fuego.'],
    [90,'Lista para ti','Del horno a tu mesa.']
  ],
  colors:{cream:'#FFF4E0',baked:'#F6DFB5',ink:'#2B1B14',tomato:'#C8321E',fire:'#F29B26',gold:'#FFC93C',leaf:'#2F6B3A',crust:'#8A4B24'},
  ingredients:[['pepperoni','🍕',-42,-28],['cebolla','🧅',42,-30],['maiz','🌽',0,8],['bacon','🥓',-39,39],['york','🍖',46,33]],
  hint:'Desliza y mira cómo nace tu pizza ↓',order:'Haz tu pedido',stamp:'¡Lista!',
  desktop:700,mobile:600,scrub:.8,idle:2000,loader:1200
};
const root=document.querySelector('.historia'), scene=root.querySelector('.escena'), art=root.querySelector('.story-art'), foot=root.querySelector('.story-foot'), copy=root.querySelector('.story-text'), header=document.querySelector('.forno-header'), target=document.querySelector('#pizza-stage');
const C=CONFIG.colors, A=CONFIG.acts, menu=window.IFJ_MENU.INGREDIENTS;
const circle=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
const path=(d,fill)=>'<path d="'+d+'" fill="'+fill+'"/>';
const group=(id,body)=>'<g id="'+id+'">'+body+'</g>';
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const spots=repeat(8,i=>circle(Math.cos(i*.785)*87,Math.sin(i*.785)*87,4+i%3,C.crust));
const cheese=repeat(7,i=>circle(Math.cos(i*.9)*57,Math.sin(i*.9)*54,12,C.cream));
const toppings=CONFIG.ingredients.map(([id,icon,x,y],i)=>'<g data-x="'+x+'" data-y="'+y+'">'+(i===0?circle(0,0,14,C.tomato)+circle(-4,3,2,C.cream):i===1?path('M-16 0 Q0 -22 16 0 Q0 -11 -16 0Z','#bd84a1'):i===2?circle(-5,0,5,C.gold)+circle(4,4,5,C.gold):path('M-14 -7 Q-5 -12 3 -6 L15 -5 11 8 Q0 6 -14 10Z',i===3?'#ae6347':'#eea8a0'))+'</g>').join('');
const oven=group('horno',path('M-154 89V-28a154 142 0 0 1 308 0V89Z',C.crust)+path('M-114 80V-23a114 102 0 0 1 228 0V80Z',C.ink)+group('brillo',circle(0,0,86,C.fire)+circle(0,0,62,C.gold))+group('flames',repeat(3,i=>'<g transform="translate('+((i-1)*52)+' 0)">'+path('M-20 52Q-33 24 0 -43Q3 -7 17 2Q32 28 20 52Z',[C.tomato,C.fire,C.gold][i])+'</g>'))+path('M-155 79H155V95H-155Z',C.baked));
const svg='<svg viewBox="-200 -190 400 380" role="img" aria-label="Una masa madre se transforma en una pizza artesanal" stroke="'+C.ink+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><g id="camera">'+oven+
group('bote',path('M-44 -52H44L49 50Q48 62 34 64H-34Q-49 61 -49 50Z','#e7f2eb')+path('M-46 6Q-15 -8 12 3T46 1V49Q46 60 32 60H-33Q-46 60 -46 48Z',C.baked)+group('bubbles',circle(-21,22,5,C.cream)+circle(14,32,7,C.cream)+circle(4,11,4,C.cream))+path('M-53 -57Q-5 -75 53 -57L47 -45H-47Z',C.tomato))+
group('bol',path('M-65 19H65Q55 67 0 68Q-55 67 -65 19Z',C.cream))+group('scoop',circle(0,0,12,C.baked))+
group('reloj',circle(109,-95,29,C.cream)+'<path id="hand" d="M109 -95v-20m0 20 10 5" fill="none"/>')+group('sun',circle(-112,-96,15,C.gold))+group('moon',path('M-104 -115a18 18 0 1 0 12 30q-24 0 -12 -30Z',C.cream))+
group('pala',path('M-107 51Q-118 91 2 82L140 124l5 -12L36 68Q110 56 89 40Z',C.crust))+
group('pie',group('masa',circle(0,0,99,C.baked)+group('pores',circle(-34,-26,5,C.cream)+circle(23,-36,3,C.cream)+circle(41,16,6,C.cream)))+group('cornicione','<circle r="88" fill="none" stroke="#dc9851" stroke-width="13"/>')+group('salsa','<path pathLength="1" stroke-dasharray="1" d="M0 0c18 -18 33 12 6 22s-56 -14 -35 -42 72 -22 77 17 -38 67 -77 47 -48 -76 -4 -99 97 -6 106 40" fill="none" stroke="'+C.tomato+'" stroke-width="19"/>')+group('queso',cheese)+group('toppings',toppings)+group('albahaca',path('M-11 -7Q-5 -37 18 -34Q22 -11 -11 -7Z',C.leaf))+group('blisters',spots))+
group('manos',repeat(2,i=>'<g>'+path(i?'M132 -3q-35 -26 -44 -12l13 13q-27 -8 -29 2t31 25l32 6Z':'M-132 -3q35 -26 44 -12l-13 13q27 -8 29 2t-31 25l-32 6Z','#f4bd97')+'</g>'))+
group('harina',repeat(8,i=>circle(-110+i*31,22-(i%3)*16,2,C.cream)))+group('waves',CONFIG.ingredients.map(([, ,x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="18" fill="none" stroke="'+C.cream+'"/>').join(''))+group('vapor',repeat(3,i=>path('M'+(-37+i*35)+' -68q-12 -14 0 -25t0 -26','none')))+'</g></svg>';
art.innerHTML=svg;
const S=art.querySelector('svg'), el=id=>S.querySelector('#'+id), kids=id=>[...el(id).children];
const clip=n=>Math.min(1,Math.max(0,n)), mix=(a,b,t)=>a+(b-a)*t;
const blend=(a,b,t)=>'rgb('+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t))).join(',')+')';
const transform=(n,x=0,y=0,sx=1,sy=sx,rot=0)=>n.setAttribute('transform','translate('+x+' '+y+') rotate('+rot+') scale('+sx+' '+sy+')');
const opacity=(id,v)=>el(id).style.opacity=clip(v);
const names=CONFIG.ingredients.map(([id])=>menu.find(m=>m.id===id)?.name||id);
foot.innerHTML='<span class="story-hint"></span><span class="chips"></span><a class="btn-haz-pedido" href="#pedido">'+CONFIG.order+'</a>';
foot.querySelector('.chips').innerHTML=CONFIG.ingredients.map(([id],i)=>'<span title="'+names[i]+'"><img width="22" height="22" alt="'+names[i]+'" src="'+menu.find(item=>item.id===id).icon+'"></span>').join('');
const hint=foot.querySelector('.story-hint'), chips=foot.querySelector('.chips'), title=copy.querySelector('h1'), metric=copy.querySelector('strong');
header.insertAdjacentHTML('beforeend','<i class="story-progress" aria-hidden="true"></i>');
const B=A.map(a=>a[0]).concat(100);let active=-1;
let finishMix=0;
function render(value,staticView=false){
 const index=Math.max(0,A.findLastIndex(a=>value>=a[0])), local=clip((value-B[index])/(B[index+1]-B[index]));
 const phase=(i,a=0,b=1)=>clip(((value-B[i])/(B[i+1]-B[i])-a)/(b-a));
 const jar=phase(1,0,.2)*(1-phase(2,0,.15)), flatten=phase(3,0,.45), round=phase(3,.45,.82), heat=phase(5,0,.25)*(1-phase(6,0,.4)), ready=phase(6,0,.55);
 const dough=1-phase(1,0,.2)+phase(1,.55,.95);
 opacity('bote',jar*(1-.85*phase(1,.45,.86)));transform(el('bote'),-96*phase(1,.3,.75),0);
 opacity('bol',phase(1,.25,.48)*(1-phase(2,0,.18)));transform(el('bol'),0,22);
 const spoon=phase(1,.3,.65);opacity('scoop',Math.sin(spoon*Math.PI));transform(el('scoop'),-72*(1-spoon),-75*Math.sin(spoon*Math.PI));
 transform(el('camera'),0,0,1-.2*jar+.35*phase(1,.12,.55)*(1-phase(2,0,.45)));
 const size=.53*(1+.55*phase(2))+.18*round;
 transform(el('pie'),0,heat*29,size*(1+.9*flatten-.9*round)*(1-.45*heat),size*(.84-.72*flatten+.88*round)*(1-.45*heat),360*round);
 opacity('masa',dough);opacity('pores',phase(2));opacity('cornicione',round);
 const clock=phase(2,0,.12)*(1-phase(3,0,.15));opacity('reloj',clock);el('hand').setAttribute('transform','rotate('+720*phase(2)+' 109 -95)');
 const night=(1-Math.cos(phase(2)*4*Math.PI))/2;opacity('sun',clock*(1-night));opacity('moon',clock*night);
 const press=Math.sin(phase(3)*Math.PI*3)**2;opacity('manos',Math.sin(phase(3)*Math.PI));kids('manos').forEach((n,i)=>transform(n,(i?1:-1)*30*(1-press)));
 opacity('harina',Math.sin(phase(3)*Math.PI)*press);transform(el('harina'),0,-18*press);
 el('salsa').firstElementChild.style.strokeDashoffset=1-phase(4,0,.25);opacity('salsa',phase(4,0,.04));
 kids('queso').forEach((n,i)=>{const t=phase(4,.18+i*.016,.34+i*.016);n.style.transformBox='fill-box';n.style.transformOrigin='center';n.style.transform='scale('+(t+.15*Math.sin(t*Math.PI))+')'});
 let count=0;kids('toppings').forEach((n,i)=>{const t=phase(4,.32+i*.105,.49+i*.105);if(t===1)count++;n.style.opacity=clip(t*5);transform(n,+n.dataset.x,+n.dataset.y-125*(1-t)+7*Math.sin(t*2*Math.PI),1,1,(i%2?1:-1)*(1-t)*(24+i*12));chips.children[i].classList.toggle('on',t===1);const wave=kids('waves')[i],w=phase(4,.49+i*.105,.58+i*.105);wave.style.opacity=Math.sin(w*Math.PI);wave.style.transformBox='fill-box';wave.style.transformOrigin='center';wave.style.transform='scale('+(1+w)+')'});
 opacity('albahaca',phase(4,.9,1));transform(el('albahaca'),0,-45*(1-phase(4,.9,1)));
 opacity('horno',heat);transform(el('horno'),0,100*(1-heat));opacity('pala',heat);opacity('brillo',phase(5)*.4);opacity('blisters',phase(5,.45,.95));opacity('vapor',ready);
 if(staticView)return;
 finishMix=phase(6,.05,.38);
 const dark=heat>.64,bg=blend(blend(C.cream,C.baked,phase(2)),C.ink,heat);
 document.documentElement.style.setProperty('--p',value/100);document.documentElement.style.setProperty('--escena-bg',bg);document.documentElement.style.setProperty('--escena-fg',dark?C.cream:C.ink);
 root.dataset.act=index;header.classList.toggle('story-final',index===6&&root.getBoundingClientRect().bottom>=innerHeight*.95);header.classList.toggle('story-dark',dark);
 if(index!==active){copy.querySelector('small').textContent=index>0&&index<6?'Paso '+index+' de 5 · '+['','Masa madre','Reposo','Estirado','Ingredientes','Horno'][index]:index===6?CONFIG.stamp:'Il Forno di Jaume';title.textContent=A[index][1];if(index===0){title.innerHTML=[...A[0][1]].map((c,i)=>'<span style="--i:'+i+'">'+(c===' '?'&nbsp;':c)+'</span>').join('')}copy.querySelector('p').textContent=A[index][2];if(active>=0&&matchMedia('(pointer:coarse)').matches&&navigator.userActivation?.hasBeenActive)navigator.vibrate?.(10);active=index}
 metric.textContent=index===2?String(Math.round(48*phase(2))).padStart(2,'0')+' h':index===4?count+'/5 dosis':index===5?Math.round(20+430*phase(5))+' °C':'';
 hint.textContent=index===0?CONFIG.hint:'';chips.hidden=index!==4;
}
function cards(){const list=root.querySelector('.story-cards');list.replaceChildren();A.slice(1,6).forEach((a,i)=>{render(B[i+2]-.01,true);let clone=S.cloneNode(true);clone.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));clone.setAttribute('aria-label',a[1]);let card=document.createElement('article');card.append(clone);let h=document.createElement('h2');h.textContent=a[1];card.append(h,document.createTextNode(a[2]));list.append(card)});active=-1;render(0)}
cards();
const reduce=matchMedia('(prefers-reduced-motion: reduce)'), desk=matchMedia('(min-width: 720px)');
root.style.setProperty('--desktop',CONFIG.desktop+'svh');root.style.setProperty('--mobile',CONFIG.mobile+'svh');
let idle;const activity=()=>{root.classList.remove('idle');clearTimeout(idle);idle=setTimeout(()=>root.classList.add('idle'),CONFIG.idle)};
let ticking=false;
// El hueco conserva las medidas del editor mientras viaja su pizza real.
const slot=target?.parentElement;
const intro=document.querySelector('#pedido > div');
const flightLayer=document.createElement('div');
flightLayer.setAttribute('aria-hidden','true');
flightLayer.style.cssText='position:fixed;left:0;top:0;transform-origin:0 0;pointer-events:none;z-index:39';
function resetFlight(){
  if(flightLayer.isConnected){
    slot.append(target);
    flightLayer.remove();
    intro.style.removeProperty('transform');
    intro.style.removeProperty('transform-origin');
    art.style.removeProperty('opacity');
    foot.style.removeProperty('opacity');
    foot.style.removeProperty('visibility');
  }
  el('pie').style.removeProperty('opacity');
}
function flight(){
  if(!target||reduce.matches){resetFlight();return}
  const section=root.getBoundingClientRect();
  const released=scene.offsetHeight-section.bottom;
  header.classList.toggle('story-final',root.dataset.act==='6'&&released<innerHeight*.05);
  const reveal=released>0?1:finishMix;
  if(!reveal || section.bottom < -innerHeight){resetFlight();return}
  const dest=slot.getBoundingClientRect();
  const endY=dest.top+dest.height/2;
  const span=Math.max(scene.offsetHeight*.35,released+endY-scene.offsetHeight*.53);
  const t=clip(released/span);
  if(t===1){resetFlight();el('pie').style.opacity='0';return}
  const from=el('masa').firstElementChild.getBoundingClientRect();
  const ease=t*t*(3-2*t);
  const startX=from.left+from.width/2,startY=from.top+from.height/2+Math.max(0,released);
  const y=mix(startY,endY,t**6);
  const gap=section.bottom-y;
  const lane=clip((from.width*.9-gap)/(from.width*.9))*clip((intro.parentElement.getBoundingClientRect().bottom+90-y)/90)*clip((1-t)*5);
  const left=innerWidth>=1024;
  const right=Math.min(48,innerWidth*.12);
  const x=mix(mix(startX,dest.left+dest.width/2,ease),left?right:innerWidth-right,lane);

  const size=mix(mix(from.width,dest.width,ease),right*1.65,lane);
  if(!flightLayer.isConnected){
    flightLayer.append(target);
    document.body.append(flightLayer);
  }
  // Deja un pasillo lateral sin cambiar la altura del documento.
  intro.style.transformOrigin=left?'right center':'left center';
  intro.style.transform='scale('+(1-lane*right*2/innerWidth)+')';
  art.style.opacity=clip(1-released/65);
  foot.style.opacity=clip(1-released/65);
  foot.style.visibility=released>=65?'hidden':'visible';
  el('pie').style.opacity=1-reveal;
  flightLayer.style.opacity=reveal;
  flightLayer.style.transform='translate3d('+(x-size/2)+'px,'+(y-size/2)+'px,0) scale('+size/dest.width+')';
}
function native(){const r=root.getBoundingClientRect();render(100*clip(-r.top/(r.height-scene.offsetHeight)))}
function update(){ticking=false;if(reduce.matches)return;if(!window.ScrollTrigger||!window.gsap)native();flight()}
window.addEventListener('scroll',()=>{activity();if(!ticking){ticking=true;requestAnimationFrame(update)}},{passive:true});
window.addEventListener('resize',()=>requestAnimationFrame(flight));
new IntersectionObserver(([entry])=>root.classList.toggle('playing',entry.isIntersecting)).observe(root);
if(window.gsap&&window.ScrollTrigger){gsap.registerPlugin(ScrollTrigger);gsap.matchMedia().add({mobile:'(max-width:719px)',desktop:'(min-width:720px)',reduced:'(prefers-reduced-motion:reduce)'},ctx=>{if(ctx.conditions.reduced)return;const clock={v:0};const tl=gsap.timeline({scrollTrigger:{trigger:root,start:'top top',end:'bottom bottom',scrub:CONFIG.scrub,anticipatePin:1,invalidateOnRefresh:true,onToggle:self=>root.classList.toggle('playing',self.isActive||self.progress===0)},onUpdate:()=>{render(clock.v);flight()}});A.forEach(a=>tl.addLabel(a[1],a[0]));tl.to(clock,{v:100,duration:100,ease:'none'},0);art.style.setProperty('--tilt',ctx.conditions.mobile?0:6);return ()=>header.classList.remove('story-dark')})}
function wobble(){if(!reduce.matches)S.animate([{rotate:'0deg'},{rotate:'3deg'},{rotate:'-2deg'},{rotate:'0deg'}],{duration:420})}
art.addEventListener('pointerenter',wobble);art.addEventListener('pointerdown',wobble);
art.addEventListener('pointermove',e=>{if(desk.matches&&!reduce.matches){let r=art.getBoundingClientRect();S.style.rotate=((e.clientX-r.left)/r.width-.5)*12+'deg'}});art.addEventListener('pointerleave',()=>S.style.rotate='');
const cta=header.querySelector('#header-cta-btn');cta.addEventListener('pointermove',e=>{if(!desk.matches||reduce.matches)return;let r=cta.getBoundingClientRect();cta.style.translate=(clip((e.clientX-r.x)/r.width)*16-8)+'px '+(clip((e.clientY-r.y)/r.height)*16-8)+'px'});cta.addEventListener('pointerleave',()=>cta.style.translate='');
if(document.readyState!=='complete'&&!reduce.matches&&!sessionStorage.getItem('forno-story-seen')){const badge=document.createElement('output');badge.className='dough-loader';scene.append(badge);let start=performance.now();function load(t){let p=clip((t-start)/CONFIG.loader);badge.textContent=Math.floor(p*100)+' %';if(p>=1||document.readyState==='complete'){badge.remove();sessionStorage.setItem('forno-story-seen','1')}else requestAnimationFrame(load)}requestAnimationFrame(load)}
reduce.addEventListener('change',()=>{resetFlight();art.style.cssText='';header.classList.remove('story-dark');active=-1;render(0);update()});activity();update();
})();
