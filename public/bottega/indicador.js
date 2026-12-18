// CAD-01. Coordenadas en mm. Cada vértice define X, una referencia vertical y su
// desplazamiento. Plano, sólido, malla STL y fuente OpenSCAD comparten el perfil.
export const defaults={fondo:5,masa:30,subida:50};
export const limits={fondo:[0,20],masa:[20,65],subida:[50,100]};
export const width=40, depth=22;
const tip=ref=>[[21,ref,-4],[34,ref,-4],[width,ref,-.6],[width,ref,.6],[34,ref,4],[21,ref,4]];
const contour=[
  [0,null,0],[width,null,0],[width,null,5],[21,null,5],
  ...tip('inicio'),...tip('meta'),
  [21,'meta',10],[9,'meta',10],[9,null,5],[0,null,5]
];
const round=n=>Math.round(n*100)/100;
export function model(values=defaults){
  for(const [field,[min,max]] of Object.entries(limits)){
    const n=values[field];
    if(!Number.isInteger(n)||n<min||n>max)throw new RangeError(`Revisa ${field}. Introduce un número entero entre ${min} y ${max}.`)
  }
  const {fondo,masa,subida}=values;
  const inicio=fondo+masa,meta=round(inicio+masa*subida/100);
  const levels={inicio,meta};
  const points=contour.map(([x,ref,dy])=>[x,round((levels[ref]||0)+dy)]);
  return {fondo,masa,subida,inicio,meta,height:round(meta+10),width,depth,points}
}
export function scad({fondo,masa,subida}){
  const vertices=contour.map(([x,ref,dy])=>`  [${x}, ${ref?ref+(dy<0?'':'+'):''}${dy}]`);
  return `// Il Forno di Jaume | CAD-01 r01 | milímetros
// Prototipo de sobremesa. Uso exterior, junto a la caja.
fondo = ${fondo};
masa = ${masa};
subida = ${subida};
${Object.entries(limits).map(([field,[min,max]])=>`assert(${field} >= ${min} && ${field} <= ${max} && floor(${field}) == ${field});`).join('\n')}
inicio = fondo + masa;
meta = inicio + masa * subida / 100;
linear_extrude(height = ${depth}) polygon(points = [
${vertices.join(',\n')}
]);
`
}

const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
// Recorta orejas convexas del contorno, en sentido antihorario.
function faces(points){
  const ring=points.slice(),caps=[];
  while(ring.length>3){
    const i=ring.findIndex((b,i)=>{
      const a=ring[(i+ring.length-1)%ring.length],c=ring[(i+1)%ring.length];
      return cross(a,b,c)>1e-8&&!ring.some(p=>p!==a&&p!==b&&p!==c&&
        cross(a,b,p)>=-1e-8&&cross(b,c,p)>=-1e-8&&cross(c,a,p)>=-1e-8)
    });
    if(i<0)throw Error('No se puede triangular el perfil.');
    caps.push([ring[(i+ring.length-1)%ring.length],ring[i],ring[(i+1)%ring.length]]);
    ring.splice(i,1)
  }
  return caps.concat([ring])
}
export function mesh({points,depth}){
  const triangles=[];
  for(const cap of faces(points)){
    triangles.push(cap.map(p=>[...p,depth]),cap.map(p=>[...p,0]).reverse())
  }
  points.forEach((a,i)=>{
    const b=points[(i+1)%points.length];
    triangles.push([[...a,0],[...b,0],[...b,depth]],[[...a,0],[...b,depth],[...a,depth]])
  });
  return triangles
}
export function stl(m){
  const facets=mesh(m).map(([a,b,c])=>{
    const v=b.map((n,i)=>n-a[i]),w=c.map((n,i)=>n-a[i]);
    const n=[0,1,2].map(i=>v[(i+1)%3]*w[(i+2)%3]-v[(i+2)%3]*w[(i+1)%3]);
    const length=Math.hypot(...n);
    if(!length)throw Error('Cara degenerada.');
    return `  facet normal ${n.map(x=>x/length).join(' ')}
    outer loop
${[a,b,c].map(p=>'      vertex '+p.join(' ')).join('\n')}
    endloop
  endfacet`
  });
  return 'solid CAD_01\n'+facets.join('\n')+'\nendsolid CAD_01\n'
}
