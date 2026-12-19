import {college} from './accademia-campus.js?v=viaje3';
import {worldLayout,district,pigments} from './accademia-atlas.js';
// Escenografía propia de La Bottega. Piezas compartidas por mapa, lección y álbum.
const ink='#36221d';
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const group=(x,y,k,shape)=>`<g transform="translate(${x} ${y}) scale(${k})">${shape}</g>`;
const svg=(vb,g,cls='')=>`<svg aria-hidden="true" focusable="false" class="${cls}" viewBox="${vb}" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="2">${g}</svg>`;
const star='<path d="M0-12Q1-1 9 0Q1 1 0 12Q-1 1-9 0Q-1-1 0-12Z"/>';
const strokes={
 arrow:'M4 12h16m-7-7 7 7-7 7',left:'M20 12H4m7-7-7 7 7 7',close:'M5 5l14 14m0-14L5 19',
 check:'M4 12l5 5L20 6',chev:'M6 9l6 6 6-6',info:'M12 11v6m0-10v.2M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0',
 map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17',
 book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
 retry:'M5 4v6h6M5 10a8 8 0 1 1 0 6',save:'M6 3h12v18l-6-4-6 4z',
 sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
 glass:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0zm-2 5 6 6'
};
const mini={
 fire:'<path fill="#ed6333" d="M10 1c1 6-6 6-6 13a8 8 0 0 0 16 0q0-5-3-7l-1 4Q16 4 10 1Z"/><path fill="#ffd45b" d="M12 11c0 3-4 4-3 8s7 3 7-1q0-4-4-7Z" stroke-width="1.2"/>',
 xp:'<path fill="#eca32d" d="m12 2 3.2 6.3 7 1-5.1 5 .9 7-6-3.1-6.1 3.2 1.1-7-5-5.1 7-1Z"/><path fill="#ffda58" stroke="none" d="m12 4 2.4 5.3 5.9.9-4.9 3.2-7.8 4.9.7-4.7-4-3.5 5.3-.9Z"/><path d="m10.5 10.6 1.6-3.5" stroke="#fffde1"/>',
 lock:'<path d="M6.5 11V8a5.5 5.5 0 1 1 11 0v3" stroke-width="2.6"/><rect fill="#d39a55" x="4" y="10" width="16" height="12" rx="3"/><path d="M7 13h8" stroke="#ffe0a2" stroke-width="1.3"/><circle fill="#40281f" cx="12" cy="15.3" r="1"/><path d="M12 16v2"/>',
 play:'<path d="M6 4Q6 1.5 8.6 3l12 7.4q2 1.5 0 3L8.7 21Q6 22 6 20Z" fill="#fffbdf" stroke="#72331f" stroke-width="1.4"/>',
 seal:'<path d="M6 14 3 23l5-2 2 2 2-7 3 7 2-2 4 2-4-10" fill="#cc4832"/><circle cx="12" cy="10" r="9" fill="#ffcb57"/><circle cx="12" cy="10" r="6" stroke="#c2772c"/><path d="m9 10 2 2 4-4"/>',
 crown:'<path fill="#ffc346" d="M3 6l5 4 4-7 4 7 5-4-2 13H5Z"/><path d="M5 16h14M12 11v2"/>'
};
export const icon=(name)=>svg('0 0 24 24',mini[name]||`<path stroke="currentColor" d="${strokes[name]}"/>`,'ico '+name);
export const wheat=svg('0 0 80 54',`<g stroke="#63391d" stroke-width="1.5"><path d="M4 8Q18 36 75 43"/><g fill="#f3b64c">${repeat(5,i=>`<g transform="translate(${14+i*11} ${21+i*7-i*i*.68}) rotate(${36-i*7})"><path d="M0 0Q-9-5-11-17 0-13 0 0" transform="rotate(18)"/><path d="M0 1Q-9 0-15 9-5 10 0 1"/></g>`)}</g></g>`,'wheat');
export function professor(happy=false){
 return svg('0 0 196 170',`<g stroke-width="3.6" stroke="#321e20">
  <path d="M50 145q-7-54 48-54t48 54" fill="#456f58"/>
  <g class="head">
  <path d="M34 59 30 12q-1-11 9-5l35 19q21-7 45 0l32-19q10-6 10 6l-3 43q18 48-28 60t-77-1Q15 106 34 59" fill="#ef9849"/>
  <path d="m43 23 19 13-18 9Zm103 0-18 13 18 9" fill="#d97857" stroke-width="2"/>
  <path d="m76 26 10 15 1-17m3-1 8 19 8-19m4 0-2 18 12-15M30 69l14 6-14 4m130-10-12 6 14 4" stroke="none" fill="#a14a2a"/>
  <path d="M49 103q4-22 31-20h35q26 0 30 20c-10 23-84 23-96 0" stroke="none" fill="#ffe1af"/>
  <path d="M48 53q8-10 17-8m59 0q10-2 18 8M42 67l-10-3m119 3 10-3M86 70q10-10 20 0"/>
  <g fill="#fff3cd"><circle cx="64" cy="70" r="22"/><circle cx="128" cy="70" r="22"/></g>
  ${happy?'<path d="M54 74q10-15 20 0m44 0q10-15 20 0"/>':'<g class="blink" fill="#392021" stroke="none"><ellipse cx="70" cy="72" rx="7.5" ry="10"/><ellipse cx="122" cy="72" rx="7.5" ry="10"/><g fill="white"><circle cx="72" cy="68" r="3"/><circle cx="124" cy="68" r="3"/></g></g>'}
  <path d="M48 64q2-6 10-9m54 8 8-8" stroke="white" stroke-width="4"/>
  <path d="M90 88q5-4 12 0l-6 5Z" fill="#bd5360" stroke-width="2.7"/>
  <path d="M96 94q-6 12-15 5m15-5q6 12 15 5M52 93 17 89m35 11-27 7m116-14 33-4m-33 11 26 7" stroke-width="2.8"/>
  </g><path fill="#9b302b" d="M27 120q44-9 70 8 31-17 71-8l-10 46q-34-7-61 1-23-8-60-1Z"/>
  <path d="M33 115q27-12 64 10 28-20 64-10l-6 38q-27-6-58 10-20-15-58-10Z" fill="#fff0bd"/>
  <path d="M97 125v36m-42-34 25 6m-20 4 22 6m30-10 25-6m-26 16 23-6" stroke="#bd773f" stroke-width="2"/>
  <path d="M24 128q1-13 16-9 13 4 10 14-1 10-14 9-15-1-12-14Zm144 0q-1-13-16-9-13 4-10 14 1 10 14 9 15-1 12-14Z" fill="#ffd59d"/>
  <path d="M33 139v-7m8 7v-5m118 5v-7m-8 7v-5" stroke-width="2"/></g>`,'prof')
}

