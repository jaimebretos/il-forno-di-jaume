// Dibujos compartidos por el festival, los puestos y el álbum.
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const svg=(body,box,cls='',line=5)=>`<svg viewBox="0 0 ${box}" class="${cls}" aria-hidden="true" fill="none" stroke="#241c2f" stroke-width="${line}" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
const use=(id,x,y,s=1)=>`<use href="#${id}" transform="translate(${x} ${y}) scale(${s})"/>`;
const star=`<path d="M0-29 9-12 30-8 15 7 19 29 0 19-19 29-15 7-30-8-9-12Z" fill="#ffcf49"/><path d="M-7 0v3M7 0v3" stroke-width="5"/>`;
const ink=`<path d="M0-33Q-8-18-20-4a24 24 0 1 0 40 0Q7-18 0-33Z" fill="#382943"/><path d="M-14 3l8 5m20-5-8 5" stroke="#ffb5ab" stroke-width="5"/>`;
const cat=use('cat-head',0,113,1);
const panda=`<g fill="#382d44"><circle cx="-56" cy="-49" r="26"/><circle cx="56" cy="-49" r="26"/></g>
  <path d="M-74 0Q-71-65 0-65T74 0Q80 52 0 52T-74 0" fill="#fffae9"/>
  ${[-1,1].map(s=>`<g transform="scale(${s} 1)"><ellipse cx="32" cy="-2" rx="20" ry="25" transform="rotate(-27 32 -2)" fill="#352a40"/>
    <circle cx="29" cy="-5" r="7" stroke="none" fill="#fffbec"/><path d="M42 25h10" stroke="#fa9a84" stroke-width="10"/></g>`).join('')}
  <path d="M-8 10Q0 6 8 10L0 16Z" fill="#342339"/><path d="M-14 21q14 15 28 0" stroke-width="4"/>
  <path d="M0 50l64-45" stroke="#2b5d46" stroke-width="6"/><path d="M45 16q-6-40 18-51l2 31Q59 7 45 16m14-6q28-22 44 6Q78 33 59 10Z" fill="#88b54f"/>`;
const fox=`<path d="M-62-8Q-84-41-70-79q35 9 46 32 28-8 48 0 20-30 47-32 9 34-8 71L86 16 53 24 62 35Q0 75-62 35l8-12-32-7Z" fill="#f2783e"/>
  <path d="M-57-33l-4-24 18 19m100 5 5-24-19 19" fill="#ffca95" stroke-width="4"/>
  <path d="M-81 17Q-24 6 0 33 22 7 82 17L52 24 62 35Q0 76-62 35l8-11Z" fill="#fff5d5" stroke-width="3"/>
  <path d="M-47 4q10-19 23 0m48 0q12-19 23 0M-6 28h12l-6 7Z" stroke-width="7"/>
  <path d="M-54 15h13m82 0h13" stroke="#f99980" stroke-width="7"/>${use('sakura',40,-41,1.04)}`;
const heads={wok:cat,te:fox,bento:panda};
const colours={wok:['#db4734','#7d302e','#ffcc7b'],te:['#368b80','#18515d','#fda06a'],bento:['#a35a91','#543659','#fff4cc']};
export const personajes={wok:'Neko',te:'Yuzu',bento:'Mochi',rio:'Long'};
export function amigo(id){
  return svg(`<g transform="translate(105 112)">${heads[id]||cat}</g>`,'210 190','friend');
}
const steam=`<g class="humo" stroke="#fffaeb" stroke-width="6"><path d="M-17 0q8-11 0-20t0-19M0-6q8-11 0-20t0-21M17 0q8-11 0-20t0-19"/></g>`;
function market(id,x,lit){
  const [color,dark,paw]=colours[id];
  const sign={
    wok:'<path d="M-58-5Q-4 74 52-5ZM36 3l41-31" fill="#403955" stroke-width="10"/><path d="M-38-11q14-31 34-11 18-30 35 6" fill="#ffa746"/>',
    te:'<circle cx="40" cy="-5" r="18" stroke-width="8" fill="#f9da8d"/><path d="M-40-7a40 40 0 0 0 80 0" fill="#63c5ab"/><ellipse cy="-10" rx="41" ry="11" fill="#e1ae55"/>',
    bento:'<path d="M-48 12l31-44q18-20 34 0l31 44q8 17-11 17h-74q-19 0-11-17" fill="#fff9dd"/><path d="M-13 6h26v24h-26Z" fill="#304643"/>'
  }[id];
  return `<g transform="translate(${x} 0)">
    <path d="M-133 191h266v209h-266Z" fill="#703833"/><path d="M-118 194h236v164h-236Z" fill="${dark}"/>
    <path d="M-107 224h214v123h-214Z" fill="#ffa254"/>
    ${rep(6,i=>`<path d="M${-88+i*34} 222v118" stroke="#ba5434" stroke-width="4"/>`)}
    <path d="M-137 180q27-4 43-51h188q17 45 43 51Z" fill="${color}"/>
    <path d="M-93 129H93M-136 184h272" stroke-width="14"/>
    <path d="M-92 128H92" stroke="#f4b161" stroke-width="5"/>
    ${rep(7,i=>`<path d="M${-108+i*36} 187h36v26q-18 22-36 0Z" fill="${i%2?'#ffebc1':color}" stroke-width="4"/>`)}
    <path d="M-144 180H144L133 193H-133Z" fill="#382f47"/>
    <path d="M-42 350q0-60 42-60t42 60" fill="${color}"/>
    <g class="tender"><g transform="translate(0 283) scale(.8)">${heads[id]}</g></g>
    <rect x="-134" y="338" width="268" height="75" rx="4" fill="${dark}"/>
    ${rep(6,i=>`<path d="M${-115+i*46} 360v41" stroke="${color}" stroke-width="25"/>`)}
    <rect x="-143" y="333" width="286" height="20" rx="5" fill="#f7ad59"/>
    <g fill="${paw}"><circle cx="-56" cy="331" r="13"/><circle cx="56" cy="331" r="13"/></g>
    <g transform="translate(0 334) scale(.63)">${sign}</g>
    ${id!=='bento'?`<g transform="translate(89 299) scale(.66)">${steam}<path d="M-29 3h58q0 54-58 0" fill="#ffdd94"/></g>`:use('sakura',91,313,.91)}
    <g transform="translate(-104 268) scale(.69)">
      ${lit?use('lantern',0,0):`<path d="M0-98V76"/><rect x="-21" y="-56" width="42" height="112" rx="7" fill="#26223a"/><rect x="-33" y="-47" width="66" height="94" rx="27" fill="#62536e"/><path d="M-28-25h56m-56 49h56" stroke="#857283"/><path d="M0-13q2 13 13 13Q1 3 0 15-2 2-13 0-2-2 0-13" fill="#e9d8b8"/>`}
    </g>
    <g transform="translate(0 157)"><rect x="-51" y="-26" width="102" height="54" rx="16" fill="#ffe59e"/><g transform="scale(.56)">${sign}</g></g>
    ${lit?`<g transform="translate(108 161) scale(.83)">${star}</g>`:''}
  </g>`;
}
const moon=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r*1.3}" fill="#ffca75" stroke="none" opacity=".13"/>
  <circle cx="${x}" cy="${y}" r="${r}" fill="#ffdea2" stroke="#fff1c5" stroke-width="4"/>`;
