import {at,art,repeat,glint,star,props,pizza,maestro,dough,singers} from './accademia-taller.js?v=viaje3';
import {professor} from './accademia-art.js?v=viaje3';
import {owl} from './accademia-campus.js?v=viaje3';

// Cada número es una pequeña escena, con su propia coreografía. Los fotogramas
// fijan tiempo relativo, posición del pivote, ángulo y escala en los dos ejes.
// La pose final también es la ilustración estática al reducir el movimiento.
function animate(moving){
  return function play(shape,frames,duration=2.7,delay=0){
    const times=frames.map(f=>f[0]).join(';');
    function track(type,fn,child){
      const values=frames.map(fn);
      const changes=moving&&values.some(x=>x!==values[0]);
      const effect=changes?`<animateTransform attributeName="transform" type="${type}" begin="${delay}s" dur="${duration}s" values="${values.join(';')}" keyTimes="${times}" calcMode="spline" keySplines="${frames.slice(1).map(()=>'.32 0 .58 1').join(';')}" fill="freeze"/>`:'';
      return `<g transform="${type}(${changes?values[0]:values.at(-1)})">${effect}${child}</g>`
    }
    const scaled=track('scale',([,,,,x=1,y=x])=>x+' '+y,shape);
    const rotated=track('rotate',([,,,r=0])=>r,scaled);
    return track('translate',([,x,y])=>x+' '+y,rotated)
  }
}
const swatches=[['#621f40','#de5534'],['#153256','#277b83'],['#281a51','#955391'],['#99402d','#f69f41'],['#154145','#5da86b']];
function place(svg,w,h){
  // Los personajes se dibujan en el sistema de la escena. Un SVG anidado
  // puede heredar el tamaño de toda la pantalla y desplazar el centro.
  const [x,y,width,height]=svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
  const group=svg.replace('<svg ','<g ').replace(/ viewBox="[^"]+"/,'').replace('</svg>','</g>');
  return `<g transform="scale(${Math.min(w/width,h/height)}) translate(${-x-width/2} ${-y-height/2})">${group}</g>`
}
const cat=place(professor(true),174,151);
const coach=hat=>place(maestro(hat),152,180);
const box=`<path fill="#f3ae5d" d="M-89-22H89V26H-89Z"/><path d="M-98-28H98V-9H-98Z" fill="#ffe5a7"/><path d="M-90-4H90" stroke="#ad5236" stroke-width="4"/>
 <path d="m-71 2 7 12m14-12 7 12m86-12 7 12M65 2l7 12" stroke="#ee7239" stroke-width="7"/>${at(0,5,.64,star)}`;
const ticket=`<path d="M-78-47H78V47H-78Z" fill="#ffe9ad"/><path stroke="#b65b39" d="M-70-39H70V39H-70Z"/><path d="M-47-19h90m-89 16h60m-58 16h39" stroke-width="6" stroke="#95543b"/>`;
const seal=`<circle r="33" fill="#d94232"/><circle r="26" fill="#9f2130" stroke="#f97745"/>${at(0,0,.8,star)}`;
const rocket=`<path fill="#f4cb70" d="M-21 25q-23 13-21 38l29-21M21 25q23 13 21 38L13 42"/>
 <path d="M-20 40Q-35-23 0-58Q35-23 20 40Z" fill="#fff5c3"/>
 <path fill="#d74335" d="M-18-28Q-11-46 0-58l18 30ZM-17 42H17L12 54H-12Z"/>
 ${at(0,5,.58,props[1])}`;
const balloon=`<path d="M-28 3-13 51h26L28 3" stroke="#ffe597"/><path d="M-14 17C-101-87 101-87 14 17Z" fill="#ffd675"/>
 <path d="M-10 15C-53-88 53-88 10 15Z" fill="#da5335"/><path d="M-19 42h38l-4 23h-30Z" fill="#cf7345"/>${at(0,35,.42,dough())}`;