// Los diez relieves del álbum son las piezas que se recuperan al terminar cada mundo.
const glyphs=[
 '<circle cx="31" cy="35" r="17" fill="#efaa38"/><circle cx="31" cy="35" r="7" fill="#ffe9a1"/><path fill="#ffc644" d="m42 45 9-9 33 32-13 14-7-7 5-6-6-6-5 5-7-7 5-6Z"/>',
 '<path d="M25 81Q49 59 72 24"/>'+repeat(4,i=>`<g transform="translate(${35+9*i} ${70-11*i}) rotate(34)"><path fill="#ffbe47" d="M0 0Q-17-1-17-19 0-18 0 0M0 0Q17-1 17-19 0-18 0 0Z"/></g>`),
 '<path fill="#58b9ce" d="M50 9Q22 45 22 59a28 28 0 1 0 56 0Q78 45 50 9Z"/><path stroke="#fffbde" d="M33 60q2 13 14 15"/>',
 '<circle cx="51" cy="53" r="32" fill="#ee9744"/><circle cx="70" cy="29" r="12" fill="#ffc751"/><circle cx="32" cy="18" r="7" fill="#ffe498"/><path stroke="#fff7cf" d="M31 49q3-11 12-14"/>',
 '<path fill="#fff1cb" d="M26 17h48q0 23-18 33 18 11 18 33H26q0-22 18-33-18-10-18-33Z"/><path d="M35 32h30L50 49Zm-5 47 20-16 20 16" fill="#f4a339" stroke="none"/><path stroke-width="8" d="M22 15h56M22 85h56"/>',
 '<path fill="#ee995d" d="M35 85C25 70 12 53 16 47q6-8 18 6V22a5 5 0 0 1 11 0v19-26a6 6 0 0 1 12 0v26-20a6 6 0 0 1 12 0v24-12a6 6 0 0 1 12 0q4 33-17 52Z"/>',
 '<path d="M23 77Q2 19 83 16q4 76-60 61Z" fill="#70aa5b"/><path d="M14 87 68 33M45 56l-1-18m9 11 15-1"/>',
 '<path d="M45 8c5 24-25 31-25 52 0 37 63 37 63-4q0-16-16-28 3 16-4 19Q64 24 45 8Z" fill="#65c8e0"/><path d="M49 49q-26 31 1 36 24-5-1-36" fill="#fff1b7"/>',
 '<path d="m58 60 22 23" stroke-width="14"/><circle fill="#9ddadd" cx="41" cy="40" r="28"/><path d="M26 39q1-11 14-14" stroke="white"/>',
 '<path d="M18 77h64L73 33Q50 2 27 33Z" fill="#e47645"/><path fill="#58372e" d="M33 77V55a17 17 0 1 1 34 0v22Z"/><path d="M50 77q-15-5-3-26 19 19 3 26" fill="#ffca4a"/>'
];
export const medallion=i=>svg('0 0 100 100',`<g stroke-width="4.5">${glyphs[i]}</g>`,'medal');

