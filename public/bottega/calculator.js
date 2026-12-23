// Porcentajes sobre harina total, incluida la harina del fermento.
export function calculateDough(input) {
  const values=['pieces','weight','hydration','salt','oil','coldHours','roomHours'];
  if(values.some(key=>!Number.isFinite(input[key])))throw Error('Completa todos los campos con números válidos.');
  if(!Number.isInteger(input.pieces)||input.pieces<1||input.pieces>100||input.weight<50||input.weight>3000||
    input.hydration<45||input.hydration>100||input.salt<0||input.salt>4||input.oil<0||input.oil>15||
    input.coldHours<0||input.coldHours>96||input.roomHours<0||input.roomHours>24)
    throw Error('Revisa los valores. Puedes preparar de 1 a 100 piezas, entre 50 y 3.000 g.');
  if(input.coldHours+input.roomHours<1)throw Error('Indica al menos una hora de fermentación en total.');
  if(!['liquid','stiff','fresh','dry'].includes(input.ferment))throw Error('Elige el tipo de fermento.');
  const mass=input.pieces*input.weight,h=input.hydration/100,s=input.salt/100,o=input.oil/100;
  // Modelo orientativo a 4 °C en frío y 22 °C en ambiente. La actividad real varía.
  const temperature=input.temperature??22;
  if(!Number.isFinite(temperature)||temperature<16||temperature>30)throw Error('Indica una temperatura entre 16 y 30 °C.');
  const effectiveHours=equivalentHours(input);
  const factor=Math.pow(8/Math.max(1,effectiveHours),0.65);
  const sourdough=input.ferment==='liquid'||input.ferment==='stiff';
  if(input.yeastPct!=null&&(!Number.isFinite(input.yeastPct)||input.yeastPct<=0||input.yeastPct>5||sourdough))throw Error('Revisa la dosis de levadura.');
  const yeastRate=input.yeastPct!=null?input.yeastPct/100:Math.min(0.02,Math.max(0.00015,0.0015*factor))/(input.ferment==='dry'?3:1);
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

export const activity=t=>2**((t-22)/10);

export function equivalentHours({roomHours,temperature=22,coldHours}){
  return roomHours*activity(temperature)+coldHours*.1
}

// Una receta es el punto de calibración. Al ajustar el tiempo o la temperatura,
// la curva se ancla en su dosis de partida para evitar saltos de estimación.
export function sizeBatch(base,values,fixed){
  const f={...base,temperature:22,...values};
  const yeast=fixed&&['fresh','dry'].includes(f.ferment);
  const protocol=yeast&&f.temperature===22&&base.roomHours===f.roomHours&&base.coldHours===f.coldHours&&
    f.hydration>=base.hydration&&f.hydration<=base.max&&f.oil===0&&f.salt===base.salt;
  if(yeast){
    const ratio=equivalentHours(base)/Math.max(1,equivalentHours(f));
    f.yeastPct=base[f.ferment]*Math.pow(ratio,.65)
  }
  return {formula:f,protocol,result:calculateDough(f)}
}

export function waterTemperature({target,room,flour,friction}){
  if(![target,room,flour,friction].every(Number.isFinite)||target<15||target>32||
    room<0||room>50||flour<0||flour>50||friction<0||friction>30)
    throw Error('Revisa el objetivo (15–32 °C), la sala y la harina (0–50 °C) y la fricción (0–30 °C).');
  return 3*target-room-flour-friction
}

// Dos orientaciones, según el horno. Única fuente para la calculadora, el
// comparador, las recetas y la página pública de la calculadora.
export const fuerzas=[
  {horno:'Horno normal',alcance:'hasta 350 °C',w:'W 270–300'},
  {horno:'Horno pro',alcance:'más de 350 °C',w:'W 310–350'}
];
export const secreto='Si tu harina se sale del rango, no pasa nada. Cada pizzero tiene sus secretos.';

// Interpolación didáctica entre hitos de cocción. No procede de sondas.
export const ovens=[
 {name:'Doméstico',label:'250 °C',seconds:300,color:'#a83a25',surface:[22,82,104,151,192],core:[22,44,74,91,98]},
 {name:'Compacto',label:'400–430 °C',seconds:110,color:'#236044',surface:[22,95,126,180,224],core:[22,49,78,94,99]},
 {name:'Gas o leña',label:'460–485 °C',seconds:75,color:'#345c8b',surface:[22,101,142,201,246],core:[22,51,81,95,99]}
];
export function thermal(oven,sec,key){
  const n=4*sec/oven.seconds;
  if(n<0||n>4)return null;
  const i=Math.min(3,Math.floor(n));
  return oven[key][i]+(oven[key][i+1]-oven[key][i])*(n-i)
}
