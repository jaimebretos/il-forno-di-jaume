// El origen de cada composición está en el suelo del decorado.
import {at,repeat,props,dough,pizza,glint,star} from './accademia-taller.js?v=viaje3';
const [key,tomato,flour,flask,ball,clock,pin,leaf,fire,lens,pen]=props;
const group=(cls,obj)=>`<g class="${cls}">${obj}</g>`;
const flip=fn=>[-1,1].map(fn).join('');
const label=(s,y,size=23,fill='#462228')=>`<text text-anchor="middle" y="${y}" font-family="Fredoka,Georgia,serif" font-size="${size}" font-weight="700" fill="${fill}" stroke="none">${s}</text>`;
const halo=`<circle r="80" fill="#ffdb72" opacity=".22" stroke="none"/><circle r="54" fill="#ffe999" opacity=".38" stroke="none"/>`;
const paper=`<path fill="#fff1bc" d="M-39-55H39V55H-39Z"/><path d="M-25-37h35M-25-19h50M-25-3h41M-25 13h48M-25 29H2" stroke="#ae7354" stroke-width="5"/>${at(19,31,.49,star)}`;
const table=`<path fill="#a95437" d="M-133-53h23V0h-23ZM110-53h23V0h-23Z"/>
 <path fill="#d77b43" d="M-137-57H137v35H-137Z"/><path fill="#ffbd60" d="M-158-69H158v18H-158Z"/>
 <path d="M-151-63h178m21 0h98M-102-35h47m24 0h74m32 0h22" stroke="#ffd889" stroke-width="4"/>`;
const plate=`<ellipse rx="70" ry="25" fill="#fff5ce"/><ellipse rx="58" ry="19" fill="#ffe2a6"/>`;
const served=plate+'<g transform="scale(1.13 .41)">'+pizza+'</g>';
const wedge=`<path fill="#ffbe40" d="M-42-10 14-35 45-14V23H-42Z"/>
 <path d="M-42-10H45" stroke="#fffa9f" stroke-width="5"/><path d="m-42-10 54-22 26 19h-80Z" stroke="none" fill="#ffec89"/>
 <g stroke="#c07d2e" fill="#e79436"><circle r="7" cx="-20" cy="6"/><circle r="9" cx="21" cy="5"/></g>`;
const book=`<path d="M-92-54Q-45-72 0-48Q53-71 92-54V55Q39 39 0 64Q-56 39-92 55Z" fill="#aa3041"/>
 <path d="M-85-60Q-48-76 0-53Q42-75 85-60V41Q39 26 0 51Q-49 26-85 41Z" fill="#fff4cc"/>
 <path d="M0-51V50"/>${flip(d=>`<g transform="scale(${d} 1)" stroke="#b17443" stroke-width="5">
 <path d="M16-29q22-11 50-7M16-10q22-11 45-7M16 9q22-11 50-7M16 28q22-11 34-7"/></g>`)}
 <path fill="#e64b39" d="M50 0h14v61l-7-8-7 8Z"/>`;
const crate=`<rect x="-55" y="-35" width="110" height="62" rx="4" fill="#b15b31"/>
 <path fill="#ffb965" d="M-60-42H60v16H-60ZM-59 13H59v18H-59Z"/>
 <path d="M-40-26v38m24-38v38m26-38v38m26-38v38" stroke="#7d4027"/>`;
const drop='<path d="M0-23Q-32 19 0 22Q32 19 0-23Z" fill="#4dc7d7"/><path d="M-7 7q0 6 6 6" stroke="#efffff" stroke-width="4"/>';
const bubbles=repeat(6,i=>at(i*33%81-42,-i*14,.5+i%3*.22,`<g class="rising" style="--lag:-${i*.53}s">
 <circle r="12" fill="#c6ffef" fill-opacity=".72" stroke="#34736a"/><circle cx="-4" cy="-4" r="3" fill="white" stroke="none"/></g>`));