const sky=(w,h)=>`<defs><linearGradient id="fiesta-sky" x2="0" y2="1"><stop stop-color="#181f48"/><stop offset=".46" stop-color="#675285"/><stop offset=".8" stop-color="#ef8270"/><stop offset="1" stop-color="#ffbf68"/></linearGradient></defs>
  <path d="M0 0h${w}v${h}H0Z" fill="url(#fiesta-sky)" stroke="none"/>
  ${rep(32,i=>`<g transform="translate(${19+i*209%w} ${16+i*77%Math.floor(h*.72)}) scale(${.25+(i%5)/10})" class="brillo" style="animation-delay:-${i%7*.4}s">${use('glint',0,0)}</g>`)}`;
const city=(w,h)=>`<g transform="translate(0 ${h})">
    <path d="M-8 0L${w*.21}-129 ${w*.32}-66 ${w*.6}-175 ${w*.74}-82 ${w*.86}-130 ${w+10} 0Z" fill="#46446d"/>
    ${rep(7,i=>`<g transform="translate(${i*w/6} ${-85-(i*41)%51}) scale(${i%2?.76:1})">${use('roof',0,0)}${use('roof',0,46,1.28)}</g>`)}
  </g>`;
const pond=(w,h,y)=>`<path d="M0 ${y}H${w}V${h}H0Z" fill="#254263"/>
  ${rep(55,i=>`<path d="M${i*157%w} ${y+8+i*47%(h-y-9)}h${12+(i*29)%50}" opacity=".57" class="ripple" style="animation-delay:-${i%8*.4}s" stroke="${i%4?'#63829a':'#ffa56a'}" stroke-width="${3+i%3}"/>`)}`;
