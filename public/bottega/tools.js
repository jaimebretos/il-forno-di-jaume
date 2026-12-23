import {sizeBatch,waterTemperature,fuerzas,secreto,activity,ovens,thermal} from './calculator.js';
import {PRESETS} from './bottega-data.js';
import {protocols,byId} from './biblioteca-data.js';
import {annotate} from './indexer.js';
import {flours,failures} from './lab-data.js';

const fmt=(n,d=2)=>n.toLocaleString('es-ES',{maximumFractionDigits:d});
const option=(id,label)=>`<option value="${id}">${label}</option>`;
const num=(id,label,v,min,max,step=1)=>`<label>${label}<input name="${id}" type="number" min="${min}" max="${max}" step="${step}" value="${v}" inputmode="${step===1?'numeric':'decimal'}" required></label>`;
const slider=(id,label,v,min,max,step,unit)=>`<label class="slide">${label} <b data-for="${id}">${v}</b> ${unit}<input name="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${v}"></label>`;
const select=(id,label,opts)=>`<label>${label}<select name="${id}">${opts.map(v=>option(...v)).join('')}</select></label>`;
const link=id=>`<a href="#${id}">${byId.get(id.split('/')[0]).title} →</a>`;
const controls=(body,result='')=>`<form class="widget" novalidate>${body}<div class="out" role="status">${result}</div></form>`;
const starters={fresh:'Levadura fresca',dry:'Seca instantánea',liquid:'Masa madre al 100 %',stiff:'Masa madre al 50 %'};
const presets=Object.entries(protocols).map(([id,p])=>({...p,id,pieces:4,oil:0,ferment:'fresh'})).concat(PRESETS);
const saved=new Map();
const keyFor=id=>protocols[id]?'dough/'+id:id;
const read=form=>Object.fromEntries(Array.from(form.elements).filter(e=>e.name).map(e=>[e.name,e.tagName==='SELECT'?e.value:e.valueAsNumber]));
function watch(root,key,update,setup){
  const form=root.querySelector('form'),out=form.querySelector('.out');
  const field=k=>form.elements.namedItem(k);
  form.onsubmit=e=>e.preventDefault();
  const values=saved.get(key);
  if(values)for(const [k,v] of Object.entries(values))if(field(k))field(k).value=v;
  const before=setup?.(form,field);
  function paint(e){
    before?.(e?.target);
    const v=read(form);
    for(const node of form.querySelectorAll('[data-for]'))node.textContent=fmt(v[node.dataset.for]);
    try{
      if(!form.checkValidity())throw Error('Completa los campos dentro de los límites indicados.');
      out.innerHTML=update(v,form);saved.set(key,v)
    }catch(err){
      out.replaceChildren();
      const p=document.createElement('p');p.className='error';p.textContent=err.message;out.append(p)
    }
  }
  form.oninput=paint;
  paint()
}
const poly=(points,color,dash='')=>`<polyline fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${dash}" points="${points.join(' ')}"/>`;
function graph(label,xMax,yMax,xTicks,yTicks,lines){
  const x=v=>34+v*310/xMax,y=v=>174-v*155/yMax;
  return `<svg class="graph" role="img" aria-label="${label}" viewBox="0 0 372 205">
  ${yTicks.map(v=>`<path d="M34 ${y(v)}h310" stroke="#dac6a8" stroke-dasharray="3 3"/><text x="29" y="${y(v)+4}" text-anchor="end">${v}</text>`).join('')}
  ${xTicks.map(v=>`<text x="${x(v)}" y="194" text-anchor="middle">${fmt(v,1)}</text>`).join('')}
  <path d="M34 14v160h310" fill="none" stroke="#573522"/>${lines(x,y)}</svg>`
}

