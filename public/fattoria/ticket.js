import {rewards, promoCode} from './rewards.js';
const previewHost = location.hostname === 'fix-premios-invitados.il-forno-di-jaume.pages.dev';
const symbolsByType = {invite:'💌', wine:'🍷', dessert:'🍰', pizza:'🍕', order:'🎁'};
const playable = prize => Boolean(rewards[prize.type] && (promoCode.test(prize.code) || (previewHost && prize.code?.startsWith('DEMO-'))));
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
    : !playable(current) ? 'Este boleto no incluye una invitación.'
    : current.code.startsWith('DEMO-') ? 'Tres estrellas · Ruleta de prueba'
    : '¡Tres estrellas! ' + (current.label || 'Premio') + ' · Tu código · ' + current.code;
  resultText.textContent = [result, ...bonuses].join(' · ');
  if(current.won && playable(current) && !already && current.revealedAt == null) {
    showPass({...current, preview:current.code.startsWith('DEMO-')}, true);
  }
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
  const starCount=result.won && playable(result)?3:offset%3;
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

// Cada sector corresponde al premio ya asignado. Girar no cambia el resultado.
let qrReady;
function loadQR() {
  if (window.QRCode) return Promise.resolve();
  return qrReady ??= new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';
    script.integrity='sha384-3zSEDfvllQohrq0PHL1fOXJuC/jSOO34H46t6UQfobFOmxE5BpjjaIJY5F2/bMnU';
    script.crossOrigin='anonymous';
    script.onload=resolve;
    script.onerror=()=>{qrReady=null;reject(new Error('QR'));};
    document.head.append(script);
  });
}

