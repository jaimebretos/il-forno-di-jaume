// La dedicatoria se escribe expresamente en la tarjeta. Nunca se toma de la
// etiqueta privada ni del saludo que verá la persona al abrir la carta.
let recursosTarjeta;
async function prepararTarjeta() {
  const sello=new Image(), papel=new Image();
  sello.src='/recoger/sello.svg';
  papel.src='/recoger/fibra.svg';
  const [{matrizQR}]=await Promise.all([
    import('./matriz-qr.js'),sello.decode(),papel.decode().catch(()=>{}),
    document.fonts.load('500 132px Cormorant').catch(()=>{}),
    document.fonts.load('italic 500 122px Cormorant').catch(()=>{}),
    document.fonts.load('110px Firma').catch(()=>{}),
    document.fonts.load('600 30px Nunito').catch(()=>{})
  ]);
  return {sello,fibra:trama(papel),matrizQR};
}
// Safari bloquea la exportación si el patrón sale directamente de un SVG.
// La fibra pasa antes por un lienzo propio.
function trama(papel) {
  if(!papel.naturalWidth)return null;
  const paso=document.createElement('canvas');
  paso.width=paso.height=160;
  paso.getContext('2d').drawImage(papel,0,0,160,160);
  return paso;
}

async function invitacionSello(canvas,url,code,nombre='') {
  recursosTarjeta??=prepararTarjeta().catch(error=>{recursosTarjeta=null;throw error});
  const {sello,fibra,matrizQR}=await recursosTarjeta;
  canvas.width=1080;
  canvas.height=1440;
  const c=canvas.getContext('2d');
  const vino='#55192c', tinta='#462c30', laton='#886234';
  function texto(t,y,estilo,tam,familia,color,espacio=0) {
    c.save();
    c.textAlign='center';c.fillStyle=color;c.letterSpacing=espacio+'px';
    c.font=estilo+' '+tam+'px '+familia;
    const ancho=c.measureText(t).width;
    if(ancho>898)c.font=estilo+' '+Math.floor(tam*898/ancho)+'px '+familia;
    c.fillText(t,540+espacio/2,y,910);
    c.restore();
  }

  const marfil=c.createRadialGradient(515,630,160,540,705,970);
  marfil.addColorStop(0,'#fffdf7');marfil.addColorStop(1,'#f8efdf');
  c.fillStyle=marfil;c.fillRect(0,0,1080,1440);
  if(fibra) {
    c.save();c.globalAlpha=.062;c.globalCompositeOperation='multiply';
    c.fillStyle=c.createPattern(fibra,'repeat');c.fillRect(0,0,1080,1440);c.restore();
  }
  const oro=c.createLinearGradient(0,110,1080,1040);
  oro.addColorStop(0,'#a58149');oro.addColorStop(.52,'#e1c592');oro.addColorStop(1,'#ad8852');
  c.strokeStyle=oro;c.lineWidth=2;c.strokeRect(39,39,1002,1362);

  // Un borde de lacre ligeramente irregular alrededor del sello original.
  c.save();
  c.translate(540,191);
  const lacre=new Path2D();
  for(let i=0;i<180;i++) {
    const a=i*Math.PI/90;
    const r=93+3*Math.sin(5*a)+2*Math.cos(8*a)+1.2*Math.sin(11*a);
    lacre.lineTo(r*Math.cos(a),r*Math.sin(a));
  }
  lacre.closePath();
  const cera=c.createLinearGradient(-55,-74,43,82);
  cera.addColorStop(0,'#a54b51');cera.addColorStop(.24,'#691527');
  cera.addColorStop(.75,'#500f24');cera.addColorStop(1,'#822638');
  c.save();c.shadowColor='#43201252';c.shadowBlur=15;c.shadowOffsetY=8;
  c.fillStyle=cera;c.fill(lacre);c.restore();
  c.strokeStyle='#5e1b2b';c.lineWidth=2;c.stroke(lacre);
  c.drawImage(sello,-84,-84,168,168);
  c.restore();

  const serif='Cormorant, Georgia, serif';
  const para=nombre.trim().replace(/\s+/g,' ')||'ti';
  texto('Una pizza',422,'500',141,serif,vino,-3);
  texto('para '+para,566,'italic 500',nombre.trim()?115:126,serif,vino,-1);
  texto('Tú eliges cuál y cuándo.',682,'500',48,serif,tinta);
  texto('Yo enciendo el horno.',737,'500',48,serif,tinta);

  // Módulos enteros y margen de lectura de al menos cuatro módulos por lado.
  const matriz=matrizQR(url);
  const paso=Math.floor(366/(matriz.length+8));
  if(!paso)throw Error('El enlace es demasiado largo para la tarjeta.');
  const tam=paso*matriz.length, x0=Math.round(540-tam/2),y0=Math.round((code?937:957)-tam/2);
  c.fillStyle='#341522';
  matriz.forEach((fila,i)=>fila.forEach((on,j)=>{
    if(on)c.fillRect(x0+j*paso,y0+i*paso,paso,paso);
  }));
  if(code)texto(code,1144,'600',28,'Nunito, sans-serif',laton,3.2);
  texto('Jaume',code?1253:1240,'400',code?106:119,'Firma, cursive',vino);
  texto('fornodijaume.com',1340,'500',34,serif,'#745432',3.3);
}

window.paintInvite=async function(canvas,url,code,reward=null,nombre='') {
  if(!reward) return invitacionSello(canvas,url,code,nombre);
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
  // Sin toBlob, que puede tardar segundos y dejar caducar el permiso del toque.
  const datos=canvas.toDataURL('image/png').split(',')[1];
  if(!datos)throw Error('No se pudo crear la imagen.');
  const file=new File([Uint8Array.from(atob(datos),x=>x.charCodeAt(0))],'invitacion-'+code+'.png',{type:'image/png'});
  if(share && navigator.canShare?.({files:[file]})) {
    try{await navigator.share({files:[file],title:'Tu invitación a Il Forno di Jaume'});return}
    catch(e){if(e.name==='AbortError')return}
  }
  // Sin menú de compartir, o si el móvil lo rechaza, la imagen se descarga.
  const link=document.createElement('a'),objectURL=URL.createObjectURL(file);
  link.href=objectURL;link.download=file.name;
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(objectURL),60000);
};
// Devuelve false si hubo que mostrar el enlace para copiarlo a mano.
window.copyInvite=async function(url) {
  try{await navigator.clipboard.writeText(url);return true}
  catch{prompt('Mantén pulsado el enlace para copiarlo:',url);return false}
};
