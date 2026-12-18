import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {modes,games,resolveGame} from '../public/juegos/catalogo.js';
import {portals,recipes,foods,names} from '../public/juegos/reglas.js';
import {navidad} from '../public/juegos/navidad.js';
import {doomsday} from '../public/juegos/doomsday.js';
import {nonna} from '../public/juegos/nonna.js';
import {onRequestGet,onRequestPatch} from '../functions/api/tokens.js';
import {onRequest as eventApi} from '../functions/api/events.js';
import {christmas} from '../public/evento/card.js';

function setup() {
  const db=new DatabaseSync(':memory:');
  db.exec(`
    CREATE TABLE app_settings(key TEXT PRIMARY KEY,value_json TEXT NOT NULL);
    CREATE TABLE invite_tokens(code TEXT PRIMARY KEY,status TEXT,max_pizzas_allowed INTEGER,label TEXT,used_at TEXT,created_at INTEGER);
    INSERT INTO invite_tokens VALUES ('IFJ-OLD','active',3,'Antigua',NULL,0),
      ('IFJ-USED','used',2,NULL,'ayer',1),('IFJ-OFF','revoked',4,NULL,NULL,2);
    INSERT INTO app_settings VALUES ('invite_discount:IFJ-OLD','50');
  `);
  const env={ADMIN_SECRET:'test',DB:{prepare(sql){
    const s=db.prepare(sql);
    let params=[];
    return {
      bind(...values){params=values;return this},
      first:()=>s.get(...params),
      run:()=>({meta:s.run(...params)}),
      all:()=>({results:s.all(...params)})
    }
  }}};
  const get=(query,admin=false)=>onRequestGet({env,request:new Request('https://example.test/api/tokens'+query,
    {headers:admin?{Authorization:'Bearer test'}:{}})});
  const patch=(data,admin=true)=>onRequestPatch({env,request:new Request('https://example.test/api/tokens',
    {method:'PATCH',headers:admin?{Authorization:'Bearer test'}:{},body:JSON.stringify(data)})});
  return {db,get,patch,env};
}

test('El mismo código por QR y teclado tiene el mismo juego, con reparto entre los cuatro',()=>{
  const results=new Set();
  for(let i=0;i<120;i++){
    const code='ifj-'+i;
    const id=resolveGame(code,'auto');
    assert.equal(resolveGame('  '+code.toUpperCase()+' '),id);
    assert.equal(resolveGame(code,'desconocido'),id);
    results.add(id)
  }
  assert.deepEqual(results,new Set(games));
});

test('El historial recupera un QR anterior a los 200 más recientes y guarda o retira su juego sin canjearlo',async()=>{
  const {db,get,patch}=setup();
  const insert=db.prepare("INSERT INTO invite_tokens VALUES(?,'active',1,NULL,NULL,?)");
  for(let i=0;i<205;i++)insert.run('NEW-'+i,i+3);
  assert.equal((await (await get('',true)).json()).tokens.some(t=>t.code==='IFJ-OLD'),false);
  const old=async()=>(await (await get('?buscar=ifj-old',true)).json()).tokens[0];
  const initial=await old();
  assert.equal(initial.game_mode,'auto');
  assert.equal(initial.automatic_game,resolveGame('IFJ-OLD'));
  for(const game_mode of [...modes.slice(1),'auto']){
    assert.equal((await patch({code:' ifj-old ',game_mode})).status,200);
    assert.equal((await old()).game_mode,game_mode);
    const res=await get('?code=ifj-old');
    assert.equal(res.headers.get('Cache-Control'),'no-store');
    const info=await res.json();
    assert.equal(info.game,game_mode==='auto'?initial.automatic_game:game_mode);
    assert.equal(info.valid,true);
    assert.equal(info.discount_percent,50);
    assert.equal(info.max_pizzas_allowed,3);
    assert.ok(!('label' in info));
  }
  assert.deepEqual(await old(),initial);
});

