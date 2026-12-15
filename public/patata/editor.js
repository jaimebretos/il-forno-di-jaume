window.FornoEditor=function(root,menu,ingredients,save,disabled){
  const {esc,money,pizza,icon}=FornoArt;
  const css=document.createElement('style');
  css.textContent=`
  .fe{font:700 15px Nunito,system-ui;color:#2b1b14;min-width:0}
  .fe button,.fe input,.fe select,.fe textarea{min-height:44px;border:1px solid #ad9476;border-radius:12px;padding:8px;background:#fffdfa;color:inherit;font:inherit;max-width:100%}
  .fe button{min-width:44px;cursor:pointer}.fe button:disabled{opacity:.42;cursor:default}
  .fe .accent{color:white;background:#b62d1b;border:2px solid #2b1b14;padding:10px 16px}
  .fe .row{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:8px 0}
  .fe .tile{background:#fff8e9;border:1px solid #dcc6a6;padding:10px;border-radius:16px}
  .fe .grow{flex:1;min-width:110px;overflow-wrap:anywhere}
  .fe .tile svg{width:62px}.fe .row strong{font-size:17px}
  dialog.fe{width:min(94vw,800px);max-width:94vw;background:#fff4e0;margin:auto;padding:16px;border:2px solid #2b1b14;border-radius:20px;max-height:92dvh;overflow:auto}
  dialog.fe::backdrop{background:#271610aa}body:has(dialog.fe[open]){overflow:hidden}
  .fe .preview{position:sticky;top:-16px;background:#fff4e0;border-bottom:1px solid #d6bc98;padding:8px 0;z-index:1}
  .fe .preview svg{width:clamp(72px,19vw,122px);display:block}.fe .preview{flex-wrap:nowrap}
  .fe label{display:block;font-size:14px}.fe label input,.fe select,.fe textarea{display:block;width:100%;margin:4px 0 10px;font-size:16px}
  .fe .grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:7px}
  .fe .ing{display:flex;align-items:center;gap:5px;font-size:14px;background:#fffdf6;padding:5px;border-radius:12px}
  .fe .ing span{flex:1}.fe img{width:32px}.fe .ing button{padding:0}
  .fe button[aria-pressed=true]{background:#285e34;color:white}
  .fe .bottom{position:sticky;bottom:-16px;padding:10px 0;background:#fff4e0;justify-content:space-between}
  .fe small{display:block;font:600 13px Nunito,system-ui;letter-spacing:0}
  `;
  if(!document.getElementById('fe-style')){css.id='fe-style';document.head.append(css)}
  root.classList.add('fe');
  const btn=(title,label,key,i,off=false)=>'<button type="button" aria-label="'+esc(title)+'" data-'+key+'="'+i+'" '+(off?'disabled':'')+'>'+label+'</button>';
  function list(){
    root.innerHTML='<div class="row"><strong class="grow">Pizzas · '+menu.length+'/10</strong><button data-new '+(menu.length>=10?'disabled':'')+'>+ Crear pizza</button></div>'+
      menu.map((p,i)=>'<div class="row tile">'+pizza(p,ingredients())+'<div class="grow">'+esc(p.name)+'<small>'+money(p.price)+' · '+(p.active===false?'Oculta':'Visible')+'</small></div><div class="row">'+btn('Subir '+p.name,'↑','up',i,!i)+btn('Bajar '+p.name,'↓','down',i,i===menu.length-1)+btn('Editar '+p.name,'Editar','edit',i)+'</div></div>').join('')+
      '<div class="row"><button class="accent" data-save>Guardar carta</button><small>Aplica los cambios de cada pizza y guarda la carta al terminar.</small></div>';
    const counter=document.getElementById('featured-count-label');if(counter)counter.textContent=menu.length;
  }
  root.onclick=e=>{
    const d=e.target.closest('button')?.dataset;if(!d)return;
    if('new' in d)return edit(-1);
    if('edit' in d)return edit(+d.edit);
    if('save' in d)return save();
    if('up' in d||'down' in d){const i=+(d.up??d.down);menu.splice(i+(d.up!=null?-1:1),0,menu.splice(i,1)[0]);list()}
  };
  function edit(index){
    const p=index<0?{id:'destacada_'+Date.now(),name:'',price:10,desc:'',base:'tomato',cheese:1,toppings:{},active:true,tags:[],img:'/assets/cartoon/pizza-margherita.svg'}:structuredClone(menu[index]);
    const dialog=document.createElement('dialog');dialog.className='fe';dialog.setAttribute('aria-label','Editar pizza');
    const all=ingredients(), total=()=>Object.values(p.toppings).reduce((a,b)=>a+Number(b),0);
    const options=(values,current)=>values.map(([k,v])=>'<option value="'+esc(k)+'" '+(k==current?'selected':'')+'>'+esc(v)+'</option>').join('');
    const styles=['margherita','diavola','tartufata','quattro','prosciutto'].map(v=>['/assets/cartoon/pizza-'+v+'.svg',v]);
    if(!styles.some(([v])=>v===p.img))styles.push([p.img,'Actual']);
    dialog.innerHTML=`<form>
      <div class="row preview"><div id="drawing"></div><div class="grow" id="caption"></div><button type="button" aria-label="Cerrar sin aplicar" id="cancel">×</button></div>
      <div class="grid2"><label>Nombre<input name="titlePizza" required maxlength="60" placeholder="Ej. La de Jaume" value="${esc(p.name)}"></label>
      <label>Precio (€)<input name="price" type="number" step=".01" min=".01" required value="${p.price}"></label>
      <label>Base<select name="base">${options(IFJ_MENU.BASES.map(b=>[b.id,b.name]),p.base)}</select></label>
      <label>Mozzarella · aparte<select name="cheese">${options([[0,'Sin mozzarella'],[1,'Normal'],[2,'Doble']],p.cheese)}</select></label></div>
      <div class="row"><strong class="grow">Ingredientes</strong><button type="button" id="selected">Ver selección</button></div>
      <label>Buscar ingrediente<input type="search" placeholder="Escribe un nombre…" id="query"></label>
      <div id="choices" class="grid2"></div>
      <div class="row"><strong class="grow">Descripción</strong><button type="button" id="auto">Usar ingredientes</button></div>
      <textarea name="desc" maxlength="180" rows="3" aria-label="Descripción" placeholder="Si la dejas vacía se usará la receta">${esc(p.desc)}</textarea>
      <div class="grid2"><label>Distintivo<input name="badge" maxlength="24" placeholder="Ej. Pizza Dulce" value="${esc(p.badge)}"></label>
      <label>Ilustración para la web clásica<select name="img">${options(styles,p.img)}</select></label></div>
      <div class="row" id="tags"></div>
      <label>Estado<select name="active">${options([['yes','Visible'],['no','Oculta']],p.active===false?'no':'yes')}</select></label>
      <div class="row bottom"><button id="remove" type="button">${index<0?'Descartar':'Eliminar'}</button><button class="accent">Aplicar pizza</button></div>
    </form>`;
    document.body.append(dialog);
    const find=s=>dialog.querySelector('#'+s),form=dialog.querySelector('form'),fields=form.elements;
    let selected=false;
    const desc=()=>[IFJ_MENU.BASES.find(b=>b.id===p.base)?.name,['','Mozzarella','Doble mozzarella'][p.cheese],...Object.entries(p.toppings).map(([k,n])=>(n===2?'Doble ':'')+(all.find(i=>i.id===k)?.name||k))].filter(Boolean).join(', ').slice(0,180);
    function preview(){
      p.base=fields.base.value;p.cheese=Number(fields.cheese.value);p.name=fields.titlePizza.value.trim();p.price=Number(fields.price.value);
      find('drawing').innerHTML=pizza(p,all);
      find('caption').innerHTML='<strong>'+esc(p.name||'Nueva pizza')+'</strong><small>'+money(p.price)+' · '+total()+'/5 dosis</small>';
    }
    const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    function choices(){
      find('choices').innerHTML=all.map((i,j)=>{
        const n=p.toppings[i.id]||0,off=disabled().has(i.id);
        if(selected&&!n||!norm(i.name).includes(norm(find('query').value)))return '';
        return '<div class="ing"><img src="'+icon(i)+'" alt=""><span>'+esc(i.name)+(off?'<small>Sin stock</small>':'')+'</span>'+btn('Quitar '+i.name,'−','less',j,!n)+n+btn('Añadir '+i.name,'+','more',j,off||n>=2||total()>=5)+'</div>';
      }).join('')||'<p>Sin ingredientes en esta selección.</p>';
    }
    find('choices').onclick=e=>{
      const d=e.target.closest('button')?.dataset;if(!d)return;
      const key=all[d.more??d.less].id;
      const n=(p.toppings[key]||0)+(d.more!=null?1:-1);
      if(n)p.toppings[key]=n;else delete p.toppings[key];preview();choices();
    };
    find('query').oninput=choices;
    find('selected').onclick=()=>{selected=!selected;find('query').value='';find('selected').textContent=selected?'Ver todos':'Ver selección';choices()};
    find('auto').onclick=()=>fields.desc.value=desc();
    for(const tag of new Set(['Vegetariano','Vegano','Picante',...p.tags])){
      const b=document.createElement('button');b.type='button';b.textContent=tag;b.setAttribute('aria-pressed',p.tags.includes(tag));
      b.onclick=()=>{p.tags=p.tags.includes(tag)?p.tags.filter(t=>t!==tag):[...p.tags,tag];b.setAttribute('aria-pressed',p.tags.includes(tag))};
      find('tags').append(b);
    }
    form.oninput=preview;
    form.onsubmit=e=>{
      e.preventDefault();preview();
      if(!p.name||total()>5||/[<>]/.test(p.name+fields.desc.value+fields.badge.value))return alert('Revisa el nombre, las dosis y los signos < o >.');
      p.desc=fields.desc.value.trim()||desc();p.active=fields.active.value==='yes';p.img=fields.img.value;p.badge=fields.badge.value.trim();
      if(index<0)menu.push(p);else menu[index]=p;
      dialog.close();list();
    };
    find('cancel').onclick=()=>dialog.close();
    find('remove').onclick=()=>{
      if(index>=0){
        if(menu.length===1)return alert('Debe quedar una pizza.');
        if(!confirm('¿Eliminar esta pizza de la carta?'))return;
        menu.splice(index,1);list();
      }
      dialog.close();
    };
    dialog.onclose=()=>dialog.remove();preview();choices();dialog.showModal();
  }
  list();
};
