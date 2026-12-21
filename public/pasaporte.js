import {normalize,merge,changed,hasProgress,places} from './viaje.js';
import {key,legacy} from './bottega/accademia-rules.js';

const prefix='ifj_viaje_1/';
const guestKey=prefix+'guest';
const copy=value=>JSON.parse(JSON.stringify(value));
function read(storage,name){
  try{return JSON.parse(storage.getItem(name))}catch{return null}
}
function guest(storage){
  // La copia anónima original v1/v2 permanece intacta. Solo se importa una vez.
  const saved=read(storage,guestKey);
  return saved?normalize(saved):normalize(read(storage,key),read(storage,legacy));
}
const empty=normalize();
const messages={
  guest:'Partida en este dispositivo',
  loading:'Recuperando tu partida…',
  saving:'Guardando en tu cuenta…',
  synced:'Partida sincronizada',
  offline:'Sin sincronizar. Reintentaremos al conectar.',
  login:'Vuelve a iniciar sesión para sincronizar.'
};

export class Passport {
  constructor({storage,session=null,send=fetch.bind(globalThis),update=()=>{}}){
    this.storage=storage;
    this.send=send;
    this.update=update;
    this.session=session;
    this.id=session?.user?.id;
    this.path=this.id?prefix+this.id:guestKey;
    const cache=read(storage,this.path);
    this.base=normalize(cache?.base);
    this.revision=Number.isSafeInteger(cache?.revision)?cache.revision:0;
    this.current=this.id?normalize(cache?.current):guest(storage);
    this.status=this.id?'loading':'guest';
    this.persistent=Boolean(storage);
    if(!cache&&hasProgress(this.current))this.persist();
  }
  get data(){return copy(this.current)}
  get pending(){return changed(this.current,this.base)}
  get label(){
    const text=messages[this.status];
    return this.persistent?text:text+' · Sin copia local';
  }
  get visitor(){
    if(!this.id||!this.storage)return null;
    const candidate=guest(this.storage);
    return hasProgress(candidate)?candidate:null
  }
  persist(){
    const value=this.id?{current:this.current,base:this.base,revision:this.revision}:this.current;
    try{this.storage.setItem(this.path,JSON.stringify(value));this.persistent=true}
    catch{this.persistent=false}
  }
  importVisitor(){
    const local=this.visitor;
    if(!local||this.closed)return false;
    this.current=merge(empty,local,this.current);
    this.persist();
    if(!this.persistent)return false;
    try{
      this.storage.setItem(this.path+'/import',JSON.stringify(local));
      this.storage.setItem(guestKey,JSON.stringify(empty));
    }catch{return false}
    this.update(true);
    this.sync();
    return true
  }
  unlock(...items){
    const data=this.data;
    const add=items.filter(k=>places.includes(k)&&!data.places.includes(k));
    if(!add.length)return;
    data.places.push(...add);
    this.save(data);
  }
  save(data){
    if(this.closed)return;
    const next=normalize(data);
    if(!changed(next,this.current))return;
    this.current=next;
    this.persist();
    this.update(false);
    if(this.id)this.sync()
  }
  refreshLocal(){
    if(this.closed)return;
    const cached=read(this.storage,this.path);
    if(!cached)return;
    const before=this.current;
    if(!this.id)this.current=normalize(cached);
    else if(cached.revision>=this.revision){
      this.current=merge(this.base,this.current,normalize(cached.current));
      this.base=normalize(cached.base);
      this.revision=cached.revision;
    }
    const external=changed(this.current,before);
    if(this.id&&this.pending&&changed(this.current,normalize(cached.current))){
      this.persist();
      this.sync()
    }
    this.update(external)
  }
  async request(body){
    const payload=body&&JSON.stringify(body);
    const response=await this.send('/api/aventura',{
      method:body?'PUT':'GET',cache:'no-store',
      headers:{Authorization:'Bearer '+this.session.access_token,...(body?{'Content-Type':'application/json'}:{})},
      body:payload,keepalive:!!body&&payload.length<60000,signal:AbortSignal.timeout(10000)
    });
    if(!response.ok&&response.status!==409)throw Object.assign(Error(),{status:response.status});
    const result=await response.json();
    if(!Number.isSafeInteger(result.revision)||result.revision<0||result.state?.version!==2)throw Error();
    return {...result,conflict:response.status===409}
  }
  async exchange(pull){
    // Solo una operación a la vez. Si el usuario responde durante el envío,
    // se reaplican esas respuestas por encima de la versión confirmada.
    for(let i=0;i<8;i++){
      const sent=pull?null:this.data;
      const result=await this.request(sent?{revision:this.revision,state:sent}:null);
      if(this.closed)return;
      pull=false;
      if(result.revision>=this.revision){
        const before=this.current;
        const remote=normalize(result.state);
        this.current=merge(sent&&!result.conflict?sent:this.base,before,remote);
        this.base=remote;
        this.revision=result.revision;
        this.persist();
        if(changed(before,this.current))this.update(true)
      }
      if(!this.pending)return;
    }
    throw Error('Partida editada simultáneamente')
  }
  sync(pull=false){
    if(!this.id||this.closed||(!pull&&!this.pending))return Promise.resolve();
    if(this.active)return this.active;
    clearTimeout(this.timer);
    this.status=pull?'loading':'saving';
    this.active=this.exchange(pull).then(()=>{
      this.status='synced';
      this.delay=0
    }).catch(e=>{
      this.status=e.status===401?'login':'offline';
      if(!this.closed&&this.status==='offline'){
        this.delay=Math.min(60000,this.delay?2*this.delay:4000);
        this.timer=setTimeout(()=>this.sync(true),this.delay)
      }
    }).finally(()=>{
      this.active=null;
      if(this.closed)return;
      this.update(false);
      if(this.pending&&this.status==='synced')this.sync()
    });
    this.update(false);
    return this.active
  }
  close(){
    this.closed=true;
    clearTimeout(this.timer)
  }
}

// La cabecera puede cambiar de cuenta sin recargar la bolsa. No se conserva
// el token fuera de la sesión gestionada por el cliente de Supabase.
export async function connect(onProfile=()=>{},onUpdate=()=>{}){
  let storage,profile;
  try{storage=window.localStorage}catch{}
  let client;
  function select(session){
    if(profile&&profile.id===session?.user?.id){
      profile.session=session;
      if(profile.status==='login'&&session)queueMicrotask(()=>profile.sync(true));
      return
    }
    profile?.close();
    profile=new Passport({storage,session,update:external=>onUpdate(profile,external)});
    onProfile(profile);
    profile.sync(true)
  }
  async function identify(){
    try{
      client=await window.ifjAuthReady;
      if(!client)return;
      const {data}=await client.auth.getSession();
      select(data.session);
      client.auth.onAuthStateChange((_,session)=>select(session))
    }catch{/* La portada y el libro siguen disponibles como invitado. */}
  }
  // No bloquear el inicio si tarda en llegar el SDK. Un inicio posterior
  // crea su propio perfil y nunca importa en silencio la partida de invitado.
  let timeout;
  await Promise.race([identify(),new Promise(resolve=>{timeout=setTimeout(resolve,4500)})]);
  clearTimeout(timeout);
  if(!profile)select(null);
  const refresh=async()=>{
    if(client){
      try{select((await client.auth.getSession()).data.session)}catch{return}
    }
    profile.refreshLocal();
    profile.sync(true)
  };
  window.addEventListener('online',refresh);
  window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
  window.addEventListener('storage',e=>{
    if(e.key===profile.path||e.key===guestKey)profile.refreshLocal()
  });
  return profile
}
