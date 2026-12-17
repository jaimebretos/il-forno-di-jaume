import {campaign} from './campaign.js';
// Cada sala contiene la planta, seguida de los trayectos de ida y vuelta de las patrullas.
export function prison(){
 const levels=[
 ['La celda 404','Me culpan de poner piña. ¡La receta demuestra que soy inocente!','Desliza o usa las flechas. Recoge la llave y llega a la puerta verde.',
 '##...#E/#P.#.../..###../#..K..#/#.###.#/......#/S.##..#'],
 ['La lavandería','Una montaña de ropa es un escondite estupendo.','Empuja la caja hasta que cubra la placa dorada.',
 'E.#..P./..#.#../#...###/..#...K/.#..#../..B.T.#/S...###'],
 ['Cambio de turno','Un paso tuyo, otro suyo. El guardia no mira atrás.','Evita las rayas rojas. Toca al pizzero para dejar pasar un turno.',
 'K..#..E/##.#.##/P..#.../......./##.###./...#.../S#...##',[21,22,23,24,25,26,27]],
 ['El tendedero','Dicen que tras la última sábana se esconde una cena.','Las cajas tapan la vista del guardia.',
 '.P.#..E/.#...#./K##.#../...B.../.#.#.#./...#.../##S..##',[6,13,20,27,34,41]],
 ['El economato','Una nube de harina y hasta el alcaide estornuda.','Pisa el saco azul. Tienes tres pasos a cubierto.',
 'E#...#P/.#.#.#./......./###.###/......./.##F##./K..S...',[14,15,16,17,18,19,20]],
 ['La despensa','El queso está bajo llave. Las cajas pesan como piedras.','Deja la caja sobre la placa y busca la llave.',
 'P...#.E/.##.#../..T.##./#.B...K/...##.#/.#..F../S..#..#',[0,1,2,3,10,17]],
 ['Patio de luces','Dos guardias, una sola ración de harina.','Observa hacia dónde girarán los dos al final del turno.',
 'K.#...E/#...#.#/......./.##F##./......./.#...#./P..#..S',[14,15,16,17,18,19,20],[34,33,32,31,30,29,28]],
 ['La enfermería','En la receta del médico solo pone reposo. ¿O eran 48 horas?','Hay dos placas. Las dos deben quedar cubiertas.',
 'E..#..P/##...##/.T...T./..B.B../#..#..#/..###../S..K...'],
 ['Cocina de noche','De fondo huele a leña. Cada vez estamos más cerca.','Si una caja le corta el paso, el guardia da media vuelta.',
 'P.#...E/..#.#.#/..T.B../##..#../...##F./.#....#/S..#K..',[17,16,15,14,7,0]],
 ['La cámara fría','Hace tanto frío que hasta la mozzarella tirita.','Cruza la cámara y vuelve con la llave.',
 'K..#P../...#.../.#...#./...F.../.#...#./..B.T../S..#..E',[2,9,16,23,30],[4,11,18,25]],
 ['La sala de calderas','El túnel se abre con dos contrapesos.','Deja espacio para rodear las cajas antes de empujar.',
 'E..#..K/.#...#./.T.B.../#..#..#/....#../.B..TF./S..#..P',[2,9,10,11,4]],
 ['El archivo','¡Ahí está! La llave dorada abre el archivo de recetas.','Recoge la llave y atraviesa el pasillo de los dos guardias.',
 '..K#..E/.#...#./...#.../.#F#.#./..B..T./.#...#./P..#..S',[0,7,14,21,28,35,42],[48,41,34,27,20,13,6]],
 ['El despacho','Don Congelato firmó la denuncia. Guárdate esa pista.','Coloca las dos cajas mientras el guardia se aleja.',
 'E.#...P/..T.B../.#...#./...F.../.#...#./K.B.T../..S.#..',[21,22,23,24,25,26,27]],
 ['El último túnel','Tras esa puerta hay un local vacío. Y un horno que aún funciona.','Recupera el recetario, activa ambas placas y sal al amanecer.',
 'K..#..E/......./..B.T../.#.F.#./..T.B../......./S..#..P',[0,7,8,9,10,11,12,13,6],[35,36,37,38,39,40,41]]
 ];
 const {chapters,jobs}=campaign();
 for(const [name,story,item,map,...paths] of jobs){
   const tip=map.includes('L')?'Toca el timbre para levantar la persiana.':
     map.includes('O')?'Entra en un horno para salir por el otro.':
     levels.length>=28?'Recoge las piezas en orden, empezando por el 1.':
     map.includes('I')?'Reúne todo el botín y ve a la puerta verde.':'Recoge el botín y llega a la puerta verde.';
   levels.push([name,story,tip,map,...paths]);
 }
 const dirs=[-7,1,7,-1];
 function room(n){
 const [title,story,tip,raw,...paths]=levels[n],map=raw.replaceAll('/','');
 const all=c=>Array.from(map,(v,i)=>v===c?i:-1).filter(i=>i>=0);
 const chapter=chapters.findIndex(c=>n<c.end);
 const loot=jobs[n-14]?.[2]||(n===13?'book':'key');
 const items=['K','I','J'].map(c=>map.indexOf(c)).filter(i=>i>=0);
 const ordered=chapter>=2, ovens=all('O'),locked=map.includes('L');
 const routes=paths.map(p=>p.concat(p.slice(1,-1).reverse()));
 const init={p:map.indexOf('S'),b:all('B'),t:0,patrol:routes.map(()=>0),k:false,bag:0,bell:!locked,pie:false,f:0,used:false};
 const valid=(x,y)=>y>=0&&y<49&&map[y]!=='#'&&Math.abs(y%7-x%7)<=1;
 const plates=all('T'),open=s=>s.bell&&s.k&&plates.every(i=>s.b.includes(i));
 // Cada patrulla tiene su propio índice en el trayecto de ida y vuelta.
 // El índice simétrico representa la misma casilla en sentido contrario.
 function guards(s){return routes.map((route,i)=>{
   const length=route.length;
   const index=s.patrol[i],cell=route[index];
   const forward=(index+1)%length,reverse=(length-index+1)%length;
   let nextIndex=s.b.includes(route[forward])?reverse:forward;
   if(s.b.includes(route[nextIndex]))nextIndex=index;
   const next=route[nextIndex];
   const delta=next===cell?route[forward]-cell:next-cell;
   const sight=[];
   for(let x=cell,i=0;i<2;i++){
     if(!valid(x,x+delta)||(!s.bell&&map[x+delta]==='D')||s.b.includes(x+delta))break;
     x+=delta;sight.push(x);
   }
   return {cell,next,nextIndex,delta,sight};
 })}
 function move(s,d){
 let y=s.p+d;
 if(!valid(s.p,y)||(!s.bell&&map[y]==='D'))return;
 const entry=y;
 if(d&&map[y]==='O')y=ovens[0]===y?ovens[1]:ovens[0];
 const b=s.b.slice(),j=b.indexOf(y);
 if(j>=0){
 const z=y+d;
 if(!valid(y,z)||b.includes(z)||map[z]==='O'||(!s.bell&&map[z]==='D'))return;
 b[j]=z;b.sort((a,b)=>a-b);
 }
 const flour=map[y]==='F'&&!s.used;
 const item=items.indexOf(y);
 const bag=item>=0&&(!ordered||s.bag===(1<<item)-1)?s.bag|(1<<item):s.bag;
 const a={p:y,b,t:s.t+1,k:bag===(1<<items.length)-1,bag,bell:s.bell||map[y]==='L',pie:s.pie||map[y]==='P',f:flour?4:Math.max(0,s.f-1),used:s.used||flour};
 // Resolver con las cajas ya empujadas. Una caja no puede ocupar la
 // casilla de un guardia, pero sí puede interrumpir su recorrido.
 const g=guards({...s,b});
 if(g.some(h=>b.includes(h.cell)))return;
 a.patrol=g.map(h=>h.nextIndex);
 if(g.some(h=>h.next===y||h.next===entry||(h.cell===entry&&h.next===s.p))||(!a.f&&guards(a).some(h=>h.sight.includes(y))))return {...a,caught:true};
 return {...a,won:open(a)&&map[y]==='E'};
 }
 return {title,story,tip,map,init,plates,routes,guards,move,open,valid,chapter,loot,items,ordered,ovens,locked};
 }
 // Guardamos solo el instante de recarga completa. Gastar otra carga no
 // reinicia el tiempo que ya ha transcurrido para la primera.
 function undoStock(fullAt,now){
   const interval=10*60*1000,max=3;
   const pending=Math.min(max*interval,Math.max(0,fullAt-now));
   const missing=Math.ceil(pending/interval);
   return {
     count:max-missing,
     seconds:missing?Math.ceil((pending-(missing-1)*interval)/1000):0,
     afterUse:missing<max?now+pending+interval:null
   };
 }
 return {levels,room,dirs,undoStock,chapters};
}