export function street(lights){
  return svg(`${sky(960,300)}${moon(463,79,59)}${city(960,248)}
   <path d="M-7 8Q233 84 475 8Q720 84 969 8" stroke-width="4"/>
   ${rep(12,i=>`<g transform="translate(${41+80*i} ${49+43*Math.sin((i%6+.5)*Math.PI/6)})"><g class="farol-vivo">${use('lantern',0,0,.4)}</g></g>`)}
   <path d="M0 250h960v172H0Z" fill="#333654"/>
   ${market('wok',168,lights[0])}${market('te',480,lights[1])}${market('bento',792,lights[2])}
   <path d="M-5 412h970v43H-5Z" fill="#a55741"/><path d="M0 412h960v14H0Z" fill="#f1a054"/>
   ${pond(960,518,450)}
   ${rep(9,i=>`<path d="M${i*120-14} 432h28v48q-15 13-28 0Z" fill="#814538"/><ellipse cx="${i*120}" cy="432" rx="14" ry="6" fill="#ffbb68"/>`)}
   ${rep(5,i=>`<g transform="translate(${60+i*201} ${473+i%2*17})"><g class="bob"><ellipse cy="12" rx="34" ry="7" fill="#ffa845" opacity=".36" stroke="none"/>
    <path d="M-23 0h46L16 10h-32Z" fill="#cf573e" stroke-width="3"/><path d="M-12 0v-21h24V0" fill="#ffe489" stroke-width="3"/><circle cy="-11" r="32" fill="#ffc957" opacity=".2" stroke="none"/></g></g>`)}
  `,'960 518','street');
}

export const frutas=['#f06435','#90bb49','#ffbe4f','#e3453d','#ab78a8','#ffedb9','#68aa66'];
const verdura=i=>`<g transform="rotate(${i*28})" stroke-width="4">
  ${i%3===0?`<rect x="-13" y="-12" width="26" height="24" rx="5" fill="${frutas[i]}"/><path d="M-7-6h10" stroke="#fff1ba"/>`:
    i%3===1?`<path d="M-17 13Q-18-16 17-14 15 14-17 13Z" fill="${frutas[i]}"/><path d="M-12 8 5-4"/>`:
    `<circle r="13" fill="${frutas[i]}"/><circle r="5" stroke-width="2" fill="#f59136"/>`}
  </g>`;
const scene=(id,x,y)=>`<g transform="translate(${x} ${y})">
  <path d="M-73 123Q-71 28 0 28T73 123Z" fill="${colours[id][0]}"/>
  <path d="M-40 48V110H40V48L0 68Z" fill="#fff0cb"/>
  <g class="tender">${heads[id]}</g>
  </g>`;
