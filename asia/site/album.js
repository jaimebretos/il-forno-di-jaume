import {pistas,normalizar,premio,visible,invitado} from './festival-reglas.js';
import {cromo} from './fiesta-arte.js';
const key='ifj_asia_faroles_v1';
let memory=normalizar(),stored=true;
export function progreso(){
  if(stored)try{
    memory=normalizar(JSON.parse(localStorage.getItem(key)));
  }catch{stored=false}
  return memory;
}
export function guardar(id){
  memory=premio(progreso(),id);
  try{localStorage.setItem(key,JSON.stringify(memory));stored=true}catch{stored=false}
  return memory;
}
export const aviso=()=>stored?'Guardado en este navegador.':'El progreso solo durará hasta que cierres o recargues la página.';
export function sobre(s){
  if(invitado(s))return '<a class="btn envelope" href="#banquete">✉ Tu invitación al banquete →</a>';
  if(s.luces.includes('rio'))return '<a class="link clue" href="#album">Completa el álbum para cenar con Neko →</a>';
  if(s.cromos.length===pistas.length)return '<a class="link clue" href="#festival">Despierta al dragón para cenar con Neko →</a>';
  return '';
}
const fichas={
  gato:['La pata de la suerte','El dueño de la tienda ha perdido la cuenta de sus vidas. Dale tres caricias en la cabeza.','inicio','Ir a la tienda','Tres caricias y Neko ya te confía la caja del puesto.'],
  sakura:['Lluvia de pétalos','En la tienda hay un árbol en flor. Prueba a sacudir la rama más alta.','inicio','Buscar las flores','¡Ha nevado en primavera! A Yuzu le ha caído una flor entre las orejas.'],
  grulla:['El papel dorado','Pesa tres ochos seguidos en la calculadora. Mira quién aterriza junto al arroz.','laboratorio','Abrir la calculadora','Mochi ha doblado el recibo de la compra y le han salido alas.'],
  fugitiva:['La fugitiva','La fruta que tiene prohibida la entrada en el horno se ha escapado. Escribe su nombre en el buscador del recetario.','recetas','Seguir el rastro','¡Pillada! Aquí la piña puede entrar. Eso sí, por la puerta del wok.']
};
export function album(main){
  const s=progreso();
  main.innerHTML=`<a class="back" href="#inicio">← La Bottega</a>
    <div class="album-title"><small>Cuaderno de secretos · ${s.cromos.length} / 4</small>
    <h1>El álbum de Neko</h1>
    <p>Hay cuatro pegatinas escondidas en la cocina. Júntalas y el gato compartirá una receta que jamás serviría en la pizzería.</p></div>
    <div class="worlds collection">${pistas.map((id,i)=>{
      const [title,hint,where,cta,story]=fichas[id],owned=s.cromos.includes(id);
      return `<article class="paper pad ${owned?'got':''}">
        <div class="sticker">${owned?cromo(id):'?'}</div>
        <div><small>0${i+1} · ${owned?'Encontrada':'Por descubrir'}</small>
        <h2>${title}</h2>${owned?`<p>${story}</p>`:`<details><summary>Ver pista</summary><p>${hint}</p><a class="link" href="#${where}">${cta} →</a></details>`}</div>
        </article>`
    }).join('')}</div>
    <div class="actions album-actions">
      ${s.cromos.length===4?'<a class="btn red" href="#receta/pina">Abrir la receta de la fugitiva →</a>':''}
      ${sobre(s)||'<a class="btn" href="#festival">Ir al festival →</a>'}
    </div><p class="note">${aviso()}</p>`;
}
export function recetasAbiertas(recetas){
  const s=progreso();
  return recetas.filter(r=>visible(s,r));
}
export function premioOculto(main,r){
  const juego=r.unlock==='dragon';
  main.innerHTML=`<section class="paper pad locked"><small>Receta secreta</small>
    <h1>El gato guarda la llave</h1><p>${juego?'Enciende los tres faroles del festival y ayuda al dragón en el río.':'Completa el álbum de Neko para abrir esta página del recetario.'}</p>
    <a class="btn red" href="#${juego?'festival':'album'}">${juego?'Ir al festival':'Buscar las pegatinas'} →</a></section>`;
}
export function descubrir(id){
  const [title,,,,story]=fichas[id];
  const old=progreso().cromos.includes(id);
  const s=guardar(id);
  for(const el of document.querySelectorAll('[data-album]'))el.textContent=s.cromos.length+'/4';
  const d=document.getElementById('descubrimiento');
  d.innerHTML=`<div class="sticker">${cromo(id)}</div>
    <small>${old?'Tu colección':'¡Pegatina nueva!'} · ${s.cromos.length}/4</small>
    <h2 id="nombre-cromo">${title}</h2><p>${story}</p>
    <div class="actions">
    ${s.cromos.length===4?'<a class="btn red" href="#receta/pina">Ver receta secreta →</a>':'<a class="btn red" href="#album">Ver el álbum →</a>'}
    ${s.cromos.length===4?sobre(s):''}
    <button class="btn" autofocus>Volver</button></div><p class="note">${aviso()}</p>`;
  d.onclick=e=>{if(e.target===d||e.target.closest('button,a'))d.close()};
  d.showModal();
}
export const esPina=q=>/^(piña|pina)$/i.test(q.trim().normalize('NFC'));
export function fuga(){
  return `<button type="button" class="grab-sticker" id="fugitiva" aria-haspopup="dialog">${cromo('fugitiva')} ¡Atrapa a la fugitiva!</button>`;
}
// Áreas táctiles sobre la ilustración, con controles equivalentes de teclado.
export function tienda(shop){
  return `<div class="puesto">${shop()}
    <button type="button" class="caricia" aria-label="Acariciar a Neko" aria-haspopup="dialog"></button>
    <button type="button" class="rama" aria-label="Sacudir el cerezo" aria-haspopup="dialog"></button>
    <span class="bocadillo" role="status"></span>
  </div>`;
}
export function activarTienda(el){
  const cat=el.querySelector('.caricia'),branch=el.querySelector('.rama'),text=el.querySelector('.bocadillo');
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  let count=0,timer,pending=false;
  const menu=document.getElementById('indice');
  const events=new AbortController();
  function play(id){
    if(media.matches)return;
    const target=el.querySelector(id==='gato'?'.neko-shop':'.tree-shop');
    target.animate([{transform:'rotate(0)'},{transform:'rotate(-7deg) translateY(-9px)'},{transform:'rotate(6deg)'},{transform:'none'}],{duration:480});
    const petals=id==='sakura';
    for(let i=0;i<(petals?22:5);i++){
      const tag=document.createElement('span');
      tag.className=petals?'petal':'heart';
      tag.ariaHidden='true';
      if(!petals)tag.textContent='♥';
      tag.style.left=(petals?82+Math.random()*14:42+i*5)+'%';
      tag.style.top=(petals?20:52)+'%';
      el.append(tag);
      const dx=petals?-el.clientWidth*(.06+Math.random()*.55):(i-2)*18;
      const dy=el.clientHeight*(petals?.69:-.45);
      const a=tag.animate([{opacity:0},{opacity:1,offset:.12},
        {opacity:.95,transform:`translate(${dx*.35}px,${dy*.45}px) rotate(${petals?160:0}deg)`,offset:.57},
        {opacity:0,transform:`translate(${dx}px,${dy}px) rotate(${petals?320:0}deg)`}],
        {duration:petals?1200:760,delay:i*21,fill:'both'});
      a.onfinish=()=>tag.remove();
    }
  }
  function show(id,delay){
    clearTimeout(timer);
    pending=true;
    const open=()=>{
      if(menu.open){menu.addEventListener('close',open,{once:true,signal:events.signal});return}
      pending=false;descubrir(id);
    };
    if(media.matches)open();else timer=setTimeout(open,delay);
  }
  cat.onclick=()=>{
    if(pending)return;
    play('gato');
    clearTimeout(timer);
    text.textContent=['¿Miau?','¡Otra más!','¡Ronroneo ninja!'][count++];
    if(count===3){count=0;text.textContent='';show('gato',640)}
    else timer=setTimeout(()=>{text.textContent=''},1850);
  };
  branch.onclick=()=>{if(pending)return;text.textContent='';play('sakura');show('sakura',1210)};
  return ()=>{clearTimeout(timer);events.abort()};
}
