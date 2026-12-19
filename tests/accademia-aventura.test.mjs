import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {byId} from '../public/bottega/biblioteca-data.js';
import {films,filmArt,passage} from '../public/bottega/accademia-cine.js';
import {clues,newPhrase,singer,names,maestro,loft} from '../public/bottega/accademia-taller.js';
import {halls,hallStories} from '../public/bottega/accademia-campus.js';
import {drawFilm,musicRounds,filmCount,catalog,restore,streak,localDay,questionId,attempt,finish,tick,xpPerLesson,rank,sealCount} from '../public/bottega/accademia-rules.js';
import {landscape,geometry,professor,medallion} from '../public/bottega/accademia-art.js';

const load=file=>JSON.parse(readFileSync(new URL('../public/bottega/accademia-content/'+file+'.json',import.meta.url)));
const manifest=load('manifest'), lessons=catalog(manifest);
const worlds=manifest.worlds.map(w=>load('worlds/'+w.id)), bank=worlds.flat();
const byQuestion=new Map(bank.map(q=>[q.id,q]));
const forLesson=l=>l.questions??Array.from({length:10},(_,i)=>byQuestion.get(questionId(l,i)));
const normalized=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\d−,]+/gu,' ').trim();
const count=(rows,field,target)=>rows.filter(r=>r[field]===target).length;
const close=(a,b)=>Math.abs(a-b)<1e-8;

test('Diez mundos y 50 capítulos conectados con su historia y sus 300 misiones',()=>{
  assert.equal(manifest.version,2);
  assert.equal(lessons.length,305);
  assert.equal(new Set(lessons.map(l=>l.id)).size,305);
  assert.equal(lessons.slice(0,5).flatMap(forLesson).length,15);
  assert.equal(worlds.length,10);
  for(const [w,world] of manifest.worlds.entries()){
    assert.equal(world.chapters.length,5);
    assert.ok(world.title&&world.seal&&world.intro&&world.ending);
    const book=worlds[w];
    assert.equal(book.length,300);
    assert.deepEqual([0,1,2].map(n=>count(book,'correctIndex',n)),[100,100,100]);
    // Las tres preguntas del modo visita se extraen de las primeras misiones.
    const demo=book.slice(0,30);
    assert.ok(demo.some(q=>q.family==='concept')&&demo.some(q=>q.formula)&&demo.some(q=>q.family==='diagnosis'&&q.data));
    for(const [j,ch] of world.chapters.entries()){
      assert.equal(ch.missions.length,6);
      assert.ok(ch.title&&ch.scene&&ch.resolution);
      for(const [m,mission] of ch.missions.entries()){
        assert.equal(mission.exam,m===5);
        const lesson=lessons[5+30*w+6*j+m],qs=forLesson(lesson);
        assert.equal(lesson.id,mission.id);
        assert.equal(lesson.required,m===5?9:8);
        assert.equal(qs.length,10);
        assert.equal(qs.at(-1).skill==='desenlace',mission.exam);
        assert.ok(new Set(qs.map(q=>q.family)).size>=3);
        for(const [i,q] of qs.entries()){
          assert.equal(q.worldId,world.id);
          assert.equal(q.chapterId,ch.id);
          assert.equal(q.missionId,lesson.id);
          assert.equal(q.id,questionId(lesson,i));
          assert.ok(!i||qs[i-1].skill!==q.skill);
          assert.ok(!i||!q.data||!qs[i-1].data);
        }
      }
    }
  }
});

