import {connect} from '../pasaporte.js';
import {doors} from '../viaje.js';
import {xpPerLesson} from '../bottega/accademia-rules.js';

const book='/bottega/accademia/#';
const jail='https://jail.fornodijaume.com/';
// Solo se pintan las llaves ganadas. Los datos de la partida nunca contienen enlaces.
const corners=[
  ['academy','La Accademia',s=>s.done.length?`${s.done.length*xpPerLesson} XP · Continuar`:'Abrir el libro',book+'libro','#ffce59',
    '<path d="M8 16Q19 11 32 19Q43 10 56 16V52Q42 47 32 54Q19 48 8 52Z" fill="#b73121"/><path d="M12 12Q22 9 32 16Q42 9 52 12V45Q42 42 32 49Q22 42 12 45Z" fill="#fff3cd"/><path d="M32 17V47M17 33L26 35M17 38L26 40M38 26L47 23M38 32L47 29M38 38L47 35"/><path d="M20 17L22 22L27 24L22 25L20 30L18 25L14 23L18 22Z" fill="#ffc12f" stroke-width="1.5"/>'],
  ['cell','El calabozo',()=>'Entre rejas',jail,'#bcd3ec',
    '<path d="M7 54V28A25 22 0 0 1 57 28V54Z" fill="#9495a6"/><path d="M14 54V28A18 15 0 0 1 50 28V54" fill="#493249"/><path d="M23 16V53M32 14V54M41 16V54" stroke="#ffe2af" stroke-width="4"/><path d="M5 53H59"/><rect x="34" y="33" width="17" height="14" rx="3" fill="#ffca34"/><path d="M42 38V42"/>'],
  ['album','Postales de Jaume',s=>`${s.cards.length} de 50 · Ver el álbum`,book+'album','#ffb18a',
    '<g transform="rotate(-12 32 32)"><path d="M7 15H57V51H7Z" fill="#ffe2a1"/><path d="M7 51L32 29L57 51" fill="#fff0bd"/><path d="M7 15L32 37L57 15Z" fill="#fff4dd"/><circle cx="32" cy="34" r="8" fill="#d73624"/><path d="M30 30L35 35L30 37" stroke="#ffe59c"/></g>'],
  ['loft','La buhardilla',s=>`${s.found.length} de 11 · Tocar música`,book+'loft','#a8d7b6',
    '<path d="M10 28L32 9L54 28V52H10Z" fill="#f3b45f"/><path d="M4 28L32 4L60 28L56 33L32 14L8 33Z" fill="#d84323"/><circle cx="32" cy="34" r="12" fill="#552f27"/><path d="M35 37V27L40 29" stroke="#ffed95"/><ellipse cx="32" cy="38" rx="4" ry="3" fill="#ffed95" stroke="none"/>'],
  ['cinema','El cine de Jaume',s=>`${s.films.length} de 20 · Ver escenas`,book+'cinema','#c1bee8',
    '<rect x="9" y="23" width="46" height="31" rx="4" fill="#654854"/><g transform="rotate(-14 9 23)"><path d="M9 14H55V23H9Z" fill="#ffeec9"/><path d="M14 22L21 15M28 22L35 15M42 22L49 15" stroke-width="5"/></g><path d="M27 29V48L43 38Z" fill="#ffd659"/>'],
  ['brigade','La brigada',()=>'Repetir el caso 112',null,'#ffb582',
    '<path d="M8 42Q9 12 32 12T56 42" fill="#e24f26"/><path d="M23 40L26 10Q32 5 38 10L41 40" fill="#ffcb4a"/><path d="M6 39H58Q63 44 57 49Q32 57 7 49Q2 44 6 39Z" fill="#b63624"/><path d="M22 22L32 16L42 22V31Q41 38 32 42Q23 38 22 31Z" fill="#ffec97"/><path d="M32 24V34M27 29H37"/>'],
  ['escape','La fuga',()=>'Volver al túnel',jail+'fuga/#entrada','#75c5b7',
    '<path d="M7 51V32A25 24 0 0 1 57 32V51Z" fill="#af8473"/><path d="M15 51V32A17 16 0 0 1 49 32V51Z" fill="#442c37"/><path d="M21 34H41M35 27L42 34L35 41" stroke="#ffd14c" stroke-width="5"/><path d="M12 22L17 25M32 9V16M52 22L47 25M8 38H15M49 38H56"/>'],
  ['memory','Parejas del huerto',()=>'Buscar las seis parejas',null,'#b8dd83',
    '<rect x="9" y="14" width="31" height="40" rx="4" fill="#e89938" transform="rotate(-15 25 32)"/><g transform="rotate(10 40 31)"><rect x="24" y="10" width="30" height="40" rx="4" fill="#fff3d3"/><circle cx="39" cy="32" r="10" fill="#f15e3a"/><path d="M30 21L37 22L39 17L41 22L48 21L39 27Z" fill="#659834" stroke-width="2"/></g>'],
  ['oven','Pizza al punto',()=>'Volver a hornear',null,'#ffd77e',
    '<path d="M5 50V35A27 25 0 0 1 59 35V50Z" fill="#da562e"/><path d="M13 50V36A19 17 0 0 1 51 36V50" fill="#663a32"/><path d="M23 50Q17 41 28 35L28 42Q37 35 33 25Q49 41 41 50Z" fill="#ffbd23"/><path d="M4 50H60V56H4Z" fill="#f8a450"/>'],
  ['ticket','El callejón',()=>'Perseguir el ticket','/vicolo/','#ffb4a1',
    '<g transform="rotate(16 35 30)"><path d="M19 9L25 13L31 9L37 13L43 9L49 13L54 9V53L48 49L42 53L36 49L30 53L24 49L19 53Z" fill="#fff4d6"/><path d="M27 23H46M27 30H43M27 38H35"/></g><path d="M5 23H13M4 31H10M7 39H11"/>']
];
const get=id=>document.getElementById(id);
const section=get('segreti'),jump=get('secret-jump'),shelf=get('secret-shelf'),join=get('secret-join');
function card([id,title,label,url,color,drawing],s){
  const element=url?'a':'button';
  const external=url?.startsWith(jail);
  const target=external?' target="_blank" rel="noopener noreferrer"':'';
  return `<${element} data-corner="${id}" ${url?'href="'+url+'"'+target:'type="button" aria-haspopup="dialog"'} style="--paper:${color}">
    <svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="#391f16" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${drawing}</svg>
    <span><b>${title}</b><small>${label(s)}</small></span><i aria-hidden="true">${external?'↗':'→'}</i></${element}>`
}
const integrados=new Set(corners.filter(c=>!c[3]).map(c=>c[0]));
const accion='ifj_abrir_rincon';
let last='',notice='';
function pintar(p,keys){
  const s=p.current;
  const html=corners.filter(([id])=>keys.has(id)).map(c=>card(c,s)).join('');
  if(html!==last){
    const focus=shelf.querySelector(':focus')?.dataset.corner;
    shelf.innerHTML=last=html;
    if(focus)shelf.querySelector(`[data-corner="${focus}"]`)?.focus({preventScroll:true})
  }
  get('secret-feedback').textContent=notice||p.label;
  get('secret-retry').hidden=p.status!=='offline';
  get('secret-login').hidden=!!p.id&&p.status!=='login';
}