function jar(color,level=0){
  return `<rect x="-46" y="-121" width="92" height="125" rx="18" fill="#c6f7ed"/>
  <rect x="-40" y="${-79+level}" width="80" height="${76-level}" rx="14" fill="${color}" stroke="none"/>
  ${repeat(8,j=>`<circle r="${3+j%3}" cx="${-30+j*19%62}" cy="${-13-j*29%Math.max(14,55-level)}" stroke="none" fill="#fff5c3"/>`)}
  <path d="M-43-122H43v16H-43Z" fill="#d95538"/>
  <path d="M-30-91v39M-30-37v11" stroke="white" stroke-width="6"/><path d="M25-91h20M30-72h15M25-53h20M30-34h15"/>`
}
const oil=`<path d="M-12-123h24v38q22 9 22 26V0h-68v-59q0-17 22-26Z" fill="#b3d586"/>
  <path d="M-27-67h54v60h-54Z" fill="#ffc632" stroke="none"/>
  <path d="M-16-132h32v24h-32Z" fill="#ba6739"/><path d="M-20-62v39" stroke="#fffac4" stroke-width="6"/>
  ${at(6,-40,.5,leaf)}`;
const board=body=>`<path d="M-95-55-104 0m200-55 12 55" stroke-width="13"/>
 <rect x="-145" y="-200" width="290" height="166" fill="#e59448" rx="12"/><rect x="-135" y="-189" width="270" height="143" rx="7" fill="#204b47"/>
 <path d="M-120-192H-35M72-40h36" stroke="#fff0b4" stroke-width="7"/>
 ${at(0,-112,1,body)}`;
const spoon='<path d="M-5 34v-83C-45-123 47-118 5-49v83Z" fill="#e79046"/><ellipse cy="-79" rx="9" ry="14" stroke="none" fill="#b36737"/>';
const tap=`<path d="M-47-10V-78q0-79 78-79h22v48H29q-26 0-26 31v68Z" fill="#ce8244"/>
 <path d="M37-165h25v63H37ZM-62-23H16V0H-62Z" fill="#ffcd69"/>
 <path d="M-4-149v-34m-30 0H25" stroke-width="11"/>`;
const thread=`<rect x="-107" y="-154" width="214" height="148" rx="31" fill="#ffdc8d"/>
  <rect x="-82" y="-133" width="164" height="105" rx="21" fill="#ffeccb"/>
  ${repeat(6,j=>`<path d="M-83 ${-119+j*17}q62 25 165-4M${-72+j*27}-133q25 39 3 107" stroke="#d39559" stroke-width="4"/>`)}`;
const accent=shape=>group('relic-dance',shape);
const hover=shape=>group('relic-float',shape);
export const cog=`<g class="turn-wheel" fill="#f3a64c">
  ${repeat(12,i=>at(0,0,1,'<path d="M-9-33v-19H9v19Z"/>',30*i))}
  <circle r="41"/><circle r="29" fill="#99503a"/>${repeat(6,i=>at(0,0,1,'<path d="M-4 0v-31h8V0Z" stroke="none"/>',60*i))}
  <circle r="12" fill="#ffd46a"/><circle r="5" fill="#8f4539"/></g>`;
const loupe=`<path d="m28 25 65 65" stroke-width="26"/><path d="m28 25 65 65" stroke-width="16" stroke="#d57634"/>
 <circle r="51" fill="#ffbd52"/><circle r="40" fill="#b6ffff" fill-opacity=".69"/>
 <path d="M-26-10q5-13 18-15" stroke="#fff" stroke-width="8"/>`;
const market=(color,sign,wares)=>`<path d="M-122-8v-148H122V-8" stroke-width="12"/>
 <path d="M-142-120h284v-52l-142-28-142 28Z" fill="${color}"/>
 ${repeat(9,i=>`<path d="M${-139+i*31}-164h31l${(i-3)*3} 48q-17 32-34 0Z" fill="${i%2?'#fff5cd':color}"/>`)}
 <rect x="-83" y="-216" width="166" height="47" rx="20" fill="#ffe2a0"/>${label(sign,-184,24)}
 ${wares}${repeat(3,i=>at(-105+i*105,-28,.96,crate))}`;
const jarra=level=>`<path d="M37-99q76-15-1 67" stroke-width="14" stroke="#487688"/>
 <path d="M-50-122H49Q44-77 60-44 76 3 35 3h-68q-37-4-25-47 20-53 8-55l-21-19Z" fill="#bef9fc"/>
 <path d="M-44 ${-level}q-30 ${level-9} 9 ${level-6}h69q39 0 10 ${6-level}Z" fill="#40bbd5" stroke="none"/>
 <ellipse cy="${-level}" rx="44" ry="9" fill="#86f0ee" stroke="#3792b1"/>
 <path d="M-28-97q3 27-9 58" stroke="#fff" stroke-width="8"/>
 <path d="M27-98h17M31-76h13M24-54h25M32-32h25"/>`;