function weights(result,ferment,extra){
  const rows=[['Harina a añadir',result.flour],['Agua a añadir',result.water],['Sal',result.salt],['Aceite de oliva',result.oil],[starters[ferment],result.ferment]];
  return `<div class="ticket"><div class="kicker">Tu hornada · ${fmt(result.total)} g</div>
    <dl>${rows.filter(([,v])=>v).map(([s,v])=>`<div><dt>${s}</dt><dd>${fmt(v,v<1?3:2)} g</dd></div>`).join('')}</dl>
    ${result.starterFlour?`<p>Ya se han descontado ${fmt(result.starterFlour)} g de harina y ${fmt(result.starterWater)} g de agua del cultivo.</p>`:''}
    ${extra}<button type="button" class="pill" data-copy>Copiar fórmula</button></div>`
}
function dough(root,p,mini){
  const fixed=!!protocols[p.id],h=p.hydration;
  const hydration=mini&&p.max===h?'':num('hydration','Agua (%)',h,mini?h:45,mini?p.max:100,.5);
  const presetBar=mini?'':`<label>Estilo de masa<select id="presets">${presets.map(q=>option(q.id,q.name)).join('')}</select></label>`;
  root.innerHTML=controls(`${presetBar}<div class="fields">
    ${num('pieces','Bolas / piezas',p.pieces,1,100)}${num('weight','Peso por pieza (g)',p.weight,50,3000)}
    ${hydration}${select('ferment','Fermento',Object.entries(starters).slice(0,mini?2:4))}
    ${mini?'':num('salt','Sal (%)',p.salt,0,4,.1)+num('oil','Aceite (%)',p.oil,0,15,.5)}
    </div>${mini?`<a href="#TOOL-02/${p.id}">Abrir en la calculadora completa →</a>`:`<fieldset>
    <legend>Tiempo y temperatura</legend>
    ${slider('temperature','Ambiente',22,16,30,1,'°C')}
    ${slider('roomHours','Horas en ambiente',p.roomHours,0,24,.5,'h')}
    ${slider('coldHours','Frío a 4 °C',p.coldHours,0,96,.5,'h')}
    </fieldset>`}`);
  const preset=root.querySelector('#presets');
  if(preset){
    preset.value=p.id;
    preset.onchange=()=>location.hash='TOOL-02/'+preset.value
  }
  const memory=keyFor(p.id);
  // Ambos tamaños comparten la escala de la hornada. Los ensayos libres nunca
  // sobrescriben la hidratación, fermento ni el cronograma del protocolo.
  const scale=saved.get('scale/'+p.id);
  if(scale)for(const k of ['pieces','weight'])root.querySelector('[name="'+k+'"]').value=scale[k];
  let copy='';
  root.querySelector('[name=ferment]').value=p.ferment;
  const mode=memory+(mini?'/mini':'/full');
  // Solo el salto explícito desde la receta inicia una nueva simulación.
  // Al volver de DDT se conservan los cambios introducidos en la versión completa.
  if(mini)root.querySelector('a').onclick=e=>{
    if(!root.querySelector('form').reportValidity()){e.preventDefault();return}
    saved.set(memory+'/full',{...saved.get(mode)})
  };
  if(scale&&saved.has(mode))saved.set(mode,{...saved.get(mode),...scale});
  watch(root,mode,v=>{
    const {formula:f,protocol,result:r}=sizeBatch(p,v,fixed);
    const pct=protocol?f.yeastPct:r.ferment/r.totalFlour*100;
    saved.set('scale/'+p.id,{pieces:v.pieces,weight:v.weight});
    const dose=`${fmt(f.hydration)} % de agua · ${fmt(f.salt)} % de sal · ${fmt(pct,3)} % de fermento`;
    const reserve=protocol&&p.initial?`Empieza con ${fmt(r.totalFlour*p.initial/100)} g de agua y reserva ${fmt(r.totalWater-r.totalFlour*p.initial/100)} g para el cierre.`:'';
    const note=protocol?'Dosis fija de la receta.': 'Dosis estimada. Ajusta según la actividad del fermento y la temperatura real.';
    const heading=`${fixed&&!protocol?'Ajuste libre':p.name} · ${f.pieces} × ${fmt(f.weight)} g`;
    const clock=`${fmt(f.roomHours)} h a ${f.temperature} °C y ${fmt(f.coldHours)} h a 4 °C`;
    copy=[heading,dose,clock,note,...(reserve?[reserve]:[])].join('\n');
    const card=weights(r,f.ferment,`<p>${dose}</p>${reserve?`<p>${reserve}</p>`:''}<p>${note}</p>`);
    if(mini)return card;
    const total=f.roomHours+f.coldHours;
    const equivalent=r.effectiveHours;
    const chart=graph('Crecimiento ilustrativo en función del tiempo',total,2,[0,total/2,total],[0,1,2],(x,y)=>{
      const points=Array.from({length:61},(_,i)=>{
        const t=i*total/60,cold=Math.min(f.coldHours,Math.max(0,t-f.roomHours*.25));
        const elapsed=(t-cold)*activity(f.temperature)+cold*.1;
        return [x(t),y(1+Math.tanh(elapsed/8))]
      });
      return poly(points,'#265b41')
    });
    const steps=protocol?byId.get(p.id).steps:[
      'Mezcla harina, agua y fermento. Incorpora la sal'+(f.oil?' y el aceite':'')+'.',
      f.roomHours?'Dedica unos '+fmt(f.roomHours*.25)+' h al inicio, incluidos los pliegues.':'Comprueba el punto de la masa antes de dividir.',
      f.coldHours?'Refrigera el bloque tapado durante '+fmt(f.coldHours)+' h a 4 °C.':'',
      p.shaping||'Divide y bolea con el cierre hacia abajo.',
      f.roomHours?'Completa unas '+fmt(f.roomHours*.75)+' h de reposo en piezas. Comprueba el volumen y el tacto.':'Vigila el atemperado al salir del frío.',
      p.baking||'Consulta la guía de horneado para tu equipo.'
    ].filter(Boolean);
    copy+='\n'+steps.join('\n');
    return card+`<div class="model"><h3>Qué harina usar</h3>
    ${fuerzas.map(f=>`<p><b>${f.w}</b> · ${f.horno}, ${f.alcance}</p>`).join('')}
    <p>${secreto}</p>
    <p>${fmt(equivalent)} horas equivalentes a 22 °C. El frío se pondera al 10 %.</p>
    <details open><summary>Volumen relativo × tiempo (h)</summary>${chart}
    <p>Ejemplo a dosis constante con un cuarto del tiempo ambiente antes del frío. La curva ilustra el efecto de la temperatura. El volumen real depende de la harina y del fermento.</p></details>
    <details><summary>Cómo preparar esta masa</summary><ol>${steps.map(s=>`<li>${s}</li>`).join('')}</ol></details></div>`
  });
  root.onclick=async e=>{
    const btn=e.target.closest('[data-copy]');
    if(!btn)return;
    const txt='LA BOTTEGA · IL FORNO DI JAUME\n'+root.querySelector('dl').innerText+'\n'+copy;
    try{await navigator.clipboard.writeText(txt);btn.textContent='¡Fórmula copiada!'}
    catch{const box=document.createElement('textarea');box.value=txt;box.readOnly=true;btn.replaceWith(box);box.select()}
  }
}