const palettes=[
  ['#a1d9e3','#fff2c2','#8fb69e','#a6c468','#e2d276','#4e875b','#64bdc4'],
  ['#8ad6e9','#ffefbf','#86b7a5','#9cc368','#d7cc6c','#4d8558','#50b8c5'],
  ['#b2d8e6','#ffe8b1','#8ba390','#c3be62','#f5d280','#7a9346','#85bbbf'],
  ['#83cfdc','#fffacf','#7bb39c','#93c580','#d9d880','#367c66','#47bcd1'],
  ['#aedddd','#fff3c9','#839c87','#7bb16b','#c0d183','#426e4e','#6eb9bf'],
  ['#f4af99','#ffe5b7','#b6857c','#b2ac61','#eac06d','#72794b','#9db8bb'],
  ['#8dcad7','#fff1d2','#95a591','#a7b952','#ecd884','#538559','#6fb4bc'],
  ['#9fd9e0','#ffeda9','#92b69f','#a8ca66','#dbcc67','#4d8048','#58b7be'],
  ['#e68b74','#ffe0a6','#a26a5f','#c6a45e','#f3be6c','#916043','#8fa8a8'],
  ['#837fac','#ffcea9','#837897','#8e9b65','#cdb679','#466b64','#879ac2'],
  ['#f5b886','#fff1ae','#ba9681','#c4bc59','#ebd682','#697e48','#5eb0af']
];
const tree=`<path stroke="#62412c" stroke-width="4" d="M0 0v-32"/>
 <path d="M0-92C-6-94-17-35-12-19q10 15 22 1C19-35 5-95 0-92Z" fill="#396648"/>
 <path d="M0-86Q-15-44-9-24L-1-51l-3 3Z" fill="#80a258" stroke="none"/>`;
const shrub=`<path fill="#508344" d="M-39 0q-4-22 14-22-3-18 17-11Q3-53 19-30q20-6 17 13 13 6 6 17"/>
 <path stroke="#a4bd55" stroke-width="4" d="m-20-19 2-3m18 2 3-6m17 11 2-2"/>`;
