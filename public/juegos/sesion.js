import {sesiones} from './sesiones.js';
import {titles} from './catalogo.js';
import {ink,paper,gold,ease} from './arte.js';

export const limit=(v,min,max)=>Math.min(max,Math.max(min,v));
export const lane=x=>limit(Math.floor((x-30)/110),0,2);
export const center=i=>85+110*i;
export const delta=key=>['ArrowRight','ArrowDown'].includes(key)?1:-1;
export const cycle=(i,key,n=3)=>Number(key)?(Number(key)-1)%n:(i+delta(key)+n)%n;

// El reloj, los puntos y la postal son locales a cada apertura del diálogo.
export function sesion(id,g,quiet,build){
  const [duration,tag,tip,verb,color]=sesiones[id];
  const {sky,box,text,star,place,ticket,oval}=g;
  let play=()=>{},points=0,feedback='',until=0;
  const state={t:0,quiet,done:false,
    mark(ok,msg,amount=1){
      if(ok)points+=amount;
      play(ok?'hit':'miss');feedback=msg||(ok?'¡Bravo!':'¡Casi!');until=state.t+.85
    },
    label(msg,y=186){text(msg,195,y,21,paper,350)},
    pad(x,y,msg,active=false,w=96){
      box(x-w/2,y-26,w,56,ink,16);box(x-w/2,y-29,w,54,active?gold:paper,16,3);
      text(msg,x,y+5,18,ink,w-10)
    }
  };
  const game=build(state);
  return {
    duration,connect(fn){play=fn},intro:()=>tip,
    get action(){return game.action?.()||verb},
    get end(){return game.end?.()||'¡El ticket es tuyo!'},
    fire(){if(!state.done)game.fire()},key(k){if(!state.done)game.key?.(k)},
    touch(phase,x,y){if(!state.done)game[phase]?.(limit(x,0,390),limit(y,0,760))},
    cancel(){game.cancel?.()},
    step(dt,t){state.t=t;if(!state.done)game.step?.(dt,t);return state.done||t>=duration},
    hint:()=>game.hint?.()||tip,score:()=>'★ '+points,
    result:()=>[points?(game.rank||tag):'Invitado de honor',points+' ★ · '+(game.end?.()||tag)],
    render(t,intro,finish){
      const clock=quiet?0:t;
      sky(color,'#211926');
      for(let i=0;i<24;i++)star((i*97+21)%390,110+(i*61)%470,3+Math.sin(clock*2+i),'#ffffff48');
      text(titles[id],195,133,26,gold,350);
      game.draw(clock);
      if(!finish&&state.t<until){
        box(45,535,300,42,ink,20,2,gold);text(feedback,195,563,19,paper,280)
      }
      if(finish){
        const f=ease(finish/.65);
        place(195,350,f,()=>{
          oval(0,0,134,134,color,5,gold);
          for(let i=0;i<12;i++){
            const a=i*Math.PI/6+clock*.4;
            star(Math.cos(a)*110,Math.sin(a)*110,10)
          }
          ticket(0,-10,1.9,-.15);text(points+' ★',0,72,26,paper)
        })
      }
    }
  }
}
