import {clases} from './clases.js';
// Cada lección lleva a una receta. La primera opción es la clave y se baraja al jugar.
export const mundos=['Los arrozales','El mercado','La colina de los templos','La calle de los faroles'];
export const lecciones=[
 ['El primer grano','gohan',
  ['¿Qué arroz escogerías para comer gohan con palillos?','Japonés de grano corto','Basmati de grano largo','Arroz salvaje','El grano corto se mantiene unido sin tener que aplastarlo.'],
  ['El primer lavado deja el agua blanca. ¿Qué estás retirando?','Almidón de la superficie','La sal del aliño','El germen entero','El roce desprende almidón. Cambia el agua y repite con suavidad.'],
  ['¿Cuándo pesas el arroz para usar la calculadora?','En seco, antes de lavarlo','Después del remojo','Recién cocido','Tras el lavado, el peso ya incluye parte del agua.'],
  ['¿Qué buscamos al remojar el grano antes del hervor?','Hidratar también el centro','Tostar la superficie','Darle sabor a vinagre','Media hora en el agua medida facilita una cocción uniforme.']],
 ['El vapor escondido','gohan',
  ['El agua del gohan ya hierve. ¿Qué haces?','Bajar el fuego y mantener la tapa','Destapar y remover sin parar','Escurrir el agua del cazo','El vapor retenido ayuda a cocer el arroz a fuego bajo.'],
  ['Termina la cocción del gohan. ¿Cómo lo dejas reposar?','Diez minutos tapado y sin fuego','En un colador bajo el grifo','Sobre el fuego al máximo','El reposo reparte la humedad entre los granos.'],
  ['Queda un punto duro en el centro. ¿Cómo lo corriges?','Un poco de agua caliente y fuego bajo','Un golpe de fuego sin tapa','Aplastar el arroz con la pala','Añade una cucharada de agua y tapa un par de minutos para generar vapor.'],
  ['Tu arrocera indica el nivel de agua. ¿Qué cantidad usas?','La marca de la máquina para ese arroz','La marca más el agua de la receta','Dos veces el volumen de la olla','El vaso y la escala interior funcionan juntos. La calculadora está pensada para olla.']],
 ['El abanico','sushi',
  ['¿Qué tres ingredientes lleva nuestro sushi-zu?','Vinagre de arroz, azúcar y sal','Soja, sésamo y azúcar','Vinagre, caldo y ajo','Con vinagre sin sazonar puedes ajustar el equilibrio entre ácido, dulce y salado.'],
  ['La botella dice «vinagre sazonado». ¿Qué cambia?','Pruebo antes de añadir sal y azúcar','Doblo la cantidad de azúcar','Añado soja para quitar el azúcar','Algunos vinagres para sushi ya llevan los otros dos ingredientes.'],
  ['¿Cuándo incorporas el aliño?','Con el arroz caliente y extendido','Al agua del primer lavado','Con el arroz aún crudo','En una fuente ancha puedes repartirlo con la pala y enfriar el arroz a la vez.'],
  ['¿Cómo mezclas para que los granos queden enteros?','Cortes suaves y levantar desde abajo','Amasar con los puños','Batir con unas varillas','El borde de la pala separa porciones. Abanica mientras mezclas.']],
 ['Aroma de jazmín','jazmin',
  ['Buscas una guarnición aromática para un curry tailandés. ¿Cuál eliges aquí?','Arroz jazmín','Congee de jengibre','Arroz de sushi ya aliñado','El jazmín es un arroz largo y fragante que recoge bien la salsa.'],
  ['La receta lleva 240 ml de agua para 160 g. ¿Y para 80 g?','120 ml','160 ml','240 ml','Para esta olla partimos de 1,5 ml por gramo. Ajusta según tu arroz y tu tapa.'],
  ['Se escapa mucho vapor por el borde y el jazmín queda seco. ¿Qué compruebas primero?','Que la tapa ajuste bien','Que el cazo sea más ancho','Que haya vinagre en el agua','Una tapa que encaja limita las pérdidas de agua durante la cocción.'],
  ['¿Cómo esponjas el jazmín tras el reposo?','Con un tenedor, sin presionar','Con el fondo de un vaso','Agitando con agua fría','Levanta suavemente los granos para separarlos sin romperlos.']],
 ['El cuenco de la mañana','congee',
  ['Quieres una textura de gachas de arroz. ¿Qué eliges?','Congee','Gohan','Jazmín al vapor','La cocción prolongada con mucho líquido hace que los granos se abran.'],
  ['Para 100 g de arroz en nuestro congee, ¿cuánto caldo preparas?','900 ml','125 ml','150 ml','Aquí partimos de nueve partes de caldo por una de arroz en peso.'],
  ['El congee se pega al fondo. ¿Cómo lo evitas al espesar?','Remover más a menudo a fuego bajo','Subir el fuego y tapar por completo','Dejarlo sin tocar hasta que se seque','Al espesar, el caldo circula peor. Pasa la cuchara por el fondo.'],
  ['¿Qué señal te dice que el congee ya está cremoso?','El surco de la cuchara se cierra despacio','Los granos crujen al morderlos','El caldo sale transparente y muy líquido','Retíralo algo más suelto de lo que quieres. Se espesa al reposar.']],
 ['Copos de chile','dubu',
  ['¿Qué tofu aguanta mejor el dorado en láminas?','Firme','Sedoso batido','Crema de tofu','El tofu firme conserva su forma cuando lo giras en la sartén.'],
  ['¿Cómo consigues una costra dorada en el tofu?','Secarlo y dejar huecos entre piezas','Amontonarlo y tapar la sartén','Echar la salsa antes de dorarlo','Si se acumula humedad, las piezas se cuecen al vapor.'],
  ['En el puesto de especias, ¿qué pides para dar picante al dubu jorim?','Gochugaru','Mirin','Semillas de sésamo','El gochugaru es chile coreano en copos. Empieza con poca cantidad.'],
  ['La salsa se ha reducido antes de impregnar el tofu. ¿Cómo sigues?','Un chorrito de agua y regar las piezas','Más soja hasta cubrir por completo','Dejar al máximo hasta que se pegue','El agua permite seguir braseando sin concentrar todavía más la sal.']],
 ['La tapa de papel','nikujaga',
  ['¿Qué combinación da nombre al plato de esta lección, el nikujaga?','Carne y patata','Arroz y vinagre','Tofu y chile','Niku es carne y jaga viene de jagaimo, patata. Aquí usamos ternera.'],
  ['¿Qué ingrediente dulce de arroz da brillo al caldo japonés?','Mirin','Gochugaru','Vinagre de manzana','El mirin aporta dulzor y brillo al reducir la salsa.'],
  ['¿Dónde se coloca el disco de papel llamado otoshibuta?','Directamente sobre la comida','Debajo de la olla','Encima de la tapa exterior','El disco con un orificio ayuda a repartir el caldo sobre las patatas.'],
  ['Las patatas están tiernas. ¿Cómo mueves el guiso sin romperlas?','Balancear la olla por las asas','Remover enérgicamente con cuchara','Batir el caldo con varillas','Un vaivén suave conserva las esquinas de los dados.']],
 ['El curry de la casa','kare',
  ['¿Qué cocinas junto para hacer el roux del karē?','Harina y mantequilla','Caldo y manzana','Azúcar y soja','Usamos el mismo peso de harina y mantequilla. El almidón espesa el caldo.'],
  ['¿Qué harías para evitar grumos al diluir el roux?','Batir con un poco de caldo y añadir más poco a poco','Verter toda la olla de golpe sin mezclar','Echar encima más harina seca','Primero forma una crema lisa que se integre bien en el guiso.'],
  ['¿Cómo das un dulzor afrutado al curry japonés de la casa?','Con manzana rallada','Con copos de chile','Con ajo tostado','La manzana rallada se incorpora al final y se integra en la salsa.'],
  ['¿Cómo reconoces que el karē ha ligado?','La salsa cubre el dorso de la cuchara','Se parece al agua clara','Ya no queda nada de líquido','Tras incorporar el roux, cuece suavemente y remueve hasta que la salsa tenga cuerpo.']],
 ['Las semillas cantan','dal',
  ['¿Qué legumbre se deshace fácilmente en nuestro dal?','Lenteja roja pelada y partida','Garbanzo seco entero','Alubia blanca entera','Al estar partida y sin piel, la lenteja se ablanda pronto y da cuerpo al guiso.'],
  ['El dal empieza a teñirse de amarillo. ¿Qué has echado al agua?','Cúrcuma','Comino entero','Pimienta negra','Añadimos la cúrcuma al comienzo junto al jengibre.'],
  ['¿Qué es el tadka que corona las lentejas?','Especias calentadas en grasa','Una tapa de papel','Un aliño de arroz','El aceite recoge el aroma de las especias y lo reparte por el plato.'],
  ['El comino se ha ennegrecido. ¿Cómo salvas el dal?','Repetir el tadka antes de verterlo','Dejar que el ajo se queme también','Verterlo y batir a fondo','Las semillas quemadas amargan. Prepara otra tanda con menos calor.']],
 ['Un toque de lima','coco',
  ['Para la versión vegetal de este curry rojo, ¿qué miras en la etiqueta?','Si la pasta lleva gambas','Si la lata tiene abrefácil','Si la foto incluye arroz','Algunas pastas de curry llevan pasta de gambas. Aquí usamos una vegetal.'],
  ['¿Por qué sofreír un minuto la pasta de curry?','Para perfumar el aceite con las especias','Para eliminar todo el picante','Para convertirla en un roux','Remueve para que la pasta desprenda su aroma sin quemarse.'],
  ['¿Qué hortaliza entra primero en este guiso tailandés?','La calabaza en dados','Las judías verdes','Las hojas de albahaca','La calabaza lleva unos minutos de ventaja para que ambas verduras queden tiernas.'],
  ['¿Qué reservas hasta apagar el fuego del curry rojo?','Lima y albahaca','Pasta de curry y aceite','Calabaza y caldo','La lima y las hojas frescas conservan mejor su aroma al final.']],
 ['Vinagre y laurel','adobo',
  ['¿Qué pareja da carácter a nuestro adobo filipino?','Vinagre y salsa de soja','Leche de coco y lima','Curry y mantequilla','La acidez del vinagre contrasta con el sabor salado de la soja.'],
  ['¿Por qué reservas la berenjena tras dorarla?','Para que no se deshaga mientras cuece la patata','Para usarla cruda al final','Para enfriar el caldo','La berenjena vuelve a la cazuela durante los últimos minutos.'],
  ['La patata ya está tierna y la salsa algo líquida. ¿Cómo la concentras?','Cocer unos minutos sin tapa','Tapar y añadir un vaso de agua','Apartar del fuego y añadir hielo','Al destapar se evapora parte del agua. Prueba antes de reducir demasiado.'],
  ['El adobo lleva bastante soja. ¿Qué haces con la sal?','Probar después de reducir y ajustar','Salar el doble antes de empezar','Sustituir toda el agua por soja','La reducción concentra la sal que ya lleva la salsa de soja.']],
 ['La última comanda','congee',
  ['Quieres perfumar el caldo con jengibre y retirarlo de una pieza. ¿Cómo lo cortas?','En láminas grandes','Muy rallado','En puré','Las láminas se encuentran fácilmente antes de servir. Reserva unos hilos para decorar.'],
  ['¿Cuándo añades el aceite de sésamo tostado al congee?','Unas gotas al servir','Al agua del lavado','Antes de enjuagar el grano','Con el calor del cuenco basta para apreciar su aroma.'],
  ['El congee ha quedado demasiado compacto al reposar. ¿Qué añades?','Agua o caldo caliente poco a poco','Harina y mantequilla','Un puñado de arroz seco','Remueve mientras añades líquido para recuperar la textura que quieres.'],
  ['Tienes tres comensales y tu receta de dos lleva 100 g de arroz. ¿Cuánto pesas?','150 g','200 g','300 g','Cada ración de este congee usa 50 g en crudo. Multiplica el peso por tres.']]
];
mundos.push('El barrio del vapor','El callejón del wok','Los puestos del puerto','La terraza dulce');
lecciones.push(...clases);
export const total=lecciones.reduce((s,l)=>s+l.length-2,0);
export function opciones(){
  const indices=[1,2,3];
  for(let i=2;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [indices[j],indices[i]]=[indices[i],indices[j]];
  }
  return indices;
}
