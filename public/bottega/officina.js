import {model,limits,defaults,scad,stl} from './indicador.js';

const fmt=n=>n.toLocaleString('es-ES',{maximumFractionDigits:2});
const mm=n=>fmt(n)+' mm';
const polygon=(p,color)=>`<polygon points="${p.map(x=>x.join(',')).join(' ')}" fill="${color}"/>`;
export function drawing(m,plan=false){
  const {width:w,depth:d,height:h,inicio,meta,fondo,points}=m;
  const scale=Math.min(plan?2.45:2.55,158/h),left=(plan?150:136)-w*scale;
  const y=v=>199-v*scale,x=v=>left+v*scale;
  const label=`Indicador de ${mm(h)} de alto. Inicio a ${mm(inicio)}. Meta a ${mm(meta)} desde la mesa.`;
  const face=points.map(([a,b])=>[x(a),y(b)]);
  const back=face.map(([a,b])=>[a-d*scale*.43,b-d*scale*.28]);
  const side=face.map((p,i)=>{
    const j=(i+1)%face.length;
    return polygon([p,face[j],back[j],back[i]],p[1]===face[j][1]?'#ffce77':'#b24129')
  }).join('');
  const marks=[[inicio,'Inicio'],[meta,'Meta']];
  const r=y(meta)-34;
  return `<svg class="draft" viewBox="0 0 360 236" role="img" aria-label="${label}" stroke="#30201c" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
    <path d="M17 200H343" stroke="#7198ad" stroke-width="1.4"/>
    ${plan?`<g stroke="#36617d" stroke-width="1.2" fill="none">
      <path d="M${left} 212v9m0-4h${w*scale}m0-5v9M${left-12} ${y(h)}H25m0 0v${h*scale}m-4 0h8M21 ${y(h)}h8"/>
      <rect x="214" y="${y(h)}" width="${d*scale}" height="${h*scale}" fill="#f3c88a"/>
      <path d="M214 212v9m0-4h${d*scale}m0-5v9"/>
      ${marks.map(([v])=>`<path d="M150 ${y(v)}h${64+d*scale}" stroke-dasharray="3 4"/>`).join('')}
      </g>
      <g text-anchor="middle" fill="#204766" stroke="none">
        <text transform="translate(18 ${y(h/2)}) rotate(-90)">${mm(h)}</text>
        <text x="${x(w/2)}" y="232">${mm(w)}</text><text x="${214+d*scale/2}" y="232">${mm(d)}</text>
        <text x="185" y="23">ALZADO · PERFIL</text></g>`:
    `<ellipse cx="${x(w/2)-5}" cy="197" rx="${w*scale*.68}" ry="8" fill="#225074" opacity=".15" stroke="none"/>
      <rect x="152" y="${r}" width="174" height="${199-r}" rx="9" fill="#fafdff" fill-opacity=".72"/>
      <path d="M156 ${y(inicio)}h166V${y(fondo)-1}H156Z" fill="#ffdb88" stroke="none"/>
      <path d="M156 ${y(meta)}h166V${y(inicio)}H156Z" fill="#ffeac0" fill-opacity=".74" stroke="none"/>
      <rect x="144" y="${r-5}" width="190" height="13" rx="6" fill="#78afa0"/>
      <path d="M157 ${r}h45" stroke="#c6f5da"/>
      <path d="M177 ${y(fondo+0.45*(inicio-fondo))}h8m20 6h2m19-8h4m18 4h3m12-5h7m14 4h2" stroke="#d88c43" stroke-width="4"/>
      <path d="M164 ${r+16}V${y(inicio)-4}" stroke="#fff" stroke-width="5"/>
      ${polygon(back,'#c35c37')}${side}`}
    ${polygon(face,plan?'#f3c88a':'#ef7542')}
    ${!plan?`<path d="M${x(12)} ${y(h-4)}V${y(9)}M${x(4)} ${y(2.5)}H${x(33)}" stroke="#ffb466" stroke-width="2.5"/>
      <path d="M${x(25)} ${y(inicio)}h${scale*8}m0 ${y(meta)-y(inicio)}h-${scale*8}" stroke="#fff0bd"/>`:''}
    ${marks.map(([v,name],i)=>{
      const tx=plan?284:193,ty=y(v)+(i?-10:14);
      return `<path d="M${x(w)} ${y(v)}H${tx-16}l11 ${ty-y(v)}" stroke="#254764" stroke-width="1.4" stroke-dasharray="4 3" fill="none"/>
      <circle cx="${x(w)}" cy="${y(v)}" r="3" fill="#fffbee" stroke-width="1.5"/>
      <text x="${tx}" y="${ty+4}" fill="#1b374a" stroke="none">${plan?'':name+' · '}${mm(v)}</text>`
    }).join('')}
    </svg>`
}

