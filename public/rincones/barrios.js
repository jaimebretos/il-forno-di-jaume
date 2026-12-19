// Cada escena usa el recorte de ladrillo, la luz y los pies del caso 404.
import { dibujo } from '../secreto/reparto.js';
import { caja } from '../secreto/rutas.js';

const repetir=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const arco=(t,c,r)=>Math.max(0,1-((t-c)/r)**2);
const trazo='stroke="#251521" stroke-linecap="round" stroke-linejoin="round" stroke-width="4"';
const tomate=`<g ${trazo}>
  <path d="M0-20C37-35 45 21 9 26Q-37 33-31-5-26-29 0-20Z" fill="#ef4326"/>
  <path d="M-20-4q2-9 10-9" fill="none" stroke="#ffbc82" stroke-width="6"/>
  <path d="M0-19l-16-9 5 10-13 6 19-1 6 9 4-10 15 1-10-8 7-9-15 7-3-10Z" fill="#83b54c" stroke-width="3"/>
</g>`;
const pato=`<g ${trazo}>
  <path d="M-9-7C-24-42 21-43 20-20q1 12-10 16 24 6 17 20-6 14-35 12Q-39 26-38-10q10 10 29 3Z" fill="#ffce3c"/>
  <path d="M15-18q7 3 19 1-4 16-21 7Z" fill="#fa7334" stroke-width="3"/>
  <circle cx="5" cy="-22" r="3" fill="#271728"/>
  <path d="M-23 4q2 15 22 11" fill="none" stroke="#e98626" stroke-width="5"/>
  <path d="M-9-22q1-5 5-6" fill="none" stroke="#fff9ba"/>
</g>`;
const calcetin=`<g ${trazo}>
  <path d="M-17-25h33V-4L32 7q12 11 1 21-8 8-24-1l-20-12q-6-4-6-13Z" fill="#df4735"/>
  <rect x="-21" y="-35" width="41" height="13" rx="4" fill="#ffebbc"/>
  <path d="M-16-12h31m-31 9h31" stroke="#ffe8b5" stroke-width="5"/>
  <path d="M30 6q-15 3-13 24 14 6 19-5 6-10-6-19Z" fill="#ffe6aa"/>
</g>`;

function calle({q,group,move,fade},dibujo,vertical=false){
  const fondo=group('barrio',dibujo);
  q('.pan').before(fondo);
  // El muro entra por donde acaba el paseo. En los tejados subimos y
  // bajamos en vertical para que la caída termine dentro del calabozo.
  if(vertical){
    move('.pan',0,0,[1620,0,0],[2430,0,408]);
    move(fondo,0,0,[1620,0,-406],[2430,0,0],[5480,-494,0],[6260,-494,-410]);
  }else{
    move('.pan',0,0,[1600,0,0],[2270,-501,0]);
    move(fondo,0,0,[1600,499,0],[2270,0,0,0,1,1,'linear'],[5500,-500,0],[6250,-1002,0]);
  }
  for(const s of ['.corridor','.web']){
    move(s,0,0,[5480,vertical?0:516,vertical?414:0],[6250,0,0]);
  }
  fade('.step',[1660,1],[2120,0],[5660,0],[6210,1]);
}

function cielo(color,luna){
  return `<rect width="1004" height="410" fill="${color}"/>
   <g class="luna">
    <circle cx="${luna}" cy="110" r="37" fill="#ffe59e" stroke="none"/>
    <circle cx="${luna+16}" cy="97" r="32" fill="${color}" stroke="none"/>
    ${repetir(35,i=>`<circle cx="${i*271%1010}" cy="${48+i*19%142}" r="${2+i%3}" fill="#ffebaf" stroke="none"/>`)}
   </g>`;
}
function casas(y){
  return repetir(14,i=>`<g transform="translate(${i*74} ${y+Math.cos(i*4)*20})" stroke-width="3.5">
    <path d="M0 191V0L37-19 74 0V191" fill="${['#994438','#e19658','#91423f','#b46050'][i%4]}"/>
    <path d="M-3 2L37-19 77 2" fill="none" stroke-width="7"/>
    <path d="M18 19v13m34-13v13M18 60v13m34-13v13" stroke="#ffe290" stroke-width="11"/>
    <path d="M9 35h18m16 0h19" stroke-width="4"/>
  </g>`);
}