export const gamePage=`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Fuga del Forno · La fuga</title>
<style>
*{box-sizing:border-box}html{background:#151420}#entrada:target{display:block!important;background:#1a141c}body.cinema{position:fixed;inset:0;overflow:hidden}#entrada{position:fixed;inset:0;z-index:10;overflow:hidden}body{margin:0;color:#ffedcd;background:radial-gradient(ellipse at 50% 36%,#503043,#211c2b 59%,#151420);font:600 15px/1.35 ui-rounded,'Trebuchet MS',system-ui,sans-serif;min-height:100svh;display:grid;place-items:center;overscroll-behavior:none}
body,main,main *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
main{--top:max(9px,env(safe-area-inset-top));--bottom:max(12px,env(safe-area-inset-bottom));width:min(100%,520px);padding:var(--top) 14px var(--bottom);display:grid;gap:9px}
main svg{-webkit-user-drag:none}button svg{pointer-events:none}
header,.row,.status{display:flex;align-items:center;justify-content:space-between;gap:7px}
header{border-bottom:1px solid #ffffff24;padding-bottom:7px}b,h1,h2{font-family:Georgia,serif;letter-spacing:-.04em}b{font-size:23px}h1,h2{margin:0;font-size:clamp(25px,6.8vw,33px);line-height:1.15}small{font-size:11px;font-weight:900;color:#ffc563;letter-spacing:1.6px}
button,a{color:inherit;cursor:pointer;background:#382d42;border:1px solid #69536a;border-radius:15px;min-width:44px;min-height:44px;font:inherit;display:inline-flex;align-items:center;justify-content:center;text-decoration:none;touch-action:manipulation;gap:6px;padding:0 12px}
button:active{transform:translateY(2px)}button:disabled{opacity:.42;cursor:default}
button:focus-visible,a:focus-visible{outline:3px solid #ffbd51}
.primary{color:#351923;background:#ffca60;border-color:#ffe698;box-shadow:0 4px #a95a34}
#board{display:block;width:min(100%,max(192px,100svh - 384px - var(--top) - var(--bottom)));margin:auto;touch-action:none;user-select:none;filter:drop-shadow(0 8px 0 #16101f);cursor:pointer}
.row{min-height:57px}.row>div{flex:1}.row h1{font-size:clamp(20px,5.75vw,26px)}
.row button,#help{height:44px;padding:0 10px;border-radius:14px}
.row button{padding:0 8px;color:#ffdd97}.row #retry{color:#f3ded4}
.row button svg,#help svg{width:21px;height:21px}
#undo:disabled{opacity:1;color:#c7b5c3;background:#302738;border-color:#514358}
#undo span{display:grid;font-size:13px;font-variant-numeric:tabular-nums;line-height:1.16}
#undo time{color:#f7ce8c;font-size:11px}
.status{font-size:14px;min-height:44px}
#turn{font-variant-numeric:tabular-nums;white-space:nowrap}
#help{color:#ffdc8a;font-size:14px;gap:4px}
#stats{display:flex;gap:4px}#stats span{display:flex;align-items:center;gap:3px;background:#1a1524;border-radius:13px;padding:5px;color:#cbbacc;font-size:13px}#stats .yes{color:#ffdc80;background:#563b2c}#stats svg{width:21px;height:21px}
#tip{font-size:14px;min-height:46px;text-align:center;display:grid;align-content:center;color:#fae3c9;margin:0 auto}
#pad{display:grid;gap:8px;grid-template-columns:repeat(3,1fr);margin:0 auto;width:min(100%,320px)}
#pad button{font-size:24px;font-weight:900;border-radius:16px;box-shadow:inset 0 3px #ffe699,inset 0 -4px #e99542,0 4px #140f1d;min-height:49px}
#pad button:first-child{grid-column:2}#pad button:nth-child(2){grid-column:1}
aside,section{display:grid;gap:10px;min-width:0}#keyboard{display:none}dialog{border:2px solid #85617a;border-radius:26px;background:#2c2337;color:inherit;width:min(92%,395px);text-align:center;padding:24px;box-shadow:0 12px 0 #140e19}
dialog::backdrop{background:#100c19cf}dialog button,dialog a{margin:5px}dialog p{color:#e8d1c5}dialog .primary{width:95%}
#rooms{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:14px 0}#rooms button{margin:0;padding:0;font-size:14px}
#rooms .done{background:#27534c}#rooms .selected{outline:2px solid #ffca60}
.hero,.cop{transition:transform .15s ease-out}.float{animation:hop 1.65s ease-in-out infinite alternate}.glimmer{animation:shine 1.8s ease-in-out infinite alternate}
@keyframes hop{to{transform:translateY(-3px)}}@keyframes shine{to{opacity:.64}}
@media(max-width:729px){
 #tip{font-size:13px;min-height:53px}
 #stats span{padding:4px}#stats svg{width:20px;height:20px}
}
@media(max-width:359px){
 main{padding-inline:9px}.row,.status{gap:4px}b{font-size:19px}
 #stats{gap:2px}#stats span{gap:1px;font-size:12px;padding:4px 3px}
 #help{padding:0 6px}.status,#help{font-size:13px}
}
@media(max-width:1023px) and (orientation:portrait), (max-width:729px) and (min-height:491px),(max-width:599px){
 aside{display:contents}section{grid-row:4}#pad{width:min(100%,340px)}
}
@media(min-width:730px) and (orientation:landscape), (min-width:1024px),(min-width:600px) and (max-height:490px){
 main{width:min(96%,1020px);grid-template-columns:1.5fr minmax(288px,1fr);gap:24px;align-items:center}
 header{grid-column:1/-1}section{grid-column:1;grid-row:2}aside{grid-column:2;grid-row:2;gap:18px}
 #board{width:min(100%,100svh - 98px - var(--top) - var(--bottom))}
 #keyboard{display:block;text-align:center;font-size:13px;color:#cbbacc}
 #tip{font-size:16px;min-height:65px}#pad button{min-height:60px}
}
@media(max-height:700px){
 main{--top:max(5px,env(safe-area-inset-top));--bottom:max(7px,env(safe-area-inset-bottom))}
 main,section,aside{gap:5px}#pad button{min-height:44px}#keyboard{display:none}header{padding-bottom:2px}
 .row{min-height:53px}#tip{min-height:40px;font-size:13px}
 #board{width:min(100%,max(184px,100svh - 334px - var(--top) - var(--bottom)))}
}
@media(max-height:700px) and (min-width:730px), (max-height:490px) and (min-width:600px){
 main{padding-inline:4px}#board{width:min(100%,100svh - 65px - var(--top) - var(--bottom))}
 .row h1{font-size:21px}#tip{font-size:13px}
}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
body[data-chapter="1"]{background:radial-gradient(ellipse at 50% 36%,#674033,#33252b 60%,#1d1720)}
body[data-chapter="2"]{background:radial-gradient(ellipse at 50% 36%,#384d5a,#222a39 60%,#16131f)}
body[data-chapter="3"]{background:radial-gradient(ellipse at 50% 36%,#523768,#2b1f3a 60%,#151420)}
.row>div{min-width:0}.row h1{line-height:1.04;text-wrap:balance}.row small{letter-spacing:1px}
#rooms button{flex-direction:column;gap:0;line-height:1.1;min-height:48px;border-radius:12px}
#rooms span{font-size:11px;color:#ffcb54;letter-spacing:-.7px}
dialog{max-height:92svh;overscroll-behavior:contain}
dialog .shop{width:100%;display:block;margin:10px auto}
dialog:has(#rooms){width:min(96%,440px);padding:16px}
dialog:has(#rooms) p{margin:4px 0 10px}
#chapters{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}
#chapters button{font-size:12px;padding:3px;margin:0;display:grid;gap:1px;line-height:1.16;min-height:55px}
#chapters span{font:700 16px Georgia,serif}
#chapters [aria-pressed=true]{color:#2c1e31;background:#ffca60}
dialog h3{margin:12px 0 3px;font-size:16px}
.subtitle,.result{font-size:14px;color:#e8d1c5}
.score,.result{color:#ffdc91}.result{margin:10px 0}
.reward svg{width:68px;height:68px}
@media(max-width:359px){.status,#help{font-size:12px}.row h1{font-size:18px}.row small{font-size:10px}#stats svg{width:18px}dialog:has(#rooms){padding:10px}}
</style>
<main><header><a href="/" aria-label="Volver al calabozo">←</a><b>Fuga del Forno</b><button id="casaLink" hidden>Mi local</button><button id="map">▦ Salas</button></header>
<aside><div class="row"><div><small id="level"></small><h1></h1></div><button id="undo" aria-label="Deshacer" title="Deshacer · Una carga cada 10 minutos, máximo 3" disabled>
<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4 3 10l6 6M4 10h10a6 6 0 0 1 0 12h-2"/></svg>
<span><span id="charges"></span><time id="clock"></time></span></button>
<button id="retry" aria-label="Reiniciar sala" title="Reiniciar sala">
<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M21 4v6h-6M21 10a9 9 0 1 0 0 5"/></svg></button></div>
<div class="status"><span id="turn">Turno 0</span><div id="stats"></div>
<button id="help"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 17c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9ZM10 20h4m-3 3h2M10 8l2 2 2-2"/></svg>Pista</button></div>
<p id="tip" role="status"></p>
<div id="pad"><button class="primary" data-dir="-7" aria-label="Arriba"><svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24"><path transform="rotate(0 12 12)" d="M12 20V4m-7 7 7-7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
<button class="primary" data-dir="-1" aria-label="Izquierda"><svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24"><path transform="rotate(270 12 12)" d="M12 20V4m-7 7 7-7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button class="primary" data-dir="7" aria-label="Abajo"><svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24"><path transform="rotate(180 12 12)" d="M12 20V4m-7 7 7-7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button class="primary" data-dir="1" aria-label="Derecha"><svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24"><path transform="rotate(90 12 12)" d="M12 20V4m-7 7 7-7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
<div id="keyboard">Flechas o WASD · Espacio para esperar · Z para deshacer</div></aside>
<section><svg id="board" viewBox="0 0 472 472" role="img" aria-label="Tablero de la fuga, siete por siete"></svg></section></main>
<dialog id="modal"></dialog><script src="/fuga/game.js"></script></html>`;

