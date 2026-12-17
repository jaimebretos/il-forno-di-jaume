export function createCasa({data,art,dlg,load,save,rooms,room,levels,icon,current}){
 const find=s=>dlg.querySelector(s);
 const actions=[
   [14,51,58,'chef','Saludar al chef','¡Buongiorno! ¿Preparamos otra?'],
   [15,86,37,'bell','Llamar a la puerta','¡Ding! Tenemos visita.'],
   [15,82,86,'fruit','Inspeccionar la piña','¡Miau! El inspector sigue de ronda.'],
   [16,18,44,'flour','Tocar la harina','¡Achís! Harina hasta en el bigote.'],
   [27,70,50,'oven','Avivar el horno','Un golpe de calor y sube el borde.'],
   [15,85,71,'cat','Acariciar a Miso','Rrrrr… Miso se queda a vivir aquí.'],
   [29,41,43,'book','Abrir el álbum de recetas','']
 ];
 const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
 function renderScene(m,interactive){
   return '<div class="diorama">'+localScene(m,art)+(interactive?actions.map(([min,x,y,id,label])=>
     (id==='cat'?m.stars>=15:m.level>=min)?`<button type="button" class="spot" data-act="${id}" aria-label="${label}" title="${label}" style="left:${x}%;top:${y}%"></button>`:'').join(''):'')+'</div>';
 }
 function sign(m){
   const el=find('.nombre-local');
   if(!el)return;
   el.textContent=m.name;
   if(m.name.length>15){el.setAttribute('textLength','165');el.setAttribute('lengthAdjust','spacingAndGlyphs')}
 }
 function open(html){
   dlg.className='casa';
   dlg.innerHTML=html;
   if(!dlg.open)dlg.showModal();
   dlg.scrollTop=0;
   find('button:not(.spot)')?.focus({preventScroll:true});
 }
 function resume(){
   dlg.close();
   if(current().won||current().n!==data.last)load(data.last);
 }
 function album(tab='star'){
   const m=localProgress(data);
   const awards=m.prizes.map(([goal,label])=>`<li class="${m.stars>=goal?'earned':''}"><span>${label}</span> ${m.stars>=goal?'✓ ':''}${goal} ★</li>`).join('');
   const records=levels.slice(28,58).map(([name,story],i)=>data.best[i+28]?
     `<details><summary>${i+29} · ${name}</summary><p>${story}</p></details>`:'').join('');
   open(`<button class="back">← Mi local</button><h2>Mis recuerdos</h2>
    <div class="choices"><button aria-pressed="${tab==='star'}">Premios</button><button aria-pressed="${tab==='book'}">Recetario</button></div>
    ${tab==='star'?`<strong>★ ${m.stars} / 216</strong><ul>${awards}</ul>`:records||'<p>La libreta se abre en la sala 29.</p>'}
    ${m.stars===216?'<button id="ending" class="primary">La última cena del inspector</button>':''}`);
   find('.back').onclick=()=>home();
   find('.choices button').onclick=()=>album();
   find('.choices button+button').onclick=()=>album('book');
   if(find('#ending'))find('#ending').onclick=()=>ending(m);
 }
 function ending(m){
   open(`<small>216 ESTRELLAS · EPÍLOGO</small><h2>Mesa para dos</h2>
     <div class="finale">${renderScene({...m,sky:'Noche'},false)}</div>
     <p>El inspector deja la placa sobre la mesa. «Lo confieso, chef. La piña era mía».</p>
     <p>Le sirves una Quattro Formaggi. De la piña se encarga Miso. Desde esa noche, siempre hay una mesa reservada para los dos.</p>
     <button class="primary">Volver a mi local</button>`);
   sign(m);party();find('button').onclick=()=>home();
 }
 function party(){
   if(!motion()||!dlg.animate)return;
   const box=find('.diorama');
   for(let i=0;i<32;i++){
     const paper=document.createElement('i');
     paper.style.cssText='position:absolute;width:6px;height:10px;pointer-events:none;top:-5%;left:'+i*37%100+'%;background:'+['#ffcc54','#aef3cf','#ff7a66','#fff2c2'][i%4];
     box.append(paper);
     paper.animate([{transform:'rotate(0)'},{transform:'translate(13px,360px) rotate(710deg)'}],{duration:1250+(i%6)*135,delay:(i%11)*85,iterations:2}).onfinish=()=>paper.remove();
   }
 }
 function edit(){
   const m=localProgress(data);
   open(`<small>TU PIZZERÍA</small><h2>Hazla tuya</h2>
     <label>Nombre del local<input maxlength="20" autocomplete="off" placeholder="Il Forno di Jaume"></label>
     <div class="preview">${renderScene(m,false)}</div>
     ${m.styles.slice(0,m.unlocked).map(([name,a,b],i)=>`<fieldset><legend>${name}</legend><div class="choices">${[a,b].map((x,j)=>`<button data-index="${i}" data-opt="${j}" aria-pressed="${Number(m.alt(i))===j}">${x}</button>`).join('')}</div></fieldset>`).join('')}
     ${m.unlocked<10?`<p>Próxima elección · ${m.styles[m.unlocked][0]} en la sala ${31+m.unlocked*3}</p>`:''}
     <button class="primary back">Volver a mi local</button>`);
   const input=find('input');
   input.value=m.name;sign(m);
   input.oninput=()=>{
     data.localName=input.value;save();
     const el=find('.nombre-local');el.removeAttribute('textLength');sign(localProgress(data));
   };
   dlg.querySelectorAll('[data-index]').forEach(btn=>btn.onclick=()=>{
     if(!Array.isArray(data.decor))data.decor=[];
     data.decor[+btn.dataset.index]=+btn.dataset.opt;
     save();
     btn.parentNode.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(btn===button)));
     const model=localProgress(data);
     find('.preview').innerHTML=renderScene(model,false);
     sign(model);
   });
   find('.back').onclick=()=>home();
 }
 function home(intro=false){
   const m=localProgress(data);
   const next=m.prizes.find(([count])=>m.stars<count);
   const n=current().won?data.last:current().n;
   open(`<div class="local-top"><small>${m.sky} · ${m.level}/72</small><button class="album" aria-label="Premios y recetario">★ ${m.stars} / 216</button></div>
      <h2>${intro?'Un nuevo comienzo':'Mi pizzería'}</h2>
      ${renderScene(m,true)}
      <p class="feedback" aria-live="polite">${intro?'Amaneces libre. Una vieja llave y un horno apagado. ¿Qué nombre le ponemos?':'Toca al chef o descubre los secretos del local.'}</p>
      <div class="next">${icon(room(n).loot)}<div><small>Sala ${n+1} · ${levels[n][0]}</small><br>${n<14?'La fuga':m.reward(n+1)}</div></div>
      <button class="primary go">${intro?'Poner nombre al local':m.level===72?'Volver a jugar':'Continuar aventura →'}</button>
      <div class="choices"><button class="edit">${intro?'Ir a la sala 15':'Personalizar'}</button><button class="map">Salas</button></div>
      <button class="progress">${next?'Faltan '+(next[0]-m.stars)+' ★ · '+next[1]:'★ Descubrir el final secreto'}</button>`);
   sign(m);
   if(intro)find('.diorama').classList.add('opening');
   find('.go').onclick=intro?edit:resume;
   find('.edit').onclick=intro?resume:edit;
   find('.map').onclick=()=>rooms(room(n).chapter);
   find('.album').onclick=()=>album();
   find('.progress').onclick=()=>next?album():ending(m);
   dlg.querySelectorAll('.spot').forEach(b=>b.onclick=()=>{
     const id=b.dataset.act;
     if(id==='book')return album('book');
     const board=find('.barrio');
     board.removeAttribute('data-play');
     board.getBoundingClientRect();
     board.dataset.play=id;
     find('.feedback').textContent=actions.find(a=>a[3]===id)[5];
   });
 }
 function result({title,message,primary,stats,first,number,previous}){
   const m=localProgress(data);
   const added=m.prizes.filter(([goal])=>goal>previous&&m.stars>=goal);
   const custom=first&&number>28&&number<=58&&(number-28)%3===0;
   open(`<small>Sala ${number} · ${stats}</small><h2>${title}</h2>
     <div class="delivery">${renderScene(m,false)}
     ${first&&number>14?'<div class="parcel">'+icon('box')+icon(room(number-1).loot)+'</div>':''}</div>
     <div class="gift">${first&&number>14?'✓ '+m.reward(number):'★ '+m.stars+' / 216'}</div>
     ${added.map(([,name])=>'<strong>★ '+name+'</strong>').join('<br>')}
     <p>${message}</p>
     ${first&&number>14&&number<72?'<div class="tease">Después · '+m.reward(number+1)+'</div>':''}
     <button class="primary go">${primary}</button>
     <div class="choices"><button class="visit">${custom?'Elegir estilo':'Mi local'}</button><button class="again">Repetir</button></div>`);
   sign(m);
   find('.go').onclick=()=>{
     if(number===14)return home(true);
     if(number===72)return m.stars===216?ending(m):home();
     resume();
   };
   find('.visit').onclick=custom?edit:()=>home(number===14);
   find('.again').onclick=()=>{dlg.close();load(number-1)};
   if(!motion()||!dlg.animate)return;
   if(first&&[28,58,72].includes(number))party();
   const item=find('[data-room="'+number+'"]'),parcel=find('.parcel');
   if(!parcel)return;
   const rect=parcel.getBoundingClientRect(),to=(item||find('.nombre-local')).getBoundingClientRect();
   const dx=to.x+to.width/2-rect.x-rect.width/2,dy=to.y+to.height/2-rect.y-rect.height/2;
   parcel.animate([{transform:'scale(.3)'},{transform:'scale(1.16)',offset:.22},{transform:'scale(1)',offset:.45},{transform:'translate('+dx+'px,'+dy+'px) scale(.34)',opacity:1,offset:.87},{transform:'translate('+dx+'px,'+dy+'px) scale(.34)',opacity:0}],{duration:1450,fill:'both',easing:'ease-in-out'});
   if(item)item.animate([{opacity:0},{opacity:1}],{delay:1080,duration:260,fill:'both'});
 }
 return {home,result};
}

