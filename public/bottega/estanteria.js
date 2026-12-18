import { room, spine, grimoire } from './estanteria-art.js';

const titles = ['El libro rojo', 'La harina', 'El agua', 'La levadura', 'El amasado', 'El tomate', 'El horno'];
const key = 'ifj_bottega_estante_v1';
const first = [3,1,2,0,6,4,5];
const solved = row => row.join() === '1,2,3,0,4,5,6';
const valid = row => Array.isArray(row) && row.length===7 && row[3]===0 &&
  row.every(n=>Number.isInteger(n) && n>=0 && n<=6) && new Set(row).size===7;
function restore(){
  try {
    const row=JSON.parse(localStorage.getItem(key));
    if(valid(row)) return row;
  } catch {}
  return [...first];
}

export function game(row=first){
  const s={row:[...row], cursor:0, held:null};
  // El rojo ocupa el centro. Al pasar por él se desplazan solo los numerados.
  function move(direction){
    let next=s.cursor+direction;
    if(s.held!==null && next===3) next+=direction;
    if(next<0 || next>6) return;
    if(s.held!==null) [s.row[s.cursor],s.row[next]]=[s.row[next],s.row[s.cursor]];
    s.cursor=next;
  }
  function action(){
    if(!s.row[s.cursor]) return 'red';
    if(s.held!==null){
      s.held=null;
      return solved(s.row)?'win':'drop';
    }
    if(solved(s.row)){
      do {
        const a=[1,2,3,4,5,6];
        for(let i=5;i>0;i--){
          const j=Math.floor(Math.random()*(i+1));
          [a[i],a[j]]=[a[j],a[i]];
        }
        a.splice(3,0,0);
        s.row=a;
      } while(solved(s.row));
      s.cursor=0;
      return 'shuffle';
    }
    s.held=s.cursor;
    return 'take';
  }
  function cancel(){
    if(s.held===null)return;
    while(s.cursor!==s.held) move(Math.sign(s.held-s.cursor));
    s.held=null;
  }
  return {s,move,action,cancel};
}

const arrow = '<svg aria-hidden="true" viewBox="0 0 32 32"><path d="M27 16H5m10-10L5 16l10 10" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export function shelf(){
  return `<section class="lib" id="estanteria" aria-labelledby="lib-title">
    <div class="lib-room">
      <h2 id="lib-title">La Biblioteca</h2>
      <p class="lib-hint" id="lib-hint">Ordena los tomos del&nbsp;1&nbsp;al&nbsp;6, de izquierda a derecha.</p>
      ${room()}
    </div>
    <div class="lib-desk">
      <div class="lib-status" role="status" aria-atomic="true"></div>
      <div class="lib-controls" role="group" aria-label="Estantería" aria-describedby="lib-hint">
        <button type="button" aria-label="Izquierda" aria-keyshortcuts="ArrowLeft">${arrow}</button>
        <button type="button" class="lib-grab">Coger</button>
        <button type="button" aria-label="Derecha" aria-keyshortcuts="ArrowRight">${arrow}</button>
      </div>
    </div>
    <dialog class="lib-dialog" aria-labelledby="lib-secret">
      <div class="lib-stage">${grimoire()}</div>
      <div class="lib-prompt">
        <h3 id="lib-secret">Libro prohibido</h3>
        <p>Alguien ha escondido algo entre sus páginas…</p>
        <div><button type="button" class="lib-open" autofocus>Abrir</button>
        <button type="button" class="lib-leave">Dejar</button></div>
      </div>
    </dialog>
  </section>`;
}

