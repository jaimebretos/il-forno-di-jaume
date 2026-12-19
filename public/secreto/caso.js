(() => {
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pista=document.querySelector('.pista-forno');
  if(!pista)return;
  const carta=document.querySelector('#menu-cards');
  const rincones={
    portada:pista.parentElement,
    carta:carta?.querySelector('.art'),
    horno:document.querySelector('[data-rincon="historia"]'),
    recogida:document.querySelector('[data-rincon="recogida"]')
  };
  let anterior;
  try { anterior=sessionStorage.getItem('ifj_escondite') } catch {}
  const opciones=Object.keys(rincones).filter(k=>rincones[k] && k!==anterior);
  const elegido=opciones[Math.floor(Math.random()*opciones.length)] || 'portada';
  try { sessionStorage.setItem('ifj_escondite',elegido) } catch {}
  rincones[elegido].append(pista);
  // Patata puede sustituir la carta al terminar la carga.
  if(elegido==='carta'){
    new MutationObserver(()=>{
      const destino=carta.querySelector('.art') || rincones.portada;
      if(pista.parentElement!==destino)destino.append(pista);
    }).observe(carta,{childList:true});
  }
  if(!reduced() && 'IntersectionObserver' in window){
    const aviso=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)){
        pista.classList.add('asoma');
        aviso.disconnect();
      }
    },{threshold:.8});
    aviso.observe(pista);
  }
  if(typeof HTMLDialogElement==='undefined' || !HTMLDialogElement.prototype.showModal)return;
  // La portada de la celda se carga sólo al descubrir el secreto.
  let pending=false;
  pista.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    show();
  });
  async function show(fijar=[]){
    if(pending||document.querySelector('dialog[open]'))return;
    pending=true;
    pista.setAttribute('aria-busy','true');
    const dlg=document.createElement('dialog');
    dlg.className='caso';
    dlg.setAttribute('aria-label','Caso 404 · El calabozo del Forno');
    const host=document.createElement('div');
    dlg.append(host);
    const root=host.attachShadow({mode:'open'});
    const goBack=()=>{
      dlg.remove();
      pista.focus({preventScroll:true});
    };
    dlg.onkeydown=e=>{
      // El aviso de cookies de la carta también escucha Tab y Escape.
      if(e.key==='Escape'||e.key==='Tab')e.stopPropagation();
    };
    dlg.onclose=goBack;
    try{
      const {arresto}=await import('/secreto/traslado.js');
      if(document.querySelector('dialog[open]'))return;
      document.body.append(dlg);
      arresto(root,dlg,Number(document.querySelector('#cart-badge')?.textContent)>0,reduced(),fijar);
      window.dispatchEvent(new CustomEvent('forno:cell',{detail:{root}}));
    }catch{
      // Sin módulos o sin conexión, conservar la salida original y la bolsa.
      dlg.remove();
      const backup=document.createElement('a');
      backup.href=pista.href;
      backup.target='_blank';
      backup.rel='noopener noreferrer';
      backup.textContent='Abrir El calabozo del Forno ↗';
      const back=document.createElement('button');
      back.textContent='Volver a la pizzería';
      back.onclick=()=>dlg.close();
      root.innerHTML='<style>:host{display:grid;min-height:100svh;place-content:center;text-align:center;gap:24px}a,button{background:none;color:#ffdc92;border:0;cursor:pointer;font:700 18px system-ui;padding:14px}</style>';
      root.append(backup,back);
      document.body.append(dlg);
      if(!dlg.open)dlg.showModal();
    }finally{
      pending=false;
      pista.removeAttribute('aria-busy');
    }
  }
  // Enlace compartible a la escena. La visita normal mantiene el escondite aleatorio.
  const [caso,...toma]=location.hash.split('/');
  if(caso==='#caso-404')show(toma);
})();
