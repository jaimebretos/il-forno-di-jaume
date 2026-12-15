import { rewards, activeLimit } from '../fattoria/rewards.js';
const fields = [
  ['speedMultiplier', 'Multiplicador de tiempo (1 = normal)', 0.01, 10, 0.001],
  ['ticketCostCoins', 'Precio de boleto en monedas', 1, 1000000, 1],
  ['ticketCooldownSeconds', 'Espera mínima entre boletos (segundos)', 3, 3600, 1],
  ['dailyTicketCap', 'Boletos máximos por día', 1, 30, 1],
];
for (let index = 0; index < 3; index++) fields.push(['super' + index, 'Probabilidad súper · parcela nivel ' + (index + 1), 0, 1, 0.001]);
for (const [kind, label] of [['mill', 'Molino'], ['oven', 'Horno']]) {
  for (let index = 0; index < 3; index++) fields.push([kind + index, label + ' · ' + (index + 1) + ' estrellas · segundos', 0.1, 86400, 0.001]);
}
import { buildingArt, star } from '../fattoria/buildings.js';
const $ = id => document.getElementById(id);
const panel = $('tab-fattoria');
const names = {invite:'Invitaciones',wine:'Vino',dessert:'Postre',pizza:'Pizza gratis',order:'Pedido gratis'};
const units = ['Tiempo de producción','Precio del boleto','Espera entre boletos','Límite diario'];
const field = ([key,label,min,max,step],i) => {
  const percent=key.startsWith('super');
  const unit=percent?'%':i===0?'×':i===1?'monedas':i===3?'boletos':'s';
  return `<label class="number-field">${i<4?units[i]:'<span class="stars">'+star.repeat((i-4)%3+1)+'</span>'}
    <span><input aria-label="${percent?'Superplanta en porcentaje, nivel '+(i-3):label}" name="${key}" type="number" inputmode="${step===1?'numeric':'decimal'}" min="${min}" max="${percent?100:max}" step="${percent?'any':step}" required><small>${unit}</small></span></label>`;
};
const groups = [['Superplantas','Probabilidad de una cosecha doble por nivel de parcela.','<img src="/fattoria/art/tomato.svg" alt="">'],
 ['Molinos','Tiempo base para preparar una harina.',buildingArt('mill',false)],
 ['Hornos','Tiempo base para hornear una pizza.',buildingArt('oven',false)]];
panel.innerHTML = `
  <div class="farm-banner"><div><h2>La Fattoria</h2><span id="farm-mode">Cargando ajustes…</span></div></div>
  <div class="farm-nav" aria-label="Secciones de La Fattoria">
    <button data-section="premios" aria-pressed="true">Premios</button>
    <button data-section="ajustes" aria-pressed="false">Ajustes</button>
    <button data-section="actividad" aria-pressed="false">Actividad</button>
  </div>
  <div id="farm-summary" class="card">
    <div class="farm-heading"><h3>Códigos activos</h3><button id="list-prizes">↻ Actualizar</button></div>
    <div id="caps"></div><p id="farm-sync" role="status"></p>
  </div>
  <section id="premios" class="card">
    <h3>Premios y canjes</h3>
    <div class="farm-search"><input type="search" id="find-reward" placeholder="Código, premio, correo o pedido" aria-label="Buscar premio">
    <select id="reward-state" aria-label="Filtrar por estado"><option value="">Todos los reales</option><option>Pendiente</option><option>Canjeado</option><option>Caducado</option><option value="test">Pruebas · últimas 50</option></select></div>
    <div id="farm-prizes"></div><button id="more-prizes" hidden>Ver más</button>
  </section>
  <section id="actividad" class="card" hidden><h3>Últimos movimientos</h3><div id="farm-audit"></div></section>
  <section id="ajustes" hidden>
    <form id="farm-settings">
      <fieldset disabled>
        <div class="card"><h3>Premios y avisos</h3>
          <label class="toggle"><input type="checkbox" name="realPrizes"><span>Premios reales<small>Solo con cuenta verificada. Un premio cada 7 días.</small></span></label>
          <label class="toggle"><input type="checkbox" name="emailAlerts"><span>Avisos por correo<small>Por cada regalo y cada 10 invitaciones reales.</small></span></label>
          <details><summary>Probabilidades y límites</summary>
          ${Object.entries(rewards).map(([k,r])=>'<p class="farm-heading">'+names[k]+'<b>1 de cada '+r.odds.toLocaleString('es-ES')+'</b></p>').join('')}
          <p>Todos los regalos incluyen invitación. Con ${activeLimit} regalos activos del mismo tipo, se entrega solo la invitación. El código se consume al reservar.</p></details>
        </div>
        <div class="card"><h3>Boletos</h3><p>El cupo se renueva a medianoche en Madrid.</p>
          <div class="farm-fields">${fields.slice(1,4).map((f,i)=>field(f,i+1)).join('')}</div>
        </div>
        <div class="card"><h3>Ritmo de la granja</h3>
          <div class="factor">${field(fields[0],0)}<p>1 mantiene los tiempos normales. Con 0,5 todo tarda la mitad.</p></div>
          ${groups.map(([title,hint,icon],g)=>`<div class="machine-row"><div class="machine-title">${icon}<div><h4>${title}</h4><p>${hint}</p></div></div>
            <div class="farm-fields">${fields.slice(4+3*g,7+3*g).map((f,i)=>field(f,4+3*g+i)).join('')}</div></div>`).join('')}
        </div>
      </fieldset>
      <div class="save-bar"><p id="farm-status" role="status"></p><button type="button" id="load-farm">Recargar</button><button type="submit" disabled>Guardar ajustes</button></div>
    </form>
  </section>`;