// La prueba rueda por el mismo suelo que el pizzero y cambia de mano al
// cruzar el umbral. El último punto coincide con el objeto de la portada.
function pista({move},...trayecto){
  move('.fruit',0,0,...trayecto,[6020,364,130,6,.83],[6290,396,98,53,.86],
    [6650,445,213,167,.82,.82,'ease-in'],[6950,427,393,290,.76],
    [7100,407,344,326,.78],[7240,391,391,368,.79],[7300,391,391,370,0]);
}
function toldo(x,color){
  return `<g transform="translate(${x} 122)">
    <path d="M18 239V10h219v229" fill="none" stroke="#44232b" stroke-width="12"/>
    <rect x="7" y="126" width="234" height="115" rx="4" fill="#a9543b"/>
    <rect x="1" y="123" width="246" height="16" rx="4" fill="#efaa55"/>
    ${repetir(6,i=>`<path d="M${41*i} 0h41v28a20.5 20 0 0 1-41 0Z" fill="${i%2?'#ffebc1':color}"/>`)}
    <path d="M0 29h245" opacity=".17"/>
    ${repetir(8,i=>`<circle cx="${26+28*i}" cy="${108-i%2*10}" r="16" fill="${['#faad29','#83ae53','#e23f25'][i%3]}"/>`)}
  </g>`;
}
export const mercado={
  titulo:'¡Por el mercado!',
  frases:['¡Solo vengo por tomates!','¡Pues te llevas la caja!'],
  prueba:tomate,
  paso(t,n){
    const c=n?3290:2830, salto=arco(t,c,360);
    return {y:-91*salto,giro:-17*salto,apoyo:.105*arco(t,c+405,125),x:12*Math.sin(t*.004)};
  },
  decorar(cam){
    const {q,move,burst,group,fade}=cam;
    calle(cam,`<rect width="1005" height="408" fill="#713345"/>
      <path d="M0 70Q240 156 501 70T1000 70" fill="none"/>
      ${repetir(11,i=>`<g transform="translate(${i*46+12} ${76+40*Math.sin(i*.31)})">
       <circle r="9" stroke-width="3" fill="#ffe48e"/><path d="M-2 0h3" stroke="#fff" stroke-width="3"/></g>`)}
      ${toldo(0,'#468764')}${toldo(248,'#cc392c')}${toldo(496,'#468764')}${toldo(744,'#cb4429')}
      <g class="nonna"><g transform="translate(309 103) scale(.7)">${dibujo('nonna')}</g></g>
      <g transform="translate(371 254)">${caja}</g>
      <rect y="362" width="1005" height="50" fill="#975240"/>
      ${repetir(15,i=>`<path d="M${i*70} ${376+i%2*15}h35" stroke="#c37a50"/>`)}
    `);
    move('.nonna',386,241,[2220,0,10,0,.03],[2670,0,-16,8,1.08],[2940,0,0,-8],[3470,0,-10,12],[3950,0,0,-10],[4600,0,36,0,0]);
    move('.nonna .badge',154,156,[2380,0,0],[2710,0,-5,-42],[2980,0,0,10],[3330,0,-3,-53],[3870,0,0]);
    const cajaVolcada=group('cajon',caja);
    q('.swing').before(cajaVolcada);
    move(cajaVolcada,0,0,[2210,580,403,0,1,1,'linear'],[3260,131,403],
      [3420,96,378,-23],[3710,-72,411,-76]);
    for(let i=0;i<4;i++){
      const volando=group('tomate',tomate);
      q('.fruit').before(volando);
      const x=125+i*87;
      move(volando,0,0,[3210,121,373,0,0],[3400,x-45,283-i*37,i*57,.54],[3790,x,393,215,.54,.42],
        [3940,x-14,370,288,.51],[4120,x-27,394,310,.52],[4850,-50,398,-450,.51]);
    }
    burst(358,389,3160,'#ffecb6',.63);
    burst(108,363,3280,'#ffd055',.72);
    pista(cam,[3260,119,374,0,0],[3410,167,248,45,.8],[3670,221,108,150,1],
      [3900,319,126,263,1],[4050,351,159,350,.89,.67],[4270,350,105,369,.89],
      [4480,345,148,348,.82],[4890,356,131,373,.88],[5300,335,153,359,.79],[5550,349,125,381,.84]);
    fade('.sombra',[2700,.35],[3270,0],[3670,.35]);
  }
};

