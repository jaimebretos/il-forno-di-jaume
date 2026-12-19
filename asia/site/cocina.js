import {puestos,regalos,estantes,tecnicas} from './puestos.js';
// Cantidades de referencia para dos. La olla es de fondo grueso y tapa ajustada.
export const recetas=[
  {
    id:'gohan',name:'Gohan',place:'Japón',type:'Arroces',time:55,art:'rice',
    desc:'Arroz de grano corto, tierno y brillante. Lo justo de pegajoso para comerlo con palillos.',
    ingredients:[[160,'g','arroz japonés de grano corto'],[200,'ml','agua']],
    steps:['Lava el arroz con agua fría, remueve con la mano y cambia el agua tres o cuatro veces. Escurre bien.',
      'Pon el arroz y el agua medida en un cazo de 16 a 18 cm. Deja que se hidrate 30 minutos.',
      'Tapa y calienta a fuego medio. Al oír el hervor, baja al mínimo y cocina unos 12 minutos.',
      'Apaga y espera 10 minutos sin levantar la tapa. Abre y separa el arroz con la pala, cortando de lado y levantando desde el fondo.'],
    tip:'Si queda un centro duro, añade una cucharada de agua caliente, tapa y dale un par de minutos más a fuego bajo.',
    next:'sushi'
  },
  {
    id:'sushi',name:'Arroz para sushi',place:'Japón',type:'Arroces',time:65,art:'sushi',
    desc:'El punto agridulce del sushi-zu sobre arroz recién cocido.',
    ingredients:[[160,'g','arroz japonés en crudo'],[200,'ml','agua'],[32,'ml','vinagre de arroz sin sazonar'],[13,'g','azúcar'],[3.2,'g','sal fina']],
    steps:['Lava el arroz y escúrrelo. Déjalo 30 minutos en el agua medida. Tapa, lleva a ebullición y baja el fuego al mínimo.',
      'Cuece 12 minutos. Apaga el fuego y déjalo reposar tapado otros 10 minutos.',
      'Mientras tanto, templa el vinagre con el azúcar y la sal. Remueve hasta disolverlos sin hervir.',
      'Extiende el arroz caliente en una fuente ancha. Reparte el aliño sobre la pala para que caiga en abanico. Mezcla con cortes suaves mientras abanicas el arroz hasta templarlo.'],
    tip:'Calcula el aliño sobre el arroz en crudo. Si usas vinagre ya sazonado, prueba antes de añadir más sal o azúcar.',
    next:'gohan'
  },
  {
    id:'jazmin',name:'Arroz jazmín',place:'Tailandia',type:'Arroces',time:25,art:'jasmine',
    desc:'Una guarnición aromática para recoger la salsa de un guiso.',
    ingredients:[[160,'g','arroz jazmín'],[240,'ml','agua']],
    steps:['Enjuaga el arroz con agua fría y deja que escurra. Pásalo a una olla pequeña con el agua medida.',
      'Lleva a un hervor suave. Tapa bien y reduce el fuego al mínimo durante 12 minutos.',
      'Retira del fuego y espera 10 minutos con la olla cerrada. Esponja con un tenedor sin presionar.'],
    tip:'Ajusta el agua en pequeños pasos según la marca y la tapa. Con arroz nuevo puede sobrar un poco.',
    next:'coco'
  },
  {
    id:'congee',name:'Congee de jengibre',place:'China',type:'Arroces',time:60,art:'congee',
    desc:'Un cuenco cremoso de arroz, con el golpe fresco de la cebolleta.',
    ingredients:[[100,'g','arroz de grano medio'],[900,'ml','caldo de verduras suave'],[10,'g','jengibre'],[20,'g','cebolleta'],[10,'ml','salsa de soja'],[4,'ml','aceite de sésamo tostado']],
    steps:['Lava el arroz. Pela el jengibre y corta la mitad en láminas y la otra mitad en hilos.',
      'Hierve el caldo con las láminas y el arroz. Baja el fuego y deja una rendija en la tapa.',
      'Cuece 45 a 50 minutos. Remueve cada vez más a menudo, sobre todo por el fondo. Añade agua caliente si se espesa demasiado pronto.',
      'Retira las láminas. Sirve con cebolleta picada, el jengibre en hilos, unas gotas de soja y el aceite de sésamo.'],
    tip:'Al pasar la cuchara, el surco debe cerrarse despacio. Espesa aún más al reposar.',
    next:'jazmin'
  },
  {
    id:'nikujaga',name:'Nikujaga',place:'Japón',type:'Guisos',time:40,art:'pot',
    desc:'Patatas y ternera en un caldo dulce y salado que se va concentrando.',
    ingredients:[[180,'g','ternera en láminas finas'],[320,'g','patata'],[100,'g','cebolla'],[80,'g','zanahoria'],[280,'ml','caldo de verduras'],[25,'ml','salsa de soja'],[20,'ml','mirin'],[8,'g','azúcar'],[10,'ml','aceite neutro']],
    steps:['Corta las patatas en dados de 3 cm, la zanahoria en trozos algo más pequeños y la cebolla en gajos.',
      'Calienta el aceite. Dora la ternera en tandas, retira y rehoga las verduras 3 minutos en la misma olla.',
      'Vierte el caldo y añade el azúcar y el mirin. Cuece a fuego suave 10 minutos. Incorpora la soja y devuelve la carne.',
      'Cubre con un disco de papel de horno perforado, dentro de la olla. Cocina unos 12 minutos más, hasta que la ternera esté hecha y la patata se pueda pinchar. Deja reposar 5 minutos.'],
    tip:'Mueve la cazuela con las asas. La cuchara puede deshacer las esquinas de las patatas.',
    next:'gohan'
  },
  {
    id:'kare',name:'Karē de verduras',place:'Japón',type:'Guisos',time:45,art:'curry',
    desc:'Curry japonés suave, ligado con un roux casero y un poco de manzana.',
    ingredients:[[180,'g','cebolla'],[200,'g','patata'],[100,'g','zanahoria'],[60,'g','manzana rallada'],[450,'ml','caldo de verduras'],[20,'g','mantequilla'],[20,'g','harina de trigo'],[8,'g','curry suave en polvo'],[12,'ml','soja'],[10,'ml','aceite neutro']],
    steps:['Pocha la cebolla picada en el aceite 10 minutos. Añade la patata y la zanahoria en dados de 2 cm y cubre con el caldo.',
      'Cuece a fuego medio 15 a 20 minutos, hasta que la verdura esté tierna.',
      'En otro cazo funde la mantequilla, incorpora la harina y remueve 3 minutos. Apaga el fuego, añade el curry y mezcla. Incorpora poco a poco un cucharón del caldo, batiendo para evitar grumos.',
      'Añade la mezcla al guiso con la manzana y la soja. Cocina 5 minutos a fuego bajo, removiendo hasta que la salsa cubra el dorso de la cuchara.'],
    tip:'Pon el arroz a un lado del plato y vierte el curry al otro. Así eliges la proporción en cada cucharada.',
    next:'gohan'
  },
  {
    id:'dubu',name:'Dubu jorim',place:'Corea',type:'Guisos',time:25,art:'tofu',
    desc:'Tofu dorado y después braseado en una salsa de ajo, soja y chile.',
    ingredients:[[320,'g','tofu firme'],[100,'ml','agua'],[24,'ml','salsa de soja'],[6,'g','ajo'],[4,'g','gochugaru'],[6,'g','azúcar'],[25,'g','cebolleta'],[12,'ml','aceite neutro'],[5,'ml','aceite de sésamo tostado']],
    steps:['Seca el tofu con papel de cocina y córtalo en láminas de 1,5 cm.',
      'Dora en el aceite neutro 3 minutos por cada cara. Deja espacio entre las piezas.',
      'Mezcla el agua con la soja, el ajo picado, el gochugaru, el azúcar y la mitad de la cebolleta. Viértelo sobre el tofu.',
      'Deja que burbujee de 6 a 8 minutos, regando las piezas con la salsa. Acaba fuera del fuego con el resto de la cebolleta y el sésamo.'],
    tip:'Si la salsa se seca antes de que el tofu se impregne, añade un chorrito de agua.',
    next:'gohan'
  },
  {
    id:'dal',name:'Dal de lenteja roja',place:'India',type:'Guisos',time:35,art:'dal',
    desc:'Lenteja pelada, cúrcuma y un último golpe de comino tostado.',
    ingredients:[[160,'g','lentejas rojas partidas'],[530,'ml','agua'],[120,'g','tomate maduro'],[80,'g','cebolla'],[10,'g','jengibre'],[6,'g','ajo'],[2,'g','cúrcuma'],[3,'g','comino en grano'],[20,'ml','aceite neutro'],[3,'g','sal'],[10,'ml','zumo de limón']],
    steps:['Enjuaga las lentejas. Cuécelas en el agua con la cúrcuma y el jengibre rallado unos 20 minutos a fuego suave.',
      'Mientras, pocha la cebolla en la mitad del aceite. Incorpora el tomate rallado y reduce 6 minutos.',
      'Mezcla el sofrito con las lentejas y la sal. Ajusta la textura con agua caliente y cocina 5 minutos más.',
      'Calienta el aceite restante. Añade el comino y, cuando chisporrotee, el ajo picado. En cuanto empiece a dorarse viértelo en el dal. Termina con limón.'],
    tip:'Esta última infusión de especias en grasa se llama tadka. Si las semillas se ennegrecen, repítela para evitar amargor.',
    next:'jazmin'
  },
  {
    id:'coco',name:'Calabaza al curry rojo',place:'Tailandia',type:'Guisos',time:30,art:'soup',
    desc:'Una versión vegetal con leche de coco, judías verdes y lima.',
    ingredients:[[350,'g','calabaza pelada'],[120,'g','judías verdes'],[300,'ml','leche de coco'],[15,'g','pasta de curry rojo vegetal'],[120,'ml','caldo vegetal'],[10,'ml','soja'],[15,'ml','zumo de lima'],[5,'g','albahaca'],[10,'ml','aceite neutro']],
    steps:['Corta la calabaza en dados de 2 cm y las judías en trozos de 4 cm.',
      'Sofríe la pasta de curry con el aceite durante un minuto, removiendo. Añade la mitad de la leche de coco y mezcla.',
      'Añade el caldo y la calabaza. Cuece 8 minutos e incorpora las judías y el resto de la leche de coco.',
      'Mantén un hervor suave otros 10 minutos o hasta que las verduras estén tiernas. Ajusta con soja y añade la lima y la albahaca fuera del fuego.'],
    tip:'Para esta versión, elige una pasta vegetal y comprueba la etiqueta. Algunas llevan pasta de gambas.',
    next:'jazmin'
  },
  {
    id:'adobo',name:'Adobo de patata y berenjena',place:'Filipinas',type:'Guisos',time:35,art:'adobo',
    desc:'Una versión casera del adobo filipino con vinagre, ajo y laurel.',
    ingredients:[[280,'g','berenjena'],[250,'g','patata'],[12,'g','ajo'],[35,'ml','vinagre de caña o manzana'],[30,'ml','soja'],[180,'ml','agua'],[2,'hojas','laurel'],[1,'g','pimienta negra'],[18,'ml','aceite neutro']],
    steps:['Corta la berenjena en dados gruesos y la patata en dados de 2 cm. Dora la berenjena en la mitad del aceite y reserva.',
      'Añade el aceite restante. Sofríe el ajo machacado 30 segundos, añade la patata y remueve.',
      'Incorpora el vinagre, la soja, el agua, el laurel y la pimienta. Cuando hierva, tapa y deja a fuego suave 15 minutos.',
      'Devuelve la berenjena y cocina sin tapa otros 6 a 8 minutos. Espera a que la patata esté tierna y la salsa brillante. Retira el laurel.'],
    tip:'Prueba la salsa antes de reducirla más. La soja aporta bastante sal.',
    next:'jazmin'
  }
];
recetas.push(...puestos,...regalos);
export const despensa=[
 ['Arroz japonés','Grano corto que se mantiene unido al cocer. Elige uno etiquetado para sushi si vas a formar piezas.','sushi'],
 ['Arroz jazmín','Grano largo y aromático. Úsalo como base para guisos con bastante salsa.','jazmin'],
 ['Vinagre de arroz','El natural te deja decidir la cantidad de azúcar y sal. El sazonado ya lleva aliño.','sushi'],
 ['Mirin','Condimento japonés dulce a base de arroz que aporta brillo a las salsas. El mirin tradicional contiene alcohol.','nikujaga'],
 ['Salsa de soja','Aporta sal y sabor intenso. Añádela poco a poco si después vas a reducir el caldo.','adobo'],
 ['Jengibre','Córtalo en láminas para perfumar un caldo y retirarlo luego, o rállalo si quieres integrarlo.','congee'],
 ['Gochugaru','Chile coreano en copos. Prueba primero una pequeña cantidad y ajusta el picante a tu gusto.','dubu'],
 ['Aceite de sésamo tostado','Unas gotas al terminar dan un aroma tostado. Para dorar a fuego fuerte, emplea aceite neutro.','dubu'],
 ['Cúrcuma','Da color dorado al dal. Añádela al principio de la cocción y evita dejarla sobre una tabla porosa.','dal'],
 ['Leche de coco','Agita el envase antes de abrirlo para mezclar la parte cremosa y la líquida.','coco'],
 ['Lenteja roja','Partida y pelada se deshace con facilidad. Es una forma de espesar un guiso sin triturarlo entero.','dal'],
 ['Cebolla','Pochada despacio aporta dulzor al curry. Si empieza a pegarse antes de ablandarse, baja el fuego y añade un poco de agua.','kare']
];
export const taller=[
 ['La olla con tapa','rice','La clave del arroz por absorción es controlar el vapor. Para dos raciones, empieza con un cazo de 16 a 18 cm de diámetro y tapa bien ajustada.','Si escapa vapor por todo el borde, prueba una olla con una tapa que asiente mejor antes de subir la cantidad de agua.','gohan'],
 ['La arrocera','cooker','Pesa el arroz en seco y lávalo. Para el agua, usa la marca interior para ese tipo de arroz y el vasito de tu máquina.','Si utilizas la marca del depósito, olvida el volumen calculado para olla. No sumes los dos. Deja reposar el arroz al terminar el ciclo.','sushi'],
 ['La pala de arroz','sushi','Una pala plana y ligeramente húmeda separa porciones sin aplastar el grano. También vale una espátula ancha.','En una fuente amplia, corta en diagonal y levanta desde abajo. Evita amasar el arroz con el aliño.','sushi'],
 ['La tapa flotante','pot','Recorta un disco de papel de horno algo menor que la olla. Haz un orificio en el centro y colócalo directamente sobre la comida, sin que sobresalga.','El caldo circula sobre las patatas sin tener que removerlas a cada rato. En Japón se conoce como otoshibuta.','nikujaga'],
 ['El roux','curry','Cocina el mismo peso de harina y mantequilla durante unos minutos. Al agregar caldo, el almidón de la harina espesa el líquido.','Para evitar grumos, incorpora primero solo un poco de caldo y bate hasta obtener una crema antes de seguir.','kare'],
 ['El tadka','dal','Calienta el aceite y añade el comino en grano. Cuando desprenda aroma incorpora el ajo. Pasa la mezcla al guiso en cuanto el ajo se dore.','Ten los ingredientes medidos y la olla cerca. Son unos segundos de diferencia entre tostado y quemado.','dal']
];
despensa.push(...estantes);
taller.push(...tecnicas);
export const weights={gohan:1.25,sushi:1.25,jazmin:1.5,congee:9};
export function formula(tipo,g){
  if(!Object.hasOwn(weights,tipo)||!Number.isInteger(g)||g<50||g>1000)return null;
  return {agua:g*weights[tipo],...(tipo==='sushi'?{vinagre:g*.2,azucar:g*.08125,sal:g*.02}:{})};
}
export function escalar(items,raciones){
  if(!Number.isInteger(raciones)||raciones<1||raciones>10)throw RangeError('Raciones');
  return items.map(([q,u,k])=>[Number((q*raciones/2).toFixed(3)),u,k]);
}
