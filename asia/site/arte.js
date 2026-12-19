import {platos} from './vajilla.js';
const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const ink='#281d29';
const svg=(contents,box='0 0 220 166',style='art',w=4.5)=>`<svg viewBox="${box}" aria-hidden="true" class="${style}" fill="none" stroke="${ink}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${contents}</svg>`;
const leaf=`<path d="M0 0Q-16-2-26-26-2-24 0 0 6-24 31-23Q22-4 0 0Z" fill="#789843" stroke-width="3"/>`;
const steam=`<g class="steam" stroke="#fff9df" stroke-width="6"><path d="M78 42q-10-9 0-17t1-15m28 28q-8-7 0-16t0-15m29 35q-8-9 0-17t1-11"/></g>`;
const grain=`<path d="M45 87q-5-21 10-24 3-13 18-11 0-14 19-9 16-14 29-1 19-7 24 11 19-3 20 12 13 3 10 23Z" fill="#fffbed"/>
 <path stroke="#d4ab7c" stroke-width="4" d="M71 67l5 2m25-15 3 5m32 4 4 1m11 10 6-2m-42-2 2 4m-23-4-5 4"/> `;
function bowl(food){
  const rice=food==='rice'||food==='jasmine';
  const face={rice:'#287673',jasmine:'#796097',dal:'#345373'}[food]||'#c53c29';
  const base={congee:'#fff1d2',soup:'#f8cb78',dal:'#e47a25'}[food];
  const topping=food==='congee'?['#759e53','#519762']:['#f9d060','#e64721'];
  return `${rice?grain:''}
    <path d="M80 137v12q30 10 60 0v-12" fill="#fff2c7"/>
    <path d="M34 79Q42 145 110 145T186 79Z" fill="${face}"/>
    <path d="M53 109q14 14 29 0 14 14 28 0 14 14 28 0 14 14 29 0M82 123q14 14 28 0 14 14 28 0" stroke="#ffdf91" stroke-width="4"/>
    ${rice?'<path d="M34 80q76 22 152 0l-2 11Q110 114 36 91Z" fill="#ffefbb"/>':
      `<ellipse cx="110" cy="79" rx="76" ry="24" fill="#ffe4a0"/>
       <ellipse cx="110" cy="80" rx="67" ry="17" fill="${base}" stroke-width="3"/>
       <g stroke-width="3">${rep(6,i=>`<circle cx="${60+i*20}" cy="${i%2?84:77}" r="6" fill="${topping[i%2]}"/>`)}</g>
       <g transform="translate(104 79) rotate(12) scale(.9)">${leaf}</g>`}
    ${steam}`;
}
const hotpot=`
  <path d="M42 96Q11 87 11 102q0 11 39 15m125-23q34-9 34 8 0 11-38 15" fill="#c15e42"/>
  <path d="M35 88q0 65 34 65h82q33 0 34-65Z" fill="#c85939"/>
  <path d="M55 121Q89 139 164 129" stroke="#ef8551" stroke-width="11"/>
  <ellipse cx="110" cy="92" rx="79" ry="21" fill="#ffb751"/>
  <g stroke-width="3.5">${rep(5,i=>`<rect x="${44+i*26}" y="${i%2?69:79}" width="27" height="23" rx="5" transform="rotate(${i%2?15:-10} ${50+i*26} 90)" fill="${['#ffd279','#e05f21','#72473b','#fbc661','#e46221'][i]}"/>`)}
  <g transform="translate(104 92)">${leaf}</g></g>
  <g class="lid"><g transform="rotate(-13 110 44)"><rect x="95" y="12" width="31" height="18" rx="6" fill="#3c3540"/>
  <path d="M40 56q67-59 140 0Z" fill="#c44c33"/><rect x="37" y="52" width="148" height="11" rx="5" fill="#ffb758"/>
  <path d="M75 41l12-5" stroke="#ffa853" stroke-width="6"/></g></g>`;
