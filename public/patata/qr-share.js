window.paintInvite=async function(canvas,url,code) {
  canvas.width=1080;canvas.height=1440;
  const c=canvas.getContext('2d');
  const box=(x,y,w,h,r,fill,stroke)=>{
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
    if(stroke){c.lineWidth=5;c.strokeStyle=stroke;c.stroke()}
  };
  c.fillStyle='#FFF4E0';c.fillRect(0,0,1080,1440);
  box(35,35,1010,1370,45,'#F6DFB5','#2B1B14');
  box(58,58,964,1324,32,'#FFF4E0');
  // Flour speckles and the warm cartoon palette match the pizza illustrations.
  c.fillStyle='#F6DFB5';
  for(let i=0;i<36;i++){c.beginPath();c.arc(85+(i*137)%920,105+(i*193)%1220,3+i%5,0,Math.PI*2);c.fill()}
  box(95,105,110,110,55,'#2B1B14');
  c.textAlign='center';c.fillStyle='#FFF4E0';c.font='bold 48px system-ui';c.fillText('IF',150,178);
  c.textAlign='left';c.fillStyle='#2B1B14';c.font='bold 38px system-ui';c.fillText('Il Forno di Jaume',235,174);
  c.textAlign='center';c.font='bold 79px system-ui';c.fillText('Este es tu QR',540,330);
  c.font='32px system-ui';c.fillText('Tu próxima pizza empieza aquí.',540,397);
  box(265,470,550,550,30,'#FFFFFF','#2B1B14');
  const host=document.createElement('div');
  new QRCode(host,{text:url,width:450,height:450,correctLevel:QRCode.CorrectLevel.H});
  const qr=host.querySelector('canvas');
  if(!qr)throw Error('No se pudo generar el QR.');
  c.imageSmoothingEnabled=false;c.drawImage(qr,315,520,450,450);c.imageSmoothingEnabled=true;
  c.fillStyle='#2B1B14';c.font='bold 33px monospace';c.fillText(code,540,1091);
  c.font='28px system-ui';c.fillText('Escanea, elige tu pizza y reserva tu franja.',540,1150);
  const pizza=new Image();pizza.src='/assets/cartoon/pizza-margherita.svg';
  try {
    await pizza.decode();c.drawImage(pizza,435,1180,210,165);
  } catch {
    // The QR and invitation remain complete if the decorative image cannot load.
  }
  c.font='bold 19px system-ui';c.fillStyle='#8A4B24';c.fillText('MASA MADRE · HECHA A MANO · IL FORNO',540,1360);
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
