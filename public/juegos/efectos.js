import {art,clamp} from './arte.js';

export const tau=Math.PI*2;
export function efectos(g,quiet){
  const {c,star,place,line,oval,box}=g;
  function tint(y,h,...colors){
    if(g.degradado)return g.degradado(y,h,colors);
    const fill=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((v,i)=>fill.addColorStop(i/(colors.length-1),v));
    return fill
  }
  function halo(x,y,r,color,alpha=1){
    if(g.halo)return g.halo(x,y,r,color,alpha);
    const f=c.createRadialGradient(x,y,0,x,y,r);
    f.addColorStop(0,color);f.addColorStop(1,color+'00');
    c.save();c.globalAlpha*=clamp(alpha);c.fillStyle=f;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
  }
  function title(msg,x,y,size,color='#fffae7',width=360,stroke='#071827',weight=900){
    c.save();c.textAlign='center';c.font=weight+' '+size+'px "Nunito",system-ui,sans-serif';
    if(stroke){c.lineWidth=size*.23;c.strokeStyle=stroke;c.strokeText(msg,x,y,width)}
    c.fillStyle=color;c.fillText(msg,x,y,width);c.restore()
  }
  function badge(msg,x,y,w,color='#ffe8a0',bg='#061524e8',size=14){
    box(x-w/2,y-14,w,28,bg,14,1.3,color+'bb');
    title(msg,x,y+size*.35,size,color,w-14,null)
  }
  function spark(x,y,r,color='#ffdc61'){
    c.save();c.translate(x,y);c.beginPath();
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5-Math.PI/2,d=i%2?r*.54:r;
      c.lineTo(Math.cos(a)*d,Math.sin(a)*d)
    }
    c.closePath();c.fillStyle=color;c.fill();c.lineWidth=Math.max(1,r*.11);
    c.strokeStyle='#fff7c0';c.stroke();c.restore()
  }
  function burst(x,y,t,color='#fff583',r=93,n=18){
    if(t<0||t>=1||quiet)return;
    const d=r*(1-(1-t)**3);
    place(x,y,1,()=>{
      for(let i=0;i<n;i++){
        const a=i*tau/n, m=d*(.55+(i*19%11)/24);
        const u=Math.cos(a)*m,v=Math.sin(a)*m+19*t*t;
        if(i%3)line(u*.81,v*.81,u,v,i%2?color:'#fffadd',3*(1-t));
        else star(u,v,8*(1-t)+2,color)
      }
    },0,1-t*t)
  }
  function ring(x,y,r,t,color,count=14){
    place(x,y,1,()=>{
      oval(0,0,r,r,null,1.8,color);
      oval(0,0,r*.91,r*.91,null,1,color);
      for(let i=0;i<count;i++)place(0,0,1,()=>{
        line(0,r*.91,0,r*1.07,color,2);
        if(i%2===0)star(0,r,6,color)
      },i*tau/count)
    },quiet?0:t)
  }
  // Rasteriza una vez cada plano fijo, incluso en navegadores sin OffscreenCanvas.
  function layer(paint,w=390,h=760){
    let image;
    return (x=0,y=0)=>{
      if(!image){
        image=document.createElement('canvas');
        paint(art(image,w,h))
      }
      c.drawImage(image,x,y,w,h)
    }
  }
  return {halo,tint,title,badge,spark,burst,ring,layer}
}
