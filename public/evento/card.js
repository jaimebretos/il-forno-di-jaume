export const christmas={
  title:'Comida especial de Navidad',date:'2026-12-27',time:'',place:'',theme:'navidad',
  menu:'Cata de vinos\nMenú especial degustación\nPostres',capacity:'',open:false
};
export function day(date){
  const d=new Date(date+'T12:00:00Z');
  return isNaN(d)?'Fecha por definir':d.toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Madrid'});
}
export function paint(canvas,event,url){
  canvas.width=1080;canvas.height=1440;
  const c=canvas.getContext('2d'), festive=event.theme==='navidad';
  const green=festive?'#123e32':'#55221e',paper='#fff4e0',gold='#ffd379',red='#b63223',ink='#2b1b14';
  function rect(x,y,w,h,r,color){
    c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
  }
  function line(color,width,...points){
    c.beginPath();c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.stroke();
  }
  function dot(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
  function spark(x,y,r){
    c.beginPath();
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,b=i%2?r*.25:r;
      c.lineTo(x+b*Math.cos(a),y+b*Math.sin(a));
    }
    c.fillStyle=gold;c.fill();
  }
  function type(value,y,size,color=ink,family='Fredoka',max=894){
    c.font='700 '+size+'px '+family+', system-ui, sans-serif';c.textAlign='center';c.fillStyle=color;
    c.fillText(value,540,y,max);
  }
  rect(0,0,1080,1440,0,green);
  rect(32,32,1016,1376,62,gold);rect(36,36,1008,1368,58,green);
  for(const flip of [false,true]){
    c.save();if(flip){c.translate(1080,0);c.scale(-1,1)}
    if(festive){
      for(const [x,y,a] of [[15,19,.14],[4,24,1.19],[8,37,.67]]){
        c.save();c.translate(x,y);c.rotate(a);
        line('#79aa70',8,0,0,235,0);
        for(let i=0;i<10;i++){
          const n=i*20;
          for(const side of [-1,1])line(i%2?'#92bc80':'#57956b',11,n,0,n+55,side*(49-i*3));
        }
        c.restore();
      }
      for(const [x,y] of [[90,96],[136,116],[103,143]]){
        dot(x,y,24,'#731b22');dot(x,y-4,21,'#df4434');dot(x-6,y-11,6,paper);
      }
      line(gold,3,179,174,179,272);
      rect(166,263,26,24,6,gold);dot(179,319,41,gold);dot(179,319,36,red);
      line(gold,6,147,311,162,326,179,311,195,326,211,311);
    }
    for(const [x,y,r] of [[252,172,17],[83,354,12],[282,306,8],[110,232,6],[133,1330,18],[204,1354,7]])spark(x,y,r);
    c.restore();
  }
  type('Il Forno di Jaume',118,50,paper);
  type('I N V I T A C I Ó N',188,27,gold,'Nunito');
  const words=event.title.trim().split(/\s+/);
  const split=words.length>1 && event.title.length>15;
  let mid=1;
  for(let i=1;i<words.length;i++)if(Math.abs(words.slice(0,i).join(' ').length-event.title.length/2)<Math.abs(words.slice(0,mid).join(' ').length-event.title.length/2))mid=i;
  if(split)type(words.slice(0,mid).join(' '),281,76,paper,'Fredoka',594);
  type(split?words.slice(mid).join(' '):event.title,split?377:336,98,gold,'Fredoka',606);
  rect(70,424,940,851,50,paper);
  const date=day(event.date);
  type(date[0].toUpperCase()+date.slice(1)+(event.time?' · '+event.time:''),503,44,red,'Fredoka',860);
  const items=event.menu.split('\n').filter(x=>x.trim());
  items.forEach((s,i)=>type(s,599+(i-(items.length-1)/2)*42,35,green,'Nunito',820));
  for(let x=112;x<967;x+=28)line('#cca673',4,x,701,x+11,701);
  for(const x of [70,1010])dot(x,701,26,green);
  rect(280,724,520,520,32,'white');
  if(url){
    const host=document.createElement('div');
    new QRCode(host,{text:url,width:424,height:424,correctLevel:QRCode.CorrectLevel.H});
    c.drawImage(host.querySelector('canvas'),328,772);
  }else{
    dot(540,976,148,green);spark(540,942,62);
    type('Vista previa',1058,35,paper);
  }
  type(event.place||'Il Forno di Jaume',1356,40,paper,'Nunito',610);
}
