(() => {
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pista=document.querySelector('.pista-forno');
  if(!pista || typeof HTMLDialogElement==='undefined' || !HTMLDialogElement.prototype.showModal)return;
  pista.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    show();
  });
  function show(){
    if(document.querySelector('dialog[open]'))return;
    const bag=Number(document.querySelector('#cart-badge')?.textContent)>0;
    const dlg=document.createElement('dialog');
    dlg.className='caso';
    dlg.setAttribute('aria-labelledby','alto');
    dlg.innerHTML=`<section><div class="rotulo">Brigada del Forno · Caso 404</div>
      <div class="arresto" aria-hidden="true"><i></i><img class="fruta" src="/secreto/pina.svg" alt="">
      <img class="agente" src="/secreto/gato.svg" alt=""><em></em><b>DETENIDO</b></div>
      <h2 id="alto">¡Han detenido al pizzero!</h2><p>La Brigada del Forno ha encontrado una piña en la Margherita. Le han caído <strong>48 horas de fermentación.</strong><br>¿Le ayudas a escapar?</p>
      <a href="https://jail.fornodijaume.com/" rel="noopener noreferrer">Jugar a Fuga del Forno →</a>
      <button type="button">Volver a la carta</button></section>`;
    const q=s=>dlg.querySelector(s);
    if(bag){
      q('a').target='_blank';
      q('a').textContent='Jugar en otra pestaña ↗';
    }
    q('button').onclick=()=>dlg.close();
    dlg.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dlg.close()}};
    dlg.onclose=()=>{dlg.remove();pista.focus({preventScroll:true})};
    document.body.append(dlg);
    dlg.showModal();
    if(reduced()||!dlg.animate)return;
    const play=(selector,keyframes,delay,duration)=>q(selector).animate(keyframes,{delay,duration,fill:'both',easing:'ease-in-out'});
    play('.fruta',[{transform:'scale(.1)'},{transform:'scale(1.15) rotate(10deg)'},{transform:'rotate(-8deg)'}],0,490);
    play('i',[{opacity:0},{opacity:1},{opacity:.2},{opacity:.9},{opacity:.25}],380,2400);
    play('.agente',[{transform:'translateX(165%) rotate(18deg)'},{transform:'translateX(-8%) rotate(-9deg)',offset:.75},{transform:'none'}],540,830);
    play('h2',[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],180,320);
    play('p',[{opacity:0},{opacity:1}],350,340);
    play('b',[{transform:'scale(2.5)',opacity:0},{transform:'scale(.88)',opacity:1},{transform:'scale(1)',opacity:1}],1130,360);
    play('em',[{transform:'translateY(-150%)'},{transform:'translateY(0)'},{transform:'translateY(-6%)'},{transform:'none'}],1530,550);
  }
})();
