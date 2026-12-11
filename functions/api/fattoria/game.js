import { normalize } from '../../../public/fattoria/game-rules.js';
import { readSettings } from './settings.js';
import { act, newFarm } from './_game.js';

const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
export async function onRequest({request, env}) {
  const headers = {'Cache-Control':'private, no-store', 'Content-Type':'application/json'};
  const reply = (data,status=200) => new Response(JSON.stringify(data),{status,headers});
  const url = new URL(request.url);
  const post = request.method === 'POST';
  if (!post && request.method !== 'GET') return reply({error:'Método no permitido'},405);
  if (post && request.headers.get('Origin') !== url.origin) return reply({error:'Origen no válido'},403);
  const db = env.FATTORIA_DB;
  if (!db) return reply({error:'La granja está pendiente de activación.'},503);
  let owner, mode;
  const token = request.headers.get('Authorization');
  if (token) {
    if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) return reply({error:'Falta configurar Supabase.'},503);
    const auth = await fetch(new URL('/auth/v1/user',env.SUPABASE_URL),{
      headers:{Authorization:token,apikey:env.SUPABASE_ANON_KEY}});
    if (!auth.ok) return reply({error:'Vuelve a iniciar sesión.'},401);
    const user = await auth.json();
    if (!uuid.test(user.id)) return reply({error:'Sesión no válida'},401);
    owner = 'user:'+user.id; mode = 'account';
  } else if (env.FATTORIA_GUEST === 'preview' && url.hostname.endsWith('.pages.dev')) {
    let key = (request.headers.get('Cookie') || '').match(/(?:^|;\s*)__Host-fattoria=([^;]+)/)?.[1];
    if (!uuid.test(key)) {
      if (post) return reply({error:'Abre primero la granja.'},401);
      key=crypto.randomUUID();
      headers['Set-Cookie']='__Host-fattoria='+key+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=2592000';
    }
    owner='guest:'+key; mode='preview';
  } else return reply({error:'Inicia sesión desde la pizzería.'},401);
  const read = () => db.prepare('SELECT revision,state FROM fattoria_farms WHERE owner=?').bind(owner).first();
  const config=await readSettings(env);
  let row=await read();
  if (!row) {
    await db.prepare('INSERT OR IGNORE INTO fattoria_farms(owner,revision,state) VALUES(?,0,?)')
      .bind(owner,JSON.stringify(newFarm())).run();
    row=await read();
  }
  const state = r => ({farm:normalize(JSON.parse(r.state)),config,revision:r.revision, now:Date.now(),mode});
  if (!post) return reply(state(row));
  let cmd;
  try { cmd=await request.json(); } catch { return reply({error:'Acción no válida'},400); }
  if (!cmd || !uuid.test(cmd.id) || !Number.isSafeInteger(cmd.revision)) return reply({error:'Acción no válida'},400);
  const action=JSON.stringify([cmd.kind,cmd.slot,cmd.crop,cmd.revision,cmd.building]);
  const replay = async () => {
    const saved=await db.prepare('SELECT action FROM fattoria_actions WHERE owner=? AND request_id=?').bind(owner,cmd.id).first();
    if (!saved) return null;
    return saved.action===action ? reply(state(await read())) : reply({error:'Identificador reutilizado'},409);
  };
  if (cmd.revision !== row.revision) return await replay() || reply({error:'La granja ha cambiado. Revisa su estado.'},409);
  const farm=JSON.parse(row.state);
  if (!act(farm,cmd,Date.now(),config)) return reply({error:'Acción no disponible. Comprueba recursos, espacio y tiempo.'},409);
  if (await db.prepare('SELECT 1 FROM fattoria_actions WHERE owner=? AND request_id=?').bind(owner,cmd.id).first())
    return reply({error:'Identificador reutilizado'},409);
  if (cmd.kind==='box' && farm.lastBox.won) {
    const cutoff=Date.now()-7*86400000;
    const recent=farm.prizes.some(p=>p.at>cutoff && !p.demo);
    const real=config.realPrizes && mode==='account' && !recent;
    const code=(real?'PIZZA-':'DEMO-')+crypto.randomUUID().replaceAll('-','').slice(0,20).toUpperCase();
    farm.prizes.push({code,at:Date.now(),demo:!real,redeemed:false});
    farm.lastBox.code=code;
  }
  const result=await db.prepare('UPDATE fattoria_farms SET revision=revision+1,state=?,last_request=?,last_action=? WHERE owner=? AND revision=?')
    .bind(JSON.stringify(farm),cmd.id,action,owner,row.revision).run();
  if (!result.meta.changes) return await replay() || reply({error:'La granja ha cambiado. Revisa su estado.'},409);
  return reply(state(await read()));
}