const scale=`<path d="M-67 0h134l-12-19H10v-160h-20v160h-44Z" fill="#d47c30"/>
 <g class="relic-dance" style="transform-origin:0 -155px"><path d="M-109-156h218" stroke="#8e4a28" stroke-width="14"/>
 ${flip(d=>at(101*d,-152,1,`<path d="M-57 96 0 0 57 96"/><path d="M-61 95H61q-9 33-61 33t-61-33Z" fill="#ffc863"/>
 ${at(0,68,.76,d===1?flour:drop)}`))}</g>${at(0,-157,1.13,star)}`;
const shelf=`<path d="M-145-12V-195H145V-12Z" fill="#663731"/>
 <path d="M-154-194H154v17H-154ZM-154-100H154v16H-154ZM-154-17H154V1H-154Z" fill="#e99c4e"/>`;
const rising=`<path d="M-124 0q-2-75 60-54 70-52 113-20 66-15 76 74Z" fill="#ffe5ae"/>
 <path d="M-57-32q19-15 32-15m31 8q18-12 29-8" stroke="#fffcda" stroke-width="7"/>`;
const wheat=`<path d="M0 0v-150" stroke-width="5"/>${repeat(5,i=>at(0,-47-i*21,1,
 '<path d="M0 0q-32 0-28-29Q-3-29 0 0q30 0 28-29Q3-29 0 0Z" fill="#ffc451"/>'))}
 <path d="M0-142q-27-15 0-45 24 31 0 45Z" fill="#fff197"/>`;
const storefront=`<path d="M-132 0v-124H132V0Z" fill="#fcb860"/>
 <path d="M-158-111 0-194 158-111Z" fill="#d84c32"/>
 <path d="M-60-1v-61a60 60 0 0 1 120 0V0Z" fill="#4a2830"/>
 ${flip(d=>at(d*94,-56,1,`<rect x="-20" y="-38" width="40" height="65" rx="8" fill="#9dd8c9"/><path d="M0-37v62M-19-9h39"/>`))}
 ${at(0,-149,.84,star)}`;
const box=`<path d="M-108-55H108V0H-108Z" fill="#ce7840"/><path d="M-119-56l26-38H93l26 38v14H-119Z" fill="#ffe0a4"/>
 <path d="M-95-27h42m108 0h42" stroke="#983e2a" stroke-width="6"/>${at(0,-27,.68,star)}`;
const checkered=`<ellipse cy="-63" rx="66" ry="23" fill="#ffefb7"/>
 <path d="M-12-56h24v44l18 11h-60l18-11Z" fill="#954f3f"/>
 <path d="M-66-63q54 38 132 0l6 32q-72 26-144 0Z" fill="#c93425"/>
 <path d="M-49-52v23m27-16v24M8-44v23M38-49v24" stroke="#fff8d2" stroke-width="11"/>${at(0,-68,.65,served)}`;
const curve=`<path d="M-103-56V39H116" stroke="#ffe2a5" stroke-width="5"/>
 <path d="M-90 36Q-55-151 96 35" stroke="#bfe886" stroke-width="6" class="ink-line"/>
 <path d="M-33-45V38m0-31H98" stroke="#ffac85" stroke-dasharray="6 6"/>
 <circle cx="-33" cy="-45" r="7" fill="#ffdb75"/>`;
const cloche=`<path fill="#f7b347" d="M-92-4a92 92 0 0 1 184 0Z"/><circle cy="-106" r="12" fill="#ffc354"/>
 <path d="M-66-26q6-38 44-48" stroke="#fffab4" stroke-width="10"/>
 <rect x="-102" y="-11" width="204" height="19" rx="8" fill="#ffe29f"/>`;

