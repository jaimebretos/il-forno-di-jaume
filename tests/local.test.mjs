import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {localProgress,localScene} from '../workers/local.js';
import {fornoArt} from '../workers/forno-art.js';
import jail from '../workers/jail.js';

const completed=n=>({best:Object.fromEntries(Array.from({length:n},(_,i)=>[i,{turns:30,clean:true,pie:true}])),last:Math.min(n,71)});
const art={...fornoArt(),hero:'<circle/>',cop:'<circle/>',key:'<circle/>',book:'<circle/>'};

test('Un récord anterior reconstruye el local al cargar sin modificar la partida',()=>{
  const data=completed(14);
  data.last=13;
  const snapshot=structuredClone(data);
  const m=localProgress(data);
  assert.equal(m.level,14);
  assert.equal(m.stars,42);
  assert.equal(m.name,'Il Forno di Jaume');
  assert.match(localScene(m,art),/Se traspasa/);
  assert.deepEqual(data,snapshot);
});

test('Hay una recompensa hasta la última sala y una elección cada tres salas de Alta cocina',()=>{
  for(let n=14;n<=72;n++){
    const m=localProgress(completed(n));
    assert.ok(m.reward(n));
    assert.equal(m.unlocked,Math.max(0,Math.min(10,Math.floor((n-28)/3))));
    assert.equal(m.level,n);
    assert.equal(m.stars,n*3);
    const svg=localScene(m,art);
    assert.doesNotMatch(svg,/undefined|NaN/);
    if(n>14)assert.doesNotMatch(svg,/Se traspasa/);
  }
});

test('Las diez elecciones cambian el dibujo. Las estrellas no se gastan',()=>{
  const data=completed(58);
  const before=localScene(localProgress(data,12),art);
  for(let i=0;i<10;i++){
    data.decor=Array.from({length:10},(_,k)=>Number(k===i));
    const model=localProgress(data,12);
    assert.ok(model.alt(i));
    assert.ok(localScene(model,art)!==before,model.styles[i][0]);
    assert.equal(model.stars,174);
  }
  assert.equal(localProgress({...data,...completed(28)}).alt(9),false);
});

test('El epílogo requiere las 216 estrellas, aunque ya hayas ganado la copa',()=>{
  const data=completed(72);
  data.best[0].pie=false;
  const m=localProgress(data);
  assert.equal(m.stars,215);
  assert.deepEqual(m.prizes.map(([goal])=>goal),[15,30,45,60,90,120,150,180,216]);
  data.best[0].pie=true;
  assert.equal(localProgress(data).stars,216);
});

test('El nombre se pinta mediante texto y el cielo depende de la hora del dispositivo',()=>{
  const data={...completed(28),localName:'<script>test</script>'};
  assert.doesNotMatch(localScene(localProgress(data),art),/<script>/);
  assert.deepEqual([4,8,14,19,23].map(h=>localProgress(data,h).sky),['Noche','Mañana','Mediodía','Atardecer','Noche']);
});

test('El programa servido contiene las funciones del local y conserva el aislamiento del Worker',async()=>{
  const js=await jail.fetch(new Request('https://jail.fornodijaume.com/fuga/game.js'));
  const src=await js.text();
  for(const name of ['createCasa','localProgress','localScene'])assert.ok(src.includes('function '+name+'('));
  assert.doesNotThrow(()=>new Function(src));
  assert.doesNotMatch(src,/\bfetch\(|XMLHttpRequest/);
});

test('El acceso secreto solo se asigna a quattro, con retorno y enlace 404 sin parámetros',()=>{
  const file=path=>readFileSync(new URL('../public/'+path,import.meta.url),'utf8');
  assert.match(file('recoger/pedido.js'),/p\.id==='quattro'/);
  for(const path of ['index.html','404.html']){
    for(const asset of ['caso.css','caso.js'])assert.ok(file(path).includes('/secreto/'+asset));
  }
  assert.match(file('404.html'),/noindex,nofollow/);
  assert.match(file('404.html'),/href="https:\/\/jail\.fornodijaume\.com\/"/);
  assert.doesNotMatch(file('secreto/caso.js'),/location\.|localStorage|fetch\(/);
  for(const svg of ['gato','pina'])assert.ok(file('secreto/'+svg+'.svg').includes('viewBox'));
});
