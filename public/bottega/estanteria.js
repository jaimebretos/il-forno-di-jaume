import {room, spine, grimoire, bindings, validBindings} from './estanteria-art.js?v=2';

const originales=['El libro rojo','La harina','El agua','La levadura','El amasado','El tomate','El horno'];
const key='ifj_estante_regreso_v2';
const ordered=[1,2,3,4,5,6,0];
export const solved=row=>ordered.every((n,i)=>n===row[i]) && row.length===7;
const valid=row=>Array.isArray(row) && row.length===7 && ordered.every(n=>row.includes(n));

export function deal(previous=[]){
  let row;
  do {
    row=[...ordered];
    for(let i=6;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [row[i],row[j]]=[row[j],row[i]];
    }
  } while(row[6]===0 || row.join()===previous.join());
  return {row,covers:bindings()};
}

// Conserva la partida al recorrer La Bottega. Una entrada nueva reparte
// otra, salvo al volver del interior del libro en la misma pestaña.
let current;
function restore(){
  if(current)return current;
  try {
    const saved=JSON.parse(sessionStorage.getItem(key));
    sessionStorage.removeItem(key);
    if(valid(saved?.row) && validBindings(saved.covers))return saved;
  }catch{}
  return deal();
}

export function game(initial=deal()){
  const s={row:[...initial.row],covers:initial.covers,cursor:0,held:null};
  function move(direction){
    if(direction!==1 && direction!==-1)return;
    const next=s.cursor+direction;
    if(next<0 || next>6)return;
    if(s.held!==null) [s.row[s.cursor],s.row[next]]=[s.row[next],s.row[s.cursor]];
    s.cursor=next;
  }
  function action(){
    if(s.held!==null){
      s.held=null;
      return solved(s.row)?'win':'drop';
    }
    if(solved(s.row))return 'open';
    s.held=s.cursor;
    return 'take';
  }
  function cancel(){
    if(s.held===null)return;
    while(s.cursor!==s.held)move(Math.sign(s.held-s.cursor));
    s.held=null;
  }
  function shuffle(){
    Object.assign(s,deal(s.row),{cursor:0,held:null});
  }
  return {s,move,action,cancel,shuffle};
}

const arrow='<svg aria-hidden="true" viewBox="0 0 32 32"><path d="M27 16H5m10-10L5 16l10 10" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const again='<svg class="lib-again" aria-hidden="true" viewBox="0 0 32 32"><path d="M7 10a11 11 0 1 1-1 10M6 4v8h8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 11l8 5-8 5Z" fill="currentColor"/></svg>';
const mix='<svg class="lib-mix" aria-hidden="true" viewBox="0 0 32 32"><path d="M4 23h3c8 0 9-14 16-14h4M4 9h3q3 0 6 4m6 7q2 3 5 3h3M24 5l4 4-4 4m0 6 4 4-4 4" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export function shelf(){
  return `<section class="lib" id="estanteria" aria-labelledby="lib-title">
    <div class="lib-room">
      <h2 id="lib-title">La Biblioteca</h2>
      <p class="lib-hint" id="lib-hint">Ordena los tomos del&nbsp;1&nbsp;al&nbsp;6 y deja el rojo sobre la cinta.</p>
      ${room()}
    </div>
    <div class="lib-desk">
      <div class="lib-feedback">
        <span class="lib-status" role="status" aria-atomic="true"></span>
        <button type="button" class="lib-unlock" hidden>Abrir</button>
      </div>
      <div class="lib-controls" role="group" aria-label="Estantería" aria-describedby="lib-hint">
        <button type="button" aria-label="Izquierda" aria-keyshortcuts="ArrowLeft">${arrow}${mix}</button>
        <button type="button" class="lib-grab">Coger</button>
        <button type="button" aria-label="Derecha" aria-keyshortcuts="ArrowRight">${arrow}${again}</button>
      </div>
    </div>
    <dialog class="lib-dialog" aria-labelledby="lib-secret">
      <div class="lib-stage">${grimoire()}</div>
      <div class="lib-prompt"><h3 id="lib-secret">Libro prohibido</h3></div>
    </dialog>
  </section>`;
}

