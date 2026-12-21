// Las notas personales quedan separadas de las conclusiones editoriales.
const fields=[['hipotesis','Hipótesis'],['control','Variables constantes'],['variable','Qué cambia'],['datos','Mediciones'],['conclusion','Conclusión']];
async function thumbnail(file){
  const image=await createImageBitmap(file);
  const c=document.createElement('canvas'),s=Math.min(1,900/Math.max(image.width,image.height));
  c.width=image.width*s;c.height=image.height*s;
  c.getContext('2d').drawImage(image,0,0,c.width,c.height);image.close();
  return c.toDataURL('image/jpeg',.72)
}
export function notebook(root,item){
  const key='ifj_bottega_'+item.id;
  let records=[];
  try{records=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(records))records=[]}catch{}
  root.innerHTML=`<h2>Mis pruebas</h2><p>Solo en este navegador. Exporta una copia para conservar tus notas y la foto reducida.</p>
    <div class="records"></div><details><summary>Registrar una medición · ${item.id}</summary>
    <form class="log">${fields.map(([n,label])=>`<label>${label}<textarea name="${n}" rows="2" required maxlength="2500"></textarea></label>`).join('')}
    <label>Foto opcional<input name="photo" type="file" accept="image/*"></label>
    <button class="pill">Guardar en este dispositivo</button></form></details><p role="status"></p>`;
  const form=root.querySelector('form'),status=root.querySelector('[role=status]'),list=root.querySelector('.records');
  function save(next){
    try{
      localStorage.setItem(key,JSON.stringify(next));records=next;show();return true
    }catch{status.textContent='No hay espacio o el almacenamiento está bloqueado. Prueba sin foto.';return false}
  }
  function show(){
    list.replaceChildren();
    records.forEach((v,i)=>{
      const entry=document.createElement('details');
      entry.innerHTML='<summary></summary><dl></dl><button class="pill">Exportar JSON</button> <button class="pill">Eliminar</button>';
      entry.firstElementChild.textContent=v.fecha+' · '+v.variable;
      for(const [name,label] of fields){
        const dt=document.createElement('dt'),dd=document.createElement('dd');
        dt.textContent=label;dd.textContent=v[name];entry.querySelector('dl').append(dt,dd)
      }
      if(v.foto?.startsWith('data:image/jpeg;base64,')){
        const photo=new Image();photo.alt='Foto de la prueba';photo.src=v.foto;
        entry.querySelector('dl').after(photo)
      }
      const [download,remove]=entry.querySelectorAll('button');
      download.onclick=()=>{
        const a=document.createElement('a');a.download=item.id+'-'+(records.length-i)+'.json';
        a.href=URL.createObjectURL(new Blob([JSON.stringify(v,null,2)],{type:'application/json'}));
        a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
      };
      remove.onclick=()=>{if(confirm('¿Eliminar esta prueba del dispositivo?')&&save(records.filter(r=>r!==v)))status.textContent='Prueba eliminada.'};
      list.append(entry)
    })
  }
  show();
  form.elements.hipotesis.value=item.summary;
  form.onsubmit=async e=>{
    e.preventDefault();
    const button=form.querySelector('button');button.disabled=true;
    const record={origen:item.id,fecha:new Date().toLocaleDateString('es-ES')};
    for(const [key] of fields)record[key]=form.elements[key].value.trim();
    const file=form.elements.photo.files[0];
    try{
      if(file)record.foto=await thumbnail(file);
      if(save([record,...records])){
        status.textContent='Prueba guardada.';form.reset();form.elements.hipotesis.value=item.summary;form.parentNode.open=false
      }
    }catch{status.textContent='No se pudo leer la foto. Prueba con un JPEG o PNG.'}
    finally{button.disabled=false}
  }
}
