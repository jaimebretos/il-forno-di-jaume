// La portada sigue siendo HTML sin scripts. La escena viaja en una plantilla
// inerte y se anima solo al llegar desde «Iniciar la fuga».
export function enterForno(board,hero){
 const host=document.getElementById('entrada');
 if(location.hash!=='#entrada'){host.remove();return}
 history.replaceState(null,'',location.pathname+location.search);
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!host.animate){host.remove();return}
 const game=document.querySelector('main'),actors=[];
 const span=2450;
 let stopped=false;
 function finish(){
   if(stopped)return;
   stopped=true;
   document.body.classList.remove('cinema');
   document.removeEventListener('keydown',finish,true);
   window.removeEventListener('resize',finish);
   for(const a of actors)a.cancel();
   host.remove();
   game.inert=false;
   board.style.removeProperty('transform-origin');
   game.querySelector('.hero').style.removeProperty('visibility');
 }
 function play(el,frames,options={}){
   const a=el.animate(frames,{duration:span,fill:'both',...options});
   actors.push(a);
   return a;
 }
 try{
   document.body.classList.add('cinema');
   const root=host.attachShadow({mode:'open'});
   root.append(document.getElementById('menu-copy').content.cloneNode(true));
   host.style.display='block';
   host.style.background='transparent';
   const menu=root.querySelector('main'),scene=root.querySelector('.scene');
   const chef=scene.querySelector('.chef');
   const m=scene.getScreenCTM();
   const target=game.querySelector('.hero circle').getBoundingClientRect();
   const floor=board.getBoundingClientRect();
   const x0=m.e+250*m.a,y0=m.f+250*m.d;
   const x1=target.x+target.width/2,y1=target.y+target.height/2;
   const finalScale=target.width/(300*m.a),side=x1>x0?1:-1;
   const h=Math.min(110,innerHeight*.14);
   const runner=document.createElement('div');
   runner.style.cssText='position:fixed;left:0;top:0;width:'+300*m.a+'px;aspect-ratio:1;pointer-events:none';
   runner.innerHTML='<svg viewBox="100 100 300 300" style="display:block;overflow:visible" stroke="#1a1119" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">'+
     '<g class="front"><ellipse cx="250" cy="410" rx="96" ry="15" fill="#180f21" opacity=".45" stroke="none"/>'+
     '<g fill="#4a2d32" class="feet"><rect x="176" y="350" width="60" height="56" rx="23"/><rect x="264" y="350" width="60" height="56" rx="23"/></g>'+
     '<path d="M133 360Q157 402 250 391Q343 401 367 362" fill="#fff1d2"/>'+
     chef.innerHTML+'<g class="arms" fill="#ffb778"><circle cx="151" cy="337" r="23"/><circle cx="349" cy="337" r="23"/></g></g>'+
     '<g class="topview" transform="translate(100 100) scale(5)" stroke="#271827" stroke-width="3.5"><circle cx="30" cy="30" r="29" fill="#ffcb64" stroke="#ffeca9"/>'+hero+'</g></svg>';
   root.append(runner);
   const skip=document.createElement('button');
   skip.textContent='Saltar animación →';
   skip.style.cssText='position:fixed;right:14px;bottom:max(15px,env(safe-area-inset-bottom));min-height:44px;background:#291c32;color:#ffefcf;border:1px solid #ffd39188;border-radius:22px;font:inherit;padding:0 15px;cursor:pointer';
   root.append(skip);
   game.inert=menu.inert=true;
   host.addEventListener('click',finish);
   document.addEventListener('keydown',finish,true);
   window.addEventListener('resize',finish);
   chef.style.visibility='hidden';
   game.querySelector('.hero').style.visibility='hidden';
   // La cámara apunta a la casilla de inicio real, también si se reanuda otra sala.
   board.style.transformOrigin=(x1-floor.x)+'px '+(y1-floor.y)+'px';
   play(board,[
     {transform:'perspective(850px) rotateX(63deg) scale(2.4)',offset:0},
     {transform:'perspective(850px) rotateX(59deg) scale(2.05)',offset:.33,easing:'ease-out'},
     {transform:'perspective(850px) rotateX(15deg) scale(1.16)',offset:.76,easing:'ease-out'},
     {transform:'perspective(850px) rotateX(0deg) scale(1)',offset:1}
   ]);
   for(const el of game.querySelectorAll('header,aside>*'))play(el,[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0px)'}],{delay:1670,duration:640,easing:'ease-out'});
   for(const el of menu.children)if(el!==scene)play(el,[{opacity:1},{opacity:0}],{delay:175,duration:350});
   play(menu,[{opacity:1},{opacity:0}],{delay:620,duration:690});
   play(scene,[{transform:'translateY(0)'},{transform:'translateY(-42%) scale(.75)'}],{delay:440,duration:910,easing:'ease-in'});
   scene.querySelectorAll('use[href="#bar"]').forEach((el,i)=>play(el,[{transform:'translateX(0)'},{transform:'translateX('+(i<2?-128:128)+'px)'}],{delay:120,duration:415,easing:'ease-in-out'}));
   for(const el of scene.querySelectorAll('use[href="#hand"]'))play(el,[{opacity:1},{opacity:0}],{duration:170});
   play(scene.querySelector('.lock'),[{transform:'translate(239px,373px) rotate(-8deg)'},{transform:'translate(225px,341px) rotate(-28deg)',offset:.32},{transform:'translate(130px,660px) rotate(-95deg)'}],{duration:570});
   play(runner.querySelector('.front'),[{opacity:1},{opacity:0}],{delay:1210,duration:340});
   play(runner.querySelector('.topview'),[{opacity:0},{opacity:1}],{delay:1210,duration:340});
   for(const part of ['.feet rect','.arms circle']){
     runner.querySelectorAll(part).forEach((el,i)=>play(el,[{transform:'translateY(-12px)'},{transform:'translateY(13px)'}],{delay:375,duration:125,iterations:10,direction:!!i===(part==='.feet rect')?'alternate':'alternate-reverse'}));
   }
   function frame(offset,x,y,scale,angle){
     return {offset,transform:'translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) scale('+scale+') rotate('+angle+'deg)'};
   }
   const frames=[frame(0,x0,y0,1,0),frame(.11,x0,y0+8,.94,-5),frame(.23,x0+side*16,y0-h*.47,1.08,6),frame(.36,x0+side*30,y0+h*.65,.83,0)];
   for(let i=1;i<=8;i++){
     const t=i/8;
     frames.push(frame(.36+.07*i,x0+(x1-x0)*t+side*30*(1-t),y0+(y1-y0)*t+h*.65*(1-t)-(i%2?17*(1-t*.54):0),.83+(finalScale-.83)*t,i===8?0:i%2?-6:5));
   }
   frames.push(frame(.96,x1,y1+2,finalScale*.93,0),frame(1,x1,y1,finalScale,0));
   play(runner,frames).finished.then(finish,finish);
 }catch{finish()}
}
