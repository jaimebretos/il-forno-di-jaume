import { DEFAULTS } from '../../../public/fattoria/game-rules.js';
import { isAdminAuthorized } from '../_utils.js';
export async function readSettings(env) {
  const row=await env.DB.prepare("SELECT value_json FROM app_settings WHERE key='fattoria_config'").first();
  return {...DEFAULTS,...(row?JSON.parse(row.value_json):{})};
}
export async function onRequest({request,env}) {
  const headers={'Content-Type':'application/json','Cache-Control':'no-store'};
  const reply=(value,status=200)=>new Response(JSON.stringify(value),{status,headers});
  if(request.method==='GET') return reply(await readSettings(env));
  if(request.method!=='PUT')return reply({error:'Método no permitido'},405);
  if(!isAdminAuthorized(request,env))return reply({error:'No autorizado'},401);
  const c=await request.json().catch(()=>null);
  if(!c || !Number.isFinite(c.seconds) || c.seconds<1 || c.seconds>86400 ||
    !Number.isFinite(c.prizeChance) || c.prizeChance<0 || c.prizeChance>1 ||
    !Number.isInteger(c.guaranteePizzas) || c.guaranteePizzas<3 || c.guaranteePizzas>100000 ||
    !Array.isArray(c.superChance) || c.superChance.length!==3 ||
    c.superChance.some(x=>!Number.isFinite(x)||x<0||x>1) || typeof c.realPrizes!=='boolean')
    return reply({error:'Revisa tiempos, probabilidades y garantía.'},400);
  const clean={seconds:c.seconds,prizeChance:c.prizeChance,guaranteePizzas:c.guaranteePizzas,superChance:c.superChance,realPrizes:c.realPrizes};
  await env.DB.prepare("INSERT INTO app_settings(key,value_json) VALUES('fattoria_config',?) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json").bind(JSON.stringify(clean)).run();
  return reply(clean);
}
