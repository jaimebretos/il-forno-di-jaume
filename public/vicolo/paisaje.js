import {laneWidth,bonuses} from './pista.js';
import {sprites} from './objetos.js';

const ink='#321c14',white='#fff6df',gold='#ffcd40',red='#dc3c25',green='#237649';
const pick=a=>a[Math.floor(Math.random()*a.length)];

export function paint(canvas,route){
  const c=canvas.getContext('2d',{alpha:false});
  const ratio=Math.min(2,window.devicePixelRatio||1);
  canvas.width=Math.round(390*ratio);canvas.height=Math.round(760*ratio);
  c.scale(canvas.width/390,canvas.height/760);c.lineJoin=c.lineCap='round';
  function finish(color,w=0,stroke=ink){
    if(color){c.fillStyle=color;c.fill()}
    if(w){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
  }
  function rect(x,y,w,h,color,r=0,b=0){
    c.beginPath();c.roundRect(x,y,w,h,r);finish(color,b)
  }
  function oval(x,y,w,h,color,b=0,stroke=ink){
    c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);finish(color,b,stroke)
  }
  function poly(color,b,...points){
    c.beginPath();c.moveTo(...points[0]);for(const pt of points.slice(1))c.lineTo(...pt);
    if(color)c.closePath();finish(color,b)
  }
  function line(color,w,x,y,u,v){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=w;c.stroke()
  }
  function at(x,y,s,fn,a=0){
    c.save();c.translate(x,y);c.scale(s,s);c.rotate(a);fn();c.restore()
  }
  function label(msg,x,y,size,color=ink){
    c.fillStyle=color;c.font='bold '+size+'px Fredoka,system-ui,sans-serif';c.textAlign='center';c.fillText(msg,x,y)
  }
  function star(x,y,r,fill='#fffaad',edge=0){
    at(x,y,r,()=>poly(fill,edge,[0,-1],[.28,-.26],[.88,0],[.28,.26],[0,1],[-.28,.26],[-.88,0],[-.28,-.26]))
  }
  const {time,colors,flag}=route,night=time===2;
  const atlas=sprites();
  const sky=c.createLinearGradient(0,0,0,219);
  sky.addColorStop(0,['#48c5e8','#f57b6b','#272254'][time]);
  sky.addColorStop(1,['#fff7ce','#ffe596','#b58fc9'][time]);
  const stones=c.createLinearGradient(0,215,0,760);
  stones.addColorStop(0,['#ffe3b0','#ffdc9c','#baa1a7'][time]);
  stones.addColorStop(.9,['#d69062','#c67758','#655473'][time]);
  const fronts=Array.from({length:42},()=>pick(colors));
  const banner=Array.from({length:9},(_,i)=>flag==='camisetas'?pick(['#3cb4ed',white]):[green,white,red][i%3]);
  const parapet=night?'#442e4d':'#874731';
  function bay(){
    rect(0,0,390,220,sky);
    if(night)for(let i=0;i<24;i++)star(70+i*73%250,57+i*47%115,1+i%3);
    const sx=time===1?162:224;
    oval(sx,130,33,33,'#fff2a253');
    oval(sx,130,25,25,night?'#fff5cf':'#ffce44',2.4,'#a04e31');
    for(const k of [-1,1]){
      oval(sx+k*9,130,2.1,3.2,ink);oval(sx+k*14,136,3,2,'#ee9461')
    }
    c.beginPath();c.arc(sx,133,5,0,Math.PI);finish(null,2.2);
    for(const [x,y] of [[114,145],[253,158],[162,108]]){
      oval(x,y,23,4,'#fff8df');oval(x+7,y-3,10,7,'#fff8df');oval(x-5,y-3,7,5,'#fff8df')
    }
    poly(night?'#544975':'#9584a4',2,[73,195],[138,173],[170,145],[182,148],[192,146],[223,171],[248,159],[307,195]);
    poly(night?'#73638c':'#d99b88',0,[170,147],[182,150],[157,175],[143,179]);
    poly(night?'#423966':'#766884',0,[193,149],[219,175],[201,166]);
    poly('#518c7e',1,[63,202],[144,182],[177,190],[203,176],[238,179],[272,171],[320,201]);
    rect(63,194,270,23,night?'#4a819c':'#42afc4');
    for(let i=0;i<17;i++)line('#fffbcd',1.8,100+i*43%180,197+i*11%18,108+i*43%180,197+i*11%18);
    for(let i=0;i<14;i++){
      const y=178-i*17%12,x=i<7?79+i*12:225+i*9;
      rect(x,y,16,194-y,fronts[i],1,1);rect(x+4,y+3,4,6,night?gold:ink)
    }
  }
  // Draw the distant, static part of the landscape only once.
  bay();
  const skyline=document.createElement('canvas');
  skyline.width=canvas.width;skyline.height=Math.ceil(canvas.height*218/760);
  skyline.getContext('2d').drawImage(canvas,0,0);

  function flags(d){
    for(let i=0;i<13;i++){
      const h=70+Math.sin(i*Math.PI/12)*27;
      line(ink,2,i*32.5,h,(i+1)*32.5,70+Math.sin((i+1)*Math.PI/12)*27);
      if(i%2===0 || (night && flag!=='camisetas')){
        if(night)oval(i*32.5,h+6,10,11,'#ffb84e40');
        oval(i*32.5,h+5,3.5,5,'#ffed97',1.5)
      }else at(i*32.5,h,1,()=>{
        const color=banner[(i-1)/2];
        if(flag==='camisetas'){
          poly(color,1.8,[-9,0],[-18,6],[-14,14],[-9,11],[-9,24],[9,24],[9,11],[14,14],[18,6],[9,0],[4,0],[0,4],[-4,0]);
          label('10',0,17,10,color===white?'#2581bb':white)
        }else poly(color,1.6,[-13,0],[13,0],[0,20]);
      },.13*Math.sin(d*.5+i))
    }
  }
  function paving(d){
    rect(0,215,390,550,stones);
    for(let i=0;i<13;i++){
      const k=(i+d%1)/12;
      const y=215+563*k*k,next=215+563*(k+1/12)**2;
      if(y>762)break;
      line('#56252426',1+k*1.6,0,y,390,y);
      const w=laneWidth(y), v=laneWidth(next);
      for(let j=-4;j<=4;j++){
        const a=(j+(i+Math.floor(d))%2*.5)*.8;
        line('#5625241f',1+k*1.6,195+a*w,y,195+a*v,next);
        if((i+j-Math.floor(d))%4===0)line('#ffefc72b',1.5+k*1.8,198+a*w,y+3,195+(a+.47)*w,y+3)
      }
    }
    // Perspective of the lane markings follows the same projection as the items.
    for(const side of [-1,1]){
      const edge=y=>195+side*laneWidth(y)/2;
      line('#fff0bc47',2,edge(215),215,edge(760),760);
      for(let i=0;i<10;i++){
        const z=((i+d%1)/10)**2,y=215+z*552,end=y+z*42+6;
        line('#fff6cfce',1.8+z*4,edge(y),y,edge(end),end)
      }
    }
  }
  function buildings(side,d){
    c.save();c.translate(195,215);c.scale(side,1);
    poly(night?'#a58782':'#ffd690',2,[73,0],[85,0],[275,550],[238,550]);
    poly('#61291b26',0,[70,0],[81,0],[242,550],[194,550]);
    const n=Math.floor(d),f=d-n;
    for(let i=0;i<6;i++){
      const z=1.5**(i+f-1);
      const x=45+z*42,y=(x-87)*2.95,w=z*21;
      if(x>220)break;
      const idx=(i-n+4200+(side+1)*7)%42;
      const a=w/42;
      c.save();c.translate(x,y);
      poly(fronts[idx],1.6,[0,0],[w+1,w*2.95],[w+1,-410],[0,-410]);
      poly('#7a352329',0,[0,0],[w*.16,w*.47],[w*.16,-410],[0,-410]);
      // Shutters, planters and scalloped awnings.
      for(let j=0;j<3;j++){
        const top=-a*(68+86*j);
        if(top+y<-220)break;
        c.save();c.transform(1,1.55-j*1.23,0,1,0,top);
        if(j===0){
          rect(5*a,0,32*a,67*a,parapet,5*a,1.7);
          rect(10*a,5*a,21*a,52*a,night?gold:'#544146',4*a,1.5);
          line('#e9ab65',2.5,20*a,6*a,20*a,55*a);
          for(let m=0;m<6;m++){
            const l=m*7*a;
            poly(m%2?white:(flag==='velas'?'#208875':red),1,[l,-5*a],[l+7*a,-5*a],[l,14*a],[l-7*a,14*a]);
            rect(l-7*a,13*a,7*a,6*a,m%2?white:(flag==='velas'?'#208875':red),2*a,1)
          }
        }else{
          rect(8*a,0,26*a,45*a,night?'#ffcd61':'#443d47',2*a,1.8);
          rect(20*a,0,2*a,43*a,white);
          for(const p of [1,34])rect(p*a,0,7*a,42*a,'#388d78',1,1.3);
          rect(-2*a,43*a,45*a,5*a,white,1,1.5);
          for(let m=1;m<6;m++)line(ink,1.5,m*7*a,30*a,m*7*a,43*a);
          line(ink,2,0,30*a,42*a,30*a);
          if((idx+j)%3!==0)at(17*a,30*a,a,()=>{
            oval(-5,-6,5,6,green,1);oval(3,-9,6,8,'#589946',1);
            oval(2,-13,4,4,red,1);oval(-6,-9,3,3,gold,1);
            rect(-7,-5,15,9,'#db6a38',1,1)
          })
        }
        c.restore()
      }
      c.restore()
    }
    c.restore()
  }
  function street(d){
    c.drawImage(skyline,0,0,390,218);
    const boat=188+Math.sin(d*.11)*28;
    poly(white,1,[boat-10,203],[boat,188],[boat,203]);
    poly(red,1,[boat-12,205],[boat+8,205],[boat+4,209],[boat-8,209]);
    for(let i=0;i<2;i++){
      const x=(time===1?227:147)+Math.sin(d*.08+i)*13,y=123+i*10,h=3*Math.cos(d*.8+i);
      poly(null,1.8,[x-6,y-h],[x,y+1],[x+6,y-h])
    }
    paving(d);
    buildings(-1,d*.39);buildings(1,d*.39+.43);
    if(night)rect(0,0,390,760,'#2c174027');
    flags(d)
  }
  function shape(d,fill,w=3,stroke=ink){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(w){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}
  }
  function ticket(){
    shape('M-28 -16H28V-5Q19 0 28 5V16H-28V5Q-19 0 -28 -5Z',gold,2.6);
    rect(-20,-12,32,24,'#ffec92',3,1.3);
    shape('M-4 -9L-1 -3L5 -2L0 2L2 9L-4 5L-10 9L-9 2L-14 -2L-7 -3Z','#d58a13',1.3);
    for(let i=-1;i<=1;i++)line(ink,1.6,17,i*8-2,17,i*8+2)
  }
  function runner(x,y,s,boy,t,face,lean=0,stumble=0){
    const skin=boy?'#e79b66':'#f9b37a',shirt=boy?'#35b8e4':red;
    const stride=Math.sin(t),bob=Math.abs(Math.cos(t))*4;
    at(x,y,s,()=>{
      oval(0,0,35,7,'#3b1a1b50');
      at(0,-bob,1,()=>{
        for(const side of [-1,1]){
          const z=side*stride, foot=side*12+z*4;
          const lift=Math.max(0,z)*14;
          line(ink,16,side*9,-37,foot,-10-lift);
          line(boy?white:'#39455c',10,side*9,-37,foot,-10-lift);
          rect(foot-10,-15-lift,20,13,white,6,2.8);
          rect(foot-7,-11-lift,14,7,z>0?'#be764a':shirt,4);
          const hand=-41+z*14;
          line(ink,17,side*16,-60,side*29,hand);
          line(skin,10,side*16,-60,side*29,hand);
          line(shirt,12,side*16,-60,side*22,(hand-60)/2);
          oval(side*29,hand,7,7,skin,2.5)
        }
        rect(-21,-74,42,44,shirt,11,3.3);
        rect(-19,-38,38,5,white,2);
        if(boy){
          line(white,3,-17,-65,-10,-69);line(white,3,17,-65,10,-69);
          label('10',0,-43,24,white)
        }else if(face){
          shape('M-12 -69L0 -57L12 -69L17 -33H-17Z',white,2);
          oval(0,-45,5,6,red,1.5)
        }else{
          line(white,5,-12,-72,9,-38);line(white,5,12,-72,-9,-38);
          shape('M-2 -40Q-18 -53 -12 -36L-16 -27L0 -36L12 -29L10 -38Q17 -53 -2 -40Z',white,2);
          rect(-5,-44,10,8,white,3,1.6)
        }
        at(0,-92,1,()=>{
          for(const side of [-1,1])oval(side*27,1,7,9,skin,2.5);
          rect(-28,-26,56,52,face?skin:'#533021',22,3.3);
          if(face){
            for(const side of [-1,1]){
              oval(side*11,-1,3.4,5,ink);oval(side*11-1,-3,1.2,1.3,white);
              oval(side*19,6,5,3,'#ec7c57')
            }
            if(boy){
              shape('M-9 9Q0 13 10 8Q7 23 -6 17Z',ink,2);
              oval(4,16,5,4,'#ff8480',1.4);
              line(ink,2.3,-17,-10,-10,-12);
              line(ink,2.3,17,-11,11,-9);
            }else{
              shape('M-15 6Q-10 2 0 6Q10 1 16 6Q11 13 0 9Q-10 14 -15 6Z','#522717',1.5);
              oval(0,4,5,3,skin,1.5);
              shape('M-5 14Q0 20 5 14',null,2.4)
            }
          }
          if(boy){
            shape('M-27 4C-44 -9 -31 -27 -22 -23C-23 -37 -7 -38 -3 -32C1 -44 19 -38 18 -30C32 -34 39 -19 32 -12Q37 1 26 5L21 -13Q14 -6 6 -14Q1 -7 -8 -12Q-15 -4 -21 -10Z','#59321f');
            shape('M-21 -23Q-15 -30 -9 -24M0 -28Q8 -34 13 -27',null,3,'#975639')
          }else{
            shape('M-26 -13L-27 -25C-44 -32 -36 -55 -17 -51C-12 -68 13 -68 19 -51C39 -54 43 -30 27 -25L26 -13Z','#fffdf2',3.3);
            shape('M-24 -25Q0 -30 25 -25L24 -15H-24Z','#ffe4b2',1.8);
            shape('M-10 -29Q-17 -33 -14 -40M12 -29Q18 -34 16 -41',null,2.6,'#edc78d');
            if(!face)shape('M-21 7Q-12 17 -4 9Q5 17 15 9',null,3,'#79452d')
          }
        },stride*.052)
      },lean+stumble*.47)
    })
  }
  function forno(fin,arrival){
    const scale=.28+.72*arrival;
    at(195,212+109*arrival,scale,()=>{
      rect(-125,-180,250,180,'#ffdea2',16,3.8);
      rect(-116,-173,232,42,red,9,3);
      label('IL FORNO',0,-143,28,white);
      rect(-89,-103,178,100,'#e4a462',8,3);
      for(const side of [-1,1]){
        for(let i=0;i<3;i++)line('#a75d3a',3,side*97,-83+i*32,side*116,-83+i*32);
        oval(side*105,-26,13,25,green,2);
        oval(side*116,-25,9,15,'#52a043',2);
        rect(side*108-14,-20,28,20,'#cf5932',4,2.4)
      }
      shape('M-71 -4V-29A71 65 0 0 1 71 -29V-4Z','#d7653b',3);
      for(let j=0;j<=8;j++){
        const a=j*Math.PI/8;
        line('#713719',2.4,68*Math.cos(a),-27-64*Math.sin(a),54*Math.cos(a),-27-48*Math.sin(a))
      }
      shape('M-53 -4V-28A53 48 0 0 1 53 -28V-4Z','#45271e',3.5);
      for(let i=-1;i<=1;i++)at(i*22,-8,.9+.08*Math.sin(fin*13+i),()=>{
        shape('M-11 0Q-21 -10 -10 -27L-6 -19Q2 -25 -3 -46Q10 -38 10 -23L16 -28Q23 -11 11 0Z','#f87326',2);
        shape('M-6 0Q-12 -8 -4 -16L-2 -12L5 -25Q14 -10 6 0Z',gold,0)
      });
      rect(-132,-8,264,13,'#b3633b',6,3);
      for(let j=0;j<12;j++){
        const x=-126+j*21;
        poly(j%2?white:red,1.8,[x,-121],[x+21,-121],[x*1.04+22,-102],[x*1.04,-102]);
        rect(x*1.04,-103,22,15,j%2?white:red,6,1.8)
      }
    })
  }
  function item(id,x,y,scale,t,alpha){
    at(x,y,scale,()=>{
      c.globalAlpha*=alpha;
      const bonus=bonuses.includes(id);
      oval(0,1,bonus?28:51,bonus?7:10,'#48201145');
      if(!bonus){
        oval(0,-2,53,10,'#bd2d1f',2.3);
        for(let i=-3;i<=3;i++)line(white,4,i*12-3,4,i*12+3,-6);
        c.drawImage(atlas[id],-72,-144,144,160)
      }else{
        const phase=t*5+x*.03;
        const dy=Math.sin(phase)*5;
        at(0,dy,1,()=>{
          oval(0,-50,52,52,'#fff9aa58');
          c.drawImage(atlas[id],-72,-144,144,160);
          star(-41,-78,9+Math.sin(phase)*3,'#fffbe4',.16);
          star(42,-30,10-Math.sin(phase)*4,'#fffbe4',.16);
          star(-34,-19,7,gold,.19)
        })
      }
    })
  }
  return {c,street,forno,at,runner,ticket,item,oval,label,rect,line,star}
}
