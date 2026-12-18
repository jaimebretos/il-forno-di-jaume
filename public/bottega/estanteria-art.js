// La sala se dibuja alrededor de los 600 puntos centrales. Las dos alas
// quedan fuera del encuadre en móvil y nunca reducen el tamaño de los tomos.
const repeat = (n, paint) => Array.from({length:n}, (_,i)=>paint(i)).join('');
const star = '<path d="M0-12Q1-1 9 0Q1 1 0 12Q-1 1-9 0Q-1-1 0-12Z"/>';
const night = `
<g transform="translate(-231 10)" stroke="#1b121c" stroke-width="6" stroke-linejoin="round">
  <path d="M-12 242V87a100 100 0 0 1 200 0v155Z" fill="#795048"/>
  <path d="M-10 181h198M-10 123h198M-11 69l198 0M14 18l143 140M88-11v95M162 18 21 160" fill="none" stroke="#432932"/>
  <defs>
    <clipPath id="lib-window"><path d="M6 235V87a82 82 0 0 1 164 0v148Z"/></clipPath>
    <linearGradient id="lib-sky" x2="0" y2="1"><stop stop-color="#29233f"/><stop offset="1" stop-color="#a56674"/></linearGradient>
  </defs>
  <g clip-path="url(#lib-window)" stroke="none">
    <path fill="url(#lib-sky)" d="M0 0h180v240H0z"/>
    ${repeat(27,i=>`<circle cx="${(i*53)%161}" cy="${(i*31)%153}" r="${i%3*.45+.7}" fill="#ffefc3"/>`)}
    <circle cx="55" cy="69" r="44" opacity=".09" fill="#ffda8b"/>
    <path d="M66 37A33 33 0 1 0 84 89 34 34 0 0 1 66 37" fill="#fff2b0"/>
    <g fill="#ffe89b"><g transform="translate(128 79) scale(.8)">${star}</g><g transform="translate(28 126) scale(.55)">${star}</g></g>
    <path d="M0 171q53-49 140-16l42-27v110H0Z" fill="#563950"/>
    <g stroke="#271b2c" stroke-width="4">
      <path d="M108 205v-91h27v91m-32-91 19-28 19 28Z" fill="#ae6351"/>
      <path d="M117 134v-8a5 5 0 0 1 10 0v8Z" fill="#ffda86"/>
      <path d="M0 179l24-21 35 17 20-6 28 17 51-22 20 17v60H0Z" fill="#392436"/>
      <path d="M35 225q-11-97-20-106Q4 127 4 225m157 2q8-101-4-95-19 25-16 95" fill="#1e1a2b"/>
    </g>
    <path fill="#ffc567" d="M46 187h6v10h-6zm15 0h6v10h-6zm52 12h8v9h-8z"/>
    <path d="M88 0v242M0 143h179" stroke="#271924" stroke-width="10"/>
  </g>
  <path d="M6 235V87a82 82 0 0 1 164 0v148Z" fill="none"/>
  <rect x="-24" y="230" width="224" height="22" rx="6" fill="#804737"/>
  <path d="M-12 237h200" stroke="#cf8251" stroke-width="4"/>
</g>`;

function stack(x,y,scale) {
  return `<g transform="translate(${x} ${y}) scale(${scale})" stroke="#20131d" stroke-width="5">
  ${['#43837c','#d79038','#685185'].map((color,i)=>`<g transform="translate(${[0,12,-5][i]} ${-i*25})">
    <rect x="0" y="-25" width="129" height="26" rx="7" fill="${color}"/>
    <path d="M${i===1?2:23}-20h103v15H${i===1?2:23}Z" fill="#efd29e" stroke-width="3"/>
    <path d="M33-13h56m8 0h12" stroke="#b37a54" stroke-width="2"/>
  </g>`).join('')}</g>`;
}

const portrait = `
<g transform="translate(672 42) rotate(7 80 78)" stroke="#20121c" stroke-linejoin="round" stroke-width="5">
  <path d="M10 22 79-19 155 22" fill="none"/><circle cx="79" cy="-19" r="6" fill="#cc945c"/>
  <path d="M0 4h160l5 146-17 1 7 11-71 6-7-10-5 10-74 1 5-66 9-7-10-4Z" fill="#e1ae6d"/>
  <path d="M10 13h139v138H10z" fill="#f3cb8b" stroke="#9e613d" stroke-width="2"/>
  <text x="80" y="40" fill="#74352a" stroke="none" font-family="Georgia,serif" text-anchor="middle" font-weight="bold" font-size="21">SE BUSCA</text>
  <g transform="translate(79 97) rotate(-9)" stroke-width="4">
    <path d="M-7-18q-19-9-24-24l20 9 4-18 10 15 15-10-6 18 18-3-19 17Z" fill="#548254"/>
    <rect x="-24" y="-22" width="48" height="56" rx="22" fill="#f2a733"/>
    <path d="m-18 0 8 7 7-7m8 0 6 6 8-7m-32 19 8 5 9-6" fill="none" stroke="#ba5c25" stroke-width="3"/>
    <path d="M-30-10h59M-22-9q7 25 20 0m4 0q9 25 20 0" fill="#301821"/>
    <path d="M-5 12q8 6 14-1" fill="none"/>
  </g>
  <path d="M27 141h105" stroke="#9e613d" stroke-width="3"/>
</g>`;

