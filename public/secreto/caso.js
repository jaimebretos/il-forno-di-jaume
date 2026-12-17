// La carta puede regenerarse desde Patata. No interceptamos los botones del pedido.
(() => {
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  let drag,warning;
  function show(){
    if(document.querySelector('dialog[open]'))return;
    const bag=Number(document.querySelector('#cart-badge')?.textContent)>0;
    const dlg=document.createElement('dialog');
    dlg.className='caso';
    dlg.setAttribute('aria-labelledby','alto');
    dlg.innerHTML=`<section><div class="rotulo">Brigada del Forno · Caso 404</div>
      <div class="arresto" aria-hidden="true"><i></i><img class="fruta" src="/secreto/pina.svg" alt="">
      <img class="agente" src="/secreto/gato.svg" alt=""><em></em><b>DETENIDO</b></div>
      <h2 id="alto">¡Alto ahí!</h2><p>Quedas detenido por posesión ilegal de piña en una pizzería italiana.<br><br><strong>Condena de 48 horas de fermentación.</strong></p>
      <a href="https://jail.fornodijaume.com/" rel="noopener noreferrer">Ir al calabozo →</a>
      <button type="button">Volver a la carta</button></section>`;
    const q=s=>dlg.querySelector(s);
    if(bag){
      q('a').target='_blank';
      q('a').textContent='Abrir el calabozo en otra pestaña ↗';
    }
    q('button').onclick=()=>dlg.close();
    dlg.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dlg.close()}};
    dlg.onclose=()=>dlg.remove();
    document.body.append(dlg);
    dlg.showModal();
    if(reduced()||!dlg.animate)return;
    const play=(selector,keyframes,delay,duration)=>q(selector).animate(keyframes,{delay,duration,fill:'both',easing:'ease-in-out'});
    play('.fruta',[{transform:'scale(.1)'},{transform:'scale(1.15) rotate(10deg)'},{transform:'rotate(-8deg)'}],0,490);
    play('i',[{opacity:0},{opacity:1},{opacity:.2},{opacity:.9},{opacity:.25}],380,2400);
    play('.agente',[{transform:'translateX(165%) rotate(18deg)'},{transform:'translateX(-8%) rotate(-9deg)',offset:.75},{transform:'none'}],540,830);
    play('h2',[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],1060,380);
    play('p',[{opacity:0},{opacity:1}],1230,450);
    play('b',[{transform:'scale(2.5)',opacity:0},{transform:'scale(.88)',opacity:1},{transform:'scale(1)',opacity:1}],1770,380);
    play('em',[{transform:'translateY(-150%)'},{transform:'translateY(0)'},{transform:'translateY(-6%)'},{transform:'none'}],2310,680);
  }
  document.querySelector('#investigar')?.addEventListener('click',e=>{e.preventDefault();show()});
  const list=document.getElementById('menu-cards');
  if(!list)return;
  function reveal(el){
    el.classList.remove('aviso');
    el.style.removeProperty('--corte');
    if(reduced()||!el.animate)return show();
    el.classList.add('tirando');
    const parts=['.anverso','.papel'].map(s=>el.querySelector(s).animate([
      {opacity:1},{opacity:0,translate:'-80% -50%',rotate:'-55deg'}
    ],{duration:380,easing:'ease-in',fill:'forwards'}));
    setTimeout(()=>{
      show();
      parts.forEach(a=>a.cancel());
      el.classList.remove('tirando');
    },470);
  }
  list.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||!e.target.matches('.tirador'))return;
    const el=e.target.parentNode;
    if(el.classList.contains('tirando'))return;
    e.target.setPointerCapture(e.pointerId);
    drag={el,id:e.pointerId,x:e.clientX,y:e.clientY,size:el.offsetWidth,moved:false,amount:0};
  });
  list.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const {el,x,y,size}=drag;
    const distance=Math.hypot(e.clientX-x,e.clientY-y);
    if(distance<6&&!drag.moved)return;
    drag.moved=true;
    drag.amount=Math.min(1,Math.max(0,(x-e.clientX+y-e.clientY)/(size*1.35)));
    el.classList.add('tirando');
    el.style.setProperty('--corte',(158-120*drag.amount)+'%');
  });
  function end(e){
    if(!drag||drag.id!==e.pointerId)return;
    const {el,moved,amount}=drag;
    drag=null;
    el.classList.remove('tirando');
    if(e.type==='pointerup'&&moved&&amount>=.5)return reveal(el);
    el.style.removeProperty('--corte');
    if(e.type!=='pointerup'||moved)return;
    if(el.classList.contains('aviso'))return reveal(el);
    el.classList.add('aviso');
    clearTimeout(warning);
    warning=setTimeout(()=>el.classList.remove('aviso'),3000);
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])list.addEventListener(name,end);
  list.addEventListener('click',e=>{
    if(e.detail===0&&e.target.matches('.tirador'))reveal(e.target.parentNode);
  });
})();
