import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {catalog,key,legacy,questionId} from '../public/bottega/accademia-rules.js';
import {geometry,landscape} from '../public/bottega/accademia-art.js';
import {centerpiece} from '../public/bottega/accademia-escenas.js';
import {notes} from '../public/bottega/accademia-postales.js';
import {Passport} from '../public/pasaporte.js';
import {route,normalize,doors,merge,places} from '../public/viaje.js';
import {onRequest} from '../functions/api/aventura.js';
import {onRequest as guard} from '../functions/api/_middleware.js';

const manifest=JSON.parse(readFileSync(new URL('../public/bottega/accademia-content/manifest.json',import.meta.url)));
const ids=n=>route.slice(0,n).map(l=>l.id);
const questions=lessons=>lessons.flatMap(l=>Array.from({length:l.count},(_,i)=>questionId(l,i)));
const all=questions(route);
const a='10101010-1010-4010-8010-101010101010';
const b='20202020-2020-4020-8020-202020202020';
const origin='https://test.invalid';
function memory(){
  const m=new Map();
  return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}
}
function server(t){
  const db=new DatabaseSync(':memory:');
  t.after(()=>db.close());
  const env={SUPABASE_URL:origin,SUPABASE_ANON_KEY:'test',FATTORIA_DB:{
    prepare(sql){
      const statement=db.prepare(sql);
      const bind=(...args)=>({bind,first:()=>statement.get(...args),run:()=>({meta:statement.run(...args)})});
      return bind()
    }
  }};
  t.mock.method(globalThis,'fetch',async(url,{headers})=>{
    if(url.pathname!=='/auth/v1/user')throw Error('Ruta inesperada');
    const id=headers.Authorization.slice(7);
    return [a,b].includes(id)?Response.json({id}):new Response(null,{status:401})
  });
  const send=(path,options={})=>{
    const request=new Request(new URL(path,origin),{...options,headers:{Origin:origin,...options.headers}});
    return guard({env,request,next:()=>onRequest({env,request})})
  };
  const open=(id=a,storage=memory(),transport=send)=>{
    const p=new Passport({storage,session:{user:{id},access_token:id},send:transport});
    t.after(()=>p.close());
    return p
  };
  return {open,send,db}
}
const market={...normalize(),done:ids(11),errors:all.slice(0,35),marks:[all[31]],
  cards:[0,1],found:[0,1],films:[7,15],perfect:ids(2),cycle:[7,15],record:4,hat:true,
  days:['2026-03-15'],run:{id:route[11].id,picks:[1,0,2]},sound:true,places:['cell','academy']};

test('El catálogo ligero reproduce las 305 paradas y las 3015 preguntas',()=>{
  const full=catalog(manifest);
  assert.deepEqual(full.map(l=>l.id),ids(305));
  assert.deepEqual(questions(full),all);
  assert.equal(new Set(all).size,3015)
});

