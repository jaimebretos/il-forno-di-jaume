import {chapters,completedPrefix} from './accademia-data.js';

export const key='ifj_accademia_v2';
export const legacy='ifj_accademia_v1';
export const prologue=chapters.length;
export const xpPerLesson=30;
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
  const resume=run&&run.id===lessons[count]?.id&&Array.isArray(run.picks)&&run.picks.length<=100
    &&run.picks.every(p=>Number.isInteger(p)&&p>=0&&p<=2);
  return {version:2,done,days,errors:keep(v?.errors),marks:keep(v?.marks),sound:v?.sound===true,
    run:resume?{id:run.id,picks:run.picks}:null};
}

// Reconstruir la sesión desde las elecciones evita almacenar puntuaciones derivadas.
// Superado el umbral, cada fallo se corrige hasta acertar. Sin XP por corrección.
export function attempt(lesson,questions,picks){
  const queue=questions.map((_,i)=>i),missed=[];
  let score=0,invalid=false;
  for(const [step,p] of picks.entries()){
    const index=queue[step],q=questions[index];
    if(!q||!Number.isInteger(p)||p<0||p>=q.options.length){invalid=true;break}
    if(step<questions.length){
      if(p===q.correctIndex)score++;else missed.push(index);
      if(step+1===questions.length&&score>=lesson.required)queue.push(...missed);
    }else if(p!==q.correctIndex)queue.push(index)
  }
  const finished=!invalid&&picks.length===queue.length;
  return {queue,score,invalid,finished,pass:finished&&score>=lesson.required,index:queue[picks.length],
    correction:picks.length>=questions.length&&!finished,missed};
}
export function tick(state,id,ok){
  state.errors=state.errors.filter(x=>x!==id);
  if(!ok)state.errors.push(id)
}
export function finish(state,lessons,index,result,today=localDay()){
  const lesson=lessons[index];
  if(!lesson||result.invalid||!result.finished||index>state.done.length)return false;
  if(state.run?.id===lesson.id)state.run=null;
  if(!result.pass)return false;
  if(!state.days.includes(today))state.days.push(today);
  if(index!==state.done.length)return false;
  state.done.push(lesson.id);
  return true;
}
export const sealCount=state=>Math.max(0,Math.floor((state.done.length-prologue)/30));
export function rank(state){
  const n=sealCount(state);
  return n===10?'Maestro del Forno':n>=6?'Especialista':n>=3?'Pizzaiolo':state.done.length>=prologue?'Ayudante':'Aprendiz';
}
