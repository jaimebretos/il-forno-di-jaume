import {start,rivers,ropes,balance,flow,count,solved,move} from './farol-reglas.js';
'use strict';
const story=[{"hint":["Mira el papel cuando mueves el farol.","¿Qué podría llevar las gafas de Jaume por él?","Cuelga la capa y lleva la luz al extremo izquierdo."],"line":"Neko · «Si el de la pared se queda, ¿podemos irnos nosotros?»","goal":"Deja a alguien en la celda sin dejar a nadie dentro."},{"hint":["Compara los nudos de las anillas con las tablas.","La tabla central ya estaba bien. Puede girar dos veces.","Desde el inicio, usa la izquierda y la derecha. Si probaste otras, vuelve a pulsarlas para deshacer."],"line":"Neko · «Yo podría saltar. Tu bigote, en cambio…»","goal":"Que las tres tablas queden horizontales al mismo tiempo."},{"hint":["Cada marca añade el mismo peso.","Las cestas pueden contener cantidades diferentes de pan.","Pon el de tres solo y junta el de una con el de dos al otro lado."],"line":"PoliGato · «Puedo aligerar esa cesta. Es un servicio público.»","goal":"Reparte todo el desayuno sin inclinar la balanza."},{"hint":["Empieza por la salida, arriba a la derecha.","Solo un dibujo del último rollo llega allí. Necesita agua abajo.","Primer rollo de medio a alto, segundo de alto a bajo, tercero de bajo a alto."],"line":"Jaume · «Conque eras tú quien se bebía la tinta de las recetas.»","goal":"Dale de beber a la grulla sin levantar el pincel."},{"hint":["¿A quién contará el guardia cuando os hayáis ido?","La sombra de un objeto no camina detrás de ti.","Enciende capa, capucha y casco. Apaga la luz del grupo y toca la campana."],"line":"PoliGato · «Por primera vez en mi carrera, me he dado permiso para fugarme.»","goal":"Salid los tres y dejad tres sombras después de salir."}],names=["La celda sin preso","El paso de Neko","La cocina de nubes","El río de la grulla","El último recuento"],cast={"jaume":"\n<g class=\"head\">\n <g fill=\"#f3a268\"><ellipse cx=\"46\" cy=\"106\" rx=\"14\" ry=\"17\"/><ellipse cx=\"182\" cy=\"106\" rx=\"14\" ry=\"17\"/></g>\n <rect x=\"49\" y=\"33\" width=\"130\" height=\"131\" rx=\"56\" fill=\"#ffbc82\"/>\n <path d=\"M50 104Q65 147 114 147T178 102Q181 163 114 164Q49 164 50 104Z\" fill=\"#4a2822\"/>\n <g class=\"quiff\" fill=\"#502a21\">\n  <path d=\"M51 92Q22 77 41 59Q10 26 42 13Q41 38 62 32Q39 0 80-9Q76 18 98 21Q91-25 139-16Q108 4 120 23Q148-9 174 20Q150 20 149 36Q193 26 189 67L165 63Q144 44 131 68Q113 71 106 54Q79 32 51 92Z\"/>\n  <path d=\"M101 25Q91-16 132-14Q114 1 117 26Q119 40 127 48Q103 41 101 25\" stroke=\"none\" fill=\"#874933\"/>\n  <path d=\"M62 32Q67 44 83 44M41 59Q49 48 59 51M120 23Q124 39 135 49M149 36Q140 39 134 50\" fill=\"none\" stroke-width=\"4\"/>\n </g>\n <path d=\"M70 62l22 10m40 0 22-10\" stroke-width=\"7\"/>\n <path d=\"M62 116h9m83 0h9\" stroke=\"#ef7c5d\" stroke-width=\"12\"/>\n <g class=\"specs\">\n  <path d=\"M50 95h12m48-2h10m46 2h12\"/>\n  <g fill=\"#fff3d4\"><circle cx=\"87\" cy=\"96\" r=\"24\"/><circle cx=\"142\" cy=\"96\" r=\"24\"/></g>\n  <g class=\"eyes\"><path d=\"M80 93v7m55-7v7\" stroke-width=\"13\"/><path d=\"M78 91h.1m55 0h.1\" stroke=\"white\" stroke-width=\"4\"/></g>\n </g>\n <path d=\"M113 115Q88 118 81 129Q99 132 114 126Q127 133 146 129Q139 118 113 115\" fill=\"#25181b\" stroke-width=\"3\"/>\n <ellipse cx=\"113\" cy=\"110\" rx=\"16\" ry=\"11\" fill=\"#f99a53\" stroke-width=\"5\"/>\n <path d=\"M104 136q10 3 19-1\" fill=\"none\" stroke-width=\"4\"/>\n <path d=\"M108 144h13l-6 10Z\" fill=\"#24151a\" stroke=\"none\"/>\n</g>","neko":"\n <ellipse id=\"cat-shadow\" rx=\"109\" ry=\"15\" opacity=\".49\" fill=\"#1a1431\" stroke=\"none\"/>\n <g id=\"cat-tail\"><path d=\"M-35-17Q-108 0-110-56t-31-24\" stroke-width=\"27\"/><path d=\"M-35-17Q-108 0-110-56t-31-24\" stroke=\"#ec8a40\" stroke-width=\"17\"/><path d=\"M-116-49l13-3m-9 24 14-7m-1 23 10-10\" stroke=\"#9e4124\" stroke-width=\"7\"/></g>\n <path id=\"scarf\" d=\"M52-65Q87-112 139-92L113-80 136-58Q83-80 66-41Z\" fill=\"#e2362a\"/>\n <path d=\"M-50-5Q-69-81-6-85T51-5Z\" fill=\"#35354e\"/>\n <path d=\"M-34-57L15-20 41-53\" fill=\"#262438\"/><path d=\"M-49-33H51V-16H-49Z\" fill=\"#c54834\"/>\n <path d=\"M-48-16Q-75-16-64 1H-14V-16ZM41-16Q63-16 62 1H15V-16Z\" fill=\"#29304c\"/>\n <g id=\"cat-head\">\n <path d=\"M-75-123l-2-58q0-12 10-8l44 23q23-7 46 0l44-23q10-4 10 8l-2 58c34 101-184 101-150 0Z\" fill=\"#303352\"/>\n <path d=\"M-64-147l-1-24 26 15m103 9 1-24-26 15\" fill=\"#f79583\"/>\n <path d=\"M-70-106Q-78-135-38-137H38Q78-135 70-106Q67-70 0-70T-70-106\" fill=\"#ffa54d\"/>\n <path d=\"M-69-136Q0-157 69-136L75-154Q-4-175-75-154Z\" fill=\"#ef472e\"/>\n <path d=\"M-17-140l-1-21h36l-1 21Z\" fill=\"#ffcb5b\" stroke-width=\"4\"/><path d=\"M0-157l7 7-7 6-7-6Z\" fill=\"#b23e30\" stroke-width=\"2\"/>\n <g id=\"ninja-eyes\"><g fill=\"#fff6dc\" stroke-width=\"4\"><circle cx=\"-31\" cy=\"-106\" r=\"20\"/><circle cx=\"31\" cy=\"-106\" r=\"20\"/></g>\n <circle cx=\"-27\" cy=\"-107\" r=\"10\" fill=\"#271c2a\"/><circle cx=\"35\" cy=\"-107\" r=\"10\" fill=\"#271c2a\"/>\n <path d=\"M-30-112h1m61 0h1\" stroke=\"#fff\" stroke-width=\"6\"/></g>\n <path d=\"M-58-93h9m98 0h9\" stroke=\"#e76746\" stroke-width=\"8\"/>\n <path d=\"M-6-92l6 4 6-4m-6 5q-5 10-14 2m14 2q5 8 14-2M-56-99l-30-5m30 14-24 6M56-99l30-5m-30 14 24 6\" stroke-width=\"4\"/>\n <path d=\"M-64-71Q0-52 64-71l-4 16Q3-29-57-55Z\" fill=\"#e23b31\"/></g>\n <g id=\"paw\"><path d=\"M-38-53q-35 2-38 35 12 13 40-12\" fill=\"#343a59\"/><circle cx=\"-67\" cy=\"-22\" r=\"16\" fill=\"#ffcd88\"/></g>\n <g id=\"toss\"><path d=\"M40-50q32 36 42-9l-21-12-18 17\" fill=\"#353753\"/><circle cx=\"74\" cy=\"-67\" r=\"16\" fill=\"#ffcd88\"/></g>\n <g id=\"star\" transform=\"translate(85 -82)\">\n  <path d=\"M0-32Q3-6 32 0 7 5 0 32-6 5-32 0-4-5 0-32Z\" fill=\"#ffcb52\" stroke-width=\"4\"/><circle r=\"5\" fill=\"#f86e3c\" stroke-width=\"3\"/></g>","long":"<g stroke-width=\"5\"><path d=\"M-44-44Q-85-96-59-116l13 42 18-24-1 48M17-55Q-11-112 13-123l7 42 20-20-2 53\" fill=\"#ffc860\"/>\n    <path d=\"M-40 50q-68 5-81-32l32-2-42-34 46-1-32-55 59 16Q12-91 46-42L80 8 45 50Z\" fill=\"#e4462d\"/>\n    <path d=\"M-45 30Q-73 11-56-26l-31-23q26-9 53 1Q29-72 49-22L90-16Q110 33 64 43Q-3 74-45 30Z\" fill=\"#53c2a0\"/>\n    <path d=\"M-28 26Q-1 1 47 13L95 6 86 31Q34 74-28 43Z\" fill=\"#ffda77\"/>\n    <ellipse cx=\"65\" cy=\"-3\" rx=\"42\" ry=\"22\" fill=\"#88d594\"/>\n    <path d=\"M78-8v5M54-8v5M15 31q42 9 66-6\" stroke-width=\"6\"/>\n    <circle cx=\"1\" cy=\"-19\" r=\"23\" fill=\"#fffaf0\"/><circle cx=\"6\" cy=\"-16\" r=\"12\" fill=\"#2b2034\"/>\n    <circle cx=\"10\" cy=\"-22\" r=\"5\" stroke=\"none\" fill=\"white\"/>\n    <path d=\"M-21-46Q-5-62 26-35\" stroke-width=\"11\" stroke=\"#ffcb42\"/>\n    <path d=\"M40 11Q-29 70-89 16t-91 1M71 10q56 47 77-13\" stroke=\"#ffda65\" stroke-width=\"6\"/>\n   </g>","poli":"<g fill=\"#edac71\" stroke=\"#291828\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n <ellipse cx=\"124\" cy=\"197\" rx=\"90\" ry=\"10\" fill=\"#341b38\" stroke=\"none\" opacity=\".3\"/>\n <path class=\"tail\" d=\"M75 181Q8 198 19 135Q27 116 38 134Q29 164 72 157\" />\n <path d=\"M67 189V140Q112 103 162 140L177 191Z\" fill=\"#5084cf\"/>\n <path d=\"M97 142L115 171L133 142\" fill=\"#f9f2d5\"/><path d=\"M108 153L114 164L109 180L117 187L125 180L118 164L124 153\" fill=\"#30456b\" stroke-width=\"3\"/>\n <path class=\"paw1\" d=\"M65 193Q75 169 99 185L98 197H65Z\"/><path class=\"paw2\" d=\"M137 197V186Q160 168 171 193V197Z\"/>\n <g class=\"head\"> <path d=\"M46 81L38 30Q39 16 53 24L94 57H134L177 24Q191 17 190 34L184 81C219 176 7 176 46 81Z\"/>\n <path d=\"M54 61L51 39L75 58M177 61L179 39L156 58\" fill=\"#f78886\" stroke-width=\"3\"/>\n <path d=\"M103 80L88 86M127 79L143 83\" fill=\"none\"/>\n <g class=\"eyes\"> <path d=\"M87 95v6m54-6v6\" stroke-width=\"11\"/><path d=\"M86 94h.2M140 94h.2\" stroke=\"#fff\" stroke-width=\"4\"/></g>\n <path d=\"M67 110h9m77 0h9\" stroke=\"#ff8378\" stroke-width=\"8\"/>\n <ellipse cx=\"114\" cy=\"121\" rx=\"36\" ry=\"18\" stroke=\"none\" fill=\"#fff0d4\"/>\n <path d=\"M109 111h10l-5 5ZM102 122q7 6 12-5 4 11 12 5M52 105l-20-4m21 14-18 6m143-16 20-5m-21 14 19 5\" fill=\"none\" stroke-width=\"4\"/>\n <g class=\"cap\"> <g transform=\"rotate(-7 113 46)\">\n  <path d=\"M67 56L50 34Q115-14 176 34L158 56Z\" fill=\"#6ba6ee\"/>\n  <path d=\"M66 54Q110 47 159 54Q151 81 66 64Z\" fill=\"#364061\"/>\n  <path d=\"M99 24L113 18L127 24Q128 43 113 47Q98 43 99 24Z\" fill=\"#ffcd57\" stroke-width=\"4\"/>\n </g></g></g>\n <g class=\"push\"> <path d=\"M69 145Q23 158 18 178Q18 197 38 189L72 170\" fill=\"#6295d9\"/>\n <path d=\"M26 166C-3 171 6 201 29 194Q49 189 26 166\"/></g>\n <g class=\"badge\"> <path d=\"M148 167L193 145L207 174L165 189\" fill=\"#6399e9\"/>\n <g transform=\"rotate(12 197 146)\">\n  <rect x=\"170\" y=\"115\" width=\"56\" height=\"67\" rx=\"7\" fill=\"#713e44\"/>\n  <path d=\"M198 124L206 137L219 140L209 151L210 166L198 159L184 166L186 151L176 140L191 137Z\" fill=\"#ffcf4b\" stroke-width=\"4\"/>\n  <path d=\"M223 145q17 4 7 23q-4 9-13 9q-12-3-7-13Z\"/>\n </g></g>\n</g>"};


