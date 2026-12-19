import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {recetas} from '../asia/site/cocina.js';
import {invitado,pistas,puestos,acceso,encendidos,normalizar,premio,visible,calor,wok,fuegos,melodia,piezas,girar,hueco,bento,cajas,rio} from '../asia/site/festival-reglas.js';
import {sobre,esPina} from '../asia/site/album.js';
import {scope,festival} from '../asia/site/festival.js';
import {postal,amigo,cromo,desfile,gameScene,street,taza,bocadito} from '../asia/site/fiesta-arte.js';
import {cenas,recuerdo,simbolos} from '../asia/site/banquete.js';
import {etapasCompletas,progress} from '../asia/site/escuela.js';
import {platos} from '../asia/site/vajilla.js';
const r=id=>recetas.find(x=>x.id===id);
const win=(s,...ids)=>ids.reduce(premio,s);

test('Dos recompensas independientes, orden libre, enlaces protegidos y datos dañados',()=>{
  const s=normalizar({luces:['rio','rio','x',1],cromos:'gato'});
  assert.deepEqual(s,{luces:[],cromos:[]});
  assert.equal(recetas.filter(r=>visible(s,r)).length,22);
  assert.equal(acceso(s,'rio'),false);
  assert.ok([null,undefined,'toString','__proto__','abc',''].every(id=>!acceso(s,id)));
  assert.deepEqual(win(s,'rio','nota'),s);
  const a=win(s,'bento','bento','wok');
  assert.equal(encendidos(a),2);
  assert.ok(!acceso(a,'rio'));
  const b=win(a,'te');
  assert.equal(acceso(b,'rio'),true);
  assert.equal(visible(b,r('luna')),false);
  const d=win(b,'rio','rio');
  assert.equal(visible(d,r('luna')),true);
  assert.equal(visible(d,r('pina')),false);
  const album=win(s,...pistas,'gato');
  assert.equal(visible(album,r('pina')),true);
  assert.equal(visible(album,r('luna')),false);
  assert.equal(visible(win(d,...pistas),r('pina')),true);
  assert.deepEqual(normalizar(JSON.parse(JSON.stringify(d))),d);
  assert.equal(encendidos(s),0);
  assert.ok(esPina('  PIÑA  ')&&esPina('pina')&&esPina('pin\u0303a'));
  assert.ok(!esPina('piñata'));
});
test('Las viñetas usan símbolos disponibles en Asia y la versión inicial mantiene oculto el río',()=>{
  const gate=readFileSync(new URL('../public/rincones/portal-asia.svg',import.meta.url),'utf8');
  const chunks=[festival(),street([true,true,true]),desfile(),...puestos.map(amigo),...pistas.map(cromo),...['wok','te','rio'].map(gameScene),
    ...[0,1,2,3].map(i=>taza(i)),...Array.from('ABCDE',bocadito)];
  for(const piece of chunks){
    assert.doesNotMatch(piece,/undefined|NaN|Infinity|<script/);
    for(const [,id] of piece.matchAll(/<use href="#([^"]+)"/g))assert.ok(gate.includes('id="'+id+'"'),id);
  }
  assert.doesNotMatch(festival(),/href="#juego\/rio"/);
  for(const id of puestos)assert.ok(festival().includes('#juego/'+id));
});
test('El wok resuelve los límites que se ven y los 32 resultados de cinco lanzamientos',()=>{
  for(let i=0;i<5;i++){
    const ms=1650-i*115;
    assert.equal(calor(0,i),0);
    assert.equal(calor(ms/2,i),50);
    assert.equal(calor(ms,i),100);
    assert.equal(calor(ms*2,i),0);
    assert.ok(Array.from({length:6},(_,n)=>n).some(n=>fuegos[i]-n*2>=0&&(fuegos[i]-n*2)%3===0));
  }
  for(let mask=0;mask<32;mask++){
    const w=wok();let hits=0;
    assert.equal(w.lanzar(NaN),null);
    for(let i=0;i<5;i++){
      const ok=!!(mask&(1<<i));
      if(ok)hits++;
      const x=w.lanzar(ok?(i%2?36:64):(i%2?35.9:64.1));
      assert.deepEqual(x,{bien:ok,lanzados:i+1,fin:i===4,aciertos:hits,gana:hits>=3});
    }
    assert.equal(w.lanzar(50),null);
  }
});
test('La tetera conserva la secuencia al fallar, reiniciar y añadir una nota',()=>{
  for(const rng of [()=>0,()=>.9999,Math.random]){
    const t=melodia(rng);
    assert.equal(t.tocar(4),null);
    for(let round=3;round<=5;round++){
      const seq=t.ver();
      assert.equal(seq.length,round);
      assert.ok(seq.every((v,i)=>v>=0&&v<4&&v!==seq[i-1]));
      t.tocar(seq[0]);t.reiniciar();
      assert.equal(t.tocar((seq[0]+1)%4).bien,false);
      assert.deepEqual(t.ver(),seq);
      const result=seq.map(t.tocar);
      assert.ok(result.every(x=>x.bien));
      assert.ok(result.at(-1).completa);
      assert.equal(result.at(-1).fin,round===5);
      assert.deepEqual(t.ver().slice(0,round),seq);
    }
    assert.equal(t.tocar(0),null);
  }
});
test('Cada caja tiene solución. Girar conserva las piezas y las pistas respetan el tablero',()=>{
  for(const [n] of cajas.entries()){
    const b=bento(n);
    for(const [id,p] of Object.entries(piezas(n))){
      assert.deepEqual(girar(girar(girar(girar(p)))),p);
      assert.equal(hueco(b.tabla,p,16),null);
      assert.equal(b.poner(id,-1),false);
    }
    assert.equal(b.poner('constructor',2),false);
    let contador=0;
    while(!b.completa()){
      const {id,pos,forma,celdas}=b.pista();
      b.formas[id]=forma;
      assert.deepEqual(hueco(b.tabla,forma,pos),celdas);
      assert.ok(b.poner(id,pos));
      assert.equal(b.poner(id,pos),false);
      assert.equal(hueco(b.tabla,forma,pos),null);
      if(++contador>5)assert.fail('Pista que no avanza');
    }
    assert.equal(contador,Object.keys(b.formas).length);
    assert.equal(b.pista(),undefined);
    b.quitar('A');assert.equal(b.completa(),false);assert.equal(b.pista().id,'A');
  }
});
test('En una posición sin salida se puede deshacer y continuar',()=>{
  const b=bento(0);
  assert.ok(b.poner('C',5));
  assert.equal(b.pista(),undefined);
  b.quitar('C');assert.ok(b.pista());
});
test('Doce olas. Nunca se superponen los objetos, las vidas y los aciertos se consumen una sola vez',()=>{
  for(const stars of [0,6,7,12]){
    const barco=rio();
    assert.equal(barco.atrapar(-1),null);
    let res;
    for(let n=0;n<12;n++){
      const {luz,tinta}=barco.actual();
      assert.notEqual(luz,tinta);
      assert.equal(tinta===-1,n<2);
      res=barco.atrapar(n<stars?luz:[0,1,2].find(x=>x!==luz&&x!==tinta));
      assert.equal(res.fin,n===11);
    }
    assert.equal(res.gana,stars>=7);
    assert.equal(res.puntos,stars);
    assert.equal(barco.atrapar(0),null);
  }
  const b=rio(()=>.99);
  let res;
  for(let i=0;i<5;i++)res=b.atrapar(i<2?b.actual().luz:b.actual().tinta);
  assert.ok(res.fin&&!res.gana&&res.vidas===0);
  assert.equal(b.atrapar(2),null);
});


