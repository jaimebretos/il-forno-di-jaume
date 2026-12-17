// Modelo de vuelo usado también por la guía de puntería y las pruebas.
export const dropTime=.97, startX=100, startY=249, roof=478;
export function flight(t,wind){
  const k=t/dropTime;
  return {x:startX+73*k+wind*k*k,y:startY-38*k+(roof-startY+38)*k*k};
}
export function landingError(chimney,wind,speed){
  return chimney.x-speed*dropTime-flight(dropTime,wind).x
}
export const foods=['tomato','cheese','basil','olive','pepper','pina'];
export const names=['Tomate','Mozzarella','Albahaca','Aceituna','Pepperoni','Piña'];
export function shuffled(list){
  const copy=[...list];
  for(let i=copy.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [copy[i],copy[j]]=[copy[j],copy[i]]
  }
  return copy
}
export function recipes(){
  return [2,3,4,5].map((n,i)=>shuffled(foods.slice(0,i===3?6:5)).slice(0,n))
}
export function portals(){
  let phase=0,streak=0,at=3.1;
  const list=[];
  while(at<42){
    if(streak||Math.random()<.54){phase=1-phase;streak=0}else streak++;
    list.push({phase,at});
    at+=2.45-.021*at+Math.random()*.24
  }
  return list
}