function ddt(root){
  root.innerHTML=controls(`<div class="fields">
    ${num('target','Objetivo DDT (°C)',24,15,32,.1)}${num('room','Ambiente (°C)',22,0,50,.1)}
    ${num('flour','Harina (°C)',21,0,50,.1)}
    ${select('method','Amasado',[['2','Manual'],['5','Planetaria'],['8','Espiral'],['own','Personalizado']])}
    ${num('friction','Fricción (°C)',2,0,30,.1)}</div>`);
  watch(root,'ddt',v=>{
    const t=waterTemperature(v);
    return `<div class="ticket"><div class="kicker">Agua para masa directa</div>
      <strong class="big">${fmt(t)} °C</strong><p>3 × ${fmt(v.target)} − ${fmt(v.room)} − ${fmt(v.flour)} − ${fmt(v.friction)}</p>
      <p>${t<0?'El cálculo cae bajo cero. Enfría la harina o la cuba y recalcula. Si utilizas hielo apto para consumo, cuenta su peso como agua y deja que se funda antes de amasar.':t<12?'Enfría el agua y compruébala con una sonda.':t>35?'Revisa las entradas y templa la harina antes de usar agua tan caliente.':'Mide el centro al terminar y ajusta la fricción de la próxima tanda.'}</p>
      <p>La fricción es un punto de partida. Para un prefermento cambia el número de factores.</p>
      <a href="https://www.kingarthurbaking.com/pro/reference/dough-temperature" target="_blank" rel="noopener">Método de King Arthur Baking ↗</a></div>`
  },(_,field)=>el=>{
    if(el?.name==='method'&&el.value!=='own')field('friction').value=el.value;
    if(el?.name==='friction')field('method').value='own'
  })
}
function compare(root){
  const opts=flours.map((f,i)=>[i,f.name]);
  root.innerHTML=controls(`<div class="fields">${select('a','Harina A',opts)}${select('b','Harina B',opts)}</div>`);
  root.querySelector('[name=b]').value=1;
  watch(root,'flour',v=>{
    const pair=[flours[v.a],flours[v.b]];
    const bars=[['w','Fuerza W',350,''],['pl','P/L',1,''],['protein','Proteína',16,' %'],['water','Agua orientativa',85,' %'],['hours','Ventana de trabajo',72,' h']];
    return `<p>${v.a===v.b?'Estás comparando la misma harina. ':''}Fuerza, P/L y proteína según el molino o su distribuidor. Agua y tiempos son orientaciones de trabajo. La genérica es un ejemplo.</p>
    <p>${fuerzas.map(f=>`${f.horno} (${f.alcance}), ${f.w}`).join('. ')}. ${secreto}</p>
    <div class="comparison">${bars.map(([key,label,max,unit])=>`<h3>${annotate(label)}</h3><div class="fields">${pair.map(f=>{
      const range=f[key];
      return range?`<div><strong>${range.map(n=>fmt(n)).join('–')}${unit}</strong><meter min="0" max="${max}" value="${range.at(-1)}" aria-label="${label} máximo de ${f.name}"></meter></div>`:'<div>Sin dato</div>'
    }).join('')}</div>`).join('')}</div>
    <div class="fields">${pair.map(f=>`<div><h3>${f.name} · ${f.type}</h3>${f.url?`<a href="${f.url}" target="_blank" rel="noopener">Ficha del molino ↗</a>`:''}${f.to.map(link).join('')}</div>`).join('')}</div>`
  })
}

