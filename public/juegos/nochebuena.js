import {gold,paper,red} from './arte.js';
import {efectos} from './efectos.js';

const snow='#f7ffff',night='#111c40';
const lights=['#ff5549','#fbd571','#60efbd','#fff6cb'];
export function nochebuena(a,quiet,weather){
  const {c,line,place,box,oval,path,star}=a;
  const {layer,tint,halo,spark}=efectos(a,quiet);
  const flakes=Array.from({length:98},()=>[Math.random()*390,Math.random()*760,.3+Math.random()*2.2]);
  const nightSky=layer(b=>{
    const {sky,oval,path,star,box,line}=b;
    const {halo,tint}=efectos(b,quiet);
    const [top,bottom]=weather==='aurora'?['#0b192e','#267778']:weather==='temporal'?['#17162f','#756298']:['#101932','#48669e'];
    sky(top,bottom,415);
    box(0,273,390,193,tint(273,183,'#d58abe00','#ff9386','#ffc267'));
    halo(298,216,126,'#fed79a',.48);
    oval(298,216,55,55,tint(160,111,'#fffce2','#ffd47d'),1.8,'#fff1c8');
    for(const [x,y,r] of [[288,247,6],[330,225,12],[272,189,7],[306,199,4],[268,232,3]])oval(x,y,r,r,'#ffd57b88');
    for(let i=0;i<78;i++)star(i*43%390,i*71%347,1+i%4,paper);
    path('M-25 388L121 293L146 303L167 300L308 374L390 316V480H0Z','#395385',1.8,night);
    path('M44 344L121 293L146 303L167 300L243 340L176 323L161 334L133 310L129 322L111 313Z','#eaefff',0);
    path('M-20 354L109 394L157 363L244 383L419 332V432H-22Z','#22375b',0);
    for(let i=0;i<106;i++)box(i*41%391,387+(i*79)%42-13*Math.sin(i),1+i%4,2,lights[i%4],1);
    box(0,428,390,332,tint(428,263,'#345987','#1d2b56','#112348'));
    for(let j=0;j<52;j++){
      const x=j*37%390,y=429+j*17%115;
      line(x,y,x+12+j%4*4,y,j%3?'#7cacf5a6':'#ffb96a99',2)
    }
  });
  const harbor=layer(b=>{
    const {box,oval,path,line,place}=b;
    for(let j=0;j<12;j++){
      const x=j*33,y=62+j*53%29;
      box(x,y,34,132,'#16244a',0);
      box(x,y,34,4,'#ecdffd',2);
      for(let i=0;i<6;i++)box(x+6+10*(i%3),y+9+13*Math.floor(i/3),5,7,(j+i)%3?'#ffe499':'#9c7491',1)
    }
    // Cúpula de San Francesco di Paola y campanarios en el paseo marítimo.
    place(212,72,1,()=>{
      oval(0,0,48,42,'#527592',2,night);
      path('M-47 -5Q0 -82 48 -5Q0 -24 -47 -5Z',snow,2,night);
      box(-6,-53,12,16,'#faca64',3,2,night);line(0,-54,0,-66,night,2);line(-4,-61,4,-61,night,2);
      box(-50,-6,100,54,'#98768b',0,2,night);
      for(const dir of [-1,1]){
        const x=65*dir;
        box(x-11,-27,22,82,'#a8858e',2,2,night);box(x-12,-39,24,14,'#5e779c',6,2,night);
        box(x-5,-23,10,21,'#ffd875',5,1.8,night);line(x,-42,x,-52,night,2)
      }
      path('M-65 14L0 -12L65 14Z',snow,2,night);
      for(let k=0;k<8;k++)box(-52+14*k,15,7,43,'#ffd58f',1,1.5,night)
    })
  },390,195);
  function fairy(x,y,w,bend,t,n=10){
    c.save();c.translate(x,y);
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(w/2,2*bend,w,0);
    c.strokeStyle=night;c.lineWidth=2;c.stroke();
    for(let i=0;i<n;i++){
      const f=(i+.5)/n,u=f*w,v=f*(1-f)*4*bend;
      const col=lights[i%4],size=quiet?3.5:3.6+Math.sin(t*4+i*2)*.7;
      line(u,v,u,v+5,night,2);
      halo(u,v+8,size*3,col,.62);
      oval(u,v+8,size,size*1.25,col,1,night);
      oval(u-1,v+6,1,1.5,snow)
    }
    c.restore()
  }
  let lastTime=0,drift=0,fall=0;
  function snowing(t,wind,storm=false){
    if(quiet)return;
    const dt=Math.max(0,Math.min(.1,t-lastTime));
    lastTime=t;
    drift+=dt*wind*.81;fall+=dt*(storm?81:32);
    for(const [x,y,r] of flakes){
      const u=(x+r*drift+5000+6*Math.sin(t+y))%410-10;
      const v=(y+fall*r)%772-6;
      if(storm)line(u,v,u+wind*.14,v+4,'#ddfaffaa',r);
      else oval(u,v,r,r,'#ffffffcd')
    }
  }
  function tree(x,y,s,t,lit,top=true){
    place(x,y,s,()=>{
      box(-12,-37,24,41,'#8a4926',3,3,night);
      for(let i=0;i<4;i++){
        const w=104-i*17;
        place(0,-24-44*i,w/100,()=>{
          path('M-100 0Q-48 -34 -8 -101Q-1 -119 9 -101Q53 -28 100 0Q42 22 -100 0Z',
            tint(-93,110,'#00a272','#07513f','#00313b'),3,night);
          path('M-100 0Q-56 -32 -44 -48Q-37 -36 -16 -51Q-20 -38 3 -44Q34 -32 41 -52Q62 -21 100 0Q62 5 41 -14Q18 0 0 -12Q-22 4 -47 -11Q-67 4 -100 0Z',snow,1,night)
        });
        if(lit>i)fairy(-w*.8,-52-i*44,w*1.6,20,t+i,8-i);
        for(let j=-2;j<=2;j++){
          const u=j*w*.32,v=-30-i*44-Math.abs(j)*6;
          oval(u,v,6,6,(i+j)%2?red:gold,1.5,night);oval(u-2,v-2,2,2,snow)
        }
      }
      if(top){
        halo(0,-218,48,gold,.75);spark(0,-218,23,gold)
      }
    })
  }
  function gift(x,y,s,color=red){
    place(x,y,s,()=>{
      box(-21,-32,42,32,color,4,2,night);box(-24,-38,48,10,color,3,2,night);
      box(-4,-38,8,38,gold);path('M0 -38C-34 -40 -18 -68 0 -38C21 -67 34 -41 0 -38Z',null,4,gold)
    })
  }
  function skyScene(t,dist,storm){
    nightSky();
    const shimmer=quiet?0:Math.sin(t*.6)*19;
    if(weather==='aurora')place(0,155+shimmer,1,()=>{
      path('M-12 24Q78 -56 161 -1T403 -34V-118H-12Z',tint(-69,93,'#4ef5d900','#52ffcb66'),0);
      path('M-12 33Q78 -47 161 8T403 -25',null,4,'#6492e560')
    });
    if(weather==='temporal'||storm)box(0,0,390,490,tint(0,460,'#141744dd','#3447615e','#33445700'));
    const shift=quiet?0:(dist*.19+184)%390;
    place(0,368,1,()=>{harbor(-shift,0);harbor(390-shift,0)});
    fairy(-12,63,414,27,t,17);
    if(!quiet){
      const p=t%7/1.35;
      if(p<1){
        const x=412-444*p,y=128+144*p;
        line(x,y,x+78,y-25,'#ffecaa88',2);star(x,y,9,paper)
      }
    }
  }
  return {tree,gift,skyScene,snowing,fairy}
}
