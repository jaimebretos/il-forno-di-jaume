// Versión breve de la calculadora de La Bottega, con las mismas fórmulas.
import {calculateDough} from '../bottega/calculator.js?v=11';

const form=document.getElementById('masa'), salida=form.querySelector('output');
const protocols=JSON.parse(form.dataset.formulas);
const campo=nombre=>form.elements.namedItem(nombre);
const g=n=>n.toLocaleString('es-ES',{maximumFractionDigits:n<1?2:n<10?1:0})+' g';
function pintar(e){
  const p=protocols[campo('id').value], ferment=campo('ferment').value;
  if(e?.target===campo('id'))campo('weight').value=p.weight;
  if(!form.checkValidity()){
    salida.innerHTML='<p>Escribe entre 1 y 100 pizzas y entre 150 y 400 g por bola.</p>';
    return;
  }
  const m=calculateDough({pieces:campo('pieces').valueAsNumber,weight:campo('weight').valueAsNumber,hydration:p.hydration,
    salt:p.salt,oil:0,roomHours:p.roomHours,coldHours:p.coldHours,ferment,yeastPct:p[ferment]});
  salida.innerHTML=[['Harina',m.flour],['Agua',m.water],['Sal',m.salt],['Levadura',m.ferment]]
    .map(([t,n])=>`<div>${t}<b>${g(n)}</b></div>`).join('');
}
form.addEventListener('input',pintar);
form.addEventListener('submit',e=>e.preventDefault());
pintar();
