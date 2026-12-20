import {modes,resolveGame} from '../../public/juegos/catalogo.js';
import {json,errorJson,isAdminAuthorized} from './_utils.js';

const prefix='event:';
const token=()=>crypto.randomUUID().replaceAll('-','');
const valid=id=>typeof id==='string' && /^[a-f0-9]{32}$/.test(id);
function madrid(){
  const parts=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',dateStyle:'short',timeStyle:'short'}).format(new Date());
  return parts.replace(' ','T');
}
function clean(input){
  const event={};
  for(const [key,max] of Object.entries({title:44,place:70,date:10,time:5,menu:160,theme:10})){
    if(typeof input[key]!=='string'||input[key].length>max)return;
    event[key]=input[key].trim();
  }
  if(!event.title||!event.menu||!['navidad','forno'].includes(event.theme)||
    event.menu.split('\n').length>3||event.menu.split('\n').some(x=>x.length>52)||
    !/^\d{4}-\d{2}-\d{2}$/.test(event.date)||!Number.isFinite(Date.parse(event.date))||
    new Date(event.date).toISOString().slice(0,10)!==event.date||
    (event.time&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(event.time)))return;
  if(!Number.isInteger(input.capacity)||input.capacity<0||input.capacity>500)return;
  if(input.game_mode!==undefined){
    if(!modes.includes(input.game_mode))return;
    event.game_mode=input.game_mode;
  }
  return {...event,capacity:input.capacity,open:input.open===true};
}
export async function onRequest({request,env}){
  const db=env.DB;
  const admin=await isAdminAuthorized(request,env);
  if(request.method==='GET'){
    if(!admin)return errorJson('Acceso restringido.',401);
    const {results}=await db.prepare("SELECT value_json FROM app_settings WHERE key GLOB 'event:*'").all();
    return json({events:results.map(r=>JSON.parse(r.value_json)).sort((a,b)=>a.date.localeCompare(b.date))});
  }
  if(request.method!=='POST')return errorJson('Método no válido.',405);
  const input=await request.json().catch(()=>null);
  if(!input)return errorJson('Solicitud incorrecta.');
  const {action,id}=input;
  const guest=['view','confirm'].includes(action);
  if(!guest&&!admin)return errorJson('Acceso restringido.',401);
  const create=action==='save'&&!id;
  if(!create&&!valid(id))return errorJson('Invitación no válida.',404);
  const key=prefix+(create?token():id);
  const row=create?null:await db.prepare('SELECT value_json FROM app_settings WHERE key=?').bind(key).first();
  if(!create&&!row)return errorJson('Invitación no válida.',404);
  const current=row?JSON.parse(row.value_json):{id:key.slice(prefix.length),revision:0,guests:[]};
  const people=current.guests;
  const person=valid(input.ticket)&&people.find(g=>g.ticket===input.ticket);
  const expired=e=>e.date+'T'+(e.time||'23:59')<=madrid();
  const view=()=>{
    const {title,date,time,place,menu,theme,open}=current;
    const accepting=open&&!expired(current);
    const mode=person.game_mode??current.game_mode??'directo';
    const game=accepting&&!person.confirmed?resolveGame(person.ticket,mode):'directo';
    return json({title,date,time,place,menu,theme,open:accepting,confirmed:!!person.confirmed,game});
  };
  if(guest){
    if(!person)return errorJson('Esta invitación ya no está disponible.',404);
    if(action==='view'||person.confirmed)return view();
    if(!current.open||expired(current))return errorJson('Las confirmaciones están cerradas.',409);
    if(input.date!==current.date||input.time!==current.time)return errorJson('Ha cambiado la fecha o la hora. Actualiza la invitación.',409);
    person.confirmed=new Date().toISOString();
  }else{
    if(!create&&input.revision!==current.revision)return errorJson('Hay cambios recientes. Actualiza antes de continuar.',409);
    if(action==='save'){
      const fields=clean(input);
      if(!fields)return errorJson('Revisa los datos. El menú admite hasta tres líneas de 52 caracteres.');
      if(fields.capacity<people.length)return errorJson('El aforo debe cubrir todas las invitaciones emitidas.');
      if(fields.open&&(!fields.time||!fields.capacity||expired(fields)))return errorJson('Indica una fecha futura, hora y aforo para abrir las confirmaciones.');
      if(people.some(g=>g.confirmed)&&(fields.date!==current.date||fields.time!==current.time))
        return errorJson('Ya hay asistentes confirmados. Crea otro evento para cambiar el día o la hora.');
      Object.assign(current,fields);
    }else if(action==='issue'){
      if(!current.open||expired(current))return errorJson('Abre las confirmaciones antes de generar invitaciones.');
      if(people.length>=current.capacity)return errorJson('Todas las plazas tienen invitación.');
      if(typeof input.name!=='string'||!input.name.trim()||input.name.length>48)return errorJson('Escribe un nombre o referencia.');
      const mode=input.game_mode??'heredar';
      if(mode!=='heredar'&&!modes.includes(mode))return errorJson('Selecciona una intro válida.');
      people.push({name:input.name.trim(),ticket:token(),confirmed:null,...(mode==='heredar'?{}:{game_mode:mode})});
    }else if(action==='game'&&person){
      if(person.confirmed)return errorJson('Esta persona ya ha confirmado su asistencia.',409);
      if(input.game_mode==='heredar')delete person.game_mode;
      else if(modes.includes(input.game_mode))person.game_mode=input.game_mode;
      else return errorJson('Selecciona un juego válido.');
    }else if(action==='revoke'&&person){
      people.splice(people.indexOf(person),1);
    }else return errorJson('Acción no válida.');
  }
  // Una escritura condicional por evento evita emitir dos QR para la última plaza.
  current.revision++;
  const data=JSON.stringify(current);
  const change=create?await db.prepare('INSERT OR IGNORE INTO app_settings(key,value_json) VALUES (?,?)').bind(key,data).run():
    await db.prepare('UPDATE app_settings SET value_json=? WHERE key=? AND value_json=?').bind(data,key,row.value_json).run();
  if(!change.meta.changes)return errorJson('Otra persona acaba de actualizar el evento. Vuelve a intentarlo.',409);
  return guest?view():json(current);
}
