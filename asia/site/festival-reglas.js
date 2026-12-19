// Progreso únicamente decorativo. No concede moneda, premios ni ventajas en el Forno.
export const puestos=['wok','te','bento'];
export const pistas=['gato','sakura','grulla','fugitiva'];
export const retos=[...puestos,'rio'];
const available=(values,allow)=>allow.filter(k=>Array.isArray(values)&&values.includes(k));
export function normalizar(raw){
  const luces=available(raw?.luces,retos);
  if(!puestos.every(id=>luces.includes(id))&&luces.includes('rio'))luces.pop();
  return {luces,cromos:available(raw?.cromos,pistas)};
}
export const encendidos=s=>puestos.filter(id=>s.luces.includes(id)).length;
export const invitado=s=>s.luces.includes('rio')&&s.cromos.length===pistas.length;
export const acceso=(s,id)=>puestos.includes(id)||(id==='rio'&&encendidos(s)===3);
export const visible=(s,r)=>!r.unlock||(r.unlock==='dragon'?s.luces.includes('rio'):r.unlock==='album'&&s.cromos.length===pistas.length);
export function premio(s,id){
  const next=normalizar(s);
  if(acceso(next,id)&&!next.luces.includes(id))next.luces.push(id);
  if(pistas.includes(id)&&!next.cromos.includes(id))next.cromos.push(id);
  return next;
}

// El indicador recorre ida y vuelta. El resultado se resuelve en la posición pintada.
export function calor(ms,ronda){
  const viaje=1650-ronda*115;
  return 100-Math.abs(100-(ms%(viaje*2))*100/viaje);
}
export function wok(){
  let lanzados=0,aciertos=0;
  function lanzar(punto){
    if(lanzados>=5||!Number.isFinite(punto))return null;
    const bien=punto>=36&&punto<=64;
    if(bien)aciertos++;
    lanzados++;
    return {bien,lanzados,aciertos,fin:lanzados===5,gana:aciertos>=3};
  }
  return {lanzar};
}
export const fuegos=[5,7,8,6,9];

const sorteo=(n,rng)=>Math.floor(rng()*n);
export function melodia(rng=Math.random){
  const notas=[sorteo(4,rng)];
  while(notas.length<5)notas.push((notas.at(-1)+1+sorteo(3,rng))%4);
  let largo=3,cursor=0,fin=false;
  function tocar(k){
    if(fin||!Number.isInteger(k)||k<0||k>3)return null;
    const bien=notas[cursor]===k;
    cursor=bien?cursor+1:0;
    const completa=cursor===largo;
    if(completa){
      fin=largo===notas.length;
      if(!fin){largo++;cursor=0}
    }
    return {bien,completa,fin,cursor};
  }
  return {tocar,ver:()=>notas.slice(0,largo),reiniciar:()=>{if(!fin)cursor=0}};
}

// La primera casilla de la primera fila ocupada es el punto de apoyo al colocar.
export const cajas=[
  ['AAAB','CCAB','CCBB','DDDD'],
  ['AAAB','CABB','CCCB','DDDD'],
  ['AAAB','ACBB','DCCB','DDEE']
];
function alinear(cells){
  const orden=[...cells].sort(([x,y],[u,v])=>y-v||x-u);
  const [a,b]=orden[0];
  return orden.map(([x,y])=>[x-a,y-b]);
}
export const girar=cells=>alinear(cells.map(([x,y])=>[-y,x]));
export function piezas(n){
  const lista={};
  [...cajas[n].join('')].forEach((id,i)=>(lista[id]??=[]).push([i%4,Math.floor(i/4)]));
  return Object.fromEntries(Object.entries(lista).map(([k,shape])=>[k,girar(alinear(shape))]));
}
export function hueco(tabla,forma,pos){
  if(!Number.isInteger(pos)||pos<0||pos>=16)return null;
  const casillas=[];
  for(const [x,y] of forma){
    const c=pos%4+x,r=Math.floor(pos/4)+y;
    if(c<0||c>=4||r<0||r>=4||tabla[c+4*r])return null;
    casillas.push(c+4*r);
  }
  return casillas;
}
export function resolver(tabla,piezas){
  const pos=tabla.indexOf(null);
  if(pos===-1)return [];
  // En el primer hueco solo cabe el primer cuadrado de alguna de las piezas libres.
  for(const id of Object.keys(piezas)){
    if(tabla.includes(id))continue;
    let forma=piezas[id];
    for(let i=0;i<4;i++){
      const celdas=hueco(tabla,forma,pos);
      if(celdas){
        const copia=tabla.slice();
        for(const c of celdas)copia[c]=id;
        const resto=resolver(copia,piezas);
        if(resto)return [{id,pos,forma,celdas},...resto];
      }
      forma=girar(forma);
    }
  }
  return null;
}
export function bento(n){
  const tabla=Array(16).fill(null),formas=piezas(n);
  function poner(id,pos){
    if(!Object.hasOwn(formas,id)||tabla.includes(id))return false;
    const sitios=hueco(tabla,formas[id],pos);
    if(!sitios)return false;
    for(const i of sitios)tabla[i]=id;
    return true;
  }
  function quitar(id){
    if(!Object.hasOwn(formas,id))return;
    tabla.forEach((v,i)=>{if(v===id)tabla[i]=null});
  }
  return {tabla,formas,poner,quitar,completa:()=>!tabla.includes(null),pista:()=>resolver(tabla,formas)?.[0]};
}

// La barca siempre puede llegar a la estrella. Una misma calle no contiene dos objetos.
export function rio(rng=Math.random){
  const olas=[];
  for(let i=0;i<12;i++){
    const luz=i?(olas[i-1].luz+1+sorteo(2,rng))%3:sorteo(3,rng);
    olas.push({luz,tinta:i<2?-1:(luz+1+sorteo(2,rng))%3,ms:2250-90*i});
  }
  let turno=0,vidas=3,puntos=0;
  const actual=()=>vidas>0?olas[turno]:null;
  function atrapar(calle){
    const ola=actual();
    if(!ola||!Number.isInteger(calle)||calle<0||calle>2)return null;
    const bien=ola.luz===calle,mancha=ola.tinta===calle;
    if(bien)puntos++;
    if(mancha)vidas--;
    turno++;
    const fin=!actual();
    return {turno,bien,mancha,vidas,puntos,fin,gana:fin&&vidas>0&&puntos>=7};
  }
  return {actual,atrapar};
}