const bloom=`<g fill="#fff9cd" stroke-width=".8">${repeat(6,i=>`<ellipse cy="-4" ry="3.7" rx="2.6" transform="rotate(${i*60})"/>`)}<circle r="3" fill="#f3a322"/></g>`;
const bird=`<path d="M-10-4Q-4-5 0 1q2-6 10-6" fill="none" stroke="#483738" stroke-width="2.6"/>`;
const cloud=`<path d="M-77 0q-4-8 22-11 0-22 29-19 18-42 55-17 11 9 10 20 24-2 26 15 22 3 19 12Z" stroke="#fff9e2" fill="#fff9e2"/><path d="M-51-6h108m-86 7H8" stroke="#ffe8be" stroke-width="4"/>`;
function house(i){
  const color=['#fbc86d','#ffe0a4','#ee9871','#f8b462','#fff1c6'][i%5];
  return `<g stroke-width="2.2">
    <path d="M-30 0v-65h60V0" fill="${color}"/>
    <path d="M12-64h18V0H12" fill="#a96c3e" stroke="none" opacity=".28"/>
    <path d="M-36-60l14-21h41l17 21Z" fill="#ce5534"/>
    <path d="m-24-65 9-12m3 12 4-12m7 12v-12m11 12-4-12m17 12-8-12" stroke="#f58b4f" stroke-width="3"/>
    <path d="M-34-60h69" stroke-width="3.3"/>
    <path fill="#5d4031" d="M-9-1v-20a9 9 0 0 1 18 0v20"/>
    ${[-17,2,20].map(x=>group(x,-43,.8,'<path d="M-5 8V-6q5-6 10 0V8Z" fill="#34575b"/><path d="M-8 9H8" stroke-width="3"/>')).join('')}</g>`;
}
const mill=`<path d="m-31 0 14-96h34L31 0Z" fill="#ffedbf" stroke-width="3"/>
 <path d="m10-88 5 1L29-1H9" fill="#efb570" stroke="none"/>
 <path d="M-24-89q1-18 24-32 23 14 24 32Z" fill="#d45735" stroke-width="3"/>
 <path d="M-9 0v-20q0-12 9-12t9 12V0Zm5-48v-9q4-6 8 0v9Z" fill="#734839"/>
 <g transform="translate(0 -85)"><g class="sails">${repeat(4,i=>`<g transform="rotate(${90*i+24})"><path d="M0 0v-69" stroke-width="5"/><path d="M0-18v-51h-15l4 51Z" fill="#fff0cd" stroke-width="2.5"/><path d="M-12-29H0m-13-14H0m-14-13H0"/></g>`)}</g>
 <circle r="8" fill="#f5a745" stroke-width="3"/></g>`;
const tower=`<path d="M-20 0v-126h40V0" fill="#ffdda0" stroke-width="2.5"/>
 <path d="M5-123h14V0H6" fill="#d4945e" stroke="none"/>
 <path d="M-24-125 0-172l24 47Zm-1 35h50v6h-50Z" fill="#c75536"/>
 <path d="M-11-97v-13a11 11 0 0 1 22 0v13Z" fill="#724536"/><path d="m-6-101 3-10h6l3 10" fill="#ffd663"/>
 <circle r="13" cy="-64" fill="#fff5c3"/><path d="M0-73v9l6 3M0-172v-21"/><path class="flag" fill="#d74931" d="M0-196q12-6 31 1l-9 6 9 5q-17-6-31 1Z"/>`;
const shop=`<g stroke-width="3.4">
 <g stroke="none" fill="#fffbed" opacity=".9"><circle class="smoke" cx="47" cy="-156" r="11"/><circle class="smoke delay" cx="47" cy="-156" r="10"/></g>
 <path d="M37-116v-35h21v35" fill="#d47747"/><path d="M34-145v-8h27v8Z" fill="#efd29a"/>
 <path fill="#ffd78c" d="M-68 0v-95l68-42 68 42V0Z"/>
 <path d="M46 0v-105l21 8V0" fill="#dd9357" stroke="none"/>
 <path d="m-80-90 80-53 80 53-6 8-74-47-74 47Z" fill="#cc4b2d"/>
 <path d="M-67-94 0-138l67 44" stroke="#f89a50"/>
 <circle cy="-107" r="10" fill="#fff0b0"/>
 <path d="M0-114v14m-7-7H7" stroke-width="2.5"/>
 <rect x="-45" y="-89" width="90" height="27" rx="6" fill="#603726"/>
 <text y="-69" fill="#ffebb2" stroke="none" text-anchor="middle" font-family="Georgia,serif" font-size="21" font-weight="bold" letter-spacing="1">FORNO</text>
 <path d="M-16 0v-30a16 16 0 0 1 32 0V0Z" fill="#64372a"/>
 <path d="M0-43V0M-59-33h31v23h-31zm87 0h31v23H28Z" fill="#588589"/>
 <path d="M-43-32v22m86-22v22M-62-8h36m52 0h36"/>
 <circle r="2" cx="8" cy="-17" stroke="#ffc35d"/>
 ${repeat(9,i=>`<path d="M${-64+i*14.25}-60h14.25L${-63+i*18}-38q-9 14-18 0Z" fill="${i%2?'#fff5ce':'#d44932'}" stroke-width="2"/>`)}
 <path d="M-67 0H67"/></g>`;