function cocina(){
  return `${sky(720,341)}${moon(531,67,48)}${city(720,285)}
    <path d="M0 0H42V360H0ZM685 0H720V360H685Z" fill="#8d4836"/>
    <path d="M-9 268H730V385H-9Z" fill="#aa5b42"/><path d="M0 303H720M0 345H720" stroke="#773735"/>
    ${use('lantern',79,70,.79)}${use('lantern',641,70,.79)}
    <g class="chef">${scene('wok',192,162)}</g>
    <path d="M0 272H720V301H0Z" fill="#ffc57a"/>
    <path d="M70 252h108l-14 29H87Z" fill="#ffebba"/>
    <g transform="translate(127 239) scale(.73)">${steam}</g>
    <g transform="translate(439 327)">
      <path d="M-117 0q0 24 117 24T117 0V-30h-234Z" fill="#36314a"/>
      <ellipse cy="-30" rx="117" ry="20" fill="#a7412e"/>
      <g class="llama"><path d="M-83-21Q-104-58-68-99l14 40 35-82Q6-114 23-63 56-75 63-104 109-43 72-20Z" fill="#fa5934"/><path d="M-54-21l23-46 17 20 24-36 35 61Z" fill="#ffde67"/></g>
    </g>
    <g class="wokBody">
      <path d="M338 234 221 247" stroke-width="29"/><path d="M338 234 221 247" stroke="#fdb154" stroke-width="18"/>
      <path d="M552 231q54-50 67-19t-69 45" fill="#595673"/>
      <path d="M298 213Q337 297 441 297T586 213" fill="#414661"/>
      <ellipse cx="442" cy="213" rx="144" ry="26" fill="#696480"/>
      <circle cx="225" cy="246" r="20" fill="#ffbd6f"/>
      ${rep(7,i=>`<g transform="translate(${349+i*30} ${i%2?215:205})"><g class="veg">${verdura(i)}</g></g>`)}
      <path d="M321 227Q439 255 565 227" stroke-width="7"/>
    </g>
    ${rep(3,i=>`<g transform="translate(${60+i*67} 330)">${verdura(i)}</g>`)}
    <g class="fallo-wok" opacity="0" transform="translate(193 73)">${verdura(0)}</g>`;
}
const cups=['#ff936b','#77d1ad','#ffcf59','#b6a2ee'];
const motifs=['<path d="M-18 4Q-16-18 18-14Q17 12-18 4ZM-18 4 5-6" fill="#7baa69"/>',
  '<path d="M-19 1q10-19 19 0t19 0M-17 12q9-19 17 0t17 0" stroke="#394670"/>',
  '<circle cy="-2" r="14" fill="#f97846"/>','<path d="M-17 12 1-19 18 12Z" fill="#f8edd3"/>'];
