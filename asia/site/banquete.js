import {postal} from './fiesta-arte.js';
import {platos} from './vajilla.js';
import {recetas} from './cocina.js';
import {progreso} from './album.js';
import {invitado} from './festival-reglas.js';
import {etapasCompletas} from './escuela.js';

export const cenas=[
  ['gyoza','pina','luna'],
  ['bao','yakisoba','dorayaki'],
  ['onigiri','japchae','mango']
];

// La postal no necesita red ni permisos. Las referencias del portal viajan
// dentro del propio dibujo. Si el navegador no exporta PNG se ofrece el SVG.
export function recuerdo(dibujo,defs){
  return dibujo.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1440" ')
    .replace(/^(<svg [^>]+>)/,(_,start)=>start+'<defs>'+defs+'</defs>');
}
export const simbolos=['aura','glint','roof','lantern','sakura','cat-head'];
function guardar(art,link){
  const defs=simbolos.map(id=>document.getElementById(id).outerHTML).join('');
  const vector=recuerdo(art,defs);
  const image=new Image();
  let url=URL.createObjectURL(new Blob([vector],{type:'image/svg+xml;charset=utf-8'}));
  link.download='Banquete-de-medianoche.svg';
  link.href=url;
  image.onload=()=>{
    if(!link.isConnected)return;
    try{
      const canvas=document.createElement('canvas');
      canvas.width=1920;canvas.height=1440;
      canvas.getContext('2d').drawImage(image,0,0);
      canvas.toBlob(png=>{
        if(!png||!link.isConnected)return;
        URL.revokeObjectURL(url);
        url=URL.createObjectURL(png);
        link.href=url;
        link.download='Banquete-de-medianoche.png';
      },'image/png');
    }catch{/* Sigue disponible la postal vectorial. */}
  };
  image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(vector);
  return ()=>URL.revokeObjectURL(url);
}
export function banquete(main){
  const estado=progreso();
  if(!invitado(estado)){
    main.innerHTML=`<section class="locked paper pad"><small>Una mesa para cuatro</small>
      <h1>La cena todavía no está lista</h1><p>Reúne las cuatro pegatinas y despierta al dragón para sentarte a la mesa.</p>
      <div class="actions"><a class="btn red" href="#album">El álbum →</a><a class="btn" href="#festival">El festival →</a></div></section>`;
    return;
  }
  const etapas=etapasCompletas();
  let menu=0,release;
  main.innerHTML=`<section class="dinner">
    <a class="back" href="#festival">← Festival</a>
    <small>La última mesa · Solo con invitación</small><h1>El banquete de medianoche</h1>
    <p>Se han cerrado los puestos. Long ha seguido el olor de la cena y Neko te ha guardado un sitio.</p>
    <div id="postal"></div>
    <div class="actions"><button class="btn">Cambiar menú ↻</button><span id="descarga"></span></div>
    <p class="note">${etapas.every(Boolean)?'¡Ocho estrellas! Neko luce la corona de la Accademia.':'Cada etapa completa de la Accademia convierte una luz del cielo en una estrella. ¿Qué pasará al reunir las ocho?'}</p>
    <a class="link" href="#accademia">Ver mis sellos →</a>
  </section>`;
  function servir(){
    release?.();
    const cena=cenas[menu].map(id=>recetas.find(r=>r.id===id));
    const dibujo=postal(cena.map(r=>platos[r.art]),etapas);
    main.querySelector('#postal').innerHTML=`<figure class="paper">${dibujo}</figure>
       <div class="courses" aria-live="polite">${cena.map(r=>`<a href="#receta/${r.id}">${r.name} →</a>`).join('')}</div>`;
    const link=document.createElement('a');
    link.className='btn red';link.textContent='Guardar postal ↓';
    main.querySelector('#descarga').replaceChildren(link);
    release=guardar(dibujo,link);
  }
  main.querySelector('button').onclick=()=>{menu=(menu+1)%cenas.length;servir()};
  servir();
  return ()=>release();
}
