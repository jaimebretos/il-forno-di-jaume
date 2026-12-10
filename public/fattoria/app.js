const el = id => document.getElementById(id);
const cfg = window.IFJ_CONFIG;
const auth = cfg?.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase?.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY);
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
for(let i=0;i<6;i++){
  const b=document.createElement('button'); el('plots').append(b);
  b.onclick=()=>state.farm.plots[i]?send('harvest',{slot:i}):send('plant',{slot:i,crop:el('seed').value});
}
function render(){
  if(!state)return;
  const f=state.farm, now=Date.now()+offset;
  el('game').hidden=false;
  el('mode').textContent=state.mode==='preview'?'Granja de prueba · guardada en este navegador':'Mi granja de cuenta';
  el('stock').textContent='🍅 Tomates '+f.tomato+'/50 · 🌾 Trigo '+f.wheat+'/50 · 🌿 Harina '+f.flour+'/50 · 🍕 Pizzas '+f.pizza;
  el('tip').textContent=f.pizza?'Pizzas horneadas: '+f.pizza+'. Planta para la próxima tanda.':f.oven!==null?'Tu primera pizza está en el horno. Recógela cuando esté lista.':f.flour&&f.tomato?'Ya tienes los ingredientes. Enciende el horno.':f.mill!==null?'Recoge la harina cuando termine el molino.':f.wheat?'Lleva el trigo al molino para hacer harina.':'Para tu primera pizza, toca el trigo y el tomate maduros.';
  f.plots.forEach((p,i)=>{
    const b=el('plots').children[i], ready=p && p.ready<=now;
    const label=!p?'Plantar':ready?'Recoger '+names[p.crop]:names[p.crop]+' · '+countdown(p.ready-now);
    const html=art(p?.crop,ready)+label;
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
el('retry').onclick=()=>run();run();setInterval(render,500);