export function mountShelf(el,{titles=originales,openBook}={}){
  const {s,move,action,cancel,shuffle}=game(restore());
  const $=selector=>el.querySelector(selector);
  const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const row=$('.lib-row'), pointer=$('.lib-pointer'), status=$('.lib-status');
  const dialog=$('.lib-dialog'), book=$('.lib-tome'), unlock=$('.lib-unlock');
  const [left,grab,right]=el.querySelectorAll('.lib-controls button');
  let celebration=false, finale, opening, travel;
  const done=()=>s.held===null && solved(s.row);
  const remember=()=>{current={row:[...s.row],covers:s.covers}};
  const books=titles.map((title,n)=>{
    const g=document.createElementNS('http://www.w3.org/2000/svg','g');
    g.onclick=()=>{
      if(dialog.open || celebration || done())return;
      const target=s.row.indexOf(n);
      while(s.cursor!==target)move(Math.sign(target-s.cursor));
      paint();
      grab.focus({preventScroll:true});
    };
    row.append(g);
    return g;
  });
  const x=i=>90+i*70;
  function bindBooks(){
    books.forEach((g,n)=>g.innerHTML=spine(n,s.covers[n]));
    const h=s.covers[0].height;
    // Centro del candado, en las mismas coordenadas SVG que el gato.
    el.style.setProperty('--lock-y',(341-h+Math.round(h*.36))+'px');
    remember();
  }
  function paint(){
    const holding=s.held!==null, complete=done(), id=s.row[s.cursor];
    s.row.forEach((n,i)=>{
      const active=!complete && i===s.cursor;
      books[n].style.transform='translate('+x(i)+'px,'+(active?(holding?305:329):341)+'px)';
      books[n].classList.toggle('lib-active',active);
    });
    if(holding && books[id]!==row.lastElementChild)row.append(books[id]);
    pointer.style.transform='translateX('+x(s.cursor)+'px)';
    el.classList.toggle('lib-held',holding);
    el.classList.toggle('lib-done',complete);
    el.classList.toggle('lib-placed',s.row[6]===0);
    $('.lib-controls').setAttribute('aria-label','Estantería de izquierda a derecha: '+s.row.map(n=>n||'libro rojo').join(', '));
    unlock.hidden=!(holding && id===0);
    grab.textContent=complete?'Abrir el libro':holding?(id?'Soltar':'Dejar'):'Coger';
    left.setAttribute('aria-label',complete?'Mezclar libros':'Izquierda');
    right.setAttribute('aria-label',complete?'Repetir animación':'Derecha');
    left.title=complete?'Mezclar libros':'Izquierda';
    right.title=complete?'Repetir animación':'Derecha';
    if(complete){
      left.removeAttribute('aria-keyshortcuts');
      right.removeAttribute('aria-keyshortcuts');
    }else{
      left.setAttribute('aria-keyshortcuts','ArrowLeft');
      right.setAttribute('aria-keyshortcuts','ArrowRight');
    }
    left.setAttribute('aria-disabled',String(celebration || (!complete && s.cursor===0)));
    right.setAttribute('aria-disabled',String(celebration || (!complete && s.cursor===6)));
    grab.setAttribute('aria-disabled',String(celebration));
    if(complete){
      status.textContent=celebration?'¡Se ha despertado!':'¡El libro se ha tragado al gato!';
    }else if(holding){
      status.textContent=id?'Tomo '+id+' en la mano · Hueco '+(s.cursor+1)+' de 7':'Libro prohibido';
    }else{
      status.textContent=id?'Tomo '+id+' · '+titles[id]:titles[id];
    }
  }
  function frameScene(){
    // Si los mandos están a la vista pero el gato queda detrás de la
    // cabecera, encuadra solo el dibujo y deja espacio para el salto.
    const art=$('.lib-art').getBoundingClientRect();
    const top=(document.querySelector('.mast')?.getBoundingClientRect().bottom || 0)+art.width*.08;
    const bottom=window.innerHeight-8;
    if(art.top>=top && art.bottom<=bottom)return;
    const margin=Math.max(0,(bottom-top-art.height)/2);
    window.scrollBy({top:art.top-top-margin,behavior:reduce()?'instant':'smooth'});
  }
  function celebrate(){
    if(celebration)return;
    frameScene();
    celebration=true;
    paint();
    el.classList.add('lib-finale');
    books.slice(1).forEach((b,i)=>{
      if(!reduce() && b.animate)b.firstElementChild.animate(
        [{translate:'0 0'},{translate:'0 -14px'},{translate:'0 0'}],{duration:380,delay:180+i*85});
    });
    finale=setTimeout(finish,reduce()?100:4400);
  }
  function finish(){
    clearTimeout(finale);
    celebration=false;
    el.classList.remove('lib-finale');
    paint();
  }
  function step(dir){
    if(celebration || dialog.open || done())return;
    move(dir);paint();
  }
  function pickup(){
    if(celebration || dialog.open)return;
    const result=action();
    if(result==='open'){reveal();return}
    if(result!=='take')remember();
    if(result==='win'){celebrate();return}
    paint();
    if(result==='drop' && !reduce() && pointer.animate){
      books[s.row[s.cursor]].firstElementChild.animate(
        [{translate:'0 -6px'},{translate:'0 4px'},{translate:'0 0'}],{duration:285});
    }
  }
  left.onclick=()=>{
    if(celebration || dialog.open)return;
    if(!done()){step(-1);return}
    shuffle();bindBooks();paint();
    grab.focus({preventScroll:true});
  };
  right.onclick=()=>done()?celebrate():step(1);
  grab.onclick=pickup;
  unlock.onclick=reveal;
  $('.lib-desk').onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||celebration||done())return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();step(e.key==='ArrowLeft'?-1:1);
    }else if(e.key==='Escape'){
      cancel();paint();grab.focus({preventScroll:true});
    }
  };

  function enter(){
    if(!dialog.isConnected || !dialog.open)return;
    // No se confirma un movimiento pendiente por abrir el libro.
    try{sessionStorage.setItem(key,JSON.stringify(current))}catch{}
    if(openBook){reset();openBook();return}
    location.assign('/bottega/accademia/#libro');
  }
  function reveal(){
    if(dialog.open || celebration || !(done() || (s.held!==null && s.row[s.cursor]===0)))return;
    dialog.showModal();
    if(reduce()){enter();return}
    if(book.animate){
      const from=books[0].getBoundingClientRect(),to=book.getBoundingClientRect();
      const dx=from.x+from.width/2-to.x-to.width/2,dy=from.y+from.height/2-to.y-to.height/2;
      book.animate([
        {transform:'translate('+dx+'px,'+dy+'px) rotateY(-76deg) scale(.5)'},
        {transform:'translateY(-8px) rotateY(8deg) scale(1.05)',offset:.8},
        {transform:'none'}
      ],{duration:580,easing:'cubic-bezier(.2,.8,.2,1)'});
    }
    opening=setTimeout(()=>{
      dialog.classList.add('lib-opening');
      travel=setTimeout(enter,2370);
    },820);
  }
  function reset(){
    clearTimeout(opening);clearTimeout(travel);
    dialog.classList.remove('lib-opening');
    if(dialog.open)dialog.close();
  }
  dialog.oncancel=reset;
  bindBooks();paint();
  return ()=>{
    reset();
    if(celebration)finish();
    if(s.held!==null){cancel();paint()}
  };
}
