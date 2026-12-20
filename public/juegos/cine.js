import {acentos,reaccion} from './acentos.js';
import {actor} from './compania.js';
import {decorado} from './decorados.js';
import {rodaje} from './rodaje.js';
import {lamina,cargarCartel} from './carteles.js';
import {guiones,desenlace} from './guiones.js';
import {efectos} from './efectos.js';
import {ink,paper,gold,red,ease} from './arte.js';
import {titles} from './catalogo.js';

export const duracionFinal=3.6;
const tintas=['#ff6458','#62e0c3','#ffc54a'];
export function cine(g,id,color,quiet,variant){
  const cover=typeof Image==='undefined'||quiet?null:cargarCartel(id);
  const fondo=decorado(g,id,color,quiet,variant);
  const {c,place,box,oval,text}=g;
  const {halo,title,badge}=efectos(g,quiet);
  const accent=tintas[variant];
  const [nombre,meta,frase]=guiones[id];

  function retrato(x,y,scale,t,humor,saludo,tilt=0){
    place(x,y,scale,()=>actor(g,id,t,accent,humor,saludo),tilt)
  }
  function tablero(t,draw,impact){
    fondo(t);
    const age=impact.age,hit=age>=0&&age<.67;
    const bounce=!quiet&&hit?Math.sin(Math.PI*age/.67):0;
    oval(46,132,34,34,ink,3,hit?(impact.ok?gold:red):paper);
    retrato(46,134-6*bounce,.34+.04*bounce,t,hit?(impact.ok?1:-1):0,bounce);
    const tint=acentos[id][0];
    if(['houston','golpe','radio','ayer'].includes(id)){
      box(85,106,291,48,ink,8,2,tint);
      text(titles[id].toUpperCase(),231,137,21,tint,273)
    }else if(['amore','porcion','juicio','belen','pizzaiolo'].includes(id)){
      box(83,106,294,46,tint,22,3);
      c.save();c.textAlign='center';c.font='800 23px Fraunces,Georgia,serif';c.fillStyle=ink;
      c.fillText(titles[id],231,136,273);c.restore()
    }else title(titles[id],228,137,24,tint,286,ink);
    box(28,164,335,32,'#201626d9',16);
    draw(t);
    if(hit&&!quiet){
      reaccion(g,id,age,impact.ok);
      if(!impact.ok)text('!',79,121-9*bounce,24,paper)
    }
  }

  function escena(t,final,outcome,poster=false){
    const time=quiet?0:t;
    fondo(time);
    if(outcome){
      rodaje(g,id,final,outcome.ok,variant,quiet);
      if(!poster){
        title(titles[id],195,135,27,gold,350,ink);
        badge(outcome.rango,195,173,246,paper,ink,17);
        title(nombre,195,509,22,paper,342,ink)
      }
      return
    }
    if(cover?.naturalWidth){
      place(0,156,1,()=>lamina(g,id,cover,time,quiet))
    }else{
      halo(195,330,190,accent,.54);
      retrato(195,335,1.52,time,0,1,.08*Math.sin(time*3))
    }
    if(!poster){
      title(titles[id],195,134,29,gold,355,ink);
      box(0,481,390,65,'#140c1dbd');
      title(frase,195,510,21,paper,348,ink);
      const goal=id==='houston'?'Aterrizaje suave':id==='ayer'?'Hornea en el tercer turno':id==='maledizione'?'Enciende doce luces':meta+' ★';
      text(nombre+'   ·   '+goal,195,533,16,gold,351)
    }
  }
  function dibujar(t,intro,final,outcome,draw,impact){
    if(id==='pizzaiolo'){
      const mono=outcome?.ok?1-ease((final-1)/.9):1;
      c.canvas.style.filter=mono?'grayscale('+mono+')':''
    }
    if(intro){
      escena(t,0,null);
      if(t>2.65&&!quiet)iris(ease((t-2.65)/.55),()=>tablero(0,draw,impact))
    }else if(final){
      if(!quiet&&final<.58){
        tablero(t,draw,impact);
        iris(ease(final/.58),()=>escena(final,final,outcome))
      }else escena(final,final,outcome)
    }else tablero(t,draw,impact)
  }
  // Los recortes revelan el plano que ya se está dibujando, sin congelar el anterior.
  function iris(f,paint){
    if(f<=0)return;
    const w=390*f,h=760*f;
    c.save();c.beginPath();
    switch(id){
      case 'maledizione':
        for(let i=0;i<6;i++)c.rect(i%3*130+65-w/6,i<3?0:380,w/3,380);
        break;
      case 'vesuvio':
        for(let i=0;i<15;i++)c.rect(i*26,760-(760+75*Math.sin(i*3)*(1-f))*f,27,760);
        break;
      case 'premio':
        c.moveTo(-2,0);c.lineTo(545*f,0);c.lineTo(545*f-155,760);c.lineTo(-2,760);break;
      case 'jurassic':
        for(let i=0;i<=10;i++)c.lineTo(i*39,380-h/2+(i%2?54:0)*(1-f));
        for(let i=10;i>=0;i--)c.lineTo(i*39,380+h/2-(i%2?0:54)*(1-f));
        break;
      case 'golpe':
        for(let i=0;i<10;i++)c.rect(i%2?0:390-w,i*76,w,76);break;
      case 'amore':
        c.moveTo(195,311+456*f);
        c.bezierCurveTo(195-828*f,311+8*f,195-313*f,311-592*f,195,311-318*f);
        c.bezierCurveTo(195+313*f,311-592*f,195+828*f,311+8*f,195,311+456*f);break;
      case 'houston':c.arc(86,408,512*f,0,Math.PI*2);break;
      case 'encierro':c.rect(0,0,w/2,760);c.rect(390-w/2,0,w/2,760);break;
      case 'porcion':
        c.moveTo(195,350);c.arc(195,350,490,-Math.PI/2,Math.PI*(2*f-.5));break;
      case 'ayer':
        for(let i=0;i<12;i++){
          const a=i*Math.PI/6;
          c.moveTo(195,334);c.arc(195,334,480,a,a+f*Math.PI/6+.002)
        }
        break;
      case 'radio':
        for(let i=0;i<18;i++)c.rect(i*22,760-h-119*Math.sin(i*2)*f*(1-f),23,790);
        break;
      case 'sombra':c.moveTo(0,388-402*f);c.lineTo(390,388-755*f);c.lineTo(390,388+755*f);c.lineTo(0,388+402*f);break;
      case 'juicio':c.rect(0,0,390,h);break;
      case 'belen':
        for(let i=0;i<9;i++){
          const r=ease((f-.045*i)/.64)*149;
          c.moveTo(i%3*130+65+r,127+Math.floor(i/3)*254);
          c.arc(i%3*130+65,127+Math.floor(i/3)*254,r,0,2*Math.PI)
        }
        break;
      case 'fantasma':c.rect(195-w/2,0,w,760);break;
      case 'mantel':c.rect(390-w,0,w,760);break;
      case 'pizzaiolo':c.rect(0,380-h/2,390,h);break;
    }
    c.clip();paint();c.restore()
  }
  function poster(t,ok){
    const ending=typeof ok==='boolean';
    const final=ending?(quiet?duracionFinal:Math.min(duracionFinal,t)):0;
    place(0,-164,1,()=>{
      c.beginPath();c.rect(0,134,390,390);c.clip();
      escena(ending?final:t,final,ending?desenlace(id,0,ok):null,true);
      badge(ending?desenlace(id,0,ok).rango:nombre,195,465,220,paper,ink,16)
    })
  }
  return {dibujar,poster}
}
