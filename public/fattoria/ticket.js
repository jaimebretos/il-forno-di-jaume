import {star} from './buildings.js';
const ticket=document.getElementById('machine');
const resultText=document.getElementById('box-result');
const revealButton=document.getElementById('reveal-ticket');
const continueButton=document.getElementById('continue-farm');
let current, canvas, ctx, dragging=false, last, filled=new Set(), pointerId;
const COLS=24, ROWS=10;
ticket.addEventListener('touchmove',event=>{
  if (canvas && !canvas.hidden && event.cancelable) event.preventDefault();
},{passive:false});
ticket.addEventListener('wheel',event=>{ if (dragging) event.preventDefault(); },{passive:false});
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function remember(id){try{sessionStorage.setItem('ifj_ticket_'+id,'revealed')}catch{}}
function known(id){try{return sessionStorage.getItem('ifj_ticket_'+id)==='revealed'}catch{return false}}
function reveal() {
  const already = current && known(current.id);
  if(!current)return;
  dragging=false;
  last=null;
  if (pointerId!==undefined && canvas?.hasPointerCapture(pointerId)) canvas.releasePointerCapture(pointerId);
  pointerId=undefined;
  ticket.classList.add('revealed');
  ticket.querySelector('.ticket-symbols')?.removeAttribute('aria-hidden');
  ticket.classList.toggle('winner',current.won);
  revealButton.hidden=true;
  if(canvas)canvas.hidden=true;
  const bonuses = [];
  if (current.consolation?.coins) bonuses.push('Mini recompensa: +' + current.consolation.coins + ' monedas');
  if (current.consolation?.wood) bonuses.push('Mini recompensa: +' + current.consolation.wood + ' leñas');
  if (current.consolation?.chestCoins) bonuses.push('Cofre de Consolación: +' + current.consolation.chestCoins + ' monedas');
  const result = !current.won ? 'Esta vez no hay código de premio.'
    : current.code?.startsWith('DEMO-') ? '¡Tres estrellas! Este boleto no genera una invitación.'
    : '¡Tres estrellas! ' + (current.label || 'Premio') + ' · Tu código · ' + current.code;
  resultText.textContent = [result, ...bonuses].join(' · ');
  if(current.won && current.type !== 'invite' && !current.code?.startsWith('DEMO-') && !already) celebrate(current);
  remember(current.id);
  continueButton.hidden=false;
  ticket.dispatchEvent(new CustomEvent('ticket-revealed', { detail: current.id }));

}
function cover() {
  canvas.width=720;canvas.height=360;ctx=canvas.getContext('2d');
  ctx.fillStyle='#D7B97A';ctx.fillRect(0,0,720,360);
  ctx.strokeStyle='#B18B4D';ctx.lineWidth=2;
  for(let x=-360;x<720;x+=26){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+360,360);ctx.stroke()}
  ctx.fillStyle='#2B1B14';ctx.font='bold 39px Nunito, sans-serif';ctx.textAlign='center';ctx.fillText('RASCA TU COSECHA',360,170);
  ctx.font='25px Nunito, sans-serif';ctx.fillText('Desliza el dedo para descubrirla',360,215);
}
function point(event){
  if (!canvas || canvas.hidden) return null;
  const r=canvas.getBoundingClientRect();
  if (r.width<=0 || r.height<=0) return null;
  const x=(event.clientX-r.left)/r.width*720,y=(event.clientY-r.top)/r.height*360;
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  return {x:Math.max(0,Math.min(720,x)),y:Math.max(0,Math.min(360,y))};
}
function scratch(p) {
  if (!p || !dragging || canvas.hidden || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return;
  ctx.globalCompositeOperation='destination-out';ctx.lineWidth=84;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(last?.x??p.x,last?.y??p.y);ctx.lineTo(p.x,p.y);ctx.stroke();
  const start=last||p,steps=Math.min(80,Math.max(1,Math.ceil(Math.hypot(p.x-start.x,p.y-start.y)/10)));
  for(let step=0;step<=steps;step++){
    const x=start.x+(p.x-start.x)*step/steps,y=start.y+(p.y-start.y)*step/steps;
    for(let cy=0;cy<ROWS;cy++)for(let cx=0;cx<COLS;cx++){
      if(Math.hypot((cx+.5)*720/COLS-x,(cy+.5)*360/ROWS-y)<42)filled.add(cy*COLS+cx);
    }
  }
  last=p;
  if(filled.size>COLS*ROWS*.45)reveal();
}
export function updateTicket(result) {
  if(!result || current?.id===result.id)return;
  current=result;filled.clear();last=null;dragging=false;pointerId=undefined;
  ticket.replaceChildren();ticket.classList.remove('revealed','winner');resultText.textContent='';continueButton.hidden=true;
  const symbols=document.createElement('div');symbols.className='ticket-symbols';symbols.setAttribute('aria-hidden','true');
  const ingredients=window.IFJ_MENU.INGREDIENTS.filter(i=>i.icon);
  const offset=[...result.id].reduce((n,c)=>n+c.charCodeAt(0),0);
  const starCount=result.won?3:offset%3;
  for(let i=0;i<3;i++){
    const cell=document.createElement('div');cell.className='ticket-symbol';
    if((i+offset)%3<starCount){cell.innerHTML=star;cell.setAttribute('aria-label','Estrella')}
    else {
      // A losing ticket combines zero, one or two stars with menu ingredients.
      const ing=ingredients[(offset+i*7)%ingredients.length];
      const img=document.createElement('img');img.src=ing.icon;img.alt=ing.name;cell.append(img);
    }
    symbols.append(cell);
  }
  ticket.append(symbols);
  canvas=document.createElement('canvas');canvas.className='scratch-cover';canvas.setAttribute('aria-hidden','true');ticket.append(canvas);cover();
  canvas.addEventListener('pointerdown',event=>{if(canvas.hidden||!event.isPrimary)return;event.preventDefault();dragging=true;last=null;pointerId=event.pointerId;canvas.setPointerCapture(event.pointerId);scratch(point(event))});
  canvas.addEventListener('pointermove',event=>{if(dragging && pointerId===event.pointerId)scratch(point(event))});
  const stop=()=>{dragging=false;last=null};
  canvas.addEventListener('pointerup',stop);canvas.addEventListener('pointercancel',stop);canvas.addEventListener('lostpointercapture',stop);
  revealButton.hidden=false;
  if(result.revealedAt != null || known(result.id))reveal();

}
export const pendingTicket=()=>Boolean(current && !ticket.classList.contains('revealed'));
revealButton.onclick=reveal;
continueButton.onclick=()=>{
  const plot=document.querySelector('#plots .plot-action:not(:disabled)');
  if(plot) { plot.scrollIntoView({block:'center',behavior:reduced.matches?'auto':'smooth'});plot.focus({preventScroll:true}); }
};

// La rueda presenta el resultado firmado por el servidor, sin volver a sortear.
function celebrate(prize) {
  const keys=['wine','dessert','pizza','order'];
  const index=keys.indexOf(prize.type);
  if(index<0)return;
  const dialog=document.createElement('dialog');
  dialog.className='reward-wheel';
  dialog.setAttribute('aria-label','Has ganado un regalo');
  dialog.innerHTML='<button class="wheel-close" aria-label="Cerrar">×</button><small>LA COSECHA DORADA</small><h2>¡Hay un regalo para ti!</h2><div class="wheel-pointer" aria-hidden="true">▼</div><div class="wheel-disc" aria-hidden="true"><span>Vino</span><span>Postre</span><span>Pizza</span><span>Pedido</span></div><p role="status">Descubriendo tu regalo…</p><button class="wheel-done">Ver mi código</button>';
  document.body.append(dialog);
  const former=document.activeElement;
  const finish=()=>{
    if(!dialog.isConnected)return;
    dialog.querySelector('p').textContent=prize.label;
    dialog.querySelector('.wheel-done').textContent=prize.preview?'Volver a probar':'Ver mi código';
    dialog.classList.add('finished');
  };
  dialog.querySelector('.wheel-close').onclick=()=>dialog.close();
  dialog.querySelector('.wheel-done').onclick=()=>dialog.close();
  dialog.onclose=()=>{dialog.remove();former?.focus({preventScroll:true})};
  dialog.showModal();
  const angle=1440-index*90;
  const disc=dialog.querySelector('.wheel-disc');
  disc.style.transform='rotate('+angle+'deg)';
  if(reduced.matches)finish();
  else disc.animate([{transform:'rotate(0deg)'},{transform:'rotate('+angle+'deg)'}],
    {duration:3200,easing:'cubic-bezier(.15,.7,.15,1)',fill:'forwards'}).finished.then(finish).catch(finish);
}


// Acceso visual limitado al despliegue de revisión. No compra boletos ni emite premios.
if(location.hostname === 'fix-premios-invitados.il-forno-di-jaume.pages.dev'){
  const controls=document.createElement('aside');
  controls.className='wheel-preview';
  controls.innerHTML='<strong>Prueba la ruleta</strong><p>Vista de la animación. No consume monedas ni genera códigos.</p><label>Regalo <select aria-label="Regalo de prueba"><option value="wine">Vino</option><option value="dessert">Postre</option><option value="pizza">Pizza gratis</option><option value="order">Pedido gratis</option></select></label><button type="button">Girar la ruleta</button>';
  ticket.before(controls);
  controls.querySelector('button').onclick=()=>{
    const choice=controls.querySelector('select');
    celebrate({type:choice.value,label:'Vista previa · '+choice.selectedOptions[0].textContent,preview:true});
  };
  if(new URLSearchParams(location.search).has('ruleta')){
    const tab=document.querySelector('[data-go="tickets"]');
    queueMicrotask(()=>tab?.click());
  }
}