test('Cincuenta capítulos distintos, dos formatos de mapa y una postal por parada de la historia',()=>{
  const compositions=new Set(),plans=new Set();
  for(let w=1;w<=10;w++){
    for(let c=0;c<5;c++){
      const piece=centerpiece(w,c);
      assert.ok(notes[w-1][c].length>40);
      compositions.add(piece);
      for(const size of [false,true]){
        const layout=geometry(size,6,w,c);
        plans.add(JSON.stringify(layout.coords));
        assert.equal(layout.coords.length,6);
        if(size)for(let k=0;k<3;k++)assert.ok(layout.coords[k][1]-layout.coords[5-k][1]>=195);
        for(const [x,y] of layout.coords)assert.ok(x>50&&x<layout.w-50&&y>195&&y<layout.h-65);
        const drawing=landscape(layout,w,2,c);
        assert.ok(drawing.includes(piece));
        assert.doesNotMatch(drawing,/undefined|NaN|Infinity|\[object/);
        if(!size)assert.doesNotMatch(landscape(layout,w,0,c,'postal',true),/undefined|NaN|Infinity/)
      }
    }
  }
  assert.equal(plans.size,100);
  assert.equal(compositions.size,50);
  assert.equal(new Set(notes.flat()).size,50)
});

test('La visita a cada capítulo tiene muestras propias de concepto, cálculo y diagnóstico con tabla',()=>{
  for(const world of manifest.worlds){
    const rows=JSON.parse(readFileSync(new URL(`../public/bottega/accademia-content/worlds/${world.id}.json`,import.meta.url)));
    for(const chapter of world.chapters){
      const samples=rows.filter(q=>chapter.missions.slice(0,3).some(m=>m.id===q.missionId));
      for(const family of ['concept','calculation','diagnosis']){
        assert.ok(samples.some(q=>q.family===family&&(family!=='diagnosis'||q.data)),chapter.title)
      }
    }
  }
});

test('Una visita no revela salas. El desbloqueo se deduce de la partida y limita postales futuras',()=>{
  assert.equal(doors(normalize()).size,0);
  const local=new Passport({storage:memory()});
  local.unlock('cell','cell','otro');
  assert.deepEqual([...doors(local.data)],['cell']);
  assert.deepEqual(normalize({...market,cards:[0,1,1,2,-1,50]}).cards,[0,1]);
  assert.deepEqual(doors(normalize({...market,places})),new Set([...places,'loft','cinema','album']))
});

test('Dos dispositivos recuperan mercado, 35 fallos, favoritas, partida en curso, cine y secretos. Las cuentas se aíslan',async t=>{
  const {open}=server(t),tablet=memory(),one=open(a,tablet);
  one.save(market);
  await one.active;
  assert.equal(one.status,'synced');
  const two=open();
  await two.sync(true);
  assert.deepEqual(two.data,normalize(market));
  assert.equal(two.data.done.length*30,330);
  const other=open(b,tablet);
  await other.sync(true);
  assert.deepEqual(other.data,normalize());
  other.unlock('memory');
  await other.active;
  assert.deepEqual(open(a,tablet).data,one.data);
  assert.deepEqual(new Passport({storage:tablet}).data,normalize());
  assert.equal(one.visitor,null)
});

test('La importación anónima requiere una decisión, respeta v1 y v2 y no regala la misma partida a otra cuenta',async t=>{
  const {open}=server(t),storage=memory();
  storage.setItem(legacy,JSON.stringify({done:ids(5),days:['2025-01-01']}));
  storage.setItem(key,JSON.stringify(market));
  const guest=new Passport({storage});
  guest.unlock('oven');
  const p=open(a,storage);
  p.unlock('brigade','cell');
  await p.active;
  assert.equal(p.data.done.length,0);
  assert.deepEqual(p.visitor,guest.data);
  assert.ok(p.importVisitor());
  await p.active;
  assert.equal(p.visitor,null);
  assert.equal(open(b,storage).visitor,null);
  assert.deepEqual(JSON.parse(storage.getItem(key)),market);
  assert.ok(storage.getItem(legacy));
  const second=open();
  await second.sync(true);
  assert.equal(second.data.done.length,11);
  assert.deepEqual(second.data.days,['2025-01-01','2026-03-15']);
  assert.ok(second.data.places.includes('brigade')&&second.data.places.includes('oven'))
});

test('Una escritura obsoleta combina avances y hallazgos sin recuperar preguntas ya corregidas',async t=>{
  const {open}=server(t),phone=open(),pad=open();
  phone.save(market);
  await phone.active;
  await pad.sync(true);
  phone.save({...phone.data,done:ids(12),errors:market.errors.slice(1),marks:[],places:['academy','cell','ticket']});
  await phone.active;
  pad.save({...pad.data,errors:[...market.errors,all[76]],places:['academy','cell','escape'],record:5});
  await pad.active;
  assert.equal(pad.status,'synced');
  assert.equal(pad.revision,3);
  assert.deepEqual(pad.data.errors,[...market.errors.slice(1),all[76]]);
  assert.deepEqual(pad.data.marks,[]);
  assert.deepEqual(pad.data.done,ids(12));
  assert.equal(pad.data.run,null);
  assert.deepEqual(new Set(pad.data.places),new Set(['academy','cell','ticket','escape']));
  await phone.sync(true);
  assert.deepEqual(phone.data,pad.data)
});

test('Las respuestas durante una subida y una lectura lenta llegan a la siguiente revisión',async t=>{
  const {open,send}=server(t),waiting=Promise.withResolvers();
  let requests=0;
  const pad=open(a,memory(),async(path,opts)=>{
    requests++;
    if(requests===1)await waiting.promise;
    return send(path,opts)
  });
  pad.sync(true);
  pad.save(market);
  waiting.resolve();
  await pad.active;
  assert.equal(requests,2);
  pad.unlock('memory');
  pad.unlock('oven');
  await pad.active;
  assert.equal(pad.pending,false);
  const next=open();
  await next.sync(true);
  assert.deepEqual(next.data,pad.data);
  assert.ok(next.data.places.includes('memory')&&next.data.places.includes('oven'))
});

test('La copia local sobrevive a una interrupción y al cierre. Un cambio de cuenta no envía la partida anterior',async t=>{
  const {open}=server(t),storage=memory();
  const off=open(a,storage,async()=>{throw Error('Sin conexión')});
  off.save(market);await off.active;
  assert.equal(off.status,'offline');
  off.close();
  off.unlock('memory');
  const back=open(a,storage);
  await back.sync(true);
  assert.equal(back.status,'synced');
  const next=open();
  await next.sync(true);
  assert.deepEqual(next.data,normalize(market));
  const expired=open('invalida');
  await expired.sync(true);
  assert.equal(expired.status,'login')
});

test('Solo se admite el titular identificado en el servidor, con datos de juego válidos',async t=>{
  const {send,db}=server(t);
  const api='/api/aventura';
  assert.equal((await send(api)).status,401);
  assert.equal(db.prepare("SELECT count(*) n FROM sqlite_master WHERE name='aventura_partidas'").get().n,0);
  const put=(data,extra={})=>send(api,{method:'PUT',body:JSON.stringify(data),headers:{'Content-Type':'application/json',Authorization:'Bearer '+a,...extra}});
  assert.equal((await put({}, {Origin:'https://otro.invalid'})).status,403);
  assert.equal((await put({revision:-1,state:market})).status,400);
  const r=await put({revision:0,owner:b,state:{...market,owner:b,correo:'sin guardar'}});
  assert.equal(r.status,200);
  assert.match(r.headers.get('Cache-Control'),/no-store/);
  const row=db.prepare('SELECT owner,partida FROM aventura_partidas').get();
  assert.equal(row.owner,'user:'+a);
  assert.deepEqual(JSON.parse(row.partida),normalize(market));
  assert.equal((await put({revision:0,state:market})).status,409);
  assert.equal((await put({revision:1,state:normalize()})).status,200);
  assert.deepEqual(JSON.parse(db.prepare('SELECT partida FROM aventura_partidas').get().partida).done,ids(11))
});

test('Cabe incluso una partida con todas las preguntas marcadas y pendientes',async t=>{
  const {open}=server(t),pad=open();
  const full=normalize({...market,done:ids(305),perfect:ids(305),errors:all,marks:all,cards:Array.from({length:50},(_,i)=>i)});
  pad.save(full);
  await pad.active;
  assert.equal(pad.status,'synced');
  assert.equal(pad.data.marks.length,3015);
  assert.deepEqual(merge(full,full,full),full)
});
