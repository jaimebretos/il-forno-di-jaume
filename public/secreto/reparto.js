// Cada aparición combina dos sorteos. Las claves de la URL solo seleccionan
// elementos conocidos, nunca se incorporan al SVG ni al enlace del juego.
export const elenco={
  poligato:['PoliGato','¡Era para el postre!','Eso se lo cuentas a la Nonna.'],
  jaume:['Inspector Jaume','¡Es una receta nueva!','Ni con 48 horas de fermentación.'],
  nonna:['Nonna Concetta','¡Solo era una rodajita!','¡Y solo son dos días, tesoro!'],
  bruno:['Agente Bruno','¡Si ni siquiera huele!','Mi nariz dice lo contrario.']
};
export const rutas=['pasillo','vicolo','ascensor'];
export function elegir(ultimo={},fijar=[],azar=Math.random){
  const [actor,via]=fijar;
  function otro(lista,previo){
    const disponibles=lista.filter(x=>x!==previo);
    return disponibles[Math.floor(azar()*disponibles.length)];
  }
  const ruta=rutas.includes(via)?via:otro(rutas,ultimo.ruta);
  // Jaume es el cameo excepcional de la cárcel. En las pruebas se puede fijar.
  let guardia;
  if(Object.hasOwn(elenco,actor))guardia=actor;
  else if(ultimo.guardia!=='jaume' && azar()<1/200)guardia='jaume';
  else guardia=otro(['poligato','nonna','bruno'],ultimo.guardia);
  return {ruta,guardia};
}
export function sorteo(fijar){
  const key='ifj_ultima_detencion';
  let ultimo;
  try{ultimo=JSON.parse(sessionStorage.getItem(key))}catch{}
  const toma=elegir(ultimo||{},fijar);
  try{sessionStorage.setItem(key,JSON.stringify(toma))}catch{}
  return toma;
}

// PoliGato, articulado a partir de gato.svg.
const officer=`<g fill="#edac71" stroke="#291828" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
 <ellipse cx="124" cy="197" rx="90" ry="10" fill="#341b38" stroke="none" opacity=".3"/>
 <path class="tail" d="M75 181Q8 198 19 135Q27 116 38 134Q29 164 72 157" />
 <path d="M67 189V140Q112 103 162 140L177 191Z" fill="#5084cf"/>
 <path d="M97 142L115 171L133 142" fill="#f9f2d5"/><path d="M108 153L114 164L109 180L117 187L125 180L118 164L124 153" fill="#30456b" stroke-width="3"/>
 <path class="paw1" d="M65 193Q75 169 99 185L98 197H65Z"/><path class="paw2" d="M137 197V186Q160 168 171 193V197Z"/>
 <g class="head"> <path d="M46 81L38 30Q39 16 53 24L94 57H134L177 24Q191 17 190 34L184 81C219 176 7 176 46 81Z"/>
 <path d="M54 61L51 39L75 58M177 61L179 39L156 58" fill="#f78886" stroke-width="3"/>
 <path d="M103 80L88 86M127 79L143 83" fill="none"/>
 <g class="eyes"> <path d="M87 95v6m54-6v6" stroke-width="11"/><path d="M86 94h.2M140 94h.2" stroke="#fff" stroke-width="4"/></g>
 <path d="M67 110h9m77 0h9" stroke="#ff8378" stroke-width="8"/>
 <ellipse cx="114" cy="121" rx="36" ry="18" stroke="none" fill="#fff0d4"/>
 <path d="M109 111h10l-5 5ZM102 122q7 6 12-5 4 11 12 5M52 105l-20-4m21 14-18 6m143-16 20-5m-21 14 19 5" fill="none" stroke-width="4"/>
 <g class="cap"> <g transform="rotate(-7 113 46)">
  <path d="M67 56L50 34Q115-14 176 34L158 56Z" fill="#6ba6ee"/>
  <path d="M66 54Q110 47 159 54Q151 81 66 64Z" fill="#364061"/>
  <path d="M99 24L113 18L127 24Q128 43 113 47Q98 43 99 24Z" fill="#ffcd57" stroke-width="4"/>
 </g></g></g>
 <g class="push"> <path d="M69 145Q23 158 18 178Q18 197 38 189L72 170" fill="#6295d9"/>
 <path d="M26 166C-3 171 6 201 29 194Q49 189 26 166"/></g>
 <g class="badge"> <path d="M148 167L193 145L207 174L165 189" fill="#6399e9"/>
 <g transform="rotate(12 197 146)">
  <rect x="170" y="115" width="56" height="67" rx="7" fill="#713e44"/>
  <path d="M198 124L206 137L219 140L209 151L210 166L198 159L184 166L186 151L176 140L191 137Z" fill="#ffcf4b" stroke-width="4"/>
  <path d="M223 145q17 4 7 23q-4 9-13 9q-12-3-7-13Z"/>
 </g></g>
</g>`;

