// El local se reconstruye desde los récords de la campaña, sin un segundo inventario.
export function localProgress(data, hour=new Date().getHours()){
 const prizes=[
  [15,'Miso, el gato naranja'],[30,'Delantal de chef'],[45,'Vespa roja'],[60,'Fuente de la plaza'],
  [90,'Terraza de lujo'],[120,'Horno de mármol'],[150,'Ayudante jubilado'],[180,'Adornos de oro'],[216,'Final secreto']
 ];
 const styles=[
  ['Suelo','Madera','Baldosas'],['Horno','Volcán','Amalfi'],['Mobiliario','Nogal','Olivo'],
  ['Vinoteca','Roble','Caoba'],['Jardín','Limoneros','Lavanda'],['Terraza','Coral','Menta'],
  ['Vitrina','Tiramisú','Cannoli'],['Cocina','Cobre','Acero'],['Rótulo','Pomodoro','Pesto'],
  ['Estrella','Oro','Plata']
 ];
 const first=['Llave del local','Saco de harina','Tomates San Marzano','Fior di latte','Albahaca','Pala de madera','Primera mesa','Dos sillas','Guirnalda de luces','Toldo a rayas','Vajilla','Leña de olivo','Horno encendido','¡Gran inauguración!'];
 const last=['Sobre de Congelato','Plano oculto','Sello de fábrica','Recetario original','Carta privada','Chimenea secreta','Caja fuerte','Aceite de la casa','Sello de oro','Estatua del guardia','Biblioteca secreta','Retrato del chef','Horno de oro','Copa del Forno'];
 let stars=0,level=0;
 for(let i=0;i<72;i++){
   const score=data.best[i];
   if(!score)continue;
   level=i+1;
   stars+=1+Number(!!score.pie)+Number(!!score.clean);
 }
 const reward=n=>n<=14?'La llave de la libertad':n<=28?first[n-15]:n<=58?
   styles[Math.floor((n-29)/3)][0]+' · '+((n-29)%3+1)+'/3':last[n-59];
 const unlocked=styles.filter((_,i)=>level>=31+3*i).length;
 const name=typeof data.localName==='string'&&data.localName.trim()?Array.from(data.localName.trim()).slice(0,20).join(''):'Il Forno di Jaume';
 return {level,stars,styles,prizes,unlocked,name,reward,alt:i=>i<unlocked&&data.decor?.[i]===1,
   sky:hour<7||hour>=21?'Noche':hour<13?'Mañana':hour<18?'Mediodía':'Atardecer'};
}

