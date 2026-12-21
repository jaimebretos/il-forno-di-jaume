// Las gafas, el tupé y la barba son los del Jaume que visita el calabozo.
import {jaume} from '../secreto/reparto.js';
export const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
export const at=(x,y,k,body,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${k})">${body}</g>`;
export const art=(box,body,css='')=>`<svg aria-hidden="true" focusable="false" class="${css}" viewBox="${box}" stroke="#342031" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">${body}</svg>`;
export const star=`<path fill="#ffe664" d="M0-22 6-7 22-4 10 8 13 23 0 15-14 23-11 7-22-4-7-7Z"/><path d="M-11-2-4-4-1-11" stroke="#fffacc" stroke-width="3"/>`;
export const glint=`<path d="M0-14Q1-2 10 0Q1 2 0 14Q-1 2-10 0Q-1-2 0-14Z" fill="#fff5aa" stroke="none"/>`;
export const pizza=`<circle r="49" fill="#e69a4a" stroke-width="4"/><circle r="41" fill="#ee5437"/>
 <path d="M-38 2Q-13-7-15-34M18-32Q17-10 37-3M-12 37Q0 19 14 35" stroke="#ffa94c" stroke-width="5"/>
 <g fill="#fff0b6" stroke="#c94d26" stroke-width="1.5">${repeat(5,i=>`<ellipse cy="-25" ry="12" rx="10" transform="rotate(${i*72+12})"/>`)}</g>
 <path d="M0 3Q-24 0-13-14Q4-15 0 3Q5-18 17-11Q22 6 0 3Q16 16 3 19Q-8 17 0 3" fill="#41905b" stroke-width="2"/>
 <path d="M-38-22q5-9 13-13m25-9 9 1m19 9 6 6" stroke="#ffe081" stroke-width="4"/>`;

export function maestro(hat=false,academic=false){
  const coat=academic?'#543470':'#296461';
  return art('-15 -66 269 317',`<g stroke-width="6">
    <path d="M36 232q-4-76 42-96h77q45 28 40 96q-82 21-159 0Z" fill="${coat}"/>
    <path d="m70 151 43 77 44-77" fill="#fff4d2"/><path d="m66 154-7 24 20 4-6 14 40 36 42-37-6-12 19-4-6-25" stroke="#f4b859"/>
    <path d="m112 175-23-9 2 27 21-10 22 10 2-27Z" fill="#c6372b" stroke-width="4"/>
    <g class="tutor-head">${jaume}
      ${hat?`<g transform="rotate(9 120 20)"><path d="M51 18q-37-41 9-51 9-37 47-17 24-19 42 5 54-3 28 53l-6 34Q98 31 52 50Z" fill="#fff4d3"/><path d="M57 25q70-11 115-2m-78-7-7-26m48 24 8-29" stroke-width="4"/></g>`:academic?`<g transform="rotate(-9 115 5)"><path fill="#432754" d="M55-8h120v37q-72-23-120 0Z"/><path d="M12-10 116-53 226-11 117 20Z" fill="#553170"/><path stroke="#ffce65" d="M115-16 198-1v58m-7 14 7-17 7 17"/></g>`:''}
    </g>
    <g class="pointer">
      <path d="M46 224 6 85" stroke-width="10"/><path d="M46 224 6 85" stroke="#e9a353" stroke-width="5"/>
      ${at(7,84,.72,star)}
      <path fill="#ffb879" d="M61 206c-10-19-9-24-20-19-36-14-36 29-8 34 14 3 25-2 28-15Z"/>
    </g>
    <g transform="rotate(10 183 197)"><rect x="134" y="156" width="79" height="81" rx="8" fill="#a32b39"/><path d="M149 160v71" stroke="#ffcb67" stroke-width="4"/>
      ${at(181,196,.7,star)}
      <path d="M210 186q-31 13-17 31 20 13 33-11 8-25-16-20Z" fill="#ffbc82"/>
    </g></g>`,'maestro')
}