export function showPass(prize, spin=false) {
  const keys=Object.keys(symbolsByType), index=keys.indexOf(prize.type);
  if(index<0 || (prize.preview ? !previewHost : !promoCode.test(prize.code)))return;
  const dialog=document.createElement('dialog'), former=document.activeElement;
  const code=prize.preview?'MUESTRA-'+prize.type.toUpperCase():prize.code;
  const url=prize.preview?location.origin+'/fattoria/?ruleta': 'https://fornodijaume.com/?codigo='+encodeURIComponent(code)+'#pedido';
  dialog.className='reward-wheel';
  dialog.setAttribute('aria-label','La cosecha dorada');
  dialog.innerHTML=`
    <button class="wheel-close" aria-label="Cerrar">×</button>
    <small>${prize.preview?'VISTA PREVIA':'LA COSECHA DORADA'}</small>
    <h2 role="status">¡Tres estrellas!</h2>
    <div class="wheel-stage" aria-hidden="true">
      <div class="wheel-disc">${keys.map((key,i)=>'<span style="--angle:'+i*72+'deg">'+symbolsByType[key]+'</span>').join('')}</div>
      <div class="wheel-hand">👆</div>
    </div>
    <button class="wheel-spin" hidden>Girar la ruleta</button>
    <button class="wheel-result" hidden>Ver mi QR</button>
    <div class="wheel-pass" hidden>
      <canvas hidden role="img"></canvas>
      <p>Preparando tu QR…</p>
      <strong></strong>
      <div class="wheel-tools" hidden><button>Guardar</button><button>Compartir</button></div>
      <a>Reservar con mi código</a>
    </div>`;
  const get=selector=>dialog.querySelector(selector);
  get('.wheel-close').onclick=()=>dialog.close();
  dialog.onclose=()=>{dialog.remove();former?.focus({preventScroll:true})};
  document.body.append(dialog);
  dialog.showModal();
  const pass=get('.wheel-pass'), canvas=get('canvas'), note=get('p'), link=get('a');
  const label=rewards[prize.type].label;
  canvas.setAttribute('aria-label',label+' · '+code);
  get('strong').textContent=code;
  if(prize.preview){
    link.textContent='Volver a probar';
    link.href='#';
    link.onclick=e=>{e.preventDefault();dialog.close()};
  } else {
    // El QR impreso conserva el destino canónico. El botón continúa en este origen.
    link.href='/pizzas/?codigo='+encodeURIComponent(code)+'#pedido';
  }
  loadQR().then(()=>window.paintInvite(canvas,url,code,{label,preview:prize.preview})).then(()=>{
    canvas.hidden=false;
    note.hidden=true;
    get('.wheel-tools').hidden=false;
    const [save,share]=dialog.querySelectorAll('.wheel-tools button');
    share.hidden=!navigator.canShare;
    for(const button of [save,share])button.onclick=async()=>{
      try{await window.saveInvite(canvas,code,button===share)}
      catch{note.hidden=false;note.textContent='No se ha podido guardar la tarjeta. Haz una captura.'}
    };
  }).catch(()=>{
    note.textContent=prize.preview?'Muestra sin valor. QR no disponible.':'No se pudo cargar el QR. Puedes usar el código directamente.';
  });
  const title=get('h2'), stage=get('.wheel-stage'), disc=get('.wheel-disc');
  function finish(){
    title.textContent=symbolsByType[prize.type]+' '+label;
    stage.hidden=true;
    pass.hidden=false;
    dialog.scrollTop=0;
    if(!reduced.matches && spin && pass.animate)pass.animate([{opacity:0,transform:'translateY(12px) scale(.93)'},{opacity:1,transform:'none'}],{duration:320});
  }
  if(!spin)return finish();
  const turn=1440-index*72;
  const hand=get('.wheel-hand'), start=get('.wheel-spin'), result=get('.wheel-result');
  hand.hidden=true;
  result.onclick=()=>{
    result.hidden=true;
    finish();
    link.focus({preventScroll:true});
  };
  function landed(){
    if(!dialog.open || dialog.classList.contains('finished'))return;
    hand.hidden=true;
    disc.style.transform='rotate('+turn+'deg)';
    title.textContent=label;
    dialog.classList.add('finished');
    result.hidden=false;
  }
  function rotate(){
    start.hidden=true;
    if(!dialog.open)return;
    if(!disc.animate)return landed();
    try {
      hand.hidden=false;
      hand.animate([
        {opacity:0,transform:'rotate(-73deg) scale(1.14)'},
        {opacity:1,transform:'rotate(-55deg)',offset:.35},
        {opacity:1,transform:'rotate(26deg)',offset:.75},
        {opacity:0,transform:'rotate(49deg) scale(1.1)'}
      ],{duration:1200,fill:'forwards'});
      const animation=disc.animate([
        {transform:'rotate(0deg)'},
        {transform:'rotate(81deg)',offset:.15,easing:'cubic-bezier(.15,.64,.19,1)'},
        {transform:'rotate('+turn+'deg)'}
      ],{duration:3200,delay:420});
      animation.onfinish=animation.oncancel=landed;
    } catch {landed()}
  }
  // Con movimiento reducido el giro solo se reproduce a petición.
  if(reduced.matches){
    start.hidden=false;
    start.onclick=rotate;
    const skip=document.createElement('button');
    skip.textContent='Ver resultado sin animación';
    skip.onclick=()=>{start.hidden=true;skip.remove();landed()};
    start.addEventListener('click',()=>skip.remove(),{once:true});
    start.after(skip);
  } else {
    requestAnimationFrame(()=>requestAnimationFrame(rotate));
  }
}

if(previewHost){
  const controls=document.createElement('aside');
  controls.className='wheel-preview';
  controls.innerHTML='<strong>Prueba la ruleta</strong><p>Sin gastar monedas. El QR de muestra solo abre esta prueba.</p><label>Premio <select aria-label="Premio de prueba"></select></label><button type="button">Girar la ruleta</button>';
  const choice=controls.querySelector('select');
  for(const [key,icon] of Object.entries(symbolsByType))choice.add(new Option(icon+' '+rewards[key].label,key));
  ticket.before(controls);
  controls.querySelector('button').onclick=()=>showPass({type:choice.value,preview:true},true);
}
