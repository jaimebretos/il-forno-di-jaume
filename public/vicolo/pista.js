export const lanes = [-1,0,1];
export const ingredients = ['tomate','queso','albahaca'];
export const bonuses = [...ingredients,'café'];
export const hazards = ['moto','caja','mesa','agua','gato'];
const pick = list => list[Math.floor(Math.random()*list.length)];

const routes = [
  {name:'Santa Lucia', colors:['#89d4c7','#ffcf75','#ff9973','#fff0bc'], local:['agua','mesa'], flag:'velas'},
  {name:'Spaccanapoli', colors:['#ffa067','#f18262','#ffce74','#ecc48b'], local:['caja','moto'], flag:'mercado'},
  {name:'Quartieri Spagnoli', colors:['#65c5de','#fabc77','#f49375','#ffdc90'], local:['gato','moto'], flag:'camisetas'}
];

// A replay changes neighbourhood even if it happens to be the same time of day.
let lastRoute;
export function journey({preview=false}={}){
  if(preview)return {...routes[0],time:0};
  // Keep only the illustrated neighbourhood in this tab, never the invitation.
  try { lastRoute??=globalThis.sessionStorage?.getItem('ifj_vicolo_barrio') } catch {}
  const route=pick(routes.filter(r=>r.name!==lastRoute));
  lastRoute=route.name;
  try { globalThis.sessionStorage?.setItem('ifj_vicolo_barrio',lastRoute) } catch {}
  return {...route,time:pick([0,1,2]),ending:pick([0,1,2,3])};
}

export const lookAhead=2.55;
export const passY=540;
export const laneWidth=y=>50+(y-215)*.19;
export const clamp=x=>Math.max(0,Math.min(1,x));
export function ease(x){
  const k=clamp(x);
  return k*k*(3-2*k);
}
// One continuous projection before AND after crossing the player. A missed
// object stays on the pavement and exits under the controls.
export function project(distance){
  const k=1-distance/lookAhead;
  const y=282+(passY-282)*(.62*k+.38*k*k);
  const width=laneWidth(y);
  return {y,width,scale:width/112,alpha:ease(k/.19)*(1-ease((y-565)/153))};
}

export function speed(seconds,stumbling=false,turbo=false){
  return (1.10+.12*clamp(seconds/35))*(stumbling?.51:turbo?1.18:1);
}

export function track(route=routes[0]){
  const rows=[];
  let safe=0,repeat=0;
  let basket=[];
  for(let t=lookAhead;t<90;){
    const previous=safe;
    const i=rows.length;
    if(i>0) safe=pick(lanes.filter(l=>Math.abs(l-previous)<=1 && (repeat<1||l!==previous)));
    repeat=safe===previous?repeat+1:0;
    const blocked=pick(lanes.filter(l=>l!==safe));
    // Each group contains the ingredients for a Margherita plus one espresso.
    if(!basket.length) basket=[...bonuses];
    const prize=i===0?'tomate':pick(basket);
    basket.splice(basket.indexOf(prize),1);
    const pool=[...hazards,...route.local];
    let last;
    const items=lanes.map(l=>{
      if(l===safe)return prize;
      if(l!==blocked && (i<2 || Math.random()>.57))return null;
      last=pick(pool.filter(h=>h!==last));
      return last;
    });
    rows.push({t,safe,items});
    t+=1.55+Math.random()*.22-.10*clamp(t/40);
  }
  return rows;
}