const vessel=`<g class="boat"><path d="M-22 0h46l-10 10h-25Z" fill="#cf5835"/><path d="M0-2v-45M-4-39l-15 33h15ZM5-32 19-6H5Z" fill="#fff6cd"/><path d="M-14 14h30" stroke="#fff8d7" stroke-width="4"/></g>`;
function village(n){
 return repeat(n,i=>group((i-n/2)*37,-(i%3)*7,.58+((i*3)%7)*.07,house(i)))
}
function lemon(x,y,k){
 return group(x,y,k,`<path fill="#376246" d="M-7 0q-30-8-44-38Q-17-37-7 0M0-5q17-40 48-40Q36-9 0-5" stroke-width="3"/>
 <path d="M-37-30-9-6M5-9l25-24" stroke="#7ea44c" stroke-width="2.7"/>
 <path d="M-7-5q5-9 11 0c22 8 15 37 1 43q-5 10-10 0-21-19-2-43Z" fill="#f2bc30" stroke-width="3"/>
 <path d="M-7 16Q-7 6-1 5" stroke="#ffed83" stroke-width="5"/>`)
}
// Hitos de cada mundo. El origen de cada dibujo es el centro de su base.
const fountain=`<g stroke-width="3">
 <path d="M-50 0v-8h100v8Zm16-12q20-8 22-38h24q2 30 22 38Z" fill="#efb761"/>
 <path d="M-72-47h144q-6 28-72 28t-72-28Z" fill="#ffdb8d"/>
 <ellipse cy="-47" rx="72" ry="9" fill="#7cd5d8"/>
 <path d="M-9-47v-34H9v34" fill="#f1bb6f"/>
 <path d="M-39-85h78q-9 19-39 19t-39-19Z" fill="#f8d791"/>
 <circle r="10" cy="-93" fill="#fbc752"/>
 <g stroke="#3a8b99" stroke-width="6"><path d="M0-103q-32-66-43 9M0-103q32-66 43 9M-34-82q-21 1-20 33m88-33q21 1 20 33"/></g>
 <path class="waterfall" d="M0-103q-32-66-43 9M0-103q32-66 43 9M-34-82q-21 1-20 33m88-33q21 1 20 33" stroke="#dcfff8" stroke-dasharray="9 10"/></g>`;
const orchard=`<g stroke-width="3">
 <path d="M-13 0q16-49-25-91l42 19 24-19Q-2-45 16 0Z" fill="#aa6235"/>
 <path d="M-51-53q-42-10-19-48-7-28 25-32 16-35 48-16 31-10 48 22 42 13 19 45 4 41-42 33-27 21-55 0-19 9-24-4Z" fill="#397547"/>
 <path fill="#8bb849" stroke="none" d="M-67-104q-2-23 23-22 12-36 45-17 31-7 41 18-21-9-35 11-27-12-34 9-18-8-40 1"/>
 ${repeat(7,i=>lemon(-50+(i*47)%110,-110+(i*31)%53,.43))}
 </g>`;
const oven=`<g stroke-width="3">
 <path d="M37-84v-46h17v46M33-126v-11h25v11Z" fill="#d57344"/>
 <path d="M-76-11C-80-161 80-161 76-11Z" fill="#e87541"/>
 <path stroke="#97381e" d="M-59-78H59m-129 25H70m-106-42v17m40-30v30m37-15v15m-90 0v24m81-24v24"/>
 <path d="M-55-12a55 55 0 0 1 110 0" fill="#ffd379"/>
 <path d="M-42-12a42 42 0 0 1 84 0Z" fill="#592b24"/>
 <g class="ember">${group(-25,-57,.5,glyphs[7])}</g>
 <path d="M-85-12H85V0H-85Z" fill="#ffc16a"/>
 <path fill="#fff3bc" d="m0-102 5 9 10 5-10 5-5 10-5-10-10-5 10-5Z"/>
 </g>`;
