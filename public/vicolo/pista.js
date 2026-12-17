const pick = list => list[Math.floor(Math.random()*list.length)];
export const lanes = [-1,0,1];
export const bonuses = ['tomate','queso','albahaca','café'];
export function track(){
  const rows=[];
  let safe=0;
  for(let t=3;t<84;t+=1.55+Math.random()*.55){
    const previous=safe;
    safe=pick(lanes.filter(l=>Math.abs(l-previous)<=1));
    const blocked=pick(lanes.filter(l=>l!==safe));
    const items=lanes.map(l=>l===safe ? pick(bonuses) :
      l===blocked || (t>10 && Math.random()<.54) ? pick(['moto','caja','mesa','agua','gato']) : null);
    rows.push({t,safe,items});
  }
  return rows;
}
