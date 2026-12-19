import {centerpiece} from './accademia-escenas.js';
// Collegio della Luna. La sillería, los arcos ojivales y la cúpula se
// componen a dos escalas para conservar la silueta en las pantallas pequeñas.
import {art,at,repeat,glint,star,pizza,props} from './accademia-taller.js?v=viaje3';

export const halls=['El patio de los relojes','La galería de los oficios','La torre de astronomía','La biblioteca circular','El gran salón'];
const twilights=[
 ['#15204c','#614a94','#ef9467','#ffdb83'],
 ['#142c4d','#356799','#f3ad7d','#ffec93'],
 ['#171338','#363579','#648db2','#aee8ff'],
 ['#232148','#753d83','#f48b82','#ffca90'],
 ['#241137','#5c2977','#da6873','#ffe479']
];
const spire=`<path fill="#cb8356" d="M-5 0v-24H5V0"/>
 <path d="M-8-22 0-51 8-22Z" fill="#326491"/><path d="M0-51v-7"/><circle cy="-56" r="2" fill="#ffcb64" stroke="none"/>`;
const pane=`<path fill="#542d4b" d="M-10 0v-24q0-9 10-17 10 8 10 17V0Z"/>
 <path fill="#ffb747" class="light-pane" d="M-7-2v-21q0-9 7-14 7 5 7 14v21Z" stroke="none"/>
 <path d="M0-2v-18m-8-4 8 6 8-6M-8-11H8" stroke="#743645" stroke-width="1.8"/>
 <path d="M-11 0h22" stroke-width="3"/>`;
const banner=`<path d="M0 0v-39" stroke-width="3"/><g class="pennant" fill="#be3252"><path d="M0-38q10-6 34 3l-9 6 6 6q-18-6-31-1Z"/><path d="m6-34 7 4 6-4" stroke="#ffca55" stroke-width="2"/></g>`;
const tower=`<g stroke-width="2.8">
 <path d="M-31 0v-139H31V0" fill="#e1a15e"/>
 <path d="M9 0v-140h22V0" fill="#a55348" stroke="none"/>
 <path d="M-30-137h52v53h-52Z" fill="#efb769"/>
 <path d="M-35-135v-20h9v8h9v-8h9v8H6v-8h9v8h10v-8h9v20Z" fill="#ffc572"/>
 <path d="M-35-138h69v5h-69Zm0 51h69v5h-69Z" fill="#ffe59a"/>
 ${[-30,29].map(x=>at(x,-146,.95,spire)).join('')}
 <path fill="#d28758" d="M-32-127h7V0h-7Zm55 0h7V0h-7Z"/>
 ${at(-9,-94,.8,pane)}${at(9,-94,.8,pane)}${at(0,-12,1.52,pane)}
 <path d="M-29-49h5m-6 11h5m-48-9h9m84-5h7" stroke="#9e5947" stroke-width="2"/>
 </g>`;
const dial=`<circle cy="-56" r="21" fill="#6c3349"/><circle cy="-56" r="17" fill="#ffe796"/>
 <g transform="translate(0 -56)">
 ${repeat(12,i=>`<path transform="rotate(${i*30})" d="M0-15v2" stroke-width="2"/>`)}
 <path d="m0 0-6-5" stroke-width="3"/><path class="hours" d="M0 1v-12" stroke-width="2.5"/><circle r="2" fill="#a74233"/></g>`;
const bellTower=`${tower}<path d="M-22-5v-52q0-11 22-24 22 13 22 24V-5Z" fill="#eda860"/>${dial}
 <path d="M-26-146 0-201l26 55" fill="#314e76"/><path d="M-7-149 0-201v52" fill="#6688a0"/>
 ${at(0,-196,.86,banner)}${at(0,-6,.62,pane)}`;
const dome=`<g stroke-width="2.8">
 <path d="M-13-152v-28l14-17 13 18v27" fill="#ecc076"/><path d="M0-195v-13" stroke-width="3"/>
 <path fill="#ffcf63" d="M0-215l4 5-4 6-4-6Z"/>
 <path d="M-68-99v-11Q-58-153 0-166Q57-153 68-110v11Z" fill="#386389"/>
 <path d="M-60-110Q-49-151 0-162Q-24-149-30-110" fill="#6593a5" stroke="none"/>
 <path d="M-42-102q1-47 42-64 44 14 44 64M-16-100q1-49 16-66 16 21 16 66" stroke="#23365b"/>
 <path d="M-72-111H72v8H-72Z" fill="#df8e56"/>
 <path fill="#edb86b" d="M-65-103H65V-6Q0 9-65-6Z"/>
 <path d="M16-103H65V-6l-49 7" fill="#bb7057" stroke="none"/>
 ${repeat(5,i=>at(-48+i*24,-68,.72,pane))}
 <path d="M-76-65H76v8H-76ZM-80-9Q0-3 80-9V0Q0 12-80 0Z" fill="#ffd582"/>
 ${repeat(7,i=>at(-60+i*20,0,.96,`<path d="M-3-7v-51h6v51" fill="#ffd682"/><path d="M-6-57H6M-6-9H6" stroke-width="5"/>`))}
 ${repeat(6,i=>at(-50+i*20,-15,.69,pane))}
 </g>`;