export function taza(i,on=false){
  return svg(`<ellipse cx="80" cy="126" rx="67" ry="19" fill="#703839"/><ellipse cx="80" cy="121" rx="67" ry="19" fill="#fff3d4"/>
    <g transform="translate(80 80)">
      <path d="M-54-16q2 53 34 58h40q31-3 34-58" fill="${cups[i]}"/>
      <ellipse cy="-16" rx="54" ry="15" fill="#fff4e5"/><ellipse cy="-13" rx="42" ry="9" stroke-width="3" fill="${on?'#feaf2c':'#ac712e'}"/>
      <g transform="translate(0 17)" stroke-width="4">${motifs[i]}</g>
      <g class="vaho" transform="translate(0 -35) scale(.88)">${steam}</g>
    </g>`,'160 152','taza');
}
function casa(){
  return `<rect width="720" height="320" fill="#286357"/>
   ${rep(18,i=>`<path d="M${i*46} 0l-30 313" stroke="#408274" stroke-width="18"/>`)}
   <circle cx="360" cy="212" r="208" fill="#ffcb7c" stroke-width="12"/>
   <path d="M160 214L318 92l81 57 63-25 98 88" fill="#d67058"/>
   <path d="M256 178V35m211 150V35M200 86H520" stroke-width="11"/>
   ${scene('te',350,137)}
   ${use('lantern',84,92,.94)}${use('lantern',637,92,.94)}
   <path d="M-3 229H725V282H-3Z" fill="#edaf62"/>
   <g transform="translate(486 193)">
    <g class="tetera"><path d="M36-11q80-37 52 14Q76 18 46 16M-39-5l-64-23q33 42 75 55" stroke-width="12"/>
    <path d="M-59 8Q-57-41 0-41T59 8Q56 43 0 43T-59 8" fill="#50a286"/>
    <path d="M-41-25Q0-60 41-25Z" fill="#f69b48"/><circle cy="-46" r="8" fill="#ffce6d"/>
    ${use('sakura',0,10,.88)}</g></g>
   <path d="M-3 258H725V294H-3Z" fill="#ac593c"/>
   ${rep(2,i=>`<circle cx="${310+i*65}" cy="225" r="16" fill="#f68b43"/>`)}`;
}
export function dragon(){
  return `<g stroke-width="5"><path d="M-44-44Q-85-96-59-116l13 42 18-24-1 48M17-55Q-11-112 13-123l7 42 20-20-2 53" fill="#ffc860"/>
    <path d="M-40 50q-68 5-81-32l32-2-42-34 46-1-32-55 59 16Q12-91 46-42L80 8 45 50Z" fill="#e4462d"/>
    <path d="M-45 30Q-73 11-56-26l-31-23q26-9 53 1Q29-72 49-22L90-16Q110 33 64 43Q-3 74-45 30Z" fill="#53c2a0"/>
    <path d="M-28 26Q-1 1 47 13L95 6 86 31Q34 74-28 43Z" fill="#ffda77"/>
    <ellipse cx="65" cy="-3" rx="42" ry="22" fill="#88d594"/>
    <path d="M78-8v5M54-8v5M15 31q42 9 66-6" stroke-width="6"/>
    <circle cx="1" cy="-19" r="23" fill="#fffaf0"/><circle cx="6" cy="-16" r="12" fill="#2b2034"/>
    <circle cx="10" cy="-22" r="5" stroke="none" fill="white"/>
    <path d="M-21-46Q-5-62 26-35" stroke-width="11" stroke="#ffcb42"/>
    <path d="M40 11Q-29 70-89 16t-91 1M71 10q56 47 77-13" stroke="#ffda65" stroke-width="6"/>
   </g>`;
}
function river(){
  return `${sky(720,235)}${moon(533,83,56)}${city(720,232)}${pond(720,400,221)}
   <path d="M240 0v385M480 0v385" stroke="#ffe2a9" stroke-dasharray="6 16" stroke-width="3" opacity=".52"/>
   <g transform="translate(355 85) scale(.53)"><g class="bob">
    <path d="M-28 17Q-136-59-193 17T-333 3" stroke-width="53"/>
    <path d="M-28 17Q-136-59-193 17T-333 3" stroke="#53c2a0" stroke-width="41"/>
    ${dragon()}</g></g>
   ${[0,1,2].map(n=>`<g transform="translate(${120+n*240} 0)"><ellipse cy="330" rx="88" ry="23" fill="none" stroke="#efbc83" stroke-width="4" opacity=".45"/></g>`).join('')}
   <g class="boat" transform="translate(360 0)"><g class="bob">
    <ellipse cy="357" rx="88" ry="12" fill="#171c34" opacity=".6" stroke="none"/>
    <g transform="translate(0 292) scale(.54)">${cat}</g>
    <path d="M-96 303Q-5 328 96 303L66 349Q-4 366-65 349Z" fill="#c75036"/>
    <path d="M-91 310Q0 334 91 310" stroke="#ffca5f" stroke-width="9"/>
    <g transform="translate(0 335) scale(.49)">${star}</g>
   </g></g>
   <g class="luz" transform="translate(120 86)"><circle r="50" fill="#ffcf59" stroke="none" opacity=".33"/>${star}</g>
   <g class="tinta" transform="translate(600 86)">${ink}</g>`;
}
export function gameScene(id){
  if(id==='te')return svg(casa(),'720 275','stage');
  if(id==='rio')return svg(river(),'720 390','stage');
  return svg(cocina(),'720 370','stage');
}

const rice=`<path d="M5 42 21 10q8-11 17 0l17 32q5 14-10 14H15Q0 56 5 42" fill="#fffbed"/>
  <rect x="22" y="37" width="16" height="19" rx="2" fill="#314448"/><path d="M20 26v2m20-2v2"/>`;