function heat(root){
  const flags=ovens.map((o,i)=>`<label class="flag" style="--flag:${o.color}"><input type="checkbox" checked value="${i}">${o.name} · ${o.label}</label>`).join('');
  root.innerHTML=controls(`<div class="flags">${flags}</div>
    ${select('view','Curvas',[['both','Superficie y núcleo'],['surface','Solo superficie'],['core','Solo núcleo']])}
    ${slider('sec','Instante',60,0,300,1,'s')}`);
  watch(root,'thermal',({sec,view},form)=>{
    const selected=[...form.querySelectorAll('input:checked')].map(e=>ovens[e.value]);
    if(!selected.length)return 'Selecciona al menos un horno para ver la gráfica.';
    const max=Math.max(...selected.map(o=>o.seconds));
    const key=view==='both'?['surface','core']:[view];
    const slider=form.elements.sec;slider.max=max;
    sec=Math.min(max,sec);form.querySelector('[data-for=sec]').textContent=sec;
    const plot=graph('Temperatura en °C según segundos de cocción',max,250,[0,Math.round(max/4),Math.round(max/2),Math.round(3*max/4),max],[0,60,100,140,180,250],(x,y)=>
      selected.map(o=>key.map(k=>poly(o[k].map((n,i)=>[x(i*o.seconds/4),y(n)]),o.color,k==='core'?'5 5':'') ).join('')).join('')+
      `<path d="M${x(sec)} 15v159" stroke="#38251a" stroke-width="1.5"/>`);
    return `<p>Modelo ilustrativo · °C frente a segundos. Línea continua para superficie y discontinua para núcleo.</p>
      ${plot}<table><thead><tr><th>Horno</th>${key.map(k=>`<th>${k==='core'?'Núcleo':'Superficie'}</th>`).join('')}</tr></thead>
      <tbody>${selected.map(o=>`<tr><th style="color:${o.color}">${o.name}</th>${key.map(k=>{
        const temp=thermal(o,sec,k);return `<td>${temp==null?'Fin':fmt(Math.round(temp))+' °C'}</td>`
      }).join('')}</tr>`).join('')}</tbody></table>
      <p>Referencias aproximadas a 60 °C (gelatinización), 100 °C (evaporación), 140 °C y 180 °C (dorado y tostado). Curvas simuladas, sin lecturas de sonda. Cada línea termina al sacar la pizza.</p>`
  })
}

function diagnose(root,id){
  const list=['Todas',...new Set(failures.map(x=>x[1]))];
  const chosen=failures.find(f=>f[0]===id);
  root.innerHTML=`<div class="widget"><div class="chips">${list.map((l,i)=>`<button type="button" data-phase="${i}">${l}</button>`).join('')}</div><div class="issues"></div></div>`;
  function show(phase,open){
    root.querySelectorAll('[data-phase]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.phase===phase)));
    root.querySelector('.issues').innerHTML=failures.filter(x=>!phase||x[1]===list[phase]).map(([code,group,name,cause,action,...refs])=>
      `<details name="symptoms" ${open===code?'open':''}><summary>${name}</summary><small>${group}</small>
      <h3>Posible causa</h3><p>${annotate(cause)}</p><h3>Prueba esto</h3><p>${annotate(action)}</p>${refs.map(link).join('')}</details>`).join('')
  }
  show(chosen?list.indexOf(chosen[1]):0,id);
  root.querySelectorAll('[data-phase]').forEach(btn=>btn.onclick=()=>show(+btn.dataset.phase))
}

export function mountTool(root,id,sub){
  if(protocols[id])return dough(root,presets.find(p=>p.id===id),true);
  if(id==='TOOL-01')return compare(root);
  if(id==='TOOL-03')return heat(root);
  if(id==='TOOL-04')return diagnose(root,sub);
  const water=sub==='ddt';
  const last=saved.get('last')||'REC-01';
  const preset=presets.find(p=>p.id===(sub||last))||presets[0];
  root.innerHTML=`<nav class="chips"><a href="#TOOL-02/${water?last:preset.id}" aria-current="${!water}">Masa y fermentación</a><a href="#TOOL-02/ddt" aria-current="${water}">Agua · DDT</a></nav><div></div>`;
  const panel=root.lastElementChild;
  if(water)return ddt(panel);
  saved.set('last',preset.id);
  dough(panel,preset,false)
}