const sushi=`
  <ellipse cx="110" cy="125" rx="98" ry="27" fill="#31837e"/><ellipse cx="110" cy="119" rx="98" ry="26" fill="#ffebbe"/>
  ${[[-3,12],[74,17]].map(([x,y],i)=>`<g transform="translate(${x+16} ${y}) rotate(${i?9:-9} 57 78)">
   <path d="M12 85L37 39q19-27 39-2l28 47q17 30-20 30H33Q-2 114 12 85Z" fill="#fff9e7"/>
   <path d="M34 71l6 1m10-21 4-2m17 18 2-4m-43 26 3 1m49-7 5 2" stroke="#deb979"/>
   <path d="M38 118V82h39v36Z" fill="#203d41"/><path d="M47 89v19m11-14v14" stroke="#436457"/></g>`).join('')}`;
const cooker=`<rect x="38" y="43" width="144" height="103" rx="33" fill="#fff5dc"/>
 <path d="M37 68q0-44 27-44h94q26 0 26 44Z" fill="#3d7c78"/>
 <rect x="77" y="13" width="68" height="20" rx="9" fill="#ffb054"/>
 <rect x="65" y="84" width="90" height="44" rx="13" fill="#e1cf9f"/>
 <rect x="79" y="94" width="36" height="20" rx="5" fill="#f45332"/>
 <circle cx="137" cy="104" r="6" fill="#ffcf48"/><path d="M52 147h22m70 0h22" stroke-width="9"/>`;
const jars=`
 <path d="M125 144V79q1-17 16-19V24h30v36q16 4 16 22v62Z" fill="#923d29"/>
 <rect x="136" y="14" width="40" height="20" rx="5" fill="#cd3f2a"/><path d="M127 86h58v42h-58Z" fill="#ffe9ad"/>
 <circle cx="156" cy="108" r="13" fill="#c73721" stroke-width="3"/>
 <rect x="36" y="59" width="82" height="86" rx="16" fill="#f1ad49"/>
 <rect x="32" y="43" width="90" height="22" rx="5" fill="#366e60"/><rect x="37" y="81" width="80" height="39" fill="#fff6cb"/>
 <g transform="translate(73 109) scale(.7)">${leaf}</g>
 <path d="M115 154q-19-3-7-17 21-24 74 5-23-1-38 7-15 8-29 5Z" fill="#f25131"/><path d="M107 144l-9-11" stroke="#42814e" stroke-width="8"/>`;
const pan=`
 <path d="M44 106L16 75" stroke-width="17"/><path d="M44 106L16 75" stroke="#c37540" stroke-width="8"/>
 <path d="M157 92l47-50" stroke-width="21"/><path d="M157 92l47-50" stroke="#d78d4d" stroke-width="12"/>
 <path d="M31 94q77-29 148 0-16 106-148 0Z" fill="#343a50"/><ellipse cx="105" cy="94" rx="74" ry="20" fill="#616079"/>
 ${rep(7,i=>`<rect x="${43+17*i}" y="${85-49*Math.sin(i*.48)}" width="19" height="18" rx="4" transform="rotate(${37*i} ${53+i*17} ${94-49*Math.sin(i*.48)})" fill="${['#ffb747','#ef652e','#fff4c8'][i%3]}" stroke-width="3"/>`)}
 <g transform="translate(55 66) rotate(28) scale(.7)">${leaf}</g><g transform="translate(137 35) rotate(-35) scale(.67)">${leaf}</g>`;
const curry=`<ellipse cx="110" cy="100" rx="96" ry="49" fill="#42998c"/>
 <ellipse cx="110" cy="92" rx="96" ry="46" fill="#fff0bd"/>
 <ellipse cx="110" cy="92" rx="82" ry="34" fill="#ac5427" stroke-width="3"/>
 <g transform="translate(-2 3) scale(.75 .99)">${grain}<path d="M45 86q74 39 130 0" fill="#fffae5" stroke="none"/></g>
 ${rep(4,i=>`<rect x="${118+i*14}" y="${i%2?72:94}" width="20" height="18" rx="5" fill="${i%2?'#ed6f30':'#ffb93d'}" stroke-width="3"/>`)}
 <g transform="translate(141 90) scale(.62)">${leaf}</g>${steam}`;