const leaf=`<path d="M-21 25Q-48-33 32-32Q39 35-21 25Z" fill="#72b553"/><path d="m-31 36 50-54M-9 13l-2-17m9 10 16 2"/>`;
const tomato=`<path d="M0-20C-49-39-45 33 0 32 45 35 50-39 0-20Z" fill="#e94d3b"/><path fill="#66a23a" d="m-3-25-6-13 9 9 14-7-8 10 16 8-16 2-7 11-7-14-16 3Z"/><path stroke="#ffbf8c" stroke-width="5" d="M-23 4q-1-9 6-12"/>`;
const key=`<g transform="rotate(-35)"><path d="M-4-8h10v40h-21V21h11v-6h-8V8h8Z" fill="#ffb530"/><circle cy="-17" r="18" fill="#ffcf4c"/><circle cy="-17" r="7" fill="#c16531"/><path stroke="#fff791" d="M-12-17q0-11 11-12"/></g>`;
const flour=`<path d="M-14-17-24-34l14 3 10-7 8 7 16-2-11 16C29-10 39 15 27 28Q0 39-27 28C-39 15-26-10-14-17Z" fill="#ffd79f"/><path d="M-15-17h30" stroke-width="6"/><path fill="#eea947" d="M0 17V-9Q13 1 0 8Q-17-2 0 16Z"/>`;
const flask=`<g transform="rotate(19)"><path d="M-9-26H9v12q39 32 10 43h-38q-27-13 10-43Z" fill="#cbfbff"/><path d="M-18 0q16-10 36 0 18 23-2 25h-32q-18-4-2-25" stroke="none" fill="#26b7c1"/><circle cy="11" cx="-8" r="4" fill="white" stroke="none"/><rect x="-12" y="-35" width="24" height="12" fill="#c8874a" rx="3"/></g>`;
const clock=`<path d="M-8-25v-12H8v12" fill="#ffe57c"/><circle r="29" fill="#ed9843"/><circle r="23" fill="#fff9cd"/><path d="M0-14V0l10 4" stroke-width="5"/>`;
const rolling=`<g transform="rotate(-28)"><rect x="-39" y="-5" width="78" height="10" rx="4" fill="#c2623d"/><rect x="-25" y="-16" width="50" height="32" fill="#f3b568" rx="7"/><path d="M-20-9h35" stroke="#ffe398" stroke-width="4"/></g>`;
const flame=`<path fill="#44ceed" d="M-7-39Q23-28 15-7l10-6Q46 28 4 33-31 38-27 3-9-20-7-39Z"/><path fill="#fff2a3" d="M4-3q-31 27 0 32 16-4 0-32Z"/>`;
const telescope=`<g transform="rotate(-34)"><path fill="#f0a75c" d="M-33-6h62V6h-62Z"/><rect x="-14" y="-10" width="28" height="20" fill="#df7551"/><rect x="2" y="-15" width="30" height="30" rx="4" fill="#ffcc5d"/><ellipse cx="30" rx="7" ry="15" fill="#5cdbeb"/></g>`;
const feather=`<path fill="#ffed90" d="M-21 18Q-30-31 34-38l-8 28-14 5 7 3q-8 22-40 20Z"/><path d="M-35 33 18-21M-8 6l1-13M1-4l11-1"/>`;
export const dough=(tint='#ffe3a2',happy=false)=>`<path d="M-31 21C-47 8-24-29 0-28 25-28 43 9 31 21 21 31-20 31-31 21Z" fill="${tint}"/><path stroke-width="5" d="${happy?'M-18 1q5-10 10 0M8 1q5-10 10 0':'M-12-3v5M12-3v5'}"/><path d="M-4 9q5 6 10 0"/><path d="M-23 7h3m40 0h3" stroke="#ea8664" stroke-width="5"/>`;
export const props=[key,tomato,flour,flask,dough(),clock,rolling,leaf,flame,telescope,feather];
export const charm=i=>art('-43 -43 86 86',props[i],'charm');

