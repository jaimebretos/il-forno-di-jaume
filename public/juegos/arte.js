// Coordenadas lógicas comunes para los decorados y las portadas.
export const ink='#301d1a', paper='#fff6df', red='#d93b24', gold='#ffcb40', green='#238451';
export const pick=arr=>arr[Math.floor(Math.random()*arr.length)];
export const clamp=x=>Math.min(1,Math.max(0,x));
export function ease(x){const t=clamp(x);return t*t*(3-2*t)}
export function art(canvas,w=390,h=760){
  const c=canvas.getContext('2d');
  const factor=Math.min(2,window.devicePixelRatio||1);
  canvas.width=Math.round(w*factor);canvas.height=Math.round(h*factor);
  c.scale(canvas.width/w,canvas.height/h);c.lineJoin=c.lineCap='round';
  function paint(p,fill,b=0,color=ink){
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(b){c.lineWidth=b;c.strokeStyle=color;c.stroke(p)}
  }
  function box(x,y,w,h,fill,r=0,b=0,color){
    const p=new Path2D();p.roundRect(x,y,w,h,r);paint(p,fill,b,color)
  }
  function oval(x,y,rx,ry,fill,b=0,color){
    const p=new Path2D();p.ellipse(x,y,rx,ry,0,0,Math.PI*2);paint(p,fill,b,color)
  }
  // Las siluetas de los personajes se reutilizan en todos los fotogramas.
  const paths=new Map();
  function path(d,fill,b=2.8,color){
    if(!paths.has(d))paths.set(d,new Path2D(d));
    paint(paths.get(d),fill,b,color)
  }
  function line(x,y,x1,y1,color=ink,b=3){
    c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.lineWidth=b;c.strokeStyle=color;c.stroke()
  }
  function place(x,y,s,fn,a=0,alpha=1){
    c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.globalAlpha*=clamp(alpha);fn();c.restore()
  }
  function text(msg,x,y,size,color=ink,width=365){
    c.fillStyle=color;c.font='700 '+size+'px Fredoka,system-ui,sans-serif';c.textAlign='center';c.fillText(msg,x,y,width)
  }
  function sky(a,b,y=760){
    const g=c.createLinearGradient(0,0,0,y);g.addColorStop(0,a);g.addColorStop(1,b);box(0,0,390,760,g)
  }
  return figuras({c,box,oval,line,path,place,text,sky})
}

// Los dos soportes comparten las mismas siluetas y proporciones.
export function figuras(base){
  const {box,oval,line,path,place}=base;
  function star(x,y,s,color=gold){
    place(x,y,s,()=>path('M0 -1Q.1 -.12 .8 0Q.1 .1 0 1Q-.16 .1 -.8 0Q-.16 -.1 0 -1',color,0))
  }
  function ticket(x,y,s=1,a=0){
    place(x,y,s,()=>{
      path('M-42 -24H42V-8Q29 0 42 8V24H-42V8Q-29 0 -42 -8Z',gold,3.8);
      box(-30,-18,45,36,'#ffec9c',4,1.8);
      path('M-8 -14L-4 -5L7 -4L-1 3L1 13L-8 8L-17 13L-15 3L-23 -4L-12 -5Z','#f29122',2);
      for(const i of [-1,0,1])line(24,i*13-3,24,i*13+3,ink,2.4);
      star(35,-21,9,paper)
    },a)
  }
  function pizza(x,y,s=1,items=null){
    place(x,y,s,()=>{
      oval(0,3,47,47,'#bb5a28',3);oval(0,0,47,47,'#ffc156',3);
      oval(0,0,39,39,'#d9361f',2.2);
      for(let i=0;i<17;i++){
        const a=i*2.4;
        oval(Math.cos(a)*43,Math.sin(a)*43,1+i%3,1.8,'#984721');
        oval(Math.cos(a)*(10+i*1.35),Math.sin(a)*(10+i*1.35),5,4,paper)
      }
      if(items)items.forEach((id,i)=>ingredient(id,Math.cos(i*2.4)*20,Math.sin(i*2.4)*20,.52));
      else for(let i=0;i<4;i++)ingredient('basil',18*Math.cos(1.57*i),18*Math.sin(1.57*i),.6)
    })
  }
  function ingredient(id,x,y,s=1){
    place(x,y,s,()=>{
      if(id==='tomato'){
        oval(0,2,22,19,'#ff512d',3);
        path('M-16 -9L-4 -15L-6 -23L1 -21L4 -14L15 -17L11 -11L17 -6L5 -7L1 -2L-3 -8Z','#54ad40',2);
        line(-14,1,-11,-3,paper,4)
      }else if(id==='basil'){
        path('M-19 18Q-25 -19 20 -20Q26 18 -19 18Z','#5db540',3);
        path('M-19 17L11 -11M-8 6V-6M1 -1H10',null,3,'#f3ffc9')
      }else if(id==='cheese'){
        oval(-5,-4,18,14,'#fffef6',3);oval(8,7,15,12,'#fffadc',3);
        path('M0 10Q7 16 17 10',null,3,'#f8c779')
      }else if(id==='olive'){
        for(const [u,v] of [[-8,-7],[8,7]]){
          oval(u,v,13,12,'#463243',3);oval(u,v,5,5,'#c99e78',2);line(u-6,v-7,u-4,v-8,white,2)
        }
      }else if(id==='pepper'){
        oval(0,0,22,22,'#bb291c',3);oval(0,0,17,17,'#f35c32');
        for(const [i,j] of [[-8,1],[5,7],[1,-10],[9,-4],[-5,10]])oval(i,j,2,2,'#ffd7a3')
      }else if(id==='pina'){
        path('M-7 -6L-19 -23L-4 -17L0 -29L6 -16L19 -23L9 -4Z','#4aab48',2.5);
        box(-17,-11,34,36,gold,13,3);
        path('M-13 0L6 19M-4 -7L14 11M-13 10L4 -7M-6 19L13 0',null,2,'#c27422')
      }
    })
  }
  const white='#fff';
  function face(x,y,wink=false){
    for(const dir of [-1,1]){
      if(wink && dir>0)line(x+8,y,x+15,y-2,ink,4);
      else oval(x+dir*11,y,3.3,4.7,ink);
      oval(x+dir*18,y+6,5,3,'#eb7956')
    }
    place(x,y,1,()=>path('M-5 9Q0 16 5 9',null,2.4))
  }
  return {...base,star,ticket,pizza,ingredient,face}
}
