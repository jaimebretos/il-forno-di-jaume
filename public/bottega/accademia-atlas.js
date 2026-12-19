import {at,art,repeat,props,star,glint} from './accademia-taller.js?v=viaje3';
import {centerpiece,cog} from './accademia-escenas.js';

// Cada ruta tiene seis paradas. Dejamos la escena alta libre y margen para
// las etiquetas a 320 px. Las coordenadas de la última fila son las del viaje.
const trails=[
 [408,300,415,291,394,275],[298,421,309,396,277,385],
 [398,332,269,414,367,276],[293,392,273,418,299,407],
 [392,268,355,417,282,381],[282,390,420,297,368,277],
 [405,299,377,266,392,307],[277,360,421,325,263,400],
 [393,267,407,276,409,287],[381,279,419,299,390,266]
];
const stairs=[
 [580,536,593,399,358,403],[569,602,549,362,406,376],
 [596,563,545,366,382,413],[558,594,579,384,414,362],
 [595,550,598,409,359,402],[548,588,566,365,412,363],
 [589,553,579,371,367,406],[556,608,560,377,413,360],
 [591,557,600,409,365,393],[565,601,569,370,397,377]
];
export function worldLayout(small,w,c){
  const y=(small?stairs:trails)[w-1];
  const base=small?[101,300,510,509,309,106]:[124,314,505,695,886,1076];
  const coords=base.map((x,i)=>[x+((c*11+i*7+w)%21-10),y[i]+((c*7+i*2)%13-6)]);
  // Deja sitio para la etiqueta inferior y la sombra incluso a 320 px.
  if(small)for(let i=0;i<3;i++)coords[i][1]=Math.max(coords[i][1],coords[5-i][1]+195);
  return {w:small?620:1200,h:small?766:558,coords}
}

// Horizonte, luz, pavimento, sombra del suelo, borde de la senda y cinta.
export const pigments=[
 ['#63c1db','#ffe6ab','#f5bd74','#d87a50','#914132','#a92a26'],
 ['#69bab6','#fff4ba','#ffd782','#d99937','#925222','#755025'],
 ['#4abbe0','#cbfff5','#4cced3','#2286ae','#30607a','#075877'],
 ['#75b395','#f6f7a4','#97c754','#327b56','#336040','#205341'],
 ['#542c68','#fa9868','#ba7057','#64364b','#47243c','#70203a'],
 ['#873f2a','#ffce78','#dd9c57','#ac5734','#6d3029','#843c22'],
 ['#8a3936','#ffc984','#ffe6ac','#d4775c','#603320','#8f242e'],
 ['#341d48','#fb7340','#a84b47','#45213c','#332139','#892239'],
 ['#122d4e','#54afa8','#568f9c','#25527a','#19284a','#1a4466'],
 ['#2b1f49','#fb9669','#3a7872','#16223f','#251f42','#62254b']
];
export const ink=w=>pigments[w-1]?.[5];
export const floorY=small=>small?311:210;
const both=fn=>[-1,1].map(fn).join('');
const glow=`<circle r="51" opacity=".19" fill="#ffd954" stroke="none"/><circle r="34" opacity=".26" fill="#ffdb83" stroke="none"/>`;
const bulb=`<path d="M0-69V0"/><path d="M-12 5Q0-15 12 5l-4 23H-8Z" fill="#d85538"/>
 <path d="M-8 9H8l-2 14H-6Z" fill="#ffed88"/>${at(0,14,.86,'<g class="bulb">'+glow+'</g>')}`;
const arch=`<path d="M-73 0v-199H73V0H46v-63a46 46 0 0 0-92 0V0Z" fill="#f3bf85"/>
 <path d="M-57 0v-63a57 57 0 0 1 114 0V0M-70-173H71" stroke="#b2634b" stroke-width="8"/>
 <path d="M-80-205H80v18H-80Zm-2 205h47v-14h-47Z" fill="#f79956"/>
 <path d="M-22-149h44M-73-92h20m101 0h23" stroke="#ffeda4" stroke-width="6"/>`;
const vane=`<path d="M0 0v-83" stroke="#54372a" stroke-width="6"/>
 ${repeat(4,i=>at(0,-29-i*12,.79,'<path d="M0 0Q-26 0-23-23 0-23 0 0Q23 0 23-23 0-23 0 0Z" fill="#ffc549"/>'))}
 <path d="M0-71q-20-15 0-30 20 15 0 30" fill="#fff19c"/>`;
const pot=`<path d="M-28 0-40-57h80L28 0Z" fill="#cc6146"/><path d="M-47-67H47v15H-47Z" fill="#fd9b5b"/>
 ${repeat(5,i=>at(0,-96,.84,props[7],i*32-100))}${at(1,-112,.61,props[1])}`;
