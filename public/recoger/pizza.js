window.FornoArt = (() => {
  const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = n => Number(n).toFixed(2).replace('.',',')+' €';
  const icon = i => /^\/assets\/cartoon\/[\w-]+\.svg$/.test(i?.icon)?i.icon:'/assets/cartoon/ing-basil.svg';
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
    for(let i=0;i<11*p.cheese;i++){
      const [x,y]=point(i,18+i*19%46,11,i*.22);
      parts+='<circle cx="'+x+'" cy="'+y+'" r="'+(14+i%6)+'" fill="#fff1cd" stroke="#e9b466" stroke-width="1.5"/>';
    }
    let j=0;
    for(const [id,n] of Object.entries(p.toppings||{}).sort(([a],[b])=>Number(a==="fresas")-Number(b==="fresas"))){
      const ing=ingredients.find(v=>v.id===id);
      for(let k=0;k<n;k++,j++)for(let i=0;i<6;i++){
        const size=id==="fresas"?55:36;
        const [x,y]=id==="fresas"?point(i,52,6,j*.33):point(i,i===0?17+j*4:46+(i*9+j*11)%22,6,j*2.52);
        parts+='<image href="'+icon(ing)+'" width="'+size+'" height="'+size+'" x="'+(x-size/2)+'" y="'+(y-size/2)+'" transform="rotate('+(i*47+j*23)+' '+x+' '+y+')"/>';
      }
    }
    return '<svg role="img" aria-label="Pizza '+esc(p.name)+'" viewBox="0 0 200 200">'+parts+'</svg>';
  }
  return {esc,money,icon,pizza};
})();