function chapel(id){
 return `<path d="M-66 0v-118L0-193l66 75V0" fill="#e7a969"/>
 <path d="M-69-106 0-181l69 75v-13L0-198l-69 79Z" fill="#ffdb88"/>
 <path d="M-49-15v-82q2-29 49-59 46 27 49 59v82Z" fill="#64304e" stroke-width="5"/>
 <path d="M-43-20v-76q8-30 43-52 35 23 43 52v76Z" fill="url(#${id}-glass)" stroke="#ffcf7e"/>
 <g transform="translate(0 -102)" stroke="#5b3048" stroke-width="2">
 <circle r="30" fill="#825087"/>
 ${repeat(8,i=>`<ellipse cy="-15" rx="6" ry="12" transform="rotate(${i*45})" fill="${i%2?'#ffcd76':'#ff8469'}"/>`)}
 <circle r="9" fill="#fff19b"/></g>
 ${repeat(5,i=>at(-33+i*16.5,-21,.72,pane))}
 <path d="M-66-7H66v8H-66Z" fill="#ffd175"/>
 ${at(-61,2,.81,tower)}${at(61,2,.81,tower)}${at(0,-191,.95,banner)}`
}
function cloister(n){
 return `<path d="M0 0v-84l13-30h${n*32-26}l13 30V0Z" fill="#32466e"/>
 <path d="M0 0v-85H${n*32}V0" fill="#bd714f"/>
 ${repeat(n,i=>at(16+32*i,0,1,`
 <path d="M-13 0v-23Q-12-36 0-40 12-36 13-23V0" fill="#422640" stroke-width="2"/>
 <path d="M-14-2v-39M-16-45h32" stroke="#ffd484" stroke-width="3"/>
 ${at(0,-52,.68,pane)}${i%3===0?at(0,-83,.43,spire):''}`))}
 <path d="M0-84H${32*n}M0-43H${32*n}" stroke-width="4" stroke="#f1ba6d"/>`
}
const cypress=`<path d="M0 2v-84" stroke-width="8"/><path d="M0-110C-9-112-39-15-2-15 33-15 9-110 0-110Z" fill="#184457"/><path d="M-6-35q-7-7 4-57l3 28" fill="#26727a" stroke="none"/>`;
const glow=`<circle r="28" fill="#ffaa4b" stroke="none" opacity=".17"/><circle r="16" stroke="none" fill="#ffd75c" opacity=".24"/>`;
const lamp=`<path d="M0 0v-57" stroke-width="6"/><path d="M-8-1 0-29 8-1ZM-13-73 0-89 13-73 9-48H-9Z" fill="#2a2742"/>
 <path d="m-9-70 3 19H6l3-19Z" fill="#ffde6e" stroke="none"/><g class="bulb">${at(0,-61,1.1,glow)}</g>`;
const candle=`<g class="levitate">${glow}<path d="M-4 6h9v28h-9Z" fill="#ffecb8"/><path d="M0 6q-8-3 1-19Q10 4 0 6Z" fill="#ffbd59" stroke="#ffef91"/></g>`;
const hedge=`<path d="M-43 0q1-23 13-21Q-13-53 4-30q20-18 25 4Q45-21 45 0" fill="#153d4b"/>
 <path d="M-31-16q2-10 11-9l5-4m16 9 5-6 10-1m6 11 5-2" stroke="#367265" stroke-width="5"/>
 ${at(-20,-14,.45,glint)}${at(14,-17,.3,glint)}`;
export const owl=`<g stroke-width="3.5">
 <path class="owl-left" fill="#cd8357" d="M-13-1q-36-38-62-29 11 11 16 11l-9 1q8 11 19 11l-5 4Q-27 21-13 10Z"/>
 <path class="owl-right" fill="#cd8357" d="M13-1q36-38 62-29-11 11-16 11l9 1Q60-7 49-7l5 4Q27 21 13 10Z"/>
 <path d="M-24-30-9-23Q0-27 9-23L24-30C27 3 26 23 0 25-26 23-26 3-24-30Z" fill="#ffdb9a"/>
 ${[-10,10].map(x=>`<circle cx="${x}" cy="-6" r="10" fill="#fff6d2"/><circle cx="${x}" cy="-5" r="3" fill="#291a26"/>`).join('')}
 <path d="M-4 3H4L0 8Z" fill="#ffd34c"/>
 <path d="M-20 15h40v22h-40Z" fill="#fff2c1"/><path d="M-20 16 0 29 20 16"/><circle cy="26" r="5" fill="#ce3443"/></g>`;


