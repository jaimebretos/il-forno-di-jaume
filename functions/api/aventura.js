import {account,privateReply,SessionError,sameOrigin} from './fattoria/_session.js';
import {normalize,merge} from '../../public/viaje.js';

// Se puede aprovisionar previamente con migrations/004_aventura.sql.
// En una base nueva se crea solo después de comprobar la sesión.
const create=`CREATE TABLE IF NOT EXISTS aventura_partidas (
  owner TEXT PRIMARY KEY NOT NULL,
  revision INTEGER NOT NULL,
  partida TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);`;
async function read(db,owner){
  const get=()=>db.prepare('SELECT revision, partida FROM aventura_partidas WHERE owner = ?').bind(owner).first();
  let row;
  try{row=await get()}catch(e){
    if(!/no such table: (?:main\.)?aventura_partidas/i.test(String(e)))throw e;
    await db.prepare(create).run();
    row=await get()
  }
  return row?{revision:row.revision,state:normalize(JSON.parse(row.partida))}:{revision:0,state:normalize()}
}

export async function onRequest({request,env}){
  const write=request.method==='PUT';
  if(!write&&request.method!=='GET')return privateReply({error:'Método no permitido.'},405);
  if(write&&!sameOrigin(request))return privateReply({error:'Origen no permitido.'},403);
  try{
    const {owner}=await account(request,env);
    const db=env.FATTORIA_DB;
    if(!db)return privateReply({error:'Guardado temporalmente no disponible.'},503);
    const incoming=write?await request.json().catch(()=>null):null;
    if(write&&(!Number.isSafeInteger(incoming?.revision)||incoming.revision<0||
       incoming.state?.version!==2||!Array.isArray(incoming.state.done)))return privateReply({error:'Partida no válida.'},400);
    const current=await read(db,owner);
    if(!write)return privateReply(current);
    if(incoming.revision!==current.revision)return privateReply(current,409);
    const local=normalize(incoming.state);
    // Ningún cliente puede deshacer estrellas, descubrimientos o capítulos.
    const state=merge(current.state,local,current.state);
    const data=JSON.stringify(state);
    if(data===JSON.stringify(current.state))return privateReply(current);
    const result=current.revision
      ?await db.prepare('UPDATE aventura_partidas SET partida=?, revision=revision+1, updated_at=? WHERE owner=? AND revision=?')
        .bind(data,Date.now(),owner,current.revision).run()
      :await db.prepare('INSERT OR IGNORE INTO aventura_partidas(owner,revision,partida,updated_at) VALUES(?,1,?,?)')
        .bind(owner,data,Date.now()).run();
    if(result.meta.changes!==1)return privateReply(await read(db,owner),409);
    return privateReply({state,revision:current.revision+1})
  }catch(e){
    if(e instanceof SessionError)return privateReply({error:e.message},e.status);
    return privateReply({error:'No se pudo sincronizar la aventura.'},503)
  }
}
