import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {onRequest} from '../functions/api/events.js';
import {christmas} from '../public/evento/card.js';

test('Eventos privados: última plaza, confirmación única, anulación y aislamiento',async()=>{
 const db=new DatabaseSync(':memory:');
 db.exec('CREATE TABLE app_settings(key TEXT PRIMARY KEY,value_json TEXT NOT NULL)');
 const env={ADMIN_SECRET:'test',DB:{prepare(sql){
   const s=db.prepare(sql);let params=[];
   return {bind(...values){params=values;return this},first:()=>s.get(...params),run:()=>({meta:s.run(...params)}),all:()=>({results:s.all(...params)})};
 }}};
 async function call(body,admin=false){
   const request=new Request('https://example.org/api/events',{method:body?'POST':'GET',headers:admin?{Authorization:'Bearer test'}:{},body:JSON.stringify(body)});
   const response=await onRequest({request,env});
   return {status:response.status,data:await response.json()};
 }
 async function api(body,admin=false,status=200){
   const response=await call(body,admin);
   const {data}=response;
   assert.equal(response.status,status,JSON.stringify(data));return data;
 }
 await api(undefined,false,401);
 const draft={...christmas,capacity:0,action:'save',date:'2099-12-27'};
 await api(draft,false,401);
 const e=await api(draft,true);
 await api({...e,action:'save',open:true},true,400);
 const saved=await api({...e,action:'save',time:'14:30',open:true,capacity:1},true);
 const issue={action:'issue',name:'Persona privada',id:e.id,revision:saved.revision,game_mode:'nonna'};
 await api({...issue,game_mode:'otro'},true,400);
 // Cualquiera de las dos solicitudes puede llegar primero.
 const responses=await Promise.all([call(issue,true),call(issue,true)]);
 responses.sort((a,b)=>a.status-b.status);
 assert.deepEqual(responses.map(r=>r.status),[200,409]);
 const [r1,r2]=responses.map(r=>r.data);
 assert.ok(r2.error);
 await api({...issue,revision:r1.revision},true,400);
 const view={id:e.id,ticket:r1.guests[0].ticket,action:'view'};
 await api({...view,ticket:'a'.repeat(32)},false,404);
 const details=await api(view);
 assert.equal(details.confirmed,false);
 assert.equal(details.game,"nonna");
 assert.equal(details.guests,undefined);
 const answer={...view,action:'confirm',date:details.date,time:details.time};
 assert.equal((await api(answer)).confirmed,true);
 assert.equal((await api(answer)).confirmed,true);
 const [latest]= (await api(undefined,true)).events;
 assert.equal(latest.revision,r1.revision+1);
 await api({...view,action:'revoke',revision:latest.revision},true);
 await api(view,false,404);
});