const jasmine=`<path d="M37 122Q0 68 23 37q34 40 14 85M180 125q-21-46 17-92 26 70-17 92" fill="#699b57"/>
  ${bowl('jasmine')}
  <use href="#sakura" transform="translate(166 98) scale(.8)"/>`;
const congee=`<path d="M77 91 45 15q-6-10-13 0l31 86" fill="#b87951"/>
  ${bowl('congee')}
  <path d="m85 71 31 16m-16-18 25 9m-19-14-14 23" stroke="#eba444" stroke-width="4"/>`;
const tofu=`<ellipse cx="110" cy="106" rx="98" ry="45" fill="#417478"/>
  <ellipse cx="110" cy="99" rx="98" ry="44" fill="#ffead2"/>
  <ellipse cx="110" cy="98" rx="85" ry="31" fill="#a84029" stroke-width="3"/>
  ${rep(4,i=>`<g transform="translate(${i*33+34} ${i%2?70:60}) rotate(-14 22 22)" stroke-width="3.3">
    <path d="M0 0h44v55H0Z" fill="#c57134"/><path d="M0 0h44v41H0Z" fill="#ffce72"/>
    <path d="M8 11h18m-9 11h19m-24 9h6" stroke="#c74727" stroke-width="5"/></g>`)}
  <g transform="translate(108 67) scale(.83)">${leaf}</g>${steam}`;
const adobo=`<path d="M18 86Q-4 86 8 104l30 11m160-29q28-2 14 18l-30 11" fill="#a15139"/>
  <path d="M22 79q0 72 88 72t88-72Z" fill="#33636e"/>
  <ellipse cx="110" cy="81" rx="87" ry="32" fill="#783735"/>
  <g stroke-width="3.4">${rep(6,i=>`<g transform="translate(${i*23+36} ${i%2?73:55}) rotate(${(i%3-1)*21} 15 13)">
    <rect width="29" height="27" rx="6" fill="${i%2?'#ffcd79':'#7f5883'}"/>
    <path d="M3 9h23" stroke="${i%2?'#e98443':'#c998ae'}" stroke-width="5"/></g>`)}
  <path d="M115 74q0-34 40-43-4 39-40 43Z" fill="#89ad53"/></g>${steam}`;
