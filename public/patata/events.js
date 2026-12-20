import {selectorVisual} from '/juegos/cartelera.js';
import {titles} from '/juegos/catalogo.js';
import {christmas,paint} from '/evento/card.js';
const root=document.querySelector('#special');
const sample=location.hostname==='feature-fechas-especiales.il-forno-di-jaume.pages.dev' && location.pathname==='/evento/editor';

root.innerHTML=`
<summary>Fechas especiales · Invitaciones QR</summary>
<p>Una plaza por invitación. Estos eventos no consumen masas ni franjas de recogida.</p>
<div class="ev-line"><select aria-label="Evento" id="ev-picker"></select><button id="ev-new">Nuevo evento</button><button id="ev-refresh">Actualizar</button></div>
<p role="status" id="ev-msg"></p>
<div class="ev-grid">
<div>
<form id="ev-edit">
<label>Nombre del evento<input name="title" maxlength="44" required></label>
<div class="ev-pair"><label>Fecha<input type="date" name="date" required></label><label>Hora de Pamplona<input name="time" type="time"></label></div>
<div class="ev-pair"><label>Aforo<input type="number" placeholder="Personas" name="capacity" min="1" max="500"></label><label>Diseño<select name="theme"><option value="navidad">Navidad</option><option value="forno">Clásico</option></select></label></div>
<div><label for="ev-intro">Intro del evento</label><select id="ev-intro" name="game_mode"></select></div>
<small>Al guardar, también se aplica a los QR pendientes que usen la intro del evento. En la lista puedes cambiarla por persona.</small>
<label>Lugar (opcional)<input name="place" maxlength="70"></label>
<label>Menú · hasta tres líneas<textarea name="menu" maxlength="160" rows="3" required></textarea></label>
<label><input name="open" type="checkbox"> Abrir confirmaciones</label>
<button type="submit">Guardar evento</button>
</form>
<p id="ev-summary"></p>
<form id="ev-issue"><label>Nombre o referencia privada<input name="guest" required maxlength="48" placeholder="Una persona por QR"></label><div><label for="ev-invitacion">Intro de la invitación</label><select id="ev-invitacion" name="game_mode"></select></div><button type="submit">Generar invitación</button></form>
</div>
<div>
<canvas aria-label="Vista previa de la invitación"></canvas>
<p id="ev-person"></p>
<div id="ev-tools" hidden><button id="ev-save">Descargar PNG</button> <button id="ev-share">Compartir</button> <button id="ev-copy">Copiar enlace</button></div>
</div></div>
<div id="ev-list"></div>`;
const q=id=>root.querySelector('#ev-'+id), edit=q('edit'), issue=q('issue'), picker=q('picker');
const canvas=root.querySelector('canvas'), msg=t=>q('msg').textContent=t;
function gameOptions(select,inherit=false){
  const options={...(inherit?{heredar:'Usar intro del evento'}:{}),directo:'Sin intro',auto:'Automático',...titles};
  for(const [id,title] of Object.entries(options))select.add(new Option(title,id));
}
gameOptions(edit.elements.game_mode);
gameOptions(issue.elements.game_mode,true);
selectorVisual(edit.elements.game_mode);
selectorVisual(issue.elements.game_mode);
let events=[],active={},selected,url,busy=false,dirty=false;
const fields=()=>({...Object.fromEntries(new FormData(edit)),open:edit.elements.open.checked,capacity:Number(edit.elements.capacity.value)});
const address=g=>location.origin+'/evento/#'+(sample?'muestra':active.id+'.'+g.ticket);
function preview(g){
  selected=g;
  url=g?address(g):'';
  q('person').textContent=g?g.name+' · '+(g.confirmed?'Asistencia confirmada':'Pendiente'):'Vista previa sin código';
  q('tools').hidden=!g;
  try {paint(canvas,dirty?fields():active,url)}
  catch{q('tools').hidden=true;msg('No se pudo dibujar el QR. Recarga para recuperar la invitación.')}
}
function show(event,guest){
  active=event;dirty=false;
  picker.replaceChildren(...events.map(e=>new Option(e.date+' · '+e.title,e.id)));
  if(!event.id)picker.add(new Option('Nuevo · Borrador',''));
  picker.value=event.id||'';
  for(const field of edit.elements){
    if(!field.name)continue;
    if(field.name==='open')field.checked=!!event.open;
    else if(field.name==='game_mode')field.value=event.game_mode||'directo';
    else field.value=event[field.name]||'';
  }
  edit.elements.game_mode.dispatchEvent(new Event('ifj-sync'));
  const people=event.guests||[];
  q('summary').textContent=(event.open?'Abierto':'Cerrado')+' · '+people.filter(p=>p.confirmed).length+' confirmaciones · '+people.length+' QR emitidos'+(event.capacity?' de '+event.capacity+' plazas':'');
  issue.hidden=!event.open||people.length>=event.capacity;
  q('list').replaceChildren(...people.map(g=>{
    const row=document.createElement('div'), label=document.createElement('strong');
    row.className='ev-line';label.textContent=g.name+(g.confirmed?' · Confirmada':' · Pendiente');
    const view=document.createElement('button'),remove=document.createElement('button');
    view.textContent='Ver QR';remove.textContent='Anular';
    view.onclick=()=>{if(dirty)return msg('Guarda los cambios antes de ver el QR.');preview(g);canvas.scrollIntoView({block:'center'})};
    remove.onclick=()=>{if(!dirty&&confirm('¿Anular la invitación de '+g.name+' y liberar su plaza?'))sync({action:'revoke',ticket:g.ticket})};
    row.append(label);
    if(!g.confirmed){
      const game=document.createElement('select');
      game.setAttribute('aria-label','Intro de '+g.name);
      gameOptions(game,true);
      game.value=g.game_mode||'heredar';
      game.onchange=async()=>{
        const choice=game.value;
        game.value=g.game_mode||'heredar';
        if(dirty)return msg('Guarda los cambios del evento antes de cambiar la intro.');
        await sync({action:'game',ticket:g.ticket,game_mode:choice})
      };
      row.append(game);selectorVisual(game)
    }
    row.append(view,remove);return row;
  }));
  preview(guest);
}
async function sync(command){
  if(busy)return;
  busy=true;msg('Actualizando…');
  root.querySelectorAll('button,input,textarea,select').forEach(el=>el.disabled=true);
  try{
    const payload=command&&{id:active.id,revision:active.revision,...command};
    const data=sample?simulate(payload):await request(payload);
    if(command){
      events=[data,...events.filter(e=>e.id!==data.id)];
      show(data,command.action==='issue'?data.guests.at(-1):undefined);
      issue.reset();issue.elements.game_mode.dispatchEvent(new Event('ifj-sync'));msg(command.action==='issue'?'Invitación creada. Puedes descargarla o compartirla.':'Cambios guardados.');
    }else{
      events=data.events;
      show(events.find(e=>e.id===active.id)||events[0]||christmas);msg('');
    }
  }catch(error){msg(error.message||'No se pudo actualizar. Comprueba la lista antes de repetir.')}
  finally{busy=false;root.querySelectorAll('button,input,textarea,select').forEach(el=>el.disabled=false)}
}
const discard=()=>!dirty||confirm('¿Descartar cambios sin guardar?');
root.addEventListener('toggle',()=>{if(root.open&&!dirty)sync()});
q('refresh').onclick=()=>discard()&&sync();
picker.onchange=()=>{if(discard())show(events.find(e=>e.id===picker.value)||christmas);else picker.value=active.id||''};
q('new').onclick=()=>{if(discard())show({...christmas,theme:'forno',title:'',date:'',menu:''})};
edit.oninput=()=>{dirty=true;issue.hidden=true;msg('Cambios sin guardar');preview()};
edit.onsubmit=e=>{e.preventDefault();sync({...fields(),action:'save'})};
issue.onsubmit=e=>{e.preventDefault();if(!dirty)sync({action:'issue',name:issue.elements.guest.value,game_mode:issue.elements.game_mode.value})};
for(const id of ['save','share','copy'])q(id).onclick=async()=>{
  try{
    if(id==='copy'){await navigator.clipboard.writeText(url);msg('Enlace copiado.')}
    else await window.saveInvite(canvas,active.date+'-'+selected.ticket.slice(0,6),id==='share');
  }catch{msg('No se pudo compartir. Descarga la imagen y adjúntala por WhatsApp.')}
};

async function request(payload){
  const response=await fetch('/api/events',{headers:apiHeaders(),...(payload?{method:'POST',body:JSON.stringify(payload)}:{})});
  const data=await response.json();
  if(!response.ok)throw Error(data.error);
  return data;
}
// Editor efímero de revisión, sin credenciales ni consultas a D1.
function simulate(payload){
  if(!payload)return {events};
  const item=structuredClone(active);
  item.guests??=[];
  if(payload.action==='save'){
    if(payload.open&&(!payload.time||!payload.capacity))throw Error('Indica la hora y el aforo.');
    if(payload.capacity<item.guests.length)throw Error('El aforo debe cubrir todas las invitaciones.');
    Object.assign(item,payload);
    item.id??=crypto.randomUUID();
  }
  if(payload.action==='issue')item.guests.push({name:payload.name,ticket:crypto.randomUUID(),game_mode:payload.game_mode==='heredar'?undefined:payload.game_mode});
  if(payload.action==='game')item.guests.find(g=>g.ticket===payload.ticket).game_mode=payload.game_mode==='heredar'?undefined:payload.game_mode;
  if(payload.action==='revoke')item.guests=item.guests.filter(g=>g.ticket!==payload.ticket);
  return item;
}
if(sample)root.open=true;