const form=$('farm-settings'), status=$('farm-status'), save=form.querySelector('[type=submit]');
let dirty=false, loaded=false;
function lock(on){
  form.querySelector('fieldset').disabled=on||!loaded;
  save.disabled=on||!loaded||!dirty;
  $('load-farm').disabled=on;
}
function saved(){
  dirty=false;
  form.classList.remove("dirty");
  $('farm-mode').textContent=form.elements.realPrizes.checked?'Premios activados':'Premios en pausa';
}
form.oninput=()=>{ dirty=true; form.classList.add('dirty'); status.textContent='Cambios sin guardar'; save.disabled=false; };
async function load() {
  if(dirty && !confirm('¿Descartar los cambios sin guardar?')) return;
  lock(true);
  status.textContent='Cargando…';
  try {
    const response = await fetch('/api/fattoria/settings', { cache: 'no-store' });
    if (!response.ok) throw Error('No se pudo cargar la configuración.');
    const config = await response.json();
    for (const [key] of fields) {
      const index = Number(key.at(-1));
      const kind = key.slice(0, -1);
      form.elements[key].value = kind === 'super' ? Number((config.superChance[index]*100).toFixed(6))
        : /^(mill|oven)\d$/.test(key) ? (config[kind + 'Seconds'] ?? config[kind].seconds)[index] : config[key];
    }
    form.elements.emailAlerts.checked = config.emailAlerts;
    form.elements.realPrizes.checked = config.realPrizes;
    loaded=true;
    saved();
    status.textContent='';
  } catch (error) {
    status.textContent = error.message;
    if(!loaded) $('farm-mode').textContent='Revisa los ajustes';
  } finally {lock(false)}
}
document.getElementById('load-farm').onclick = load;
form.onsubmit = async event => {
  event.preventDefault();
  status.textContent = 'Guardando…';
  const value = name => Number(form.elements[name].value);
  const data = Object.fromEntries(['speedMultiplier', 'ticketCostCoins', 'ticketCooldownSeconds', 'dailyTicketCap']
    .map(name => [name, value(name)]));
  data.rewardVersion = 2;
  data.emailAlerts = form.elements.emailAlerts.checked;
  data.realPrizes = form.elements.realPrizes.checked;
  data.superChance = [0, 1, 2].map(index => Number((value('super' + index)/100).toFixed(8)));
  for (const kind of ['mill', 'oven']) data[kind + 'Seconds'] = [0, 1, 2].map(index => value(kind + index));
  for(const kind of ['mill','oven']){
    if(data[kind+'Seconds'].some((v,i,a)=>i && v>a[i-1])){
      status.textContent='Al subir de nivel, el tiempo debe mantenerse o bajar.';
      return;
    }
  }
  lock(true);
  try {
    const response = await fetch('/api/fattoria/settings', { method: 'PUT', headers: apiHeaders(), body: JSON.stringify(data) });
    const result = await response.json();
    if (!response.ok) throw Error(result.error);
    saved();
    status.textContent = 'Ajustes guardados.';
  } catch (error) {
    status.textContent = error.message;
  } finally {lock(false)}
};

const dates = new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', dateStyle: 'medium', timeStyle: 'short' });
const eventLabels = { reward_sent:'Correo enviado', reward_mail:'Correo pendiente', ticket_bought: 'Boleto comprado', prize_redeemed: 'Premio canjeado', guest_claimed: 'Bienvenida reclamada' };