const boat=`<path d="M-61 8H61L40 35H-29Z" fill="#e24f42"/><path d="M-45 19H47" stroke="#ffe4a0" stroke-width="5"/><path d="M0 9v-76L47 2H8M-8-51-43 1h35Z" fill="#fff3cd"/>${at(21,-13,.34,star)}`;
const moon=`<circle r="54" fill="#ffefae"/><path d="M0-51C-26-26-16 32 19 48A51 51 0 0 1 0-51" fill="#ffce73" stroke="none"/><circle r="8" cx="21" cy="-19" fill="#efd082" stroke="none"/><path d="M-25 0q6 9 13 1M9 0q6 9 13 1M-8 15q7 8 15 0"/>`;
const hat=`<path d="M-48 20Q-73-1-51-15q5-17 24-9 19-33 42-7 32-12 40 14Q76 5 47 17v25h-94Z" fill="#fff2d6"/><path d="M-44 20h87m-65-5-7-17m51 16 6-16" stroke="#ba7750"/>`;
const cauldron=`<path d="M-50-14C-89 57 89 57 50-14Z" fill="#493552"/><ellipse cy="-15" rx="58" ry="12" fill="#4dd8c9"/><path d="M-49 17l-9 23m107-23 9 23" stroke-width="9"/>${at(0,14,.62,star)}`;
const sparkBurst=(play,x,y,k=1,delay=.3)=>repeat(12,i=>{
 const angle=i*Math.PI/6,dx=Math.sin(angle)*k,dy=Math.cos(angle)*k;
 return play(i%3===0?star:glint,[[0,x,y,0,0],[.45,x+44*dx,y+44*dy,45,.8*k],[1,x+78*dx,y+78*dy,90,.18*k]],1.3,delay)
});
function backdrop(i){
 const [edge,middle]=swatches[i%swatches.length];
 return `<rect width="600" height="230" fill="${edge}"/>
 <g stroke="none">${repeat(6,j=>`<circle cx="300" cy="170" r="${328-43*j}" fill="${middle}" opacity=".21"/>`)}
 ${repeat(16,j=>`<path d="M300 156l-48-420h76Z" transform="rotate(${j*22.5} 300 156)" fill="#ffdb88" opacity=".075"/>`)}
 ${repeat(28,j=>at(26+j*173%543,22+j*j*17%179,.21+j%5*.14,glint))}</g>
 <path fill="#301a35" stroke="none" opacity=".33" d="M0 218Q300 166 600 218V230H0Z"/>`
}
export const films=[
 ['¡Al vuelo!','Con un giro de muñeca, la pizza ha vuelto justo al centro de la pala.',p=>
  p('<path d="M-182 6h176" stroke-width="12"/><ellipse rx="87" ry="17" fill="#e0a55c"/>',[[0,215,193],[.18,231,141,-16],[.52,336,186,6],[1,330,183]])+
  p(pizza,[[0,217,180,0,1.52,.25],[.14,232,115,13,1.5,.5],[.4,275,72,177,1.25,1.25],[.71,331,172,359,1.52,.26],[.81,329,139,360,1.5,.5],[1,330,164,360,1.5,.46]])],
 ['¡Sorpresa en la caja!','Il Professore lleva toda la clase esperando este momento.',p=>
  p(cat,[[0,300,188,0,.08],[.16,300,185,0,.1],[.47,300,85,-10,1.05],[.7,300,122,4,.93],[1,300,114,0,1]])+
  at(300,192,1.23,box)+p('<rect x="-114" y="-10" width="228" height="20" rx="5" fill="#ffce78"/>',[[0,300,157],[.2,300,148,5],[.6,162,28,-62],[1,137,123,-108]],1.65)],
 ['El tomate espacial','Tu salsa acaba de entrar en órbita.',p=>
  p(`${at(0,79,.78,props[8],180)}${rocket}`,[[0,128,165,-5,.9],[.16,142,123,14,1],[.4,258,54,58,.78],[.66,446,71,120,.72],[.87,406,129,344,.85],[1,326,94,365,1]])+sparkBurst(p,170,159,.6)],
 ['Tres ingredientes, dos manos','Jaume ha conseguido que hasta la albahaca haga malabares.',(p,chef)=>
  at(300,137,.93,chef)+[1,2,7].map((n,j)=>p(props[n],[[0,178,155,0,.68],[.22,300,33,180,.82],[.45,422,155,360,.68],[.69,308,42,540,.82],[1,180+120*j,j===1?38:123,720,.74]],2.2,.36*j)).join('')],
 ['El coro de la masa','¡Hasta la última fila se ha puesto de pie!',p=>
  singers.map((color,i)=>p(dough(color,true),[[0,135+i*110,164,0,1.3],[.17,135+i*110,174,3,1.5,.7],[.4,135+i*110,67,-13,1.18,1.55],[.66,135+i*110,165,10,1.5,.82],[1,135+i*110,148,i%2?7:-7,1.32]],1.4,i*.33)).join('')+at(300,50,.95,star)],
 ['Nieve de mozzarella','Ni un trocito fuera del disco. Menuda puntería.',p=>
  at(300,135,1.56,pizza)+repeat(9,i=>p('<path d="M-11 0q2-15 16-9 12 9 0 15-15 6-16-6" fill="#fff6d3" stroke="#ae783a" stroke-width="2"/>',[[0,270+i*37%80,-20,0,.7],[.7,300+40*Math.sin(i*2.8),135+38*Math.cos(i*2.8),123,.9],[1,300+36*Math.sin(i*2.8),135+36*Math.cos(i*2.8),180,.75]],1.17,.17*i))],
 ['Matrícula de horno','El profesor ha estrenado la cera roja para ti.',p=>
  at(300,118,1.64,ticket,-7)+p(seal,[[0,370,147,0,0],[.48,370,147,0,0],[.53,370,147,14,1.32],[1,370,147,0,1.16]],2)+
  p('<path d="M-36 0h72v-14L9-23q-6-3 7-32c17-41-49-41-32 0q15 32 7 32l-27 9Z" fill="#874433"/><path d="M-36-14h72v14h-72Z" fill="#e7b252"/>',[[0,361,-10],[.32,370,55],[.52,370,149],[.58,370,143],[1,470,101,21]],2)+sparkBurst(p,370,145,.88,1.01)],
 ['El rodillo exprés','Una masa tímida acaba de convertirse en una pizza de fiesta.',p=>
  p(dough(),[[0,300,150,0,1],[.32,300,164,0,2,.56],[.56,300,172,0,3.8,.29],[.57,300,172,0,0],[1,300,172,0,0]])+
  p(pizza,[[0,300,172,0,0],[.55,300,172,0,0],[.58,300,172,0,2.4,.34],[1,300,134,0,2.5,1.18]])+
  p(props[6],[[0,149,104,-55,1.67],[.34,280,122,112,1.6],[.6,441,151,284,1.67],[1,483,87,370,1.7]])],
 ['La pausa perfecta','El reloj se ha parado para saborear el pleno.',p=>
  p(props[5],[[0,310,108,0,.1],[.42,306,119,490,2.25],[.67,300,110,740,2.67],[1,300,117,720,2.33]])+
  [-1,1].map(j=>p(star,[[0,300,110,0,0],[.6,300,110,0,0],[1,300+145*j,113,180*j,1.4]])).join('')],
 ['En globo sobre el Forno','Desde aquí arriba se ve encendida la luz del obrador.',p=>
  repeat(3,i=>p(balloon,[[0,80+i*130,318,7,1],[.52,159+i*140,86,-7,1],[1,174+i*134,i===1?113:145,4,i===1?1.49:.89]],2.45,i*.23))],
 ['Correo de medianoche','La lechuza del colegio te trae una invitación sellada.',p=>
  p(owl,[[0,-80,73,4,.78],[.38,240,74,7,1.22],[.56,321,111,-8,1.7],[.81,371,73,-9,1.45],[1,407,85,6,1.24]])+
  p(ticket+at(53,21,.66,seal),[[0,300,120,0,0],[.54,310,142,0,0],[.6,296,151,34,.5],[1,237,131,-9,1.42]])],
 ['¡Ha brotado!','Tu albahaca ya asoma por la ventana del obrador.',p=>
  p('<path d="M0 0Q-16-100 0-125" stroke="#88ca60" stroke-width="9"/>',[[0,300,179,0,1,.05],[1,300,179]],2)+
  repeat(5,j=>p(props[7],[[0,300,163,0,0],[.37,300,139-j*16,13,.4],[1,300+(j%2?34:-43),136-j*18,j%2?22:-100,1.06-j*.06]],1.35,j*.31))+
  at(300,170,1,'<path d="M-50 0H50L39 49H-39Z" fill="#dc6245"/><rect x="-55" y="-7" width="110" height="16" rx="4" fill="#ff9564"/>')+at(300,34,.81,star)],
 ['La fórmula de Jaume','Un pellizco de paciencia, dos de curiosidad y una estrella de propina.',p=>
  at(300,164,1.42,cauldron)+p(props[3],[[0,139,92,24,1.26],[.4,177,70,111,1.41],[1,162,100,-18,1.1]])+
  repeat(8,i=>p('<circle r="10" fill="#76f1d8" stroke="#fffacc" stroke-width="2"/>',[[0,240+i*16,142,0,0],[.37,230+i*20,112,0,1.1],[1,260+i*16,62,0,0]],1.25,.25+i*.12))+
  p(star,[[0,300,141,0,0],[.5,300,73,170,1.4],[.74,300,55,337,2.1],[1,300,68,360,1.88]],1.65,1.05)+sparkBurst(p,300,66,1,1.9)],
 ['Rumbo a Nápoles','El barco del Forno ha izado las velas en tu honor.',p=>
  p(boat,[[0,-66,143,-8],[.34,206,117,6,1.5],[.6,297,148,-9,1.55],[.84,354,121,7,1.57],[1,365,136,3,1.6]])+
  repeat(3,i=>p(`<path d="M-460 0q20 23 40 0${'t40 0'.repeat(22)}v95h-920Z" fill="${['#62c6cd','#317c9a','#285183'][i]}"/>`,[[0,257-i*30,162+24*i],[.52,310+i*30,169+i*21],[1,300,161+i*22]]))],
 ['Un gorro con alas','¡Menos mal que Jaume se ha quedado quieto!',p=>
  at(307,139,1,coach(false))+p(hat,[[0,-80,79,63,1],[.19,173,79,12,.87],[.43,419,84,86,.88],[.69,321,38,-30,.94],[.85,300,94,5,.79],[1,303,75,-6,.76]])],
 ['El salto de la harina','Dos sacos, una pirueta y ni una mota en el delantal.',p=>
  [-1,1].map(d=>p(props[2],[[0,300+d*164,154,0,1.21],[.2,300+d*141,171,-15*d,1.42,.84],[.46,300+d*75,67,d*132,1.42],[.73,300-d*75,85,d*235,1.47],[1,300-d*108,147,d*370,1.5]],2.45,d>0?.25:0)).join('')+sparkBurst(p,300,106,1,1.34)],
 ['El cometa dorado','Jaume ha anotado tu pleno en la carta del cielo.',p=>
  at(164,156,1.84,props[9])+p('<path d="M0-12-172 25 0 16Z" fill="#ffb053" stroke="none"/><path d="M0-5-134 18 0 6Z" fill="#ffeeb2" stroke="none"/>'+star,[[0,-36,101,0,.4],[.43,204,62,14,1.1],[.76,359,78,36,1.75],[1,456,137,32,1.55]])+sparkBurst(p,450,132,1,2.03)],
 ['Cinco para llevar','¡La torre de cajas ha aguantado hasta la última entrega!',p=>
  repeat(5,i=>p(box,[[0,235+31*i,-41,(i%2?31:-22),.78],[.7,300,195-36*i,0,.84,.64],[.83,300,177-36*i,-3,.82],[1,301+(i%2?6:-5),193-i*36,i%2?1:-1,.8,.65]],1.13,i*.38))],
 ['Serenata a la luna','Esta noche el tejado entero canta contigo.',p=>
  at(158,140,1,cat)+p(moon,[[0,418,304,-30,.8],[.65,412,85,7,1.32],[1,421,93,-10,1.28]])+
  repeat(5,i=>p('<path stroke="#ffdb72" fill="#ffdb72" stroke-width="5" d="M0 0v-27l18-6v8L0-21"/><ellipse cx="-6" rx="8" ry="6" fill="#ffdb72" stroke="#ffdb72"/>',[[0,173,151,6,0],[.52,245,109,-10,.9],[1,231+i*31,61+17*i,i%2?21:-14,.71]],1.6,.34*i))],
 ['La noche de oro','Se han encendido las diez torres del Forno. ¡Qué espectáculo!',p=>
  repeat(7,i=>sparkBurst(p,70+i*76,79+i%3*37,.74+i%3*.24,.25+Math.abs(3-i)*.37))+
  p(star,[[0,300,264,0,0],[.47,300,110,270,2],[.86,300,98,365,3.8],[1,300,113,360,3.25]])]
];
export function filmArt(index,withHat=false,moving=true){
  return art('0 0 600 230',backdrop(index)+films[index][2](animate(moving),coach(withHat)),'movie')
}