const banner=`<path d="M-740-22Q-500 102-283 13T232 28Q513 93 763-21" stroke="#703f35" stroke-width="3"/>
 ${repeat(30,i=>at(i*41-596,i<8?49-(i-2)**2: i>19?50-(i-25)**2:12-(i-14)**2*.56,.91,
 `<g class="pennant"><path d="M-18 0H18L-1 35Z" fill="${['#e64432','#fff4c2','#449b65','#ffd454'][i%4]}"/></g>`))}`;
const windowFrame=`<path d="M-112 0v-191a112 107 0 0 1 224 0V0Z" fill="#593645" stroke-width="7"/>
 <path d="M-95 0v-182a95 95 0 0 1 190 0V0Z" fill="#f7bb66"/>
 <path d="M-87-21v-169a87 79 0 0 1 174 0v169Z" fill="#fbe79b"/>
 <path d="M0-277V0M-87-186H87M-87-105H87" stroke="#944535" stroke-width="11"/>`;
const shelf=`<path d="M-124 0v-248h248V0Z" fill="#682f26"/>
 ${repeat(3,j=>at(0,-j*80,1,`<path d="M-131 1H131v-17H-131Z" fill="#b56641"/><path d="M-131-18H131" stroke="#eca851" stroke-width="7"/>
 ${repeat(4,i=>at(-83+i*54,-43,.65,props[[1,2,7,3][(j+i)%4]]))}`))}`;
const pipe=`<path d="M-15 0v-206h30V0Z" fill="#8f413a"/><path d="M-6 0v-202" stroke="#ffc275" stroke-width="7"/>
 <path fill="#cb7059" d="M-19-198h38v20h-38Zm0 68h38v22h-38Zm0 91h38v20h-38Z"/>`;
const floret=`${repeat(5,j=>at(0,0,1,'<ellipse cy="-10" rx="8" ry="12" fill="#fff1d2"/>',72*j))}
 <circle r="8" fill="#fca632"/>`;
