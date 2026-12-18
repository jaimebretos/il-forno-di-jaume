// Trazos del obrador. Los tres objetos de portada comparten escala y contorno.
const sparks='<path d="M37 33v18m-9-9h18m167 41v14m-7-7h14M80 9v8m-4-4h8" stroke-width="3"/><circle cx="200" cy="27" r="3" fill="#422716"/>';
const drawings={
  quaderno:`<g transform="rotate(-9 123 82)">
  <rect x="64" y="24" width="125" height="128" rx="10" fill="#a83720"/>
  <rect x="64" y="18" width="122" height="128" rx="8" fill="#fff1d2"/>
  <path d="M86 139h94m-95 4h71" stroke-width="1.6" stroke="#ad7045"/>
  <path d="M132 134v24l9-7 9 6v-23" fill="#458353"/>
  <rect x="61" y="12" width="125" height="123" rx="8" fill="#d05232"/>
  <rect x="71" y="12" width="9" height="123" fill="#a93422" stroke="none"/>
  <path d="M81 13v120" stroke-width="2"/>
  <rect x="91" y="25" width="82" height="97" rx="6" fill="#fff1cf" stroke-width="2.6"/>
  <path d="M112 39h40m-34 70h28" stroke-width="3"/>
  <circle cx="132" cy="74" r="27" fill="#e89741"/><circle cx="132" cy="74" r="21" fill="#d75329" stroke-width="2"/>
  <g fill="#fff1cc" stroke="none"><circle cx="124" cy="63" r="6"/><circle cx="143" cy="68" r="6"/><circle cx="127" cy="84" r="7"/><circle cx="116" cy="74" r="3"/></g>
  <path d="M127 75q-2-12 9-14 3 12-9 14m9 3q12-1 10 10-12 1-10-10" fill="#498351" stroke-width="2"/>
  <path d="M55 32h14m-14 26h14M55 86h14m-14 26h14" stroke-width="8"/><path d="M55 32h14m-14 26h14M55 86h14m-14 26h14" stroke="#ffca59"/>
  </g><g transform="rotate(26 184 97)">
  <rect x="177" y="44" width="14" height="86" rx="4" fill="#ffc149"/><path d="M177 130l7 19 7-19z" fill="#fff2ca"/>
  <path d="M184 136v9M178 57h12M178 65h12"/><path d="M183 70v53" stroke="#fff1b1" stroke-width="2.6"/></g>`,
  laboratorio:`<path d="M107 48v29l-40 56q-8 15 11 15h97q17 0 8-16l-40-55V48" fill="#fffae8"/>
  <path d="M92 102q17-13 34-4t31-1l24 36q8 13-7 13H78q-17 0-8-13Z" stroke="none" fill="#eb7043"/>
  <path d="M94 97q13-9 30-1t33-1" fill="none" stroke-width="3"/>
  <path d="M117 56v22l-30 47" fill="none" stroke="#fff" stroke-width="6"/>
  <rect x="99" y="41" width="52" height="13" rx="6" fill="#cfe5da"/>
  <path d="M133 68h9m-8 12h10m-3 32h22m-15 12h23m-30 11h37" stroke-width="3"/>
  <g fill="#ffcc5e" stroke-width="2.8"><circle cx="111" cy="120" r="8"/><circle cx="129" cy="108" r="4"/><circle cx="100" cy="135" r="4"/><circle cx="160" cy="16" r="6"/><circle cx="93" cy="27" r="4"/></g>
  <path d="M124 40Q94 38 102 9q28 0 22 31Q126 12 150 20q-6 24-26 20Z" fill="#4a8951"/><path d="M111 20l13 20 15-12" fill="none" stroke-width="2.5"/>
  <g transform="rotate(18 183 100)"><rect x="177" y="50" width="17" height="88" rx="8" fill="#fff9e2"/><path d="M185 92v37" stroke="#478962" stroke-width="10"/><rect x="174" y="46" width="23" height="9" rx="3" fill="#f3b547"/></g>
  <path d="M79 149q-34 12-39-21 25-8 39 21Q58 119 89 114q10 25-10 35" fill="#4d9254"/><path d="M51 134l28 15 5-23" fill="none" stroke-width="2.5"/>`,
  officina:`<path d="M65 136V22h117v114" stroke-width="17" fill="none"/><path d="M65 136V22h117v114" stroke="#6085a4" stroke-width="10" fill="none"/>
  <path d="M65 42h116M65 52h116" stroke-width="5"/><rect x="50" y="35" width="29" height="24" rx="5" fill="#487392"/>
  <rect x="170" y="35" width="25" height="24" rx="5" fill="#487392"/>
  <rect x="100" y="31" width="47" height="34" rx="5" fill="#ffe9bb"/><circle cx="123" cy="48" r="11" fill="#7fa3b3"/>
  <path d="M123 42v12m-5-6h10M113 66l8 13h5l8-13Z" fill="#f5b444"/>
  <path d="M123 80v14h-14" stroke="#c45129" stroke-width="3"/>
  <path d="M94 96l28-11 28 11v28l-28 11-28-11Z" fill="#e38837"/><path d="M94 96l28 11 28-11-28-11Z" fill="#ffdb75"/>
  <path d="M122 107v27m-26-30 25 10 27-10m-52 8 25 10 27-10m-52 8 25 10 27-10" stroke-width="2" fill="none"/>
  <rect x="50" y="133" width="147" height="17" rx="5" fill="#65839a"/><path d="M63 141h18" stroke="#fff2ce"/>
  <circle cx="176" cy="140" r="4" fill="#f8c64d" stroke-width="2"/>
  <path d="M31 80l12-15 11 5-10 15 8 9 15-7-2 14-14 6-16 30q-10 11-16-2l18-34Z" fill="#fff3d6" stroke-width="3.6"/>`
};
export function cover(id){
 return `<svg aria-hidden="true" class="cover" viewBox="0 0 244 166" stroke="#322118" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="122" cy="150" rx="95" ry="7" stroke="none" fill="#40240b" opacity=".14"/>${sparks}${drawings[id]}</svg>`
}

