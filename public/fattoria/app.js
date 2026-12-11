import { DEFAULTS, normalize, playerLevel } from './game-rules.js';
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
  el('level').textContent='Nivel '+playerLevel(f)+' · '+f.xp+' XP · '+f.coins+' monedas';
  el('rules').textContent='Cada caja cuesta 3 pizzas virtuales. Probabilidad: '+(config.prizeChance*100)+' %. Tras '+config.guaranteePizzas+' pizzas entregadas sin premio, la siguiente caja que alcanza ese umbral da premio. Las partidas de invitado reciben códigos de demostración. Máximo un premio real por cuenta cada 7 días.';
  el('seed').options[0].textContent='Tomate · '+config.seconds+' s';
  el('seed').options[1].textContent='Trigo · '+config.seconds+' s';
  el('box').disabled=busy || f.pizza<3;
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
  while(el('extra-mills').children.length<f.mills.length-1) {
    const index=el('extra-mills').children.length+1,b=document.createElement('button');
    b.onclick=()=>send(state.farm.mills[index]===null?'mill_start':'mill_collect',{building:index});
    el('extra-mills').append(b);
  }
  [...el('extra-mills').children].forEach((b,i)=>{
    const end=f.mills[i+1];
    b.textContent='Molino '+(i+2)+' · '+(end===null?'Moler trigo':end<=now?'Recoger harina':countdown(end-now));
    b.disabled=busy || (end===null?!f.wheat:end>now || f.flour>=50);
  });
  const result=f.lastBox;
  if(result && el('machine').dataset.result!==result.id) {
    el('machine').dataset.result=result.id;
    el('machine').classList.remove('spinning');void el('machine').offsetWidth;
    el('machine').classList.add('spinning');
    el('box-result').textContent=result.won?'¡Premio! '+result.code:'Esta vez toca seguir cultivando.';
  }
  el('prizes').textContent=f.prizes.map(p=>p.code+(p.demo?' · demostración':p.redeemed?' · canjeado':' · pendiente de canje')).join(' / ');
  el('game').hidden=false;
  el('mode').textContent=guest ? 'Partida de invitado · guardada en este navegador' : state.mode==='preview'?'Granja de prueba · guardada en este navegador':'Mi granja de cuenta';
  el('stock').textContent='Tomates '+f.tomato+'/50 · Trigo '+f.wheat+'/50 · Harina '+f.flour+'/50 · Pizzas de la granja '+f.pizza;
  el('tip').textContent=f.plots.every(p=>!p) && !f.pizza && !f.mill && !f.oven && !f.wheat && !f.flour ? 'Elige una semilla y toca una parcela vacía para plantar.' : f.pizza?'Pizzas horneadas: '+f.pizza+'. Planta para la próxima tanda.':f.oven!==null?'Tu primera pizza está en el horno. Recógela cuando esté lista.':f.flour&&f.tomato?'Ya tienes los ingredientes. Enciende el horno.':f.mill!==null?'Recoge la harina cuando termine el molino.':f.wheat?'Lleva el trigo al molino para hacer harina.':'Para tu primera pizza, toca el trigo y el tomate maduros.';
  f.plots.forEach((p,i)=>{
    const card=el('plots').children[i],b=card.children[0],upgrade=card.children[1],ready=p && p.ready<=now;
    const label=!p?'Plantar':ready?'Recoger '+names[p.crop]:names[p.crop]+' · '+countdown(p.ready-now);
    const html=art(p?.crop,ready)+label+' · N'+f.levels[i]+(p?.super?' · Súper ×2':'');
    card.classList.toggle('super-plant',Boolean(p?.super));
    upgrade.textContent=f.levels[i]>=3?'Nivel máximo':'Mejorar · '+(f.levels[i]*10)+' monedas';
    upgrade.disabled=busy || Boolean(p) || f.levels[i]>=3 || f.coins<f.levels[i]*10;
    if(b.dataset.view!==html){b.innerHTML=html;b.dataset.view=html}
    b.setAttribute('aria-label','Parcela '+(i+1)+': '+label);
    b.disabled=busy || Boolean(p && (!ready || f[p.crop]>=50));
  });
  for(const key of ['mill','oven']){
    const b=el(key), end=f[key], active=end!==null;
    b.textContent=active?(end>now?countdown(end-now):'Recoger '+(key==='mill'?'harina':'pizza')):(key==='mill'?'Moler trigo':'Hornear pizza');
    b.disabled=busy || (active?(end>now || (key==='mill' && f.flour>=50)):(key==='mill'?!f.wheat:!f.tomato||!f.flour));
    b.onclick=()=>send(key+(active?'_collect':'_start'));
  }
}
el('box').onclick=()=>send('box');
el('unlock').onclick=()=>send('unlock_plot');
el('buy-mill').onclick=()=>send('buy_mill');
el('retry').onclick=()=>run();run();
let clock;
function syncClock() {
  clearInterval(clock);
  if (!document.hidden) { render(); clock = setInterval(render, 500); }
}
document.addEventListener('visibilitychange', syncClock);
window.addEventListener('storage', event => { if (guest && event.key === 'ifj_fattoria_invitado_v1') run(); });
syncClock();

