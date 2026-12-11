import { isAdminAuthorized } from '../_utils.js';
export async function onRequest({request,env}) {
  const reply=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
  if(!isAdminAuthorized(request,env))return reply({error:'No autorizado'},401);
  if(!env.FATTORIA_DB)return reply({error:'Granja pendiente de activación'},503);
  if(request.method!=='GET' && request.method!=='POST')return reply({error:'Método no permitido'},405);
  const code=request.method==='POST'?(await request.json().catch(()=>({}))).code:null;
  if(request.method==='POST' && (typeof code!=='string' || !/^PIZZA-[A-F0-9]{20}$/.test(code)))return reply({error:'Código no válido'},400);
  const {results}=await env.FATTORIA_DB.prepare("SELECT owner,revision,state FROM fattoria_farms WHERE owner LIKE 'user:%' AND EXISTS (SELECT 1 FROM json_each(state,'$.prizes') WHERE json_extract(value,'$.demo')=0)").all();
  const prizes=[];
  for(const row of results) {
    const farm=JSON.parse(row.state);
    for(const prize of farm.prizes || []) {
      if(prize.demo)continue;
      if(code===prize.code) {
        if(prize.redeemed)return reply({error:'Ya canjeado'},409);
        prize.redeemed=true;
        const result=await env.FATTORIA_DB.prepare('UPDATE fattoria_farms SET revision=revision+1,state=? WHERE owner=? AND revision=?').bind(JSON.stringify(farm),row.owner,row.revision).run();
        return reply(result.meta.changes?{ok:true}:{error:'La granja ha cambiado. Reintenta.'},result.meta.changes?200:409);
      }
      prizes.push({owner:row.owner,...prize});
    }
  }
  return code?reply({error:'Código no encontrado'},404):reply({prizes});
}