// El paisaje se dibuja por separado, sin los controles del mapa.
export function passage(i,moving=true){
 const p=animate(moving);
 const fly=(obj,flip=1)=>p(obj,[[0,-42,178,-11,.5],[.32,192,50,12*flip,1.05],[.6,320,99,-4*flip,1.25],[.82,465,67,13*flip,.82],[1,670,20,0,.4]],3.5);
 const bits=(obj,fromBelow=false)=>repeat(15,j=>p(obj,[
   [0,(j*73)%558,fromBelow?298:-42,0,.4],
   [.5,(j*73)%558+30,98,j*21,.36+j%4*.11],
   [1,(j*73)%558+42,fromBelow?-62:301,262+j*16,.14]],2.25,j*.1));
 const mortar=`<path d="M-39-5h78v28q-39-13-78 0Z" fill="#422342"/><path d="M-67-11 0-33 67-11 0 11Z" fill="#60375a"/><path d="M0-12 57-6v37l-5 11h10l-5-11" stroke="#ffbb36" fill="#ffe871"/>`;
 const scenes=[
  null,
  ()=>fly(balloon),
  ()=>bits('<circle r="9" stroke="#fae8a4" fill="#fffdf3"/>')+fly(props[2]),
  ()=>p(boat,[[0,-80,175,-5],[.4,243,167,6,1.16],[.73,372,179,-6],[1,683,162,9]],3.7),
  ()=>repeat(3,j=>p(dough(singers[j],true),[[0,115+j*164,285,0,.33],[.38,128+j*164,62,15,1],[.58,146+j*164,139,-7,1.2,.77],[1,167+j*164,-61,47,.5]],2.6,.32*j)),
  ()=>p(props[5],[[0,300,120,0,0],[.5,300,120,-360,2.1],[1,300,120,-1080,0]],3.1)+sparkBurst(p,300,115,1.35,1.48),
  ()=>p(pizza,[[0,70,317,0,1.31],[.49,273,72,540,1.23],[1,530,320,1080,1.31]],3.27),
  ()=>bits(props[7])+fly(props[1],-1),
  ()=>bits(props[8],true)+sparkBurst(p,326,118,1.1,1.1),
  ()=>fly(star)+repeat(4,j=>sparkBurst(p,138+j*110,74+j%2*34,.69,.78+j*.4)),
  ()=>p(owl,[[0,550,40,-9,.22],[.36,372,66,8,.95],[.67,279,103,-8,2.34],[1,-374,262,-19,3.8]],3.95)+bits(glint,true),
  ()=>repeat(5,j=>sparkBurst(p,85+j*112,92+j%2*53,1.25,.25+Math.abs(j-2)*.49))+p(mortar,[[0,318,300,0,.35],[.48,311,63,345,1.22],[.72,280,113,375,1.23],[1,269,300,403,1]],3.8)
 ];
 return art('0 0 600 230',scenes[i](),'film-fx')
}
