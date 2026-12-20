import {acentos} from './acentos.js';
import {sesiones} from './sesiones.js';
import {cine,duracionFinal} from './cine.js';
import {desenlace} from './guiones.js';
import {ink,paper,gold,pick} from './arte.js';

export const limit=(v,min,max)=>Math.min(max,Math.max(min,v));
export const lane=x=>limit(Math.floor((x-30)/110),0,2);
export const center=i=>85+110*i;
export const delta=key=>['ArrowRight','ArrowDown'].includes(key)?1:-1;
export const cycle=(i,key,n=3)=>Number(key)?(Number(key)-1)%n:(i+delta(key)+n)%n;

// El reloj, los puntos y la postal son locales a cada apertura del diálogo.
export function sesion(id,g,quiet,build){
  const [duration,,tip,verb,color]=sesiones[id];
  const {box,text}=g;
  const variant=pick([0,1,2]),movie=cine(g,id,color,quiet,variant);
  let impact=false,played=false;
  let play=()=>{},points=0,feedback='',until=0;
  const state={t:0,quiet,variant,done:false,
    mark(ok,msg,amount=1,sound=ok?'hit':'miss'){
      if(ok)points+=amount;
      impact=ok;
      play(sound);
      feedback=msg||(ok?'¡Bravo!':'¡Casi!');
      until=state.t+.85
    },
    label(msg,y=186){text(msg,195,y,21,paper,350)},
    pad(x,y,msg,active=false,w=96){
      box(x-w/2,y-26,w,56,ink,16);box(x-w/2,y-29,w,54,active?gold:paper,16,3);
      text(msg,x,y+5,18,ink,w-10)
    }
  };
  const game=build(state);
  const outcome=()=>desenlace(id,points,played?game.won?.():false);
  function input(action,...args){
    if(state.done||!game[action])return;
    played=true;game[action](...args)
  }
  return {
    duration,tint:acentos[id][0],finalSeconds:duracionFinal,poster:movie.poster,
    preview:ok=>desenlace(id,0,ok).frase,
    connect(fn){play=fn},intro:()=>tip,
    get action(){return game.action?.()||verb},
    get end(){return outcome().frase},
    get finalSound(){return outcome().ok?'final':'soft'},
    fire:()=>input('fire'),key:k=>input('key',k),
    touch(phase,x,y){input(phase,limit(x,0,390),limit(y,0,760))},
    cancel(){game.cancel?.()},
    step(dt,t){
      if(!state.done){state.t=t;game.step?.(dt,t);if(t>=duration)state.done=true}
      return state.done
    },
    hint:()=>game.hint?.()||tip,score:()=>'★ '+points,
    result(){
      const {rango,frase}=outcome();
      return [rango,[points+' ★',game.end?.(),frase].filter(Boolean).join(' · ')]
    },
    render(t,intro,finish){
      movie.dibujar(quiet?0:t,intro,finish,finish?outcome():null,game.draw,{ok:impact,age:state.t-until+.85});
      if(!finish&&!intro&&state.t<until){
        box(45,535,300,42,ink,20,2,gold);text(feedback,195,563,19,paper,280)
      }
    }
  }
}
