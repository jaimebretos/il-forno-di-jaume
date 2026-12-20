import {efectos} from './efectos.js';
import {gold,paper,ink} from './arte.js';

const escenarios={
  maledizione:['barrio','#bc6176','#4c294d'],vesuvio:['monte','#ff9453','#752c39'],
  premio:['golfo','#59cfcc','#135065'],jurassic:['monte','#bbd965','#235347'],
  golpe:['salon','#6e6db0','#261d40'],amore:['barrio','#ffa487','#923b5f'],
  houston:['cosmos','#404baa','#171638'],encierro:['plaza','#f9b37a','#903529'],
  porcion:['mesa','#46a88b','#13444c'],ayer:['cosmos','#8f65bf','#372354'],
  radio:['salon','#da6492','#432046'],sombra:['salon','#ff9543','#59272e'],
  juicio:['salon','#cf8354','#472235'],belen:['barrio','#3c99a1','#153846'],
  fantasma:['teatro','#585c95','#191739'],mantel:['mesa','#db7354','#782642'],
  pizzaiolo:['teatro','#999999','#33313a']
};
export function decorado(g,id,color,quiet,variant){
  const [type,light,dark]=escenarios[id];
  const {layer}=efectos(g,quiet);
  const fondo=layer(a=>{
    const {path,oval,line,box,place,star}=a;
    const {tint,halo}=efectos(a,quiet);
    box(0,0,390,760,tint(0,740,color,color,light,dark,'#1d1626'));
    halo(variant===1?73:305,289,158,light,.7);
    if(['golfo','barrio','plaza','monte'].includes(type)){
      const x=variant===1?70:317;
      halo(x,260,90,'#ffec93',.6);oval(x,260,34,34,'#fff0b8');
      if(id==='maledizione')oval(x+11,250,30,30,'#904965');
      for(let i=0;i<5;i++){
        const u=(i*173+42)%390,y=247+i*22;
        oval(u,y,49,6,'#fff4d73d');oval(u+5,y-5,24,10,'#fff4d73d')
      }
      path('M-10 410L89 330L145 313L188 268L217 282L234 271L291 323L405 396V478H-10Z',dark+'a6',0);
      if(type==='golfo'){
        box(0,386,390,269,light);
        for(let i=0;i<30;i++)line((i*71)%390,391+i*5,(i*71)%390+30,391+i*5,'#fff4c984',3);
        path('M245 420H337L318 434H258ZM283 348V412H235ZM291 367V413H320Z',paper,3,dark)
      }else if(type==='monte'){
        path('M-10 369Q32 323 105 424T406 389V701H-10Z',dark,0);
        for(let i=0;i<8;i++)place(i*60,519+Math.sin(i*3)*25,1.4,()=>{
          path('M-13 30Q-48 -90 0 -12Q48 -88 14 29Z',light+'55',0)
        },i*.7)
      }else{
        for(let i=0;i<9;i++){
          const x=i*49-19,y=290+((i*53+variant*21)%117);
          box(x+7,y-29,9,36,dark,2);
          box(x,y,49,340,i%2?dark:color,2,2,dark);
          box(x-3,y-9,55,12,dark,2);
          for(let j=0;j<7;j++)for(let k=0;k<2;k++){
            const u=x+9+k*19,v=y+10+33*j;
            box(u,v,11,19,(j+k+variant*i)%3?ink+'80':'#ffce78',3);
            line(u-2,v+18,u+13,v+18,ink,2)
          }
        }
        for(const y of [195,531]){
          for(let i=0;i<22;i++){
            const x=i*19,v=y+Math.sin(x*.008)*38;
            line(x,v,x+19,y+Math.sin((x+19)*.008)*38,dark,3);
            if(type==='plaza')place(x,v,.8,()=>path('M-8 0L8 0L0 19Z',i%2?'#ff4333':paper,1));
            else oval(x,v+4,4,6,i%2?'#ffbf56':paper,1)
          }
        }
      }
    }else if(type==='teatro'||type==='salon'){
      for(let i=0;i<9;i++){
        box(48*i,175,38,413,dark+'66',19);line(10+i*48,195,10+i*48,511,light+'47',3)
      }
      box(0,479,390,281,dark);line(0,479,390,479,light,4);
      for(let i=-5;i<=5;i++)line(195+42*i,484,195+165*i,731,ink+'5c',2);
      for(const d of [0,1])place(d*390,0,1,()=>{
        a.c.scale(d?-1:1,1);
        if(type==='teatro'){
          path('M0 29H147Q120 222 26 381L76 581H0Z',id==='pizzaiolo'?'#484449':'#971f3d',3);
          path('M12 374Q52 217 49 116M34 330Q86 205 89 111',null,8,'#ffffff25');
          box(0,376,32,14,gold,4,2)
        }else path('M30 118L260 473H24Z','#fff2c322',0)
      })
    }else if(type==='mesa'){
      for(let i=0;i<13;i++)for(let j=0;j<2;j++)box(j?i*39:0,j?0:167+i*39,j?19:390,j?760:19,'#fff1c315');
      for(let i=0;i<8;i++)place(i%2?377:14,224+i*43,.8,()=>a.ingredient(i%3?'basil':'tomato',0,0),i*2)
    }else{
      for(let i=0;i<75;i++)star((i*83)%389,170+i*43%389,i%4+1,paper);
      for(const [x,y,r] of [[54,268,41],[359,457,66]])place(x,y,1,()=>{
        oval(0,0,r,r,light,3,dark);oval(-9,-12,r*.6,r*.48,'#ffffff1d');
        oval(0,0,1.5*r,.3*r,null,4,'#ffcd97aa')
      },-.4)
    }
    box(0,0,390,225,tint(0,225,color,color,color,color+'00'));
    box(0,450,390,310,tint(450,310,'#20142700','#201427ae','#1a1223'));
    for(let i=0;i<19;i++)star(i*83%390,96+i*41%84,i%4+2,'#ffffff4d')
  });
  return t=>{
    fondo();
    // Hojas, nieve, chispas o notas. El azar nunca se evalúa dentro del fotograma.
    for(let i=0;i<13;i++){
      const x=(i*119+variant*51+14*Math.sin(i+t))%420-15;
      const y=188+(i*137+(t*(i%4+2)*8))%414;
      if(id==='belen')g.oval(x,y,2,2,paper);
      else if(id==='amore'||id==='jurassic')g.place(x,y,1,()=>g.oval(0,0,3,7,id==='amore'?'#ffbacb':'#e2f390'),t+i);
      else if(id==='radio')g.text(i%2?'♪':'♫',x,y,18,'#ffce9c');
      else g.star(x,id==='vesuvio'?780-y:y,3+Math.sin(t*2+i),i%2?gold:paper)
    }
  }
}