// Mismos puntos de giro que PoliGato. El pelo de Jaume sigue los mechones
// de la ficha de personaje de Il Forno. Las gafas se mueven al frenar.
export const jaume=`
<g class="head">
 <g fill="#f3a268"><ellipse cx="46" cy="106" rx="14" ry="17"/><ellipse cx="182" cy="106" rx="14" ry="17"/></g>
 <rect x="49" y="33" width="130" height="131" rx="56" fill="#ffbc82"/>
 <path d="M50 104Q65 147 114 147T178 102Q181 163 114 164Q49 164 50 104Z" fill="#4a2822"/>
 <g class="quiff" fill="#502a21">
  <path d="M51 92Q22 77 41 59Q10 26 42 13Q41 38 62 32Q39 0 80-9Q76 18 98 21Q91-25 139-16Q108 4 120 23Q148-9 174 20Q150 20 149 36Q193 26 189 67L165 63Q144 44 131 68Q113 71 106 54Q79 32 51 92Z"/>
  <path d="M101 25Q91-16 132-14Q114 1 117 26Q119 40 127 48Q103 41 101 25" stroke="none" fill="#874933"/>
  <path d="M62 32Q67 44 83 44M41 59Q49 48 59 51M120 23Q124 39 135 49M149 36Q140 39 134 50" fill="none" stroke-width="4"/>
 </g>
 <path d="M70 62l22 10m40 0 22-10" stroke-width="7"/>
 <path d="M62 116h9m83 0h9" stroke="#ef7c5d" stroke-width="12"/>
 <g class="specs">
  <path d="M50 95h12m48-2h10m46 2h12"/>
  <g fill="#fff3d4"><circle cx="87" cy="96" r="24"/><circle cx="142" cy="96" r="24"/></g>
  <g class="eyes"><path d="M80 93v7m55-7v7" stroke-width="13"/><path d="M78 91h.1m55 0h.1" stroke="white" stroke-width="4"/></g>
 </g>
 <path d="M113 115Q88 118 81 129Q99 132 114 126Q127 133 146 129Q139 118 113 115" fill="#25181b" stroke-width="3"/>
 <ellipse cx="113" cy="110" rx="16" ry="11" fill="#f99a53" stroke-width="5"/>
 <path d="M104 136q10 3 19-1" fill="none" stroke-width="4"/>
 <path d="M108 144h13l-6 10Z" fill="#24151a" stroke="none"/>
</g>`;
const nonna=`
<g class="head">
 <g class="bun"><ellipse cx="125" cy="22" rx="39" ry="34" fill="#fff7df"/>
  <path d="M102 7q28 25 35-5m-13 25q20 2 28-14" fill="none" stroke="#dfbea9" stroke-width="5"/>
  <rect x="81" y="26" width="81" height="18" rx="9" fill="#cd3d35"/>
 </g>
 <ellipse cx="114" cy="86" rx="83" ry="59" fill="#fff6e3"/>
 <circle cx="45" cy="115" r="14"/><circle cx="183" cy="115" r="14"/>
 <circle cx="45" cy="133" r="8" fill="#ffcd56" stroke-width="4"/><circle cx="183" cy="133" r="8" fill="#ffcd56" stroke-width="4"/>
 <path d="M113 46Q96 78 49 81Q35 149 114 154Q190 151 178 79Q135 78 113 46Z"/>
 <path d="M74 83l19 5m40 0 17-5" stroke-width="6"/>
 <g class="eyes" stroke-width="10"><path d="M82 97v3m55-3v3"/></g>
 <path d="M65 122h8m79 0h9" stroke="#f27f6f" stroke-width="14"/>
 <g stroke-width="4" fill="none"><path d="M46 96l18 11m36 3q10-6 21 0m35-6 24-9"/>
  <ellipse cx="83" cy="111" rx="19" ry="11" fill="#fff3da" fill-opacity=".72"/>
  <ellipse cx="139" cy="111" rx="19" ry="11" fill="#fff3da" fill-opacity=".72"/>
  <path d="M103 119q9 6 16 0M99 133q10 10 23 0" />
 </g>
</g>`;
const bruno=`
<path class="tail" d="M72 182Q16 196 23 145Q49 165 73 154Z" fill="#bb6738"/>
<g class="head" fill="#cb723b">
 <path class="ear1" d="M83 47Q28 25 21 92Q15 144 47 140Q82 127 83 47Z" fill="#673432"/>
 <path class="ear2" d="M148 44Q206 26 211 93Q215 143 185 139Q149 130 148 44Z" fill="#673432"/>
 <rect x="50" y="34" width="128" height="116" rx="46"/>
 <path d="M105 51Q111 86 82 110Q62 142 114 143Q150 114 132 95Q117 87 124 55Z" fill="#ffeacb" stroke="none"/>
 <path d="M68 74l18 4m45 0 18-6"/>
 <g class="eyes"><path d="M80 92v4m54-4v4" stroke-width="12"/><path d="M78 90h.1m54 0h.1" stroke="#fff" stroke-width="4"/></g>
 <path d="M111 134q6 41 27 15l-4-20Z" fill="#ff8581" stroke-width="4"/>
 <g class="nose">
  <path d="M109 111Q66 90 61 125Q64 149 106 139Q160 156 152 119Q146 97 109 111Z" fill="#ffeacd"/>
  <path d="M87 111c0-14 40-15 40 0q-19 35-40 0" fill="#33232b" stroke-width="4"/>
  <path d="M96 109l9-2" stroke="#99726b" stroke-width="4"/>
  <path d="M78 125h1m55 0h1m-51 7h1m42 0h1" stroke="#814d40" stroke-width="4"/>
 </g>
 <g class="cap" transform="rotate(5 114 46)">
  <path d="M51 43Q53 12 116 5Q179 9 177 50L55 52Z" fill="#347988"/>
  <path d="M53 41L32 51Q71 68 171 52Z" fill="#24374c"/>
  <path d="M82 21l17-5 15 7q-4 18-18 17-12-2-14-19Z" fill="#ffcf4e" stroke-width="4"/>
 </g>
</g>`;
const star='<path d="M0-15 5-6 15-4 8 4 9 15 0 10-10 15-8 4-16-4-5-6Z" fill="#ffd362" stroke-width="3"/>';
const spoon=`<path d="M197 174v-54" stroke-width="18"/><path d="M197 174v-54" stroke="#c57f46" stroke-width="9"/><ellipse cx="197" cy="102" rx="25" ry="32" fill="#db9956"/><g transform="translate(197 102)">${star}</g>`;
const shield=`<path d="M167 113l30-12 30 12v28q0 26-30 38-30-13-30-38Z" fill="#e1a34d"/>
 <path d="M175 119l22-9 22 9v20q0 18-22 30-22-12-22-30Z" fill="#ab3930" stroke-width="3"/>
 <g transform="translate(197 137)">${star}</g>`;