const $=q=>document.querySelector(q),each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const g=(x,y,k,inside,rot=0)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})">${inside}</g>`;
const rect=(x,y,w,h,fill,r=0,a="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${r}" ${a}/>`;
const txt=(x,y,t,size=21,fill='#ffedb9')=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${fill}" font-weight="850" font-size="${size}">${t}</text>`;
const dot=(x,y,r,f,attrs='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${attrs}/>`;
const d=(path,c,w=3,f="none",a="")=>`<path d="${path}" fill="${f}" stroke="${c}" stroke-width="${w}" ${a}/>`;
const ink="#2b1d32",gold="#ffcb64",white="#fff3d6",jade="#2b8070",navy="#211f40";
const hit=(k,child)=>`<g class="hot" data-key="${k}">${child}</g>`;
const obj=(name,transform,content)=>`<g data-part="${name}" transform="${transform}">${content}</g>`;
const defs=`<defs>
${Object.entries({
  sky:['#120f34','#483a73','#ed8573'],forest:['#fdb872','#90c39f','#1f6159'],paper:['#cc6f36','#ffe5a7','#eeaa63'],floor:['#8f4036','#642639','#2b1a34'],cedar:['#9c4931','#542632','#341f31'],silk:['#d8492b','#a7282a','#681a2f'],ocean:['#152448','#366489','#7ebdac'],bamboo:['#fbdb88','#cf773a','#99482f']
}).map(([name,v])=>`<linearGradient id="${name}" x1="0" x2="0" y1="0" y2="1">${v.map((c,i)=>`<stop offset="${i/2}" stop-color="${c}"/>`).join('')}</linearGradient>`).join('')}
<radialGradient id="aura"><stop stop-color="#ffe39a" stop-opacity=".85"/><stop offset="1" stop-color="#ff9139" stop-opacity="0"/></radialGradient>
<radialGradient id="cloud"><stop stop-color="#fff5dc"/><stop offset=".7" stop-color="#fff8ef" stop-opacity=".91"/><stop offset="1" stop-color="#f8efde" stop-opacity="0"/></radialGradient>
<radialGradient id="sun"><stop stop-color="#fffdca"/><stop offset=".65" stop-color="#ffb03d"/><stop offset="1" stop-color="#e14325"/></radialGradient>
<pattern id="grid" width="57" height="43" patternUnits="userSpaceOnUse"><path d="M57 0H0V43" fill="none" stroke="#923836" opacity=".29" stroke-width="4"/></pattern>
<pattern id="waves" width="84" height="40" patternUnits="userSpaceOnUse"><path d="M0 39Q42 -35 84 39M9 39Q42 -18 75 39M18 39Q42 1 66 39M27 39Q42 16 57 39" stroke="#e6ac58" fill="none" stroke-width="2" opacity=".32"/></pattern>
</defs>`;
const star=(x,y,k,c=gold)=>g(x,y,k,d('M0-15Q2-2 14 0Q2 2 0 15Q-2 2-14 0Q-2-2 0-15',c,1,c));
const glow=(x,y,k)=>dot(x,y,k,'url(#aura)');
const flower=(x,y,k,c="#ff9e95")=>g(x,y,k,each(5,i=>g(0,0,1,d("M0 0Q-14-14-4-18L0-15L4-18Q14-14 0 0","#61253e",1,c),i*72))+dot(0,0,4,"#ffe078"),x%90);
function branch(x,y,k){return g(x,y,k,d('M-30-10Q62 67 178 79L246 110 185 70 230 37 148 67 93 47 153 17 75 42 17-28Z','#31172e',4,'#432035')+each(31,i=>flower((i*71)%238, (i*37)%57+Math.min(i*71%238,180)*.26,.36+(i%6)*.12,['#ff918c','#ffc9b7','#dd5d69'][i%3])))}
function lantern(x,y,k,on=true){
  return g(x,y,k,`${on?glow(0,0,145):''}${d('M0-64V-190M0 64V101','#542238',5)}<g class="sway">
  ${rect(-46,-62,92,124,on?'url(#sun)':'#414058',40,'stroke="#602038" stroke-width="4"')}
  ${each(5,i=>d(`M-44 ${i*18-37}q44 12 88 0`,'#982135',2,"none",'opacity=".51"'))}
  ${[-66,56].map(t=>rect(-28,t,56,12,'#582132',4,`stroke="${gold}" stroke-width="3"`)).join('')}
  ${flower(0,0,1.35,on?'#ffedab':'#8c7c78')}${dot(0,78,6,gold)}${d('M0 85L-8 113H8Z','#ae282d',3,'#ea4733')}</g>`)
}
function pagoda(x,y,k){
 return g(x,y,k,each(4,i=>g(0,-i*53,1-i*.11,rect(-75,-51,150,62,'#31203c')+each(7,j=>rect(-64+j*19,-34,11,30,j%3===0?'#d55748':gold,1))+d('M-110-70Q-48-45 0-110Q48-45 110-70Q97-35 0-44Q-97-35-110-70Z','#16162c',4,'#28213d')+d('M-108-69Q-96-46 0-49Q96-46 108-69','#ce6732',3)))+d('M0-223V-261',ink,4)+dot(0,-249,6,gold))
}
function night(k=0){
 return rect(0,0,1000,520,k===3?'url(#ocean)':'url(#sky)')+each(40,i=>star(i*37%1000,i*331%297,.09+i%5*.05,'#fffada'))+glow(704,146,220)+dot(704,146,79,'#ffecb4')+
 d('M0 180Q64 98 142 201T316 235Q401 144 516 239T737 206T1000 193V520H0','#584474',1,'#584474')+
 `<g opacity=".82">${pagoda(260,363,.82)}${pagoda(818,330,1.05)}${pagoda(514,406,.61)}</g>`+
 d('M0 368q81-67 227 4T527 399T795 372T1000 368V520H0','#231e3f',1,'#2a2446')+
 d('M-10 73Q513 327 1010 63','#2f203c',4)+each(11,i=>lantern(i*94+30,91+117*Math.sin(i*Math.PI/10),.19))
}
function floor(y=405){return rect(0,y,1000,520-y,'url(#floor)')+each(12,i=>d(`M${i*85+38} ${y}L${(i-6)*135+552} 544`,'#341d2e',3))+d(`M0 ${y}H1000M0 ${y+31}H1000M0 495H1000`,'#e79b59',2)}
function roomBack(){
 return night()+rect(150,29,700,390,'url(#paper)',4)+rect(150,29,700,390,'url(#grid)')+
 [150,221,773,844].map(x=>rect(x,16,10,398,"#83352b")+rect(x+3,16,2,398,"#eead63")).join('')+
 d('M0 384H1000M0 406H1000','#582637',12)+floor()
}
function trim(){
 return `<g pointer-events="none">${[0,956].map(x=>rect(x,0,44,520,'url(#cedar)')+rect(x+7,0,3,520,'#dd8e44')+rect(x+31,0,3,520,'#dd8e44')+each(4,i=>dot(x+20,48+140*i,5,gold))).join('')}
 ${rect(0,0,1000,35,'url(#silk)')}${rect(0,0,1000,35,'url(#waves)')}${d('M0 35H1000M0 507H1000','#e6a759',3)}
 ${branch(-6,13,.83)}<g transform="translate(1000 1) scale(-1 1)">${branch(0,9,.78)}</g>
 ${each(15,i=>`<g class="dust" style="animation-delay:-${i*.47}s">${star(37+(i*421)%947,70+(i*289)%427,.18+(i%4)*.1,'#fff7b2')}</g>`)}</g>`;
}



function robe(c='#17625e'){
return d('M-49-91Q0-116 49-91L95-17 63-4 58-19 71 50Q4 76-71 50L-58-19-63-4-95-17Z',ink,6,c)+d('M-48-88L0-33 48-88M-65 41Q0 62 65 41',gold,7)+flower(0,-31,1.02,'#ffb044')+star(36,16,.72)+star(-38,10,.53)
}
function jaume(x,y,k,coat=true){
return g(x,y,k,`<ellipse cy="-3" rx="114" ry="15" fill="${ink}" opacity=".37"/><g stroke="${ink}" stroke-width="6" fill="none">${rect(-72,-42,56,44,'#58312b',16)}${rect(16,-42,56,44,'#58312b',16)}
${g(0,-78,1,robe(coat?jade:'#a9492c'))}${d('M-31-80Q0-48 31-80L48-22H-48Z',ink,5,'#fff2cd')}${g(-114,-236,1,`<g class="breath">${cast.jaume}</g>`)}
${g(-85,-58,1,d('M0-88V34',ink,15)+d('M0-88V34',gold,7)+rect(-15,-80,30,87,'#d98545',12,'stroke-width="5"')+dot(0,-5,18,'#ffbc82'),-17)}
${dot(82,-61,18,'#ffbc82')}</g>`)
}
const helmet=d('M51 47Q55-10 114-12Q174-10 180 47L200 75 159 64H68L35 75Z',ink,5,'#2f4d94')+d('M52 48H181M76 22H159',gold,5)+d('M69-24Q114 51 158-24Q149 43 113 44Q78 43 69-24Z',ink,5,gold)+flower(114,47,1.05,'#df6033')
const neko=(x,y,k)=>g(x,y,k,`<g class="breath" fill="none" stroke="${ink}" stroke-width="5">${cast.neko}</g>`);
const poli=(x,y,k,cap=true)=>g(x,y,k,`<g class="breath"><g transform="translate(-114 -196)">${cast.poli.slice(0,cast.poli.indexOf('<g class="cap">'))+(cap?helmet:'')+'</g>'+cast.poli.slice(cast.poli.indexOf('<g class="push">'))}</g></g>`);
function shade(x,y,kind,k=1){
return g(x,y,k,`<g fill="#402039" opacity=".9">${kind===1?d('M-55-39Q-92-78-63-97Q-65-77-45-83Q-83-134-32-127Q-37-107-15-107Q-40-130 21-143Q-8-92 32-121Q75-130 70-89L49-78Q70-22 33-11L74 57H-70L-34-12Z','#402039',4,'#402039')+dot(15,-55,16,'#ffe7ae')+dot(51,-55,16,'#ffe7ae')+d('M-2-26Q15-36 33-28Q51-35 68-26Q50-10 33-21Q14-12-2-26','#ffe7ae',2,'#ffe7ae'):kind===0?d('M0 72V-112M-58-54L0-85 58-54','#402039',10):d('M-55-23L-65-96-20-66H18L60-96 54-23Q63 3 31 16L52 65H-52L-31 16Q-63 3-55-23','#402039',5,'#402039')+dot(-21,-22,5,gold)+dot(21,-22,5,gold)+(kind===3?d('M-41-128Q0-49 41-128Q33-63 0-63Q-33-63-41-128','#402039',4,'#402039'):'')}</g>`)}
const bird=(x,y,k)=>g(x,y,k,d("M-113-4L-50-12 9 2 62-77 96-52 67-57 43 14 7 44Z","#793454",3,"#ffe7c0")+d('M32 17L-34-91-49-7-8 26Z','#883444',3,'#fffadc')+d("M-34-91L-8 26 32 17Z","#a05045",2,"#fdb867")+d("M-37 14L-84 56 24 28Z","#793454",3,"#fff7e2")+dot(66,-65,3,ink))
const basket=(x,y,k=1)=>g(x,y,k,rect(-124,-12,248,65,'url(#bamboo)',21,'stroke="#542633" stroke-width="5"')+each(13,i=>d(`M${i*18-108} -9v54`,'#954628',2))+d('M-120 0H120M-120 33H120','#642933',6)+d('M-118 5H118M-118 38H118','#ffcb6e',3)+`<ellipse cy="-11" rx="121" ry="15" fill="#613028" stroke="#fbb463" stroke-width="6"/>`)
const plank=(i)=>rect(-98,-14,196,34,'url(#cedar)',7,`stroke="${ink}" stroke-width="4"`)+rect(-94,-12,188,12,'#ef994a',5)+d('M-81-6v17M81-6v17',gold,6)+dot(0,2,9,gold)+dot(0,2,4,ink)
function bao(i){
return d('M-45 0Q-48-30-14-42Q0-59 13-42Q46-32 45-1Q41 24 0 23Q-42 23-45 0Z',ink,4,'#fff7df')+d("M-38 9Q0 24 39 9Q31 22 0 21Q-31 22-38 9",'#e5af7e',2,'#e5af7e')+each(i+1,j=>d(`M${j*13-i*6.5} -30l-3 23`,'#8e3728',6))}



const tr=(x,y,r=0)=>`translate(${x} ${y}) rotate(${r})`
const seal=(x,y,k=1)=>g(x,y,k,d("M0-54Q92-12 0 73Q-92-12 0-54",ink,5,gold)+d("M0-43Q71-8 0 56Q-71-8 0-43","#a75827",4,"#ffe7a2")+star(0,0,1.8,"#cd4725"));
const lanternX=[202,365,528];
function cell(s){
return roomBack()+glow(691,212,214)+dot(691,212,126,'#ffecb6','stroke="#973933" stroke-width="8"')+dot(691,212,114,'none','stroke="#af6245" stroke-dasharray="6 12" stroke-width="3"')+
obj('shade',tr(691-183*s[1],245),shade(0,0,s[0]))+
d('M182 53H548','#5b2326',15)+d('M182 52H548',gold,3)+
each(3,j=>hit(j+1,dot(lanternX[j],53,12,j===s[1]?gold:ink,`stroke="${gold}" stroke-width="3"`)+dot(lanternX[j],103,59,'transparent')))+
hit(0,rect(329,197,225,249,'transparent')+d("M442 242V433M362 433H522M368 307L442 262 516 307",ink,16)+d("M442 242V433M362 433H522M368 307L442 262 516 307","#ce7744",8)+
dot(442,225,24,"#a55333",`stroke="${ink}" stroke-width="6"`)+d("M435 226h14",ink,5)+[422,462].map(x=>dot(x,226,17,"#fff2c6",`stroke="${ink}" stroke-width="5"`)).join('')+star(511,279,.95,'#fffada'))+
hit(0,jaume(190,459,.89,!s[0]))+obj('cloak',tr(s[0]?442:190,s[0]?360:376),`<g pointer-events="none" opacity="${s[0]?1:0}">${robe()}</g>`)+neko(827,461,.72)+
hit(s[1]+1,obj('light',tr(lanternX[s[1]],131),lantern(0,0,.79)))+
each(3,j=>dot(lanternX[j],56,6,j===s[1]?'#ffebae':'#a25936','pointer-events="none"'));
}
function bridge(s){
return night()+[0,810].map(x=>rect(x,366,190,154,'url(#cedar)')+rect(x,373,190,104,'url(#waves)')+rect(x,355,190,17,"#efa95a",4)).join('')+
each(3,j=>{let x=296+204*j;
return hit(j,rect(x-89,61,178,231,'transparent')+d(`M${x} 12V203`,ink,11)+d(`M${x} 12V203`,'#e29848',6)+
dot(x,191,56,'#26233f',`stroke="#682c28" stroke-width="12"`)+dot(x,191,49,'none',`stroke="${gold}" stroke-width="6"`)+
each(3,h=>dot(x-27+27*h,191,9,ropes[j][h]?gold:'none',`stroke="${gold}" stroke-width="3"`))+
d(`M${x} 245v34`,gold,7)+flower(x,262,.75)+
obj('tab'+j,tr(x,363,s[j]?j===2?-29:29:0),plank(j)))})+
jaume(877,354,.6,false)+obj('ninja',tr(130,352),neko(0,0,.63))+each(6,i=>d(`M${172+129*i} 439q23-19 84-5l-20 8h63`,'#88739d',3))
}
const bunPlace=(s,i)=>s[i]===0?[362+138*i,451]:[(s[i]===1?296:704)+(s.slice(0,i).filter(v=>v===s[i]).length-(s.filter(v=>v===s[i]).length-1)/2)*78,239+(s[i]===1?1:-1)*slope(s)];
const slope=s=>(balance(s,1)-balance(s,2))*11;
function kitchen(s){
const a=slope(s);
return roomBack()+rect(150,33,700,371,'#5b222d',0,'opacity=".47"')+lantern(109,131,.57)+lantern(894,131,.57)+
rect(488,34,24,370,'url(#cedar)',5)+dot(500,110,43,'#5c2335',`stroke="${gold}" stroke-width="7"`)+
obj('beam',tr(500,111,-Math.atan(a/204)*180/Math.PI),rect(-224,-9,448,18,'url(#bamboo)',8,`stroke="${ink}" stroke-width="4"`))+flower(500,110,1.5,'#ffb35a')+
[296,704].map((x,i)=>obj('bowl'+i,tr(x,268+(i?-a:a)),d('M-115-14L0-157 115-14',ink,7)+d('M-115-14L0-157 115-14',gold,3)+basket(0,0)+dot(0,19,24,"#5d2739",`stroke="${gold}" stroke-width="3"`)+txt(0,28,balance(s,i+1),26))).join('')+
jaume(151,458,.61,false)+poli(852,462,.76)+
rect(253,465,494,27,'url(#bamboo)',12,`stroke="${ink}" stroke-width="4"`)+
each(3,i=>hit(i,obj('pan'+i,tr(...bunPlace(s,i)),bao(i))));
}
function river(s){
const flows=flow(s),h=[152,237,322];
return night(3)+floor(414)+each(3,i=>{
const x=188+208*i,[a,b]=rivers[i][s[i]],active=flows[i]!==-1;
return hit(i,rect(x,80,208,310,'url(#paper)',4,`stroke="${ink}" stroke-width="4"`)+
each(2,j=>rect(x-4,73+305*j,216,25,"url(#cedar)",8,`stroke="${ink}" stroke-width="3"`))+
[0,1,2].map(j=>dot(x+104+(j-1)*23,364,6,j===s[i]?'#882038':'#c6864b')).join('')+
d(`M${x+24} 338l44-39 24 11 43-30 47 58`,'#db9247',3,'#eaaf65')+
each(3,j=>d(`M${x+8} ${h[j]}h14m164 0h14`,'#aa653c',5))+
obj('ink'+i,tr(x,0),d(`M0 ${h[a]} C109 ${h[a]} 99 ${h[b]} 208 ${h[b]}`,active?'#142e4b':'#684134',22)+d(`M0 ${h[a]} C109 ${h[a]} 99 ${h[b]} 208 ${h[b]}`,active?'#46e5dc':'#ad7653',10)+'')+
(active?dot(x+204,h[b],11,'#8efff3'):'')+flower(x+33,121,.67));
})+d('M124 237H186','#55ede6',14)+dot(127,237,30,'#115073',`stroke="${gold}" stroke-width="5"`)+star(127,237,1.1,'#44ece5')+
dot(833,152,24,'#ad2c2d',`stroke="${gold}" stroke-width="4"`)+flower(833,152,.85)+bird(904,174,.67)+neko(122,467,.67)+jaume(882,468,.58,false)+d("M197 446H803",gold,3)+flower(500,446,1.3);
}
function last(s){
return night()+floor(358)+each(3,i=>{
let x=270+i*230;return hit(i,rect(x-110,58,220,279,s[i]?'url(#paper)':'#665075',5,`stroke="#482238" stroke-width="10"`)+rect(x-110,58,220,279,'url(#grid)')+
(s[i]?glow(x,185,173)+shade(x,228,i+1,.86):dot(x,195,81,'none','stroke="#ecad82" stroke-width="3" stroke-dasharray="5 13"'))+lantern(x,95,.56,s[i])+
[i===0?g(x,346,.63,robe()):i===1?g(x,330,.68,d('M-80 62L-95-69-30-31H30L93-69 82 62Z','#392439',7,'#fff1c8')+d('M-81-11H82','#bd452b',18)+flower(0,-12,.86)):basket(x,356,.55)+g(x-69,323,.61,helmet)][0])})+
hit(3,lantern(100,185,.87,s[3])+rect(52,79,99,205,'transparent'))+
hit(4,g(899,173,1,d('M0-158V-80',gold,8)+dot(0,63,18,gold)+d('M-53 40Q-31 16-39-29Q-43-77 0-78Q43-77 39-29Q31 16 53 40V55H-53Z',ink,5,'url(#bamboo)')+flower(0,-12,1.4)+d('M-46 36H46','#7b3423',6)+d('M0 67V140',gold,7)))+
(s[3]?d("M112 188L872 469H210Z","none",0,"#ffdf84",'opacity=".27"')+shade(392,263,1,.48)+shade(622,263,2,.48)+shade(829,267,3,.48):'')+
obj('players',tr(0,0),jaume(402,484,.57,false)+neko(522,481,.57)+poli(638,484,.6,false))+
rect(74,392,175,71,navy,23,`stroke="${gold}" stroke-width="3"`)+txt(162,420,'SOMBRAS',16)+txt(162,450,count(s)[0]+' / 3',28);
}
function end(){
return rect(0,0,1000,520,'url(#forest)')+glow(450,226,378)+dot(464,221,159,'#fff3b9')+
each(11,i=>g([80,950,246,858,158,813,292,87,919,330,681][i],545,1,rect(-15,-671,32,718,'#22584b',9)+rect(-10,-671,5,716,'#639953')+each(6,j=>d(`M-20 ${-135*j}h41`,'#86af58',9)+d(`M12 ${-135*j}q35-64 75-47Z`,'#295843',4,'#236854')),(i%3-1)*8))+
`<g class="fly">${g(725,203,.8,`<g fill="none" stroke="${ink}">${cast.long}</g>`)}${seal(470,193,1.26)}</g>`+
bird(500,436,2.1)+jaume(465,441,.68,false)+neko(337,446,.65)+poli(592,444,.66)+txt(500,94,'1 / 10',34,ink)
}
const draw=(r,s)=>[cell,bridge,kitchen,river,last,end][r](s)+trim();



const reduce=matchMedia('(prefers-reduced-motion: reduce)'),svg=$('#stage');
let pending=0,timer=0,closing=false,finishCut=null,ctx,withSound=false;
const ease=n=>{let t=Math.min(1,Math.max(0,n));return t*t*(3-2*t)};
const set=(el,x,y,a=0,k=1)=>el.setAttribute('transform',tr(x,y,a)+` scale(${k})`);
function play(ms,step,done){
  cancelAnimationFrame(pending);
  if(reduce.matches){step(1);done?.();return}
  let tick;
  const drawAt=t=>{tick??=t;let u=Math.min(1,(t-tick)/ms);step(u);if(u<1)pending=requestAnimationFrame(drawAt);else done?.()};
  pending=requestAnimationFrame(drawAt);
}
function chime(notes,length=.4){
  if(!withSound||!ctx)return;
  notes.forEach((f,i)=>{
    const at=ctx.currentTime+i*.13,o=ctx.createOscillator(),v=ctx.createGain();
    o.type=i%2?'triangle':'sine';o.frequency.value=f;
    v.gain.setValueAtTime(.0001,at);v.gain.exponentialRampToValueAtTime(.085,at+.018);v.gain.exponentialRampToValueAtTime(.0001,at+length);
    o.connect(v);v.connect(ctx.destination);o.start(at);o.stop(at+length+.02)
  })
}
function feedback(r,k,prev,next){
  const part=n=>svg.querySelector(`[data-part="${n}"]`),mix=(a,b,u)=>a+(b-a)*u;
  const len=[480,680,600,490,560][r];
  play(len,t=>{
    const f=ease(t),arc=Math.sin(t*Math.PI);
    switch(r){
      case 0:
        if(k===0){set(part('cloak'),mix(prev[0]?442:190,next[0]?442:190,f),mix(prev[0]?360:376,next[0]?360:376,f)-135*arc,25*arc);part('cloak').firstElementChild.setAttribute('opacity',next[0]?1:1-f)}
        else {set(part('light'),mix(lanternX[prev[1]],lanternX[next[1]],f),131,9*arc);
        set(part('shade'),691-183*mix(prev[1],next[1],f),245)}
        break;
      case 1:
        set(part('ninja'),130+(114+204*k)*arc,352-76*arc,-22*arc);
        for(let i=0;i<3;i++)set(part('tab'+i),296+204*i,363,(i===2?-29:29)*mix(prev[i],next[i],ease((t-.36)*1.6)));
        break;
      case 2:{
        const a=mix(slope(prev),slope(next),f);set(part('beam'),500,111,-Math.atan(a/204)*180/Math.PI);set(part('bowl0'),296,268+a);set(part('bowl1'),704,268-a);
        for(let i=0;i<3;i++){let p=bunPlace(prev,i),q=bunPlace(next,i);set(part('pan'+i),mix(p[0],q[0],f),mix(p[1],q[1],f)-(i===k?124*arc:0),i===k?arc*18:0)}break}
      case 3:{
        const p=part('ink'+k);p.setAttribute('opacity',.15+.85*f);set(p,188+k*208,-24+24*f);
        for(let i=0;i<3;i++){const p=part('ink'+i).lastElementChild;p.setAttribute('stroke-dasharray',`${Math.max(.3,(t*1.35-i*.11)*430)} 600`)}break}
      case 4:
        if(k===4)set(part('players'),arc*123,arc*-17);
        else svg.querySelector(`[data-key="${k}"]`).style.opacity=.65+.35*f;
    }
  })
}
function cut(r,go){
  if(reduce.matches){go();return}
  const out=draw(r,s),into=draw(r+1,start[r+1]||[]);
  const fixture=[
    ()=>each(3,j=>obj('b'+j,'',plank(j))),
    ()=>obj('lid','',basket(0,0,.98)+rect(-90,-28,180,13,gold,7)+rect(-26,-43,52,16,'#763225',6)),
    ()=>each(12,j=>obj('p'+j,'',dot(0,0,112,'url(#cloud)')+d('M-65 33q-41-55 20-67q56-8 22 32q-23 13-16-9','#efbc7d',1.3,'none','opacity=".6"')))+obj('drop','',d('M0-40Q-35 3-17 16Q0 34 17 16Q35 3 0-40','#316492',2,'#53bece')+dot(8,-1,4,white)),
    ()=>obj('wings','',bird(0,0,1.3)),
    ()=>obj('scale','',glow(0,0,140)+seal(0,0,1.05))+each(20,j=>obj('ray'+j,'',star(0,0,j%4*.21+.4)))
  ];
  svg.innerHTML=defs+`<defs><clipPath id="left">${rect(0,0,500,520,'white')}</clipPath><clipPath id="right">${rect(500,0,500,520,'white')}</clipPath><clipPath id="reveal"><circle id="open" cx="500" cy="260" r="0"/></clipPath></defs>
  <g id="after">${into}</g><g id="before">${r===0?`<defs><g id="old">${out}</g></defs><g id="a"><use href="#old" clip-path="url(#left)"/></g><g id="b"><use href="#old" clip-path="url(#right)"/></g>`:out}</g><g id="anim" opacity="0">${fixture[r]()}</g>`;
  const parts=Object.fromEntries([...svg.querySelectorAll('#anim [data-part]')].map(e=>[e.dataset.part,e]));
  const before=$('#before'),after=$('#after'),anim=$('#anim');
  if(r===0)after.querySelectorAll('[data-part^="tab"]').forEach(el=>el.style.visibility='hidden');
  if(r===4){
    before.after(after);
    after.setAttribute('clip-path','url(#reveal)');
    after.querySelector('.fly').style.opacity=0;
  }
  $('#skip').hidden=false;
  finishCut=()=>{finishCut=null;cancelAnimationFrame(pending);$('#skip').hidden=true;go()};
  const durations=[1800,1700,2000,1900,2600];
  let sounded=false;
  play(durations[r],t=>{
    const u=ease((t-.04)/.92),swing=Math.sin(u*Math.PI);
    anim.style.opacity=ease(t*7)*ease((1-t)*7);
    if(!sounded&&u>.56){sounded=true;chime([[494,587,740],[294,440],[784,988],[659,880],[392,494,587,784,988]][r],.85)}
    if(r===0){
      set($('#a'),-515*u,0);set($('#b'),515*u,0);
      anim.style.opacity=ease(t*7);
      set(after,-80*(1-u),-42*(1-u),0,1+.16*(1-u));
      for(let j=0;j<3;j++){
        const a=ease((t-.08-j*.068)/.68);
        set(parts['b'+j],398+j*102+(j-1)*102*a,201+a*162-51*Math.sin(a*Math.PI),90*(1-a)+[29,0,-29][j]*a)
      }
    }else if(r===1){
      set(before,0,-535*u);set(after,0,521*(1-u));set(parts.lid,704-204*swing,364-84*u-40*swing,-9*swing,1+3.1*swing)
    }else if(r===2){
      before.style.opacity=1-ease((u-.34)*3.1);
      for(let j=0;j<12;j++){
        const p=parts['p'+j],v=(u-.5)*2;
        set(p, (j%2?705:295)+Math.sin(j*1.23+u*4)*192,462-u*650+Math.cos(j*2.36)*148,0,.4+1.6*swing);
        p.style.opacity=.72*(1-Math.abs(v)**2);
      }
      set(parts.drop,497-370*ease((t-.54)*2.65),-75+312*ease((t-.54)*2.65),0,1.4);
      parts.drop.style.opacity=ease((t-.5)*8)
    }else if(r===3){
      const f=ease((u-.56)*2.4);set(parts.wings,892-430*u+35*f,164+166*u-87*swing,-12+36*swing,.54+7.5*Math.pow(swing,3));
      before.setAttribute('style',`clip-path:inset(0 ${ease((u-.29)*2.4)*102}% 0 0)`);
    }else{
      const k=ease((u-.22)*1.5);
      const gap=$('#open'),x=899-429*u-141*swing,y=183+8*u-70*swing;
      gap.setAttribute('cx',x);gap.setAttribute('cy',y);gap.setAttribute('r',790*k);
      set(before,-54*k,-23*k,0,1+.1*k);
      after.querySelector('.fly').style.opacity=ease((t-.86)*7);
      set(parts.scale,x,y,360*u,1+1.3*swing);
      for(let j=0;j<20;j++){const a=j*Math.PI/10-1.6*u;set(parts['ray'+j],500+Math.cos(a)*530*u,254+Math.sin(a)*389*u,j*19,1+swing)}
    }
  },()=>finishCut?.())
}



const storageKey='ifj_asia_farol_v1';
let room=0,s=start[0].slice(),help=0;
function save(r,z){try{localStorage.setItem(storageKey,JSON.stringify([r,z]))}catch{}}
try{
 const [r,z]=JSON.parse(localStorage.getItem(storageKey)||localStorage.getItem('ifj_maqueta_farol_v1')||'[]');
 if(Number.isInteger(r)&&r>=0&&r<=5&&Array.isArray(z)&&z.length===(start[r]?.length||0)&&z.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=(r===0?i+1:r===2||r===3?2:1))){room=r;s=z}
}catch{}
const levels=['alto','medio','bajo'];
const note=t=>$('#note').textContent=t;
function desc(){
 switch(room){
  case 0:return `Farol ${['a la izquierda','en el centro','a la derecha'][s[1]]}. ${s[0]?'El perchero lleva la capa.':'Jaume lleva la capa.'}`;
  case 1:return 'Tablas de izquierda a derecha · '+s.map(v=>v?'inclinada':'plana').join(' · ');
  case 2:return `Cesta izquierda ${balance(s,1)} · Cesta derecha ${balance(s,2)} · Panes por colocar ${s.filter(x=>x===0).length}`;
  case 3:{const h=flow(s),j=h.indexOf(-1);return j===-1?h[2]===0?'El agua llega al sello.':'La tinta pasa por los tres rollos, pero no llega al sello de arriba.':`El agua se detiene antes del rollo ${j+1}. Busca una entrada de nivel ${levels[j?h[j-1]:1]}.`}
  case 4:return 'El guardia debe contar tres sombras antes y después de vuestra salida.';
  case 5:return 'La escama de Long ha abierto el bambú. Al otro lado, una carta de Aya espera al viento.'
 }
}
function controls(){
 let names;
 switch(room){
  case 0:names=[[s[0]?'Recuperar capa':'Colgar capa'],...['a la izq.','central','a la dcha.'].map((a,i)=>['Farol',a.toLowerCase(),s[1]===i])];break;
  case 1:names=['Izquierda','Centro','Derecha'].map((a,i)=>[a,ropes[i].map((v,j)=>v?j+1:'').filter(Boolean).join(' · ')]);break;
  case 2:names=s.map((v,i)=>['Pan '+(i+1),['Mesa','Izquierda','Derecha'][v]]);break;
  case 3:names=s.map((v,i)=>['Rollo '+(i+1),rivers[i][v].map(x=>levels[x]).join(' → ')]);break;
  case 4:names=[...['Capa','Capucha','Casco','Grupo'].map((a,i)=>[a,s[i]?'Luz':'Apagado',!!s[i]]),['Tocar campana']];break;
  default:names=[['Jugar de nuevo']]
 }
 const a=$('#actions');
 if(a.children.length!==names.length){a.replaceChildren(...names.map((v,i)=>{const b=document.createElement('button');b.dataset.ctrl=i;return b}))}
 names.forEach(([label,sub,active],i)=>{
   let b=a.children[i];b.textContent=label;b.className=(room===5||room===4&&i===4)?'primary':'';b.disabled=closing;
   if(active===undefined)b.removeAttribute('aria-pressed');else b.setAttribute('aria-pressed',String(active));
   if(sub){const e=document.createElement('small');e.textContent=sub;b.append(' ',e)}
 })
}
function render(){
 svg.innerHTML=defs+draw(room,s);
 controls()
}
function enter(r,z,focus=true){
  cancelAnimationFrame(pending);clearTimeout(timer);closing=false;help=0;room=r;s=z.slice();save(room,s);
  const win=room===5;
  $('#title').textContent=win?'El pabellón queda atrás':names[r];
  $('#goal').textContent=win?'Primera escama recuperada. La fuga continúa en el bosque de bambú.':story[r].goal;
  $('#badge').textContent=win?'FIN DEL MUNDO I':`SALA 0${r+1} / 05`;
  $('#progress').innerHTML=each(5,i=>`<i class="${i<r?'done':i===r?'on':''}"></i>`);
  for(let b of [$('#hint'),$('#redo')]){b.hidden=win;b.disabled=false}
  $('#hint').textContent='Pista';
  render();
  note(([
    'Toca la capa o el perchero. Arrastra el farol por el riel o elige una posición.',
    'Tira de una anilla. Los nudos rellenos indican qué tablas girarán. '+desc(),
    'Toca un pan para pasarlo de la mesa a la izquierda, a la derecha y de vuelta a la mesa.',
    'Toca los rollos y conduce el agua azul desde el manantial hasta el sello rojo.',
    'Prueba la campana y observa qué ocurre con las sombras al dar un paso.',
    'Mundo I completado · '+desc()
  ])[r]);
  if(focus)$('#title').focus({preventScroll:true})
}
function act(k){
 if(closing)return;
 if(room===5){enter(0,start[0]);return}
 const prev=s;s=move(room,s,k);
 const bell=room===4&&k===4,win=solved(room,s)&&(room!==4||bell);
 if(win){closing=true;save(room+1,start[room+1]||[]);$('#hint').disabled=true;$('#redo').disabled=true}
 else save(room,s);
 render();feedback(room,k,prev,s);
 chime(bell?[220,330,440]:[[523,659],[330,494],[392,523],[659,784],[294,392]][room],bell?1.24:.3);
 if(win){
   note(story[room].line);
   timer=setTimeout(()=>cut(room,()=>enter(room+1,start[room+1]||[])),reduce.matches?160:[720,805,825,735,852][room]);return
 }
 if(bell){const [a,b]=count(s);note(`Al sonar la campana hay ${a} sombras. Al salir quedan ${b}. `+(a!==3?'El guardia esperaba tres al empezar.':'El guardia te hace volver de puntillas.'))}
 else note(desc())
}
let drag;
const xy=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
svg.addEventListener('pointerdown',e=>{
 const hit=e.target.closest('[data-key]');if(!hit||closing||room===5||e.button!==0)return;
 drag={...{k:+hit.dataset.key,id:e.pointerId},x:xy(e).x,y:xy(e).y};svg.setPointerCapture(e.pointerId)
})
svg.addEventListener('pointermove',e=>{
 if(!drag||closing||e.pointerId!==drag.id||room!==0||drag.k===0)return;
 const x=Math.min(528,Math.max(202,xy(e).x));if(Math.abs(x-drag.x)<8)return;
 cancelAnimationFrame(pending);set($('[data-part="light"]'),x,131);set($('[data-part="shade"]'),691-(x-202)*183/163,245)
})
svg.addEventListener('pointercancel',()=>{if(drag&&!closing)render();drag=null})
svg.addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId||closing)return;
 let {k,x}=drag;drag=null;
 if(room===0&&k>0){const u=xy(e).x;k=Math.min(3,Math.max(1,1+Math.round((u-202)/163)));if(k-1===s[1]&&Math.abs(u-x)<15)k=1+(s[1]+1)%3}
 act(k)
})
$('#actions').onclick=e=>{const b=e.target.closest('[data-ctrl]');if(b)act(+b.dataset.ctrl)}
$('#hint').onclick=()=>{if(closing||room>4)return;note(`Pista ${help+1} de 3 · `+story[room].hint[help]);help=(help+1)%3;$('#hint').textContent=help?'Otra pista':'Ver pistas'}
$('#redo').onclick=()=>{if(!closing&&room<5)enter(room,start[room])};
$('#skip').onclick=()=>finishCut?.();
addEventListener('keydown',e=>{if(e.key==='Escape')finishCut?.()});
$('#fx').onclick=()=>{
 try{
 if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)();
 withSound=!withSound;if(withSound){ctx.resume();chime([392,494,587])}else ctx.suspend();
 $('#fx').textContent='Sonido · '+(withSound?'Sí':'No');$('#fx').setAttribute('aria-pressed',String(withSound))
 }catch{note('Sonido no disponible. Todas las pistas se ven en pantalla.')}
}
enter(room,s,false);



// Pausa el sonido al abandonar la escena o cambiar de pestaña.
document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden)ctx.suspend().catch(()=>{});else if(withSound)ctx.resume().catch(()=>{});});