// Los nombres y los relatos están en el manifiesto. El índice de las cinco
// composiciones de cada decorado sigue el orden narrativo de sus capítulos.
const city=[
 ()=>repeat(3,j=>at((j-1)*126,-95,.79,checkered))+flip(d=>at(d*78,-2,1.11,checkered))+
   at(-45,-192,.57,hover(paper),-14)+at(46,-170,.51,accent(paper),13),
 ()=>market('#ce402a','MERCATO',repeat(5,j=>at(j*59-117,-78,.84,[tomato,flour,leaf,wedge,tomato][j])))+
    flip(d=>at(d*136,-19,.72,crate,8*d))+at(-55,-33,.47,paper,-8)+at(40,-35,.42,hover(paper),12),
 ()=>table+at(-91,-123,1.52,flour,-6)+at(-4,-94,.91,ball)+at(87,-73,.91,oil)+at(0,-157,1.58,accent(pin),31)+at(-42,-41,.5,paper,8),
 ()=>board(at(-29,-3,1.15,pizza)+'<path d="M-97-15H41m-133-7v15M37-22v15" stroke="#fffae1" stroke-width="5"/>')+
    at(88,-175,1.06,accent('<path d="M-59 151 0 0 59 151" stroke="#ffbb4a" stroke-width="13"/><path d="M-51 108H51" stroke-width="7"/><circle r="17" fill="#a2e3d8"/>')),
 ()=>storefront+at(-32,0,.91,box)+at(-32,-58,.91,box,-5)+at(108,-67,1.1,hover(halo+key),15)
];
const mill=[
 ()=>at(15,-108,1.91,cog)+flip(d=>at(118*d,-4,1.04,wheat,14*d))+at(0,-74,2.1,flour),
 ()=>shelf+repeat(6,i=>at((i%3-1)*93,i<3?-128:-50,1,flour+at(11,10,.34,accent(paper),16*i-26)))+at(139,-50,1.41,hover(paper),12),
 ()=>at(0,-9,1.16,thread)+'<path d="M-44-78-7-123 33-95 5-66 16-37-29-58Z" fill="#6a392f"/>'+at(48,-94,.98,accent(loupe)),
 ()=>board(curve)+at(-131,-31,.87,flour)+at(110,-61,1.19,pen),
 ()=>at(-25,-85,1.8,cog)+at(94,-141,1.02,cog)+at(-100,-33,1.09,crate)+at(-100,-109,1.3,flour)+at(61,-57,.94,paper,8)+at(135,-41,1.09,hover(key))
];
const source=[
 ()=>board(label('100 %',17,63,'#fff2ba'))+at(-133,-48,1.43,flour,-12)+at(128,-59,1.66,hover(drop)),
 ()=>at(-99,0,1.18,jarra(90))+at(91,0,1.18,jarra(43))+at(76,-183,.91,hover(drop))+at(-86,-119,.69,bubbles),
 ()=>table+at(-66,-73,.86,jar('#fff8e4'))+at(58,-70,1.06,oil)+at(-75,-128,1,label('SAL',10,21))+at(133,-72,.83,accent(spoon),24),
 ()=>at(0,-83,1.19,table)+repeat(4,i=>at(-115+i*77,-173,.58,served))+at(0,-1,.86,table)+repeat(3,i=>at(-93+i*93,-70,.69,served)),
 ()=>scale+flip(d=>at(d*166,-87,.58,tap,9*d))+at(0,-74,.64,hover(drop))
];
const tick=`<circle r="90" fill="#b65b39"/><circle r="80" fill="#fff1ba"/><circle r="64" stroke="#dc973f"/>
  ${repeat(12,i=>at(0,0,1,'<path d="M0-57v-17" stroke-width="5"/>',i*30))}
  <path d="M0 0-35 22" stroke-width="9"/><g class="turn-wheel"><path d="M0 0v-52" stroke="#9e233a" stroke-width="8"/></g>
  <circle r="8" fill="#fcb545"/>`;
const glass=`<path d="M-58-157H58Q57-98 8-83 58-54 58-5H-58Q-58-61-8-83-56-108-58-157Z" fill="#bff6ee"/>
 <path d="M-45-129H45Q40-99 0-84q-41-17-45-45ZM-50-10 0-40 50-10Z" fill="#e48740" stroke="none"/>
 <path stroke="#e48740" stroke-width="5" stroke-dasharray="4 10" class="waterfall" d="M0-84v52"/>
 <path d="M-65-162H65M-65-3H65" stroke="#78382d" stroke-width="17"/>`;
const bell=`<g class="bell-swing">
 <circle r="16" cy="106" fill="#aa412c"/><circle r="14" cy="2" fill="#ffb629"/>
 <path d="M-57 96Q-42 85-41 53C-40-3 40-3 41 53Q42 85 57 96Z" fill="#ffbe40"/>
 <path d="M-24 57q0-25 16-30" stroke-width="9" stroke="#fff5a8"/>
 <rect x="-63" y="92" width="126" height="14" rx="5" fill="#ffda64"/></g>`;