const stall=`<g stroke-width="3">
 <path d="M-61-114V0h9v-114M52-114V0h9v-114" fill="#af6336"/>
 <path d="M-17-107v-13q17-28 34 0v13Z" fill="#ffce6c"/>
 ${repeat(7,i=>`<path fill="${i%2?'#fdf2d4':'#45905f'}" d="M${-60+i*17.14}-110h17.14L${-55+i*22}-78q-11 21-22 0Z"/>`)}
 ${repeat(11,i=>`<circle cx="${-56+i*11}" cy="${-47-i%3*3}" r="10" fill="${['#e74f31','#ffc744','#8cb84f'][i%3]}"/>`)}
 <path d="M-65 0v-40H65V0Z" fill="#b7713d"/><path d="M-74-43H74v9H-74Zm0 33H74V0H-74Z" fill="#ffc978"/>
 <path d="M-30-33v22m29-22v22m30-22v22"/></g>`;
const observatory=`<g stroke-width="3">
 <path d="M-52 0v-83H52V0" fill="#efac63"/>
 <path d="M-57-79a57 57 0 0 1 114 0Z" fill="#399694"/>
 <path d="M-34-79q-4-55 34-56 34 6 34 56M0-133v54" stroke="#265663"/>
 <path d="M-67-79H67v10H-67ZM-60-6H60V0H-60Z" fill="#ffe2a0"/>
 <path d="M-12-6v-36a12 12 0 0 1 24 0v36M-42-25v-22a7 7 0 0 1 14 0v22Zm70 0v-22a7 7 0 0 1 14 0v22Z" fill="#663b2b"/>
 <g transform="translate(21 -106) rotate(-33)"><path d="M-6-6h42v12H-6Z" fill="#e58438"/><path d="M20-12h43v24H20Z" fill="#ffcd5e"/><ellipse cx="59" rx="6" ry="12" fill="#b4eaf5"/></g></g>`;
const landmarks=[mill,group(0,0,.98,village(3)),mill,fountain,orchard,group(0,0,.77,tower),shop,stall,oven,observatory,oven];

export function geometry(small,count,world=0,chapter=0){
 if(world)return worldLayout(small,world,chapter);
 const coords=small?
   (count===5?[[123,486],[313,405],[485,480],[458,281],[231,216]]:[[95,506],[280,459],[495,495],[475,295],[290,317],[122,209]]) :
   (count===5?[[167,342],[390,234],[620,326],[830,205],[1050,294]]:[[130,340],[310,223],[505,336],[685,222],[870,332],[1060,234]]);
 return {w:small?620:1200,h:small?640:492,coords}
}
function road(coords,w,h,cleared,world){
 const night=world===10,theme=pigments[world-1];
 const paving=['#ffe8ad','#ffdf9a','#f7bd78','#fff6bd','#8c4353','#ffe6ab','#ffe4a0','#f59048','#b3eee3','#514172'][world-1];
 let trail='';
 let d=`M-35 ${h+6}`,px=-35,py=h+6;
 for (const [x,y] of coords){
    const dx=x-px,dy=y-py;
    d+=Math.abs(dy)>150?`C${px+130} ${py} ${x+125} ${y} ${x} ${y}`:
      `C${px+dx*.53} ${py} ${x-dx*.53} ${y} ${x} ${y}`;
    px=x;py=y;
    if(cleared>0){trail=d;cleared--}
 }
 return `<g fill="none" stroke-linecap="round"><path d="${d}" stroke="${theme?.[4]||'#855832'}" stroke-width="49"/>
 <path d="${d}" stroke="${night?'#e3b276':'#f5c780'}" stroke-width="44"/><path d="${d}" stroke="${paving||'#ffe8ad'}" stroke-width="33"/>
 <path d="${d}" stroke="${night||world===5?'#ffd983':theme?.[4]||'#a96738'}" stroke-width="5" stroke-dasharray="7 13"/>
 ${trail?`<path d="${trail}" stroke="#edb648" stroke-width="31"/><path d="${trail}" stroke="#ffed8e" stroke-width="23"/><path d="${trail}" stroke="#a96223" stroke-width="6" stroke-dasharray="5 13"/>`:''}</g>`;
}

