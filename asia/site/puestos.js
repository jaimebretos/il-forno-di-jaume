// Segundo cuaderno. Las medidas son para dos raciones, también en las recetas de premio.
export const puestos=[
  {
    id:'gyoza',name:'Gyozas de col y jengibre',place:'Japón',type:'Bocados',time:45,art:'gyoza',
    pieces:6,desc:'Empanadillas con base crujiente y una costura de cinco pliegues.',
    ingredients:[[12,'discos','masa para gyozas'],[170,'g','col china'],[60,'g','zanahoria'],[20,'g','cebolleta'],[8,'g','jengibre'],[2,'g','sal'],[10,'ml','salsa de soja'],[5,'ml','aceite de sésamo tostado'],[12,'ml','aceite neutro'],[70,'ml','agua'],[15,'ml','vinagre de arroz']],
    steps:['Pica muy fina la col. Mézclala con la sal, espera 10 minutos y estrújala en un paño. Ralla la zanahoria y el jengibre.',
    'Mezcla la col con la zanahoria, la cebolleta picada, el jengibre, la soja y el aceite de sésamo. Mantén tapados los discos mientras trabajas.',
    'Pon una cucharadita colmada en cada centro. Humedece medio borde con un dedo. Haz cinco pliegues en la cara delantera y presiona contra la cara lisa para cerrar.',
    'Coloca las gyozas de pie en una sartén de 26 cm con el aceite neutro. Dora la base 2 minutos a fuego medio. Baja el fuego, vierte el agua por un lateral y tapa enseguida.',
    'Cuece 5 minutos al vapor. Destapa y deja que se evapore el resto del agua hasta que vuelva el crujido. Sirve con el vinagre en un cuenco.'],
    tip:'Si haces varias tandas, reparte el relleno, pero mide el agua según la sartén. Basta con una capa fina para generar vapor.',next:'bao'
  },
  {
    id:'bao',name:'Pan bao al vapor',place:'China',type:'Bocados',time:115,art:'bao',
    pieces:2,desc:'Panecillos plegados para abrir y rellenar todavía templados.',
    ingredients:[[180,'g','harina de trigo común'],[98,'ml','agua templada'],[3,'g','levadura seca de panadería'],[10,'g','azúcar'],[2,'g','sal'],[12,'ml','aceite neutro'],[100,'g','pepino'],[30,'g','crema de cacahuete'],[10,'ml','salsa de soja'],[15,'ml','zumo de lima']],
    steps:['Mezcla harina, agua, levadura, azúcar, sal y la mitad del aceite. Amasa 8 minutos, hasta que la superficie se vea lisa. Tapa y deja crecer unos 55 minutos, hasta casi doblar su volumen.',
    'Desgasifica, divide en porciones de unos 75 g y bolea. Tras 5 minutos de descanso, estira cada bola en un óvalo de medio centímetro de grosor.',
    'Pincela una cara con el aceite restante. Dobla cada óvalo por la mitad con el aceite por dentro, apoya sobre un cuadrado de papel de horno y deja levar tapado 20 minutos.',
    'Deja un par de dedos entre panes. Cocina al vapor con hervor constante 10 minutos y el agua por debajo de la cesta. Apaga, espera 3 minutos y levanta la tapa despacio.',
    'Mezcla la crema de cacahuete con la soja y la lima. Abre los panes por el pliegue y rellena con la crema y el pepino en cintas.'],
    tip:'Recorta el papel al tamaño del pan. Si cubre la cesta entera, el vapor tendrá dificultades para subir.',next:'banh'
  },
  {
    id:'onigiri',name:'Onigiri de sésamo',place:'Japón',type:'Bocados',time:15,art:'onigiri',
    pieces:2,desc:'Triángulos de gohan con una tira de nori crujiente y corazón de miso.',
    ingredients:[[360,'g','gohan recién cocido'],[40,'g','zanahoria'],[12,'g','miso blanco'],[6,'g','sésamo tostado'],[4,'g','alga nori'],[1,'g','sal fina']],
    steps:['Parte de gohan templado sin aliñar. Ralla la zanahoria muy fina, exprime el exceso de líquido y mezcla con el miso y el sésamo.',
    'Humedece ligeramente las manos y reparte la sal en las palmas. Toma unos 90 g de arroz, forma un hueco y pon en él una cucharadita de relleno.',
    'Cierra con arroz de los bordes. Ahueca una mano y dobla la otra en ángulo. Gira tres veces presionando lo justo para formar las caras del triángulo.',
    'Corta el nori en tiras y abraza la base de cada pieza justo antes de comer.'],
    tip:'Si se rompe, pon menos relleno. Si al morder parece un bloque, la próxima vez afloja la presión.',next:'gohan'
  },
  {
    id:'yakisoba',name:'Yakisoba de verduras',place:'Japón',type:'Fideos',time:20,art:'yakisoba',
    desc:'Fideos de trigo, col dorada y una salsa agridulce que se pega a cada hebra.',
    ingredients:[[300,'g','fideos de trigo cocidos'],[120,'g','col'],[80,'g','zanahoria'],[70,'g','cebolla'],[30,'g','kétchup'],[20,'ml','salsa de soja'],[10,'ml','vinagre de arroz'],[6,'g','azúcar'],[14,'ml','aceite neutro'],[20,'g','cebolleta']],
    steps:['Mezcla el kétchup, la soja, el vinagre y el azúcar. Suelta los fideos con los dedos. Corta la col en cuadrados, la cebolla en pluma y la zanahoria en bastones finos.',
    'Calienta el wok con la mitad del aceite. Saltea cebolla y zanahoria 2 minutos. Suma la col, deja que coja color otro minuto y reserva en un plato.',
    'Añade el resto del aceite, extiende los fideos y espera 45 segundos antes de moverlos. Dales la vuelta por secciones.',
    'Devuelve las verduras y echa la salsa por la pared caliente del wok. Mezcla 1 minuto con dos espátulas. Termina con cebolleta picada.'],
    tip:'Si al echar la verdura se forma un charco, retira la mitad y trabaja en dos tandas. Recuperarás el dorado.',next:'goreng'
  },
  {
    id:'japchae',name:'Japchae de colores',place:'Corea',type:'Fideos',time:35,art:'japchae',
    desc:'Fideos de boniato translúcidos y elásticos con espinaca, pimiento y sésamo.',
    ingredients:[[140,'g','fideos de almidón de boniato'],[100,'g','espinaca'],[80,'g','zanahoria'],[100,'g','pimiento rojo'],[80,'g','cebolla'],[30,'ml','salsa de soja'],[10,'g','azúcar'],[6,'g','ajo'],[12,'ml','aceite de sésamo tostado'],[12,'ml','aceite neutro'],[6,'g','sésamo tostado']],
    steps:['Disuelve el azúcar en la soja con el ajo rallado y el aceite de sésamo. Corta las verduras, salvo la espinaca, en tiras finas.',
    'Escalda la espinaca 20 segundos, enfría y exprime bien. Saltea las demás verduras por separado con el aceite neutro, entre 1 y 3 minutos por tanda.',
    'Cuece los fideos según su paquete hasta que estén flexibles y sin núcleo duro. Escurre y corta las hebras largas con tijeras de cocina.',
    'Pasa los fideos a una sartén con la mitad del aliño. Remueve un minuto. Fuera del fuego mezcla con las verduras, el resto del aliño y el sésamo.'],
    tip:'Prueba una hebra antes de escurrir. Debe ceder al morder y conservar un poco de elasticidad.',next:'dubu'
  },
  {
    id:'goreng',name:'Mie goreng con tofu',place:'Indonesia',type:'Fideos',time:25,art:'goreng',
    desc:'Una versión de casa con soja dulce, brotes, dados dorados de tofu y lima.',
    ingredients:[[160,'g','fideos de trigo secos'],[180,'g','tofu firme'],[100,'g','col'],[80,'g','brotes de soja'],[30,'ml','kecap manis'],[12,'ml','salsa de soja'],[8,'g','ajo'],[4,'g','chile fresco'],[15,'ml','zumo de lima'],[18,'ml','aceite neutro']],
    steps:['Cuece los fideos un minuto menos de lo que indica el paquete y escurre bien. Mezcla las dos salsas de soja.',
    'Seca el tofu, córtalo en dados de 2 cm y dóralo en el wok con la mitad del aceite, girando las piezas durante unos 6 minutos. Reserva.',
    'Añade el resto del aceite, el ajo picado y el chile. A los 20 segundos incorpora la col en tiras y los brotes. Saltea hasta que estén bien cocinados y el wok vuelva a chisporrotear.',
    'Devuelve el tofu, añade fideos y salsa y mezcla a fuego medio 1 o 2 minutos. Reparte en cuencos y exprime la lima por encima.'],
    tip:'El kecap manis se carameliza con rapidez. Si empieza a pegarse demasiado, baja el fuego y añade una cucharada de agua.',next:'japchae'
  },
  {
    id:'banh',name:'Bánh mì de tofu',place:'Vietnam',type:'Bocados',time:35,art:'banh',
    desc:'Pan crujiente, encurtido rápido y tofu lacado. El contraste está en cada mordisco.',
    ingredients:[[240,'g','pan tipo baguette'],[240,'g','tofu firme'],[100,'g','zanahoria'],[80,'g','rábano blanco'],[60,'ml','vinagre de arroz'],[60,'ml','agua'],[14,'g','azúcar'],[2,'g','sal'],[20,'ml','salsa de soja'],[8,'g','miel'],[10,'ml','aceite neutro'],[60,'g','pepino'],[10,'g','cilantro'],[24,'g','mayonesa']],
    steps:['Corta la zanahoria y el rábano en bastones finos. Disuelve sal y azúcar en el agua y el vinagre, sumerge los bastones y deja reposar 20 minutos.',
    'Seca el tofu en láminas de 1 cm. Dóralo con el aceite 3 minutos por cara. Mezcla la soja y la miel, vierte y gira las piezas a fuego bajo hasta que brillen.',
    'Abre el pan a lo largo sin separar las dos mitades. Tuesta la cara interior y unta una capa fina de mayonesa.',
    'Intercala tofu, pepino en láminas, encurtidos bien escurridos y cilantro. Cierra y sirve en cuanto esté montado.'],
    tip:'Si el pepino tiene muchas semillas, retira el centro con una cucharilla para que el pan aguante crujiente.',next:'gyoza'
  },
  {
    id:'okonomi',name:'Okonomiyaki de col',place:'Japón',type:'Bocados',time:30,art:'okonomi',
    pieces:1,desc:'Tortitas gruesas de col, con cuadrícula de mayonesa y salsa casera.',
    ingredients:[[260,'g','col'],[90,'g','harina de trigo'],[100,'g','huevo batido'],[90,'ml','caldo vegetal'],[30,'g','cebolleta'],[12,'ml','aceite neutro'],[32,'g','kétchup'],[10,'ml','soja'],[6,'g','miel'],[20,'g','mayonesa'],[2,'g','alga nori']],
    steps:['Mezcla kétchup, soja y miel para la salsa. Pica la col en tiras cortas y finas. Reserva un poco de cebolleta para el final.',
    'Bate el huevo con el caldo e incorpora la harina sin trabajarla en exceso. Añade la col y la cebolleta justo antes de cocinar.',
    'Reparte la mezcla en discos de unos 15 cm de diámetro en una sartén aceitada a fuego medio. Deja 4 minutos, gira con dos espátulas y cocina tapado otros 5 minutos.',
    'Destapa y cocina hasta que el centro esté bien cuajado. Pinta con la salsa, dibuja líneas de mayonesa y acaba con tiras de nori y cebolleta.'],
    tip:'Resiste la tentación de aplastar la tortita al darle la vuelta. Las pequeñas cámaras de aire la mantienen ligera.',next:'yakisoba'
  },
  {
    id:'paratha',name:'Paratha de capas',place:'India',type:'Bocados',time:55,art:'paratha',
    pieces:2,desc:'Panes de sartén que se abren en espirales finas para mojar en el dal.',
    ingredients:[[200,'g','harina integral de trigo fina'],[130,'ml','agua templada'],[4,'g','sal'],[32,'g','mantequilla clarificada']],
    steps:['Reserva una cucharada de harina para estirar. Mezcla el resto con la sal y el agua. Amasa 6 minutos. Tapa y deja reposar 20 minutos.',
    'Divide en porciones de unos 80 g. Estira cada una hasta que quede muy fina. Pinta con la mitad de la mantequilla fundida repartida entre todas y espolvorea harina.',
    'Pliega en acordeón, enrolla la tira como una caracola y esconde el extremo debajo. Deja descansar 5 minutos y aplana suavemente con el rodillo hasta unos 16 cm.',
    'Cocina en sartén caliente unos 2 minutos por lado. Al girar, pinta con el resto de la mantequilla. Espera a que aparezcan manchas tostadas y separa las capas con las manos al templarse.'],
    tip:'Si al estirar la masa vuelve hacia atrás, dale otros 5 minutos de descanso en vez de tirar con más fuerza.',next:'dal'
  },
  {
    id:'dorayaki',name:'Dorayaki de judía roja',place:'Japón',type:'Dulces',time:35,art:'dorayaki',
    pieces:2,desc:'Dos tortitas color miel que esconden una capa de anko.',
    ingredients:[[100,'g','huevo batido'],[55,'g','azúcar'],[14,'g','miel'],[90,'g','harina de trigo'],[3,'g','impulsor químico'],[18,'ml','agua'],[3,'ml','aceite neutro'],[120,'g','anko']],
    steps:['Bate huevo, miel y azúcar hasta que la mezcla espume. Tamiza harina e impulsor encima y mezcla sin batir de más. Deja reposar 15 minutos.',
    'Incorpora el agua poco a poco hasta que la masa caiga en cinta. Unta una sartén antiadherente con aceite y retira el exceso con papel.',
    'A fuego medio bajo vierte unos 30 g por disco desde un mismo punto. Cuando aparezcan burbujas y los bordes estén mates, da la vuelta y cocina hasta que la otra cara esté hecha, unos 40 segundos.',
    'Cubre las tortitas con un paño. Empareja las de tamaño similar por la cara más clara. Rellena con anko, dejando más en el centro, y presiona los bordes.'],
    tip:'Haz una pieza de prueba. Si se oscurece antes de que asomen las burbujas, baja el fuego y enfría un poco la sartén.',next:'mango'
  },
  {
    id:'mango',name:'Arroz dulce con mango',place:'Tailandia',type:'Dulces',time:285,art:'mango',
    desc:'Arroz glutinoso al vapor bañado en coco, con mango maduro. Incluye cuatro horas de remojo.',
    ingredients:[[130,'g','arroz glutinoso tailandés'],[190,'ml','leche de coco'],[30,'g','azúcar'],[2,'g','sal'],[230,'g','mango pelado'],[5,'g','sésamo tostado']],
    steps:['Lava el arroz y déjalo en remojo cubierto de agua 4 horas. Escúrrelo bien y extiéndelo en una vaporera forrada con una tela fina húmeda.',
    'Cocina al vapor 25 minutos, dando la vuelta al arroz a mitad de cocción. Comprueba que se vea translúcido y no tenga el centro duro.',
    'Calienta suavemente la leche de coco, el azúcar y la sal hasta disolver. Mezcla dos tercios de esta crema con el arroz todavía caliente y tapa 15 minutos.',
    'Corta el mango en abanico junto al arroz. Termina con el resto de la crema y sésamo tostado.'],
    tip:'Este arroz se cuece al vapor después del remojo. La proporción de agua para el arroz jazmín de la calculadora no sirve aquí.',next:'turon'
  },
  {
    id:'turon',name:'Turón al horno',place:'Filipinas',type:'Dulces',time:30,art:'turon',
    pieces:2,desc:'Nuestra versión al horno de los rollitos de plátano y azúcar moreno.',
    ingredients:[[4,'láminas','masa de rollito de primavera'],[200,'g','plátano maduro firme'],[22,'g','azúcar moreno'],[12,'ml','aceite neutro'],[8,'g','harina'],[12,'ml','agua']],
    steps:['Precalienta el horno a 210 °C con calor arriba y abajo. Mezcla harina y agua hasta formar una pasta para sellar.',
    'Corta el plátano longitudinalmente en bastones de unos 50 g. Pásalos por el azúcar y coloca cada uno en el tercio inferior de una lámina en forma de rombo.',
    'Dobla la punta inferior sobre el relleno, mete los laterales y enrolla. Sella la última punta con la pasta. Coloca con la unión hacia abajo en una bandeja con papel.',
    'Pincela con aceite, hornea de 15 a 18 minutos y gira a mitad. Deja templar antes de cortar para que el relleno se asiente.'],
    tip:'Si el plátano ya está demasiado blando, suelta mucha humedad. Elige uno dulce que todavía aguante el corte.',next:'dorayaki'
  }
];

