import { buildingArt, star } from './buildings.js';
import { updateTicket, pendingTicket } from './ticket.js';
import { DEFAULTS, normalize, playerLevel, times } from './game-rules.js';
import { guestTurn } from './guest.js';
const guest = new URLSearchParams(location.search).get('modo') === 'juego';
const el = id => document.getElementById(id);
const auth = guest ? null : await window.ifjAuthReady;
el('reward').textContent = guest ? 'Un juego para pasar el rato.' : (window.IFJ_CONFIG.recompensaFattoria || 'Un juego para pasar el rato.');
let config={...DEFAULTS};
try {
  const response=await fetch('/api/fattoria/settings',{cache:'no-store'});
  if(response.ok)config=await response.json();
} catch {}
let state, offset=0, busy=false;
const names={tomato:'Tomate',wheat:'Trigo'};
const countdown = ms => Math.ceil(ms/1000)+' s';
function art(crop, ready) {
  const soil='<path d="M7 43 Q32 35 73 42 L65 52 Q37 57 13 51Z" fill="#ae7047" stroke="#67432c" stroke-width="2"/>';
  const stem='<path d="M40 43 Q38 31 41 16 M39 33 Q24 32 27 24 Q35 24 39 33 M40 29 Q54 28 54 20 Q45 20 40 29" fill="#609a48" stroke="#386937" stroke-width="2"/>';
  const fruit='<g fill="#ce4029" stroke="#8e3322" stroke-width="1.5"><circle cx="33" cy="33" r="6"/><circle cx="47" cy="29" r="6"/><circle cx="40" cy="20" r="5"/></g>';
  const grain='<path d="M39 41L45 9" stroke="#926526" stroke-width="2"/><g fill="#eab84d" stroke="#986d30"><ellipse cx="41" cy="25" rx="4" ry="6" transform="rotate(-25 41 25)"/><ellipse cx="47" cy="20" rx="4" ry="6" transform="rotate(32 47 20)"/><ellipse cx="44" cy="12" rx="3" ry="6"/></g>';
  return '<svg aria-hidden="true" viewBox="0 0 80 58">'+soil+(crop?stem:'')+(ready?(crop==='tomato'?fruit:grain):'')+'</svg>';
}
async function request(cmd) {
  if (guest) {
    state = await guestTurn(cmd,config);
    offset = 0;
    return;
  }
  const token=auth && (await auth.auth.getSession()).data.session?.access_token;
  const headers=token?{Authorization:'Bearer '+token}:{};
  if(cmd) headers['Content-Type']='application/json';
  const res=await fetch('/api/fattoria/game',{method:cmd?'POST':'GET',headers,body:cmd?JSON.stringify(cmd):undefined,cache:'no-store'});
  const data=await res.json();
  if(!res.ok) throw Error(data.error || 'No se pudo abrir la granja.');
  state=data; offset=data.now-Date.now();
}
async function run(cmd) {
  if(busy) return;
  busy=true; render();
  try { await request(cmd); el('msg').textContent=''; el('retry').hidden=true; }
  catch(e){el('msg').textContent=e.message; el('retry').hidden=false; if(cmd){try{await request()}catch{}}}
  finally{busy=false; render()}
}
function send(kind,extra={}){run({kind,...extra,id:crypto.randomUUID(),revision:state.revision})}
function render(){
  if(!state)return;
  const f=normalize(state.farm), now=Date.now()+offset;
  config=state.config || config;
  el('player-level').textContent=playerLevel(f);
  el('player-xp').textContent=f.xp+' XP';
  el('player-coins').textContent=f.coins;
  for(const key of ['tomato','wheat','flour','pizza'])el('resource-'+key).textContent=f[key];
  el('xp-progress').value=f.xp%20;
  el('xp-progress').setAttribute('aria-label',(f.xp%20)+' de 20 XP para el próximo nivel');
  el('rules').textContent='Cada caja cuesta 3 pizzas virtuales. Probabilidad: '+(config.prizeChance*100)+' %. Tras '+config.guaranteePizzas+' pizzas entregadas sin premio, la siguiente caja que alcanza ese umbral da premio. Las partidas de invitado reciben códigos de demostración. Máximo un premio real por cuenta cada 7 días.';
  el('seed').options[0].textContent='Tomate · '+times(config,'plot')[0]+' s';
  el('seed').options[1].textContent='Trigo · '+times(config,'plot')[0]+' s';
  el('box').disabled=busy || f.pizza<3 || pendingTicket();
  el('unlock').disabled=busy || f.plots.length>=12 || f.coins<(f.plots.length-5)*10 || playerLevel(f)<2;
  el('unlock').textContent=f.plots.length>=12?'12 parcelas abiertas':'Abrir parcela · '+((f.plots.length-5)*10)+' monedas';
  el('buy-mill').disabled=busy || f.mills.length>=3 || f.coins<f.mills.length*25 || playerLevel(f)<2;
  el('buy-mill').textContent=f.mills.length>=3?'Tres molinos construidos':'Otro molino · '+(f.mills.length*25)+' monedas';
  while(el('plots').children.length<f.plots.length) {
    const i=el('plots').children.length, card=document.createElement('article');
    const plot=document.createElement('button'),upgrade=document.createElement('button');
    plot.onclick=()=>state.farm.plots[i]?send('harvest',{slot:i}):send('plant',{slot:i,crop:el('seed').value});
    upgrade.onclick=()=>send('upgrade_plot',{slot:i});
    card.append(plot,upgrade);el('plots').append(card);
  }
  for(const kind of ['mill','oven']) {
    const list=kind==='mill'?f.mills:f.ovens,container=el(kind+'-buildings');
    while(container.children.length<list.length) {
      const index=container.children.length,card=document.createElement('article');
      const art=document.createElement('div'),label=document.createElement('h3'),button=document.createElement('button'),upgrade=document.createElement('button'),speed=document.createElement('small');
      art.className='building-art';label.textContent=(kind==='mill'?'Molino ':'Horno ')+(index+1);
      button.onclick=()=>send(kind+( (kind==='mill'?state.farm.mills:state.farm.ovens)[index]===null?'_start':'_collect'),{building:index});
      upgrade.className='building-upgrade';
      upgrade.onclick=()=>send('upgrade_'+kind,{building:index});
      speed.className='building-speed';
      card.append(art,label,button,upgrade,speed);container.append(card);
    }
    [...container.children].forEach((card,index)=>{
      const level=(kind==='mill'?f.millLevels:f.ovenLevels)[index];
      const end=list[index],running=end!==null&&end>now;
      const image=card.children[0];
      if(image.dataset.running!==String(running)){image.innerHTML=buildingArt(kind,running);image.dataset.running=running}
      const upgrade=card.children[3], cost=level*(kind==='mill'?15:20);
      if(upgrade.dataset.level!==String(level)) {
        upgrade.innerHTML=Array.from({length:3},(_,n)=>'<span class="'+(n<level?'earned':'locked')+'">'+star+'</span>').join('')+(level<3?'<b aria-hidden="true">+</b>':'');
        upgrade.dataset.level=level;
      }
      upgrade.disabled=busy || end!==null || level>=3 || f.coins<cost;
      const upgradeLabel=(kind==='mill'?'Molino ':'Horno ')+(index+1)+' · '+level+' estrellas'+(level<3?' · mejorar por '+cost+' monedas':' · nivel máximo');
      upgrade.setAttribute('aria-label',upgradeLabel);upgrade.title=upgradeLabel;
      card.children[4].textContent=times(config,kind)[level-1]+' s'+(level<3?' · mejora '+cost+' monedas':' · máximo');
      const button=card.children[2];
      button.textContent=end===null?(kind==='mill'?'Moler trigo':'Hornear pizza'):running?countdown(end-now):'Recoger '+(kind==='mill'?'harina':'pizza');
      button.disabled=busy || (end===null?(kind==='mill'?!f.wheat:!f.tomato||!f.flour):end>now || (kind==='mill'&&f.flour>=50));
    });
  }
  el('buy-oven').textContent=f.ovens.length>=3?'Tres hornos construidos':'Otro horno · '+(f.ovens.length*30)+' monedas';
  el('buy-oven').disabled=busy || f.ovens.length>=3 || f.coins<f.ovens.length*30 || playerLevel(f)<2;
  updateTicket(f.lastBox);
  el('prizes').textContent=f.prizes.filter(p=>!pendingTicket() || p.code!==f.lastBox?.code).map(p=>p.code+(p.demo?' · demostración':p.redeemed?' · canjeado':' · pendiente de canje')).join(' / ');
  el('game').hidden=false;
  el('mode').textContent=guest ? 'Partida de invitado · guardada en este navegador' : state.mode==='preview'?'Granja de prueba · guardada en este navegador':'Mi granja de cuenta';

  el('tip').textContent=f.plots.every(p=>!p) && !f.pizza && !f.mill && !f.oven && !f.wheat && !f.flour ? 'Elige una semilla y toca una parcela vacía para plantar.' : f.pizza?'Pizzas horneadas: '+f.pizza+'. Planta para la próxima tanda.':f.oven!==null?'Tu primera pizza está en el horno. Recógela cuando esté lista.':f.flour&&f.tomato?'Ya tienes los ingredientes. Enciende el horno.':f.mill!==null?'Recoge la harina cuando termine el molino.':f.wheat?'Lleva el trigo al molino para hacer harina.':'Para tu primera pizza, toca el trigo y el tomate maduros.';
  f.plots.forEach((p,i)=>{
    const card=el('plots').children[i],b=card.children[0],upgrade=card.children[1],ready=p && p.ready<=now;
    const label=!p?'Plantar':ready?'Recoger '+names[p.crop]:names[p.crop]+' · '+countdown(p.ready-now);
    const html=art(p?.crop,ready)+label+' · N'+f.levels[i]+(p?.super?' · Súper ×2':'');
    card.classList.toggle('super-plant',Boolean(p?.super));
    const level=f.levels[i];
    if(upgrade.dataset.level!==String(level)) {
      upgrade.innerHTML=Array.from({length:3},(_,n)=>'<span class="'+(n<level?'earned':'locked')+'">'+star+'</span>').join('')+(level<3?'<b aria-hidden="true">+</b>':'');
      upgrade.dataset.level=level;
    }
    const upgradeLabel='Parcela '+(i+1)+' · nivel '+level+(level===3?' · nivel máximo':' · mejorar por '+(level*10)+' monedas');
    upgrade.setAttribute('aria-label',upgradeLabel);upgrade.title=upgradeLabel;
    card.classList.add('plot-card');b.className='plot-action';upgrade.className='plot-upgrade';
    upgrade.disabled=busy || Boolean(p) || f.levels[i]>=3 || f.coins<f.levels[i]*10;
    if(b.dataset.view!==html){b.innerHTML=html;b.dataset.view=html}
    b.setAttribute('aria-label','Parcela '+(i+1)+': '+label);
    b.disabled=busy || Boolean(p && (!ready || f[p.crop]>=50));
  });

}
el('machine').addEventListener('ticket-revealed',()=>render());
el('box').onclick=()=>send('box');
el('unlock').onclick=()=>send('unlock_plot');
el('buy-mill').onclick=()=>send('buy_mill');
el('buy-oven').onclick=()=>send('buy_oven');
el('retry').onclick=()=>run();run();
let clock;
function syncClock() {
  clearInterval(clock);
  if (!document.hidden) { render(); clock = setInterval(render, 500); }
}
document.addEventListener('visibilitychange', syncClock);
window.addEventListener('storage', event => { if (guest && event.key === 'ifj_fattoria_invitado_v1') run(); });
syncClock();