export function startGame(){
 const {levels,room,dirs,undoStock,chapters}=prison(),$=s=>document.querySelector(s),board=$('#board'),dlg=$('dialog');
 const saveKey='ifj_fuga_1';
 let data={best:{},last:0},storage=true;
 try{const x=JSON.parse(localStorage.getItem(saveKey));if(x?.best&&levels[x.last])data=x}catch{storage=false}
 function save(){try{localStorage.setItem(saveKey,JSON.stringify(data))}catch{storage=false}}
 // La versión de 14 salas guardaba la última como destino al terminar.
 if(!data.campaign&&data.best[13]&&data.last===13)data.last=14;
 data.campaign=2;
 const chargeKey='ifj_fuga_undo_1';
 let fullAt=0;
 function refreshUndo(){
   try{
     const saved=Number(localStorage.getItem(chargeKey));
     if(Number.isSafeInteger(saved)&&saved>=0)fullAt=saved;
   }catch{}
   const stock=undoStock(fullAt,Date.now());
   const {count,seconds}=stock;
   const time=seconds?Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):'';
   const label='Deshacer · '+count+' de 3 cargas'+(time?' · Siguiente en '+time:'');
   if($('#undo').getAttribute('aria-label')!==label){
     $('#charges').textContent=count+'/3';
     $('#clock').textContent=time;
     $('#undo').setAttribute('aria-label',label);
   }
   $('#undo').disabled=!hist.length||!count||s.won;
   const back=dlg.open&&$('#escape-capture');
   if(back){
     back.disabled=!count;
     back.textContent=count?'Deshacer · '+count+'/3':'Sin cargas · '+time;
   }
   return stock;
 }
 function spendUndo(){
   const {afterUse}=refreshUndo();
   if(afterUse===null)return false;
   fullAt=afterUse;
   try{localStorage.setItem(chargeKey,String(fullAt))}catch{storage=false}
   return true;
 }
 const twinkle='<path class="glimmer" d="M48 2l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="#fff6ae" stroke="none"/>';
 const blush='<g fill="#f78878" stroke="none"><ellipse cx="14" cy="37" rx="4" ry="2.6"/><ellipse cx="46" cy="37" rx="4" ry="2.6"/></g>';
 const eyes='<path d="M20 31v2m20-2v2" stroke-width="5.6"/><path d="M19 30h.1m20 0h.1" stroke="#fff" stroke-width="1.7"/>';
 const shadow='<ellipse cx="30" cy="53" rx="25" ry="5" fill="#211829" opacity=".5" stroke="none"/>';
 const art={
 ...fornoArt(),
 key:shadow+'<g transform="rotate(42 30 30)"><path d="M25 25H35V41H43V51H35V56H25Z" fill="#ffb932"/><circle cx="30" cy="19" r="15" fill="#ffdc61"/><path d="M30 26Q19 18 25 15Q28 13 30 16Q32 13 35 15Q41 18 30 26Z" stroke-width="2.5" fill="#9e5531"/><path d="M20 15q3-6 10-6" fill="none" stroke="#fffaca"/></g>'+twinkle,
 pie:shadow+'<g transform="rotate(20 30 30)"><path d="M6 17 26 52Q30 60 34 52L54 17Q30 1 6 17Z" fill="#ffcb4b"/><path d="M7 17Q30 3 53 17" stroke="#35202a" stroke-width="14" fill="none"/><path d="M7 17Q30 3 53 17" stroke="#ee8a3c" stroke-width="8" fill="none"/><path d="M11 14Q20 9 28 9" stroke="#ffd28a" stroke-width="3"/><g stroke="none" fill="#db472d"><circle cx="19" cy="21" r="4.3"/><circle cx="37" cy="19" r="5"/><circle cx="30" cy="43" r="3.5"/></g><path d="M22 30v1m16-1v1" stroke-width="4.5"/><path d="M27 33q3 5 6 0" stroke-width="2.5" fill="none"/></g>'+twinkle,
 plate:'<rect x="5" y="12" width="50" height="43" rx="11" fill="#945333"/><rect x="5" y="6" width="50" height="43" rx="11" fill="#ffc75b"/><path d="M15 27L30 14 45 27 30 41Z" fill="#895335"/><path d="M11 17q2-6 9-6" stroke="#fff4b7" fill="none"/>',
 box:shadow+'<rect x="4" y="6" width="52" height="51" rx="9" fill="#9d5030"/><rect x="4" y="3" width="52" height="48" rx="8" fill="#f5a655"/><path d="M12 11H48V43H12Z" fill="#ae613c"/><path d="M13 11L47 43M47 11L13 43" stroke="#ffc37b" stroke-width="6"/><path d="M11 7H43" stroke="#ffdb92"/><path d="M10 10h.2M50 10h.2M10 44h.2M50 44h.2" stroke="#643733"/>',
 flour:shadow+'<path d="M21 16 15 6Q23 1 29 6Q37 0 45 6L39 16Q67 54 41 54H19Q-7 54 21 16Z" fill="#abebff"/><path d="M20 16h20" stroke="#384768" stroke-width="6"/><path d="M20 16h20" stroke="#679ade" stroke-width="2.5"/><path d="M19 32v1m22-1v1" stroke-width="4.5"/><path d="M27 35q3 5 6 0" fill="none" stroke-width="2.5"/><path d="M14 47Q21 39 28 46Q38 41 46 47" fill="#fff" stroke="#fff"/>',
 gate:'<path d="M4 55V27A26 24 0 0 1 56 27V55Z" fill="#6eddaf"/><path d="M11 55V27A19 17 0 0 1 49 27V55Z" fill="#194345"/><path d="M30 43V20m-10 10 10-10 10 10" fill="none" stroke="#baffcc" stroke-width="6"/><path d="M6 55H54" stroke="#c1ffd9" stroke-width="4"/>',
 book:'<rect x="9" y="6" width="42" height="49" rx="6" fill="#e8623e"/><path d="M17 7V53"/><circle cx="34" cy="29" r="10" fill="#ffcf54"/>'+twinkle,
 hero:shadow+`
  <path d="M14 54V45Q30 28 46 45V54Z" fill="#fff1d2"/>
  <path d="M17 44L30 54 43 44" fill="#ef5340" stroke="#ad3836"/>
  <rect x="7" y="13" width="46" height="34" rx="16" fill="#ffca91"/>
  ${blush}${eyes}
  <path d="M30 37q-5-5-13 3 8 6 13 1 5 5 13-1-8-8-13-3" fill="#5b302c" stroke-width="2.4"/>
  <path d="M10 22V16C-1 11 8-5 18 1 22-8 38-8 42 1 55-4 61 12 50 16V22Q30 26 10 22Z" fill="#fff8df"/>
  <path d="M18 10l2 8m20-8-2 8M15 19h30" fill="none" stroke="#ecc89e" stroke-width="3"/>
  <path d="M21 3q5-7 14-4" stroke="#fff" fill="none"/>`,
 cop:shadow+`
  <path d="M11 54V44Q30 25 49 44V54Z" fill="#557dc9"/>
  <path d="M23 46l7 6 7-6" fill="#ffd75e" stroke-width="2"/>
  <path d="M7 27 5 6Q5 2 10 4L24 15H36L50 4Q55 2 55 6L53 27C63 56-3 56 7 27Z" fill="#e9b181"/>
  <path d="M10 20 9 10 16 17m34 3 1-10-7 7" fill="#ee8786" stroke="none"/>
  <path d="M16 40Q30 27 44 40Q31 51 16 40" fill="#fff1d5" stroke="none"/>
  ${blush}${eyes}
  <path d="M28 34h4l-2 2Zm-4 4q3 4 6-1 3 5 6 1M9 34l-6-2m6 6-6 2m48-6 6-2m-6 6 6 2" fill="none" stroke-width="2.2"/>
  <path d="M14 19 10 9Q30-4 50 9L46 19Z" fill="#6696e6"/>
  <path d="M13 18H47Q45 27 30 24Q15 27 13 18Z" fill="#3c507c"/>
  <path d="M24 9H36L34 16 30 19 26 16Z" stroke-width="2.5" fill="#ffda60"/>`
 };
 const use=k=>'<use href="#'+k+'"/>';
 const icon=k=>'<svg viewBox="0 0 60 60" aria-hidden="true"><g stroke="#281827" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">'+art[k]+'</g></svg>';
 const xy=i=>[26+i%7*60,26+Math.floor(i/7)*60];
 const at=(i,c)=>'<g transform="translate('+xy(i).join(' ')+')">'+c+'</g>';
 const paint=(el,i)=>el.style.transform='translate('+xy(i).join('px,')+'px)';
 // Adornos fijos sobre los muros. Los caminos se mantienen despejados.
 const ornaments={
   window:`<path d="M13 40V21a17 16 0 0 1 34 0V40Z" fill="#383556"/><path d="M16 38V23Q30 32 44 23V38Z" fill="#57588a" stroke="none"/>
    <path d="M31 10a9 9 0 1 0 10 12Q30 23 31 10" fill="#ffe59e" stroke="none"/><path d="M20 20v1m14 10v.3" stroke="#fff1bb"/><path d="M10 41h40" stroke="#422b40" stroke-width="7"/><path d="M10 40h40" stroke="#e8b288"/>`,
   sprout:`<path d="M18 26H42L39 45H21Z" fill="#c66950"/><path d="M17 29H43" stroke="#693942" stroke-width="8"/><path d="M17 28H43" stroke="#ffa26e" stroke-width="4"/>
    <path d="M29 24Q13 30 10 11Q29 10 29 24" fill="#82bf89"/><path d="M30 26Q25 6 48 5Q47 27 30 26" fill="#acd985"/><path d="M31 24 39 15" stroke="#46836a" stroke-width="2.5"/>`,
   lamp:`<path d="M30 2V12" stroke-width="5"/><rect x="18" y="14" width="24" height="29" rx="10" fill="#ed9562"/><rect class="glimmer" x="22" y="18" width="16" height="19" rx="6" fill="#fff5a9" stroke="none"/><path d="M15 16 25 7H35L45 16ZM19 41h22" fill="#804555"/>`,
   pan:`<path d="M25 29 43 7" stroke-width="10"/><path d="M25 29 43 7" stroke="#e5a078" stroke-width="4"/><circle cx="24" cy="30" r="15" fill="#514059"/><path d="M14 30q2-9 10-10" fill="none" stroke="#b0a7c8"/>`,
   linen:`<path d="M2 7Q30 20 58 7" fill="none"/><path d="M14 11 31 14 28 32Q28 43 15 40L9 37 10 30 15 30Z" fill="#f2aaa1"/><path d="M35 14 49 11 50 31 55 32 54 38Q35 45 36 32Z" fill="#a2cde1"/><path d="M22 8v9m20-9v9" stroke="#ffd893"/>`,
   books:`<rect x="10" y="10" width="11" height="30" rx="2" fill="#dd7d65"/><rect x="21" y="5" width="12" height="35" rx="2" fill="#83b7a3"/><path d="M33 15 44 11 52 37 42 40Z" fill="#f2b862"/><path d="M14 17h3m8-3h4" stroke="#ffe0a2"/><path d="M8 41h44" stroke-width="6"/>`,
   oven:`<path d="M8 41V29a22 22 0 0 1 44 0V41Z" fill="#b95b45"/><path d="M16 41V30a14 14 0 1 1 28 0V41Z" fill="#402239"/><path d="M29 19Q50 40 30 40Q16 40 23 27L27 31Z" class="glimmer" fill="#ffad46" stroke="none"/><path d="M6 43h48" stroke-width="6"/>`,
   heart:`<rect x="12" y="8" width="36" height="34" rx="9" fill="#fff2dd"/><path d="M30 36Q10 19 23 16Q27 15 30 20Q33 15 37 16Q50 19 30 36Z" fill="#e9656c" stroke="none"/>`,
   snow:`<path d="M30 7V42M14 15 46 34M14 34 46 15M24 10l6 5 6-5M24 40l6-5 6 5" fill="none" stroke="#e2ffff" stroke-width="4"/>`
 };
 // Una paleta y unos detalles propios para cada sala, de la celda al túnel.
 const themes=[
   ['#735267','#835e72','#d88773','#a45155',{0:'window',5:'sprout',17:'lamp',34:'sprout'}],
   ['#566781','#637691','#98a6d9','#656da0',{2:'linen',11:'linen',20:'sprout',29:'lamp',47:'linen'}],
   ['#575673','#696285','#cb907d','#995f68',{3:'window',7:'lamp',13:'lamp',31:'sprout'}],
   ['#66708a','#737e97','#daa4a0','#ac747a',{3:'linen',8:'linen',12:'sprout',31:'linen',48:'sprout'}],
   ['#745759','#886363','#e3a167','#ad6d47',{1:'pan',5:'sprout',22:'books',26:'lamp'}],
   ['#755569','#845f76','#d38b72','#965265',{4:'pan',9:'books',19:'sprout',31:'lamp',48:'pan'}],
   ['#426660','#4c786d','#91bd91','#527e74',{2:'lamp',7:'sprout',13:'lamp',23:'lamp',26:'sprout',45:'lamp'}],
   ['#58637e','#667693','#caa6c7','#997d9c',{3:'heart',7:'sprout',13:'sprout',31:'heart',38:'books'}],
   ['#425973','#4e6a80','#b0838b','#835369',{2:'window',11:'pan',13:'lamp',21:'sprout',25:'oven',36:'pan',41:'sprout'}],
   ['#536585','#5e7698','#97c1da','#6084ab',{3:'snow',15:'snow',19:'snow',45:'lamp'}],
   ['#744955','#865460','#da8868','#ac5341',{3:'lamp',21:'oven',24:'oven',27:'oven',45:'pan'}],
   ['#594b6a','#695879','#bc8a77','#834f5d',{3:'window',8:'books',12:'books',24:'lamp',36:'books',40:'books'}],
   ['#735560','#815d6a','#d89b6f','#a5685b',{2:'books',15:'lamp',19:'books',33:'sprout',46:'books'}],
   ['#745371','#86617b','#e6a078','#b66a57',{3:'sprout',22:'lamp',26:'lamp',45:'oven'}]
 ];
 function district(id){
   const quarter=id<21?0:id<28?1:id<38?2:id<48?3:id<58?4:5;
   const [floor,alt,brick,edge,details]=[
     ['#57746b','#638577','#e8af83','#a66852',['sprout','pan','linen']],
     ['#825561','#956671','#e69d73','#b46551',['lamp','oven','sprout']],
     ['#4c6578','#56768b','#d0a5b2','#986579',['books','pan','sprout']],
     ['#735168','#865b72','#efbd8e','#be7959',['books','window','lamp']],
     ['#5a5278','#635d86','#af94c8','#75659e',['oven','lamp','window']],
     ['#3b4966','#465878','#7da6bf','#4c6e9a',['snow','window','books']]
   ][quarter];
   const decor={};let offset=id;
   for(let i=0;i<49;i++)if(r.map[i]==='#'&&offset++%2===0)decor[i]=details[Math.floor(offset/2)%details.length];
   return [floor,alt,brick,edge,decor];
 }
 function tiles(id){
   const [floor,alternate,brick,edge,decor]=themes[id]||district(id);
   const ground=(color)=>`<rect x="1" y="1" width="58" height="58" rx="9" fill="${color}"/>
     <path d="M4 48Q4 57 13 57H47Q56 57 56 48" fill="none" stroke="#1b2032" stroke-width="3" opacity=".16"/>
     <path d="M6 10q0-5 8-5h32" fill="none" stroke="#ffe3c3" opacity=".19" stroke-width="3"/>`;
   const wall=`<rect x="1" y="0" width="58" height="59" rx="9" fill="${edge}" stroke="#342234" stroke-width="3"/>
     <rect x="1" y="-3" width="58" height="51" rx="9" fill="${brick}" stroke="#432b42" stroke-width="3"/>
     <path d="M3 22H57M20 23V46M41-1V21" stroke="#45273f" opacity=".46" stroke-width="4"/>
     <path d="M7 8Q7 2 15 2H34M47 2h3M26 27H49" fill="none" stroke="#ffdfa1" opacity=".52" stroke-width="3"/>`;
   const paw='<g fill="#251e35" opacity=".22" transform="translate(17 16) rotate(-23 12 12)"><ellipse cx="12" cy="17" rx="8" ry="6"/><circle cx="3" cy="9" r="3"/><circle cx="12" cy="5" r="3.5"/><circle cx="21" cy="9" r="3"/></g>';
   const definitions='<defs><g id="wall">'+wall+'</g><g id="tile0">'+ground(floor)+'</g><g id="tile1">'+ground(alternate)+'</g><g id="paw">'+paw+'</g></defs>';
   return definitions+Array.from(r.map,(v,i)=>{
     if(v==='#')return at(i,use('wall')+(decor[i]?'<g stroke="#402a40" stroke-width="3.3" stroke-linejoin="round" stroke-linecap="round">'+ornaments[decor[i]]+'</g>':''));
     const detail=v==='.'&&(i+id)%11===0?use('paw'):i%4?'':'<path d="M9 45h6m2-4h3" stroke="#30263a" opacity=".25" stroke-width="3"/>';
     return at(i,use('tile'+(i%2))+detail);
   }).join('');
 }
 let n,r,s,hist,clean;
 const casa=createCasa({data,art,dlg,load,save,rooms,room,levels,icon,current:()=>({n,won:s.won})});
 function unlockHome(){
   const unlocked=!!data.best[13];
   $('#casaLink').hidden=!unlocked;
   $('header b').hidden=unlocked;
 }
 $('#casaLink').onclick=()=>casa.home();
 function load(id){
 n=id;r=room(n);s=r.init;hist=[];clean=true;data.last=n;save();
 $('h1').textContent=r.title;$('#level').textContent=chapters[r.chapter].name.toUpperCase()+' · '+String(n+1).padStart(2,'0')+'/'+levels.length;
 document.title=r.title+' · Fuga del Forno';
 document.body.dataset.chapter=r.chapter;
 board.innerHTML='<defs>'+Object.entries(art).map(([k,v])=>'<g id="'+k+'">'+v+'</g>').join('')+'<pattern id="danger" width="12" height="12" patternTransform="rotate(40)" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#832c48" opacity=".55"/><rect width="5" height="12" fill="#ff8577" opacity=".8"/></pattern></defs>'+
 '<rect x="2" y="2" width="468" height="468" rx="34" fill="#160f1d"/><rect x="7" y="7" width="458" height="458" rx="29" fill="#9e6053" stroke="#f6bf80" stroke-width="3"/><rect x="15" y="15" width="442" height="442" rx="19" fill="#40273f" stroke="#673840" stroke-width="3"/><rect x="23" y="22" width="426" height="428" rx="12" fill="#34273e"/>'+
 [19,453].map(x=>[19,453].map(y=>'<circle cx="'+x+'" cy="'+y+'" r="5" fill="#ffcf8a" stroke="#633647" stroke-width="2"/>').join('')).join('')+
 tiles(n)+
 '<g stroke="#271827" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><g id="bits"></g>'+r.routes.map((_,j)=>'<g class="cop" id="cop'+j+'">'+use('cop')+'<path class="facing" d="M19 4L30 -7 41 4Z" fill="#ffa68c"/></g>').join('')+'<g class="hero"><circle cx="30" cy="30" r="29" fill="#ffcb64" stroke="#ffeca9"/><g class="float">'+use('hero')+'</g></g></g>';
 draw();
 }
 function countBag(){return r.items.filter((_,i)=>s.bag&(1<<i)).length}
 function tipText(){
   if(r.open(s))return '¡Puerta abierta! Llega al arco verde.';
   if(!s.t)return r.tip;
   if(!s.bell)return 'Toca el timbre dorado para subir la persiana.';
   if(!s.k&&r.ordered)return 'Busca la pieza '+(countBag()+1)+' de '+r.items.length+'.'+(r.ovens.length?' Los hornos violetas están conectados.':'');
   if(!s.k&&r.chapter===1)return 'Recoge el botín. La porción es opcional.';
   if(!s.k)return n===13?'Recoge el recetario familiar.':'Busca la llave dorada. La porción es opcional.';
   return 'Cubre las placas doradas con cajas.';
 }
 function itemArt(i){
   const slot=r.items.indexOf(i);
   if(slot===-1||s.bag&(1<<slot))return '';
   const index=r.ordered?'<g stroke-width="2.5"><circle cx="45" cy="13" r="13" fill="'+(slot===countBag()?'#ffe185':'#f3edff')+'"/><text x="45" y="20" text-anchor="middle" font-weight="900" font-size="20" stroke="none" fill="#261b2e">'+(slot+1)+'</text></g>':'';
   return '<g class="float">'+use(r.loot)+index+'</g>';
 }
 function shop(){
   const count=levels.filter((_,i)=>data.best[i]).length;
   const stars=levels.reduce((sum,_,i)=>sum+rating(i),0);
   return shopScene(Math.max(0,count-14),stars);
 }
 function rating(i){
   const best=data.best[i];
   return best?1+Number(!!best.pie)+Number(!!best.clean):0;
 }
 function draw(msg){
 const gs=r.guards(s),open=r.open(s);
 const targets=r.plates.filter(i=>s.b.includes(i)).length;
 const key=r.loot;
 $('#bits').innerHTML=Array.from(r.map,(v,i)=>{
 let c=itemArt(i);
 if(v==='O')c=use('portal');
 if(v==='L'&&!s.bell)c='<g class="float">'+use('bell')+'</g>';
 if(v==='D'&&!s.bell)c=use('shutter');
 if(v==='T')c=use('plate');
 if(v==='E')c=use('gate')+(open?'':'<path d="M12 30H48V53H12Z" fill="#36283a"/><path d="M19 30V53M30 30V53M41 30V53" stroke="#998993"/>');
 if(v==='F'&&!s.used)c=use('flour');
 if(v==='P'&&!s.pie)c=use('pie');
 if(s.b.includes(i))c=use('box')+(v==='T'?'<circle cx="30" cy="27" r="16" fill="#28665d"/><path d="M20 26l7 7 13-14" fill="none" stroke="#baffae" stroke-width="5"/>':'');
 if(gs.some(g=>g.sight.includes(i)))c='<rect x="2" y="2" width="56" height="56" rx="6" stroke="#ffa18c" fill="url(#danger)" opacity="'+(s.f?'.25':'1')+'"/>'+c;
 return c?at(i,c):'';
 }).join('');
 paint($('.hero'),s.p);gs.forEach((g,j)=>{let el=$('#cop'+j);paint(el,g.cell);el.querySelector('path.facing').setAttribute('transform','rotate('+dirs.indexOf(g.delta)*90+' 30 30)')});
 const stat=(k,ok,t)=>'<span class="'+(ok?'yes':'')+'">'+icon(k)+t+'</span>';
 $('#stats').innerHTML=stat(key,s.k,s.k?'✓':r.items.length>1?countBag()+'/'+r.items.length:'–')+(r.plates.length?stat('plate',targets===r.plates.length,targets+'/'+r.plates.length):'')+stat('pie',s.pie,s.pie?'✓':'–');
 $('#turn').textContent='Turno '+s.t;refreshUndo();
 $('#tip').textContent=msg||(s.f?'Harina · '+(s.f-1)+' pasos más a cubierto. Evita chocar con los guardias.':tipText());
 }
 function popup(name,desc,buttons,extra=''){
 dlg.className='';
 dlg.innerHTML='<small>FUGA DEL FORNO</small><h2>'+name+'</h2><p>'+desc+'</p>'+extra;
 buttons.forEach(([label,fn],i)=>{let b=document.createElement('button');b.textContent=label;if(!i&&!dlg.querySelector('.primary'))b.className='primary';b.onclick=()=>{dlg.close();fn?.()};dlg.append(b)});
 if(!dlg.open)dlg.showModal()
 }
 function rooms(which=r.chapter){
   const page=chapters[which],locked=which>0&&!data.best[page.first-1];
   const totals=levels.reduce((sum,_,i)=>sum+rating(i),0);
   let count=0;
   for(let i=page.first;i<page.end;i++)if(data.best[i])count++;
   const progress=count+' / '+(page.end-page.first)+' salas';
   popup('Tu aventura','<span class="score">★ '+totals+' / '+(levels.length*3)+'</span>',[['Volver al juego']],
     shop()+'<div id="chapters"></div><h3>'+page.name+' · '+progress+'</h3><div class="subtitle">'+page.subtitle+
     (locked?' Termina la sala '+page.first+' para entrar.':'')+'</div><div id="rooms"></div>');
   chapters.forEach((c,i)=>{
     const btn=document.createElement('button');
     btn.innerHTML='<span>'+['I','II','III','IV'][i]+'</span>'+c.name;
     btn.setAttribute('aria-pressed',String(i===which));
     btn.onclick=()=>{rooms(i);$('#chapters button[aria-pressed=true]').focus({preventScroll:true})};
     $('#chapters').append(btn);
   });
   for(let i=page.first;i<page.end;i++){
     const btn=document.createElement('button');
     btn.className=(data.best[i]?'done ':'')+(i===n?'selected':'');
     btn.disabled=i>0&&!data.best[i-1];
     btn.setAttribute('aria-label',(i+1)+' · '+levels[i][0]+' · '+rating(i)+' estrellas');
     btn.innerHTML=(i+1)+'<span>'+(btn.disabled?'–':'★'.repeat(rating(i))+'☆'.repeat(3-rating(i)))+'</span>';
     btn.onclick=()=>{dlg.close();load(i)};
     $('#rooms').append(btn);
   }
   dlg.scrollTop=0;
 }
 function retry(){load(n)}
 function undo(){
   if(!dlg.open&&!s.won&&hist.length&&spendUndo()){s=hist.pop();draw()}
 }
 function step(d){
 if(dlg.open)return;
 if(s.won)return finish();
 let a=r.move(s,d);
 if(!a)return draw(!s.bell&&r.map[s.p+d]==='D'?'Busca el timbre dorado para abrir la persiana.':'Paso bloqueado. Prueba otra dirección.');
 if(a.caught){
   clean=false;
   popup('¡Alto, pizzero!','¡Miau! Te han descubierto. Usa una carga para deshacer el paso o reinicia la sala.',[['Reintentar',retry]],'<button id="escape-capture" class="primary">Deshacer</button>');
   const back=$('#escape-capture');
   back.onclick=()=>{if(spendUndo()){dlg.close();draw()}};
   refreshUndo();
   return;
 }
 const entry=s.p+d;
 const wrong=r.ordered&&r.items.indexOf(a.p)>countBag();
 const msg=wrong?'Sigue el orden. Busca la pieza '+(countBag()+1)+'.':
   !s.bell&&a.bell?'¡Persiana abierta!':entry!==a.p?'¡Has cruzado la chimenea!':
   !s.pie&&a.pie?'¡Porción secreta!':null;
 hist.push(s);s=a;draw(msg);
 if(entry!==a.p){const player=$('.hero');player.style.transition='none';player.getBoundingClientRect();player.style.removeProperty('transition')}
 if(s.won)finish();
 }
 function finish(){
   const previous=localProgress(data).stars;
   const first=!data.best[n];
   const best=data.best[n]||{};
   data.best[n]={clean:clean||!!best.clean,pie:s.pie||!!best.pie,turns:Math.min(best.turns||Infinity,s.t)};
   const chapter=chapters[r.chapter],last=n===levels.length-1,change=n+1===chapter.end;
   data.last=Math.min(n+1,levels.length-1);save();
   const title=change?chapter.final:r.chapter?'¡Encargo cumplido!':'¡Sala superada!';
   const message=change?chapter.ending:'<strong>Siguiente sala · '+levels[n+1][0]+'</strong><br>'+levels[n+1][1];
   const primary=last?'Ver mi local':change?'Empezar · '+chapters[r.chapter+1].name:'Siguiente sala';
   if(n>=13){
     unlockHome();
     const stats=s.t+' turnos · Récord '+Number(data.best[n].turns)+'<br>★ Salida · '+(s.pie?'★':'☆')+' Porción · '+(clean?'★':'☆')+' Sin capturas';
     casa.result({title,message:message+(!storage?'<br>El navegador no permite guardar.':''),primary,
       stats,first,number:n+1,previous});
     return;
   }
   const trophy='<div class="reward">'+icon(r.loot)+'</div>';
   popup(title,message+(!storage?'<br>El navegador no permite guardar.':''),
     [[primary,()=>load(n+1)],['Repetir',retry]],
     trophy+'<div class="result">'+s.t+' turnos · Récord '+data.best[n].turns+'<br>★ Salida · '+(s.pie?'★':'☆')+' Porción · '+(clean?'★':'☆')+' Sin capturas</div>');
 }
 function hint(){
   const objectives=[
     r.ordered?'Reúne las piezas en orden, del 1 al '+r.items.length+'.':r.chapter?'Reúne el botín en cualquier orden.':'',
     r.locked?'Pisa el timbre para subir la persiana azul.':'',
     r.ovens.length?'Los hornos violetas son un atajo de ida y vuelta.':'',
     r.plates.length?'Empuja las cajas de una en una hasta las placas.':'',
     r.routes.length?'Los gatos vigilan dos casillas y dan la vuelta ante una caja. Toca al pizzero para pasar un turno.':'',
     r.map.includes('F')?'La harina te oculta durante tres pasos. Evita los choques.':''
   ];
   popup(r.title,r.story+'<br><br>'+[...new Set([r.tip,...objectives.filter(Boolean)])].join(' ')+'<br><br>Deshacer recupera una carga cada 10 minutos, hasta 3.',[['Entendido']]);
 }
 dlg.oncancel=e=>{if($('#escape-capture'))e.preventDefault()};
 $('main').onselectstart=e=>e.preventDefault();
 $('main').oncontextmenu=e=>e.preventDefault();
 $('#help').onclick=hint;$('#map').onclick=()=>rooms();$('#undo').onclick=undo;
 $('#retry').onclick=()=>popup('¿Reiniciar la sala?','Conservarás tus logros anteriores.',[['Reiniciar',retry],['Seguir jugando']]);
 document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>step(+b.dataset.dir));
 document.addEventListener('keydown',e=>{
 if(dlg.open||e.altKey||e.ctrlKey||e.metaKey)return;
 const key=e.key.toLowerCase(),d={arrowup:-7,w:-7,arrowdown:7,s:7,arrowleft:-1,a:-1,arrowright:1,d:1,' ':0}[key];
 if(key==='z'){if(!e.repeat)undo();return}
 if(key===' '&&e.target.closest('button,a'))return;
 if(d!==undefined){e.preventDefault();if(!e.repeat)step(d)}
 });
 let start;
 board.onpointerdown=e=>{if(e.isPrimary){start=[e.clientX,e.clientY];board.setPointerCapture(e.pointerId)}};
 board.onpointercancel=()=>start=null;
 board.onpointerup=e=>{
 if(!start||!e.isPrimary)return;
 let dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;
 if(Math.hypot(dx,dy)<14){
 const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(board.getScreenCTM().inverse());
 dx=Math.floor((point.x-26)/60)-s.p%7;dy=Math.floor((point.y-26)/60)-Math.floor(s.p/7);
 if(!dx&&!dy)return step(0);
 }
 step(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):7*Math.sign(dy));
 };
 load(data.last);
 unlockHome();
 if(data.best[13]){
   $('#entrada').remove();
   if(location.hash==='#entrada')history.replaceState(null,'',location.pathname+location.search);
   casa.home(data.last===14&&!data.best[14]&&!data.localName);
 }else enterForno(board,art.hero);
 setInterval(()=>{if(!document.hidden&&$('#clock').textContent)refreshUndo()},1000);
 window.addEventListener('storage',e=>{if(e.key===chargeKey)refreshUndo()});
 document.addEventListener('visibilitychange',refreshUndo);
}