export const regalos=[
  {
    id:'pina',name:'Arroz de la piña fugitiva',place:'Tailandia',type:'Arroces',time:20,art:'pina',unlock:'album',
    desc:'El gato ha encontrado un escondite para la piña. Arroz salteado con anacardos y un cuenco de fruta.',
    ingredients:[[350,'g','arroz jazmín cocido'],[160,'g','piña fresca'],[60,'g','guisantes cocidos'],[40,'g','anacardos tostados'],[20,'g','cebolleta'],[75,'g','pimiento rojo'],[5,'g','curry suave'],[18,'ml','soja'],[15,'ml','aceite neutro']],
    steps:['Corta una piña por la mitad a lo largo, vacía una mitad y reserva su cáscara. Pesa la pulpa que necesitas, córtala en dados y sécala. Separa los granos del arroz cocido.',
    'Dora la piña 1 minuto por cada lado en el wok con la mitad del aceite y reserva. Saltea el pimiento picado y los guisantes en el resto del aceite 2 minutos.',
    'Abre un hueco, incorpora el curry y enseguida el arroz. Saltea por tandas con la soja hasta que esté bien caliente y cada grano tenga color.',
    'Apaga, añade la piña y los anacardos. Sirve dentro de la cáscara con la cebolleta en aros. El gato promete mantener el secreto.'],
    tip:'Dora la fruta sola y añádela al final. Así su jugo no cuece el arroz en el wok.',next:'jazmin'
  },
  {
    id:'luna',name:'Lunas de sésamo',place:'China',type:'Dulces',time:55,art:'luna',unlock:'dragon',
    pieces:4,desc:'Tangyuan de sésamo negro, en un caldo dulce de jengibre. La receta que custodiaba el dragón.',
    ingredients:[[100,'g','harina de arroz glutinoso'],[78,'ml','agua templada'],[35,'g','pasta de sésamo negro'],[18,'g','azúcar glas'],[14,'g','mantequilla blanda'],[500,'ml','agua para el caldo'],[15,'g','jengibre'],[22,'g','azúcar moreno']],
    steps:['Mezcla pasta de sésamo, azúcar glas y mantequilla. Forma bolitas de unos 8 g y enfría en el congelador 15 minutos para poder envolverlas.',
    'Mezcla la harina de arroz glutinoso con el agua templada poco a poco. Busca una masa suave que se pueda modelar sin grietas. Tapa y deja reposar 10 minutos.',
    'Forma discos de masa de unos 22 g. Encierra una bolita negra en cada disco, pellizca la unión y rueda entre las palmas hasta que quede lisa.',
    'Cuece el jengibre en láminas con el agua del caldo y el azúcar moreno 10 minutos. En otro cazo, cuece las bolitas en abundante agua a hervor suave, removiendo al principio. Cuando floten, espera otros 2 o 3 minutos hasta que estén tiernas.',
    'Escurre con una espumadera y sirve en el caldo colado. Deja templar el relleno antes de abrirlas.'],
    tip:'Si el borde se agrieta, alísalo con un dedo húmedo. La harina de arroz común da otra textura.',next:'dorayaki'
  }
];