const foods={...platos,rice:bowl('rice'),jasmine,congee,soup:bowl('soup'),dal:bowl('dal'),sushi,pot:hotpot,curry,tofu,cooker,jars,pan,adobo};
export function food(k){
  return svg(`<ellipse fill="#4e2f3028" stroke="none" cx="110" cy="147" rx="80" ry="10"/>${foods[k]}`);
}
export function neko(feeling=''){
 return svg(`<g transform="translate(110 205)">
  <path d="M-50 0q1-84 50-83 48 0 51 83" fill="#393c59"/>
  <path d="M-18-39L0-16 21-41" fill="#e6543d"/>
  <use href="#cat-head"/>
  <g fill="#ffcf85"><circle cx="-49" cy="-23" r="18"/><circle cx="49" cy="-23" r="18"/></g>
 </g>`,'0 0 220 203','neko '+feeling,5);
}
const blossom=(x,y,s)=>`<use href="#sakura" transform="translate(${x} ${y}) scale(${s})"/>`;
export function shop(){
 return svg(`
  <circle cx="365" cy="217" r="195" fill="#ff9964" stroke="none"/>
  <g stroke="#fff5df" stroke-width="10"><path d="M94 140h190m-129-17h39m-20 35h46m253-62h196m-38 19h94"/></g>
  <path d="M22 358Q103 305 183 197l25 9 23-5 164 155Z" fill="#8bb4ac"/>
  <path d="M124 268l59-71 25 9 23-5 61 57-55-23-16 18-20-20-19 18-9-12Z" fill="#fff5df"/>
  <path d="M38 371q4-36 59-30-2-42 45-36 31-52 82-6l39 57 320-44q36-29 74 17 51-12 53 53" fill="#649181"/>
  <path d="M146 118H617V374H146Z" fill="#69342c"/>
  <path d="M183 118H581V356H183Z" fill="#302338"/>
  <path d="M192 225H571V318H192Z" fill="#d3915d"/>
  <path d="M190 254h381m-361-27v91m42-91v91m42-91v91m42-91v91m42-91v91m42-91v91m42-91v91m42-91v91m42-91v91" stroke-width="4"/>
  <path d="M91 96Q380 114 667 96l-28 33Q380 146 119 129Z" fill="#463648"/>
  <path d="M101 90Q176 93 227 38H539Q585 88 661 90Z" fill="#315559"/>
  ${rep(17,i=>`<path d="M${233+i*18.6} 46l${(i-8)*11} 45" stroke="#5d8780" stroke-width="9"/>`)}
  <path d="M94 90H671l-12 15H102ZM209 27H554l-11 15H219Z" fill="#2c3b4a"/>
  ${rep(6,i=>`<g transform="translate(${161+i*74} 127)">
   <path d="M0 0h70v75q-32 19-70 2Z" fill="${i%2?'#cc4231':'#e45837'}"/>
   <path d="M8 67q25 12 54 0" stroke-width="3" stroke="#ffd28b"/>
   ${blossom(35,38,.78)}</g>`)}
  <path d="M121 141H640" stroke-width="9"/>
  <g transform="translate(112 211) scale(.9)"><use href="#lantern"/></g>
  <g transform="translate(649 211) scale(.9)"><use href="#lantern"/></g>
  <g transform="translate(396 368) scale(1.02)"><g class="neko-shop"><use href="#cat-head"/></g></g>
  <rect x="85" y="351" width="591" height="48" rx="9" fill="#ac5939"/>
  <rect x="76" y="338" width="608" height="23" rx="8" fill="#ffc16e"/>
  <path d="M99 376h91m63 5h111m129-6h72" stroke="#783936"/>
  <g transform="translate(159 207) scale(.91)">${bowl('rice')}</g>
  <g transform="translate(468 188) scale(1.01)">${hotpot}</g>
  <g fill="#ffd188"><path d="M313 336q17-28 48 0 13 20-16 20h-21q-20-2-11-20Z"/><path d="M431 336q20-28 48 0 13 20-16 20h-21q-20-2-11-20Z"/></g>
  <path d="M25 400h702" stroke-width="7"/>
  <g class="tree-shop"><path d="M689 337Q656 164 754 71L779 40 779 144Q694 211 700 352Z" fill="#603b39"/>
  <path d="M738 136Q681 75 572 72M697 205q-27-56-109-38" stroke-width="11"/>
  ${rep(24,i=>blossom(564+i*43%204,44+i*13%82,.58+(i%5)*.24))}
  ${rep(9,i=>blossom(598+i*19,150+i%3*13,.72))}</g>
  ${rep(12,i=>`<path transform="translate(${36+i*183%641} ${100+i*109%258}) rotate(${i*35})" d="M0 0q-9-9 3-16 8 13-3 16" stroke="none" fill="#fb8891"/>`)}
 `,'0 0 758 430','shop',5.5);
}
export function paperLamp(){
  return '<path d="M300 -45V12" stroke="#1b1623" stroke-width="7"/><path d="M281 56h38l110 290H171Z" fill="url(#lib-glow)"/><use href="#lantern" transform="translate(300 42) scale(.76)"/>';
}
export function landscape(n){
  const sky=['#ffdc96','#ffbe8e','#afa6d4','#384068','#a5d6ca','#fa9479','#90cae4','#575393'][n];
  const land=['#67a081','#d36a45','#766c91','#386674','#368277','#9b4a57','#558693','#694075'][n];
  const disc=['#ff8354','#f67544','#ffe8a6','#fff0bc','#fff2ad','#ffe880','#fffad2','#ffe0c5'][n];
  return svg(`<rect width="780" height="320" fill="${sky}" stroke="none"/>
  <circle cx="${180+139*(n%4)}" cy="97" r="66" fill="${disc}" stroke="none"/>
  <path d="M53 68h163m-71 17h116m290 19h139m-90-12h40" stroke="#ffefd7" opacity=".8" stroke-width="7"/>
  <path d="M0 230L158 108l73 54L375 68l107 90 61-28 244 111v92H0Z" fill="${land}"/>
  <path d="M290 124l85-56 79 66-59-21-19 17-28-21Z" fill="#fff7d9"/>
  ${n>3?newView(n):n===0?`<path d="M0 197Q352 125 780 218V321H0Z" fill="#a2c864"/>${rep(10,i=>`<path d="M${i*110-130} 320 365 168" stroke="#649756" stroke-width="12"/>`)}`:
  n===1?`${rep(4,i=>`<g transform="translate(${i*211-32} 150)"><rect width="197" height="172" fill="#af5439"/><rect x="23" y="36" width="152" height="71" fill="#ffcd75"/>${rep(5,j=>`<path d="M${40*j} 0h40v29a20 20 0 0 1-40 0Z" fill="${j%2?'#fff5d5':'#3e8979'}"/>`)}<use href="#lantern" transform="translate(163 90) scale(.46)"/></g>`)}`:
  `<path d="M0 203Q204 171 329 211T785 208v127H0Z" fill="#467e8b"/>${rep(17,i=>`<path d="M${40*i+22} ${214+i*19%84}h30" stroke="#95c5b7" stroke-width="3"/>`)}
  ${rep(4,i=>`<use href="#roof" transform="translate(${i*167+90} ${i%2?128:166}) scale(${i%2?1.38:.78})"/>`)}`}
  ${n===3?`<path d="M0 12Q390 100 780 12"/>${rep(8,i=>`<use href="#lantern" transform="translate(${40+i*100} ${83+28*Math.sin(i*.44)}) scale(.61)"/>`)}`:''}
  <path d="M-5 305Q344 88 787 286V333H-5Z" fill="#322539" opacity=".15" stroke="none"/>
  <path d="M-5 290Q344 73 787 271" fill="none" stroke-width="40"/><path d="M-5 290Q344 73 787 271" stroke="#ffe0a2" stroke-width="31"/>
  `,'0 0 780 320','hills',4);
}

