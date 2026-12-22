function iniciarRecogida(state, pizzaCount) {
  const {esc,money,pizza}=FornoArt;
  const $=id=>document.getElementById(id);
  const date=$('checkout-date'), slot=$('checkout-slot');
  const panel=$('recogida');
  const labels=['Tu bolsa','¿Cuándo lo recoges?','¿A nombre de quién?','Revisa tu pedido'];
  let current=0;
  function illustration(id){
    const wine=id==='blanco'?'#ffcd58':'#9e2039';
    const art=id==='agua'?'<rect x="26" y="6" width="12" height="9" rx="2" fill="#4189ad"/><path d="M26 15h12v6q8 6 8 13v20q0 5-5 5H23q-5 0-5-5V34q0-7 8-13Z" fill="#aee5ef"/><path d="M18 34h28v15H18Z" fill="white"/><path d="M32 36q-9 10 0 10t0-10" fill="#458fbd"/>':
      id==='tiramisu'?'<path d="M6 22 42 11 58 22v26L21 59 6 48Z" fill="#fff2c7"/><path d="M6 31 21 41 58 30v7L21 48 6 38Z" fill="#a35b33"/><path d="M6 22 42 11 58 22 21 33Z" fill="#a35b33"/><path d="M21 33v26M22 22l16-5" fill="none"/>':
      id==='cannolo'?'<g transform="rotate(-27 32 32)"><rect x="4" y="21" width="56" height="22" rx="10" fill="#fffdf3"/><path d="M14 18Q32 24 50 18Q42 32 50 46Q32 40 14 46Q22 32 14 18Z" fill="#efaa4a"/><path d="M15 18 42 42M27 29l8-5M8 32l3-3M52 32l3 2" fill="none"/><circle cx="51" cy="24" r="4" fill="#cf3521"/></g>':
      '<path d="M17 7h30l3 17q1 16-18 17-19-1-18-17Z" fill="#fffdf6"/><path d="M14 23q9-4 18 0t18 0q1 16-18 18-19-2-18-18Z" fill="'+wine+'"/><path d="M32 41v15m-12 0h24M21 13l-1 5" fill="none"/>';
    return '<svg aria-hidden="true" viewBox="0 0 64 64" stroke="#291a14" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">'+art+'</svg>';
  }
  function carta(){
    const pizzas=getActiveFeatured();
    $('menu-cards').innerHTML=pizzas.map((p,i)=>{
      const src=miniaturaForno(p);
      const art=src && src!==p.img ? '<img alt="" loading="lazy">' : pizza(p,MENU.INGREDIENTS);
      return '<article><div class="art">'+art+'</div><h3>'+esc(p.name)+'</h3><p>'+esc(p.desc)+'</p><div class="buy"><span class="precio"></span><span data-pizza="'+i+'"></span></div></article>';
    }).join('') || '<p>Ahora mismo no hay pizzas destacadas disponibles.</p>';
    $('menu-cards').querySelectorAll('article').forEach((el,i)=>{
      const img=el.querySelector('.art>img');
      if(img) img.src=miniaturaForno(pizzas[i]);
    });
    precios();
    $('complementos').innerHTML=['Bebidas','Postres'].map(group=>'<section><h2>'+group+'</h2><div class="extras">'+
      IFJ_EXTRAS.menu.filter(p=>p.group===group).map(p=>'<div class="extra">'+illustration(p.id)+'<div>'+p.name+'<small class="price-ui">'+money(p.price)+'</small></div><span data-extra="'+p.id+'"></span></div>').join('')+'</div></section>').join('');
    controls = [...document.querySelectorAll('#carta [data-pizza],#carta [data-extra]')].map(el=>{
      const extra=el.dataset.extra;
      const p=extra?IFJ_EXTRAS.line(extra):pizzas[Number(el.dataset.pizza)];
      el.className='controls';
      const add=document.createElement('button');
      add.setAttribute('aria-label','Añadir '+p.name);
      add.onclick=()=>{
        if(!extra)return addClassicDirect(p.id);
        if(state.cart.length-pizzaCount()>=99)return showToast('Máximo de 99 complementos');
        state.cart.push({...p,id:Date.now()+state.cart.length});
        updateCartUI();
      };
      el.append(add);
      return {el,add,extra,id:p.id,name:p.name};
    });
  }
  function precios(){
    const extra = state.dough === 'nogluten' ? MENU.PRICES.glutenFreeExtra : 0;
    const pizzas = getActiveFeatured();
    for (const root of [$('menu-cards'), $('classics-list')]) {
      root.querySelectorAll('.precio').forEach((el,i) => {
        el.textContent = CFG.SHOW_PRICES === false || !pizzas[i] ? '' : money(pizzas[i].price + extra);
      });
    }
  }
  let controls=[];
  // Conserva el botón de añadir (y su foco) entre pulsaciones.
  function cantidades(){
    const pizzas=new Map(), extras=new Map();
    for(const item of state.cart){
      const counts=item.extra?extras:pizzas, key=item.extra||item.meta?.classicId;
      counts.set(key,{count:(counts.get(key)?.count||0)+1,last:item.id});
    }
    for(const control of controls){
      const {el,add,extra,id,name}=control;
      const {count=0,last}=(extra?extras.get(extra):pizzas.get(id))||{};
      control.last=last;
      if(control.count===count)continue;
      control.count=count;
      add.textContent='+';
      if(!count){
        control.remove?.remove();
        control.amount?.remove();
        control.remove=null;
      }else{
        if(!control.remove){
          const remove=document.createElement('button');
          remove.textContent='−';
          remove.setAttribute('aria-label','Quitar '+name);
          remove.onclick=()=>removeCartItem(control.last);
          control.remove=remove;
          control.amount=document.createTextNode('');
          el.prepend(remove,control.amount);
        }
        control.amount.data=String(count);
      }
    }
  }
  function bolsa(list){
    list.replaceChildren(...state.cart.map(it=>{
      const row=document.createElement('div');
      row.className='line';
      row.innerHTML='<div><b>'+esc(it.name)+'</b><small>'+esc(it.details)+'</small></div><strong class="price-ui">'+money(it.price)+'</strong>';
      if(it.meta){
        const edit=document.createElement('button');edit.textContent='Editar';edit.onclick=()=>editPizza(it.id);row.append(edit);
      }
      const del=document.createElement('button');del.textContent='×';del.setAttribute('aria-label','Quitar '+it.name);del.onclick=()=>removeCartItem(it.id);row.append(del);
      return row;
    }));
  }
  const formatDay=d=>new Date(d+'T12:00:00Z').toLocaleDateString('es-ES',{
    weekday:'long',day:'numeric',month:'long',timeZone:'Europe/Madrid'});
  const shortDay = new Intl.DateTimeFormat('es-ES', {
    weekday:'short', day:'numeric', month:'short', timeZone:'Europe/Madrid'
  });
  const fits=s=>!s.is_full && s.remaining_pizzas>=pizzaCount();
  const possible=d=>!d.sold_out && d.remaining_pizzas>=pizzaCount() && d.slots.some(fits);
  // Mantener la elección entre la carta, la bolsa y las recargas de disponibilidad.
  // Si el cupo cambia, la persona debe confirmar otra fecha explícitamente.
  let selectedDay = '';
  function dayButtons(container, dates, chosen) {
    const focus = container.contains(document.activeElement);
    const buttons = dates.map(d => {
      const b = document.createElement('button');
      b.type = 'button';
      const { weekday, day, month } = Object.fromEntries(shortDay
        .formatToParts(new Date(d.service_date + 'T12:00Z')).map(p => [p.type, p.value]));
      const number = document.createElement('b');
      number.textContent = day;
      b.append(weekday, number, month);
      b.disabled = !possible(d);
      b.setAttribute('aria-pressed', String(d === chosen));
      b.setAttribute('aria-label', formatDay(d.service_date) + (b.disabled ? ', sin cupo' : ''));
      b.onclick = () => {
        if (d === chosen) return;
        selectedDay = d.service_date;
        slot.value = '';
        $('aviso-paso').textContent = '';
        fechas();
      };
      return b;
    });
    container.replaceChildren(...buttons);
    if (focus) buttons[dates.indexOf(chosen)]?.focus({preventScroll:true});
  }
  function fechas(){
    const dates = state.availableDates;
    const prev = slot.value;
    const chosen = dates.find(d => (!selectedDay || d.service_date === selectedDay) && possible(d));
    date.value = chosen?.service_date || '';
    if (chosen) selectedDay = chosen.service_date;
    populateSlotsForDate();
    dayButtons($('dias'), dates, chosen);
    dayButtons($('dias-carta'), dates, chosen);
    const summary = $('daily-quota-pill');
    const single = chosen?.slots.length === 1;
    $('horario-carta').textContent = single ? ' · ' + chosen.slots[0].label.replace(/\s*-\s*/, ' – ') : '';
    if (!chosen) {
      const msg = date.disabled ? 'Consultando disponibilidad…' : !$('retry-dates').hidden
        ? 'No se pudieron cargar las fechas.' : !dates.length ? 'Aún no hay fechas abiertas.'
        : dates.some(possible) ? 'Ese día ya no tiene cupo para tu pedido. Elige otra fecha.'
        : pizzaCount() ? 'No hay hueco para todas las pizzas. Reduce el pedido o vuelve más tarde.'
        : 'Todas las fechas están completas.';
      $('hours').textContent = msg;
      if ($('retry-dates').hidden) summary.textContent = msg;
      return;
    }
    const available = single ? chosen.slots[0].remaining_pizzas : chosen.remaining_pizzas;
    const cutoff = Date.parse(chosen.cutoff_at);
    let deadline = '';
    if (Number.isFinite(cutoff)) {
      const hour = new Date(cutoff).toLocaleTimeString('es-ES', {
        timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit'
      });
      const sameDay = shortDay.format(new Date(chosen.service_date + 'T12:00Z')) === shortDay.format(new Date(cutoff));
      if (sameDay) deadline = ' · Cierre a las ' + hour;
    }
    summary.textContent = (available === 1 ? 'Queda 1 pizza' : 'Quedan ' + available + ' pizzas') +
      (single ? deadline : ' · Elige la hora en tu pedido');
    $('hours').replaceChildren(...chosen.slots.map(s=>{
      const l=document.createElement('label');
      const r=document.createElement('input');r.type='radio';r.name='horario';r.disabled=!fits(s);
      if(fits(s) && (single || s.label===prev)){r.checked=true;slot.value=s.label}
      r.onchange=()=>{slot.value=s.label;$('aviso-paso').textContent='';checkSelectedSlotCapacity()};
      const hint=document.createElement('span');
      hint.textContent=s.is_full?'Completa':!fits(s)?'Sin cupo':s.remaining_pizzas+(s.remaining_pizzas===1?' libre':' libres');
      l.append(s.label,hint,r);return l;
    }));
  }
  function invitacion(){
    $('checkout-btn').disabled=!state.invite.valid || state.submitting;
    if(!current)$('siguiente').textContent=state.invite.valid?'Elegir recogida':'Tengo invitación';
  }
  function paso(n){
    panel.style.setProperty('--paso-x',n<current?'-16px':'16px');
    current=n;
    $('aviso-paso').textContent='';
    panel.querySelectorAll('[data-paso]').forEach(s=>s.hidden=Number(s.dataset.paso)!==n);
    panel.querySelectorAll('li').forEach((li,i)=>{
      li.classList.toggle('done',i<=n);
      if(i===n)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current');
    });
    $('paso-titulo').textContent=labels[n];
    $('anterior').textContent='← '+['Volver a la carta','Volver a la bolsa','Cambiar recogida','Cambiar datos'][n];
    $('siguiente').hidden=n===3;
    $('checkout-btn').hidden=n!==3;
    $('siguiente').textContent=['Elegir recogida','Continuar','Revisar pedido',''][n];
    invitacion();
    if(n===1)fechas();
    $('recap').hidden=n<2;
    if(n>=2)$('recap').textContent=formatDay(date.value)+' · '+slot.value;
    if(n===3){
      $('revision').replaceChildren(...[$('checkout-name').value+' · '+$('checkout-phone').value,
        ...state.cart.map(i=>i.name+(i.meta?.dough==='nogluten'?' · Sin gluten':'')+(CFG.SHOW_PRICES?' · '+money(i.price):'')),
        $('checkout-notes').value,$('checkout-allergies').value,$('invitation-saving').hidden?'':$('invitation-saving').textContent]
        .filter(Boolean).map(t=>{const p=document.createElement('p');p.textContent=t;return p}));
    }
    panel.scrollTop=0;
    $('paso-titulo').focus({preventScroll:true});
  }
  $('anterior').onclick=()=>current?paso(current-1):closeCart();
  $('siguiente').onclick=()=>{
    const warn=t=>$('aviso-paso').textContent=t;
    if(!current){
      if(!pizzaCount())return warn('Añade al menos una pizza a tu bolsa.');
      if(!state.invite.valid)return openInviteModal();
      if(pizzaCount()>state.invite.maxPizzas)return warn('Tu invitación permite hasta '+state.invite.maxPizzas+' pizzas.');
    }
    if(current===1 && (date.disabled||!date.value||!slot.value||!checkSelectedSlotCapacity()))return warn('Elige un día y una franja disponibles.');
    if(current===2){
      if(!$('checkout-name').value.trim())return warn('Indica tu nombre.');
      if(!validatePhone())return warn('Revisa el teléfono.');
      if($('checkout-allergies').value.trim()&&!$('allergy-consent').checked){
        $('allergy-consent').closest('details').open=true;return warn('Marca el consentimiento de alergias para incluirlas.');
      }
      if(!$('checkout-rgpd').checked)return warn('Acepta el uso de tus datos para gestionar la reserva.');
    }
    paso(current+1);
  };
  return {carta,precios,cantidades,bolsa,fechas,paso,invitacion};
}
