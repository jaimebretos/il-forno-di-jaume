// Gráficos originales compartidos por el inventario, las salas y la fachada.
export function fornoArt(){
 const heart='<path d="M30 43Q9 26 21 22Q27 20 30 26Q33 20 39 22Q51 26 30 43Z" fill="#ed6049" stroke-width="2"/>';
 const eyes='<path d="M22 33v1m16-1v1" stroke-width="4"/><path d="M27 37q3 4 6 0" fill="none" stroke-width="2.5"/>';
 const stripe='<path d="M6 17h48l4 15Q52 42 44 34Q37 42 30 34Q23 42 16 34Q8 42 2 32Z" fill="#fa6654"/><path d="M18 18H26L24 35Q20 38 16 33ZM34 18H42L44 33Q40 38 36 35Z" fill="#fff1d2" stroke="none"/>';
 const pictures={
   grain:'<path d="M20 17 14 6Q22 1 30 7Q38 1 46 6L40 17C47 21 55 38 53 48Q51 56 30 56T7 48C5 38 13 21 20 17Z" fill="#ffdfaa"/><path d="M18 16Q30 19 42 16" stroke="#ad5133" stroke-width="5"/><path d="M30 50V26M30 37 20 30M30 37 40 30M30 46 19 39M30 46 41 39" stroke="#955024" stroke-width="4" fill="none"/>',
   tomato:'<path d="M30 17C-1 4-5 55 30 54C65 55 61 4 30 17Z" fill="#ff6552"/><path d="M30 17 20 6 31 10 42 5 38 14 49 17 35 21 28 26 25 21 13 19Z" fill="#9be58a"/>'+eyes,
   cheese:'<path d="M5 22 37 5Q52 8 55 24V47L5 53Z" fill="#ffc54e"/><path d="M5 22 37 5Q52 8 55 24Z" fill="#fff197"/><path d="M14 30h1m28 10h1M35 16h1M17 44h1" stroke="#de842d" stroke-width="7"/>',
   leaf:'<path d="M12 47C3 23 22 8 50 6Q53 51 12 47" fill="#88d880"/><path d="M6 55 40 18M19 41V26M28 34H39" stroke="#335a47" fill="none"/>',
   peel:'<g transform="rotate(36 30 30)"><rect x="26" y="21" width="8" height="40" rx="4" fill="#ee974e"/><rect x="11" y="2" width="38" height="32" rx="9" fill="#ffd992"/><path d="M20 9v17M28 9v17M36 9v17" stroke="#c27f46"/></g>',
   table:'<path d="M13 25V51M47 25V51" stroke-width="9"/><rect x="3" y="14" width="54" height="18" rx="6" fill="#da8341"/><path d="M16 14H43V38H16Z" fill="#fff0cc"/><path d="M20 21H39M20 29H39M25 17V34M34 17V34" stroke="#f48071"/>',
   chair:'<path d="M13 7V53M46 32V53" stroke-width="9"/><rect x="8" y="5" width="25" height="20" rx="7" fill="#ffa368"/><rect x="8" y="29" width="44" height="13" rx="5" fill="#ef7055"/>',
   bulb:'<path d="M21 43C21 32 10 34 10 21a20 18 0 1 1 40 0C50 34 39 32 39 43Z" fill="#ffe17f"/><path d="M21 42H39V51L30 56 21 51Z" fill="#a5a4ce"/><path d="M18 21q0-9 10-10" stroke="#fff" fill="none"/><path d="M29 40 24 26 30 31 36 26 31 40" fill="none" stroke="#e78b45"/>',
   awning:'<path d="M10 19V50M50 19V50" stroke-width="6"/>'+stripe,
   plateDish:'<circle cx="30" cy="30" r="26" fill="#fff5dc"/><circle cx="30" cy="30" r="19" fill="none" stroke="#619ec9"/>'+heart,
   wood:'<g transform="rotate(-22 30 30)"><rect x="8" y="11" width="43" height="19" rx="9" fill="#b97047"/><rect x="7" y="29" width="46" height="20" rx="9" fill="#de8651"/><circle cx="42" cy="20" r="9" fill="#ffce78"/><circle cx="16" cy="39" r="10" fill="#ffce78"/></g>',
   brick:'<path d="M6 24 37 9 54 19V38L24 52 6 43Z" fill="#e37651"/><path d="M6 24 37 9 54 19 24 33Z" fill="#ffae7a"/><path d="M24 33V52"/>',
   pizza:'<circle cx="30" cy="30" r="26" fill="#ffb365"/><circle cx="30" cy="30" r="20" fill="#ffda77" stroke="#d24735"/><path d="M20 20h1m13 8h1m-13 9h1m16 3h1" stroke="#c23e34" stroke-width="9"/><path d="M29 16q8-11 13 2l-13 1" fill="#71c16f" stroke-width="2"/>',
   oil:'<path d="M24 6H36V18Q46 21 46 31V52H14V31Q14 21 24 18Z" fill="#94d17d"/><path d="M23 7H37" stroke-width="8"/><path d="M14 30H46V45H14Z" fill="#ffe593"/><path d="M27 40Q25 32 36 32Q35 41 27 40Z" fill="#497350" stroke-width="1"/>',
   seal:'<path d="M22 31 13 56 26 52 30 43 40 56 47 53 38 30" fill="#ea4d56"/><circle cx="30" cy="23" r="20" fill="#ffcd5b"/><path d="M22 24l6 6 11-13" stroke-width="5" fill="none"/>',
   letter:'<rect x="4" y="12" width="52" height="37" rx="6" fill="#ffedc5"/><path d="M8 16 30 34 52 16" fill="none"/><circle cx="30" cy="33" r="8" fill="#ff735b"/>',
   star:'<path d="M30 4 38 21 56 23 42 36 46 54 30 46 14 54 18 36 4 23 22 21Z" fill="#ffdb57"/>'+eyes,
   trophy:'<path d="M14 13H4Q3 32 21 32M46 13H56Q57 32 39 32M30 31V49" fill="none" stroke-width="5"/><path d="M12 6H48Q49 38 30 38T12 6ZM17 47H43V55H17Z" fill="#ffcd4c"/><path d="M19 12Q18 23 24 26" stroke="#fff4b8" fill="none"/>',
   bell:'<circle cx="30" cy="30" r="27" fill="#694c80" stroke="#fff0a9"/><circle cx="30" cy="44" r="5" fill="#ffc960"/><path d="M14 40Q19 37 19 25a11 11 0 0 1 22 0Q41 37 46 40Z" fill="#ffd761"/><path d="M30 10v4M23 28q0-6 4-7" stroke="#fff2b0"/>',
   shutter:'<rect x="2" y="1" width="56" height="58" rx="6" fill="#66a5cf"/><path d="M6 11H54M6 24H54M6 37H54M6 50H54" stroke="#335886" stroke-width="5"/><rect x="20" y="24" width="20" height="17" rx="4" fill="#ffd259"/><path d="M24 24v-4a6 6 0 0 1 12 0v4" fill="none"/>',
   portal:'<path d="M3 53V32a27 27 0 0 1 54 0V53Z" fill="#ab7ade"/><path d="M11 53V33a19 19 0 0 1 38 0V53Z" fill="#493267"/><path d="M30 7V13M10 14 16 20M50 14 44 20"/><path class="glimmer" d="M16 40a14 14 0 1 1 20 4q-12 5-12-6q1-8 9-4" fill="none" stroke="#ffd4ff" stroke-width="5"/>'
 };
 return pictures;
}