export function landscape(layout,world,cleared=0,chapter=0,id='atlas',panorama=false){
 if(panorama)layout={...layout,h:492};
 const {w,h,coords}=layout,s=w<700;
 const path=panorama?'':road(coords,w,h,cleared,world);
 if(world===10)return college(layout,chapter,id,path);
 if(world)return district(layout,world,chapter,id,path,cleared,{house,tree,shrub,bloom,mill,tower,shop,orchard,oven,fountain,stall,observatory});
 const [sky,dawn,far,grass,wheat,leaf,sea]=palettes[world];
 const base=s?244:196;
 const sun=s?320+chapter*9:629+chapter*28;
 const night=world===9;
 const mark=landmarks[world];
 const coast=s ? .63 : 1;
 const sprigs=(x,y,n,scale=1)=>repeat(n,i=>group(x+i*19*scale,y+Math.sin(i*2)*8,scale*(.48+i%3*.14),shrub));
 const grove=(x,y,n,scale=1)=>repeat(n,i=>group(x+i*18*scale,y-4*(i%2),scale*(.6+(i*7%5)*.11),tree));
 const skyItems=`<defs>
 <linearGradient id="${id}-sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${dawn}"/></linearGradient>
 <linearGradient id="${id}-meadow" x2=".2" y2="1"><stop stop-color="${wheat}"/><stop offset=".65" stop-color="${grass}"/><stop offset="1" stop-color="${leaf}"/></linearGradient>
 <linearGradient id="${id}-water" x2="0" y2="1"><stop stop-color="${sea}"/><stop offset="1" stop-color="#aee1cb"/></linearGradient>
 </defs>
 <g stroke="none"><path fill="url(#${id}-sky)" d="M0 0H${w}V${base+32}H0Z"/>
 <circle cx="${sun}" cy="92" r="77" fill="#ffefb5" opacity=".37"/><circle cx="${sun}" cy="92" r="57" fill="#fff3ac" opacity=".65"/>
 <circle cx="${sun}" cy="92" r="42" fill="${night?'#fffbd8':'#ffdc72'}" stroke="#fff9cd" stroke-width="4"/>
 ${night?repeat(22,i=>group((i*157)%w,10+i*41%92,.28+i%3*.15,`<g class="twinkle" fill="#fff3ba">${star}</g>`)):''}
 <g class="clouds">${group(50,91,.83,cloud)}${group(w*.385,s?107:74,.76,cloud)}${group(w*.75,104,1,cloud)}${group(w-35,65,.66,cloud)}</g>
 </g>${group(s?219:554,84,.8,bird)}${group(s?248:587,66,1,bird)}${group(s?341:768,65,.82,bird)}${group(s?365:799,52,.56,bird)}`;
 const bay=group(0,base,coast,`<g stroke="#618784" stroke-width="2.3">
 <path fill="${far}" d="M-5-26Q150-81 225-38l49-10 64 12q120-20 177-65l30-6 28 8 21-4q48 45 131 57 97-25 210-5l56-21 217 50v78H-5Z"/>
 <path fill="#fff4be" opacity=".54" d="m443-65 74-37 30-7 27 9 21-4 40 29-34-11 9 12-63-25-47 20 10-10Z" stroke="none"/>
 <path d="M-9-5Q87-57 232-24T447-36Q549-15 634-26T820-16L989-57 1210-23V21H0Z" fill="#739e85"/>
 <path d="M0 0h1210v240H0Z" fill="url(#${id}-water)" stroke="#faefcd" stroke-width="4"/>
 <g stroke="none" fill="#e4f6df" opacity=".8">${repeat(70,i=>`<rect x="${i*157%1080}" y="${i*13%87}" rx="2" width="${11+i%6*7}" height="3"/>`)}</g>
 </g>
 ${group((s?530:520)+chapter*17,30,.82,vessel)}${group(301,20,.46,vessel)}
 <g stroke="#674732" stroke-width="2.6"><path d="M-20 38q131-85 212-51l92 41-96 13-118 38Z" fill="${leaf}"/>
 ${group(152,10,.64,village(6))}${grove(171,12,4,.65)}
 <path d="M-5 78Q51 2 152 22L222 30 215 54 46 92Z" fill="#e9b880"/>
 <path d="m152 22-29 51m-38-48 18 42m68-43-13 36m48-30-10 22" stroke="#c88958"/>
 <path fill="#f3d16f" d="M1208-37Q1017-100 903-47T714 39l7 17h489Z"/>
 ${group(933,-17,.92,village(10))}${grove(768,8,3,.8)}${group(898,-36,s ? .84 : .72,tower)}
 </g>`);
 const slopes=`<g stroke-width="2.8" stroke="#606434">
 <path d="M-15 ${base+10}Q${w*.12} ${base-36} ${w*.32} ${base+71}T${w*.7} ${base+28}Q${w*.88} ${base-40} ${w+13} ${base-30}V${h+40}H-15Z" fill="url(#${id}-meadow)"/>
 <path d="M-10 ${base+44}Q${w*.17} ${base+18} ${w*.4} ${base+107}L-12 ${h+20}Z" fill="${grass}"/>
 <g stroke="#f5dc82" fill="none" opacity=".8" stroke-width="7">${repeat(s?6:10,i=>`<path d="M${35*i} ${base+50+i*(s?5:3)}q-45 19-110 87"/>`)}</g>
 <path d="M${w+20} ${h*.48}Q${w*.86} ${h*.54} ${w*.73} ${h*.75}T${w*.21} ${h+35}H${w+20}Z" fill="${grass}"/>
 <path d="M-20 ${h*.91}q${w*.25} -130 ${w*.52} -28T${w+20} ${h-63}V${h+4}H-20Z" fill="${wheat}"/>
 </g>
 <g stroke="#8c9a43" stroke-width="3" opacity=".72">${repeat(s?62:95,i=>group(23+i*133%w,base+74+(i*67)%(h-base-60),.62+i%4*.15,i%3?'<path d="M-4-4 0 0l2-7m4 6 3-3"/>':'<path d="M0 0h9m8-3h4"/>'))}</g>`;
 const buildings=s?`${group(493,231,.73,[2,6].includes(world)?mill:shop)}${grove(386,228,3,.7)}${grove(570,222,3,.96)}
 ${group(61,347,.68,mark)}${sprigs(4,362,7)}${grove(338,415,2,.75)}${sprigs(309,424,5,.75)}
 ${group(121,639,1.08,house(0))}${group(185,635,.92,house(2))}`:
 `${group(1084,184,.69,[2,6].includes(world)?mill:shop)}${grove(971,185,3,1.05)}${grove(1177,197,3,1.25)}
 ${sprigs(942,193,5,.72)}${sprigs(1155,199,5)}${group(124,232,.76,mark)}
 ${grove(17,231,3,1.06)}${grove(186,239,3,.77)}${sprigs(6,250,6)}
 ${group(732,365,.85,house(0))}${group(784,382,.8,house(2))}${grove(820,387,3,.84)}
 ${sprigs(701,385,6,.83)}${grove(453,392,3,.96)}${sprigs(423,400,7,.82)}
 ${group(306,455,1.15,house(2))}${group(373,464,.9,house(0))}${grove(233,463,3,1.02)}`;
 const front=`${grove(w-45,h-30,4,1.65)}${grove(-24,h-12,3,1.3)}
 <path fill="${leaf}" d="M-5 ${h-33}Q${w*.3} ${h-83} ${w*.48} ${h-3}T${w+5} ${h-55}v99H-5Z" stroke-width="3"/>
 ${sprigs(0,h+8,Math.ceil(w/25)+1,1.35)}
 ${repeat(36,i=>group(i*89%w,h-(3+i*37%32),i%3*.18+.65,bloom))}
 ${lemon(21,h-64,1.1)}${lemon(74,h-28,.9)}${lemon(w-35,h-61,1.1)}${lemon(w-92,h-22,.88)}
 ${repeat(s?9:16,i=>group(73+i*197%(w-148),h-71-(i*87%104),.5+i%4*.13,bloom))}`;
 return svg(`0 0 ${w} ${h}`,skyItems+bay+slopes+buildings+path+front,'scene')
}
export function sparkle(){
 return svg('-13 -13 26 26',`<g fill="#ffdf61" stroke="#a75b22" stroke-width="1.3">${star}</g>`,'spark')
}