test('Solo el panel autenticado puede asignar juegos válidos a códigos activos',async()=>{
  const {db,get,patch}=setup();
  assert.equal((await get('?buscar=IFJ-OLD')).status,401);
  assert.equal((await patch({code:'IFJ-OLD',game_mode:'nonna'},false)).status,401);
  assert.equal((await patch({code:'IFJ-OLD',game_mode:'otro'})).status,400);
  assert.equal((await patch({code:'IFJ-OLD',game_mode:'vicolo',status:'revoked'})).status,400);
  for (const code of ['IFJ-OFF','IFJ-USED','UNKNOWN']){
    assert.equal((await patch({code,game_mode:'navidad'})).status,409);
    const result=await (await get('?code='+code)).json();
    assert.equal(result.valid,false);
    assert.equal(result.game,undefined);
  }
  assert.equal(db.prepare("SELECT COUNT(*) n FROM app_settings WHERE key LIKE 'invite_game:%'").get().n,0)
});

test('Las tres partidas llegan al ticket incluso sin tocar la pantalla',()=>{
  for(const make of [navidad,doomsday,nonna]){
    const game=make({});
    for(let i=1;i<=game.duration*30;i++)game.step(1/30,i/30);
    assert.ok(game.duration+3.2+(game.finalSeconds||2.2)<=61);
    assert.ok(game.result().every(Boolean));
  }
});

test('Navidad permite acertar guiándose por la señal de la chimenea a 10, 30 y 60 fps',()=>{
  for(const fps of [10,30,60]){
    for(let n=0;n<12;n++){
      const game=navidad({});
      let last=-1;
      for(let i=1;i<=game.duration*fps;i++){
        const t=i/fps;
        game.step(1/fps,t);
        if(game.hint().startsWith('¡Ahora')&&t-last>.8){
          game.fire();last=t
        }
      }
      assert.ok(parseInt(game.score())>=17,game.score());
    }
  }
});

test('Doomsday separa los portales, alterna símbolos y permite completar toda la serie',()=>{
  for(let n=0;n<100;n++){
    const series=portals();
    for(let i=1;i<series.length;i++){
      assert.ok(series[i].at-series[i-1].at>1.55);
      if(i>1)assert.ok(new Set(series.slice(i-2,i+1).map(g=>g.phase)).size>1);
    }
  }
  const game=doomsday({});
  for(let i=1;i<=game.duration*10;i++){
    game.step(.1,i/10);
    if(game.nextPhaseDiffers())game.fire()
  }
  const [collected,total]=game.score().split(' / ');
  assert.equal(collected,total)
});

test('Navidad distingue el ingrediente, la racha y la estrella final a varias velocidades',()=>{
  for(const fps of [10,30,60]){
    const game=navidad({});
    let done=false,launches=0;
    for(let i=1;i<=game.duration*fps&&!done;i++){
      const t=i/fps;
      done=game.step(1/fps,t);
      if(!game.ready)continue;
      if(t<45){
        assert.deepEqual(game.actions,['tomato','basil']);
        const food=game.hint().includes('Albahaca')?'basil':'tomato';
        game.fire(food);
        assert.equal(game.ready,false);
        launches++
      }else game.fire()
    }
    const {score,perfect,stars,best,starWon,shots}=game.stats;
    assert.ok(score>=20&&stars>=4);
    assert.equal(score,launches);
    assert.equal(best,score);
    assert.equal(perfect,score);
    assert.ok(starWon&&done);
    assert.equal(shots,1);
    assert.match(game.result()[0],/Estrella/)
  }
});

test('Navidad cuenta una pizza distinta del pedido sin premiar la racha y permite reintentar la estrella',()=>{
  const game=navidad({});
  for(let i=1;i<=450;i++){
    game.step(.1,i/10);
    if(game.ready&&game.order&&game.stats.score===0){
      game.fire(game.order==='basil'?'tomato':'basil')
    }
  }
  assert.equal(game.stats.score,1);
  assert.equal(game.stats.perfect,0);
  assert.equal(game.actions,null);
  game.step(.1,45.55);game.fire();
  assert.ok(!game.stats.starWon);
  game.step(.1,46);game.fire();
  assert.ok(game.stats.starWon);
  assert.equal(game.stats.shots,2)
});