const figures={
 grain:['Sección de un grano de trigo',`<g transform="rotate(28 93 66)"><ellipse cx="93" cy="66" rx="37" ry="60" fill="#dc873a"/><ellipse cx="93" cy="66" rx="30" ry="52" fill="#ffe6aa"/><path d="M80 111Q78 65 102 88Q121 108 80 111" fill="#89ad60"/></g>
 <path d="M134 27h48M96 60h86M76 99h106"/><text x="192" y="32">Salvado</text><text x="192" y="65">Endospermo</text><text x="192" y="104">Germen</text>`],
 alveo:['Dos curvas de presión frente a extensión',`<path d="M32 14V107H291"/><path d="M34 105Q39 -65 144 105Z" fill="#e9a23c70" stroke="#b74025"/><path d="M34 105Q55 3 263 105Z" fill="#77b08b80" stroke="#306541"/><text x="12" y="34">P</text><text x="282" y="123">L</text><text x="149" y="33">Área ∝ W</text>`],
 mesh:['Burbujas de gas retenidas en una red continua',`<g stroke="#975220"><path d="M22 38Q55 115 148 45T300 70M16 86Q63 -16 140 70T302 24M34 110Q100 30 180 89T288 75M46 14Q120 129 222 50T310 75M93 112Q129 -8 265 48"/></g><g fill="#fff3d4"><circle cx="97" cy="59" r="19"/><circle cx="181" cy="37" r="10"/><circle cx="222" cy="84" r="23"/></g><text x="206" y="89">CO₂</text>`]
};
export function diagram(name){
 const [caption,body]=figures[name];
 return `<figure><svg class="diagram" viewBox="0 0 320 132" fill="none" stroke="#492b19" stroke-width="2.4" aria-hidden="true">${body}</svg><figcaption>${caption} · Esquema</figcaption></figure>`
}
const guides=[
 ['Pliega','Relaja','Estira',`<path d="M5 63Q0 24 35 33Q66 6 76 63Z"/><path d="M45 32Q28 40 49 48" fill="none"/>`,`<path d="M4 63Q10 19 35 39Q68 17 74 63Z"/>`,`<path d="M1 22Q39 47 76 22V72Q39 47 1 72Z" fill="#fcebc9"/><path d="M13 44l9-4m-9 13 14-6" stroke="white"/>`],
 ['Corta','Recoge','Sella',`<ellipse cx="38" cy="56" rx="36" ry="15"/><path d="M26 50V16H55V50Z" fill="#abc7ca"/><path d="M25 19h31" stroke-width="9"/>`,`<path d="M4 40Q38 3 72 40L42 68L38 53L32 68Z"/>`,`<path d="M5 64C0 11 76 11 72 64Z"/><path d="M20 53q3-11 10-12" stroke="white" fill="none"/>`],
 ['Presiona','Gira','Abre',`<ellipse cx="39" cy="48" rx="30" ry="24"/><path d="M22 10v32q4 12 10 0V10v27q4 12 10 0V10v29q4 12 10 0V10" fill="#efb17f"/>`,`<ellipse cx="39" cy="48" rx="30" ry="24"/><path d="M27 29Q79 47 32 64l10-11-10 11 13 4" fill="none"/>`,`<ellipse cx="39" cy="50" rx="37" ry="25"/><ellipse cx="39" cy="50" rx="28" ry="17" fill="#fff3ce"/>`],
 ['Piedra','Pulso','Giro',`<path d="M5 64L28 34H74" fill="none" stroke="#be442a" stroke-width="5"/><path d="M6 75h67"/>`,`<path d="M5 35h46l18-24" stroke="#be442a" stroke-width="5" fill="none"/><path d="M6 75h67"/>`,`<ellipse cx="40" cy="54" rx="34" ry="15"/><path d="M13 32Q45 0 69 34l-16-6 16 6-3-15" fill="none"/>`],
 ['Rejilla','Corta','Sirve',`<ellipse cx="40" cy="49" rx="36" ry="12"/><path d="M2 63h76M17 64v9m45-9v9M27 28l4-9m13 9 4-9"/>`,`<circle cx="15" cy="27" r="11"/><circle cx="15" cy="63" r="11"/><path d="M22 34l50 31M22 56l50-31" stroke-width="6"/>`,`<path d="M7 64L41 15Q70 28 72 53Z" fill="#ef973f"/><path d="M40 25q17 6 23 30" fill="none"/><circle cx="37" cy="43" r="7" fill="#c8472b"/>`]
];
export function sequence(index){
 const a=guides[index-1];
 return `<div class="sequence">${a.slice(3).map((drawing,i)=>`<div><svg aria-hidden="true" viewBox="-4 0 88 84" stroke="#472815" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.6" fill="#f3c46b">${drawing}</svg>${a[i]}</div>`).join('')}</div>`
}
