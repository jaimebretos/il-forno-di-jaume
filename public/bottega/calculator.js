// Porcentajes sobre harina total, incluida la harina del fermento.
export function calculateDough(input) {
  const values=['pieces','weight','hydration','salt','oil','coldHours','roomHours'];
  if(values.some(key=>!Number.isFinite(input[key])))throw Error('Completa todos los campos con números válidos.');
  if(!Number.isInteger(input.pieces)||input.pieces<1||input.pieces>100||input.weight<50||input.weight>3000||
    input.hydration<45||input.hydration>100||input.salt<0||input.salt>4||input.oil<0||input.oil>15||
    input.coldHours<0||input.coldHours>96||input.roomHours<0||input.roomHours>24)
    throw Error('Revisa los valores. Puedes preparar de 1 a 100 piezas, entre 50 y 3.000 g.');
  if(input.coldHours+input.roomHours===0)throw Error('Indica al menos una hora de fermentación en total.');
  if(!['liquid','stiff','fresh','dry'].includes(input.ferment))throw Error('Elige el tipo de fermento.');
  const mass=input.pieces*input.weight,h=input.hydration/100,s=input.salt/100,o=input.oil/100;
  // Modelo orientativo a 4 °C en frío y 22 °C en ambiente. La actividad real varía.
  const effectiveHours=Math.max(1,input.roomHours+input.coldHours*0.1);
  const factor=Math.pow(8/effectiveHours,0.65);
  const sourdough=input.ferment==='liquid'||input.ferment==='stiff';
  const yeastRate=Math.min(0.02,Math.max(0.00015,0.0015*factor))/(input.ferment==='dry'?3:1);
  const totalFlour=mass/(1+h+s+o+(sourdough?0:yeastRate));
  const prefermented=sourdough?totalFlour*Math.min(0.30,Math.max(0.03,0.12*factor)):0;
  const starterHydration=input.ferment==='stiff'?0.5:1;
  const starterWater=prefermented*starterHydration;
  return {
    total:mass,totalFlour,totalWater:totalFlour*h,
    flour:totalFlour-prefermented,water:totalFlour*h-starterWater,
    salt:totalFlour*s,oil:totalFlour*o,
    ferment:sourdough?prefermented+starterWater:totalFlour*yeastRate,
    starterFlour:prefermented,starterWater,
    effectiveHours
  };
}