const cold=`<path d="M-111 0v-181q0-19 18-19H93q18 0 18 19V0Z" fill="#37879b"/>
 <rect x="-96" y="-183" width="192" height="165" rx="10" fill="#c6f2e7"/>
 <path d="M-95-102H96" stroke-width="7"/>
 ${repeat(3,j=>at(j*59-59,-53,.8,ball))}
 ${repeat(3,j=>at(0,-144,1,'<path d="M-30 0H30m-10-11L10 0l10 11m-40-22L-10 0l-10 11" stroke="#3689b2" stroke-width="5"/>',60*j))}
 <path d="M77-86v42" stroke-width="11"/>`;
const pot=`<path d="M-128-99Q-118 6 0 0 118 6 128-99Z" fill="#3ba2ab"/>
 <ellipse cy="-97" rx="127" ry="27" fill="#ffe5ae"/>
 <path d="M-118-68Q0-31 118-68" stroke="#fff2b7" stroke-width="9"/>
 <path d="M-40 0h80" stroke-width="9"/>`;
const garden=[
 ()=>at(0,-9,1,pot)+at(-3,-111,.92,bubbles)+at(119,-39,1.14,flask,-43)+at(-115,-39,1.17,leaf,-99),
 ()=>at(0,-12,1.57,jar('#e6aa62'))+at(0,-77,.78,accent(paper),-13)+at(-120,-24,.72,leaf,-99)+at(95,-36,.74,flour),
 ()=>at(-78,-4,1.35,jar('#e8964d',15))+repeat(3,j=>at(51+j*37,-119,.87,accent(spoon),j*16-14))+at(54,-64,.94,book,-6),
 ()=>at(-80,0,1.35,jar('#f6cb82',23))+at(80,0,1.35,jar('#d3914f',-13))+at(-76,-94,.73,bubbles)+at(81,-147,.48,hover(leaf)),
 ()=>scale+at(-114,-36,.69,jar('#f5cc84'))+at(113,-36,.69,jar('#c78245',14))+at(0,-87,.75,hover(halo+bubbles))
];
const time=[
 ()=>at(-20,-100,1.09,tick)+at(97,-21,.89,ball)+'<path d="M-167 0h308l-105-24Z" fill="#66364c" stroke="none" opacity=".36"/>',
 ()=>at(-84,-10,1.08,glass,-5)+at(84,-8,1.12,glass,6)+at(-90,-28,.76,ball)+at(77,-25,.83,dough('#ffcc8c',true)),
 ()=>cold+at(104,-64,.79,tick,-8)+at(-133,-71,.85,hover(glint)),
 ()=>`<path d="M-154 0v-184H154V0" stroke-width="18" stroke="#9f5536"/><path d="M-174-195H174v23H-174Z" fill="#ffbe53"/>
   ${repeat(3,j=>at((j-1)*100,-170,j===1?1.02:.67,bell))}${at(0,-45,.5,tick)}`,
 ()=>at(-108,-5,1.1,tap)+at(25,-105,1.05,tick)+
  '<path d="M-169-75q45-30 90 0t90 0 90 0 84 0V0H-169Z" fill="#3facd0" opacity=".76"/><path d="M-169-75q45-30 90 0t90 0 90 0 84 0" stroke="#bffffa" stroke-width="8" stroke-dasharray="28 12" class="waterfall"/>'+at(131,-69,1,bubbles)
];
const tub=`<path d="M-130-120H130L103 0H-103Z" fill="#c07441"/>
 ${repeat(9,i=>`<path stroke="#754433" d="M${(i-4)*28}-116L${(i-4)*22} 0"/>`)}
 <path d="M-128-92H128l-4 18H-124ZM-115-37H115l-4 18H-111Z" fill="#3e706d"/>
 <ellipse cy="-120" rx="131" ry="28" fill="#ffdf91"/>`;
const fold=`<path d="M-109-40Q-109-70-80-64L1-75Q35-66 89-62 123-42 94-7H-85Q-112-6-109-40Z" fill="#ffe9ad"/>
 <path d="M-87-50Q-78-122-85-166Q-30-198 26-176 68-173 80-142C37-104 140-42 44-32Q-64-23-87-50Z" fill="#ffcb7c"/>
 <path d="M-63-153Q-19-188 47-148M-50-137q42-21 77-1" stroke="#fff4c9" stroke-width="9"/>`;