test('3.000 preguntas únicas, con objetivos, fuentes, opciones, explicación y cuotas',()=>{
  assert.equal(bank.length,3000);
  assert.equal(byQuestion.size,3000);
  assert.equal(new Set(bank.map(q=>q.objectiveId)).size,3000);
  const old=lessons.slice(0,5).flatMap(forLesson);
  assert.equal(new Set(old.concat(bank).map(q=>normalized(q.question))).size,3015);
  assert.deepEqual([1,2,3,4].map(i=>count(bank,'difficulty',i)),[600,950,950,500]);
  assert.deepEqual(['concept','application','calculation','diagnosis','decision'].map(i=>count(bank,'family',i)),[600,750,600,600,450]);
  assert.equal(count(bank,'skill','registrar'),250);
  assert.equal(count(bank,'skill','desenlace'),50);
  for(const q of bank){
    assert.equal(q.type,'multiple_choice');
    assert.match(q.id,/^AC-W\d{2}-C0[1-5]-M0[1-6]-Q\d{2}$/);
    assert.ok(q.question.includes('¿')&&q.question.includes('?')&&q.explanation.trim().length>5,q.id);
    assert.equal(q.options.length,3);
    assert.equal(new Set(q.options.map(normalized)).size,3,q.id);
    assert.ok(q.options.every(s=>s.trim().length));
    assert.ok(Number.isInteger(q.correctIndex)&&q.options[q.correctIndex]);
    assert.ok(['draft','reviewed','approved'].includes(q.reviewStatus));
    assert.ok(q.sourceRefs.length);
    for(const ref of q.sourceRefs){
      assert.ok(byId.has(ref)||/^(CAL|MET|EXP|PLAN|ENC-\d{3}|MED-\d{3}|FIN-\d\d)$/.test(ref),q.id+' '+ref);
    }
  }
});

// Segundo cálculo independiente del lector de expresiones de Python.
const number=s=>Number(s.replace(',','.').replace('−','-'));
function compute(formula){
  const tokens=formula.match(/\d+(?:,\d+)?|[+×÷−()]/g);
  assert.equal(tokens.join(''),formula);
  let i=0;
  function atom(){
    if(tokens[i]!=='(')return number(tokens[i++]);
    i++;const value=sum();assert.equal(tokens[i++],')');return value;
  }
  function product(){
    let v=atom();
    while(['×','÷'].includes(tokens[i]))v=tokens[i++]==='×'?v*atom():v/atom();
    return v;
  }
  function sum(){
    let v=product();
    while(['+','−'].includes(tokens[i]))v=tokens[i++]==='+'?v+product():v-product();
    return v;
  }
  const v=sum();assert.equal(i,tokens.length);return v;
}
test('Las 600 fórmulas producen exactamente una opción numérica correcta',()=>{
  const questions=bank.filter(q=>q.family==='calculation');
  assert.equal(questions.length,600);
  assert.equal(count(questions,'skill','encargo'),100);
  for(const q of questions){
    const value=compute(q.formula);
    const matches=q.options.filter(t=>close(number(t.split(' ')[0]),value));
    assert.deepEqual(matches,[q.options[q.correctIndex]],q.id);
    assert.ok(q.explanation.includes(q.formula));
  }
});

