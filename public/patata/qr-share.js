// La invitación que sale de Patata se dibuja localmente. El nombre de la
// carta, las condiciones y la etiqueta privada nunca llegan al lienzo.
async function invitacionSello(canvas,url,code) {
  canvas.width=1080;
  canvas.height=1440;
  const c=canvas.getContext('2d');
  const sello=new Image(), papel=new Image();
  sello.src='/recoger/sello.svg';
  papel.src='/recoger/fibra.svg';
  const [{matrizQR}]=await Promise.all([
    import('./matriz-qr.js'),sello.decode(),
    papel.decode().catch(()=>{}),
    document.fonts.load('800 90px Fraunces').catch(()=>{}),
    document.fonts.load('700 36px Nunito').catch(()=>{})
  ]);
  const vino='#5b1b2c', tinta='#462832', laton='#a57740';
  const oro=c.createLinearGradient(0,0,1080,330);
  for(const [x,color] of [[0,'#bd884c'],[.32,'#ffe6af'],[.52,'#d3a762'],[.81,'#ffe4a9'],[1,'#be8b54']])
    oro.addColorStop(x,color);
  function trazo(d,color,grosor=2) {
    c.strokeStyle=color;c.lineWidth=grosor;c.stroke(new Path2D(d));
  }
  function fondo(d,color) {
    c.fillStyle=color;c.fill(new Path2D(d));
  }
  function texto(t,y,font,color,espacio=0,max=908) {
    c.save();
    c.font=font;c.fillStyle=color;c.textAlign='center';
    c.letterSpacing=espacio+'px';
    c.fillText(t,540+espacio/2,y,max);
    c.restore();
  }
  function lucero(x,y,r,color) {
    c.save();c.translate(x,y);c.scale(r/10,r/10);
    fondo('M0 -12 Q1 -1 10 0 Q1 1 0 12 Q-1 1 -10 0 Q-1 -1 0 -12',color);
    c.restore();
  }
  function reflejo(dibujar) {
    dibujar();c.save();c.translate(1080,0);c.scale(-1,1);dibujar();c.restore();
  }
  // Papel marfil con doble filete, esquinas cóncavas y textura del sobre.
  const marfil=c.createLinearGradient(0,0,950,1440);
  marfil.addColorStop(0,'#f3e5cd');marfil.addColorStop(.38,'#fffaf0');
  marfil.addColorStop(.63,'#fffdf7');marfil.addColorStop(1,'#f8ebd4');
  c.fillStyle=vino;c.fillRect(0,0,1080,1440);
  c.fillStyle=marfil;c.fillRect(24,22,1032,1394);
  trazo('M49 105V1348A43 43 0 0 1 92 1391H988A43 43 0 0 1 1031 1348V105','#b4925b',2.8);
  trazo('M59 106V1340A41 41 0 0 1 100 1381H980A41 41 0 0 1 1021 1340V106','#c0a475',1.3);
  reflejo(()=>lucero(68,1372,10,laton));
  // Solapa de papel vino. Los pliegues terminan bajo el sello.
  const grana=c.createLinearGradient(0,200,880,-112);
  grana.addColorStop(0,'#420f20');grana.addColorStop(.48,'#78273a');grana.addColorStop(1,'#4e1424');
  c.save();
  c.shadowBlur=22;c.shadowOffsetY=9;c.shadowColor='#49201348';
  fondo('M0 0H1080V76L575 236Q540 247 505 236L0 76Z',grana);
  c.restore();
  trazo('M0 61L509 222Q540 232 571 222L1080 61',oro,3);
  trazo('M0 51L509 212Q540 222 571 212L1080 51',oro,1);
  if(papel.naturalWidth) {
    c.save();c.globalAlpha=.065;c.globalCompositeOperation='multiply';
    c.fillStyle=c.createPattern(papel,'repeat');c.fillRect(0,0,1080,1440);c.restore();
  }
  texto('IL FORNO DI JAUME',71,'800 32px Nunito, sans-serif',oro,8);
  c.save();
  c.shadowColor='#37151860';c.shadowBlur=16;c.shadowOffsetY=10;
  c.fillStyle=oro;c.beginPath();c.arc(540,221,104,0,2*Math.PI);c.fill();
  c.restore();
  c.drawImage(sello,442,123,196,196);
  texto('Te invito',445,'800 116px Fraunces, Georgia, serif',vino,-2.5);
  texto('a una pizza',563,'800 126px Fraunces, Georgia, serif',vino,-3);
  texto('Escanea el QR, elige tu pizza',647,'700 38px Nunito, sans-serif',tinta);
  texto('y reserva el día de recogida.',693,'700 38px Nunito, sans-serif',tinta);
  // Espigas grabadas a ambos lados, fuera del margen de lectura.
  reflejo(()=>{
    c.save();c.translate(164,1051);c.rotate(-.16);
    c.lineCap='round';c.lineJoin='round';
    trazo('M39 78C8 36 -15 -63 -5 -169 M26 55Q-11 21 -34 -27 M29 61 Q23 28 40 -16',laton,2.4);
    for(let i=0;i<6;i++) {
      const x=(6-i)**2*.38-7,y=-i*24;
      for(const lado of [-1,1]) {
        c.save();c.translate(x,y);c.scale(lado,1);
        trazo('M1 0Q-1 -19 20 -35Q22 -11 1 0Z M20 -35L28 -55',laton,2.1);
        trazo('M5 -6L14 -23',laton,1.25);
        c.restore();
      }
    }
    trazo('M-6 -145Q-23 -168 -4 -194Q9 -167 -6 -145Z M-4 -194V-217',laton,2);
    c.restore();
    lucero(147,1146,9,laton);
  });
  const matriz=matrizQR(url);
  const paso=Math.floor(479/(matriz.length+8));
  if(!paso)throw Error('El enlace es demasiado largo para la tarjeta.');
  const tam=paso*matriz.length, x0=Math.round(540-tam/2),y0=Math.round(966-tam/2);
  const marco='M319 724H761L782 745V1187L761 1208H319L298 1187V745Z';
  fondo(marco,'#fffef9');trazo(marco,'#b48a51',2);
  c.fillStyle='#28141a';
  matriz.forEach((fila,i)=>fila.forEach((on,j)=>{
    if(on)c.fillRect(x0+j*paso,y0+i*paso,paso,paso);
  }));
  texto(code||'fornodijaume.com',1267,'800 39px Nunito, sans-serif',vino,code?4:1,840);
  reflejo(()=>trazo('M200 1302H507','#b48a51',1.7));
  lucero(540,1302,11,laton);
  texto('PAMPLONA   ·   SOLO RECOGIDA',1354,'800 26px Nunito, sans-serif','#765332',4.1);
}