// Se conserva en la URL la configuración de la pieza que se está viendo.
export function fromHash(s=''){
  if(!/^\d{1,2}-\d{1,2}-\d{2,3}$/.test(s))return model();
  const [fondo,masa,subida]=s.split('-').map(Number);
  try{return model({fondo,masa,subida})}catch{return model()}
}
const key=m=>[m.fondo,m.masa,m.subida].join('-');
const labels={fondo:'Fondo elevado',masa:'Espesor de masa',subida:'Subida que quieres marcar'};
function field(m,k){
  const [min,max]=limits[k];
  return `<label>${labels[k]} <span>(mm)</span>
    <input name="${k}" inputmode="numeric" min="${min}" max="${max}" type="number" step="1" value="${m[k]}" required>
    <small>De ${min} a ${max} mm</small></label>`
}
export function configure(root,hash){
  let m=fromHash(hash),plan=false;
  root.innerHTML=`<div class="build officina">
    <div class="plan">
      <div class="viewbar"><button type="button" aria-pressed="true">En la caja</button><button type="button" aria-pressed="false">Plano</button></div>
      <div class="drawing"></div><div class="paper"></div>
      <div class="dims"></div>
    </div>
    <form class="settings" novalidate>
      <h2>Ajusta las dos marcas</h2>
      <div class="fields">${field(m,'fondo')}${field(m,'masa')}</div>
      <label>${labels.subida} <b class="rise"></b>
        <input type="range" min="${limits.subida[0]}" max="${limits.subida[1]}" value="${m.subida}" name="subida"></label>
      <p class="reading" role="status"></p>
      <div class="downloads"><button type="button" class="pill" data-format="stl">Descargar STL ↓</button><button type="button" data-format="scad">OpenSCAD ↓</button></div>
      <div class="extra-actions"><button type="button" class="reset">Restablecer</button><button type="button" class="toPaper">Imprimir ficha</button></div>
    </form>
  </div>
  <details class="how"><summary>¿Desde dónde mido?</summary>
  <p>El fondo elevado es la distancia desde la mesa hasta la cara interior de la base. El espesor de masa va desde esa base hasta la superficie de la masa. La subida se aplica solo al espesor.</p></details>`;
  const q=s=>root.querySelector(s),form=q('form'),buttons=[...root.querySelectorAll('[data-format]')];
  const views=[...root.querySelectorAll('.viewbar button')];
  function paint(){
    const v=Object.fromEntries([...form.elements].filter(el=>el.name).map(el=>[el.name,el.valueAsNumber]));
    q('.rise').textContent='+'+v.subida+' %';
    try{
      m=model(v);
      q('.drawing').innerHTML=drawing(m,plan);
      q('.paper').innerHTML=drawing(m)+drawing(m,true)+`<p>Fondo elevado ${mm(m.fondo)} · Masa ${mm(m.masa)} · Subida +${m.subida} % · Vistas sin escala</p>`;
      q('.dims').textContent=`${m.width} × ${m.depth} × ${mm(m.height)} · ancho × fondo × alto`;
      q('.reading').textContent=`Desde la mesa, marca el inicio a ${mm(m.inicio)} y la meta a ${mm(m.meta)}.`;
    }catch(error){
      m=null;q('.paper').replaceChildren();q('.reading').textContent=error.message;
      q('.drawing').innerHTML='<p>Completa las medidas para ver el plano.</p>';q('.dims').textContent=''
    }
    q('.toPaper').disabled=!m;
    for(const button of buttons)button.disabled=!m;
    q('.reading').classList.toggle('error',!m)
  }
  function commit(){
    if(!m)return;
    const dest='#CAD-01'+(key(m)===key(defaults)?'':'/'+key(m));
    if(location.hash!==dest)history.replaceState(history.state,'',dest)
  }
  views.forEach((b,i)=>b.onclick=()=>{
    plan=i===1;views.forEach(el=>el.setAttribute('aria-pressed',String(el===b)));paint()
  });
  form.oninput=paint;
  form.onchange=commit;
  form.onsubmit=e=>{e.preventDefault();commit()};
  q('.toPaper').onclick=()=>{if(m)window.print()};
  q('.reset').onclick=()=>{
    for(const [k,v] of Object.entries(defaults))form.elements.namedItem(k).value=v;
    paint();commit()
  };
  for(const button of buttons)button.onclick=()=>{
    if(!m)return;
    const ext=button.dataset.format;
    const file=new Blob([ext==='stl'?stl(m):scad(m)],{type:ext==='stl'?'model/stl':'text/plain'});
    const a=document.createElement('a');
    a.href=URL.createObjectURL(file);a.download='Il-Forno-CAD-01-'+key(m)+'.'+ext;
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  };
  paint()
}

