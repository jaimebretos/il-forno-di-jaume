const ink='#382239', white='#fff6db', gold='#ffcc43', red='#e54835', mint='#24ae92';
const pick=a=>a[Math.floor(Math.random()*a.length)];
export function paint(canvas){
  const c=canvas.getContext('2d',{alpha:false});
  const ratio=Math.min(2,window.devicePixelRatio||1);
  canvas.width=390*ratio;canvas.height=760*ratio;
  c.scale(ratio,ratio);c.lineJoin=c.lineCap='round';
  function finish(color,w=0){
    if(color){c.fillStyle=color;c.fill()}
    if(w){c.lineWidth=w;c.strokeStyle=ink;c.stroke()}
  }
  function rect(x,y,w,h,color,r=0,b=0){
    c.beginPath();c.roundRect(x,y,w,h,r);finish(color,b)
  }
  function oval(x,y,w,h,color,b=0){
    c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);finish(color,b)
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
    c.fillStyle=color;c.font='900 '+size+'px system-ui,sans-serif';c.textAlign='center';c.fillText(msg,x,y)
  }
  const time=pick([0,1,2]),night=time===2;
  const sky=c.createLinearGradient(0,0,0,220);
  sky.addColorStop(0,['#41bff3','#fb7360','#211942'][time]);
  sky.addColorStop(1,['#fff7cb','#ffdf89','#9077b3'][time]);
  const fronts=Array.from({length:28},()=>pick(['#f69562','#ffd076','#ef8476','#fff0ad','#86cfc6','#ecaa89']));
  const washing=Array.from({length:8},()=>pick([red,white,'#4ab8ed',gold]));
  function street(d){
    rect(0,0,390,225,sky);
    oval(234,123,27,27,night?white:'#fff2a1');
    if(night)for(let i=0;i<32;i++)oval((i*73)%390,30+i*47%121,1,1,white);
    for(const [x,y] of [[122,116],[276,95],[180,143]]){
      oval(x,y,31,5,'#fff6dd88');oval(x+7,y-4,14,7,'#fff6dd88')
    }
    poly('#816887',0,[60,204],[142,176],[178,146],[195,151],[206,149],[232,168],[314,197]);
    poly('#ab8290',0,[178,146],[195,151],[181,156],[166,174],[135,185]);
    rect(0,192,390,36,'#37a4bb');
    for(let i=0;i<18;i++)rect(104+i*43%180,194+i*11%21,14,1,white);
    for(let i=0;i<16;i++){
      const y=203-i*17%11,x=102+i*13;
      rect(x,y,15,20,fronts[i]);rect(x+4,y+3,4,6,ink)
    }
    rect(0,218,390,550,night?'#786983':'#d99b76');
    // Stone paving recedes towards the bay.
    for(let i=0;i<15;i++){
      let k=(i+(d%1))/15, y=218+590*k*k;
      line('#49263a33',1+k*2,0,y,390,y);
      for(let j=-4;j<=4;j++){
        const x=195+(j+(i+Math.floor(d))%2*.5)*(20+100*k);
        line('#49263a22',1.8,x,y,x+(x-195)*.13,y+80*k);
      }
    }
    for(const side of [-1,1]){
      c.save();c.translate(195,218);c.scale(side,1);
      poly('#ffdaa1',2,[32,0],[45,0],[322,545],[285,545]);
      for(let i=0;i<8;i++){
        const n=Math.floor(d/4), f=d/4-n;
        const x=48*Math.pow(1.52,i+f-1), w=x*.52;
        if(x>196)break;
        const idx=(i-n+2800+(side+1)*6)%28;
        c.save();c.transform(1,1.66,0,1,x,(x-48)*1.66);
        const h=101+x*2.35;
        rect(0,-h,w+1,h,fronts[idx],0,1);
        rect(0,-h,w*.17,h,'#64344925');
        rect(0,-6,w,6,'#935050');
        const a=w/50;
        for(let j=0;j<Math.min(3,Math.floor(h/(76*a)));j++){
          const y=-a*45-j*a*75;
          c.save();c.transform(1,-.46-j*.7,0,1,0,0);
          rect(w*.22,y,w*.56,42*a,night?gold:'#37415a',3*a,1.4);
          rect(w*.46,y,2*a,40*a,white);
          if(j){
            for(const z of [.05,.81])rect(w*z,y,7*a,39*a,mint,0,1);
            rect(0,y+35*a,w,5*a,white,1,1.5);
            for(let m=1;m<6;m++)line(ink,1,m*w/6,y+23*a,m*w/6,y+35*a);
            line(ink,2,0,y+23*a,w,y+23*a);
            if(idx%2)at(w*.34,y+24*a,a,()=>{
              oval(-4,-6,5,7,'#348447');oval(4,-8,6,8,'#5da642');oval(1,-12,4,4,red);rect(-6,-4,12,8,'#d75632',1,1)
            })
          }else for(let m=0;m<6;m++)rect(m*w/6,y-3*a,w/6,10*a,m%2?white:red,2,1);
          c.restore()
        }
        c.restore()
      }
      c.restore()
    }
    if(night)rect(0,0,390,760,'#2414474d');
    for(let i=0;i<2;i++){
      const y=i===0?78:13;
      for(let j=0;j<14;j++){
        const x=j*30, h=y+Math.sin(j*Math.PI/13)*29;
        line(ink,1.8,x,h,x+30,y+Math.sin((j+1)*Math.PI/13)*29);
        if(i||night)oval(x,h+5,4,6,'#fff499',1.5);
        else if(j%2===1)at(x,h,1,()=>{
          poly(washing[(j-1)/2],1.6,[-9,0],[-18,6],[-14,14],[-9,11],[-9,26],[9,26],[9,11],[14,14],[18,6],[9,0],[4,0],[0,4],[-4,0])
        },.14*Math.sin(d*.5+j))
      }
    }
    for(const side of [-1,1]) for(let i=0;i<10;i++){
      const z=((i+d%1)/10)**2;
      line('#ffefbfaa',1+z*4,195+side*(12+z*66),218+z*540,195+side*(12+z*66+z*5),218+z*574)
    }
  }
  function ticket(){
    rect(-24,-14,48,28,gold,4,2.4);rect(-20,-10,40,20,'#ffe899',3,1);
    label('★',-4,6,17);line(ink,1,12,-9,12,9)
  }
  function runner(x,y,s,boy,t,face,lean=0,stumble=0){
    const skin=boy?'#d5885b':'#f3ac72',shirt=boy?'#40bbed':red;
    const stride=Math.sin(t),bob=Math.abs(Math.cos(t))*4;
    at(x,y,s,()=>{
      oval(0,1,33,7,'#321a354d');
      at(0,-bob,1,()=>{
        for(const side of [-1,1]){
          const z=side*stride, foot=side*11+z*4;
          line(ink,15,side*9,-37,foot,-9-z*8);
          line('#434773',9,side*9,-37,foot,-9-z*8);
          rect(foot-8,-14-z*8,18,11,white,5,2.5);
          rect(foot-6,-10-z*8,13,4,'#c67a54',2);
          const hand=-41+z*10;
          line(ink,16,side*17,-62,side*28,hand);
          line(shirt,10,side*17,-62,side*28,hand);
          oval(side*28,hand,7,7,skin,2.5)
        }
        rect(-21,-74,42,44,shirt,11,3);rect(-19,-38,38,5,white,2);
        if(boy)label('10',0,-44,23,white);
        else {
          line(white,5,-12,-72,9,-38);line(white,5,12,-72,-9,-38);
          rect(-6,-49,12,7,white,3,1)
        }
        for(const side of [-1,1])oval(side*25,-88,7,9,skin,2);
        oval(0,-92,27,26,skin,3);
        if(!face)rect(-26,-111,52,39,'#492633',14,2);
        for(let i=-2;i<=2;i++)oval(i*11,-109+Math.abs(i)*3,10,11,'#492633',1.5);
        if(!boy){
          rect(-25,-123,50,19,white,6,2.5);
          for(let i=-1;i<=1;i++)oval(i*18,-126-Math.abs(i===0)*7,15,14,white,2.4);
          rect(-27,-130,54,10,white,5)
        }
        if(face){
          for(const side of [-1,1]){
            oval(side*10,-91,3,5,ink);oval(side*17,-85,5,3,'#eb7956')
          }
          oval(0,-80,8,5,ink);oval(2,-77,5,4,'#ff7781')
        }
      },lean+stumble*.47)
    })
  }
  function item(id){
    if(id==='caja'){
      for(let i=-1;i<=1;i++){oval(i*19,-34,11,11,red,2);label('✦',i*19,-39,15,'#206335')}
      rect(-32,-31,64,30,'#d18341',3,3);
      rect(-34,-29,68,9,'#ffca73',1,2);rect(-34,-14,68,9,'#ffca73',1,2);
      for(const x of [-27,17])rect(x,-32,10,31,'#af5a31',2,2)
    }else if(id==='moto'){
      for(const x of [-23,23]){oval(x,-10,11,11,ink);oval(x,-10,5,5,white)}
      rect(-34,-35,38,22,mint,10,3);rect(-29,-41,32,8,ink,4);
      line(ink,9,0,-15,17,-15);line(ink,10,17,-15,22,-51);
      line(mint,5,17,-15,22,-51);rect(10,-25,26,10,mint,5,2);
      line(ink,4,22,-51,9,-55);oval(25,-50,8,8,gold,3)
    }else if(id==='mesa'){
      line(ink,6,0,-36,0,-3);line(ink,6,-17,-3,17,-3);
      oval(0,-33,34,11,white,3);rect(-32,-33,64,14,red,3,2);
      for(let i=-2;i<=2;i++)rect(i*12-3,-32,6,12,white);
      rect(-7,-57,14,20,mint,4,2);oval(0,-60,9,7,'#ff838a',2)
    }else if(id==='agua'){
      oval(0,-6,38,12,'#50b7eb',2);oval(11,-8,14,4,'#b3edff')
    }else if(id==='gato'){
      poly('#f39738',2,[-19,-27],[-19,-51],[-7,-42],[7,-42],[19,-51],[19,-27]);
      oval(0,-16,20,16,'#e98634',2);oval(0,-30,21,15,'#ffb34e',2);
      for(const s of [-1,1]){oval(9*s,-31,3,4,ink);oval(10*s,-4,7,4,white,2)}
      oval(0,-25,3,2,ink)
    }else{
      oval(0,-25,24,24,'#fff4be',3);oval(0,-25,21,21,white,3);
      if(id==='café'){
        oval(11,-25,7,6,white,2);rect(-13,-31,24,18,'#fdac54',6,2);oval(-1,-30,12,4,'#632d26',2);
        line(ink,2,-14,-11,15,-11)
      }else if(id==='tomate'){oval(0,-23,14,13,red,2);label('✦',0,-29,22,'#227943')}
      else if(id==='queso'){oval(-4,-23,12,11,'#fffefa',2);oval(7,-20,9,9,'#fffefa',2)}
      else at(0,-25,1,()=>{oval(0,0,9,16,mint,2);line(ink,2,0,0,0,16)},.6)
    }
  }
  return {c,street,at,runner,ticket,item,oval,label,rect,line,night}
}