function newView(n){
  if(n===4)return `<path d="M0 220h780v100H0Z" fill="#498973"/>
    ${rep(6,i=>`<g transform="translate(${22+i*142} ${i%2?109:146})">
     <rect width="126" height="202" fill="#db9254"/><path d="M-10 0h145l-20-20H10Z" fill="#386763"/>
     <path d="M18 45h86v72H18Z" fill="#83453a"/>
     <g class="steam" stroke="#fffbea" stroke-width="8"><path d="M30-30q-10-12 0-23t0-23m24 52q10-12 0-25t0-19"/></g></g>`)}`;
  if(n===5)return `<path d="M0 98 390 244 780 90v260H0Z" fill="#ab5545"/>
    ${rep(9,i=>`<g transform="translate(${i*96} ${115+57*Math.sin(i*.39)})"><rect width="93" height="163" fill="#673744"/>
    <path d="M0 32h92v54H0Z" fill="#ffb05e"/><path d="M-8 0h111l-17-24H10Z" fill="#36283f"/>${useLamp(47)}</g>`)}`;
  if(n===6)return `<path d="M0 163H780V323H0Z" fill="#4689a0"/>
    ${rep(6,i=>`<g transform="translate(${12+i*145} ${148+i%2*41})"><path d="M0 0h120L99 19H22Z" fill="#96433b"/>
      <path d="M56-10V-102L4-10Z" fill="#ffe1aa"/><path d="M61-88V-6h48Z" fill="#f97351"/></g>`)}
    ${rep(18,i=>`<path d="M${i*103%760} ${190+i*37%112}h37" stroke="#97cfce"/>`)}`;
  return `<rect y="195" width="780" height="128" fill="#b96367"/>
    ${rep(12,i=>`<path d="M${12+i*69} 290V${118+i%3*14}" stroke="#422c47" stroke-width="12"/>`)}
    ${rep(38,i=>blossom(10+i*83%760,129+i*57%45,.6+i%4*.31))}
    ${rep(24,i=>`<g class="brillo"> <use href="#glint" x="${i*97%780}" y="${21+i*17%83}"/></g>`)}`;
}
const useLamp=x=>`<use href="#lantern" transform="translate(${x} 39) scale(.5)"/>`;
