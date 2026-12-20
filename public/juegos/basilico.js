import {efectos} from './efectos.js';

const shadow='#061e25',mint='#55ffab',light='#e8ffaf',copper='#f8b346',steel='#23434a';
export function reparto(g,quiet){
  const {c,box,line,path,star,place,oval}=g;
  const {halo,tint,ring}=efectos(g,quiet);

  // Il Basilico. Gorro de cocinero, careta de cerámica de horno y penacho de albahaca.
  function maestro(t,power=0,stunned=false){
    const wave=quiet?0:Math.sin(4*t),spring=quiet?0:Math.sin(6*t);
    const coat=tint(-8,105,'#16d47c','#02714d','#012c30');
    const rim=tint(-67,110,'#fff6b8','#d8892c','#fbd55d');
    for(const dir of [-1,1]){
      c.save();c.scale(dir,1);
      path('M17 15Q77 50 131 26L119 48L149 50Q112 90 43 75Z','#00644b',3,shadow);
      path('M20 17Q69 53 130 27Q89 71 33 51Z','#04ac65',2,shadow);
      path('M20 15Q85 56 123 31',null,2,mint);
      c.restore()
    }
    path('M-65 89L-77 21L-35 2H35L77 21L65 89L0 110Z',coat,5,shadow);
    path('M-47 20L-13 33L-33 71L-14 102L0 110L18 100L35 69L13 34L47 20',shadow,3,shadow);
    path('M-41 18L-21 50L-42 38L-8 91L-6 28M41 18L21 50L42 38L8 91L6 28',coat,2.4,mint);
    for(const dir of [-1,1]){
      c.save();c.scale(dir,1);
      path('M38 4L70 0L94 14L99 36L67 45L53 23Z',rim,4,shadow);
      path('M58 10L73 6L87 17L90 30L76 32Z','#01553e',2,shadow);
      line(64,10,82,28,mint,3);
      for(let j=0;j<3;j++)oval(40+j*2,53+j*12,3,3,copper,1.3,shadow);
      place(84,40,.92,()=>{
        line(0,0,26,19,shadow,37);line(0,0,26,19,'#057352',27);
        line(14,14,30,0,shadow,45);line(14,14,30,0,steel,38);
        line(21,3,34,13,rim,7);
        // Puño con discos de energía que siguen el gesto de los brazos.
        place(32,-10,1,()=>{
          for(let j=0;j<4;j++)box(-18+j*9,-7-j%2*4,11,24,'#2c5355',5,3,shadow);
          box(-21,6,21,11,'#568881',5,2.5,shadow);
          halo(0,-20,33+power*29,mint,.96);
          ring(0,-20,15+power*19,t*dir,mint,8);
          star(0,-20,10+power*20,light)
        },-dir*wave*.14)
      },.13+wave*.15-.67*power);
      c.restore()
    }
    oval(0,54,18,18,shadow,3,rim);oval(0,54,13,13,'#fe6a1e',2,shadow);
    path('M-9 62V56Q-9 41 0 42Q9 41 9 56V62Z',shadow,1);
    path('M-6 61Q-8 56 -2 52L-1 56L3 48Q9 59 4 61Z',light,0);
    // La máscara retrocede y los ojos se cierran al recibir un impacto.
    place(0,stunned?-8:wave*2,1,()=>{
      path('M-46 -32L-55 -70Q-76 -82 -57 -104Q-44 -115 -27 -106Q-20 -123 1 -122Q23 -124 30 -106Q55 -117 65 -94Q71 -78 53 -68L46 -32Z',tint(-119,83,'#68ff9e','#13b16a','#015940'),4,shadow);
      path('M-58 -86Q-50 -111 -29 -99Q-14 -126 24 -106M-24 -88L-18 -62M27 -97L21 -67',null,4,'#a4ffc0');
      path('M-47 -40L-50 -67Q0 -55 50 -67L47 -40Z','#044b3c',3,shadow);
      path('M-46 -57Q0 -48 46 -57',null,4,rim);
      path('M-41 -50Q0 -37 41 -50L49 -15L36 18L0 39L-36 18L-49 -15Z',rim,4,shadow);
      path('M-38 -41Q0 -28 38 -41L42 -19L34 11L0 32L-34 11L-42 -19Z',tint(-41,70,'#184342','#020f1b','#193431'),3,shadow);
      for(const dir of [-1,1]){
        c.save();c.scale(dir,1);
        path('M7 5L19 0L17 13L4 22Z','#145b48',1.8,mint);
        path('M35 -36Q26 -25 7 -24L1 -14L8 -13L35 -22Z',steel,1,shadow);
        if(stunned)path('M10 -12L19 -17L29 -10',null,3,light);
        else{
          halo(19,-13,23,mint,.63);
          path('M4 -9L34 -19Q28 -2 9 -7Z',light,1.5,mint);
          line(16,-11,32,-16,'#fff',3)
        }
        c.restore()
      }
      // Dos hojas, distintivo de la casa.
      place(0,-50,1,()=>{
        path('M0 5Q-39 4 -32 -28Q-4 -28 0 5Z','#09ac60',2,shadow);
        path('M0 5Q-7 -28 24 -34Q32 -8 0 5Z',mint,2,shadow);
        path('M-22 -17L0 4L17 -22',null,2.5,'#01603e');
        star(0,4,8,'#fff8bf')
      },spring*.052)
    },stunned?-.14:wave*.04,1,'cabeza')
  }

  // Cometa y Centella, una pareja de guardianes con distintas siluetas y estelas.
  function hero(t,variant=0,punch=0){
    const fire=variant===0,hue=fire?'#ff542b':'#6b78ff',shine=fire?'#ffcf51':'#7efcff';
    const k=quiet?0:Math.sin(t*13);
    for(let i=0;i<4;i++)line(-40,-20+16*i,-105-i%3*13+k*6,-20+16*i,shine,4-i*.64);
    place(-13,-12,1,()=>{
      path('M6 -6Q-25 -50 -65 -24Q-83 -17 -100 -27L-82 -5L-97 1Q-63 25 -31 5L10 15Z',hue,3,shadow);
      path('M-10 -10Q-39 -34 -63 -19L-74 -13Q-38 -22 -23 -6Z',shine,0)
    },k*.13);
    for(const dir of [-1,1]){
      const foot=-44+(dir+1)*9;
      line(-11,7,foot,19*dir+k*3,shadow,17);
      line(-11,7,foot,19*dir+k*3,'#222549',11);
      line(foot,19*dir,foot-13,19*dir+5,shadow,17);
      line(foot,19*dir,foot-13,19*dir+5,hue,11)
    }
    path('M-23 -8L1 -23L21 -4L13 14L-20 15Z',hue,3,shadow);
    if(!fire)path('M9 -35Q-8 -69 -50 -40Q-71 -26 -88 -42Q-66 -5 -21 -26Z','#9bf5fa',3,shadow);
    oval(12,-23,22,22,fire?'#f7b578':'#b87555',3,shadow);
    path('M-10 -14L-18 -26L-8 -25L-14 -44Q0 -36 2 -49Q21 -51 34 -30L9 -28L8 -11Z',hue,3,shadow);
    path('M4 -29L35 -30L33 -18L14 -19Z','#182632',2,shadow);
    line(15,-24,31,-25,shine,4);
    path('M19 -12Q24 -7 28 -12',null,2,shadow);
    const x=34+punch*25;
    line(0,2,x,-1,shadow,17);line(0,2,x,-1,shine,11);
    box(x-6,-14,24,24,hue,9,3,shadow);
    line(x-7,-11,x-7,8,shadow,3);
    halo(x+12,-1,29,shine,.62);star(x+11,-1,13+6*punch,'#fff')
  }
  return {maestro,hero}
}