// Las postales muestran el objeto del capítulo en el patio. Durante las
// misiones este mismo espacio queda reservado para las seis fichas de juego.
export const hallStories=[
 'La lechuza trae tu carta de admisión. Te espero bajo el reloj del patio. Hoy el tiempo es un ingrediente más.',
 'Cada estandarte recuerda un oficio. Fíjate en lo que hace el compañero que viene después de ti.',
 'Desde esta torre aprendí a tomar notas. Dos noches parecen iguales hasta que miras de cerca.',
 'Este libro lo escribieron varias generaciones de alumnos. La última hoja sigue en blanco para ti.',
 'La mesa está puesta. Falta servir la pizza que lleva tu firma. ¿Te acuerdas de la primera que hicimos juntos?'
];
function exhibit(i){
  const plinth=`<ellipse cy="48" rx="162" ry="17" stroke="none" fill="#171833" opacity=".53"/>
    <path d="M-89 40h178v12H-89Zm16-12H73v12H-73Z" fill="#cf8654"/>
    <path d="M-75 34H75m-159 12H84" stroke="#ffe087" stroke-width="4"/>`;
  const scroll=`<path d="M-85-12Q-40-21 0 2q34-22 85-14v90Q41 71 0 86-47 72-85 78Z" fill="#9d2d44" stroke-width="6"/>
    ${[-1,1].map(side=>`<g transform="scale(${side} 1)">
      <path d="M0 1Q32-26 77-20V65Q42 60 0 80Z" fill="#fff1b7"/>
      <path d="M13 14Q41 0 63 1M13 29Q41 14 63 16M13 44Q41 30 63 31M13 59Q41 45 63 46" stroke="#b26240" stroke-width="5"/>
      </g>`).join('')}<path fill="#c42f41" d="M-10 34H0v55l-5-8-5 8Z"/>`;
  const objects=[
    `<circle cy="-23" r="70" fill="#382554" stroke="#fdd57b" stroke-width="5"/>
      ${repeat(12,j=>at(0,-23,1,`<path stroke="#ffe899" stroke-width="5" d="M0-60v9"/>`,30*j))}
      ${at(0,-23,1,'<g class="hours"><path d="M0-43V0L29 10" stroke="#ffba58" stroke-width="8"/></g>')}
      ${at(0,-23,.63,star)}${at(0,-92,.81,star)}`,
    repeat(3,j=>at((j-1)*111,j===1?-15:1,.94,`<g class="pennant">
      <path d="M-45-83H45V11L0 43-45 11Z" fill="${['#236662','#b7374d','#513776'][j]}"/>
      <path d="M-36-80V5L0 31 36 5V-80M-54-82H54" stroke="#ffc65c" stroke-width="6"/>
      ${at(0,-26,.91,props[[2,6,8][j]])}</g>`)),
    `<path d="M-42 30 0-48 38 30M0-48V29" stroke="#291935" stroke-width="11"/>
      <path d="M-42 30 0-48 38 30M0-48V29" stroke="#ffb751" stroke-width="5"/>
      ${at(3,-53,2.1,props[9])}${at(101,-103,.82,star)}
      <path d="m92-105 34-32 58 16 22-27" stroke="#ffdf91" stroke-dasharray="4 7"/>
      ${at(126,-137,.75,glint)}${at(184,-121,.9,glint)}${at(206,-148,.6,star)}`,
    `${at(-20,-63,.99,`<g class="levitate">${scroll}</g>`)}
      ${at(101,-68,1.56,`<g class="levitate">${props[10]}</g>`)}`,
    `<path d="M-190 42V-16H190V42Z" fill="#aa3451"/><path d="M-196-24H196V-6H-196Z" fill="#ffd47a"/>
      ${repeat(7,j=>at(j*53-159,21,.58,star))}
      ${at(0,-34,1,`<ellipse rx="123" ry="28" fill="#fffadf"/><g transform="scale(2 .51)">${pizza}</g>`)}
      ${[-1,1].map(side=>at(149*side,-77,1.56,candle)).join('')}${at(0,-115,1.3,star)}`
  ];
  return plinth+objects[i]+[-1,1].map(side=>at(264*side,-10,1.68,candle)).join('')
}

