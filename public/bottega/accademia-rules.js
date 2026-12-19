import {chapters,completedPrefix} from './accademia-data.js';

export const key='ifj_accademia_v2';
export const legacy='ifj_accademia_v1';
export const prologue=chapters.length;
export const xpPerLesson=30;
export const filmCount=20;
export const musicRounds=5;
export const localDay=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
export function streak(days,now=new Date()){
  const dates=new Set(days), d=new Date(now);
  if(!dates.has(localDay(d)))d.setDate(d.getDate()-1);
  let length=0;
  while(dates.has(localDay(d))){length++;d.setDate(d.getDate()-1)}
  return length;
}
export function catalog(manifest){
  const lessons=chapters.map((c,node)=>({
    id:c.id,title:c.name,scene:c.sub,world:0,chapter:0,node,
    questions:c.questions.map(([question,options,correctIndex,explanation],i)=>({
      id:c.id+'-'+i,question,options,correctIndex,explanation
    })),required:3,count:3
  }));
  for(const [w,world] of manifest.worlds.entries()){
    for(const [chapter,ch] of world.chapters.entries()){
      for(const [node,m] of ch.missions.entries()){
        lessons.push({...m,world:w+1,chapter,node,scene:ch.scene,required:m.exam?9:8,count:10})
      }
    }
  }
  return lessons;
}
export const questionId=(l,i)=>l.questions?.[i].id||'AC-'+l.id+'-Q'+String(i+1).padStart(2,'0');
export function restore(lessons,record,old){
  const v=record?.version===2?record:null;
  const previous=Array.isArray(old?.done)?old.done:[];
  let count=completedPrefix(previous);
  if(Array.isArray(v?.done)){
    let n=0;
    while(n<lessons.length&&v.done[n]===lessons[n].id)n++;
    count=Math.max(n,count)
  }
  const done=lessons.slice(0,count).map(l=>l.id);
  const days=[...new Set([old?.days,v?.days].filter(Array.isArray).flat().filter(d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)))].sort();
  const valid=new Set(lessons.slice(0,count+1).flatMap(l=>Array.from({length:l.count},(_,i)=>questionId(l,i))));
  const keep=ids=>Array.isArray(ids)?[...new Set(ids.filter(id=>valid.has(id)))]:[];
  const run=v?.run;
  const unique=(list,valid)=>Array.isArray(list)?[...new Set(list.filter(valid))]:[];
  const unlocked=lessons[Math.min(count,lessons.length-1)].world;
  const films=unique(v?.films,x=>Number.isInteger(x)&&x>=0&&x<filmCount);
  const found=unique(v?.found,x=>Number.isInteger(x)&&x>=0&&x<=unlocked);
  const arrival=count>=prologue&&(count-prologue)%30===0?1+(count-prologue)/30:null;
  const resume=run&&lessons[count]&&run.id===lessons[count].id&&Array.isArray(run.picks)
    &&run.picks.every(p=>Number.isInteger(p)&&p>=0&&p<=2);
  return {version:2,done,days,errors:keep(v?.errors),marks:keep(v?.marks),sound:v?.sound===true,
    // Los intentos antiguos podían llevar correcciones al final. Sus respuestas
    // ya actualizaron errors, por lo que conservamos solo la vuelta inicial.
    run:resume?{id:run.id,picks:run.picks.slice(0,lessons[count].count)}:null,
    perfect:unique(v?.perfect,id=>done.includes(id)),films,cycle:unique(v?.cycle,x=>films.includes(x)),
    cards:unique(v?.cards,i=>Number.isInteger(i)&&i>=0&&i<50&&prologue+6*i<=count),
    found,hat:found.length>0&&v?.hat===true,
    record:found.length&&Number.isInteger(v?.record)&&v.record>=0&&v.record<=musicRounds?v.record:0,
    arrival:v?.arrival===arrival?arrival:null};
}

// Una sola vuelta por sesión. La nota orienta al jugador, pero la ruta nunca
// depende del resultado. La cola de pendientes sobrevive al cambio de misión.
export function attempt(lesson,questions,picks){
  const missed=[];
  const invalid=!questions.length||picks.length>questions.length||
    picks.some((p,i)=>!Number.isInteger(p)||p<0||p>=questions[i].options.length);
  if(!invalid)picks.forEach((p,i)=>{if(p!==questions[i].correctIndex)missed.push(i)});
  const score=invalid?0:picks.length-missed.length;
  const finished=!invalid&&picks.length===questions.length;
  return {score,invalid,finished,pass:finished&&score>=lesson.required,
    perfect:finished&&!missed.length,index:picks.length,missed};
}

// Baraja sin reposición, también entre sesiones. La última película de una
// vuelta no puede ser la primera de la siguiente.
export function drawFilm(state,random=Math.random){
  const last=state.cycle.at(-1);
  if(state.cycle.length===filmCount)state.cycle=[];
  const pool=Array.from({length:filmCount},(_,i)=>i).filter(i=>!state.cycle.includes(i)&&i!==last);
  const id=pool[Math.floor(random()*pool.length)];
  state.cycle.push(id);
  if(!state.films.includes(id))state.films.push(id);
  return id;
}

export function tick(state,id,ok){
  state.errors=state.errors.filter(x=>x!==id);
  if(!ok)state.errors.push(id)
}
export function finish(state,lessons,index,result,today=localDay()){
  const lesson=lessons[index];
  if(!lesson||result.invalid||!result.finished||index>state.done.length)return false;
  if(state.run?.id===lesson.id)state.run=null;
  if(result.perfect&&!state.perfect.includes(lesson.id))state.perfect.push(lesson.id);
  if(!state.days.includes(today))state.days.push(today);
  if(index!==state.done.length)return false;
  state.done.push(lesson.id);
  if(index===prologue-1||lesson.world&&lessons[index+1]?.world!==lesson.world){
    state.arrival=lesson.world+1; // El 11 es la graduación.
  }
  return true;
}
export const sealCount=state=>Math.max(0,Math.floor((state.done.length-prologue)/30));
export function rank(state){
  const n=sealCount(state);
  return n===10?'Maestro del Forno':n>=6?'Especialista':n>=3?'Pizzaiolo':state.done.length>=prologue?'Ayudante':'Aprendiz';
}