export const casaCSS=`
#casaLink{font:700 18px Georgia,serif;color:#ffdd97;gap:4px;padding:0 10px}
#casaLink[hidden],header b[hidden]{display:none}
dialog.casa{padding:14px;width:min(96%,475px);background:#291e32;max-height:96svh}
.casa h2{font-size:clamp(23px,6.8vw,31px);margin:7px auto 10px}
.casa p,.tease,.gift{font-size:14px;margin:9px auto;line-height:1.35}
.casa .gift,.casa strong{color:#ffdc88}
.casa .feedback{min-height:38px;display:grid;align-items:center;margin:4px auto}
.local-top,.choices,.next{display:flex;align-items:center;justify-content:space-between;gap:7px}
.casa .album,.casa .progress{color:#ffdc8a;font-size:13px;margin:0}
.casa .progress{background:none;border:none;margin-top:3px}
.casa .primary{display:flex;width:100%;margin:12px auto;font-size:16px;min-height:48px}
.casa .choices button{margin:0;flex:1;font-size:14px;padding:4px}
.casa .choices{margin:8px 0}
.casa .choices [aria-pressed=true]{color:#2c1e31;background:#ffca60}
.casa fieldset{margin:8px auto;border:1px solid #795f7d;border-radius:16px;padding:0 8px}
.casa input{display:block;width:100%;padding:10px;font:inherit;min-height:44px;background:#ffedcd;color:#2c1e31;border-radius:16px;border:0;text-align:center;margin:6px auto;user-select:text;-webkit-user-select:text}
.casa .preview{position:sticky;top:-14px;background:#291e32;z-index:2;padding:6px 0}
.preview .diorama{max-width:min(100%,36svh)}
.casa .back{margin-top:0}
.casa ul{padding:0;margin:6px 0;font-size:14px}
.casa li{display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid #56415c;color:#d4bece}
.casa .earned{color:#ffdc83}
.casa details{text-align:left;margin:6px 0}
.casa summary{cursor:pointer;min-height:44px;background:#40304b;padding:12px;border-radius:14px}
.next{justify-content:flex-start;background:#171321;border:1px solid #4d3e51;border-radius:17px;text-align:left;padding:7px 12px}
.next small,.local-top small,.casa small{text-transform:uppercase;letter-spacing:1px;font-size:11px}
.next svg{width:37px;flex-shrink:0}
.diorama,.delivery{position:relative}
.diorama{overflow:hidden;isolation:isolate;border-radius:17px;margin:auto;max-width:min(100%,55svh)}
.barrio{width:100%;height:auto;display:block}
.casa button.spot{position:absolute;transform:translate(-50%,-50%);margin:0;background:transparent;border:0;width:14%;aspect-ratio:1;padding:0}
.barrio .polvo,.barrio .inspector,.barrio .visita{opacity:0}
.barrio .fiamma,.barrio .miso,.barrio .hojas,.barrio .horneada,.barrio .cocinero,.barrio .masa-aire{transform-box:fill-box;transform-origin:50% 95%}
.delivery .diorama{max-width:min(100%,42svh)}
.parcel{position:absolute;width:60px;height:60px;top:50%;left:50%;margin:-30px;pointer-events:none}
.parcel svg{position:absolute;inset:0;width:100%;filter:drop-shadow(0 3px 4px #29182f77)}
.parcel svg:first-child{animation:unpack .64s forwards}
.parcel svg+svg{animation:unpack .5s .24s reverse both}
@keyframes unpack{0%,55%{transform:scale(1) rotate(-5deg);opacity:1}80%{transform:scale(1.18) rotate(7deg)}100%{transform:scale(1.42);opacity:0}}
@keyframes destello{to{opacity:.52}}
@keyframes fuego{to{transform:skewX(-6deg) scaleY(.79)}}
@keyframes amasar{0%,100%{transform:none}30%,44%{transform:translate(18px,-6px) rotate(4deg)}70%,85%{transform:translate(-13px,3px) rotate(-6deg)}}
@keyframes lanzar{0%,28%,78%,100%{transform:translateY(25px) rotateX(63deg)}45%,52%{transform:translateY(-28px) rotateX(20deg) rotate(180deg)}}
@keyframes respirar{to{transform:rotate(4deg) scaleY(.9)}}
@keyframes saludo{35%{transform:translateY(-22px) rotate(10deg)}65%{transform:translateY(-10px) rotate(-12deg)}}
@keyframes abrirLocal{to{transform:translateY(-158px) scaleY(.12);opacity:0}}
.barrio .camino{opacity:0}
@keyframes recorrido{
 0%{opacity:1;transform:translate(-175px,0)}
 20%{opacity:1;transform:translate(-112px,-10px) rotate(2deg)}
 40%{opacity:1;transform:translate(-57px,2px)}
 63%{opacity:1;transform:translate(1px,-10px)}
 88%{opacity:1;transform:translate(10px,-62px) scale(.99)}
 100%{opacity:0;transform:translate(10px,-78px) scale(.98)}
}
@keyframes amanecer{from{filter:brightness(.38);transform:scale(1.22)}to{filter:none;transform:none}}
@keyframes nube{0%{opacity:0}30%{opacity:.95}100%{opacity:0;transform:translateY(-41px)}}
@keyframes llamar{0%,100%{opacity:0;translate:0 25px}15%,80%{opacity:1;translate:0 0}}
@keyframes llamarada{40%{transform:scale(1.4,1.85)}}
@media(prefers-reduced-motion:no-preference){
 .casa .opening .persiana{animation:abrirLocal 1s 1.05s both}
 .casa .opening .camino{animation:recorrido 2.25s linear both}
 .casa .opening .cocinero{animation:aparece 300ms 2s both,amasar 10s ease-in-out 2.3s infinite}
 @keyframes aparece{from{opacity:0}to{opacity:1}}
 .casa .opening .barrio{animation:amanecer 2.4s both}
 .barrio .cliente{animation:charlar 3.2s ease-in-out infinite alternate}
 @keyframes charlar{0%,55%{translate:0 0}80%,100%{translate:0 -4px}}
 .barrio .fiamma{animation:fuego .56s ease-in-out infinite alternate}
 .barrio .cocinero{animation:amasar 10s ease-in-out infinite}
 .barrio .masa-aire{animation:lanzar 6.5s ease-in-out infinite}
 .barrio .miso,.barrio .hojas,.barrio .horneada{animation:respirar 2s ease-in-out alternate infinite}
 .barrio .guirnalda{animation:destello 1.8s alternate infinite}
 .barrio[data-play=oven] .fiamma{animation:llamarada .8s alternate 2}
 .casa .barrio[data-play=chef] .cocinero,.barrio[data-play=cat] .miso{animation:saludo .8s ease-in-out 2}
 .barrio[data-play=flour] .polvo{animation:nube 1.5s both}
 .barrio[data-play=bell] .visita,.barrio[data-play=fruit] .inspector{animation:llamar 2.8s both}
}
.finale .inspector,.finale .visita{opacity:1}
@media(prefers-reduced-motion:reduce){.parcel{display:none}.opening .persiana{display:none}}
@media(max-height:500px){.diorama{max-width:320px}.casa .preview{position:static}}
@media(max-width:365px){dialog.casa{padding:10px}.casa .feedback{font-size:13px}.casa .choices button{font-size:13px}}
`;