export function mountShelf(el){
  const {s,move,action,cancel}=game(restore());
  const $=selector=>el.querySelector(selector);
  const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const row=$('.lib-row'), pointer=$('.lib-pointer'), status=$('.lib-status');
  const dialog=$('.lib-dialog'), book=$('.lib-tome');
  const [left,grab,right]=el.querySelectorAll('.lib-controls button');
  const books=titles.map((title,n)=>{
    const g=document.createElementNS('http://www.w3.org/2000/svg','g');
    g.innerHTML=spine(n);
    g.onclick=()=>{
      if(dialog.open)return;
      if(s.held===null) s.cursor=s.row.indexOf(n);
      else if(n!==0){
        const target=s.row.indexOf(n);
        while(s.cursor!==target) move(Math.sign(target-s.cursor));
      }
      paint();
      grab.focus({preventScroll:true});
    };
    row.append(g);
    return g;
  });
  const x=i=>90+i*70;
  function paint(){
    const holding=s.held!==null, done=!holding && solved(s.row);
    const id=s.row[s.cursor];
    s.row.forEach((n,i)=>{
      const active=i===s.cursor;
      books[n].style.transform='translate('+x(i)+'px,'+(active?(holding?305:329):341)+'px)';
      books[n].classList.toggle('lib-active',active);
    });
    // Durante el cruce, dibujar el tomo sujeto por encima del resto.
    if(holding && books[id]!==row.lastElementChild)row.append(books[id]);
    pointer.style.transform='translateX('+x(s.cursor)+'px)';
    el.classList.toggle('lib-held',holding);
    el.classList.toggle('lib-done',done);
    $('.lib-controls').setAttribute('aria-label','Estantería de izquierda a derecha: '+s.row.map(n=>n||'libro rojo').join(', '));
    grab.textContent=holding?'Soltar':done && id?'Mezclar':'Coger';
    left.setAttribute('aria-disabled',String(s.cursor===0));
    right.setAttribute('aria-disabled',String(s.cursor===6));
    status.textContent=done && id?'¡Todo en orden!':holding
      ? 'Tomo '+id+' en la mano · Hueco '+(s.cursor<3?s.cursor+1:s.cursor)+' de 6'
      : id?'Tomo '+id+' · '+titles[id]:titles[id];
  }
  function step(dir){move(dir);paint()}
  function pickup(){
    const result=action();
    if(result==='red'){reveal();return}
    paint();
    if(s.held===null){
      try{localStorage.setItem(key,JSON.stringify(s.row))}catch{}
      if(!reduce() && pointer.animate){
        const target=books[s.row[s.cursor]].firstElementChild;
        target.animate([{translate:'0 -6px'},{translate:'0 4px'},{translate:'0 0'}],{duration:285});
        if(result==='win')books.forEach((b,i)=>b.firstElementChild.animate(
          [{translate:'0 0'},{translate:'0 -18px'},{translate:'0 0'}],{duration:400,delay:260+i*85}));
      }
    }
  }
  left.onclick=()=>step(-1);
  right.onclick=()=>step(1);
  grab.onclick=pickup;
  $('.lib-controls').onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault(); step(e.key==='ArrowLeft'?-1:1);
    }else if(e.key==='Escape'){cancel();paint()}
  };
  let timer;
  function reveal(){
    dialog.showModal();
    if(!reduce() && book.animate){
      const from=books[0].getBoundingClientRect(),to=book.getBoundingClientRect();
      const dx=from.x+from.width/2-to.x-to.width/2,dy=from.y+from.height/2-to.y-to.height/2;
      book.animate([
        {transform:'translate('+dx+'px,'+dy+'px) rotateY(-76deg) scale(.5)'},
        {transform:'translateY(-8px) rotateY(8deg) scale(1.05)',offset:.8},
        {transform:'none'}
      ],{duration:580,easing:'cubic-bezier(.2,.8,.2,1)'});
    }
  }
  function reset(){
    clearTimeout(timer);
    dialog.classList.remove('lib-opening');
    dialog.removeAttribute('aria-busy');
    if(dialog.open)dialog.close();
  }
  $('.lib-leave').onclick=reset;
  dialog.oncancel=reset;
  dialog.onclick=e=>{if(e.target===dialog && !dialog.classList.contains('lib-opening'))reset()};
  $('.lib-open').onclick=()=>{
    if(dialog.classList.contains('lib-opening'))return;
    dialog.classList.add('lib-opening');
    dialog.setAttribute('aria-busy','true');
    const enter=()=>{
      if(!dialog.isConnected || !dialog.open)return;
      location.assign('/bottega/accademia/#libro');
    };
    if(reduce())enter();
    else timer=setTimeout(enter,2370);
  };
  paint();
  // El navegador puede restaurar la sala con el diálogo abierto al volver.
  return reset;
}