test('Doomsday genera escudos con los héroes, absorbe golpes y llega a 450 °C en el duelo',()=>{
  for(const fps of [10,30,60]){
    const game=doomsday({});
    for(let i=1;i<=game.duration*fps;i++){
      const t=i/fps;
      game.step(1/fps,t);
      if(t<42&&game.nextPhaseDiffers()!==game.stats.shield)game.fire();
      if([45.6,48.6,51.6].includes(t)){
        assert.ok(game.ready);
        game.fire();game.fire()
      }
    }
    const {score,powers,rescues,reflected,heat,stage}=game.stats;
    assert.equal(score,Number(game.score().split(' / ')[1]));
    assert.equal(stage,2);
    assert.ok(powers>=5&&rescues>=5);
    assert.equal(reflected,3);
    assert.equal(heat,450);
    assert.match(game.result()[0],/Leyenda/)
  }
});

test('Doomsday distingue una devolución precisa de un fallo y conserva el final asistido',()=>{
  const game=doomsday({});
  game.step(.1,43);
  const start=game.stats.heat;
  game.step(.1,44);game.fire();
  assert.equal(game.stats.reflected,0);
  game.step(.1,45.6);game.fire();
  assert.equal(game.stats.heat,start+40);
  game.step(.1,53);
  assert.equal(game.stats.reflected,1);
  assert.match(game.end,/guardianes/)
});

test('Nonna repite tras un fallo y permite completar las cuatro recetas aunque cambie la botonera',()=>{
  const game=nonna({});
  const sequence=[];
  let failed=false,complete=false;
  for(let i=1;i<=game.duration*10&&!complete;i++){
    complete=game.step(.1,i/10);
    if(game.hint().startsWith('Memoriza')){
      const [food,index]=game.spoken.split(' · ');
      if(index==='1')sequence.length=0;
      sequence[Number(index)-1]=foods[names.indexOf(food)];
    }
    if(game.listening){
      assert.deepEqual(new Set(game.choices),new Set(foods));
      if(!failed){
        game.fire('pina');failed=true;
        assert.match(game.hint(),/calabozo/);
      }else for(const id of sequence)game.fire(id);
    }
  }
  assert.ok(complete);
  assert.equal(game.score(),'4 / 4 recetas');
  for(const row of recipes())assert.equal(new Set(row).size,row.length)
});


test('Un evento respeta el juego de cada invitado sin tocar el enlace, la plaza ni la confirmación',async()=>{
  const {env}=setup();
  const api=async(body,admin=true,status=200)=>{
    const request=new Request('https://example.test/api/events',{method:'POST',
      headers:admin?{Authorization:'Bearer test'}:{},body:JSON.stringify(body)});
    const response=await eventApi({env,request});
    assert.equal(response.status,status);
    return response.json();
  };
  const draft={...christmas,capacity:2,action:'save',date:'2099-12-27',time:'19:30',open:true};
  const e=await api(draft);
  const a=await api({action:'issue',name:'A',id:e.id,revision:e.revision});
  const b=await api({action:'issue',name:'B',id:e.id,revision:a.revision});
  const view={action:'view',id:e.id,ticket:b.guests[0].ticket};
  const other={...view,ticket:b.guests[1].ticket};
  assert.equal((await api(view,false)).game,'directo');
  const all=await api({...draft,id:e.id,revision:b.revision,game_mode:'navidad'});
  assert.equal((await api(view,false)).game,'navidad');
  const force={...view,action:'game',revision:all.revision,game_mode:'nonna'};
  await api(force,false,401);
  await api({...force,game_mode:'invalid'},true,400);
  const specific=await api(force);
  assert.equal((await api(view,false)).game,'nonna');
  assert.equal((await api(other,false)).game,'navidad');
  assert.deepEqual(specific.guests.map(g=>g.confirmed),[null,null]);
  await api(force,true,409);
  const reset=await api({...force,game_mode:'heredar',revision:specific.revision});
  assert.equal((await api(view,false)).game,'navidad');
  const result=await api({...view,action:'confirm',date:draft.date,time:draft.time},false);
  assert.equal(result.confirmed,true);
  assert.equal(result.game,'directo');
  await api({...force,revision:reset.revision+1},true,409)
});