const glove=`<path d="M-38 17Q-63-17-45-21l20 12v-41q4-18 17-2v29-42q9-17 17 0v41-33q10-12 16 2v35-23q8-11 15 1 11 56-23 74v23h-45Z" fill="#ffa463"/>`;
const knead=[
 ()=>at(50,-148,.99,accent(spoon),29)+tub+at(-22,-137,.82,ball)+at(-129,-48,1.23,flour,-13),
 ()=>at(0,0,1.2,thread.replace('#ffeccb','#fffbca').replace('#d39559','#f5c977'))+flip(d=>at(d*125,-103,.84,glove,79*d))+at(0,-88,.7,hover(glint)),
 ()=>table+at(0,-58,.86,fold)+flip(d=>at(d*110,-147,.7,accent(glove),64*d)),
 ()=>repeat(3,row=>repeat(3+row,j=>at((j-1-row/2)*68,-166+row*65,.9,dough(row===0?'#ffe9c3':'#ffd78d',row===0),j*6-7)))+at(0,-14,1.04,'<rect x="-172" y="-14" width="344" height="27" rx="9" fill="#c1673e"/>'),
 ()=>flip(d=>at(d*126,-51,.99,accent(glove),50*d))+at(0,-114,1.84,group('turn-wheel',pizza))+at(0,-1,.86,table)
];
const seeds=repeat(9,j=>at(j*31-124,-81-j%2*13,.68,tomato,j*17));
const pan=`<path d="M75-33h91" stroke-width="14"/><path d="M-94-48H94Q84 7 0 0-84 7-94-48Z" fill="#43505c"/>
 <ellipse cy="-48" rx="94" ry="27" fill="#c93725"/>${at(0,-54,.48,leaf)}`;
const pantry=[
 ()=>market('#277853','POMODORI',seeds)+at(101,-1,.76,pan,-8)+at(-130,-25,.89,accent(tomato)),
 ()=>shelf+repeat(3,j=>at((j-1)*90,-127,.98,wedge,j*3-6))+at(39,-38,.89,plate)+at(38,-52,.82,dough('#fffbdf'))+at(-97,-18,.92,jar('#fcf6d6')),
 ()=>at(-14,-134,1.4,served,13)+at(85,-91,.7,group('rising',drop))+at(10,-18,1,plate)+at(10,-18,.68,'<ellipse rx="65" ry="17" fill="#70d2d7"/>')+at(-100,-85,.98,accent(loupe)),
 ()=>at(0,-86,1.29,book,6)+at(-125,-16,1.12,oil,-7)+at(103,-97,1.49,accent(pen))+at(99,-28,.76,leaf),
 ()=>repeat(5,i=>at((i-2)*56,-101+(i-2)**2*4,1.24,paper,14*(i-2)))+at(0,-33,1.02,box)+at(0,-89,1.12,hover(key))
];
const blaze=fire.replaceAll('#44ceed','#ff662e');
const firepit=`<path d="M-152 0v-58a152 144 0 0 1 304 0V0Z" fill="#d66037"/>
 <path d="M-147-90h294m-265-52h234m-158-52v51m85-50v50m-140 2v50m190-50v50" stroke="#923732" stroke-width="7"/>
 <path d="M-119-11v-36a119 119 0 0 1 238 0v36Z" fill="#ffb747"/>
 <path d="M-102-20v-30a102 97 0 0 1 204 0v30Z" fill="#471c2a"/>
 <path d="M-172-24H172V0H-172Z" fill="#d4824e"/>`;
const ember=group('relic-dance',blaze);
const dial=`<circle r="50" fill="#ffe4a0"/><path d="M-34 2a35 35 0 0 1 68 0" stroke="#c63b2c" stroke-width="9"/>
 <path class="relic-dance" d="M0 10 18-21" stroke-width="6"/><circle cy="10" r="8" fill="#368476"/>`;
const brick=`<path d="M-131-115H131L171-24V0H-171V-24Z" fill="#e39958"/>
 <path d="M-163-26H163M-150-70H150M-50-110-64-70M60-110 74-70M-90-69-98-28M10-68V-25M102-69 111-28" stroke="#9e4931" stroke-width="6"/>`;