// Resolver la tabla visible sin leer la respuesta ni los datos originales del generador.
function resolveTable(q){
  const values=q.question.replaceAll('×10⁻⁴','').match(/\d+(?:,\d+)?/g)?.map(number)??[];
  const [a,b,c]=values;
  const rows=q.data.rows.map(([name,...nums])=>({name,v:nums.map(number)}));
  const select=pred=>rows.filter(r=>pred(...r.v));
  const best=(candidates,fn)=>{
    const score=r=>fn(...r.v);
    const goal=Math.min(...candidates.map(score));
    return candidates.filter(r=>close(score(r),goal));
  };
  const above=(x,y)=>x>y&&!close(x,y);
  const below=(x,y)=>above(y,x);
  const inside=(x,low,high)=>!below(x,low)&&!above(x,high);
  switch(q.skill){
    case 'exceso':return select((...t)=>Math.max(...t)>a);
    case 'tendencia':return select((x,y,z)=>x>y&&y>z);
    case 'salto-aislado':return select((x,y,z)=>x===z&&y>x);
    case 'repetibilidad':return best(rows,(...t)=>Math.min(...t)-Math.max(...t));
    case 'fuera-banda':return select((...t)=>Math.min(...t)<a&&Math.max(...t)>b);
    case 'deriva':return select((...t)=>Math.max(...t)<a);
    case 'cambio-signo':return select((x,y,z)=>x<a&&y>a&&z<a);
    case 'promedio-oculto':return select((x,y,z)=>close((x+y+z)/3,a)&&![x,y,z].includes(a));
    case 'maximos':return select((x,y)=>x<=a&&y<=b);
    case 'minimo-coste':return best(select(x=>x>=a),(_,y)=>y);
    case 'par-exacto':return select((x,y)=>x===a&&y>b);
    case 'minimos':return select((x,y)=>x>=a&&y>b);
    case 'objetivo-cercano':return best(select((_,y)=>y<=a),x=>Math.abs(x-b));
    case 'cruce':return select((x,y)=>x<a&&y>b);
    case 'consistencia':return best(select((x,y)=>close((x+y)/2,a)),(x,y)=>Math.abs(x-y));
    case 'robustez':return select((...t)=>t.every(v=>inside(v-a,b,c)&&inside(v+a,b,c)));
    case 'acercamiento':return select((x,y)=>close((x-a)/2,y-a)&&x!==a);
    case 'doble-condicion':return select((x,y)=>y>a&&!above(y-x,b));
    case 'descenso':return select((x,y)=>!below(x-y,a)&&y>=b);
    default:assert.fail(q.skill);
  }
}
test('Cada una de las 650 tablas admite una única solución con el criterio de su enunciado',()=>{
  const questions=bank.filter(q=>q.data);
  assert.equal(questions.length,650);
  for(const q of questions){
    const {rows,columns}=q.data;
    assert.equal(rows.length,3);
    assert.ok(rows.every(r=>r.length===columns.length));
    assert.deepEqual(new Set(rows.map(r=>r[0])),new Set(q.options));
    const matches=resolveTable(q).map(r=>r.name);
    assert.deepEqual(matches,[q.options[q.correctIndex]],q.id+' '+q.question);
  }
});

test('Recorrer las 305 paradas, restaurar la partida y repasar sin duplicar experiencia',()=>{
  let state=restore(lessons,null,null);
  for(const [index,l] of lessons.entries()){
    const qs=forLesson(l),picks=qs.map(q=>q.correctIndex);
    assert.equal(rank(state)==='Maestro del Forno',false);
    assert.equal(state.done.length,index);
    state.arrival=null;
    const r=attempt(l,qs,picks);
    assert.ok(r.finished&&r.pass&&!r.invalid);
    assert.equal(finish(state,lessons,index+1,r),false);
    assert.equal(finish(state,lessons,index,r,'2026-03-01'),true);
    assert.equal(finish(state,lessons,index,r,'2026-03-01'),false);
    state=restore(lessons,JSON.parse(JSON.stringify(state)),null);
    assert.equal(state.arrival,lessons[index+1]?.world===l.world?null:l.world+1);
    assert.equal(state.perfect.length,index+1)
  }
  assert.equal(state.done.length*xpPerLesson,9150);
  assert.equal(sealCount(state),10);
  assert.equal(rank(state),'Maestro del Forno');
  assert.deepEqual(state.days,['2026-03-01']);
});

test('Cada posible nota permite avanzar. Solo quedan en la cola los fallos sin resolver',()=>{
  for(const i of [0,5,10,34,304]){
    const lesson=lessons[i],qs=forLesson(lesson);
    for(let n=0;n<=qs.length;n++){
      const before=lessons.slice(0,i).map(l=>l.id);
      const initial=restore(lessons,{version:2,done:before},null);
      const picks=qs.map((q,j)=>j<n?q.correctIndex:(q.correctIndex+1)%q.options.length);
      const r=attempt(lesson,qs,picks);
      assert.equal(r.finished,true);
      assert.equal(r.pass,n>=lesson.required);
      assert.equal(r.perfect,n===qs.length);
      assert.equal(r.score,n);
      qs.forEach((q,j)=>tick(initial,q.id,picks[j]===q.correctIndex));
      assert.ok(finish(initial,lessons,i,r));
      const state=restore(lessons,JSON.parse(JSON.stringify(initial)),null);
      assert.equal(state.done.length,i+1);
      assert.deepEqual(state.errors,qs.slice(n).map(q=>q.id));
      assert.equal(state.perfect.includes(lesson.id),n===qs.length);
      assert.equal(state.arrival,i===34?2:i===304?11:null);
      for(const q of qs.slice(n)){
        tick(state,q.id,false);
        assert.equal(new Set(state.errors).size,qs.length-n);
      }
      for(const q of qs.slice(n))tick(state,q.id,true);
      assert.deepEqual(state.errors,[]);
      assert.equal(state.done.length,i+1);
      assert.equal(finish(state,lessons,i,r),false);
      assert.ok(attempt(lesson,qs,picks.concat(0)).invalid);
    }
  }
});