export const estantes=[
 ['Piel de gyoza','Discos finos de trigo. Mantén el paquete bajo un paño para que el borde se doble sin romperse.','gyoza'],
 ['Nori','Alga seca en láminas. Guárdala cerrada y corta las tiras con tijeras secas justo antes de usarlas.','onigiri'],
 ['Miso blanco','Pasta fermentada suave. Empieza con poca cantidad en el relleno, porque también aporta sal.','onigiri'],
 ['Harina de trigo','Para los bao usamos harina común. Una masa bien amasada da superficie lisa y miga elástica.','bao'],
 ['Fideos de boniato','Los dangmyeon absorben la salsa y quedan translúcidos. Corta las hebras largas cuando ya estén cocidas.','japchae'],
 ['Kecap manis','Soja dulce indonesia, densa y oscura. Añádela al final del salteado para evitar que se queme.','goreng'],
 ['Daikon','Rábano blanco largo. Los bastones finos toman enseguida el sabor del encurtido.','banh'],
 ['Col','Para una tortita ligera, corta las hojas muy finas y pica aparte los nervios más gruesos.','okonomi'],
 ['Ghee','Mantequilla clarificada. Pincela la masa estirada para crear capas que se separen en la sartén.','paratha'],
 ['Anko','Pasta dulce de judía roja. Puede ser fina o tener trocitos. Una cucharada en el centro abomba el dorayaki.','dorayaki'],
 ['Arroz glutinoso','Para el postre con mango, elige el grano largo glutinoso tailandés y dale tiempo de remojo.','mango'],
 ['Masa para rollitos','Láminas de trigo que se pliegan en seco. Evita confundirlas con las obleas de arroz que se hidratan.','turon']
];
export const tecnicas=[
 ['Los cinco pliegues','gyoza','Sostén el disco como una media luna con el relleno en el centro. Deja un centímetro libre y humedece solo la mitad de la circunferencia.','Pellizca cinco pequeñas ondas en un lado. Presiónalas contra el lado liso y apoya la base en la mesa para que se mantenga en pie.','gyoza'],
 ['La vaporera','bao','Ajusta el agua para que no toque los panes al hervir. Deja hueco entre los trozos de papel y entre los bao para que el vapor circule.','Al terminar apaga y espera unos minutos. Levanta la tapa inclinada para que las gotas resbalen fuera de los panes.','bao'],
 ['El golpe de wok','pan','Deja las verduras cortadas y la salsa mezclada antes de encender el fuego. La sartén tiene que recuperar el calor entre tandas.','Para ensayar en frío, usa arroz seco en una sartén limpia. Empuja hacia delante y tira del mango hacia ti para que los granos vuelvan al centro.','yakisoba'],
 ['El encurtido rápido','banh','Corta los bastones de la misma sección. Prepara una mezcla de agua y vinagre de arroz a partes iguales, con azúcar y sal.','Sumerge las verduras 20 minutos y escurre bien antes de montar el bocadillo. Se prepara para comer en el momento.','banh'],
 ['El pliegue en acordeón','paratha','Estira, pincela y enharina la masa. Pliega una tira hacia delante y otra hacia atrás hasta recoger la lámina entera.','Enrolla sin apretar y deja que se relaje la espiral. Al estirarla por segunda vez usa pasadas suaves y cortas.','paratha'],
 ['El dorado uniforme','dorayaki','Unta la sartén y retira el exceso de aceite. Vierte la masa desde un punto fijo para obtener discos redondos.','Fíjate en las burbujas y en el borde mate. Gira cada disco una sola vez, sin aplastarlo.','dorayaki']
];
