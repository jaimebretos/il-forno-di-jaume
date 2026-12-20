import {actor} from './compania.js';
import {decorado} from './decorados.js';
import {atrezzo,sello} from './finales.js';
import {guiones,desenlace} from './guiones.js';
import {efectos,tau} from './efectos.js';
import {ink,paper,gold,red,ease} from './arte.js';
import {titles} from './catalogo.js';

export const duracionFinal=3.6;
const tintas=['#ff6458','#62e0c3','#ffc54a'];
export function cine(g,id,color,quiet,variant){
  const fondo=decorado(g,id,color,quiet,variant);
  const {c,place,box,oval,text,star,ticket}=g;
  const {halo,burst,title,badge}=efectos(g,quiet);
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
    title(titles[id],228,137,24,gold,286,ink);
    box(28,164,335,32,'#201626d9',16);
    draw(t);
    if(hit&&!quiet){
      if(impact.ok)burst(46,130,age/.66,gold,61,12);
      else text('!',79,121-9*bounce,24,paper)
    }
  }

  // La lámina de la sala y la postal usan el mismo encuadre que la película.
  function escena(t,final,outcome,poster=false){
    const ending=!!outcome,ok=outcome?.ok??true;
    const time=quiet?0:t;
    const enter=quiet||poster?1:ease((ending?final:t)/.72);
    const u=ending?ease((final-.72)/1.45):0;
    const reveal=ending?ease((final-2.03)/.86):0;
    const arc=Math.sin(u*Math.PI),bob=Math.sin(time*3.3+variant);
    const dir=ok?1:-1;
    fondo(time);
    halo(185,320,226,accent,.54);
    place(195,330,1,()=>{
      for(let i=0;i<16;i++)place(0,0,1,()=>g.path('M-3 15L-15 210H15L3 15Z','#fff2ab12',0),tau*i/16+time*.09)
    });
    if(!poster){
      title(titles[id],195,145,27,gold,352,ink);
      badge(ending?outcome.rango:nombre.toUpperCase(),195,177,224,paper,ink,16)
    }
    const floor=424;
    oval(193,floor,169,22,'#1b132e73');
    oval(118,floor,72,10,'#26112380');
    const x=117-197*(1-enter),y=333+4*bob-arc*(ok?26:6);
    const tilt=.035*bob+(1-enter)*.35+arc*(ok?-.14:.18);
    if(id==='ayer'&&ending&&ok){
      retrato(x-49*u,y-32*u,.62,time+.9,1,1,-.28);
      retrato(x+57*u,y-32*u,.64,time+.5,1,1,.28)
    }
    retrato(x,y,.99+.035*arc,time,u>.28?dir:0,ending?u:.64,tilt);
    if(id==='mantel'&&!ok&&u>.55){
      place(x,y-50-56*Math.sin((u-.55)*Math.PI/.45),1,()=>{
        for(let i=0;i<4;i++)box(-38,-13*i,76,15,i%2?paper:'#874328',4,2);
        oval(0,-45,10,10,red,2)
      },.13)
    }
    if(id==='maledizione'&&(!ending||!ok||u<.55)){
      place(x,y,1,()=>{
        g.path('M-60 39Q-86 -82 -4 -86Q68 -94 64 40L42 25L21 48L1 27L-22 44L-41 22Z',paper,4);
        for(const d of [-1,1])oval(d*21,-7,11,17,ink);
        oval(0,15,6,9,ink)
      },tilt,ending&&ok?1-ease(u*2):.93)
    }
    if(id==='fantasma'&&ok&&ending&&u<1){
      for(const d of [-1,1])box(x-68,y+d*52,136,18,ink,4)
    }
    const propX=268+176*(1-enter),propY=318-4*bob;
    place(propX,propY,1,()=>atrezzo(g,id,time,u,ok,variant),.035*bob);
    if(ending){
      // Acciones que cruzan el espacio entre el protagonista y su objeto.
      if(id==='jurassic'||id==='amore'||id==='encierro'){
        const f=id==='amore'?u:1-u;
        if(u<.92)place(146+114*f,329-95*arc,.76,()=>{
          if(id==='jurassic')g.pizza(0,0,.8);else g.ingredient('cheese',0,0,1.3)
        },u*tau)
      }
      if(id==='premio'&&ok)for(let i=0;i<3;i++)star(55+59*i,234-22*arc,12,gold);
      if((!ok&&['houston','pizzaiolo'].includes(id))||id==='maledizione'){
        for(let i=0;i<23;i++){
          const a=i*2.39,r=34+u*(52+i%6*16);
          oval(137+Math.cos(a)*r,315+Math.sin(a)*r+55*u*u,3+i%5,3+i%5,id==='houston'?red:'#fffce5c7')
        }
      }
      if(id==='sombra'&&ok)g.path('M151 389Q186 381 217 400',null,7,gold);
      if(id==='golpe'&&!ok)g.ingredient('pina',185,355,1.1);
      const tx=250+(1-reveal)*(id==='jurassic'?-119:23);
      const ty=406-74*(1-reveal)-54*Math.sin(Math.PI*reveal);
      if(reveal>0){
        halo(tx,ty,98,'#ffc237',.63*reveal);
        place(tx,ty,reveal*1.35,()=>{
          ticket(0,0);sello(g,id)
        },-.12+dir*(1-reveal)*1.1)
      }
      burst(propX,propY,(final-1.42)/.73,accent,88,17);
      burst(250,396,(final-2.5)/.88,gold,107,19);
      if(ok&&!quiet)for(let i=0;i<22;i++){
        const d=final-1.37-i%5*.1;
        if(d>0)place(15+(i*61)%360+10*Math.sin(i+d*5),181+d*(90+i%7*17),1,()=>{
          box(-3,-6,6,12,[paper,gold,accent][i%3],2)
        },i+6*d)
      }
    }
    if(!poster){
      title(ending?nombre:frase,195,507,23,paper,339,ink);
      if(!ending)badge(id==='houston'?'Objetivo · aterrizaje suave':id==='ayer'?'Hornea en el tercer turno':id==='maledizione'?'Enciende doce luces':'Objetivo · '+meta+' ★',195,548,213,gold,ink,16)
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
  function iris(f,paint){
    if(['fantasma','pizzaiolo','radio','juicio','sombra'].includes(id)){
      // El telón abre desde el centro. Las dos tiras doradas marcan los bordes.
      const w=f*200;
      c.save();c.beginPath();c.rect(195-w,0,2*w,760);c.clip();paint();c.restore();
      for(const d of [-1,1])box(192+w*d,0,6,760,gold);
      return
    }
    if(['premio','golpe','ayer','mantel'].includes(id)){
      // Barrido inclinado en la dirección del movimiento.
      const x=555*f-155;
      c.save();c.beginPath();c.moveTo(0,0);c.lineTo(x+150,0);c.lineTo(x,760);c.lineTo(0,760);
      c.clip();paint();c.restore();g.line(x+150,0,x,760,gold,6);
      return
    }
    const radius=470*f;
    if(radius<=0)return;
    c.save();c.beginPath();c.arc(195,335,radius,0,tau);c.clip();paint();c.restore();
    oval(195,335,radius,radius,null,5,gold)
  }
  function poster(t,ok){
    const ending=typeof ok==='boolean';
    const final=ending?(quiet?duracionFinal:Math.min(duracionFinal,t)):0;
    place(0,-164,1,()=>{
      escena(ending?final:t,final,ending?desenlace(id,0,ok):null,true);
      badge(ending?desenlace(id,0,ok).rango:nombre,195,465,220,paper,ink,16)
    })
  }
  return {dibujar,poster}
}
