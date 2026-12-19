// Viñetas del cuaderno nuevo. Cada plato cabe en la misma caja de 220 × 166.
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const plate=(color='#71b3a5')=>`<ellipse cx="110" cy="106" rx="98" ry="48" fill="${color}"/>
 <ellipse cx="110" cy="98" rx="98" ry="47" fill="#fff5d5"/><ellipse cx="110" cy="98" rx="84" ry="37" stroke="${color}" stroke-width="3"/>`;
const leaf=`<path d="M0 0Q-16-2-26-26-2-24 0 0 6-24 31-23Q22-4 0 0Z" fill="#789843" stroke-width="3"/>`;
const marks=(n,color)=>repeat(n,i=>`<path d="M${65+i*43%93} ${71+i*17%43}l5 ${i%2?3:-3}" stroke="${color}" stroke-width="4"/>`);
const pastry=`<path d="M-39 6Q-28-30 3-27T37 6Q38 22-4 22T-39 6Z" fill="#fff2c0"/>
  <path d="M-33 10Q-7 22 32 10" stroke="#dc9850" stroke-width="8"/>
  <path d="M-32-3q4-18 17-11-3-13 12-9 12-11 20 4 15-1 14 13M-15-14l-2 10M-3-23v14m20-10 3 12" stroke-width="3.5"/>`;
const gyoza=plate()+repeat(4,i=>`<g transform="translate(${59+i*34} ${i%2?98:73}) rotate(${-32+i*21}) scale(.89)">${pastry}</g>`);
const bao=`<path d="M15 81h190v40q0 33-95 33t-95-33Z" fill="#edac63"/>
  <path d="M18 106q87 45 183 0M48 120v23m111-21v25" stroke="#aa5b32"/>
  <ellipse cx="110" cy="81" rx="95" ry="38" fill="#bd7745"/>`+repeat(2,i=>`
  <g transform="translate(${63+i*79} ${i?81:70}) rotate(${i?10:-12})">
  <path d="M-44 4Q-43 38-2 39T43 4Z" fill="#fff5d3"/>
  <path d="M-47-2q3 27 16 15 13 24 31 5 18 13 32-1 14 1 16-18" fill="#91ba5d"/>
  <path d="M-34-4Q-11 22 34 3" stroke="#863823" stroke-width="12"/>
  <path d="M-45 0q1-48 41-47 41 0 48 45Q7 14-45 0Z" fill="#fff7df"/>
  <path d="M-30-15q5-13 16-15" stroke="#e8c898" stroke-width="5"/></g>`);
const onigiri=`<path d="M32 129Q38 44 185 15Q181 121 32 129Z" fill="#6ba460"/>
 <path d="M20 133 155 43" stroke="#365042"/>
 <path d="M37 99 79 29Q106-7 135 28L185 99Q204 143 154 143H71Q16 142 37 99Z" fill="#fffeed"/>
 <rect x="83" y="95" width="57" height="51" rx="5" fill="#28424a"/>
 <g stroke-width="3.4"><path d="M91 106v24m12-16v20m24-33v22" stroke="#567870"/>
 <path d="M80 49l5-3m18-22 4 3m9 13 4-2m24 19 3 4m-87 30 3 3m91 14 5-2" stroke="#d59e6b"/></g>
 <path d="M82 70v5m54-5v5m-35 2q9 12 16 0" stroke-width="6"/><path d="M70 81h6m65 0h6" stroke="#ff9b84" stroke-width="6"/>`;
function noodles(base,strands,seed){
  return `<path d="M65 136v11q47 12 90 0v-11" fill="#ffe1a3"/>
    <path d="M21 71q9 76 89 76t89-76" fill="${base}"/>
    <path d="M50 109q60 43 120 0" stroke="#ffdc8d" stroke-width="6"/>
    <ellipse cx="110" cy="71" rx="90" ry="32" fill="#ffecd2"/>
    <ellipse cx="110" cy="69" rx="80" ry="23" fill="#723b2a" stroke-width="3"/>
    ${repeat(6,i=>`<g transform="translate(${45+i*21} ${68+Math.sin(i*1.6)*6})">
      <path d="M-4 2q-6-28 15-21t13 26q-8 9-16-4t27-16" stroke="#58332a" stroke-width="10"/>
      <path d="M-4 2q-6-28 15-21t13 26q-8 9-16-4t27-16" stroke="${strands}" stroke-width="5.6"/></g>`)}
    ${repeat(7,i=>`<rect x="${46+i*31%117}" y="${44+i*19%34}" width="19" height="9" rx="2" fill="${['#f97d34','#91b75b','#dc4541'][i%3]}" stroke-width="2.7" transform="rotate(${i%2?28:-36} ${53+i*31%117} ${48+i*19%34})"/>`)}
    ${seed===1?`<path d="M94 61 197 9m-84 56 91-39" stroke-width="7"/>`:seed===2?`<g transform="translate(113 54)">${leaf}</g>`:
    `<path d="M127 33a31 31 0 0 0 57 24Z" fill="#9fc954" stroke-width="3"/><path d="M158 47l-15 9m15-9-1 16m1-16 13 13" stroke="#fdffb8" stroke-width="3"/><path d="M90 41h24v22H90Z" fill="#f3af55" stroke-width="3"/>`}`;
}
const banh=`<g transform="rotate(-16 110 86)">
  <rect x="14" y="70" width="192" height="66" rx="32" fill="#e88e43"/>
  <path d="M22 103h173" stroke="#853a26" stroke-width="25"/>
  ${repeat(6,i=>`<g transform="translate(${32+i*28} 96)">
    <path d="M-16-9Q-19 9 2 6 22 28 20-8" fill="#7cac42"/>
    <path d="M-5-7l10 22" stroke="#ff7836" stroke-width="7"/><path d="M7 3l9 9" stroke="#fff1ba" stroke-width="6"/></g>`)}
  <path d="M12 85Q16 16 91 29l68 4q49 1 47 56Q116 77 12 85Z" fill="#f3a43e"/>
  <path d="M52 72q-2-15 17-29m27 28q-2-15 17-29m25 29q-2-15 17-29" stroke="#ffe199" stroke-width="10"/></g>`;