// La fachada se construye a medida que se completan los encargos.
export function shopScene(completed,stars){
 const done=k=>completed>=k;
 const glass=(x)=>`<rect x="${x}" y="67" width="67" height="53" rx="7" fill="${done(9)?'#ffd991':'#5b536e'}"/><path d="M${x+8} 88l9-10m-5 18 9-10" stroke="#fff" opacity=".37"/>`;
 const light=done(14)?'#ffe3a3':'#f7be8c';
 const sky=done(14)?'#483665':'#785675';
 return `<svg viewBox="0 0 340 164" role="img" aria-label="Tu pizzería. ${Math.min(14,completed)} de 14 encargos. ${stars} estrellas." class="shop">
 <g stroke="#321f31" stroke-linecap="round" stroke-linejoin="round" stroke-width="3">
 <rect x="1" y="1" width="338" height="162" rx="18" fill="${sky}"/>
 <g stroke="none" fill="#ffdc8d"><circle cx="307" cy="32" r="17"/><circle cx="300" cy="26" r="15" fill="${sky}"/>
 ${[20,55,107,132,147,211,235,268,320].map((x,i)=>'<circle cx="'+x+'" cy="'+(8+i*13%32)+'" r="1.8"/>').join('')}</g>
 <path d="M2 122H338V146Q338 162 322 162H18Q2 162 2 146Z" fill="#ac6b65"/>
 <path d="M5 140H335M25 151h17m240 0h16M70 133h48M223 133h34" stroke="#854954"/>
 <rect x="43" y="31" width="254" height="100" rx="8" fill="#eda975"/>
 <path d="M35 41 57 21H283L305 41Z" fill="#bd5c53"/>
 ${glass(59)}${glass(214)}
 <path d="M142 131V85a28 26 0 0 1 56 0V131Z" fill="${done(1)?'#467775':'#593f43'}"/>
 <circle cx="188" cy="107" r="4" fill="#ffd85c"/>
 ${done(2)?'<path d="M66 116V99l6-8h14l4 10v15Z" fill="#fff1c4"/><path d="M69 99h18"/>':''}
 ${done(3)?'<path d="M97 113h1m12 0h1m-7-8h1" stroke="#db4035" stroke-width="11"/>':''}
 ${done(4)?'<circle cx="114" cy="94" r="7" fill="#fff8d9"/>':''}
 ${done(5)?[24,313].map(x=>'<g transform="translate('+x+' 128)"><path d="M0 0Q-25-24-9-33Q3-39 1-15Q3-43 13-27Q19-12 0 0" fill="#79bd79"/><path d="M-12-10H12L8 10H-8Z" fill="#df6955"/></g>').join(''):''}
 ${done(6)?'<path d="M53 128 38 87" stroke-width="5"/><rect x="24" y="71" width="22" height="23" rx="6" transform="rotate(-16 35 82)" fill="#ffcb82"/>':''}
 ${done(8)?'<path d="M58 120v27m0-14h14v14m51-27v27m0-14h-14v14" fill="none" stroke-width="5"/>':''}
 ${done(7)?'<path d="M80 125v23m21-23v23"/><rect x="69" y="121" width="43" height="12" rx="4" fill="#fff0cd"/><path d="M73 127h35" stroke="#ea7057" stroke-dasharray="4 5"/>':''}
 ${done(11)?'<ellipse cx="92" cy="120" rx="12" ry="3" fill="#fff4d8"/>':''}
 ${done(12)?'<path d="M218 135h44m-35-9h29" stroke="#774339" stroke-width="8"/>':''}
 ${done(13)?'<path d="M219 119v-7a28 28 0 0 1 56 0v7Z" fill="#cc6353"/><path d="M228 119v-8a19 19 0 0 1 38 0v8Z" fill="#39273c"/><path d="M246 93Q271 118 247 118Q231 118 236 103L244 109Z" fill="#ffad3d" stroke="none" class="glimmer"/>':''}
 ${done(10)?Array.from({length:14},(_,i)=>'<path d="M'+(44+i*18)+' 40h18v16a9 9 0 0 1-18 0Z" fill="'+(i%2?'#ffe9c2':'#cf5044')+'" stroke-width="1.8"/>').join(''):''}
 ${done(9)?'<path d="M8 29Q170 82 332 29" fill="none"/>'+Array.from({length:13},(_,i)=>'<circle class="glimmer" cx="'+(14+26*i)+'" cy="'+(58-25*((i-6)/6)**2)+'" r="4" stroke-width="2" fill="#ffe174"/>').join(''):''}
 <rect x="103" y="13" width="134" height="30" rx="9" fill="${done(14)?'#b13c34':'#553445'}"/>
 <text x="170" y="33" stroke="none" text-anchor="middle" fill="${light}" font-family="Georgia,serif" font-size="15" font-weight="bold">${done(14)?'Il Forno di Jaume':'Se traspasa'}</text>
 ${done(24)?'<path d="M139 58h62" stroke="#fec560" stroke-width="6"/>':''}
 ${done(34)?'<path d="M139 67h62" stroke="#ffa163" stroke-width="5"/>':''}
 ${done(44)?'<text x="170" y="92" text-anchor="middle" stroke="none" fill="#ffe39b" font-size="17">★★★</text>':''}
 ${done(58)?'<path d="M265 126h22q0 18-11 18t-11-18ZM276 144v6m-7 0h14" fill="#ffda67"/>':''}
 </g></svg>`;
}