export function featured(e){
  return `<a class="featured officina" href="#${e.id}">
    <div class="blueprint">${drawing(model())}</div>
    <div class="pitch">
      <small>${e.id} · REV. ${e.design.revision} · PROTOTIPO</small>
      <h2>${e.title}</h2><p>${e.summary}</p>
      <span class="pill">Adaptar a mi caja →</span>
    </div></a>`
}

const drawings={
  'OFF-01':'<path d="M12 43V26Q12 10 32 10T52 26V43Z" fill="#d65e39"/><path d="M17 37Q16 20 32 20T47 37Z" fill="#543529"/><path d="M15 43v6m34-6v6M9 43h46"/><ellipse cx="32" cy="36" rx="14" ry="3" fill="#f3b747"/><path d="M29 36h5m-8-7 12 1" stroke="#fd9f42"/>',
  'OFF-02':'<g transform="rotate(-18 32 30)"><path d="M12 11h34q9 0 9 10v10H35v20H20V30H12Z" fill="#ffbf43"/><path d="M19 11v17m7 9h8"/><rect x="36" y="16" width="13" height="9" rx="3" fill="#edfff8"/><path d="M4 20h5" stroke="#bb3921"/></g>',
  'OFF-03':'<path d="M9 20h46l-4 27H13Z" fill="#d7f0f4"/><path d="M14 43q1-12 11-12t9 11q0-12 8-12t8 13Z" fill="#ffdf91"/><rect x="5" y="14" width="54" height="8" rx="3" fill="#79a798"/><path d="M18 28h7m-6 7h3"/>',
  'CAD-02':'<path d="M19 11h26v15H19Z" fill="#efb356"/><path d="M21 16h22m-22 5h22"/><rect x="13" y="26" width="38" height="12" rx="2" fill="#ffdc74"/><path d="M19 38l11 12h4l11-12Z" fill="#f39241"/>'
};
export function icon(e){
  if(e.design?.photo)return `<img alt="" src="${e.design.photo}" loading="lazy">`;
  if(e.design?.generator==='nivel')return `<div class="blueprint">${drawing(model())}</div>`;
  if(!drawings[e.id])return '';
  return `<svg class="gear" viewBox="0 0 64 60" aria-hidden="true" fill="none" stroke="#38231a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${drawings[e.id]}</svg>`
}