const bits={
  A:rice,
  B:'<g transform="rotate(-16 30 30)"><rect x="6" y="12" width="48" height="38" rx="10" fill="#f3aa33"/><path d="M9 29H52" stroke="#ffe59a"/><path d="M19 21q7-4 12 0m-1 18 12 1" stroke="#fff1bc" stroke-width="4"/></g>',
  C:'<path d="M22 30h16v24H22Z" fill="#b9dd73"/><path d="M17 15q13-25 27 0 23 10 5 24-9 5-18-1-14 10-22-1-12-20 8-22" fill="#65ac57"/><path d="M22 19q4-8 9-5" stroke="#bfe37c"/>',
  D:'<circle cx="30" cy="33" r="22" fill="#f0543b"/><path d="M19 7l12 6L46 7l-6 10-9 6-10-6Z" fill="#59a157"/><path d="M16 31l4-5" stroke="#ffba76" stroke-width="6"/>',
  E:'<path d="M31 12Q41-7 48 17q20-1 7 15 11 19-9 15-7 19-17 1-15 17-17-1-18-4-4-19-9-17 10-11Q17 0 31 12Z" fill="#f391ad"/><circle cx="31" cy="31" r="9" fill="#ffdc7f"/>'
};
export const bocadito=id=>svg(bits[id],'60 60','piece-icon',3.3);
export const nombres={A:'Onigiri',B:'Tortilla',C:'Brócoli',D:'Tomate',E:'Rábano'};
const pegatinas={
  gato:`<g transform="translate(95 117) scale(.9)">${cat}</g><g transform="translate(42 146) scale(.72)">${star}</g>`,
  sakura:`<path d="M21 168q42-21 75-88t65-50m-96 94L47 63" stroke="#352236" stroke-width="14"/>
    ${use('sakura',104,73,2.1)}${use('sakura',47,77,1.3)}${use('sakura',139,117,1.46)}${use('glint',73,25)}`,
  grulla:`<path d="M80 119 23 40 95 78l60-61 8 77-41 41Z" fill="#ffba46"/>
    <path d="M8 152 94 82l34 16 24-64 32 42-26-12-9 67-47 20-20-19Z" fill="#fffbdb"/>
    <path d="M88 115 10 88l54 65 64-46-17 36Z" fill="#ffa152"/>
    <path d="M122 136 153 38M95 82l6 59" stroke-width="3"/>${use('glint',47,28)}`,
  fugitiva:`<path d="M99 81Q49 54 46 16l34 17L87 5l20 26 35-21-9 38 29-8-35 42" fill="#64a257"/>
    <rect x="44" y="55" width="105" height="124" rx="44" fill="#ffbd45"/>
    <path d="M52 119l55 58m-35-70 58 57m-64 0 57-61m-34 74 53-51" stroke="#c57631" stroke-width="5"/>
    <path d="M39 79Q98 95 152 77v26Q97 130 39 103Z" fill="#31354f"/>
    <path d="M64 94l16 5m31 0 14-6" stroke="#fff2cd" stroke-width="8"/>
    <path d="M47 80 13 61l7 19-12 17 37-3Z" fill="#ef593b"/>`
};
export const cromo=id=>svg(pegatinas[id],'190 190','pegatina');
export function desfile(){
  const fireworks=rep(4,n=>`<g transform="translate(${78+n*193} ${n%2?108:70})">
    <g class="boom" style="animation-delay:${n*.65}s">${rep(13,i=>`<g transform="rotate(${i*360/13})">
      <path d="M0-29v-29" stroke="${['#ffcc6d','#ffa193','#8affca'][n%3]}"/>
      ${use('glint',0,-72,.6)}</g>`)}</g></g>`);
  return svg(`${sky(720,265)}${moon(535,86,47)}${city(720,298)}${pond(720,306,268)}
    ${fireworks}
    ${rep(18,i=>{
      const j=17-i;
      return `<g class="dragon-tramo" transform="translate(${552-j*23} ${155+Math.sin(j*.47)*39})">
        ${!j?dragon():`<g transform="scale(${1-j*.035})"><path d="M-21-22l-5-27 40 26" fill="#ef6439"/><circle r="30" fill="#5bc099"/><path d="M-29 1Q0 24 30 1Q3 57-29 1" fill="#ffd867" stroke-width="3"/></g>`}
      </g>`
    })}`,'720 306','parade');
}