function sky(w,c,Y,id){
  const [a,b]=pigments[w-1],late=c===4,night=w===5||w===8||w===9;
  return `<defs>
    <linearGradient id="${id}-sky" x2="0" y2="1">
      <stop stop-color="${late&&!night?'#8460a0':a}"/>
      <stop offset="1" stop-color="${late?'#ff9762':b}"/>
    </linearGradient></defs>
    <g stroke="none">
     <rect x="-605" y="-10" width="1210" height="${Y+60}" fill="url(#${id}-sky)"/>
     ${night?repeat(38,i=>at(-600+i*67%1200,12+(i*59)%Y,.21+(i%5)*.11,'<g class="twinkle">'+glint+'</g>')):''}
     ${at((c%2?-1:1)*(163+c*22),Y-155+c*8,1.3,glow+'<circle r="29" fill="#fff2b0"/>')}
     ${repeat(7,i=>at(-575+i*174,Y-93-i*37%98,.8+(i%3)*.33,'<path class="clouds" d="M-98 0q1-12 30-10Q-53-33-30-23 9-76 38-20 66-29 70-12 86-12 99 0Z" fill="#fff7db" opacity=".38"/>'))}
    </g>`
}
function city(c,a){
  return `<path d="M-620 8V-100Q-490-235-269-149T25-114Q302-252 620-110V8Z" fill="#69988b" stroke="none"/>
   ${repeat(18,i=>at(-593+i*69,-20,1.1+(i+c)%4*.22,a.house(i+c)))}
   ${both(d=>at(d*238,0,1.18,d===1?[a.tower,a.stall,a.shop,a.tower,a.oven][c]:[a.shop,a.orchard,a.tower,a.house(1),a.stall][c]))}
   ${both(d=>at(d*436,-1,1.24,arch+at(0,-29,.76,pot)))}
   ${at(0,-245,1,banner)}`
}
function country(c,a){
  return `<path d="M-610 19v-155q206-80 423-11T191-122Q413-228 610-129V19Z" fill="#809557" stroke="#456341"/>
   <path d="M-610-67q260-134 600-42T610-107V13H-610Z" fill="#f3bd46"/>
   ${repeat(30,i=>at(-580+i*41,-9-i*19%36,.49+i%4*.13,vane,-20+c*7))}
   ${both(d=>at(239*d,4,1.26,d===(c%2?-1:1)?a.mill:c===1?a.house(3):a.tree+at(47,-5,.74,a.tree)))}
   ${both(d=>at(d*462,5,1.34,d===-1?a.mill:a.shop))}
   ${repeat(16,i=>at((i%2?1:-1)*(198+i*29),14,.6+(i%4)*.14,'<g class="grain">'+vane+'</g>',i%3*8-12))}`
}
function aqueduct(c,a){
  return `<path d="M-605-45q185-177 436-109T168-141Q357-197 605-81V0H-605Z" fill="#579e9d" stroke="none"/>
   ${repeat(11,i=>at(-576+i*115,-13,.8,arch))}
   <path d="M-610-181H610" stroke="#45858c" stroke-width="15"/>
   <path d="M-610-184H610" stroke="#c5ffff" stroke-width="6" stroke-dasharray="13 33" class="waterfall"/>
   ${both(d=>at(d*(c%2?222:248),-2,1.06,d===-1&&c%2?a.orchard:a.fountain))}
   ${both(d=>at(d*448,-2,1.38,d===1?a.fountain:a.mill))}
   <path d="M-601-14q302-23 601 0t601 0V10H-601Z" fill="#60d4da" stroke="none"/>
   ${at(0,-4,1,'<ellipse rx="186" ry="25" fill="#f6c68b"/>')}`
}
function garden(c,a){
  return `<path d="M-610-40q290-336 638-86 325-300 582 67V0H-610Z" fill="#42805e" stroke="none"/>
   <path d="M-226 5v-161a226 120 0 0 1 452 0V5Z" fill="#97d3aa" fill-opacity=".72"/>
   <path d="M0-276V0M-222-147h444M-205-203H205M-150 0q0-208 123-275M150 0q0-208-123-275" stroke="#316a59" stroke-width="7"/>
   ${both(d=>at(d*256,-2,1.25,a.orchard))+both(d=>at(d*455,0,1.63,c%2?a.shop:a.orchard))}
   ${repeat(22,i=>at((i%2?1:-1)*(190+i*22),-2,.67+i%4*.29,a.shrub+at(-11,-37,.52,floret)))}
   ${both(d=>at(d*(186+c*9),-6,.78,pot))}`
}
function tower(c,a){
  return `${repeat(18,i=>at(-601+i*73,12,.73+(i+c)%4*.17,a.tower))}
   <path d="M-612 0v-150H612V0Z" fill="#703644"/>
   ${repeat(9,i=>at(-568+i*142,0,.92,arch))}
   ${repeat(10,i=>at((i%2?1:-1)*(201+i*45),-128-i*63%89,.79+(i+c)%3*.48,cog))}
   ${both(d=>at(d*237,-35,1.23,'<path d="M0-226V0" stroke="#412337" stroke-width="6"/>'+props[5]))}`
}
function workshop(c,a){
  return `<path d="M-615 25v-393H615V25Z" fill="#ae5435" stroke="none"/>
    ${repeat(9,i=>`<path stroke="#8f402b" stroke-width="6" d="M-603 ${-i*43}h1206"/>`)}
    ${at(0,0,1.1,windowFrame)}
    ${both(d=>at(d*327,0,1.04,c%2?windowFrame:shelf))}
    ${both(d=>at(d*541,0,1.14,c%2?shelf:windowFrame))}
    ${both(d=>at(d*198,-12,1.38,[a.oven,props[6],a.stall,a.house(0),a.oven][c]))}
    <path d="M-601-238H601" stroke-width="22" stroke="#622f28"/>
    ${repeat(6,i=>at((i%2?1:-1)*(187+i*67),-179,1.39,bulb))}`
}
function storage(c,a){
  return `${repeat(5,i=>at((i-2)*248,-5,1.01,shelf))}
    ${repeat(14,i=>at(-580+i*88,-247,1.03,`<path d="M0-110V66" stroke-width="4"/>
    ${repeat(3,j=>at(j%2?-12:9,22*j,.53,props[c===1?2:i%3===0?7:1],i*37))}`))}
    ${both(d=>at(d*239,-6,.87,d===1&&c===0?a.stall:pot))}
    ${at(0,-290,1,banner)}`
}
function furnace(c,a){
 return `<path d="M-605-84l150-77 57 29 136-104 107 83 105-25 79 90 170-139 157 91 61-19 195 62V0H-605Z" fill="#783349" stroke="none"/>
   ${repeat(12,i=>at(-551+i*102,0,.9+(i+c)%4*.17,pipe))}
   ${both(d=>at(d*359,3,1.02,arch))}
   ${repeat(6,i=>at((i%2?1:-1)*(215+i*76),0,.87+(i+c)%3*.17,a.oven))}
   ${repeat(44,i=>at(-575+i*113%1150,-44-i*59%168,.49+i%4*.12,`<g class="rising" style="--lag:-${i*.23}s">${glint}</g>`))}`
}
function lab(c,a){
 return `${both(d=>at(d*221,-13,1.4,d===1||c===1?a.observatory:a.tower))}
   ${both(d=>at(d*470,0,1.23,a.observatory))}
   <path d="M-603-38H605V0H-603Z" fill="#356880"/>
   ${repeat(7,i=>at(-525+i*178,-61,.71,
    '<path d="M-69 27V-93" stroke-width="7"/><path d="M-80-60h50" stroke-width="6"/>'+at(-30,-30,1.41,props[3],-19)))}
   ${repeat(5,i=>at(-542+i*264,-217,1,
    '<path d="m0 0 42-38 49 18 103-44" stroke="#fbe8b6" opacity=".54" stroke-dasharray="3 7"/>'+
    at(0,0,.54,star)+at(42,-38,.57,glint)+at(91,-20,.64,glint)))}`
}
const backgrounds=[city,country,aqueduct,garden,tower,workshop,storage,furnace,lab];
function ground(w,c,y,h,id,cleared,a){
 const [, ,base,shade]=pigments[w-1],H=h-y;
 const slab=`<defs><linearGradient id="${id}-ground" x2="0" y2="1">
    <stop stop-color="${base}"/><stop offset="1" stop-color="${shade}"/></linearGradient></defs>
    <path d="M-611-3H611V${H+2}H-611Z" fill="url(#${id}-ground)" stroke="none"/>`;
 const rays=repeat(21,j=>`<path d="M${(j-10)*57} 0l${(j-10)*104} ${H}"/>`);
 const lines=repeat(9,j=>`<path d="M-610 ${12+j*23+j*j*4}H610"/>`);
 const tiles=()=>repeat(8,j=>at(j%2?-50:0,j*54,1,'<path d="M-610 1h1290"/>'+repeat(13,i=>`<path d="M${-569+i*106} 0v55"/>`)));
 const surface=[
  ()=>rays+lines,
  ()=>rays+repeat(23,j=>at(-582+j*53,H,.85+(j%3)*.28,vane)),
  ()=>repeat(29,j=>at((j*139)%1133-573,(j*68)%H,1,'<path class="waterfall" d="M-37 0h84" stroke="#fff" stroke-dasharray="14 12" stroke-width="6"/>')),
  ()=>repeat(44,j=>at((j*109)%1156-573,(j*29)%H,.64+(j%4)*.08,'<path d="M-13 0q1-19-9-24M-1 0q-4-16 8-29M9 0q5-11 14-13" stroke-width="5"/>')),
  ()=>rays+repeat(5,i=>`<ellipse cy="168" rx="${90+i*77}" ry="${44+i*39}"/>`),
  ()=>lines+repeat(37,j=>at(j*97%1135-567,j*71%H,.47+j%4*.2,'<path d="M-82 0q57-5 75-1t45-2m-115 9h37m26 0h65"/><ellipse rx="12" ry="3"/>')),
  ()=>repeat(15,j=>`<path d="M-610 ${j*44}h1220M${j*88-604} 0v550" stroke="#9e2931" stroke-width="24"/>`),
  ()=>tiles()+repeat(8,j=>at(j*148-541,j%2*104+33,.87,'<path d="m-31 13 56 34-32 19 41 36-26 22" stroke="#ffba58" stroke-width="7"/>')),
  ()=>repeat(12,i=>`<path d="M-610 ${i*40}h1220M${i*40-240} 0v550M${i*40+240} 0v550M${i*40-720} 0v550" stroke="#bce9e8" stroke-width="1.6"/>`)
 ];
 const ornaments=[a.shrub,vane,props[3],floret,cog,props[6],props[7],props[8],glint];
 const foreground=repeat(27,j=>at(j*46-598,H-1-j*13%17,.47+j%4*.13,
  j%3===0?ornaments[w-1]:[a.bloom,vane,glint,a.shrub,glint,props[2],props[1],glint,props[3]][w-1],(j%3-1)*19));
 const spark=repeat(Math.min(6,cleared),i=>at(-83+i*33,32,.48,star));
 return {floor:at(0,y,1,slab+`<g stroke="#663125" opacity="${w===3?.61:w===7?.13:.21}" stroke-width="3">${surface[w-1]()}</g>`),
    edge:at(0,y,1,foreground+spark)}
}
export function district({w:width,h},w,c,id,path,cleared,a){
 const small=width===620,Y=floorY(small),panorama=!path;
 const {floor,edge}=ground(w,c,Y,h,id,cleared,a);
 const s=panorama?1.52:small?1:1.04;
 const offset=panorama?371:Y+14;
 return art(`0 0 ${width} ${h}`,`<g transform="translate(${width/2} 0)">
   ${sky(w,c,Y,id)}${floor}
   ${at(0,Y,1,backgrounds[w-1](c,a))}
   ${at(0,offset,s,centerpiece(w,c))}${edge}
   </g>${path}`,'scene world-'+w)
}