export function dibujo(id){
  if(id==='poligato')return officer;
  const [head,coat,collar,skin]={
    jaume:[jaume,'#bf4129','#568142','#ffbc82'],
    nonna:[nonna,'#764c80','#fcf0d7','#ffbd86'],
    bruno:[bruno,'#357d8d','#ce4335','#eaa55a']
  }[id];
  return `<g stroke="#28161d" stroke-width="6" fill="${skin}" stroke-linecap="round" stroke-linejoin="round">
    <ellipse cx="120" cy="197" rx="90" ry="10" stroke="none" fill="#251229" opacity=".36"/>
    <path d="M61 189Q53 131 115 131Q176 131 170 191Z" fill="${coat}"/>
    <path d="M71 141l44 32 42-32Z" fill="${collar}"/>
    <path d="M113 163l-16 13 13 6 8-16 12 13 7-11-18-6" fill="${collar}" stroke-width="4"/>
    <path class="paw1" fill="#483034" d="M61 198v-6q10-19 39-7v13Z"/>
    <path class="paw2" fill="#483034" d="M132 198v-10q18-17 42 6v4Z"/>
    ${head}
    <g class="push"><path d="M69 145Q23 158 18 178Q18 197 38 189L72 170" fill="${coat}"/>
      <path d="M26 166C-3 171 6 201 29 194Q49 189 26 166"/></g>
    <g class="badge"><path d="M156 167L193 145L207 174L167 185" fill="${coat}"/>
      <g transform="rotate(10 197 146)">${id==='nonna'?spoon:shield}
        <path d="M210 146q23 3 11 23q-6 10-20 8q-12-4-7-19Z"/>
      </g></g>
  </g>`;
}
export function gestos(id,move){
  if(id==='jaume'){
    move('.quiff',114,52,[580,0,-6,9],[900,0,3,-3],[1120,0,0],[3470,0,0],[3700,0,-6,9],[3920,0,0]);
    move('.specs',114,93,[850,0,0],[1070,0,8,-3],[1280,0,0],[3510,0,0],[3690,0,-5,2],[3890,0,4,-3],[4020,0,0]);
  }
  if(id==='nonna')move('.bun',114,33,[570,0,0,-24],[950,0,0,13],[1200,0,0],[3320,0,0],[3650,0,-9,24],[3930,0,0]);
  if(id==='bruno'){
    move('.nose',110,112,[1020,0,0],[1160,-6,-5,0,1.12],[1260,0,0],[1360,-6,-4,0,1.12],[1450,0,0]);
    for(const dir of [-1,1])move(dir<0?'.ear1':'.ear2',dir<0?64:163,54,
      [590,0,0,-50*dir],[1060,0,0,10*dir],[1280,0,0],[2230,0,0,-23*dir],[2780,0,0],[3680,0,0,-48*dir],[4020,0,0]);
  }
}
