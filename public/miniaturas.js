// Ilustraciones pensadas para 54–165 px. Cada pareja de coordenadas marca el centro de una pieza.
window.miniaturaForno = (() => {
  const motifs = {
    basil: '<path fill="#318345" d="M-18 15Q-22-17 17-17Q26 15-18 15Z"/><path d="M-15 12L9-9" stroke="#badd74"/>',
    aove: '<path fill="#ffce30" d="M0-12Q16 8 0 10Q-15 8 0-12Z"/><path stroke="#fff4b1" d="M-3 1v3"/>',
    pepperoni: '<circle r="19" fill="#b7281c"/><circle r="14" fill="#ed4930" stroke="none"/><path stroke="#ffac74" stroke-width="5" d="M-7-5h1M5-8h1M1 6h1"/>',
    onion: '<path stroke="#762255" stroke-width="10" d="M-22 8Q0-22 22 8"/><path stroke="#f8a5cc" stroke-width="4" d="M-22 8Q0-22 22 8"/>',
    mushroom: '<path fill="#f3d9ac" d="M-7 0l-3 17q10 5 20 0L7 0"/><path fill="#a96c44" d="M-21 4C-22-25 21-25 21 4Q0 11-21 4Z"/><path stroke="#f6c691" d="M-12-5Q-9-10-4-10"/>',
    arugula: '<path fill="#519541" d="M0 24Q-24 5-9 7Q-25-13-7-6Q-10-27 2-27Q16-25 8-7Q25-13 9 7Q26 4 0 24Z"/><path stroke="#c6df71" d="M0 22V-12"/>',
    gorgonzola: '<path fill="#fffada" d="M-20-10L10-16L20 9L-8 17L-19 9Z"/><path stroke="#57837c" stroke-width="5" d="M-13-6l7 3-2 6M7-5l-3 8 7 1"/>',
    cebolla_caramelizada: '<path stroke="#79311a" stroke-width="11" d="M-21 4Q-9-18 0-4T23-6"/><path stroke="#e4832b" stroke-width="4" d="M-21 3Q-9-19 0-5T23-7"/>',
    prosciutto: '<path fill="#e9837b" d="M-25-14Q-14-23 1-13T23-12L27 12Q16 22-1 13T-24 13Z"/><path stroke="#ffddd0" stroke-width="6" d="M-20 6Q-11 0 1 7T21 7"/><path stroke="#af4945" d="M-11-12L-7-2"/>',
    olive:'<circle r="10" stroke="#352529" stroke-width="10"/>',
    fresas:'<path fill="#eb3631" d="M0 24C-35-9-15-23 0-17C20-25 31-4 0 24Z"/><path fill="#448640" d="M-14-20L-5-17L0-27L5-17L15-20L7-9L0-13L-7-9Z"/><path stroke="#ffdc8a" stroke-width="4" d="M-9-5v1M8-5v1M0 6v1"/>',
    pistacho_picado:'<path fill="#bada56" d="M-10-5L0-10L5 2L-6 6Z"/><path fill="#5b7729" d="M5 8l6-6 4 9-7 2Z"/>'
  };
  const layouts = {
    basil:[[-45,-52,18],[34,-56,78],[65,13,140],[10,56,-20],[-60,31,101],[-4,-3,14]],
    aove:[[0,-71,14],[69,-27,33],[43,53,4],[-34,63,-29],[-73,-8,-15],[22,9,25]],
    pepperoni:[[-25,-65],[35,-59],[69,-8],[48,49],[-7,70],[-60,38],[-68,-24],[-17,-10],[16,18]],
    onion:[[-52,-43,-40],[9,-35,25],[57,22,112],[-25,36,164]],
    mushroom:[[-32,-58,-36],[31,-59,27],[68,-7,65],[43,51,-19],[-14,68,31],[-60,29,-44],[-65,-25,-14],[-1,-3,12]],
    arugula:[[-3,-61,45],[40,-18,36],[12,47,45],[-38,3,-23]],
    gorgonzola:[[-31,-58,30],[37,-47,67],[62,21,-4],[-2,61,24],[-63,17,93],[-7,-1,18]],
    cebolla_caramelizada:[[3,-32,-12],[65,-22,70],[36,48,-32],[-37,45,33],[-60,-24,52],[-2,28,-6]],
    prosciutto:[[-39,-50,-15],[36,-52,37],[59,20,-28],[-1,64,28],[-64,5,74],[0,2,18]],
    olive:[[-5,-79],[68,-25],[-38,57],[35,14],[-65,-26]],
    fresas:[[0,-66,10],[58,-32,65],[57,36,112],[0,67,175],[-59,35,243],[-60,-32,302],[0,0,-22]],
    pistacho_picado:[[33,-63],[-38,-63,81],[72,1,118],[32,61,80],[-33,62],[-70,1,79],[20,-25],[-21,22]]
  };
  const cache = new Map();
  return pizza => {
    const keys = Object.keys(pizza.toppings || {}).filter(k=>pizza.toppings[k]>0);
    if (!keys.every(k=>Object.hasOwn(motifs,k))) return pizza.img;
    const key=JSON.stringify([pizza.base,pizza.cheese,pizza.toppings]);
    if(cache.has(key)) return cache.get(key);
    const sauce=({tomato:'#d33820',white:'#f7d998',pistachio_cream:'#92b953'})[pizza.base];
    if(!sauce || !keys.length) return pizza.img;
    let art='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-128 -128 256 256" fill="none" stroke="#422519" stroke-linecap="round" stroke-linejoin="round" stroke-width="4"><circle cy="3" r="120" fill="#b56530"/><circle cy="-2" r="118" fill="#f7b755" stroke-width="5"/><circle r="102" stroke="#ffdc88" stroke-width="9" fill="'+sauce+'"/>';
    for(let i=0;i<23;i++) art+='<ellipse transform="rotate('+i*360/23+')" cy="'+(105+i*7%10)+'" rx="'+(3+i*3%7)+'" ry="'+(2+i%4)+'" fill="'+['#914520','#ffe4a0','#66341b','#cd7025'][i%4]+'" stroke="none"/>';
    for(let i=0;i<Number(pizza.cheese)*16;i++) art+='<rect transform="rotate('+i*137+') translate(0 '+(17+i*31%63)+') rotate('+i*43+')" x="-18" y="-6" width="36" height="12" rx="6" fill="#fff9df" stroke="#eeb578" stroke-width="1"/>';
    for(const k of Object.keys(layouts)) if(keys.includes(k)){
      const coords=layouts[k];
      const count=['pepperoni','mushroom'].includes(k)&&pizza.toppings[k]===1?5:coords.length;
      for(const [x,y,a=0] of coords.slice(0,count)) art+='<g transform="translate('+x+' '+y+') rotate('+a+')">'+motifs[k]+'</g>';
    }
    const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(art+'</svg>');
    cache.set(key,url);
    return url;
  };
})();
