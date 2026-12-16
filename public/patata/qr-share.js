window.paintInvite=async function(canvas,url,code,reward=null) {
  canvas.width=1080;canvas.height=1440;
  const c=canvas.getContext('2d'),ink='#291a14',red='#bd301d',cream='#fff6e3';
  const box=(x,y,w,h,r,fill,stroke)=>{
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
    if(stroke){c.lineWidth=5;c.strokeStyle=stroke;c.stroke()}
  };
  function text(value,x,y,size,color=ink,font='Fredoka, system-ui',max=932){
    c.fillStyle=color;c.font='bold '+size+'px '+font;c.textAlign='center';c.fillText(value,x,y,max);
  }
  function checks(y){
    c.fillStyle=red;
    for(let i=0;i<40;i++)c.fillRect(60+24*i,y+i%2*24,24,24);
  }
  const logo=new Image();logo.src='/assets/cartoon/logo-forno.svg';
  await Promise.allSettled([logo.decode(),document.fonts.load('bold 56px Fredoka')]);
  box(0,0,1080,1440,0,cream);
  box(0,0,1080,78,0,ink);
  text('P A M P L O N A    /    S O L O   R E C O G I D A',540,49,26,cream,'monospace');
  if(logo.naturalWidth)c.drawImage(logo,245,101,96,96);
  text('Il Forno di Jaume',596,167,55,ink,undefined,485);
  checks(220);
  if(reward){
    box(363,282,354,80,40,'#ffcb46',ink);
    text('★  ★  ★',540,344,60,ink,'system-ui');
    text(reward.label,540,435,81,red);
    text(reward.preview?'MUESTRA · SIN VALOR':'LA COSECHA DORADA',540,506,36,ink,'monospace');
  } else {
  text('¡Te espera',427,386,113,ink,undefined,690);
  text('una pizza!',427,493,113,red,undefined,690);
  c.save();c.translate(885,395);c.rotate(.15);
  box(-108,-108,216,216,108,'#ffcb46',ink);
  text('MASA',0,-43,26,ink,'monospace');
  text('48 h',0,18,62);text('MADRE',0,60,26,ink,'monospace');c.restore();
  }
  box(210,557,660,660,42,ink);
  box(210,545,660,660,42,'white',ink);
  const host=document.createElement('div');
  new QRCode(host,{text:url,width:540,height:540,correctLevel:QRCode.CorrectLevel.H});
  const qr=host.querySelector('canvas');
  if(!qr)throw Error('No se pudo generar el QR.');
  c.drawImage(qr,270,605);
  text(code,540,1282,46,ink,'monospace',900);
  text(reward?.preview?'Este QR abre la prueba de La Fattoria.':'Escanea el QR y elige tu franja de recogida.',540,1341,37);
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
