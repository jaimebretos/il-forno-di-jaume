import { rodaje } from '../secreto/traslado.js';
import { mercado, canal, tejados } from './barrios.js';

const rutas={mercado,canal,tejados};
let anterior;
export function choose(request,random=Math.random){
  if(Object.hasOwn(rutas,request))return request;
  try {anterior=sessionStorage.getItem('ifj_112')||anterior;} catch {}
  const options=Object.keys(rutas).filter(key=>key!==anterior);
  return options[Math.floor(random()*options.length)];
}

// Mismos apoyos y pivotes que el resto de la Brigada. El casco, la visera y
// el distintivo son los del compañero que acaba de bajar del camión.
const bombero=`<g stroke="#28161d" stroke-width="6" fill="#ffbc82" stroke-linecap="round" stroke-linejoin="round">
 <ellipse class="sombra" cx="113" cy="197" rx="85" ry="10" fill="#1b0e22" stroke="none" opacity=".37"/>
 <rect x="29" y="106" width="48" height="76" rx="20" fill="#b66036"/>
 <path d="M37 121h24m-23 42h24" stroke="#ffd04f" stroke-width="9"/>
 <path d="M50 187q-4-69 64-69 65 0 62 69Z" fill="#294461"/>
 <path d="M58 167h110m-53-24v38" stroke="#ffda59" stroke-width="11"/>
 <path class="botin1" fill="#433141" d="M59 197v-14h28q14-1 16 14Z"/>
 <path class="botin2" fill="#433141" d="M133 197v-14h29q15 0 16 14Z"/>
 <g class="brazo"><path d="M151 146l43-8 9 23-45 13" fill="#294461"/>
  <path d="M178 143l5 21" stroke="#ffda59" stroke-width="9"/>
  <circle cx="205" cy="149" r="15" fill="#c77539"/>
  <path d="M211 147l7 3" stroke-width="4"/></g>
 <g class="cabeza">
  <circle cx="52" cy="110" r="15"/><circle cx="177" cy="110" r="15"/>
  <rect x="47" y="36" width="136" height="113" rx="51"/>
  <path d="M48 91v19m134-19v19" stroke-width="12"/>
  <path d="M78 92l23 5m57-5-21 6" fill="none" stroke-width="7"/>
  <g class="mirada"><path d="M98 109v6m48-6v6" stroke-width="12"/><path d="M96 108h.1m48 0h.1" stroke="#fff" stroke-width="4"/></g>
  <path d="M67 122h10m82 0h8" stroke="#f2805d" stroke-width="11"/>
  <path d="M110 135q11-8 22 0" fill="none" stroke-width="5"/>
  <g class="casco">
   <path d="M37 73Q38 11 113 10q73 1 77 63Z" fill="#e84429"/>
   <path d="M63 44q6-13 25-16" stroke="#ffa666" stroke-width="8" fill="none"/>
   <path d="M102 57V18q1-18 17-17 14 0 14 15v41" fill="#fa6641"/>
   <rect x="24" y="61" width="183" height="21" rx="10" fill="#ffb434"/>
   <path d="M96 46l22-9 22 9v20q0 11-22 18-22-9-22-18Z" fill="#ffe66c" stroke-width="5"/>
   <path d="M117 73c-13-3-9-15-6-18l3 5q6-4 4-13 20 24-1 26" fill="#db4326" stroke="none"/>
  </g>
 </g>
 <g class="manga">
  <path d="M63 152Q14 151 21 175q5 14 27 9l26-13" fill="#294461"/>
  <path d="M48 155l4 24" stroke="#ffda59" stroke-width="9"/>
  <path d="M24 162q-20-5-17 14 6 22 24 6l1-11Z" fill="#c77539"/>
 </g>
</g>`;

// Copia inerte del instante del disparo. Entra por el tamaño y la posición
// reales de la ilustración, incluso si el horno sólo ocupa media pantalla.
function enlace(origin,root,dialog){
  if(!origin)return {};
  const rect=origin.getBoundingClientRect();
  const copy=document.createElement('div');
  copy.inert=true;
  copy.setAttribute('aria-hidden','true');
  copy.style.cssText='position:fixed;left:0;top:0;transform-origin:0 0;overflow:hidden;pointer-events:none;z-index:2';
  copy.style.width=rect.width+'px';
  copy.style.height=rect.height+'px';
  for(const node of origin.querySelectorAll('img,.obrador-arte')){
    const part=node.cloneNode(true);
    part.style.cssText='position:absolute;inset:0;width:100%;height:100%';
    copy.append(part);
  }
  root.append(copy);
  dialog.classList.add('desde-obrador');
  root.host.style.background='transparent';
  return {
    entrar({svg,motion}){
      const target=svg.getBoundingClientRect(), scale=target.width/rect.width;
      const start='translate('+rect.x+'px,'+rect.y+'px) scale(1)';
      const finish='translate('+target.x+'px,'+(target.y+target.width*.139)+'px) scale('+scale+')';
      motion(dialog,[[0,{backgroundColor:'rgba(26,20,28,0)'}],[580,{backgroundColor:'#1a141c'}]]);
      motion(copy,[[0,{opacity:1,transform:start,borderRadius:'0px'}],
        [480,{opacity:1,transform:finish,borderRadius:'18%'}],
        [850,{opacity:0,transform:finish,borderRadius:'36%'}]]).onfinish=()=>copy.remove();
    },
    limpiar(){
      copy.remove();
      dialog.classList.remove('desde-obrador');
      root.host.style.background='';
    }
  };
}