const inferno=[
 ()=>brick+at(0,-94,1.35,served)+at(-127,-131,.96,dial)+at(120,-118,1.08,ember),
 ()=>firepit+repeat(5,i=>at((i-2)*33,-62,1.3-.12*Math.abs(i-2),i%2?blaze:ember))+at(0,-29,.83,served),
 ()=>at(0,-81,.71,firepit+at(0,-71,1.09,ember))+flip(d=>at(d*106,-6,.62,firepit+at(0,-65,.86,ember)))+at(0,-50,.85,dial),
 ()=>at(-20,-105,1.94,pizza+repeat(19,i=>at(0,0,1,`<ellipse cy="-45" ry="2.1" rx="${1.4+i%4}" fill="#653121" stroke="none"/>`,i*19)))+at(69,-93,1.05,accent(loupe)),
 ()=>firepit+at(0,-96,1.79,hover(halo+fire))+flip(d=>at(d*130,-37,.82,dial))
];
const scope=`<path d="M-71 0v-17H63V0Z" fill="#4194a0"/>
 <path d="M-15-18Q-153-100-55-154Q-29-167 4-120L-22-99Q-78-122-28-56H28V-17Z" fill="#60c5c6"/>
 <path d="m-21-115 67-71" stroke-width="27"/><path d="M-16-122 32-171" stroke="#ffb52e" stroke-width="35"/>
 <path d="m-24-145 34 31m-16-70 47 41M-38-71h91" stroke-width="11"/><circle cx="-56" cy="-121" r="14" fill="#ffcc58"/>`;
const testTubes=`${repeat(4,j=>at(j*52-78,-40,1,`<path d="M-16-130H16V2a16 16 0 0 1-32 0Z" fill="#c7edff"/>
  <rect x="-11" y="${-88+j*15}" width="22" height="${101-j*15}" rx="7" stroke="none" fill="${['#dc5337','#f2aa3a','#339db9','#80aa53'][j]}"/>
  <path d="M-22-130H22" stroke-width="9"/>`))}
 <path d="M-109-84H109v74h-218Z" stroke="#c6764a" stroke-width="17"/><path d="M-120-95H120v18H-120ZM-125-17H125V0H-125Z" fill="#ffc65d"/>`;
const experiment=[
 ()=>table+at(-64,-72,.77,scope)+at(59,-116,1.42,flask,-27)+at(72,-168,.54,bubbles)+at(111,-49,.84,paper,14),
 ()=>board(at(-51,-17,1.3,flour)+at(42,-3,1,label('?',23,90,'#fffada')))+at(80,-66,1.18,hover(loupe),-16),
 ()=>table+flip(d=>at(76*d,-131,1.84,flour)+at(76*d,-110,1,label(d===1?'B':'A',4,19)))+at(0,-56,.76,scale),
 ()=>at(-54,-104,1.14,book,-9)+at(114,-67,1.05,pen)+at(50,0,.81,testTubes),
 ()=>at(-94,-6,.93,scope)+at(50,-53,1.22,paper,7)+at(36,-114,1.45,accent(loupe))+
    '<path d="m5-117 21 21 44-50" stroke="#286f51" stroke-width="13"/>'
];
const campus=[
 ()=>at(0,-80,.91,book)+at(-88,-126,.74,tick)+at(91,-90,1.08,pen)+at(17,-70,.83,pizza),
 ()=>table+repeat(5,j=>at((j-2)*55,-136+j%2*15,.72,accent(paper),j*7-13))+at(0,-63,.85,served),
 ()=>at(-61,-1,.83,firepit+at(0,-61,.98,blaze))+at(83,-107,2.1,hover(lens))+at(68,-33,.68,dial),
 ()=>repeat(2,j=>at((j-.5)*162,0,.76,table+at(0,-73,1,served)+at(0,-107,1,hover(cloche))+label(j?'B':'A',-28,28,'#fff6bb'))),
 ()=>table+at(0,-83,1.1,served)+flip(d=>at(d*119,-121,1,accent(bell),d*13))+at(0,-164,1.85,hover(star))
];
export const compositions=[city,mill,source,garden,time,knead,pantry,inferno,experiment,campus];
export function centerpiece(w,c){
  return `<g class="chapter-piece" stroke-width="4" stroke="#40232a" fill="none">
   <ellipse rx="177" ry="16" stroke="none" fill="#49232e" opacity=".23"/>
   ${compositions[w-1][c]()}</g>`
}