test('El intento anterior conserva aciertos y preguntas pendientes al migrar una ronda de corrección',()=>{
  const lesson=lessons[5],qs=forLesson(lesson),picks=qs.map(q=>q.correctIndex);
  picks[0]=(picks[0]+1)%3;picks[1]=(picks[1]+1)%3;
  const state=restore(lessons,{version:2,done:lessons.slice(0,5).map(l=>l.id),
    run:{id:lesson.id,picks:picks.concat(qs[0].correctIndex)},errors:[qs[1].id]},null);
  const result=attempt(lesson,qs,state.run.picks);
  assert.ok(result.finished&&!result.perfect);
  assert.equal(result.score,8);
  assert.ok(finish(state,lessons,5,result));
  assert.deepEqual(state.errors,[qs[1].id]);
});

test('Veinte escenas por ciclo sin repetirse, incluso recargando entre lecciones',()=>{
  assert.equal(filmCount,20);
  let state=restore(lessons),previous;
  for(let cycle=0;cycle<4;cycle++){
    const seen=new Set();
    for(let i=0;i<filmCount;i++){
      const id=drawFilm(state,()=>cycle%2?0:.999);
      assert.notEqual(id,previous);
      assert.ok(!seen.has(id));
      seen.add(id);previous=id;
      state=restore(lessons,JSON.parse(JSON.stringify(state)));
    }
    assert.equal(state.films.length,20);
  }
});

test('Migración del prólogo y reanudación, racha en fecha local, descartes de datos corruptos',()=>{
  const days=['2026-03-28','2026-03-29','2026-03-30'],done=lessons.slice(0,5).map(l=>l.id);
  const old={done,days}, id=bank[0].id;
  const state=restore(lessons,null,old);
  assert.equal(state.done.length,5);
  assert.equal(rank(state),'Ayudante');
  assert.equal(streak(days,new Date(2026,2,31)),3);
  assert.equal(streak(days,new Date(2026,3,1)),0);
  assert.equal(localDay(new Date(2026,0,1,0,2)),'2026-01-01');
  tick(state,id,false);tick(state,id,false);
  state.marks=[id,id,bank.at(-1).id,'bad'];
  state.run={id:lessons[5].id,picks:[2,0]};
  const restored=restore(lessons,state,old);
  assert.deepEqual(restored.errors,[id]);
  assert.deepEqual(restored.marks,[id]);
  assert.deepEqual(restored.run,state.run);
  assert.deepEqual(restored.days,days);
  tick(restored,id,true);
  assert.equal(restored.errors.length,0);
  assert.equal(restore(lessons,{...state,run:{...state.run,picks:[-1]}},null).run,null);
  assert.equal(restore(lessons,{version:2,done:['tradizione','tempo']},{}).done.length,1);
  assert.equal(restore(lessons,{version:2,done:7},{done:{}}).done.length,0);
});

test('Mapas para dos anchos y once destinos con hitos propios y sin coordenadas inválidas',()=>{
  for(const small of [true,false]){
    const renders=new Set();
    for(let w=0;w<=10;w++){
      const layout=geometry(small,w?6:5,w);
      assert.equal(layout.coords.length,w?6:5);
      assert.ok(layout.coords.every(([x,y])=>x>0&&x<layout.w&&y>0&&y<layout.h));
      const [x,y]=clues[w][small?4:3];
      assert.ok(x>0&&x<layout.w&&y>0&&y<layout.h);
      assert.ok(layout.coords.every(([cx,cy])=>Math.hypot(x-cx,y-cy)>70),'Objeto del mapa '+w);
      const scene=landscape(layout,w,3,1);
      assert.doesNotMatch(scene+professor()+medallion(w%10),/NaN|undefined|Infinity/);
      assert.match(scene,/id="atlas-sky"/);
      renders.add(scene);
    }
    assert.equal(renders.size,11);
  }
});

