import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {modes,games,resolveGame} from '../public/juegos/catalogo.js';
import {portals,recipes,foods,names} from '../public/juegos/reglas.js';
import {navidad} from '../public/juegos/navidad.js';
import {ruta} from '../public/juegos/ruta-navidad.js';
import {flight,dropTime,roof} from '../public/juegos/reglas.js';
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
  assert.deepEqual(results,new Set(["vicolo","navidad","doomsday","nonna"]));
});

test('El historial recupera un QR anterior a los 200 más recientes y guarda o retira su juego sin canjearlo',async()=>{
  const {db,get,patch}=setup();
  const insert=db.prepare("INSERT INTO invite_tokens VALUES(?,'active',1,NULL,NULL,?)");
  for(let i=0;i<205;i++)insert.run('NEW-'+i,i+3);
  assert.equal((await (await get('',true)).json()).tokens.some(t=>t.code==='IFJ-OLD'),false);
  const old=async()=>(await (await get('?buscar=ifj-old',true)).json()).tokens[0];
  const initial=await old();
  assert.equal(initial.game_mode,'vicolo');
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
  assert.deepEqual(await old(),{...initial,game_mode:'auto'});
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

test('La parábola cambia de alcance y altura, y llega al techo incluso con viento',()=>{
  for(const wind of [-33,0,33]){
    assert.equal(flight(dropTime,wind,1).y,roof);
    assert.ok(flight(.28,wind,1).y<flight(.28,wind,0).y-40);
    assert.equal(flight(dropTime,wind,1).x-flight(dropTime,wind,0).x,90)
  }
});

test('El primer gesto ya entrega y la ruta se puede jugar a 10, 30 y 60 fps',()=>{
  for(const fps of [10,30,60])for(let n=0;n<12;n++){
    const game=ruta();
    game.start();
    assert.equal(game.drops.length,1);
    for(let i=1;i<45*fps;i++){
      const t=i/fps;
      game.step(1/fps,t);
      if(t===1)assert.equal(game.stats.score,1);
      const net=game.houses.find(h=>h.net&&h.x>200&&h.x<388&&!h.hit&&!h.pending);
      if(net&&!game.current.held)game.hold('basil');
      if(game.ready)game.fire(game.order||'basil');
      if(game.current.held&&!net)game.cancel()
    }
    const {score,perfect,stars,cats,ice,mistakes}=game.stats;
    assert.ok(score>=21,score);
    assert.equal(mistakes,0);
    assert.equal(perfect,score);
    assert.ok(stars>=3&&cats>=3&&ice>=3);
    assert.equal(game.ending(),'Tregua navideña')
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

test('El hielo acepta dos tiros, el humo y la red bloquean, y el turbo se agota',()=>{
  const game=ruta(),{houses,stats}=game;
  let tried=false,net=false;
  for(let i=1;i<=440;i++){
    game.step(.1,i/10);
    const {target,danger}=game.forecast();
    if(target?.type==='ice'&&game.ready)game.fire('basil');
    if(danger==='smoke'&&!tried){
      game.fire('basil');tried=true;
      assert.equal(game.drops.at(-1).h,null)
    }
    if(danger==='net'&&!net){
      game.fire('basil');net=true
    }
  }
  assert.ok(tried&&net);
  assert.equal(stats.interceptions,1);
  assert.ok(stats.ice>=3&&stats.score>=3);
  assert.ok(houses.filter(h=>h.type==='ice').every(h=>h.hit&&h.crack<h.hit));
  const other=ruta();
  other.hold('pepper');other.turbo();other.fire();other.turbo();
  assert.ok(other.current.hot&&!other.current.held);
  assert.equal(other.stats.turbos,1);
  other.step(.8,.8);assert.equal(other.stats.points,200);
  other.step(2.2,3);assert.equal(other.current.hot,false);
  other.step(8,11);other.turbo();assert.equal(other.stats.turbos,2)
});

test('Siesta, panettone y estrella desbloquean a Jaume y se puede repetir sin arrastrar el estado',()=>{
  const game=navidad({});
  assert.equal(game.secret(),false);
  for(let i=1;i<450;i++){
    game.step(.1,i/10);
    assert.equal(game.secret(301,503),false);
    if(!game.stats.panettone)game.secret(84,190)
  }
  assert.equal(game.stats.taps,5);
  assert.ok(game.stats.panettone&&game.stats.score>0);
  game.step(.1,46);game.fire();
  assert.ok(game.step(.1,47.6));
  assert.equal(game.stats.shots,1);
  assert.match(game.result()[0],/Jaume/);
  const retry=navidad({});
  retry.step(.1,53);
  assert.equal(retry.stats.score,0);
  assert.match(retry.result()[0],/turbulencias/)
});

test('Navidad cuenta una pizza distinta del pedido sin premiar la racha y permite reintentar la estrella',()=>{
  const game=navidad({});
  for(let i=1;i<=450;i++){
    game.step(.1,i/10);
    if(game.ready&&game.order&&game.stats.score===0){
      game.fire(game.order==='basil'?'pepper':'basil')
    }
  }
  assert.equal(game.stats.score,1);
  assert.equal(game.stats.perfect,0);
  assert.equal(game.actions,null);
  game.step(.1,45.55);game.fire();
  assert.ok(!game.stats.starWon);
  game.step(.1,46);game.fire();
  assert.ok(game.stats.starWon);
  assert.equal(game.stats.shots,2);
  assert.equal(game.result()[0],'Navidad salvada')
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

import {sesiones,cargar} from '../public/juegos/sesiones.js';
import {guiones,desenlace} from '../public/juegos/guiones.js';
import {reparto,lit,cable,rotate,pizzaiolo,ayer,recorridos,circuito} from '../public/juegos/estrenos.js';

test('Las 17 sesiones se pueden asignar y terminan sin jugar ni consumir el QR',async()=>{
  assert.equal(Object.keys(sesiones).length,17);
  assert.deepEqual(games.slice(4),Object.keys(sesiones));
  for(const id of Object.keys(sesiones)){
    assert.equal(resolveGame('IFJ-OLD',id),id);
    const make=await cargar(id);
    for(const quiet of [true,false]){
      const game=make({},quiet);
      assert.ok(game.hint()&&game.action&&game.duration<=45);
      let done=false;
      for(let i=1;i<=game.duration*30&&!done;i++)done=game.step(1/30,i/30);
      assert.ok(done,id);
      assert.ok(game.result().every(Boolean));
      assert.equal(game.end,game.preview(false),id);
      assert.equal(make({},quiet).score(),'★ 0')
    }
  }
});

test('El corte central separa los dos grupos incluso trazándolo al revés',()=>{
  for(let n=0;n<36;n++){
    const goal=n*Math.PI/18;
    assert.ok(reparto(goal,goal));
    assert.ok(reparto(goal+Math.PI,goal));
    assert.ok(!reparto(goal+Math.PI/2,goal))
  }
});

test('Los nueve balcones conectan y se recuperan al completar cada giro',()=>{
  assert.equal(lit(cable).size,9);
  for(let i=0;i<9;i++){
    const board=cable.slice();
    board[i]=rotate(board[i]);
    assert.ok(lit(board).size<9);
    for(let n=0;n<3;n++)board[i]=rotate(board[i]);
    assert.deepEqual(board,cable)
  }
});

test('Cine mudo permite corregir las tres máquinas tras una toma fallida',t=>{
  for(const [i,keys] of ['12','1','2'].entries()){
    const rng=t.mock.method(Math,'random',()=>i/3);
    const game=pizzaiolo({});
    rng.mock.restore();
    game.fire();assert.equal(game.step(.1,2.2),false);
    for(const k of keys)game.key(k);
    game.fire();
    assert.ok(game.step(.1,4.4));
    assert.equal(game.score(),'★ 1')
  }
});

test('El eco reproduce el ritmo anterior y la salsa no se duplica',()=>{
  const game=ayer({});
  game.step(.1,3);game.fire();
  game.step(.1,13);game.fire();
  assert.equal(game.score(),'★ 1');
  game.step(.1,15);game.fire();game.fire();
  game.step(.1,27);game.fire();
  assert.equal(game.score(),'★ 3')
});

test('Los tres circuitos del belén parten de soluciones completas y diferentes',()=>{
  const keys=new Set();
  for(const path of recorridos){
    const board=circuito(path);
    keys.add(board.join(','));
    assert.equal(lit(board).size,9);
    assert.equal(new Set(path).size,9);
    for(const [i,n] of board.entries()){
      const changed=board.slice();
      changed[i]=rotate(n);
      assert.ok(lit(changed).size<9)
    }
  }
  assert.equal(keys.size,3)
});

test('Cada protagonista tiene dos postales y un resultado alcanzable con los controles de juego',async t=>{
  t.mock.method(Math,'random',()=>0);
  const names=new Set(),ranks=new Set();
  const turns={
    maledizione(g,tick){
      for(let i=0;i<3;i++){tick(i*2.51);for(const n of '126')g.key(n)}
    },
    vesuvio(g,tick){
      g.key('3');for(let i=1;i<=12*30;i++)tick(i/30)
    },
    premio(g,tick){
      let t=0;
      for(const force of [.4,.7,.32,.52]){
        g.fire();tick(t+=force*1.45);g.fire();tick(t+=.73)
      }
    },
    jurassic(g,tick){turns.premio(g,tick)},
    golpe(g,tick){tick(2);g.fire();tick(3.57);g.fire();tick(6.6);g.key('2')},
    amore(g,tick){
      for(const [i,y] of [300,380].entries()){
        g.touch('down',320,y);g.touch('up',320,y);tick(1.2*(i+1))
      }
    },
    houston(g,tick){
      tick(38);
      for(let n=1;n<180;n++){if(n===110)g.fire();tick(38+n*.01)}
    },
    encierro(g,tick){
      g.key('2');for(let n=1;n<=10;n++)tick(3.3*n)
    },
    porcion(g){
      for(const angle of [.35,1.48,2.61]){
        g.touch('down',195+120*Math.cos(angle),358+120*Math.sin(angle));g.fire()
      }
    },
    ayer(g,tick){for(const t of [3,15,27]){tick(t);g.fire()}},
    radio(g,tick){for(let i=0;i<12;i++){tick((8+i*4)*.234);g.key('1')}},
    sombra(g){for(const n of '312')g.key(n)},
    juicio(g,tick){for(let i=1;i<=3;i++){g.key('2');tick(2*i)}},
    belen(g){for(const n of '23456')for(let i=0;i<3;i++)g.key(n)},
    fantasma(g,tick){for(let i=1;i<=3;i++){tick(i*2.28);g.key(String(i))}},
    mantel(g,tick){g.fire();tick(Math.PI/3);g.fire();tick(2*Math.PI/2.15);g.fire()},
    pizzaiolo(g,tick){g.key('1');g.key('2');g.fire();tick(2.2)}
  };
  assert.deepEqual(Object.keys(turns),Object.keys(sesiones));
  for(const id of Object.keys(sesiones)){
    const game=(await cargar(id))({},true);
    let elapsed=0;
    turns[id](game,time=>{game.step(time-elapsed,time);elapsed=time});
    const {nombre,rango,frase}=desenlace(id,guiones[id][1]);
    names.add(nombre);ranks.add(rango);ranks.add(desenlace(id,0).rango);
    assert.equal(game.end,frase,id+' '+game.score());
    assert.equal(game.result()[0],rango);
    assert.notEqual(game.preview(false),game.preview(true));
    assert.equal(game.preview(true),frase)
  }
  assert.equal(names.size,17);assert.equal(ranks.size,34)
});

import {generos} from '../public/juegos/cartelera.js';
import {elenco,protagonistas,retrato} from '../public/juegos/elenco.js';
import {escena,portadaSVG} from '../public/juegos/escenas.js';
import {animar} from '../public/juegos/vector.js';
import {acentos} from '../public/juegos/acentos.js';

test('La sala conserva los protagonistas aunque se reordene la selección',()=>{
  assert.deepEqual(Object.keys(generos),games);
  assert.deepEqual(Object.keys(protagonistas).sort(),[...games].sort());
  assert.equal(Object.keys(elenco).length,21);
  for(const id of games){
    const ficha=protagonistas[id];
    assert.equal(ficha.juego,id);
    assert.equal(elenco[ficha.id],ficha);
    assert.ok(ficha.rol&&ficha.frase&&ficha.nombre);
    if(guiones[id])assert.equal(ficha.nombre,guiones[id][0])
  }
  assert.equal(elenco.lola.juego,'premio');
  assert.equal(elenco.ciro.juego,'vicolo')
});

test('21 retratos autónomos y 21 escenarios SVG con movimiento cancelable',t=>{
  const previous=globalThis.document;
  t.after(()=>{if(previous===undefined)delete globalThis.document;else globalThis.document=previous});
  const running=new Set(),ids=new Set(),portraitShapes=new Set(),scenes=new Set();
  globalThis.document={
    createElementNS(ns,tag){
      assert.equal(ns,'http://www.w3.org/2000/svg');
      assert.ok(['svg','g','defs','stop','linearGradient','radialGradient','path','ellipse','line','rect','text'].includes(tag),tag);
      return {
        tag,attrs:{},children:[],
        setAttribute(k,v){
          assert.doesNotMatch(String(v),/NaN|Infinity|undefined/);
          if(k==='id'){assert.ok(!ids.has(v));ids.add(v)}
          this.attrs[k]=v
        },
        removeAttribute(k){delete this.attrs[k]},
        append(n){this.children.push(n)},
        animate(keys,opts){
          assert.ok(opts.duration>0&&keys.length>=2);
          running.add(this);
          return {cancel:()=>running.delete(this)}
        }
      }
    }
  };
  for(const id of games){
    const p=protagonistas[id],face=retrato(p.id);
    assert.equal(face.attrs['aria-label'],p.nombre);
    assert.equal(face.attrs.viewBox,'-112 -112 224 224');
    assert.doesNotMatch(JSON.stringify(face),/data-escena/);
    portraitShapes.add(JSON.stringify(face.children));
    const svg=portadaSVG(id);
    assert.equal(svg.attrs.viewBox,'0 0 360 252');
    assert.equal(svg.attrs['data-escena'],id);
    scenes.add(JSON.stringify(svg.children));
    assert.equal(running.size,0);
    animar(svg,true);
    assert.ok(running.size>=2,id);
    animar(svg,false);
    assert.equal(running.size,0)
  }
  assert.equal(scenes.size,games.length);
  assert.equal(portraitShapes.size,games.length);
  assert.throws(()=>retrato('constructor'),RangeError)
});

test('El reloj de la partida mueve las 21 escenas sin depender de imágenes ni del DOM',()=>{
  function strokes(id,t){
    const ops=[];
    const paint=(name,...args)=>ops.push([name,...args.filter(v=>typeof v!=='object')]);
    const gradient={addColorStop(){}};
    const c=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{get(o,k){return o[k]||((...args)=>paint(k,...args))}});
    const g={c,place(x,y,s,fn,r){paint('place',x,y,s,r);fn()}};
    for(const k of ['box','oval','path','line','star','text','ingredient','pizza','face','ticket'])g[k]=(...args)=>paint(k,...args);
    escena(g,id,t);
    return JSON.stringify(ops)
  }
  for(const id of games){
    assert.equal(strokes(id,0),strokes(id,0),id);
    assert.notEqual(strokes(id,.27),strokes(id,1.52),id)
  }
});

test('Cada estreno tiene una frase musical propia y Radio Forno coincide con los instrumentos',()=>{
  assert.deepEqual(Object.keys(acentos),Object.keys(sesiones));
  const scores=new Set();
  for(const [color,speed,notes] of Object.values(acentos)){
    assert.match(color,/^#[a-f0-9]{6}$/i);
    assert.ok(speed>0&&speed<.5);
    assert.equal(notes.length,16);
    scores.add(notes.join(','))
  }
  assert.equal(scores.size,17);assert.equal(acentos.radio[1],.234)
});