window.paintInvite=async function(canvas,url,code,reward=null) {
  if(!reward) return invitacionSello(canvas,url,code);
  canvas.width=1080;canvas.height=1440;
  const c=canvas.getContext('2d'),ink='#291a14',red='#bd301d',cream='#fff6e3';
  const box=(x,y,w,h,r,fill,stroke)=>{
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
    if(stroke){c.lineWidth=5;c.strokeStyle=stroke;c.stroke()}
  };
  function text(value,x,y,size,color=ink,font='Fredoka, system-ui, sans-serif',max=932){
    c.fillStyle=color;c.font='bold '+size+'px '+font;c.textAlign='center';c.fillText(value,x,y,max);
  }
  function checks(y){
    c.fillStyle=red;
    for(let i=0;i<40;i++)c.fillRect(60+24*i,y+i%2*24,24,24);
  }
  const logo=new Image();logo.src='/assets/cartoon/logo-forno.svg';
  await Promise.allSettled([logo.decode(),document.fonts.load('bold 56px Fredoka')]);
  box(0,0,1080,1440,0,cream);
  if(logo.naturalWidth)c.drawImage(logo,199,36,112,112);
  text('Il Forno di Jaume',605,115,66,ink,undefined,555);
  checks(178);
  // Tres estrellas vectoriales para que la tarjeta sea igual en iOS y Android.
  const star=(x,y,r)=>{
    c.beginPath();
    for(let i=0;i<10;i++){
      const angle=i*Math.PI/5-Math.PI/2, radius=i%2?r*.54:r;
      c.lineTo(x+Math.cos(angle)*radius,y+Math.sin(angle)*radius);
    }
    c.closePath();c.fillStyle='#ffcb46';c.fill();
    c.lineJoin='round';c.lineWidth=6;c.strokeStyle=ink;c.stroke();
  };
  star(432,312,39);star(540,302,54);star(648,312,39);
  text(reward.label,540,448,84,red);
  const size=600, x=(1080-size)/2, y=562;
  box(x-60,y-48,size+120,size+120,42,ink);
  box(x-60,y-60,size+120,size+120,42,'white',ink);
  const host=document.createElement('div');
  new QRCode(host,{text:url,width:size,height:size,correctLevel:QRCode.CorrectLevel.H});
  const qr=host.querySelector('canvas');
  if(!qr)throw Error('No se pudo generar el QR.');
  c.drawImage(qr,x,y);
  c.font='bold 47px monospace';
  const width=Math.min(956,Math.max(488,c.measureText(code).width+80));
  box(540-width/2,1266,width,93,30,'white',ink);
  text(code,540,1328,47,ink,'monospace',width-64);
  checks(1380);
};
window.saveInvite=async function(canvas,code,share) {
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  if(!blob)throw Error('No se pudo crear la imagen.');
  const file=new File([blob],'invitacion-'+code+'.png',{type:'image/png'});
  if(share && navigator.canShare?.({files:[file]})) {
    try{await navigator.share({files:[file],title:'Tu invitación a Il Forno di Jaume'});return}
    catch(e){if(e.name==='AbortError')return;throw e}
  }
  const link=document.createElement('a'),objectURL=URL.createObjectURL(blob);
  link.href=objectURL;link.download=file.name;link.click();setTimeout(()=>URL.revokeObjectURL(objectURL),1000);
};
