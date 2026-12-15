(async()=>{
  const {esc,money,pizza}=FornoArt, $=id=>document.getElementById(id);
  const local='ifj_laboratorio_carta_v1', cartKey='ifj_laboratorio_bolsa_v1';
  const get=(key,defaultValue)=>{try{return JSON.parse(localStorage.getItem(key))??defaultValue}catch{return defaultValue}};
  let remote={},fallback=false;
  try {
    remote=await fetch('/recoger/menu',{signal:AbortSignal.timeout(4500)}).then(r=>r.json());
    if(!remote?.ok || !Array.isArray(remote.featured_pizzas))throw Error();
  } catch {remote={};fallback=true}
  const stored=get(local,null);
  const draft=Array.isArray(stored)&&stored.some(p=>p?.active!==false&&p?.name)?stored:null;
  const menu=draft|| (remote.featured_pizzas?.length?remote.featured_pizzas:IFJ_MENU.CLASSICS);
  // La receta antigua de D1 omitía las fresas que anuncia la descripción.
  const dolce=menu.find(p=>p.id==='dolce_pistacchio');
  if(!draft && dolce && /fresas/i.test(dolce.desc) && !dolce.toppings?.fresas)
    dolce.toppings={...dolce.toppings,fresas:1};
  const ingredients=[...IFJ_MENU.INGREDIENTS,...(remote.custom_ingredients||[])];
  if(new URLSearchParams(location.search).has('editor')){
    $('shop').hidden=$('bag').hidden=true;$('studio').hidden=false;
    const load=src=>new Promise((resolve,reject)=>{
      const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.append(s);
    });
    const sample=document.querySelector('.sample');
    sample.ontoggle=async()=>{
      if(!sample.open||sample.dataset.busy)return;
      sample.dataset.busy='1';
      try{
        await Promise.all([load('https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js'),load('/patata/qr-share.js?v=261215b')]);
        await paintInvite($('ticket'),'https://recoger.fornodijaume.com/','DEMO · LABORATORIO');
        $('ticket').hidden=false;
        for(const id of ['download','send']){
          $(id).disabled=false;
          $(id).onclick=()=>saveInvite($('ticket'),'demo',id==='send');
        }
      }catch{sample.querySelector('p').textContent='No se pudo cargar el QR. Cierra y abre para reintentar.';delete sample.dataset.busy}
    };
    const script=document.createElement('script');
    script.src='/patata/editor.js?v=261215b';
    script.onload=()=>FornoEditor($('work'),menu,()=>ingredients,()=>{
      localStorage.setItem(local,JSON.stringify(menu));location.href='/recoger/';
    },()=>new Set(remote.disabled_ingredients||[]));
    document.head.append(script);
    $('reset').onclick=()=>{if(confirm('¿Descartar tu carta de prueba?')){localStorage.removeItem(local);location.reload()}};
    return;
  }
  const extras=[
    {id:'agua',name:'Agua',price:2,group:'drinks'},
    {id:'blanco',name:'Vino blanco',price:4,group:'drinks'},
    {id:'tinto',name:'Vino tinto',price:4,group:'drinks'},
    {id:'tiramisu',name:'Tiramisú',price:6,group:'desserts'},
    {id:'cannolo',name:'Cannolo helado',price:6,group:'desserts'}
  ];
  const pizzas=menu.filter(p=>p.active!==false);
  const items=[...pizzas,...extras];
  function illustration(id){
    const wine=id==='blanco'?'#ffcd58':'#9e2039';
    const art=id==='agua'?'<rect x="26" y="6" width="12" height="9" rx="2" fill="#4189ad"/><path d="M26 15h12v6q8 6 8 13v20q0 5-5 5H23q-5 0-5-5V34q0-7 8-13Z" fill="#aee5ef"/><path d="M18 34h28v15H18Z" fill="white"/><path d="M32 36q-9 10 0 10t0-10" fill="#458fbd"/>':
      id==='tiramisu'?'<path d="M6 22 42 11 58 22v26L21 59 6 48Z" fill="#fff2c7"/><path d="M6 31 21 41 58 30v7L21 48 6 38Z" fill="#a35b33"/><path d="M6 22 42 11 58 22 21 33Z" fill="#a35b33"/><path d="M21 33v26M22 22l16-5" fill="none"/>':
      id==='cannolo'?'<g transform="rotate(-27 32 32)"><rect x="4" y="21" width="56" height="22" rx="10" fill="#fffdf3"/><path d="M14 18Q32 24 50 18Q42 32 50 46Q32 40 14 46Q22 32 14 18Z" fill="#efaa4a"/><path d="M15 18 42 42M27 29l8-5M8 32l3-3M52 32l3 2" fill="none"/><circle cx="51" cy="24" r="4" fill="#cf3521"/></g>':
      '<path d="M17 7h30l3 17q1 16-18 17-19-1-18-17Z" fill="#fffdf6"/><path d="M14 23q9-4 18 0t18 0q1 16-18 18-19-2-18-18Z" fill="'+wine+'"/><path d="M32 41v15m-12 0h24M21 13l-1 5" fill="none"/>';
    return '<svg aria-hidden="true" viewBox="0 0 64 64" stroke="#291a14" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">'+art+'</svg>';
  }
  const saved=get(cartKey,{}), qty=items.map(p=>Math.max(0,Math.min(99,parseInt(saved[p.id])||0)));
  const count=()=>qty.reduce((a,b)=>a+b,0);
  const total=()=>money(items.reduce((a,p,i)=>a+qty[i]*p.price,0));
  const controls=i=>'<span class="controls"><button aria-label="Quitar una '+esc(items[i].name)+'" data-minus="'+i+'">−</button>'+qty[i]+'<button aria-label="Añadir una '+esc(items[i].name)+'" data-plus="'+i+'">+</button></span>';
  $('source').textContent=draft?'Tu carta de prueba · Solo en este dispositivo':fallback?'Carta de referencia · Sin conexión con el obrador':'';
  function render(){
    $('bag').textContent='Mi bolsa · '+count();
    $('bar').hidden=!count();
    $('bar').textContent='Ver pedido ('+count()+')  ·  '+total()+'  →';
    for(const group of ['drinks','desserts']){
      $(group).innerHTML=extras.map((item,k)=>{
        if(item.group!==group)return '';
        const i=pizzas.length+k;
        return '<div class="extra">'+illustration(item.id)+'<div>'+item.name+'<small>'+money(item.price)+'</small></div>'+(qty[i]?controls(i):'<button aria-label="Añadir '+item.name+'" data-plus="'+i+'">+</button>')+'</div>';
      }).join('');
    }
    $('cards').innerHTML=pizzas.map((p,i)=>{
      const tag=p.badge||p.tags?.[0];
      return '<article><div class="art">'+pizza(p,ingredients)+(tag?'<small>'+esc(tag)+'</small>':'')+'</div><h2>'+esc(p.name)+'</h2><p>'+esc(p.desc)+'</p><div class="buy">'+money(p.price)+(qty[i]?controls(i):'<button data-plus="'+i+'">Añadir +</button>')+'</div></article>';
    }).join('')||'<p>Ahora mismo no hay pizzas disponibles.</p>';
  }
  const dialog=$('order');
  function review(){
    $('detail').innerHTML='<h2>Tu pedido</h2>'+items.map((p,i)=>qty[i]?'<div class="line"><div>'+esc(p.name)+'<p>'+money(p.price*qty[i])+'</p></div>'+controls(i)+'</div>':'').join('')+
    (count()?'<h3>Total · '+total()+'</h3><button class="primary" id="next">Elegir recogida →</button>':'<p>Tu bolsa está vacía.</p><button id="back">Ver pizzas</button>');
    if(!dialog.open)dialog.showModal();
  }
  $('bar').onclick=$('bag').onclick=review;
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    const d=b.dataset;
    if('plus' in d||'minus' in d){
      const i=+(d.plus??d.minus);qty[i]=Math.max(0,Math.min(99,qty[i]+('plus' in d?1:-1)));
      try{localStorage.setItem(cartKey,JSON.stringify(Object.fromEntries(items.map((p,i)=>[p.id,qty[i]]))))}catch{/* Bolsa en memoria */}
      render();if(dialog.open)review();return;
    }
    if(b.id==='back')dialog.close();
    if(b.id==='edit')review();
    if(b.id==='next'){
      const options=Array.from({length:6},(_,i)=>(20+Math.floor(i/2))+ (i%2?':30':':00'));
      $('detail').innerHTML='<h2>Recogida</h2><p>Miguel Astrain 32, Pamplona</p><p>Horarios simulados. No se reserva una franja real.</p><label>Día<select id="day"><option>Jueves</option><option>Viernes</option><option>Sábado</option></select></label><label>Hora<select id="slot">'+options.map(t=>'<option>'+t+'</option>').join('')+'</select></label><button class="primary" id="finish">Simular pedido · '+total()+'</button><button id="edit">Volver a la bolsa</button>';
    }
    if(b.id==='finish'){
      $('detail').innerHTML='<h2>Prueba completada</h2><p>'+$('day').value+' · '+$('slot').value+' · '+total()+'</p><p>No se ha enviado ninguna reserva ni se ha cobrado nada.</p><button id="back">Volver a la carta</button>';
      qty.fill(0);try{localStorage.removeItem(cartKey)}catch{}render();
    }
  });
  render();
  $('bag').disabled=false;
})();