test('La pausa detiene el reloj, las notas y el teclado. Salir cancela las tareas',()=>{
  const index={open:false};
  const document={hidden:false,getElementById:()=>index};
  let frame,id=0,ms=0,notes=0,keys=0;
  const view={document,requestAnimationFrame:fn=>{assert.ok(!frame);frame=fn;return ++id},
    cancelAnimationFrame:n=>{if(n===id)frame=null}};
  const tick=t=>{const f=frame;frame=null;f(t)};
  const root=new EventTarget();
  const key=()=>root.dispatchEvent(new Event('keydown'));
  const run=scope({matches:true},view);
  run.listen(root,'keydown',()=>keys++);
  run.after(100,()=>notes++);
  run.clock(t=>{ms=t});
  tick(0);tick(50);key();
  index.open=true;tick(350);key();
  index.open=false;document.hidden=true;tick(750);key();
  assert.deepEqual([ms,notes,keys],[50,0,1]);
  document.hidden=false;tick(800);
  assert.deepEqual([ms,notes],[100,1]);
  run.stop();run.after(50,()=>notes++);
  tick(850);
  assert.deepEqual([ms,notes,frame],[100,2,null]);
  run.after(10,()=>assert.fail('Temporizador tras salir'));
  run.close();key();
  assert.deepEqual([keys,frame],[1,null]);
});
test('El banquete se abre en ambos órdenes y las estrellas se ganan por etapas enteras',()=>{
  for(const [a,b] of [[pistas,[...puestos,'rio']],[[...puestos,'rio'],pistas]]){
    const first=win(normalizar(),...a);
    assert.ok(!invitado(first));
    assert.doesNotMatch(sobre(first),/#banquete/);
    const full=win(first,...b);
    assert.ok(invitado(full));
    assert.match(sobre(full),/#banquete/);
  }
  const p=progress({});
  const lights=()=>etapasCompletas(p.done).filter(Boolean).length;
  for(let n=0;n<96;n++){
    assert.equal(lights(),Math.floor(n/12));
    p.score(Math.floor(n/4)+'-'+n%4,true);
  }
  assert.equal(lights(),8);
  assert.ok(cenas.length===3);
  const gate=readFileSync(new URL('../public/rincones/portal-asia.svg',import.meta.url),'utf8');
  for(const id of simbolos)assert.ok(gate.includes('id="'+id+'"'));
  for(const menu of cenas){
    const art=menu.map(id=>platos[r(id).art]);
    const src=recuerdo(postal(art,etapasCompletas(p.done)),'');
    assert.match(src,/width="1920" height="1440"/);
    assert.equal((src.match(/class="medal"/g)||[]).length,8);
    assert.equal((src.match(/class="course"/g)||[]).length,3);
    assert.doesNotMatch(src,/NaN|undefined|<script|href="http/);
    for(const [,id] of src.matchAll(/<use href="#([^"]+)"/g))assert.ok(simbolos.includes(id),id);
  }
});