const okonomi=plate('#d05339')+`<ellipse cx="110" cy="88" rx="80" ry="42" fill="#d98435"/><ellipse cx="110" cy="78" rx="79" ry="41" fill="#864029"/>
  <path d="M60 52q127-3 86 5L49 68q155 1 111 8l-97 7q-25 6 103 7l-69 13" stroke="#fff2c8" stroke-width="6"/>${marks(12,'#8eb847')}`;
const paratha=plate()+repeat(3,i=>`<g transform="translate(${96+i*7} ${102-i*18})">
  <ellipse rx="76" ry="40" fill="#e19542"/><ellipse cy="-6" rx="75" ry="38" fill="#ffce71"/>
  <path d="M-51-20C-103 18 45 41 56-3S-44-32-36-5 34 9 29-8-15-16-11-6" stroke="#b96332" stroke-width="4"/>
  <path d="M-40-26l9-2m39 24h7m23-12 8 5m-73 26 8 3" stroke-width="6" stroke="#8c4629"/></g>`);
const dorayaki=plate('#598280')+repeat(2,i=>`<g transform="translate(${78+i*60} ${77+i*21}) rotate(${i?13:-13})">
  <rect x="-63" y="-3" width="126" height="45" rx="26" fill="#e5973f"/>
  <rect x="-58" y="-14" width="116" height="41" rx="19" fill="#77363d"/>
  <ellipse rx="65" ry="24" fill="#f8b859"/>
  <path d="M-65 0q6-39 65-42T65 0Q0 22-65 0" fill="#bf6536"/>
  <path d="M-40-15q11-10 27-11" stroke="#f59b4e" stroke-width="6"/></g>`);
const mango=plate()+`<path d="M33 95Q26 43 66 40q18-13 29 1 29 1 23 50-42 29-85 4" fill="#fffbe0"/>
  <path d="M47 72h5m21-17 4 3m9 22 4-2m-30 9 4 2" stroke="#754838"/>
  ${repeat(6,i=>`<path d="M0 0q1-63 25-67 17 42-25 67Z" fill="#ffbc27" stroke-width="3" transform="translate(109 117) rotate(${i*15-13})"/>`)}
  <g transform="translate(76 115) scale(.8)">${leaf}</g>`;
const turon=plate('#ffb461')+repeat(3,i=>`<g transform="translate(${80+i*31} 82) rotate(${i*17-53})">
  <rect x="-22" y="-60" width="44" height="121" rx="9" fill="#e89034"/>
  <path d="M-14-36h27m-27 71h27m-24-54 19 8m-19 8 19 8" stroke="#ffda79"/><ellipse cy="54" rx="19" ry="9" fill="#ffe191" stroke-width="3"/></g>`);
const pina=`<g transform="translate(160 66) rotate(25)"><path d="M0 0q-43-20-43-46 26 6 31 22-5-22 4-44 19 14 19 38 15-19 28-17L15 0Z" fill="#73ad59"/></g>
 <path d="M21 82h175q-13 67-85 67T21 82" fill="#f2a538"/>
 <path d="M44 110l30 25m-3-26 35 33m-6-33 33 30m-78-11 19-19m8 31 37-33m7 31 35-33" stroke="#a55522"/>
 <ellipse cx="108" cy="81" rx="89" ry="33" fill="#ffde6e"/><path d="M36 82q0-28 32-30 28-35 59-7 34-7 52 37-74 31-143 0" fill="#fff1b0"/>
 ${marks(7,'#eb662f')}<g transform="translate(99 57)">${leaf}</g>`;
const luna=`<path d="M18 76q20 76 92 76t92-76" fill="#b44343"/><path d="M58 120q56 29 105 0" stroke="#ffce6c"/>
 <ellipse cx="110" cy="76" rx="92" ry="28" fill="#ed9e48"/>
 ${repeat(4,i=>`<circle cx="${54+i*39}" cy="${i%2?72:59}" r="26" fill="#fff7dc"/>`)}
 <circle cx="93" cy="73" r="17" fill="#3c3547"/>`;
export const platos={gyoza,bao,onigiri,yakisoba:noodles('#2d7680','#ffb74f',1),
  japchae:noodles('#485692','#f5d4ac',2),goreng:noodles('#c05538','#df843f',3),
  banh,okonomi,paratha,dorayaki,mango,turon,pina,luna};
