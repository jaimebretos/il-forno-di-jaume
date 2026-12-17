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
 ['Cocina de noche','De fondo huele a leña. Cada vez estamos más cerca.','Al girar una esquina, mira primero el recorrido de la ronda.',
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
 const dirs=[-7,1,7,-1];
 function room(n){
 const [title,story,tip,raw,...paths]=levels[n],map=raw.replaceAll('/','');
 const all=c=>Array.from(map,(v,i)=>v===c?i:-1).filter(i=>i>=0);
 const routes=paths.map(p=>p.concat(p.slice(1,-1).reverse()));
 const init={p:map.indexOf('S'),b:all('B'),t:0,k:false,pie:false,f:0,used:false};
 const valid=(x,y)=>y>=0&&y<49&&map[y]!=='#'&&Math.abs(y%7-x%7)<=1;
 const plates=all('T'),open=s=>s.k&&plates.every(i=>s.b.includes(i));
 function guards(s){return routes.map(r=>{
 const cell=r[s.t%r.length],next=r[(s.t+1)%r.length],delta=next-cell;
 const sight=[];
 for(let x=cell,i=0;i<2;i++){if(!valid(x,x+delta)||s.b.includes(x+delta))break;x+=delta;sight.push(x)}
 return {cell,next,delta,sight}
 })}
 function move(s,d){
 const y=s.p+d;
 if(!valid(s.p,y))return;
 const b=s.b.slice(),j=b.indexOf(y);
 if(j>=0){
 const z=y+d;
 if(!valid(y,z)||b.includes(z))return;
 b[j]=z;b.sort((a,b)=>a-b);
 }
 const flour=map[y]==='F'&&!s.used;
 const a={p:y,b,t:s.t+1,k:s.k||map[y]==='K',pie:s.pie||map[y]==='P',f:flour?4:Math.max(0,s.f-1),used:s.used||flour};
 const g=guards(s);
 if(g.some(h=>b.includes(h.next)||b.includes(h.cell)))return;
 if(g.some(h=>h.next===y||(h.cell===y&&h.next===s.p))||(!a.f&&guards(a).some(h=>h.sight.includes(y))))return {...a,caught:true};
 return {...a,won:open(a)&&map[y]==='E'};
 }
 return {title,story,tip,map,init,plates,routes,guards,move,open,valid};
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
 return {levels,room,dirs,undoStock};
}

export const gamePage=`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Fuga del Forno · La fuga</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#ffedcd;background:radial-gradient(ellipse at 50% 36%,#503043,#211c2b 59%,#151420);font:600 15px/1.35 ui-rounded,'Trebuchet MS',system-ui,sans-serif;min-height:100svh;display:grid;place-items:center;overscroll-behavior:none}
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
#pad button{font-size:24px;font-weight:900;border-radius:16px;box-shadow:0 3px #140f1d;min-height:49px}
#pad button:first-child{grid-column:2}#pad button:nth-child(2){grid-column:1}
aside,section{display:grid;gap:10px;min-width:0}#keyboard{display:none}dialog{border:2px solid #85617a;border-radius:26px;background:#2c2337;color:inherit;width:min(92%,395px);text-align:center;padding:24px;box-shadow:0 12px 0 #140e19}
dialog::backdrop{background:#100c19cf}dialog button,dialog a{margin:5px}dialog p{color:#e8d1c5}dialog .primary{width:95%}
#rooms{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:18px 0}#rooms button{margin:0;padding:0;font-size:14px}
#rooms .done{background:#27534c}#rooms .selected{outline:2px solid #ffca60}
.hero,.cop{transition:transform .15s ease-out}.float{animation:hop 1.65s ease-in-out infinite alternate}.glimmer{animation:shine 1.8s infinite alternate}
@keyframes hop{to{transform:translateY(-3px)}}@keyframes shine{to{opacity:.35}}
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
</style>
<main><header><a href="/" aria-label="Volver al calabozo">←</a><b>Fuga del Forno</b><button id="map">▦ Salas</button></header>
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
 const {levels,room,dirs,undoStock}=prison(),$=s=>document.querySelector(s),board=$('#board'),dlg=$('dialog');
 const saveKey='ifj_fuga_1';
 let data={best:{},last:0},storage=true;
 try{const x=JSON.parse(localStorage.getItem(saveKey));if(x?.best&&levels[x.last])data=x}catch{storage=false}
 function save(){try{localStorage.setItem(saveKey,JSON.stringify(data))}catch{storage=false}}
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
 const art={
 key:'<circle cx="30" cy="31" r="26" fill="#ffc346" stroke="none" opacity=".23"/><g transform="rotate(42 30 30)" fill="#ffcd49"><path d="M25 25H35V41H43V51H25Z"/><circle cx="30" cy="19" r="14"/><circle cx="30" cy="19" r="5" fill="#684129"/><path d="M21 16q3-7 11-6" fill="none" stroke="#fff4af"/></g>',
 pie:'<g transform="rotate(22 30 30)"><path d="M8 16L32 54 53 16Q30 2 8 16Z" fill="#ffcf54"/><path d="M9 16Q30 5 52 16" stroke="#35202a" stroke-width="14" fill="none"/><path d="M9 16Q30 5 52 16" stroke="#e98437" stroke-width="8" fill="none"/><path d="M25 24h1m11 1h1m-8 12h1" stroke="#c13826" stroke-width="7"/></g>',
 plate:'<rect x="7" y="12" width="46" height="41" rx="9" fill="#945333"/><rect x="7" y="7" width="46" height="41" rx="9" fill="#ffc75b"/><path d="M16 28L30 15 44 28 30 40Z" fill="#895335"/>',
 box:'<rect x="5" y="7" width="50" height="49" rx="6" fill="#a25132"/><rect x="6" y="3" width="48" height="46" rx="5" fill="#ec9f50"/><path d="M13 10H47V42H13Z" fill="#ad613d"/><path d="M14 11L46 41M46 11L14 41" stroke="#ffbf6a" stroke-width="6"/><path d="M11 7H48" stroke="#ffdb92"/>',
 flour:'<path d="M24 17L18 6H42L36 17Q62 52 40 54H20Q-2 52 24 17Z" fill="#90dbf5"/><path d="M21 17H39"/><path d="M18 42l8-10 5 5 5-9 7 14Z" fill="white" stroke="none"/>',
 gate:'<path d="M5 55V26A25 24 0 0 1 55 26V55Z" fill="#61c69a"/><path d="M12 55V26A18 17 0 0 1 48 26V55Z" fill="#164542"/><path d="M30 43V20m-10 10 10-10 10 10" fill="none" stroke="#a9ffb8" stroke-width="6"/>',
 book:'<rect x="9" y="6" width="42" height="49" rx="6" fill="#e8623e"/><path d="M17 7V53"/><circle cx="34" cy="29" r="10" fill="#ffcf54"/>',
 hero:'<ellipse cx="30" cy="53" rx="23" ry="6" fill="#191727" stroke="none"/><path d="M12 54V43Q30 28 48 43V54Z" fill="#fff1d2"/><path d="M19 44L30 54 41 44" fill="#e6432a"/><rect x="8" y="14" width="44" height="32" rx="15" fill="#ffb675"/><path d="M19 29v2m22-2v2" stroke-width="5"/><path d="M30 37q-6-5-14 3 9 5 14 0 5 5 14 0-8-8-14-3" fill="#48222a"/><path d="M12 21L11 15C0 10 8-4 19 1 23-8 38-8 42 1 54-3 60 12 49 15L48 21Z" fill="#fff6de"/><path d="M18 15H42" stroke="#e2bb8a"/>',
 cop:'<path d="M10 55V44Q30 25 50 44V55Z" fill="#557ca4"/><rect x="9" y="13" width="42" height="33" rx="13" fill="#df966c"/><path d="M16 28L25 31M44 28L35 31M25 39H35"/><path d="M10 17Q-5 5 30 1 65 5 50 17L44 22H16Z" fill="#446492"/><path d="M22 8H38L30 17Z" fill="#ffce56"/>'
 };
 const use=k=>'<use href="#'+k+'"/>';
 const icon=k=>'<svg viewBox="0 0 60 60" aria-hidden="true"><g stroke="#281827" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">'+art[k]+'</g></svg>';
 const xy=i=>[26+i%7*60,26+Math.floor(i/7)*60];
 const at=(i,c)=>'<g transform="translate('+xy(i).join(' ')+')">'+c+'</g>';
 const paint=(el,i)=>el.style.transform='translate('+xy(i).join('px,')+'px)';
 let n,r,s,hist,clean;
 function load(id){
 n=id;r=room(n);s=r.init;hist=[];clean=true;data.last=n;save();
 $('h1').textContent=r.title;$('#level').textContent='LA FUGA  /  '+String(n+1).padStart(2,'0')+' DE 14';
 const colors=[['#695363','#735966','#b36a53','#8a4b45'],['#46546a','#4e5e75','#777393','#515371'],['#456160','#4f6b68','#698885','#43625f'],['#624457','#715067','#a65149','#81403f']][Math.floor(n/4)];
 board.innerHTML='<defs>'+Object.entries(art).map(([k,v])=>'<g id="'+k+'">'+v+'</g>').join('')+'<pattern id="danger" width="10" height="10" patternTransform="rotate(40)" patternUnits="userSpaceOnUse"><rect width="4" height="10" fill="#ff8972" opacity=".55"/></pattern></defs><rect x="2" y="2" width="468" height="468" rx="32" fill="#160f1d"/><rect x="7" y="7" width="458" height="458" rx="27" fill="#82504a" stroke="#c98c5c" stroke-width="3"/><rect x="20" y="20" width="432" height="432" rx="11" fill="#2a2033"/>'+
 Array.from(r.map,(v,i)=>at(i,v==='#'?
 '<rect width="60" height="60" rx="5" fill="#352437"/><rect x="1" y="-3" width="58" height="55" rx="5" fill="'+colors[3]+'"/><rect x="1" y="-5" width="58" height="46" rx="5" fill="'+colors[2]+'"/><path d="M6 0H53" stroke="#ffda9d" opacity=".45" stroke-width="4"/><path d="M1 18H59M19 18V41M41 -4V18" stroke="#372339" opacity=".52" stroke-width="4"/>':
 '<rect x="1" y="1" width="58" height="58" rx="6" fill="'+colors[i%2]+'"/><path d="M7 4h43" stroke="#fff" opacity=".1" stroke-width="3"/>'+(i%3?'':'<path d="M6 48h6m2-4h5" stroke="#200f20" opacity=".3" stroke-width="3"/>'))).join('')+
 '<g stroke="#271827" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><g id="bits"></g>'+r.routes.map((_,j)=>'<g class="cop" id="cop'+j+'">'+use('cop')+'<path class="facing" d="M20 5L30 -5 40 5Z" fill="#ff7966"/></g>').join('')+'<g class="hero"><circle cx="30" cy="30" r="29" fill="#ffcb64" stroke="#ffeca9"/><g class="float">'+use('hero')+'</g></g></g>';
 draw();
 }
 function draw(msg){
 const gs=r.guards(s),open=r.open(s);
 const targets=r.plates.filter(i=>s.b.includes(i)).length;
 const key=n===13?'book':'key';
 $('#bits').innerHTML=Array.from(r.map,(v,i)=>{
 let c='';
 if(v==='T')c=use('plate');
 if(v==='E')c=use('gate')+(open?'':'<path d="M12 30H48V53H12Z" fill="#36283a"/><path d="M19 30V53M30 30V53M41 30V53" stroke="#998993"/>');
 if(v==='K'&&!s.k)c='<g class="float">'+use(key)+'</g>';
 if(v==='F'&&!s.used)c=use('flour');
 if(v==='P'&&!s.pie)c=use('pie');
 if(s.b.includes(i))c=use('box')+(v==='T'?'<path d="M17 25l9 9 17-18" fill="none" stroke="#baffae" stroke-width="7"/>':'');
 if(gs.some(g=>g.sight.includes(i)))c='<rect x="2" y="2" width="56" height="56" rx="6" stroke="#ffa18c" fill="url(#danger)" opacity="'+(s.f?'.25':'1')+'"/>'+c;
 return c?at(i,c):'';
 }).join('');
 paint($('.hero'),s.p);gs.forEach((g,j)=>{let el=$('#cop'+j);paint(el,g.cell);el.querySelector('path.facing').setAttribute('transform','rotate('+dirs.indexOf(g.delta)*90+' 30 30)')});
 const stat=(k,ok,t)=>'<span class="'+(ok?'yes':'')+'">'+icon(k)+t+'</span>';
 $('#stats').innerHTML=stat(key,s.k,s.k?'✓':'–')+(r.plates.length?stat('plate',targets===r.plates.length,targets+'/'+r.plates.length):'')+stat('pie',s.pie,s.pie?'✓':'–');
 $('#turn').textContent='Turno '+s.t;refreshUndo();
 $('#tip').textContent=msg||(s.f?'Harina · '+(s.f-1)+' pasos más a cubierto. Evita chocar con los guardias.':open?'¡Puerta abierta! Llega al arco verde.':!s.t?r.tip:!s.k?(n===13?'Recoge el recetario familiar.':'Busca la llave dorada. La porción es opcional.'):'Cubre las placas doradas con cajas.');
 }
 function popup(name,desc,buttons,extra=''){
 dlg.innerHTML='<small>FUGA DEL FORNO</small><h2>'+name+'</h2><p>'+desc+'</p>'+extra;
 buttons.forEach(([label,fn],i)=>{let b=document.createElement('button');b.textContent=label;if(!i&&!dlg.querySelector('.primary'))b.className='primary';b.onclick=()=>{dlg.close();fn?.()};dlg.append(b)});
 if(!dlg.open)dlg.showModal()
 }
 function rooms(){
 popup('Plan de fuga','Elige una sala. Las estrellas cuentan tus logros.',['Volver'].map(x=>[x]),'<div id="rooms"></div>');
 levels.forEach(([title],i)=>{let b=document.createElement('button'),v=data.best[i];b.className=(v?'done ':'')+(i===n?'selected':'');b.disabled=i>0&&!data.best[i-1];b.setAttribute('aria-label',(i+1)+' '+title);b.textContent=(i+1)+(v?' '+'★'.repeat(1+Number(v.pie)+Number(v.clean)):'');b.onclick=()=>{dlg.close();load(i)};$('#rooms').append(b)})
 }
 function retry(){load(n)}
 function undo(){
   if(!dlg.open&&!s.won&&hist.length&&spendUndo()){s=hist.pop();draw()}
 }
 function step(d){
 if(dlg.open)return;
 if(s.won)return finish();
 let a=r.move(s,d);
 if(!a)return draw('Paso bloqueado. Prueba otra dirección.');
 if(a.caught){
   clean=false;
   popup('¡Alto, pizzero!','La patrulla te ha visto. Puedes gastar una carga para volver al turno anterior o reiniciar la sala.',[['Reintentar',retry]],'<button id="escape-capture" class="primary">Deshacer</button>');
   const back=$('#escape-capture');
   back.onclick=()=>{if(spendUndo()){dlg.close();draw()}};
   refreshUndo();
   return;
 }
 hist.push(s);s=a;draw();
 if(s.won)finish();
 }
 function finish(){
 const best=data.best[n]||{};
 data.best[n]={clean:clean||!!best.clean,pie:s.pie||!!best.pie,turns:Math.min(best.turns||Infinity,s.t)};
 data.last=Math.min(n+1,levels.length-1);save();
 popup(n===13?'¡Libertad!':'¡Sala superada!',(n===13?'Con el recetario bajo el brazo llegas a un local vacío. En la puerta cuelga un cartel. «Se traspasa». Fin de la primera fase.':'Siguiente sala · '+levels[n+1][0])+'<br><br>'+s.t+' turnos · Récord '+data.best[n].turns+'<br>★ Salida · '+(s.pie?'★':'☆')+' Porción · '+(clean?'★':'☆')+' Sin capturas'+(storage?'':'<br>El navegador no permite guardar.'),[[n===13?'Ver las salas':'Siguiente sala',n===13?rooms:()=>load(n+1)],['Repetir',retry]]);
 }
 function hint(){popup(r.title,r.story+'<br><br>'+r.tip+'<br><br>Desliza o pulsa una flecha por paso. Cada guardia avanza contigo y mira dos casillas. La harina protege de la vista, pero no de un choque. Las cajas se empujan de una en una. Toca al pizzero para dejar pasar un turno.<br><br>Deshacer recupera una carga cada 10 minutos, hasta 3. También puedes usarla si te atrapan.',[['Entendido']])}
 dlg.oncancel=e=>{if($('#escape-capture'))e.preventDefault()};
 $('main').onselectstart=e=>e.preventDefault();
 $('main').oncontextmenu=e=>e.preventDefault();
 $('#help').onclick=hint;$('#map').onclick=rooms;$('#undo').onclick=undo;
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
 setInterval(()=>{if(!document.hidden&&$('#clock').textContent)refreshUndo()},1000);
 window.addEventListener('storage',e=>{if(e.key===chargeKey)refreshUndo()});
 document.addEventListener('visibilitychange',refreshUndo);
}