// Diorama en perspectiva oblicua. Los elementos reutilizan los personajes del tablero.
export function localScene(model,art){
 const {level:l,stars,sky,alt}=model;
 const night=sky==='Noche',late=sky==='Atardecer',gold=stars>=180?'#ffcd5b':'#814145';
 const [top,bottom]=night?['#28264d','#a86485']:late?['#ac6489','#ffb56f']:sky==='Mañana'?['#82b9d1','#ffdfa0']:['#63b5d8','#fff0b0'];
 const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const piece=(x,y,k,size,style='')=>`<g transform="translate(${x} ${y}) scale(${size/60})"><g class="${style}" stroke-width="3.5">${k==='chef'?chef:art[k]}</g></g>`;
 const prop=(level,body)=>l>=level?`<g data-room="${level}">${body}</g>`:'';
 const slab=(x,y,w,h,fill,rx=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
 const pot=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><g class="hojas"><path d="M0 1Q-32-14-17-23Q-6-24 0-5Q-7-40 6-37Q17-33 9-7Q25-27 30-16Q27-4 0 1Z" fill="#70bb69"/>${l>=43?seq(4,i=>`<circle cx="${-13+i*11}" cy="${-14-i%2*10}" r="5" fill="${alt(4)?'#d5a4ff':'#ffce42'}"/>`):''}</g><path d="M-15-1H18L12 19H-10Z" fill="#eb815d"/>${slab(-17,-5,37,8,'#ffb478')}</g>`;
 const stove=l>=71?'#ffca4c':stars>=120?'#fff1d2':l>=34?(alt(1)?'#6baec0':'#b45351'):'#ee815d';
 const cloth=l>=46?(alt(5)?'#4eb7a2':'#ee8060'):'#dc5450';
 const wood=l>=37?(alt(2)?'#ae9351':'#834843'):'#c17950';
 const note=(x,y,txt)=>`<text x="${x}" y="${y}" font-family="Georgia,serif" text-anchor="middle" fill="#ffe997" font-weight="bold" stroke="none" font-size="16">${txt}</text>`;
 const person=(x,y,c)=>`<g transform="translate(${x} ${y})" class="cliente"><ellipse cy="12" rx="14" ry="15" fill="${c}"/><circle cy="-2" r="15" fill="#ffc48b"/><path d="M-15-5Q-25-24-5-21Q16-30 15-6Q1-8-7-13Z" fill="#653343"/><path d="M-5-3v2m11-2v2m-9 5q3 3 6 0" fill="none"/></g>`;
 const cat=`<path d="M-5 4Q-32-7-32 11Q-34 24-9 20Q-2 17 10 18" fill="#ef9347"/><path d="M-15 6L-16-13L-5-7H4L16-13L15 6Q14 23 0 20Q-16 20-15 6Z" fill="#ffb965"/><path d="M-9 5q3 3 5 0m7 0q3 3 6 0m-10 5h2M-25 16q-19 0-15-13" fill="none"/>`;
 const chef=stars>=30?art.hero.replace('#fff1d2','#75cfc0').replace('#ef5340','#ffe783'):art.hero;
 const patio=stars>=90?'<path d="M52 233L129 198L286 244L214 282Z" fill="#ca5d51"/><path d="M65 233L130 204L271 244L213 276Z" stroke="#ffe2aa" fill="none" stroke-dasharray="4 5"/>':'';
 const nameColor=l>=55?(alt(8)?'#24634a':'#ae3937'):'#703547';
 return `<svg class="barrio" viewBox="0 0 400 316" role="img" aria-label="Tu local · ${sky}" xmlns="http://www.w3.org/2000/svg">
 <defs>
  <linearGradient id="tarde" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>
  <pattern id="baldosa" width="38" height="19" patternUnits="userSpaceOnUse"><path fill="${alt(0)?'#70a6ac':'#df9069'}" d="M0 9.5L19 0 38 9.5 19 19Z"/></pattern>
 </defs>
 <rect width="400" height="316" fill="url(#tarde)"/>
 <circle cx="337" cy="40" r="22" fill="#ffea99"/>
 ${night?'<circle cx="327" cy="33" r="19" fill="#403456"/>'+seq(22,i=>`<circle cx="${8+i*107%382}" cy="${8+i*37%78}" r="1.6" fill="#ffeaa1"/>`):'<path d="M15 47q0-12 16-10Q42 11 61 34Q82 32 84 47Z" fill="#fff" opacity=".76"/>'}
 ${seq(10,i=>`<g transform="translate(${i*44-12} ${78+i*29%49})"><rect width="43" height="130" fill="${night?'#564066':i%2?'#db8474':'#c17266'}"/><path d="M-4 1L20-18L46 1Z" fill="#7b4858"/>${seq(4,j=>slab(5+22*(j%2),11+22*Math.floor(j/2),9,15,night?'#fdd184':'#8c5056'))}</g>`)}
 <path d="M0 178L400 173V316H0Z" fill="${night?'#744864':'#cc816b'}"/>
 <path d="M0 259L135 316M10 222L239 316M264 316L400 256M205 316L400 230" stroke="#3b2448" opacity=".24" stroke-width="2"/>
 <g stroke="#392032" stroke-linejoin="round" stroke-linecap="round" stroke-width="3">
 <path d="M19 219L200 144L381 219V233L200 306L19 233Z" fill="#86443d"/>
 <path d="M19 219L200 144L381 219L200 293Z" fill="${l>=31?'#ffe2b7':'#ce8764'}"/>
 <path d="M19 219L200 144L381 219L200 293Z" fill="url(#baldosa)" opacity="${l>=31?1:.45}"/>
 <g class="taller">
 <path d="M19 77L200 17V146L19 219Z" fill="${l>=15?'#f4b77a':'#ae8170'}"/>
 <path d="M200 17L381 77V219L200 146Z" fill="${l>=15?'#dd885a':'#966562'}"/>
 <path d="M25 206L200 135L375 206" fill="none" stroke="#8c4642" stroke-width="8"/>
 <path d="M17 79L200 16L383 79" fill="none" stroke="#392032" stroke-width="17"/>
 <path d="M17 79L200 16L383 79" fill="none" stroke="${gold}" stroke-width="11"/>
 <path d="M29 118l18-6m94-22 26-9m-19 18 11-4m178 7 28 11m-34 11 17 6m-123-46 17 6" stroke="#864543" stroke-width="6" opacity=".48"/>
 <g transform="translate(52 94) skewY(-18)">
 ${slab(0,0,74,60,'#a75842',12)}${slab(6,5,62,47,night?'#504572':'#87c6db',8)}
 <path d="M37 4V53M5 26H69" stroke="#70363d" stroke-width="5"/>
 <g class="inspector" transform="translate(12 7) scale(.8)">${art.cop}</g>
 ${prop(24,seq(6,i=>`<path d="M${12*i}-4h12l4 16q-6 10-12 0l-4-16Z" fill="${i%2?cloth:'#ffefbc'}" stroke-width="1.8"/>`))}
 </g>
 ${prop(16,`<g transform="translate(50 158) skewY(-19)">${slab(0,0,115,41,l>=52?(alt(7)?'#8daab5':'#c56e48'):wood)}${slab(-4,-6,122,12,'#ffe0ae')}<path d="M52 9V37m-15-18h5m21 0h5" fill="none"/></g>${piece(53,115,'grain',45)}`)}
 ${prop(17,piece(91,113,'tomato',27)+piece(105,101,'tomato',29))}
 ${prop(18,piece(127,94,'cheese',29))}
 ${prop(19,pot(33,183,.76))}
 ${prop(20,piece(332,122,'peel',55))}
 ${prop(29,piece(149,122,'book',28))}
 ${prop(40,`<g transform="translate(143 68) skewY(-13)">${slab(0,0,40,31,alt(3)?'#793948':'#a85e42')+piece(-1,4,'oil',26)+piece(15,4,'oil',26)}</g>`)}
 ${prop(49,`<g transform="translate(100 152) skewY(-18)">${slab(0,0,54,26,'#afdae2')}${seq(3,i=>slab(4+16*i,alt(6)?13:8,13,alt(6)?11:17,alt(6)?'#ffefbc':'#b15f47'))}</g>`)}
 ${prop(59,piece(226,95,'letter',21))}
 ${prop(60,piece(250,91,'book',21))}
 ${prop(61,piece(277,91,'seal',22))}
 ${prop(62,piece(301,93,'book',23))}
 ${prop(63,piece(326,98,'letter',19))}
 ${prop(64,slab(345,56,17,34,'#835159')+slab(341,51,25,10,'#ca785a'))}
 ${prop(65,piece(215,122,'shutter',28))}
 ${prop(66,piece(140,113,'oil',27))}
 ${prop(67,piece(168,97,'seal',21))}
 ${prop(68,`<g transform="translate(353 189) scale(.6)" fill="#ffce55">${art.cop.replace(/fill="#[a-f0-9]{6}"/g,'fill="#ffcc59"')}</g>`)}
 ${prop(69,seq(5,i=>slab(6+i*10,143-i%2*7,10,27,i%2?'#ab4344':'#52836f')))}
 ${prop(70,slab(189,93,33,35,'#fecd75')+piece(192,99,'hero',26))}
 <g transform="translate(240 102) skewY(16)">
 <path d="M0 62V35a44 40 0 0 1 88 0V62Z" fill="${l>=27?stove:'#935955'}"/>
 <path d="M12 61V39a32 31 0 0 1 64 0V61Z" fill="#4a2534"/>
 <path d="M45-3V8M15 6L22 15M75 6L68 15M2 32H11M77 32H86" stroke="#754342"/>
 ${prop(27,`<g class="fiamma"><path d="M25 57Q15 45 31 31L33 41Q45 32 42 13Q58 22 56 39L64 32Q76 51 59 59Z" fill="#ff7740"/><path d="M34 57Q31 50 46 36Q49 45 55 49L52 57" fill="#ffec70" stroke="none"/></g><ellipse class="horneada" cx="44" cy="57" rx="23" ry="5" fill="#ffad41"/>`)}
 ${slab(-4,61,97,11,l<34?'#ffd392':alt(1)?'#6baec0':'#b45351')}
 </g>
 ${prop(26,piece(281,187,'wood',38))}
 ${prop(43,pot(363,173,.7)+pot(24,217,.68))}
 ${prop(23,`<path d="M17 74Q200 107 383 74" fill="none" stroke-width="2"/>${seq(15,i=>`<circle class="guirnalda" style="animation-delay:-${i*.12}s" cx="${18+i*26}" cy="${93-(i-7)**2*.34}" r="5" fill="#ffec80" stroke-width="2"/>`)}`)}
 ${slab(106,25,188,42,nameColor,12)}
 <text x="200" y="52" text-anchor="middle" font-family="Georgia,serif" font-size="18" font-weight="bold" stroke="none" fill="#fff0cb" class="nombre-local"></text>
 ${prop(58,piece(184,5,'star',30).replace('#ffdb57',alt(9)?'#e0f0ff':'#ffdb57'))}
 ${prop(72,piece(74,20,'trophy',38))}
 ${patio}
 ${prop(21,`<g transform="translate(116 224)"><path d="M-19 4v26m39-26v26M-20 23H21" stroke="${wood}" stroke-width="7"/><ellipse rx="39" ry="16" fill="${cloth}"/><path d="M-22-12L0 15M-6-14L17 13M11-14L29 7" stroke="#fff1d1" stroke-width="6"/></g>`)}
 ${prop(22,slab(56,206,25,35,wood)+slab(147,226,25,35,wood))}
 ${prop(25,'<ellipse cx="116" cy="222" rx="17" ry="7" fill="#ffefd9"/>')}
 ${prop(28,person(75,197,'#75bf9c')+person(157,212,'#ffc752'))}
 ${prop(46,pot(41,237,.7)+pot(239,264,.7))}
 ${stars>=60?'<path d="M250 237q6 29 32 30q31-3 32-30Z" fill="#628bab"/><ellipse cx="282" cy="237" rx="32" ry="10" fill="#80dfeb"/><path d="M282 243q-2-42-15-22m15 17q2-36 17-17" stroke="#a8f3ff" fill="none" stroke-width="5"/>':''}
 ${stars>=150?piece(202,225,'cop',45,'hojas'):''}
 ${stars>=45?`<g transform="translate(15 264)"><circle cx="12" cy="20" r="11" fill="#645264"/><circle cx="65" cy="20" r="11" fill="#645264"/><path d="M0 15Q0-8 30 0L42 11H51L51-18L61-18L69 13Q49 27 0 15Z" fill="#f45343"/><path d="M10-3H29M51-18L45-25H60" fill="none" stroke-width="6"/><circle cx="62" cy="-14" r="6" fill="#ffe092"/></g>`:''}
 ${stars>=15?`<g transform="translate(338 222)"><g class="miso">${cat}</g></g>`:''}
 <g class="visita">${person(178,229,'#89bfff')}</g>
 <g transform="translate(177 152)"><g class="cocinero">${piece(0,0,'chef',58)}${l>=28?piece(38,-12,'pizza',28,'masa-aire'):''}</g></g>
 <g class="polvo">${seq(8,i=>`<circle cx="${57+i*9}" cy="${117+i%3*12}" r="${8+i%4}" fill="white" stroke="none"/>`)}</g>
 ${piece(330,102,'bell',29)}
 <path d="M319 276l9-15l7 16Z" fill="#ffd753"/><path d="M324 262l-2-6 6 4 5-6 1 8" fill="#84c964"/>
 </g>
 ${l===14?`<g class="persiana">${slab(31,83,338,142,'#836476',14)}${seq(7,i=>`<path d="M39 ${96+i*19}H360" stroke="#614359"/>`)}${slab(128,133,144,43,'#6a3740')+note(200,160,'Se traspasa')+piece(177,181,'key',46)}</g>`:''}
 </g>
 ${l===14?`<g class="camino">${piece(165,239,'hero',65)}${piece(215,256,'key',34)}</g>`:''}</svg>`;
}