const plant = `
<g transform="translate(96 105)" stroke="#20131c" stroke-width="4" stroke-linejoin="round">
  <path d="M-27-40l7 42h40l7-42" fill="#c45c36"/>
  <path d="M-17-34l4 24" stroke="#ff9a57" stroke-linecap="round"/>
  <rect x="-32" y="-48" width="64" height="14" rx="5" fill="#e88347"/>
  <path d="M0-49q-8-43-48-23 13 31 48 23Zm1-3q-35-27-9-49 31 18 9 49Zm4 4q6-39 45-36-2 33-45 36Z" fill="#719747"/>
  <path d="M0-46q-40-18-47 27 33-1 47-27Zm3-3q36-29 48 14-33 10-48-14Z" fill="#a3bd56"/>
</g>`;

const cat = `
<g transform="translate(465 106)" stroke="#1d141c" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
  <g class="lib-tail"><path d="M60-10q49 16 43 60t-29 21" fill="none" stroke-width="23"/>
  <path d="M60-10q49 16 43 60t-29 21" fill="none" stroke="#d87937" stroke-width="14"/>
  <path d="M93 25l12-3m-9 20 13-1M86 72l-6-5" stroke="#8d422b" stroke-width="7"/></g>
  <g class="lib-nap">
    <path d="M-32-9Q-41-57 14-64 70-76 86-25 96 4 61 2H-23Z" fill="#ec8a3c"/>
    <path d="M11-62 16-43 22-63M39-61 37-41 50-57" fill="#9c472b" stroke="#9c472b" stroke-width="3"/>
    <path d="M-13 0q15-36 50-12Q57 3 27 2Z" fill="#ffd89a"/>
    <path d="M-79-35l3-40 24 17q14-5 31 0L2-77 3-33q10 35-41 34-51 1-41-36Z" fill="#ffa74a"/>
    <path d="m-70-61 12 9-13 5m65-14-12 10 13 4" fill="#b54f38" stroke="none"/>
    <path d="M-49-58l5 14 7-14m5 1 3 10 6-11" fill="#aa4a28" stroke="none"/>
    <path d="M-69-30q9 9 17-1m27 0q8 9 16-1" fill="none"/>
    <path d="M-62-13q6-13 23-8 21-5 25 10-5 8-25 8t-23-10" fill="#ffdda6" stroke="none"/>
    <path d="m-43-21 4 3 4-3m-4 3q-4 7-9 3m9-3q4 7 9 3m-43-4-17-3m17 10-15 4M-6-18l16-4M-6-12l16 5" fill="none" stroke-width="3.5"/>
  </g>
  <path d="M-78-7q13-8 23 0 8 13-8 14t-15-14Zm57 1q14-11 23-1Q9 7-8 8T-21-6Z" fill="#ffdda6" stroke-width="4"/>
  <text class="lib-zzz" x="30" y="-70" fill="#ffdf96" stroke="none" font-family="Georgia,serif" font-size="23">z</text>
</g>`;

const lamp = `
<g class="lib-swing">
  <path d="M300-36v84" stroke="#170f18" stroke-width="8"/>
  <path d="M249 71h102l173 283H76Z" fill="url(#lib-glow)" pointer-events="none"/>
  <circle cx="300" cy="69" r="21" fill="#ffefac" stroke="#291423" stroke-width="4"/>
  <path d="M239 71q10-27 44-32v-8q17-6 34 0v8q33 5 44 32Z" fill="#ce4528" stroke="#1f131c" stroke-width="6" stroke-linejoin="round"/>
  <path d="M256 62h85m-66-8 13-5" stroke="#ff9963" stroke-width="5" stroke-linecap="round"/>
</g>`;