function salpicar({q,group,move},x,y,t){
  for(let i=0;i<6;i++){
    const gota=group('gota','<path d="M0-12Q14 5 0 7Q-12 5 0-12" fill="#adf4f4" stroke="#1b4858" stroke-width="2.5"/>');
    q('.swing').before(gota);
    const lado=i%2?1:-1;
    move(gota,0,0,[t,x,y,0,0],[t+160,x+lado*(18+i*9),y-17-i*10,lado*43,1],[t+430,x+lado*(52+i*12),y,110*lado,0]);
  }
}
function oleaje(color,ancho){
  return `<path d="M0 0${'q15 18 30 0'.repeat(ancho)}v47H0Z" fill="${color}" stroke="#19303f" stroke-width="4"/>`;
}
export const canal={
  titulo:'¡Al agua, Jaume!',
  frases:['¡Por aquí no me sigues!','¡También hacemos rescates!'],
  prueba:pato,
  paso(t,n){
    const inicio=2240+n*260, salida=5190+n*230;
    const barco=t>=inicio&&t<=salida;
    const ola=Math.sin((t-inicio)*.008);
    const bote=arco(t,inicio-250,250)+arco(t,salida+270,270);
    return {y:barco?-42+ola*12:-79*bote,
      x:barco?12*ola:0,giro:barco?-8+7*ola:-20*bote,ritmo:barco?0:1};
  },
  decorar(cam){
    const {q,group,fade,move}=cam;
    calle(cam,`${cielo('#2e345b',323)}
      <path d="M0 241L181 129 216 135 247 127 389 237 527 143 668 239 800 164 1010 235V310H0Z" fill="#654260"/>
      <path d="M153 146l28-17 35 6 31-8 26 20-38-9-15 19-9-17Z" fill="#eb7544" stroke="none"/>
      ${casas(218)}
      <path d="M0 298H1003V413H0Z" fill="#428da2"/>
      ${repetir(23,i=>`<path d="M${i*43} ${310+i%4*22}h26" stroke="${i%2?'#8fdadd':'#e6bf77'}"/>`)}
      <path d="M280 298V245Q513 4 753 245V298H670Q522 44 367 298Z" fill="#ba6a51"/>
      <path d="M280 245Q513 4 753 245" fill="none" stroke="#ffc37b" stroke-width="9"/>
      ${[288,742].map(x=>`<g transform="translate(${x} 241)"><path d="M0 0v-83" stroke-width="7"/><path d="M-17-107l17-16 17 16-6 28h-22Z" fill="#ffd46a"/><path d="M-21-106h42"/></g>`).join('')}
      ${[44,192,822,958].map(x=>`<g transform="translate(${x} 313)"><rect x="-16" y="-123" width="32" height="128" rx="13" fill="#fff0bc"/><path d="M-13-93l26-14m-26 46 26-14m-26 46 26-14" stroke-width="14" stroke="#cb3d35"/></g>`).join('')}
    `);
    move('.luna',0,0,[2160,0,0],[5500,372,0]);
    const agua=group('agua',oleaje('#2f778d',27));
    q('.swing').before(agua);
    move(agua,0,0,[1790,0,445],[2320,-31,387],[3240,-98,381],[4110,-162,390],[5240,-224,380],[5890,-277,459]);
    for(const s of ['.sombra','.shade'])fade(s,[1780,.38],[2070,0],[5580,0],[5900,.4]);
    for(let n=0;n<2;n++){
      const barca=group('barca',`<g ${trazo}>
        ${n?`<rect x="-98" y="-4" width="194" height="48" rx="24" fill="#c43b2a"/>
           <rect x="-109" y="-10" width="213" height="32" rx="16" fill="#fa5935"/>
           <path d="M-62-8V20M54-8V20" stroke="#ffedc7" stroke-width="18"/>
           <path d="M-31 6H21" stroke="#ffc848" stroke-width="7"/>`:
          `<path d="M-99-5Q3 16 111-23 84 54 11 43H-46Q-85 41-99-5Z" fill="#ac5838"/>
           <path d="M-98-4Q8 16 110-23" stroke="#ffd681" stroke-width="10" fill="none"/>
           <path d="M-74 17Q0 28 87 5" stroke="#6b372f" fill="none"/>
           <circle r="19" cx="4" cy="21" fill="#ffe793"/><path d="M-4 23l7 7 11-16" stroke="#46764b" fill="none"/>`}
        </g>`);
      agua.before(barca);
      const inicio=2240+n*260, salida=5190+n*230, x=n?120:349;
      const flotar=Array.from({length:16},(_,i)=>{
        const t=inicio+(salida-inicio)*i/15, ola=Math.sin((t-inicio)*.008);
        return [t,x+ola*12,339+ola*12,7*ola,1,1,'linear'];
      });
      move(barca,0,0,[inicio-450,x+331,442,-14,.6],...flotar,[salida+470,x-220,477,14]);
      salpicar(cam,x,378,inicio);
      salpicar(cam,x+40,385,salida);
    }
    salpicar(cam,244,385,3410);
    pista(cam,[2610,534,379,-10,.83],[3060,380,375,20,.89],[3390,236,375,-4,1],
      [3830,214,124,-28,1],[4160,332,147,19,.83],[4460,349,112,-13,.92],[4770,341,130,6,.83],
      [5130,360,122,16,.91],[5480,343,88,-12,.86],[5780,365,136,9,.86]);
  }
};

