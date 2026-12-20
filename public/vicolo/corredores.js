const ink='#321c14',white='#fff6df',red='#dc3c25';
export function corredores({at,oval,rect,line,label,shape},sombra=true){
  function runner(x,y,s,boy,t,face,lean=0,stumble=0){
    const skin=boy?'#e79b66':'#f9b37a',shirt=boy?'#35b8e4':red;
    const stride=Math.sin(t),bob=Math.abs(Math.cos(t))*4;
    at(x,y,s,()=>{
      if(sombra)oval(0,0,35,7,'#3b1a1b50');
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
        },stride*.052,1,'cabeza')
      },lean+stumble*.47)
    })
  }
  return runner
}