// Universo es otra vista del pasaporte. La importación se mantiene en la portada.
export function montarRincones(trasPintar){
  let profile;
  function show(p){
    profile=p;
    const keys=doors(p.current);
    pintar(p,keys);
    get('secret-count').textContent=keys.size+' de '+corners.length;
    get('sin-llaves').hidden=keys.size>0||p.status==='loading';
    get('en-portada').hidden=!keys.size&&!p.visitor;
    const postal=get('postales');
    postal.hidden=!keys.has('album');
    if(postal.hidden){
      postal.removeAttribute('href');
      postal.querySelector('b').textContent=postal.querySelector('small').textContent=''
    }else{
      const [,title,label,url]=corners.find(([id])=>id==='album');
      postal.href=url;
      postal.querySelector('b').textContent=title;
      postal.querySelector('small').textContent=label(p.current)
    }
    trasPintar?.()
  }
  shelf.addEventListener('click',e=>{
    const button=e.target.closest('button[data-corner]');
    if(!button)return;
    const id=button.dataset.corner;
    if(!integrados.has(id)||!doors(profile.current).has(id))return;
    // Intención de un solo uso, sin datos de cuenta ni parámetros en la URL.
    try{sessionStorage.setItem(accion,JSON.stringify({id,hasta:Date.now()+30000}))}catch{}
    location.assign('/#segreti')
  });
  get('secret-retry').onclick=()=>profile.sync(true);
  return connect(show,show)
}