function cabinet() {
  const brass = (x,y)=>`<circle cx="${x}" cy="${y}" r="5" fill="#edb45f" stroke="#582c23" stroke-width="2"/>`;
  return `<g stroke="#1a101a" stroke-width="6" stroke-linejoin="round">
    <rect x="31" y="115" width="538" height="264" rx="8" fill="#301a20"/>
    ${repeat(8,i=>`<rect x="${44+i*64}" y="132" width="62" height="218" fill="${i%2?'#53302b':'#48272a'}" stroke-width="2" stroke="#34191e"/>`)}
    <path d="M40 132h520v65q-237-83-520 0Z" fill="#29131e" opacity=".5" stroke="none"/>
    ${[20,548].map(x=>`<g transform="translate(${x} 0)">
      <rect y="125" width="32" height="269" rx="5" fill="#8f4931"/>
      <path d="M7 139v189" stroke="#d68046" stroke-width="5"/>
      <path d="M21 168q-7 58-2 92m1 18 1 29" fill="none" stroke-width="3" stroke="#643122"/>
      ${brass(16,151)}${brass(16,320)}
    </g>`).join('')}
    <rect x="6" y="107" width="588" height="28" rx="7" fill="#a65733"/>
    <path d="M15 115h570" stroke="#ec9c55" stroke-width="6" stroke-linecap="round"/>
    <path d="M85 125q98-4 144 0m156 0h126" stroke="#743821" stroke-width="3"/>
    ${brass(31,122)}${brass(569,122)}
    <path d="M16 345 54 329h492l38 16v35H16Z" fill="#a35631"/>
    <rect x="5" y="344" width="590" height="40" rx="8" fill="#81402d"/>
    <path d="M14 351h572" stroke="#d98545" stroke-width="6" stroke-linecap="round"/>
    ${brass(27,365)}${brass(573,365)}
    ${repeat(7,i=>`<path d="M${64+i*70} 366h${30+i%3*6}" stroke="#572a24" stroke-width="3"/>`)}
  </g>`;
}

const emblems = [
  '<path d="M-11 0v-8a11 11 0 0 1 22 0v8"/><rect x="-16" y="-2" width="32" height="25" rx="5" fill="#ffc34c"/><path d="M0 7v7" stroke="#71202c" stroke-width="6"/>',
  '<path d="M0-22v44M0-12q-10-6 0-13 9 10 0 13M0 0q-13-2-12-14Q-2-12 0 0q14-3 12-14Q2-12 0 0M0 14Q-12 12-12 1 0 3 0 14q12-2 12-13Q0 3 0 14"/>',
  '<path d="M0-21Q-30 17 0 19 29 16 0-21Z"/><path d="M-7 4q0 6 6 7"/>',
  '<path d="M-12-10v24q12 4 24 0v-24M-15-16h30v6h-30Zm4 15Q-7-5 0-1t11 0M-5 7h.5M4 5h.5M0-21h.5"/>',
  '<g transform="rotate(39)"><rect x="-8" y="-14" width="16" height="28" rx="3"/><path d="M0-14v-8M0 14v8M-3-7V7"/></g>',
  '<path d="M0-9C-19-20-26 15 0 18 26 15 19-20 0-9ZM0-9l7-10M-13-16 0-9l13-5M-10 1l2-3"/>',
  '<path d="M1-21q-1 12-10 17l-3-5C-29 25 25 31 12-5l-3 3Q10-13 1-21ZM-4 16q-3-7 5-13 6 8 3 13"/>'
];
const covers = [
  ['#ac1f31','#ff4d3e',187], ['#347966','#71b297',125],
  ['#2b6492','#559dcb',139], ['#b56320','#ffb43e',152],
  ['#734578','#b875a5',166], ['#477039','#8fac51',181], ['#28506c','#5a88a5',197]
];
export function spine(n){
  const [leather,edge,h]=covers[n];
  return `<g class="lib-spine" transform="translate(0 ${-h})" stroke="#21131d" stroke-width="5" stroke-linejoin="round">
    <rect x="-33" width="66" height="${h}" rx="9" fill="${leather}"/>
    <path d="M-24 ${h-10}V12q0-4 4-4h39" stroke="${edge}" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M25 5v${h-13}h-48" stroke="#271322" opacity=".28" stroke-width="8" fill="none"/>
    ${[19,h-23].map(y=>`<path d="M-30 ${y}h60" stroke="#562723" stroke-width="10"/><path d="M-30 ${y}h60" stroke="#ffcd69" stroke-width="5"/>`).join('')}
    <g stroke="#ffe0a2" stroke-width="3.3" stroke-linecap="round" fill="none" transform="translate(0 ${Math.round(h*(n===1 ? .345 : .36))}) scale(${n===1 ? .63 : n ? .82 : 1})">${emblems[n]}</g>
    ${n?`<text x="0" y="${h-38}" fill="#fff3cf" stroke="none" font-family="Georgia,serif" text-anchor="middle" font-weight="bold" font-size="40">${n}</text>`:
      `<g transform="translate(0 128)" fill="#ffdb74" stroke="none"><path d="M0-25 20 0 0 25-20 0Z" fill="#74142b" stroke="#ed9c45" stroke-width="3"/>${star}</g>
      <g class="lib-glint" fill="#fff2a1" stroke="none" transform="translate(23 24)">${star}</g>`}
  </g>`;
}

