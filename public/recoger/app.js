(async()=>{
  const {esc,money,pizza}=FornoArt, $=id=>document.getElementById(id);
  const local='ifj_laboratorio_carta_v1', cartKey='ifj_laboratorio_bolsa_v1';
  const get=(key,defaultValue)=>{try{return JSON.parse(localStorage.getItem(key))??defaultValue}catch{return defaultValue}};
  let remote={},fallback=false;
  try {
    remote=await fetch('/recoger/menu',{signal:AbortSignal.timeout(4500)}).then(r=>r.json());
    if(!remote.ok)throw Error();
  } catch {fallback=true}
  const draft=get(local,null);
  const menu=draft|| (remote.featured_pizzas?.length?remote.featured_pizzas:IFJ_MENU.CLASSICS);
  const ingredients=[...IFJ_MENU.INGREDIENTS,...(remote.custom_ingredients||[])];
  if(new URLSearchParams(location.search).has('editor')){
    $('shop').hidden=$('bag').hidden=true;$('studio').hidden=false;
    const script=document.createElement('script');
    script.src='/patata/editor.js';
    script.onload=()=>FornoEditor($('work'),menu,()=>ingredients,()=>{
      localStorage.setItem(local,JSON.stringify(menu));location.href='/recoger/';
    },()=>new Set(remote.disabled_ingredients||[]));
    document.head.append(script);
    $('reset').onclick=()=>{if(confirm('¿Descartar tu carta de prueba?')){localStorage.removeItem(local);location.reload()}};
    return;
  }
  const items=menu.filter(p=>p.active!==false);
  const saved=get(cartKey,{}), qty=items.map(p=>Math.max(0,Math.min(99,parseInt(saved[p.id])||0)));
  const count=()=>qty.reduce((a,b)=>a+b,0);
  const total=()=>money(items.reduce((a,p,i)=>a+qty[i]*p.price,0));
  const controls=i=>'<span class="controls"><button aria-label="Quitar una '+esc(items[i].name)+'" data-minus="'+i+'">−</button>'+qty[i]+'<button aria-label="Añadir una '+esc(items[i].name)+'" data-plus="'+i+'">+</button></span>';
  const filters=['Todas','Vegetarianas','Picantes','Dulces'];
  let filter=0;
  $('source').textContent=draft?'Tu carta de prueba · Solo en este dispositivo':fallback?'Carta de referencia · Sin conexión con el obrador':'';
  function render(){
    $('bag').textContent='Mi bolsa · '+count();
    $('bar').hidden=!count();
    $('bar').textContent='Ver pedido ('+count()+')  ·  '+total()+'  →';
    $('filters').innerHTML=filters.map((f,i)=>'<button data-filter="'+i+'" aria-pressed="'+(filter===i)+'">'+f+'</button>').join('');
    $('cards').innerHTML=items.map((p,i)=>{
      const sweet=/dulce|dolce/i.test(p.badge+' '+p.name);
      if(filter===3?!sweet:filter&&!p.tags?.includes(['','Vegetariano','Picante'][filter]))return '';
      const tag=p.badge||p.tags?.[0];
      return '<article><div class="art">'+pizza(p,ingredients)+(tag?'<small>'+esc(tag)+'</small>':'')+'</div><h2>'+esc(p.name)+'</h2><p>'+esc(p.desc)+'</p><div class="buy">'+money(p.price)+(qty[i]?controls(i):'<button data-plus="'+i+'">Añadir +</button>')+'</div></article>';
    }).join('')||'<p>No hay pizzas disponibles en esta categoría.</p>';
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
    if('filter' in d){filter=+d.filter;render();$('filters').children[filter].focus();return}
    if('plus' in d||'minus' in d){
      const i=+(d.plus??d.minus);qty[i]=Math.max(0,Math.min(99,qty[i]+('plus' in d?1:-1)));
      localStorage.setItem(cartKey,JSON.stringify(Object.fromEntries(items.map((p,i)=>[p.id,qty[i]]))));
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
      qty.fill(0);localStorage.removeItem(cartKey);render();
    }
  });
  render();
})();
