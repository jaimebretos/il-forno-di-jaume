import {PRESETS,CATEGORIES,KNOWLEDGE} from './bottega-data.js';
import {calculateDough} from './calculator.js';

const $=id=>document.getElementById(id);
const form=$('dough-form'),fields=['pieces','weight','hydration','salt','oil','coldHours','roomHours'];
const grams=value=>new Intl.NumberFormat('es-ES',{maximumFractionDigits:value>0&&value<0.1?3:2}).format(value);
const fermentNames={liquid:'Masa madre líquida al 100 %',stiff:'Masa madre sólida al 50 %',fresh:'Levadura fresca',dry:'Levadura seca'};
let preset=PRESETS[0],lastFormula='',category='all',toastTimer;

function node(tag,text,className) {
  const element=document.createElement(tag);
  if(text!==undefined)element.textContent=text;
  if(className)element.className=className;
  return element;
}
function toast(message) {
  $('toast').textContent=message;
  $('toast').classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),2800);
}
function inputValues() {
  const values=Object.fromEntries(fields.map(key=>[key,form.elements[key].valueAsNumber]));
  values.ferment=form.elements.ferment.value;
  return values;
}
function hours(value) {
  const minutes=Math.round(value*60);
  return minutes<60?minutes+' min':Math.floor(minutes/60)+' h'+(minutes%60?' '+minutes%60+' min':'');
}
function updateFormula() {
  fields.forEach(key=>form.elements[key].removeAttribute('aria-invalid'));
  try {
    const input=inputValues(),result=calculateDough(input);
    $('formula-error').hidden=true;
    $('formula-card').removeAttribute('aria-disabled');
    $('copy-formula').disabled=false;
    const rows=[['Harina a añadir',result.flour],['Agua a añadir',result.water],['Sal',result.salt],['Aceite de oliva',result.oil],[fermentNames[input.ferment],result.ferment]];
    $('formula').replaceChildren(...rows.map(([name,value],i)=>{
      const row=node('div',undefined,i===4?'ferment-row':undefined);
      row.append(node('dt',name));
      const amount=node('dd',grams(value)+' ');amount.append(node('small','g'));row.append(amount);
      return row;
    }));
    $('yield').textContent=input.pieces+' '+(input.pieces===1?'pieza':'piezas')+' de '+grams(input.weight)+' g';
    $('total-weight').textContent=grams(result.total)+' g de masa · '+grams(input.hydration)+' % de hidratación real';
    $('starter-note').textContent=result.starterFlour
      ? 'El fermento ya aporta '+grams(result.starterFlour)+' g de harina y '+grams(result.starterWater)+' g de agua. Ambos están descontados de lo que añades.'
      : 'Los porcentajes se calculan sobre '+grams(result.totalFlour)+' g de harina total. El aceite no cuenta como agua.';
    const steps=['Mezcla la harina, el agua y el fermento. Incorpora la sal'+(input.oil?' y el aceite':'')+' y trabaja hasta obtener una masa cohesionada.'];
    if(input.roomHours)steps.push('Dedica aproximadamente '+hours(input.roomHours/4)+' al inicio a 22 °C, entre amasado, reposos y pliegues.');
    if(input.coldHours)steps.push('Tapa bien y lleva al frigorífico a 4 °C durante '+hours(input.coldHours)+'. El enfriamiento del centro de la masa no es instantáneo.');
    steps.push(preset.shaping);
    if(input.roomHours)steps.push('Completa las '+hours(input.roomHours*3/4)+' restantes de ambiente tras el formado. Comprueba volumen y tacto antes de hornear.');
    else steps.push('Has elegido 0 horas de ambiente. Comprueba la fermentación y adapta el atemperado y el formado a tu masa.');
    $('process-steps').replaceChildren(...steps.map(step=>node('li',step)));
    $('baking-note').textContent=preset.baking;
    lastFormula=[
      'LA BOTTEGA · IL FORNO DI JAUME',preset.name,
      input.pieces+' piezas × '+grams(input.weight)+' g · '+grams(result.total)+' g de masa',
      'Hidratación '+input.hydration+' % · sal '+input.salt+' % · aceite '+input.oil+' %','',
      ...rows.map(([name,value])=>name+': '+grams(value)+' g'),'',
      'Harina total (incluida la del fermento): '+grams(result.totalFlour)+' g',
      'Frío a 4 °C: '+input.coldHours+' h · ambiente a 22 °C: '+input.roomHours+' h',
      'Fermento orientativo; ajustar a la actividad del cultivo y a la temperatura real.','',
      ...steps.map((step,i)=>(i+1)+'. '+step),preset.baking,'','https://fornodijaume.com/bottega/'
    ].join('\n');
  } catch(error) {
    $('formula-error').textContent=error.message;
    $('formula-error').hidden=false;
    $('formula').replaceChildren();
    $('yield').textContent='Revisa tu fórmula';
    $('total-weight').textContent='';
    $('starter-note').textContent='';
    $('process-steps').replaceChildren();
    $('baking-note').textContent='';
    $('copy-formula').disabled=true;
    $('formula-card').setAttribute('aria-disabled','true');
    fields.forEach(key=>{if(!Number.isFinite(form.elements[key].valueAsNumber)||!form.elements[key].validity.valid)form.elements[key].setAttribute('aria-invalid','true')});
    lastFormula='';
  }
}
function selectPreset(selected) {
  preset=selected;
  fields.forEach(key=>form.elements[key].value=selected[key]);
  form.elements.ferment.value=selected.ferment;
  [...$('presets').children].forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.preset===selected.id)));
  updateFormula();
}
PRESETS.forEach(selected=>{
  const button=node('button',selected.name);
  button.type='button';button.dataset.preset=selected.id;
  button.onclick=()=>selectPreset(selected);
  $('presets').append(button);
});
form.addEventListener('input',updateFormula);
form.addEventListener('change',updateFormula);
form.onsubmit=event=>event.preventDefault();
$('copy-formula').onclick=async()=>{
  if(!lastFormula)return;
  try {
    await navigator.clipboard.writeText(lastFormula);
    toast('Fórmula copiada. ¡Manos a la masa!');
  } catch {toast('No se pudo copiar. Permite el acceso al portapapeles e inténtalo de nuevo.')}
};