if(section){
  let model,skip=false;
  const queue=[];
  function unlock(...ids){
    if(model)model.unlock(...ids);
    else queue.push(...ids)
  }
  window.addEventListener('forno:cell',({detail:{root,brigade}})=>{
    import('../universo/senales.js').then(s=>s.celda()).catch(()=>{});
    unlock(...(brigade?['cell','brigade']:['cell']));
    root.addEventListener('click',event=>{
      if(event.target.closest('a')?.href===jail+'fuga/#entrada')unlock('escape')
    },true)
  });
  window.addEventListener('forno:ticket',()=>unlock('ticket'));
  window.addEventListener('forno:partida', ({detail})=>unlock(detail));
  // Solo se acepta un botón que la portada acaba de dibujar para este perfil.
  let pendiente;
  if(location.pathname==='/'){
    try{
      const intent=JSON.parse(sessionStorage.getItem(accion));
      sessionStorage.removeItem(accion);
      if(location.hash==='#segreti'&&intent?.hasta>Date.now()&&integrados.has(intent.id))pendiente=intent.id
    }catch{}
  }
  function render(p){
    const s=p.current,keys=doors(s),visitor=p.visitor;
    join.hidden=!visitor||skip;
    if(!join.hidden)join.querySelector('span').textContent=`Hay una partida de invitado aquí (${visitor.done.length*xpPerLesson} XP). ¿Es tuya?`;
    const shouldShow=keys.size>0||!join.hidden;
    const reveal=shouldShow&&section.hidden;
    section.hidden=jump.hidden=!shouldShow;
    const count=`${keys.size} de ${corners.length}`;
    get('secret-count').textContent=count;
    jump.querySelector('span').textContent=keys.size?`Mis rincones · ${keys.size}`:'Recuperar mi partida';
    pintar(p,keys);
    if(pendiente&&keys.has(pendiente)){
      const id=pendiente;
      pendiente=null;
      trasAviso(()=>{
        if(location.hash!=='#segreti'||model!==p)return;
        const button=shelf.querySelector('button[data-corner="'+id+'"]');
        button?.focus();
        button?.click()
      })
    }
    if(reveal&&location.hash==='#segreti')section.scrollIntoView()
  }
  shelf.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(!button)return;
    const id=button.dataset.corner;
    if(id==='brigade')window.dispatchEvent(new CustomEvent('forno:brigade',{detail:button}));
    else{
      document.querySelector(`.place-play[data-game="${id}"]`)?.click();
    }
  });
  get('secret-retry').onclick=()=>model.sync(true);
  join.querySelector('.combine').onclick=()=>{
    notice=model.importVisitor()?'':'No se pudo unir. La partida sigue en este navegador.';
    render(model)
  };
  join.querySelector('.separate').onclick=()=>{skip=true;render(model)};
  function login(){
    if(location.hash!=='#cuenta')return;
    history.replaceState(null,'',location.pathname+location.search);
    trasAviso(openAuthModal)
  }
  window.addEventListener('hashchange',login);
  login();
  connect(p=>{
    model=p;
    skip=false;notice='';
    if(queue.length)p.unlock(...new Set(queue.splice(0)));
    render(p)
  },render);
}