export function room(){
  return `<svg class="lib-art" viewBox="0 0 600 402" aria-hidden="true">
    <defs>
      <linearGradient id="lib-glow" x2="0" y2="1"><stop stop-color="#ffbf48" stop-opacity=".45"/><stop offset="1" stop-color="#ffa945" stop-opacity=".04"/></linearGradient>
      <radialGradient id="lib-aura"><stop stop-color="#ffb445" stop-opacity=".43"/><stop offset="1" stop-color="#ff9e38" stop-opacity="0"/></radialGradient>
    </defs>
    <ellipse cx="300" cy="369" rx="560" ry="33" fill="#100b17" opacity=".48"/>
    ${night}${portrait}
    ${stack(-180,375,1.3)}${stack(-140,278,.86)}
    ${stack(653,376,1.12)}${stack(632,292,1.2)}
    ${cabinet()}${plant}${stack(146,104,.74)}${cat}
    <circle cx="300" cy="85" r="152" fill="url(#lib-aura)"/>
    ${lamp}
    <g stroke="none" fill="#ffdf94" pointer-events="none">${repeat(27,i=>`<circle class="lib-mote" cx="${(17+i*179)%588}" cy="${20+i*43%303}" r="${i%3+1}" style="animation-delay:-${i*.86}s"/>`)}</g>
    <g class="lib-row"></g>
    <g class="lib-pointer" stroke="#361524" stroke-width="4" stroke-linejoin="round" fill="#ffdb65">
      <path d="M0 349l19 21H8v10H-8v-10h-11Z"/>
    </g>
  </svg>`;
}

// Dos hojas y una cubierta independientes, unidas por el lomo central.
export function grimoire(){
  return `<div class="lib-tome" aria-hidden="true">
    <div class="lib-page lib-right"></div>
    <div class="lib-cover">
      <div class="lib-page lib-left"></div>
      <svg viewBox="0 0 180 230" stroke="#361426" stroke-width="5" stroke-linejoin="round">
        <rect x="3" y="12" width="173" height="215" rx="12" fill="#8f1b30"/>
        <rect x="6" y="8" width="164" height="211" rx="10" fill="#ffde9a"/>
        <path d="M29 211h133" stroke="#bc7947" stroke-width="2"/>
        <rect x="3" y="3" width="173" height="202" rx="10" fill="#b72131"/>
        <path d="M19 6v196" stroke="#721935" stroke-width="7"/>
        <path d="M8 16v172" stroke="#f5563f" stroke-width="4"/>
        <path d="M48 18h96q0 15 16 15v142q-16 0-16 15H48q0-15-15-15V33q15 0 15-15Z" stroke="#edaa49" fill="#92192c" stroke-width="3"/>
        <path d="M96 43 146 104 96 165 46 104Z" fill="#68182d" stroke="#f7b752" stroke-width="3"/>
        <g transform="translate(96 104)" stroke="#ffcb64" fill="none" stroke-width="4">
          <circle r="33" stroke-width="2"/><path d="M-19 18Q-32-3-13-16T17-1Q26 7 19 18Z" fill="#e34d2b"/>
          <path d="M-7 1l-5 5m15-13L-1-2m13 7-3 3" stroke="#ffdf96" stroke-linecap="round"/>
        </g>
        <g fill="#ffe18b" stroke="none">${[32,175].map(y=>`<g transform="translate(96 ${y}) scale(.7)">${star}</g>`).join('')}</g>
        <path d="M149 88h28v29h-28q-16-15 0-29Z" fill="#ffd162" stroke-width="3"/><circle cx="155" cy="103" r="4" fill="#72341d" stroke="none"/>
      </svg>
    </div>
    ${repeat(4,i=>`<div class="lib-page lib-flip" style="--delay:${.52+i*.125}s"></div>`)}
    <div class="lib-portal">${repeat(18,i=>`<i style="--angle:${20*i}deg;--delay:${.84+i%5*.08}s"></i>`)}</div>
  </div>`;
}
