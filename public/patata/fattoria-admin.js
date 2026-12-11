const fields=[['seconds','Tiempo base de respaldo (segundos)',1,86400],['prizeChance','Probabilidad de premio (0–1)',0,1],['guaranteePizzas','Pizzas sin premio para garantía',3,100000],['super0','Probabilidad súper · parcela nivel 1',0,1],['super1','Probabilidad súper · parcela nivel 2',0,1],['super2','Probabilidad súper · parcela nivel 3',0,1]];
for (const [kind,label] of [['plot','Parcela'],['mill','Molino'],['oven','Horno']])
  for(let level=0;level<3;level++)fields.push([kind+level,label+' · '+(level+1)+' estrellas · segundos',0.1,86400]);
const panel=document.getElementById('tab-fattoria');
panel.innerHTML='<h2>La Fattoria</h2><p>Los nuevos tiempos se aplican al iniciar cada acción. La garantía se comprueba por cajas de 3 pizzas. Los premios reales requieren cuenta y admiten uno cada 7 días.</p><form id="farm-settings"></form><p id="farm-status" role="status"></p><button id="list-prizes">Consultar premios reales</button><div id="farm-prizes"></div>';
const form=document.getElementById('farm-settings');
fields.forEach(([key,label,min,max])=>{
  const wrap=document.createElement('label');wrap.style.display='block';wrap.textContent=label+' ';
  const input=document.createElement('input');Object.assign(input,{name:key,type:'number',min,max,step:key==='seconds'||key==='guaranteePizzas'?'1':'0.001',required:true});wrap.append(input);form.append(wrap);
});
form.insertAdjacentHTML('beforeend','<label><input name="realPrizes" type="checkbox"> Activar premios reales</label><p>Activar cuando las bases y los datos del titular estén revisados.</p><button>Guardar configuración</button><button type="button" id="load-farm">Cargar configuración</button>');
const status=document.getElementById('farm-status');
async function load(){
  try{
    const r=await fetch('/api/fattoria/settings');if(!r.ok)throw Error('No se pudo cargar');
    const c=await r.json();fields.forEach(([key])=>form.elements[key].value=key.startsWith('super')?c.superChance[+key.at(-1)]:/^(plot|mill|oven)\d$/.test(key)?c[key.slice(0,-1)+'Seconds'][+key.at(-1)]:c[key]);form.elements.realPrizes.checked=c.realPrizes;
  }catch(e){status.textContent=e.message}
}
document.getElementById('load-farm').onclick=load;
form.onsubmit=async e=>{
  e.preventDefault();status.textContent='Guardando…';
  const data={seconds:+form.elements.seconds.value,prizeChance:+form.elements.prizeChance.value,guaranteePizzas:+form.elements.guaranteePizzas.value,superChance:[0,1,2].map(i=>+form.elements['super'+i].value),realPrizes:form.elements.realPrizes.checked};
  for(const kind of ['plot','mill','oven'])data[kind+'Seconds']=[0,1,2].map(i=>+form.elements[kind+i].value);
  try{const r=await fetch('/api/fattoria/settings',{method:'PUT',headers:apiHeaders(),body:JSON.stringify(data)});const result=await r.json();if(!r.ok)throw Error(result.error);status.textContent='Configuración guardada.'}catch(e){status.textContent=e.message}
};
document.getElementById('list-prizes').onclick=async()=>{
  const area=document.getElementById('farm-prizes');area.textContent='Cargando…';
  try{
    const r=await fetch('/api/fattoria/prizes',{headers:apiHeaders()});const data=await r.json();if(!r.ok)throw Error(data.error);
    area.replaceChildren();if(!data.prizes.length)area.textContent='Todavía no hay premios reales.';
    data.prizes.forEach(prize=>{
      const row=document.createElement('p');row.textContent=prize.code+' · '+(prize.redeemed?'Canjeado':'Pendiente')+' ';
      if(!prize.redeemed){const b=document.createElement('button');b.textContent='Marcar canjeado';b.onclick=async()=>{b.disabled=true;try{const r=await fetch('/api/fattoria/prizes',{method:'POST',headers:apiHeaders(),body:JSON.stringify({code:prize.code})});if(!r.ok)throw Error('No se pudo canjear');row.textContent=prize.code+' · Canjeado';}catch(e){status.textContent=e.message;b.disabled=false}};row.append(b)}area.append(row);
    });
  }catch(e){area.textContent=e.message}
};
load();