const normalize=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function card(entry) {
  const details=node('details',undefined,'knowledge-card');details.id=entry.id;
  const summary=node('summary');
  const img=node('img');img.src=entry.image;img.alt='';img.width=66;img.height=66;img.loading='lazy';
  const copy=node('div',undefined,'summary-copy');
  copy.append(node('span',CATEGORIES.find(c=>c.id===entry.category).name,'category-label'),node('h3',entry.title),node('p',entry.summary));
  const toggle=node('span','+','card-toggle');toggle.setAttribute('aria-hidden','true');
  summary.append(img,copy,toggle);
  const detail=node('div',undefined,'card-detail'),metrics=node('dl',undefined,'metrics');
  entry.metrics.forEach(([label,value])=>{const pair=node('div');pair.append(node('dt',label),node('dd',value));metrics.append(pair)});
  detail.append(metrics);
  if(entry.ingredients){detail.append(node('h4','Ingredientes'));const list=node('ul');entry.ingredients.forEach(text=>list.append(node('li',text)));detail.append(list)}
  if(entry.steps){detail.append(node('h4','Paso a paso'));const list=node('ol');entry.steps.forEach(text=>list.append(node('li',text)));detail.append(list)}
  entry.sections.forEach(([title,text])=>detail.append(node('h4',title),node('p',text)));
  if(entry.sources){const source=node('div',undefined,'card-sources');entry.sources.forEach(({label,url})=>{const link=node('a',label);link.href=url;link.target='_blank';link.rel='noopener noreferrer';source.append(link)});detail.append(source)}
  const cta=node('p','¿Sin tiempo para esperar 48 h? ','card-cta'),link=node('a','Reserva tu pizza recién hecha');link.href='/#pedido';cta.append(link);detail.append(cta);
  details.append(summary,detail);
  return details;
}
function renderLibrary() {
  const query=normalize($('search').value.trim());
  const list=KNOWLEDGE.filter(entry=>(category==='all'||category===entry.category)&&normalize([entry.title,entry.summary,...entry.metrics.flat(),...entry.sections.flat(),...(entry.ingredients||[])].join(' ')).includes(query));
  $('knowledge-grid').replaceChildren(...list.map(card));
  $('empty').hidden=list.length>0;
  $('result-count').textContent=list.length+' '+(list.length===1?'ficha para tu cocina':'fichas para tu cocina');
  [...$('filters').children].forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.category===category)));
}
CATEGORIES.forEach(item=>{
  const button=node('button',item.name);
  button.type='button';button.dataset.category=item.id;
  button.onclick=()=>{category=item.id;renderLibrary()};
  $('filters').append(button);
});
$('search').oninput=renderLibrary;
$('reset-search').onclick=()=>{category='all';$('search').value='';renderLibrary();$('search').focus()};
const recipeGraph=KNOWLEDGE.filter(entry=>entry.ingredients&&entry.steps).map(entry=>({
  '@type':'Recipe','@id':'https://fornodijaume.com/bottega/#'+entry.id,
  url:'https://fornodijaume.com/bottega/#'+entry.id,name:entry.title,description:entry.summary,
  image:'https://fornodijaume.com'+entry.image,inLanguage:'es-ES',recipeCategory:'Preparaciones de obrador',
  recipeYield:entry.recipeYield,prepTime:entry.prepTime,cookTime:entry.cookTime,
  recipeIngredient:entry.ingredients,
  recipeInstructions:entry.steps.map(text=>({'@type':'HowToStep',text}))
}));
const schema=node('script');schema.type='application/ld+json';schema.textContent=JSON.stringify({'@context':'https://schema.org','@graph':recipeGraph});document.head.append(schema);
selectPreset(preset);renderLibrary();
if(location.hash){
  const entry=document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if(entry?.classList.contains('knowledge-card')){entry.open=true;requestAnimationFrame(()=>entry.scrollIntoView({block:'start'}))}
}