// El banquete se dibuja en una sola viñeta, también cuando se guarda como postal.
export function postal(platos,etapas){
  const friends=['te','wok','bento'].map((id,i)=>{
    const x=215+i*265;
    const corona=id==='wok'&&etapas.every(Boolean)?`<g transform="translate(0 -61) rotate(-8)">
      <path d="M-32 7-45-36-16-20 0-48 18-21 45-36 32 7Z" fill="#ffcb46"/>
      <path d="M-30-3H30" stroke="#fffacc"/><circle cy="-20" r="7" fill="#ec4c32"/></g>`:'';
    return `<g transform="translate(${x} 379)"><g class="guest" style="--wait:${.3+i*.24}s">
      <path d="M-88 121Q-82 40 0 40T88 121" fill="${colours[id][0]}"/>
      <path d="M-54 50 0 89 47 50" stroke="#ffecd1" stroke-width="16"/>
      <g transform="scale(1.28)">${heads[id]}${corona}</g></g></g>`;
  }).join('');
  const table=platos.map((dish,i)=>`<g transform="translate(${215+i*265} 476)">
    <g class="course" style="--wait:${1.1+i*.16}s">
    <g fill="${['#f39757','#ffbf6a','#fff6cf'][i]}"><ellipse cx="-87" rx="23" ry="17"/><ellipse cx="87" rx="23" ry="17"/></g>
    <ellipse cy="111" rx="111" ry="15" fill="#7b332d" opacity=".6" stroke="none"/>
    <g transform="translate(-110 -24)">${dish}</g></g></g>`).join('');
  return svg(`${sky(960,397)}${moon(644,159,99)}${city(960,370)}${pond(960,535,368)}
    <g class="dinner-long"><g transform="translate(610 175) scale(.91)">
      <path d="M-20 0Q-130-127-238-31T-461-20" stroke-width="55"/>
      <path d="M-20 0Q-130-127-238-31T-461-20" stroke-width="43" stroke="#55c29c"/>
      <path d="M-20 9Q-130-118-238-22T-461-11" stroke-width="12" stroke="#ffce6a"/>
      ${dragon()}</g></g>
    ${[0,1].map(n=>`<g transform="translate(${960*n} 0) scale(${n?-1:1} 1)">
      <path d="M0 0H44V520H0" fill="#ab3932"/><path d="M38 116Q65 87 134 73M54 101 87 43" stroke-width="14"/>
      ${use('sakura',47,100,1.3)}${use('sakura',94,48)}${use('sakura',133,69,1.1)}
      <g transform="translate(81 190)"><g class="farol-vivo">${use('lantern',0,0,1.35)}</g></g>
      ${use('sakura',24,356,1.35)}${use('sakura',58,365)}
    </g>`).join('')}
    ${etapas.map((won,i)=>`<g transform="translate(${158+92*i} ${36+14*Math.sin(i*Math.PI/7)}) scale(.67)">
      <g class="medal" style="--wait:${1.7+.13*i}s">${won?star:use('glint',0,0,1.35)}</g></g>`).join('')}
    ${friends}
    <path d="M0 476H960V633H0Z" fill="#df864a"/><path d="M0 495H960M0 603H960" stroke="#98432f"/>
    <path d="M0 509H960V587H0Z" fill="#b13a39"/>
    ${table}
    <path d="M0 621H960V720H0Z" fill="#fff3cd"/>
    ${use('sakura',67,673,1.4)}${use('sakura',893,673,1.4)}
    <g text-anchor="middle" fill="#291e34" stroke="none" font-weight="bold">
      <text x="480" y="669" font-size="41" font-family="Georgia,serif">El banquete de medianoche</text>
      <text x="480" y="700" font-size="18" letter-spacing="4" font-family="sans-serif" fill="#a43423">IL FORNO DI JAUME · ASIA</text>
    </g>`,'960 720','postcard');
}