export function chase(root,dialog,origin,requested){
  const ruta=choose(requested);
  anterior=ruta;
  try {sessionStorage.setItem('ifj_112',ruta);} catch {}
  const {titulo,frases,prueba,decorar,paso}=rutas[ruta];
  const recuerdo=root.querySelector('.slice');
  recuerdo.innerHTML=prueba;
  recuerdo.setAttribute('transform','translate(391 391) rotate(8) scale(.8)');
  const {entrar,limpiar}=enlace(origin,root,dialog);
  rodaje(root,dialog,{
    ruta,guardia:'bombero',caso:'112',titular:titulo,protagonista:'Jaume',
    texto:['El bombero',...frases],agente:bombero,prueba,limpiar,
    viaje(camara){
      entrar?.(camara);
      inicio(camara);
      decorar(camara);
      carrera(camara,paso);
      llegada(camara);
      return 3100;
    }
  });
}

function inicio({svg,q,group,fade,move,title,brand,who,speech}){
  const pan=q('.pan');
  pan.replaceChildren(pan.firstElementChild);
  fade(svg,[0,0],[220,.25],[640,1]);
  fade('.sirena-r',[240,0],[720,.9],[970,.2],[1290,.68],[1880,0]);
  fade('.sirena-b',[360,0],[910,.95],[1330,.1],[1610,.83],[2080,0]);
  // Vapor del horno delante de la ventana del primer plano.
  const vaho=group('vaho');
  pan.append(vaho);
  for(let i=0;i<6;i++){
    const nube=group('humo','<path d="M-46 6Q-60-29-24-30-10-60 17-34 61-39 49-6 69 21 30 27 12 48-15 30-58 43-46 6" fill="#39303b" stroke="#211823"/>');
    vaho.append(nube);
    const t=i*120;
    move(nube,0,0,[t,80,273,0,.4],[t+580,106+i*16,167,-25,1.3],[t+1180,70+i*21,28,20,1.65]);
    fade(nube,[t,.9],[t+485,.74],[t+1180,0]);
  }
  move('.alarm',0,0,[680,424,191,0,0],[920,433,129,14,1.04],[1060,429,137,9,.94],[1480,450,105,24,0]);
  move('.sweat',335,195,[720,0,-15,0,0],[960,0,12,0,1.16],[1480,0,44,0,0]);
  move('.twinkle',0,0,[710,126,242,0,0],[920,135,229,68,1.1],[1250,133,227,138,0]);
  for(const el of [brand,title])fade(el,[340,0],[780,1],[6770,1],[7230,0]);
  for(const el of [speech,who]){
    fade(el.firstElementChild,[490,0],[850,1],[3240,1],[3490,0]);
    fade(el.lastElementChild,[3530,0],[3800,1],[6830,1],[7220,0]);
  }
  const main=svg.closest('main');
  for(const el of main.querySelectorAll('.back,.skip'))fade(el,[400,0],[750,1]);
  move('.swing',250,12,[0,0,0,-6],[1350,0,0,8],[2870,0,0,-9],[4200,0,0,9],[5620,0,0,-7],
    [7010,0,0,6],[7550,0,0,2],[7780,0,0,-13],[8200,0,0,8],[8600,0,0,-4]);
}

