import {figuras,ink,clamp} from './arte.js';

let serial=0;
const pistas=new WeakMap();

// Cada fotograma indica desplazamiento local, grados, escala y opacidad.
// La misma coreografía se interpola en Canvas o se delega al navegador en SVG.
export function mover(g,t,seconds,frames,draw){
  if(g.pista)return g.pista(seconds,frames,draw);
  const p=t%seconds/seconds*(frames.length-1),i=Math.floor(p);
  const mix=(k,def=0)=>{
    const a=frames[i][k]??def,b=frames[i+1][k]??def;
    return a+(b-a)*(p-i)
  };
  g.place(mix(0),mix(1),mix(3,1),draw,mix(2)*Math.PI/180,mix(4,1))
}

export function animar(svg,play){
  const tracks=pistas.get(svg);
  if(!tracks||!svg.animate)return;
  for(const track of tracks){
    if(!play){track.animation?.cancel();track.animation=null;continue}
    if(track.animation)continue;
    const keys=track.frames.map(([x=0,y=0,a=0,s=1,opacity=1])=>({
      transform:'translate('+x+'px,'+y+'px) rotate('+a+'deg) scale('+s+')',opacity
    }));
    track.animation=track.el.animate(keys,{duration:track.seconds*1000,iterations:Infinity})
  }
}

export function vector(viewBox){
  function node(tag,attrs,parent){
    const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
    parent?.append(el);
    return el
  }
  const svg=node('svg',{viewBox,focusable:false,'aria-hidden':true,'stroke-linecap':'round','stroke-linejoin':'round'});
  let layer=svg;
  const stack=[],tracks=[];
  pistas.set(svg,tracks);
  const c={
    save(){stack.push(layer)},
    restore(){layer=stack.pop()},
    scale(x,y){layer=node('g',{transform:'scale('+x+' '+y+')'},layer)}
  };
  function group(attrs,draw){
    c.save();layer=node('g',attrs,layer);draw();c.restore()
  }
  function pista(seconds,frames,draw){
    const [x=0,y=0,a=0,s=1,opacity=1]=frames[0];
    const attrs=frames[0].length?{transform:'translate('+x+' '+y+') rotate('+a+') scale('+s+')',opacity}:{};
    group(attrs,()=>{tracks.push({el:layer,seconds,frames});draw()})
  }
  function place(x,y,s,fn,a=0,alpha=1,part){
    const attrs={transform:'translate('+x+' '+y+') rotate('+(a*180/Math.PI)+') scale('+s+')'};
    if(alpha!==1)attrs.opacity=clamp(alpha);
    group(attrs,()=>{
      if(part==='saludo')pista(3.2,[[],[0,0,-18],[0,0,9],[0,0,-15],[],[],[],[]],fn);
      else if(part==='cabeza')pista(4,[[],[0,-2,-3],[],[0,1,2],[]],fn);
      else fn()
    })
  }
  function paint(tag,attrs,fill,b,color=ink){
    attrs.fill=fill||'none';
    if(b){attrs.stroke=color;attrs['stroke-width']=b}
    return node(tag,attrs,layer)
  }
  function path(d,fill,b=2.8,color){paint('path',{d},fill,b,color)}
  function oval(cx,cy,rx,ry,fill,b,color){paint('ellipse',{cx,cy,rx,ry},fill,b,color)}
  function box(x,y,width,height,fill,rx=0,b,color){paint('rect',{x,y,width,height,rx},fill,b,color)}
  function line(x1,y1,x2,y2,color=ink,b=3){paint('line',{x1,y1,x2,y2},null,b,color)}
  function text(msg,x,y,size,color=ink){
    const el=paint('text',{x,y,'text-anchor':'middle','font-family':'Fredoka,system-ui,sans-serif','font-weight':700,'font-size':size},color);
    el.textContent=msg
  }
  function gradient(type,attrs,colors){
    const id='ifj-tinta-'+(++serial);
    const def=node(type,{id,...attrs},node('defs',{},svg));
    colors.forEach((v,i)=>node('stop',{offset:i/(colors.length-1),'stop-color':v},def));
    return 'url(#'+id+')'
  }
  function degradado(y,h,colors){
    return gradient('linearGradient',{gradientUnits:'userSpaceOnUse',x1:0,x2:0,y1:y,y2:y+h},colors)
  }
  function halo(x,y,r,color,alpha){
    const fill=gradient('radialGradient',{},[color,color+'00']);
    group({opacity:alpha},()=>oval(x,y,r,r,fill))
  }
  return figuras({svg,c,box,oval,line,path,place,text,pista,halo,degradado})
}