export function college(layout,chapter,id,path){
  const {w,h}=layout,s=w<700,ground=s?287:237;
  const [sky,dusk,sunset,glowColor]=twilights[chapter];
  const moon=s?314:715;
  const night=`<defs>
    <linearGradient id="${id}-sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".68" stop-color="${dusk}"/><stop offset="1" stop-color="${sunset}"/></linearGradient>
    <linearGradient id="${id}-glass" x2="0" y2="1"><stop stop-color="#ffcf77"/><stop offset=".45" stop-color="#ba5299"/><stop offset="1" stop-color="#81d4ff"/></linearGradient>
    <radialGradient id="${id}-halo"><stop stop-color="${glowColor}" stop-opacity=".7"/><stop offset="1" stop-color="${glowColor}" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id}-lawn" x2="0" y2="1"><stop stop-color="#668b77"/><stop offset=".55" stop-color="#266162"/><stop offset="1" stop-color="#163452"/></linearGradient>
  </defs>
  <g stroke="none">
   <path d="M0 0H${w}V${ground+60}H0Z" fill="url(#${id}-sky)"/>
   ${repeat(103,i=>`<circle cx="${(i*1117+chapter*9)%w}" cy="${(i*i*31+17)%ground}" r="${.6+i%4*.44}" fill="#f3d9bb"/>`)}
   ${repeat(18,i=>at((67+i*137)%w,22+i*73%(ground-74),.3+(i%5)*.11,`<g class="twinkle" style="animation-delay:-${i*.39}s">${glint}</g>`))}
   ${at(moon,s?142:79,1,`<circle r="130" fill="url(#${id}-halo)"/>
   <circle r="45" fill="#fff5c3"/><path d="M14-43C-19-24-21 25 12 43A45 45 0 0 1 14-43" fill="#ffdb93" opacity=".65"/>
   <circle cx="21" cy="-12" r="8" fill="#ffebae"/><circle cx="13" cy="-22" r="4" fill="#ffebae"/>`)}
   <g class="clouds" opacity=".34" fill="#f2bcac">
    ${repeat(7,i=>at(i*153%w,80+i*113%(ground-100),.8+i%4*.14,'<path d="M-86 0Q-63-8-43-7q13-19 31-9Q13-42 38-9Q66-8 92 1Z"/>'))}
   </g>
   <g fill="#4a365c">${repeat(30,i=>at(i*44,ground,i%6*.12+.45,'<path d="M-30 0v-87l14-10v-46l12 32 7 11 25 14V0Z"/>'))}</g>
  </g>`;
  const base=`<path d="M0 ${ground-6}H${w}V${h}H0Z" fill="url(#${id}-lawn)"/>
   <g stroke="#d7bb79" stroke-width="2.8" opacity=".35">${repeat(15,i=>`<path d="M${w/2} ${ground-85}L${(i-3)*w/8} ${h}"/>`)}</g>
   ${at(0,ground,1,cloister(Math.ceil(w/32)))}
   ${s?`${at(98,ground,.76,dome)}${at(433,ground,.84,chapel(id))}${at(232,ground,.78,bellTower)}${at(570,ground,.87,tower)}`:
     `${at(280,ground,.84,dome)}${at(524,ground,.94,chapel(id))}${at(897,ground,.99,bellTower)}${at(1027,ground,.72,tower)}${at(63,ground,.7,tower)}`}
   ${repeat(8,i=>at([23,45,w*.29,w*.31,w*.58,w*.61,w-39,w-18][i],ground+15,i%2?.74:1,cypress))}
   ${repeat(Math.ceil(w/53),i=>at(53*i,ground+19,.74+i%3*.12,hedge))}
   ${at(s?340:698,s?191:131,.52,`<g class="post-owl">${owl}</g>`)}
   ${repeat(s?4:7,i=>at(53+i*179%w,ground-41-(i%3)*23,.73,`<g style="--wait:-${i*.63}s">${candle}</g>`))}
   ${repeat(60,i=>at(29+i*53%w,ground+28+i*53%(h-ground-30),.22+i%4*.12,glint))}
   ${path?at(w/2,s?317:228,s?.79:.87,centerpiece(10,chapter))+path:at(w/2-189,h-111,.88,exhibit(chapter))+at(w/2+130,h-70,1.15,centerpiece(10,chapter))}
   ${repeat(Math.ceil(w/57)+1,i=>at(57*i,h+4,1.3,hedge))}
   ${[34,w-33].map(x=>at(x,h-25,1.53,lamp)).join('')}
   ${repeat(10,i=>at(49+i*103%(w-70),h-22-i*37%36,.5+i%3*.11,`<g style="--wait:-${i*.27}s">${candle}</g>`))}`;
  return art(`0 0 ${w} ${h}`,night+base,'scene college')
}