function textNode(tag,text){
  const node=document.createElement(tag);node.textContent=text;return node;
}
function prizeState(prize){
  return prize.redeemed?'Canjeado':prize.expiresAt && prize.expiresAt<=Date.now()?'Caducado':'Pendiente';
}
function prizeRow(prize,refresh){
  const row=document.createElement('article');
  const state=prizeState(prize), expired=state==='Caducado';
  const heading=document.createElement('div');
  heading.className='farm-heading';
  const badge=textNode('span',prize.demo?'Prueba':state);
  badge.className='badge '+(prize.demo?'test':state);
  heading.append(textNode('h4',prize.label||'Premio anterior'),badge);
  row.append(heading,textNode('code',prize.code),textNode('p',prize.email||'Sin correo'),
    textNode('p','Emisión · '+dates.format(prize.at)));
  if(prize.expiresAt) row.append(textNode('p','Caducidad · '+dates.format(prize.expiresAt)));
  if(prize.redeemedAt) row.append(textNode('p','Canje · '+dates.format(prize.redeemedAt)));
  if(prize.order) row.append(textNode('b','Pedido '+prize.order));
  if(prize.device) {
    const info=document.createElement('details');
    const summary=document.createElement('summary');
    summary.textContent='Datos de emisión';
    info.append(summary, [prize.device.browser,prize.device.kind,prize.device.ip].filter(Boolean).join(' · '));
    row.append(info);
  }
  if (!prize.demo && !prize.redeemed && !expired) {
    const button = document.createElement('button');
    button.textContent = prize.code.startsWith('FJ-') ? 'Sincronizar con pedido' : 'Marcar canjeado';
    button.onclick = async () => {
      if(!prize.code.startsWith('FJ-')&&!confirm('¿Marcar este premio como canjeado?'))return;
      button.disabled = true;
      try {
        const response = await fetch('/api/fattoria/prizes', {
          method: 'POST', headers: apiHeaders(), body: JSON.stringify({ code: prize.code })
        });
        const data = await response.json();
        if (!response.ok) throw Error(data.error);
        await refresh();
      } catch (error) {
        row.querySelector('[role=status]')?.remove();
        const note=textNode('p',error.message);note.setAttribute('role','status');row.append(note);
        button.disabled = false;
      }
    };
    row.append(button);
  }
  return row;
}

const search=$('find-reward'), filter=$('reward-state'), area=$('farm-prizes');
let prizes=[], limit=12, refreshing=false;
function renderPrizes(){
  const q=search.value.trim().toLowerCase();
  const matches=prizes.filter(p=>{
    if(filter.value==='test'?!p.demo:p.demo || (filter.value && prizeState(p)!==filter.value))return false;
    return [p.code,p.label,p.email,p.order].some(value=>value?.toLowerCase().includes(q));
  });
  area.replaceChildren(...matches.slice(0,limit).map(p=>prizeRow(p,loadPrizes)));
  if(!matches.length)area.append(textNode('p',q||filter.value?'No hay premios que coincidan.':'Todavía no hay premios reales.'));
  $('more-prizes').hidden=matches.length<=limit;
}
search.oninput=filter.onchange=()=>{limit=12;renderPrizes()};
$('more-prizes').onclick=()=>{limit+=12;renderPrizes()};
async function loadPrizes(){
  if(refreshing)return;
  refreshing=$('list-prizes').disabled=true;
  const sync=$('farm-sync');
  sync.textContent='Consultando premios…';
  try{
    const response=await fetch('/api/fattoria/prizes',{headers:apiHeaders(),cache:'no-store'});
    const data=await response.json();
    if(!response.ok)throw Error(data.error||'No se pudieron cargar los premios.');
    $('caps').replaceChildren(...Object.entries(names).map(([key,name])=>{
      const n=data.active[key]??0;
      const tile=textNode('div','');
      tile.append(textNode('strong',key==='invite'?n:n+' / '+activeLimit),textNode('span',name));
      if(key!=='invite'&&n>=activeLimit)tile.className='full';
      return tile;
    }));
    prizes=data.prizes;
    renderPrizes();
    $('farm-audit').replaceChildren(...data.audit.map(e=>{
      const row=document.createElement('article');
      const detail=e.detail?.code||e.detail?.outcome||e.detail?.gift;
      row.append(textNode('b',eventLabels[e.type]||e.type),textNode('small',dates.format(e.at)));
      if(detail)row.append(textNode('p',({none:'Sin premio',demo:'Prueba',real:'Premio real'})[detail]||detail));
      return row;
    }));
    if(!data.audit.length)$('farm-audit').textContent='Todavía no hay movimientos.';
    sync.textContent='Actualizado el '+dates.format(Date.now())+' · Hora de Madrid';
  }catch(error){sync.textContent='No se pudo actualizar. '+error.message}
  finally{refreshing=$('list-prizes').disabled=false}
}
$('list-prizes').onclick=loadPrizes;
for(const btn of panel.querySelectorAll('[data-section]')){
  btn.onclick=()=>{
    for(const tab of panel.querySelectorAll('[data-section]')){
      tab.setAttribute('aria-pressed',String(tab===btn));
      $(tab.dataset.section).hidden=tab!==btn;
    }
    $('farm-summary').hidden=btn.dataset.section==='ajustes';
  };
}
function openFarm(){
  if(!loaded&&!$('load-farm').disabled)load();
  loadPrizes();
}
document.addEventListener('abrir-granja',openFarm);
if(!panel.classList.contains('hidden'))openFarm();