// El recorrido suministra altura, inclinación, compresión y ritmo por actor.
// Ambos esquivan cada obstáculo al llegar a él, con medio paso de diferencia.
function carrera({move,fade},paso){
  const marcha=[],persecucion=[],zancada=[[],[]],punos=[[],[]],sombra=[];
  for(let i=0;i<=42;i++){
    const t=1400+i*110;
    for(let n=0;n<2;n++){
      const {x=0,y=0,giro=0,ritmo=1,apoyo=0}=paso(t,n);
      const pie=Math.sin(i*Math.PI/2+n*Math.PI)*ritmo;
      const salto=10*Math.abs(pie);
      const inclina=(n?7:9)+pie*3+giro;
      const s=(n?1.02:.82),alto=s-apoyo;
      const vertical=y-salto+apoyo*(n?94:164);
      if(n){
        persecucion.push([t,10+x,203+vertical,inclina,s+apoyo/2,alto,'linear']);
      }else{
        marcha.push([t,98+x,18+vertical,inclina,s+apoyo/2,alto,'linear']);
        sombra.push([t,98+x,0,0,Math.max(.22,.88+y*.004)-salto*.012,1]);
      }
      zancada[n].push([t,16*pie,-13*Math.max(0,pie),-14*pie]);
      punos[n].push([t,4*pie,-13-22*pie,29*pie]);
    }
  }
  move('.walk',250,250,[0,94,-2,7,.99],[600,94,0,6,.96],[860,82,-23,-10,.97],
    [1070,69,32,-6,.98,.78],[1240,66,21,-4,.92,.81],...marcha,
    [6160,122,31,-16,.94,.76],[6310,103,9,-9,.9],[6500,91,26,10,.89,.76],
    [6710,55,-32,-14,.85],[7000,4,-33,-8,.66],[7180,0,14,4,.71,.62],
    [7310,0,4,0,.68],[7570,0,0,0,.76],[7820,0,-2,0,1.02],[8000,0,0]);
  move('.shade',250,403,[0,87,0],[1140,73,0],...sombra,[6360,99,0],[6930,0,0,0,0]);
  move('.agent',114,104,[0,-6,230,-12,.74],[550,0,214,-3,.88],[860,24,176,12,1.1],
    [1080,26,214,-4,1.1,.94],[1240,20,196,-4,1.07],...persecucion,
    [6240,37,205,-5,1.1,.99],[6460,46,216,9,1.11,.88],[6640,70,169,17,1.1],
    [6920,21,209,-6,1.04,.98],[7270,-22,192,6,1.06],[7570,-65,207,-8,1],
    [7800,-89,189,4,1],[8150,-261,206,-14,1]);
  for(let n=0;n<2;n++){
    const pos=n+1;
    move('.shoe'+pos,n?294:210,367,...zancada[n],[6120,0,0],[6660,0,-8,n?32:-30],[7100,0,0]);
    move('.botin'+pos,n?152:80,180,...zancada[1-n],[6240,0,0],[6660,0,-8,n?25:-19],[6920,0,0],
      ...zancada[n].slice(0,9).map(([t,...k])=>[t+5860,...k]));
    move('.arm'+pos,n?330:168,349,[0,0,-61],[800,0,-62,n?-32:32],[1200,0,-13],...punos[n],
      [6200,0,-48,n?23:-24],[6550,0,-15],[6790,0,-59,n?-20:24],[7180,0,0]);
  }
  move('.manga',60,154,...punos[0],[6430,0,0],[6700,0,0,-48],[6900,0,0]);
  move('.brazo',152,151,[650,0,0],[1050,0,-11,-26],...punos[1],
    [6230,0,5,23],[6480,0,0,11],[6660,5,-4,-27,1.48,1],[6990,0,0],[7460,0,0,-38],[7670,0,0,10]);
  move('.cabeza',115,142,[710,0,0,-10],[1060,0,0,7],[1350,0,0,-6],[6210,0,0,-7],[6680,0,0,9],[7020,0,0,-8],[7510,0,0,4]);
  move('.casco',115,55,[580,0,-15,-9],[1000,0,0,3],[1190,0,-6,-2],[1340,0,0],
    [6240,0,0],[6570,0,-21,-14],[6850,0,0,3],[7000,0,0]);
  move('.quiff',114,52,[580,0,0],[860,-6,-9,-8],[1130,0,0],[1570,-8,0,-11],
    [6050,-8,0,-11],[6240,0,-13,15],[6480,0,0],[6800,4,-7,11],[7080,0,0]);
  move('.specs',114,96,[620,0,0],[910,0,-6,-6],[1180,0,7,4],[1380,0,0],
    [5920,0,0],[6130,0,10,8],[6420,0,1],[7000,0,0],[7240,0,9,3],[7460,0,0]);
  move('.walk .eyes',114,96,[470,11,0],[750,0,0],[1020,0,0,0,1,.05],[1100,0,0],[1400,12,0],
    [3030,12,0],[3300,1,-3],[4350,1,-3],[4680,11,-4],[6040,11,0],[6310,-2,0],
    [6830,3,0],[7180,4,0,0,1,.05],[7380,4,0],[7830,0,0]);
  move('.mirada',114,112,[1070,0,0],[1170,0,0,0,1,.08],[1270,0,0],[6350,0,0],[6610,0,0,0,1,.08],[6830,0,0]);
  fade('.arms',[7260,1],[7530,0]);
  fade('.boots',[7380,1],[7590,0]);
}

function llegada({move,fade,burst}){
  fade('.front',[7010,0],[7030,1]);
  fade('.room',[6050,1],[6760,0]);
  fade('.spider',[5810,0],[6600,1]);
  move('.spider',0,0,[6100,0,-146],[6780,0,-17],[7060,0,-28],[7550,0,-28],[7740,0,9],[8180,0,-33],[8600,0,-28]);
  move('.seal',243,375,[6340,0,-4,18,2.1],[6520,0,3,-1,.88],[6630,0,0,0,1.05],[6710,0,0],[7040,0,0],[7240,-26,100,-13,.8]);
  fade('.seal',[6340,0],[6490,1],[7020,1],[7240,0]);
  burst(237,299,6630,'#ffecab',.68);
  // El último bote deja una pista distinta al pie del candado.
  move('.pizza',391,391,[7180,0,0,-22,0],[7350,0,-12,8,1.12],[7460,0,1,-2,.94],[7590,0,0]);
  burst(391,391,7230,'#ffcb64',.8);
}