test('Las veinte películas y las once llegadas funcionan también con movimiento reducido',()=>{
  assert.equal(films.length,filmCount);
  assert.equal(new Set(films.map(f=>f[0])).size,filmCount);
  const pictures=new Set();
  for(let i=0;i<filmCount+11;i++){
    const render=moving=>i<filmCount?filmArt(i,i%2===0,moving):passage(i-filmCount+1,moving);
    const still=render(false),animation=render(true);
    assert.doesNotMatch(animation+still,/NaN|undefined|Infinity/);
    assert.doesNotMatch(still,/<animate/);
    assert.match(animation,/<animateTransform/);
    assert.equal(animation.match(/<svg /g).length,1);
    for(const [_,values,times,splines] of animation.matchAll(/values="([^"]*)" keyTimes="([^"]*)" calcMode="spline" keySplines="([^"]*)"/g)){
      const fractions=times.split(';').map(Number);
      assert.equal(fractions[0],0);
      assert.equal(fractions.at(-1),1);
      assert.ok(fractions.every((t,k)=>!k||t>fractions[k-1]));
      assert.equal(fractions.length,values.split(';').length);
      assert.equal(fractions.length-1,splines.split(';').length)
    }
    pictures.add(still);
  }
  assert.equal(pictures.size,filmCount+11);
});

test('El campus tiene cinco postales y el mapa conserva los seis destinos jugables',()=>{
  assert.equal(halls.length,5);
  assert.equal(hallStories.length,halls.length);
  assert.ok(new Set(hallStories).size===5);
  const layout=geometry(false,6,10),cards=new Set();
  for(let i=0;i<5;i++){
    const scene=landscape(layout,10,0,i,'test');
    const card=landscape(layout,10,0,i,'test',true);
    assert.match(scene,/stroke-dasharray="7 13"/);
    assert.doesNotMatch(card,/stroke-dasharray="7 13"|NaN|undefined|Infinity/);
    assert.match(scene+card,/post-owl/);
    cards.add(card);
  }
  assert.equal(cards.size,5)
});

test('Un pleno al volver a una parada conserva intactos el intento en curso y la experiencia',()=>{
  const run={id:lessons[1].id,picks:[1]};
  const state=restore(lessons,{version:2,done:[lessons[0].id],run});
  const qs=forLesson(lessons[0]);
  assert.equal(finish(state,lessons,0,attempt(lessons[0],qs,qs.map(q=>q.correctIndex))),false);
  assert.deepEqual(state.run,run);
  assert.deepEqual(state.perfect,[lessons[0].id]);
  assert.equal(state.done.length,1);
  assert.equal(state.arrival,null)
});

test('La orquesta suma una nota por ronda sin vecinos iguales y conserva los hallazgos válidos',()=>{
  assert.equal(musicRounds,5);
  assert.equal(clues.length,11);
  assert.equal(names.length,4);
  assert.doesNotMatch(loft()+maestro(true)+names.map((_,i)=>singer(i)).join(''),/NaN|undefined|Infinity/);
  let phrase=[];
  for(let i=0;i<musicRounds;i++){
    const next=newPhrase(phrase,()=>i%2?.999:0);
    assert.deepEqual(next.slice(0,phrase.length),phrase);
    assert.equal(next.length,i+3);
    assert.ok(next.every((v,j)=>v>=0&&v<4&&v!==next[j-1]));
    phrase=next
  }
  const done=lessons.slice(0,35).map(l=>l.id);
  const state=restore(lessons,{version:2,done,found:[0,1,1,2,3,-1],hat:true,record:4,
    films:[4,21,4,'5'],cycle:[2,4,4],arrival:10});
  assert.deepEqual(state.found,[0,1,2]);
  assert.deepEqual(state.films,[4]);
  assert.deepEqual(state.cycle,[4]);
  assert.equal(state.hat,true);
  assert.equal(state.record,4);
  assert.equal(state.arrival,null)
});
