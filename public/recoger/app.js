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
  const draft=new URLSearchParams(location.search).get('carta')!=='publica'&&Array.isArray(stored)&&stored.some(p=>p?.active!==false&&p?.name)?stored:null;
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
  // La simulación nunca guarda los datos personales ni los incluye en el pago.
  const madrid=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  const dates=new Intl.DateTimeFormat('es-ES',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'});
  const times=Array.from({length:7},(_,i)=>(20+Math.floor(i/2))+(i%2?':30':':00'));
  function calendar(){
    const parts=Object.fromEntries(madrid.formatToParts(new Date()).map(p=>[p.type,p.value]));
    const today=parts.year+'-'+parts.month+'-'+parts.day,time=parts.hour+':'+parts.minute;
    const result=[];
    for(let i=0;result.length<4;i++){
      const d=new Date(Date.parse(today)+86400000*i);
      if(d.getUTCDay()<4||(!i&&time>=times[5]))continue;
      result.push({key:d.toISOString().slice(0,10),title:dates.format(d),day:['','','','','Jue','Vie','Sáb'][d.getUTCDay()]+' '+d.getUTCDate(),after:i?'':time});
    }
    return result;
  }
  let day='',slot='',fields={},attempt='';
  const panel=$('detail');
  function step(n,title,back,text,body){
    dialog.classList.add('checkout');
    panel.innerHTML=`<button class="prev" id="${back}">← ${text}</button>
      <ol class="steps">${['Carta','Recogida','Tus datos','Pago'].map((s,i)=>'<li '+(i===n?'aria-current="step"':'')+' class="'+(i<=n?'done':'')+'">'+s+'</li>').join('')}</ol>
      <h2 tabindex="-1">${title}</h2>${body}`;
    dialog.scrollTop=0;
    panel.querySelector('h2').focus({preventScroll:true});
  }
  function pickup(){
    const days=calendar();
    if(!days.some(d=>d.key===day)){day=days[0].key;slot=''}
    step(1,'¿Cuándo lo recoges?','edit','Volver a la bolsa',`
      <p>Elige el día y la hora de recogida.</p>
      <div class="days" role="group" aria-label="Día de recogida">${days.map(d=>`<button aria-label="${d.title}" data-day="${d.key}" aria-pressed="${d.key===day}">${d.day}</button>`).join('')}</div>
      <fieldset><legend id="date-label"></legend><div class="box" id="hours"></div></fieldset>
      <p class="fine">Miguel Astrain 32, Pamplona · Horarios de prueba</p>
      <button class="primary" id="details" disabled>Continuar · ${total()} →</button>`);
    function hours(){
      const d=days.find(d=>d.key===day);
      $('date-label').textContent=d.title;
      $('hours').innerHTML=times.slice(0,-1).map((t,i)=>t<=d.after?'':`<label>${t}–${times[i+1]}<span>Disponible</span><input type="radio" name="time" value="${t}" ${slot===t?'checked':''}></label>`).join('');
      $('details').disabled=!$('hours').querySelector(':checked');
    }
    hours();
    panel.querySelectorAll('[data-day]').forEach(btn=>btn.onclick=()=>{
      if(day===btn.dataset.day)return;
      day=btn.dataset.day;slot='';
      panel.querySelectorAll('[data-day]').forEach(b=>b.setAttribute('aria-pressed',String(btn===b)));
      hours();
    });
    $('hours').onchange=e=>{slot=e.target.value;$('details').disabled=false};
  }
  function summary(){
    const n=qty.slice(0,pizzas.length).reduce((a,b)=>a+b,0);
    return `<div class="box recap"><div>${dates.format(new Date(day))}<br>${slot}–${times[times.indexOf(slot)+1]}</div><div>${n?n+(n===1?' pizza':' pizzas'):count()+' uds.'}<br><b>${total()}</b></div></div>`;
  }
  function details(){
    step(2,'¿A nombre de quién?','pickup','Cambiar recogida',`
      <p>Usa datos ficticios. Solo sirven para esta prueba.</p>${summary()}
      <form id="customer" autocomplete="off">
        <div class="box">
          <label>Nombre<input name="person" placeholder="Nombre y apellido" required maxlength="80" pattern=".*\\S.*"></label>
          <label>Email<input name="email" type="email" placeholder="tu@ejemplo.com" required></label>
          <label>Teléfono<input name="phone" type="tel" placeholder="612 345 678" pattern="(?:[+]34 *)?[6789](?: *[0-9]){8}" title="Introduce un número español de 9 cifras" required></label>
        </div>
        <details><summary>Alergias o necesidades alimentarias</summary>
          <p>Ambas masas, incluida la masa sin gluten, llevan harina de trigo.</p>
          <textarea name="allergy" aria-label="Alergias" maxlength="400"></textarea>
          <label class="consent"><input type="checkbox" name="consent">Acepto el tratamiento de las alergias que indico para preparar mi pedido.</label>
        </details>
        <details><summary>Notas para el equipo</summary><textarea name="notes" aria-label="Notas" maxlength="400"></textarea></details>
        <button class="primary">Ir al pago · ${total()} →</button>
      </form>`);
    const form=$('customer');
    for(const [key,val] of Object.entries(fields)){
      if(key==='consent')form.elements.consent.checked=true;
      else form.elements[key].value=val;
    }
    function remember(){
      fields=Object.fromEntries(new FormData(form));
      form.elements.consent.required=!!fields.allergy.trim();
    }
    remember();
    form.oninput=remember;
    form.onsubmit=e=>{e.preventDefault();remember();payment()};
    form.addEventListener('invalid',e=>{const box=e.target.closest('details');if(box)box.open=true},true);
  }
  function payment(){
    step(3,'Revisa tu pedido','details','Cambiar datos',`
      ${summary()}<p>${esc(fields.person)} · Miguel Astrain 32, Pamplona</p>
      ${items.map((p,i)=>qty[i]?'<div class="line"><span>'+qty[i]+' × '+esc(p.name)+'</span>'+money(p.price*qty[i])+'</div>':'').join('')}
      <p class="fine">Laboratorio · Sin reserva ni cobro real.</p>
      <button type="button" class="primary" id="stripe">Pagar con Stripe · ${total()}</button>
      <p class="fine">Stripe en modo de prueba. Usa solo tarjetas de prueba.</p>
      <p role="status" id="message"></p>`);
    setupPayment();
  }
  dialog.onclose=()=>{fields={};panel.replaceChildren();dialog.classList.remove('checkout')};
  const pending='ifj_checkout_test';
  async function stripe(payload){
    const res=await fetch('/recoger/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    if(!res.ok)throw Object.assign(new Error('Stripe no disponible'),{status:res.status});
    return res.json();
  }
  function setupPayment(){
    const button=$('stripe'),label=button.textContent;
    button.onclick=async()=>{
      if(button.disabled)return;
      button.disabled=true;
      button.textContent='Abriendo Stripe…';
      $('message').replaceChildren();
      const lines=items.flatMap((p,i)=>qty[i]?[{id:p.id,quantity:qty[i]}]:[]);
      const cents=items.reduce((sum,p,i)=>sum+Math.round(p.price*100)*qty[i],0);
      try{
        attempt ||= crypto.randomUUID();
        const result=await stripe({lines,cents,attempt});
        if(!button.isConnected||!dialog.open)return;
        if(!result.id?.startsWith('cs_test_')||new URL(result.url).origin!=='https://checkout.stripe.com')throw Error();
        let cart=null;
        try{cart=localStorage.getItem(cartKey)}catch{}
        sessionStorage.setItem(pending,JSON.stringify({id:result.id,cents,cart}));
        location.assign(result.url);
      }catch(err){
        if(!button.isConnected)return;
        const message=$('message');
        if(err.status===409||err.status===400){
          message.textContent='Revisa los productos y precios con la carta del obrador. ';
          const link=document.createElement('a');
          link.href='/recoger/?carta=publica';
          link.textContent='Abrir carta del obrador';
          message.append(link);
        }else if(err.name==='SecurityError'||err.name==='QuotaExceededError'){
          message.textContent='El navegador bloquea el almacenamiento necesario para verificar el pago. Abre la carta en Safari o Chrome y permite los datos del sitio.';
        }else{
          message.textContent='No se pudo abrir Stripe. Tu bolsa se conserva. Vuelve a intentarlo.';
        }
        if(err.status===422)attempt='';
        button.disabled=false;
        button.textContent=label;
      }
    };
  }
  window.addEventListener('pageshow',e=>{
    if(e.persisted&&$('stripe')){attempt='';payment()}
  });
  async function returned(){
    const action=new URLSearchParams(location.search).get('pago');
    if(!['volver','comprobar'].includes(action))return;
    if(action==='volver'){
      history.replaceState(null,'',location.pathname);
      review();panel.insertAdjacentHTML('afterbegin','<p>Pago de prueba cancelado. Conservas tu bolsa.</p>');return;
    }
    try{
      const data=JSON.parse(sessionStorage.getItem(pending));
      const result=await stripe({id:data.id});
      if(!result.paid||result.cents!==data.cents)throw Error();
      try{
        if(data.cart!==null&&localStorage.getItem(cartKey)===data.cart){
          localStorage.removeItem(cartKey);qty.fill(0);render();
        }
      }catch{/* La verificación no depende de la bolsa local. */}
      sessionStorage.removeItem(pending);
      history.replaceState(null,'',location.pathname);
      panel.innerHTML='<h2>Prueba de Stripe completada</h2><p>'+money(data.cents/100)+' · Sin cobro ni reserva real.</p><button id="back">Volver a la carta</button>';
    }catch{
      panel.innerHTML='<h2>Pago sin verificar</h2><p>Tu bolsa se conserva. No se ha reservado ninguna franja.</p><button id="retry">Comprobar de nuevo</button>';
      $('retry').onclick=returned;
    }
    if(!dialog.open)dialog.showModal();
  }
  function review(){
    dialog.classList.remove('checkout');
    dialog.scrollTop=0;
    $('detail').innerHTML='<h2>Tu pedido</h2>'+items.map((p,i)=>qty[i]?'<div class="line"><div>'+esc(p.name)+'<p>'+money(p.price*qty[i])+'</p></div>'+controls(i)+'</div>':'').join('')+
    (count()?'<h3>Total · '+total()+'</h3><button class="primary" id="next">Elegir recogida →</button>':'<p>Tu bolsa está vacía.</p><button id="back">Ver pizzas</button>');
    if(!dialog.open)dialog.showModal();
  }
  $('bar').onclick=$('bag').onclick=review;
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    const d=b.dataset;
    if('plus' in d||'minus' in d){
      attempt="";
      const i=+(d.plus??d.minus);qty[i]=Math.max(0,Math.min(99,qty[i]+('plus' in d?1:-1)));
      try{localStorage.setItem(cartKey,JSON.stringify(Object.fromEntries(items.map((p,i)=>[p.id,qty[i]]))))}catch{/* Bolsa en memoria */}
      render();if(dialog.open)review();return;
    }
    if(b.id==='back')dialog.close();
    if(b.id==='edit')review();
    if(b.id==='next'||b.id==='pickup')pickup();
    if(b.id==='details'&&slot)details();
  });
  render();
  $('bag').disabled=false;
  returned();
})();
