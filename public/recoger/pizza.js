window.FornoArt = (() => {
  const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = n => Number(n).toFixed(2).replace('.',',')+' €';
  const icon = i => /^\/assets\/cartoon\/[\w-]+\.svg$/.test(i?.icon)?i.icon:'/assets/cartoon/ing-basil.svg';
  const isYolk = ing => ing?.icon === '/assets/cartoon/ing-yema.svg';
  function pizza(p,ingredients) {
    const base=IFJ_MENU.BASES.find(b=>b.id===p.base);
    function point(i,r,n,angle=0) {
      const t=2*Math.PI*i/n+angle;
      return [100+r*Math.sin(t),100+r*Math.cos(t)];
    }
    let parts='<circle cx="100" cy="100" r="95" fill="#ec9942" stroke="#291a14" stroke-width="4"/><circle cx="100" cy="100" r="89" fill="#ffc76c"/>';
    for(let i=0;i<31;i++){
      const [x,y]=point(i,85+i%4,31);
      parts+='<circle cx="'+x+'" cy="'+y+'" r="'+(1+i%4)+'" fill="#934421"/>';
    }
    parts+='<circle cx="100" cy="100" r="78" fill="'+(base?.color||'#c8321e')+'" stroke="#8a401b" stroke-width="2"/>';
    if(Number(p.cheese)>0){
      const baseStrips = [
        {x:22,y:28,w:18,h:4.2,r:-28},{x:46,y:20,w:20,h:4.2,r:18},{x:66,y:32,w:17,h:4.0,r:52},
        {x:18,y:50,w:19,h:4.2,r:15},{x:42,y:44,w:21,h:4.4,r:-16},{x:64,y:54,w:18,h:4.2,r:-34},
        {x:28,y:68,w:19,h:4.2,r:26},{x:50,y:74,w:20,h:4.2,r:-12},{x:34,y:34,w:16,h:3.8,r:48},
        {x:58,y:40,w:17,h:4.0,r:-42},{x:38,y:60,w:18,h:4.0,r:62},{x:66,y:68,w:16,h:3.8,r:22},
        {x:24,y:40,w:15,h:3.8,r:-55},{x:54,y:62,w:17,h:4.0,r:-24}
      ];
      const extraStrips = [
        {x:30,y:20,w:18,h:4.2,r:32},{x:58,y:24,w:17,h:4.0,r:-22},{x:72,y:44,w:17,h:4.2,r:75},
        {x:16,y:60,w:16,h:4.0,r:-38},{x:48,y:34,w:19,h:4.2,r:8},{x:32,y:52,w:18,h:4.2,r:-48},
        {x:60,y:74,w:17,h:4.0,r:40},{x:40,y:78,w:18,h:4.0,r:-20},{x:22,y:74,w:15,h:3.8,r:-15},
        {x:46,y:52,w:19,h:4.2,r:36},{x:68,y:24,w:15,h:3.8,r:-60},{x:26,y:30,w:16,h:4.0,r:68}
      ];
      const strips = Number(p.cheese) === 1 ? baseStrips : [...baseStrips, ...extraStrips];
      parts+='<g transform="translate(24 24) scale(1.52)" fill="#FFFDF7" stroke="#EFE6D5" stroke-width=".6" opacity=".95">'+strips.map(s=>
        `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="${s.h/2}" transform="rotate(${s.r} ${s.x+s.w/2} ${s.y+s.h/2})"/>`
      ).join('')+'</g>';
    }
    let j=0,center="";
    for(const [id,n] of Object.entries(p.toppings||{}).sort(([a],[b])=>Number(a==="fresas")-Number(b==="fresas"))){
      const ing=ingredients.find(v=>v.id===id);
      if(isYolk(ing)){
        for(let k=0;k<n;k++){
          const x=n===1?100:(k===0?78:122);
          center+='<image href="'+icon(ing)+'" width="50" height="50" x="'+(x-25)+'" y="75"/>';
        }
        continue;
      }
      for(let k=0;k<n;k++,j++)for(let i=0;i<6;i++){
        const size=id==="fresas"?55:36;
        const [x,y]=id==="fresas"?point(i,52,6,j*.33):point(i,i===0?17+j*4:46+(i*9+j*11)%22,6,j*2.52);
        parts+='<image xlink:href="'+icon(ing)+'" href="'+icon(ing)+'" width="'+size+'" height="'+size+'" x="'+(x-size/2)+'" y="'+(y-size/2)+'" transform="rotate('+(i*47+j*23)+' '+x+' '+y+')"/>';
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="200" height="200" style="height:auto" role="img" aria-label="Pizza '+esc(p.name)+'" viewBox="0 0 200 200">'+parts+center+'</svg>';
  }
  return {esc,money,icon,pizza,isYolk};
})();