function tejado(){
  return `<g ${trazo}>
    <path d="M0 0h1040v104H0Z" fill="#c8583a"/>
    ${repetir(2,j=>repetir(23,i=>`<path d="M${i*47-j*18} ${j*34}h47l6 23q-25 23-53 0Z" fill="${['#e68642','#c95235','#b44532'][(i+j)%3]}"/>`))}
    <path d="M0 0H1040" stroke-width="8"/>
  </g>`;
}
export const tejados={
  titulo:'¡A los tejados!',
  frases:['¡Por arriba se va antes!','¡Te has dejado un calcetín!'],
  prueba:calcetin,
  paso(t,n){
    const subida=arco(t,2100+n*180,380),chimenea=arco(t,3350+n*390,410);
    const caida=arco(t,5650+n*130,345);
    return {y:-75*subida-92*chimenea-62*caida,giro:-21*subida+14*chimenea-19*caida,
      apoyo:.1*arco(t,3780+n*390,145)+.09*arco(t,6010,110)};
  },
  decorar(cam){
    const {q,move,group,burst,fade}=cam;
    calle(cam,`${cielo('#292748',289)}
      <g class="fugaz"><path d="M-90-31L0 0" stroke="#ffc368" stroke-width="3"/><use href="#shine"/></g>
      ${casas(263)}
      <g transform="translate(0 354)">${tejado()}</g>
      <path d="M-72 70Q288 195 577 76T1060 81" fill="none" stroke-width="4"/>
      <g transform="translate(335 133) rotate(-5)">
       <path d="M-50 0l24 2q24 21 47-3l29 2 28 21-16 25-20-10v42h-84V36l-21 7-14-23Z" fill="#64aeda"/>
       <path d="M-20 1q14 25 37 0M-41 56H42" fill="none" stroke="#fff0c8" stroke-width="9"/>
       <path d="M-41-10V8m78-23V3" stroke="#fac378" stroke-width="9"/>
      </g>
      <g transform="translate(548 93) rotate(-13)"><path d="M-27 0h60v55h-60Z" fill="#fff0c8"/><path d="M-17-8V7m37-15V7" stroke="#ec9a48" stroke-width="9"/></g>
    `,true);
    move('.luna',0,0,[2410,0,0],[5480,400,0]);
    move('.fugaz',0,0,[2260,10,46,0,.1],[2900,440,148],[3330,895,256,0,0]);
    const chimenea=group('chimenea',`<g ${trazo}>
      <rect x="-34" y="-67" width="68" height="67" fill="#ae4d35"/>
      <path d="M-34-41h68m-68 20h68m-44-30v10m27 0v20M-9-21V0" fill="none"/>
      <rect x="-44" y="-76" width="88" height="23" rx="5" fill="#f3a05d"/></g>`);
    q('.swing').before(chimenea);
    move(chimenea,0,0,[2930,583,403,0,1,1,'linear'],[4000,-64,402]);
    burst(345,354,3320,'#ffd57b',.55);
    burst(132,350,3680,'#ffe7aa',.52);
    // El gato de la Bottega cruza el tendedero de un salto.
    const original=document.querySelector('.bt-cat svg > g');
    const gato=group('gatoTejado');
    if(original){
      const gatoCasa=group('bigotes');
      gatoCasa.setAttribute('transform','translate(5 -103)');
      gatoCasa.append(original.cloneNode(true));
      gato.append(gatoCasa);
      gato.setAttribute('fill','none');
      gato.setAttribute('stroke','#291823');
      gato.setAttribute('stroke-width',6);
      gato.setAttribute('stroke-linecap','round');
      gato.setAttribute('stroke-linejoin','round');
      move(gato.querySelector('.bt-tail'),57,11,[3670,0,0],[4010,0,0,-38],[4310,0,0,16],[4620,0,0,-30],[4930,0,0]);
    }else gato.innerHTML='<g transform="translate(-114 -196) scale(.8)">'+dibujo('poligato')+'</g>';
    q('.swing').before(gato);
    move(gato,0,0,[3500,590,333],[3920,451,245,21,.78],[4210,310,134,-13,.82],
      [4410,239,135,-6,.87],[4720,133,141,8,.8],[5100,-120,257,-35]);
    burst(263,161,4320,'#ffec9c',.48);
    fade('.shade',[1750,.4],[2040,0],[5900,0],[6220,.38]);
    pista(cam,[3040,550,144,-11,.86],[3760,398,155,8,.86],[4180,303,167,-14,.86],
      [4330,267,166,-3,.88],[4520,264,83,81,.98],[4790,333,141,160,.83],
      [5090,361,135,194,.84],[5420,348,145,176,.85],[5660,351,78,237,.82],[5920,354,143,360,.86]);
  }
};