// Coordenadas expresadas en el sistema del mapa, para conservar el objeto
// junto al dibujo aunque cambie la proporción de la pantalla.
export const clues=[
 ['La llave del ático','Entre los limones del rincón inferior derecho hay algo que no crece en un árbol.','Es la llave de mi buhardilla. Si oyes música al subir, es que las masas ya están ensayando.',[1148,438],[562,578]],
 ['El tomate de gala','Entre las casas de la izquierda se asoma un tomate de gala.','Este tomate llegó de punta en blanco a mi primera clase. Acabó en la pizarra dibujando círculos.',[143,178],[61,258]],
 ['El saco que silba','Busca entre el trigo y los edificios de la izquierda.','El viento de este saco se cuela entre los costales y afina las notas graves.',[161,195],[48,278]],
 ['La tinta de la fuente','En el lado derecho del acueducto, cerca del agua, se esconde un frasco.','Una gota basta para que una receta escrita en el margen se convierta en una canción.',[846,184],[553,286]],
 ['La masa dormilona','Entre las hojas del jardín, a la izquierda, alguien se ha echado la siesta.','Esta pequeña creció tanto durante el ensayo que se quedó con el taburete de Jaume.',[128,181],[51,237]],
 ['El reloj sin prisa','Hay un reloj de bolsillo entre los engranajes de la izquierda.','La aguja se detiene cuando la miras. Aprovecha para dejar descansar las manos.',[171,153],[92,189]],
 ['El rodillo travieso','Busca el rodillo donde termina la mesa, en la esquina inferior izquierda.','Lo jubilé de la mesa de pizzas. Ahora marca el compás de la orquesta.',[52,512],[54,703]],
 ['La hoja cantora','Una hoja del mercado se esconde en la parte alta de la despensa, a la derecha.','Es la única albahaca que da un do de pecho cuando llueve.',[853,91],[535,186]],
 ['La brasa errante','Una llama azul baila cerca de los hornos de la derecha.','Esta brasa azul solo calienta la tetera en las noches de examen.',[1069,167],[566,255]],
 ['La lente de Galileo','Busca una segunda lente entre las estrellas, a la izquierda.','Apunta al cielo y verás once notas escritas en las estrellas.',[387,107],[85,187]],
 ['La pluma de la luna','Se ha quedado flotando al lado de la luna del colegio.','En el reverso de la última receta dice que los mejores maestros dejan sitio en la mesa.',[777,61],[384,136]]
];
export const names=['Pomodoro','Basilico','Farina','Viola'];
export const tones=[392,494,587,784];
export const singers=['#ff9b7a','#b2da82','#ffdd8e','#d1b3f1'];
export const hints=[
 'Las primeras notas de mi recetario están en la terraza. Busca algo dorado entre los limones.',
 'Para reconocer una pizza, empieza por su silueta y fíjate después en el borde y la base.',
 'Si dos sacos ponen 00, aún te falta mirar el valor W antes de decidir qué harina usar.',
 'Antes de calcular el agua de la jarra, cuenta la que ya aporta el prefermento.',
 'Marca la altura inicial en el tarro. Si las paredes son rectas, comparar el crecimiento será mucho más fácil.',
 'Empieza por la hora a la que quieres servir y recorre el reloj hacia atrás.',
 'Si el disco se encoge al soltarlo, déjalo descansar un poco antes de seguir abriendo.',
 'Prueba a pesar el queso antes y después de escurrirlo. Ahí tienes parte de la explicación de ese charco.',
 'Observa la base y la corona por separado. ¿Cuál de las dos llega antes al color que buscas?',
 'Cambia una sola cosa por ensayo y apunta qué esperas que pase antes de empezar.',
 'Antes de firmar la receta, comprueba que puedes repetirla una noche con todas las mesas llenas.'
];

export function loft(){
  const jars=repeat(6,i=>at(28+i*43,156-i%2*4,.42,props[[3,1,2,6,3,7][i]]));
  return art('0 0 640 258',`
    <rect width="640" height="258" fill="#47253d"/>
    <path d="M0 0H640V75L320-16 0 75Z" fill="#25182e"/>
    <path d="M-5 89 307-12m338 101L333-12M45 75v181M595 75v181M0 195h640" stroke="#291828" stroke-width="24"/>
    <path d="M-5 86 307-15m338 101L333-15M45 75v181M595 75v181M0 192h640" stroke="#8e4a3e" stroke-width="14"/>
    ${[132,508].map(x=>at(x,0,1,`
      <path d="M-65 182V97a65 65 0 0 1 130 0V182Z" fill="#c98147" stroke-width="6"/>
      <path d="M-54 174V99a54 54 0 0 1 108 0V174Z" fill="#405289"/>
      <circle cx="23" cy="79" r="13" stroke="none" fill="#ffefae"/>
      ${repeat(8,i=>at(i*41%83-39,61+i*31%73,.23+i%4*.11,glint))}
      <path d="M-54 135l25-14 40 14 43-32v71H-54Z" fill="#27294b"/>
      <path d="M-53 103H53M0 46v123" stroke="#9e5534" stroke-width="6"/>
      <path d="M-69 174H69v10H-69Z" fill="#a45b3a"/>
    `)).join('')}
    ${at(0,8,1,jars)}${at(367,8,1,jars)}
    ${[40,600].map(x=>at(x,18,1,`<path d="M0-20V53"/><g class="bulb"><circle cy="72" r="39" fill="#ffb143" stroke="none" opacity=".21"/><path d="m-20 62 20-21 20 21-4 30h-32Z" fill="#ffbc5c"/><path d="m0 65 7 11-7 12-6-12Z" stroke="none" fill="#fffada"/></g>`)).join('')}
    <path d="M0 221Q320 195 640 221V270H0Z" fill="#9f5835"/>
    <path d="M0 226Q320 206 640 226" stroke="#d59452" stroke-width="5"/>`,'loft')
}

export function singer(i){
  const badges=[props[1],props[7],star,props[10]];
  return art('-48 -62 96 104',`<ellipse cy="28" rx="36" ry="7" stroke="none" fill="#2c142b" opacity=".35"/>
    <g class="singer-body">${dough(singers[i])}${at(0,-29,.5,badges[i],-12)}</g>`,'singer')
}

export function newPhrase(previous=[],rand=Math.random){
  const phrase=previous.slice();
  while(phrase.length<Math.max(3,previous.length+1)){
    const choices=[0,1,2,3].filter(x=>x!==phrase.at(-1));
    phrase.push(choices[Math.floor(rand()*choices.length)])
  }
  return phrase
}
