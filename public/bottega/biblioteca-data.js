import {KNOWLEDGE,CATEGORIES} from './bottega-data.js';
import {fuerzas,secreto} from './calculator.js';

const harina=casa=>['Harina',`${casa} Como orientación, ${fuerzas.map(f=>`${f.w} para ${f.horno.toLowerCase()} (${f.alcance})`).join(' y ')}. ${secreto}`];

export const spaces={
  quaderno:{n:'01',title:'Il Quaderno',verb:'Cocinar',summary:'Recetas de Italia y Asia, guías, glosario y despensa del obrador.',groups:['glosario','ricettario','guias','despensa']},
  laboratorio:{n:'02',title:'Il Laboratorio',verb:'Experimentar',summary:'La ciencia de la pizza, calculadoras y ensayos del obrador.',groups:['herramientas','fase-1','fase-2','fase-3','fase-4','ensayos']},
  officina:{n:'03',title:'L’Officina',verb:'Fabricar',summary:'Útiles, planos y piezas para imprimir en 3D.',groups:['disenos','equipo']},
  ingegnere:{n:'04',title:'L’Ingegnere',verb:'Conocer',summary:'De los circuitos a la cocina. La historia de Jaume.',groups:[]}
};
export const groups={
  glosario:'Fase 00 · Conceptos básicos',ricettario:'Ricettario',guias:'Guías de ejecución',despensa:'Despensa del obrador',
  herramientas:'Herramientas', 'fase-1':'01 · Materias primas','fase-2':'02 · Reología y fermentación',
  'fase-3':'03 · Física del horno','fase-4':'04 · Parámetros avanzados',ensayos:'Registro de ensayos',
  equipo:'Equipamiento y útiles',disenos:'Diseños 3D'
};
export const states={published:'Publicado',lab:'En laboratorio',prototype:'Prototipo',soon:'Próximamente'};
// `reviewed` indica fórmula y tiempos repasados sobre el papel. `confirmed` queda
// para una tanda medida en el obrador y retira cualquier aviso.
export const revision=e=>e.confirmed?'':e.reviewed?'Revisada técnicamente':'Pendiente de confirmar';
export const owner=group=>Object.keys(spaces).find(k=>spaces[k].groups.includes(group));
const items=[];
function add(id,group,title,summary,links,extra={}){
  const level=group.startsWith('fase-')?'Técnico':group==='ensayos'?'Experimental':'Básico';
  items.push({id,group,title,summary,level,state:'published',links:links.split(' '),...extra})
}
function term(n,title,summary,example,links,words,metrics){
  add('Q-00.'+n,'glosario',title,summary,links,{example,words,metrics})
}
term(1,'La fuerza W y el equilibrio P/L','W expresa el trabajo necesario para inflar una lámina de masa hasta que se rompe. P/L compara cuánto se resiste y cuánto se deja estirar.',
  'Dos harinas W280 pueden abrirse de forma distinta. Con una P/L alta, la bola puede retraerse aunque la harina sea fuerte. Prueba a dejarla reposar antes de estirar de nuevo.',
  'LAB-1.2 TOOL-01 REC-01',['fuerza W','W','P/L','alveograma'],[['W','Fuerza'],['P','Tenacidad'],['L','Extensibilidad']]);
term(2,'Hidratación y porcentaje panadero','La harina total representa el 100 %. Divide el peso del agua entre el de la harina y multiplica por cien para obtener la hidratación.',
  'Con 500 g de harina, una hidratación del 66 % pide 330 g de agua. Una sal al 2,8 % son otros 14 g. Incluye la harina y el agua del fermento en ambos totales.',
  'LAB-2.2 TOOL-02 REC-01',['hidratación','porcentaje panadero'],[['Harina','100 %'],['Agua','66 %'],['Sal','2,8 %']]);
term(3,'¿Cuánta agua admite mi harina?','La absorción depende de las proteínas, del almidón dañado en la molienda y de la fibra. Una misma cantidad de agua da tactos distintos.',
  'Reserva 30 g por kilo de harina. Tras un reposo, añade esa agua poco a poco si la masa aún sostiene la forma. Apunta cuánto ha entrado.',
  'TOOL-01 LAB-1.1 REC-02',['absorción','absorber agua'],[['Prueba','1 kg de harina'],['Reserva','30 g']]);
term(4,'La red de gluten','Al hidratar y trabajar la harina de trigo, las gluteninas y las gliadinas forman una red que retiene el gas y permite estirar la masa.',
  'Deja relajar una muestra y ábrela entre las yemas. Si se hace translúcida antes de rasgarse, la red ya tiene continuidad.',
  'LAB-2.1 GUI-01',['gluten','gluteninas','gliadinas'],[['Gluteninas','Elasticidad'],['Gliadinas','Extensibilidad']]);
term(5,'Fermentación y maduración','Durante la fermentación se produce gas. La maduración incluye cambios en almidones y proteínas que alteran el sabor y el tacto. Ambos procesos se solapan.',
  'Dos masas con el mismo volumen pueden tener extensibilidades distintas. En frío también importa cuánto tarda el centro de la masa en enfriarse.',
  'LAB-2.3 LAB-2.4 REC-01',['fermentación','maduración'],[['Frigorífico','4 °C'],['Referencia','22 °C']]);
term(6,'Autólisis y fermentólisis','En la autólisis reposan harina y agua sin sal ni fermento. Si incorporas levadura o masa madre desde el principio, se habla de fermentólisis.',
  'Para la contemporánea, mezcla 1 kg de harina con 620 g de agua. Tras media hora incorpora la levadura, la sal y el agua que hayas reservado.',
  'REC-02 LAB-2.1 LAB-2.4',['autólisis','fermentólisis'],[['Reposo de referencia','30 min'],['Agua inicial','62 %']]);
term(7,'Levadura fresca, seca y masa madre','Fresca e instantánea tienen distinta concentración. La masa madre aporta su propia harina y agua, y su actividad depende del último refresco.',
  'Si la receta indica 3 g de fresca, parte de 1 g de seca instantánea y revisa las indicaciones del envase. Para sustituirla por masa madre hay que recalcular la fórmula.',
  'LAB-1.4 LAB-4.1 TOOL-02',['levadura fresca','levadura seca','masa madre','levadura'],[['Fresca','3 g'],['Instantánea','≈ 1 g'],['Cultivo','Sin equivalencia fija']]);
term(8,'Temperatura final de la masa','La DDT es la temperatura objetivo al terminar de amasar. Ajustar la temperatura del agua ayuda a compensar el calor de la cocina y la amasadora.',
  'Mide el centro de la masa al terminar. Si la temperatura supera tu objetivo, apunta la diferencia y corrige el agua de la siguiente tanda.',
  'TOOL-02/ddt GUI-01 LAB-2.5',['DDT','temperatura final de la masa'],[['Masa directa','23–25 °C'],['Objetivo inicial','24 °C']]);

export const protocols={
  'REC-01':{name:'Directa 24 h',hydration:66,max:66,weight:260,salt:2.8,fresh:.20,dry:.07,roomHours:5,coldHours:19},
  'REC-02':{name:'Contemporánea 48 h',hydration:70,max:72,weight:265,salt:2.8,fresh:.15,dry:.05,roomHours:6,coldHours:42,initial:62}
};
add('REC-01','ricettario','Masa directa · 24 h al 66 %','La base de la casa. Una masa fácil de abrir, con centro fino y un borde tierno. Cuenta unas 24 horas en total.',
  'GUI-01 GUI-02 GUI-03 GUI-04 LAB-2.3 TOOL-01 TOOL-02/ddt LOG-001 TOOL-04/encoge',{
  reviewed:true,tags:['Pizza','Masa directa'],metrics:[['Bola','250–260 g'],['Frío','18–20 h a 4 °C'],['Masa final','23–24 °C']],
  timeline:['15 min · Amasado','1 h 30 · Bloque','18–20 h · Frío','3–4 h · En bola','60–90 s a 450 °C o 90–120 s a 400 °C · Horno'],
  steps:['Calcula la temperatura del agua según tu cocina y el método de amasado. Pesa cada ingrediente por separado.',
  'Disuelve la levadura fresca en el agua. Si usas instantánea, sigue el envase. Mezcla con cuatro quintas partes de la harina hasta que desaparezcan las zonas secas.',
  'Incorpora la sal y el resto de la harina. Amasa hasta que la piel se alise y se pueda estirar una membrana fina.',
  'Tapa y deja reposar 90 minutos a 21–22 °C. Haz un pliegue a los 30 minutos.',
  'Guarda el bloque tapado entre 18 y 20 horas a 4 °C. Divide en frío, bolea y deja las piezas cubiertas entre 3 y 4 horas a 21–22 °C.',
  'Abre con las yemas, coloca los ingredientes y hornea. Calcula 60–90 segundos a 450 °C o 90–120 segundos a 400 °C y empieza a mirar el punto un poco antes. Cambia con la temperatura real de la piedra y la potencia de la resistencia superior.'],
  sections:[harina('La referencia es Caputo Pizzeria, con W 260–280.'),
  ['Fermentación y levadura','Entre bloque, frío y bola suma de 22,5 a 25,5 horas, sin contar el amasado. La levadura es un punto de partida. Ajústala según la temperatura real de tu nevera y cómo evoluciona la masa.']],
  check:'La bola cede bajo los dedos y el disco mantiene el tamaño al soltarlo. Si vuelve hacia el centro, dale algo más de reposo en caja.'});
add('REC-02','ricettario','Contemporánea · 48 h al 70–72 %','Una masa más húmeda para un borde de alvéolos grandes. El agua entra en dos tandas para que puedas evaluar la estructura.',
  'Q-00.6 GUI-01 GUI-02 GUI-04 LAB-2.2 LOG-003 TOOL-02/ddt TOOL-04/pegajosa CAD-01',{
  reviewed:true,tags:['Pizza','Masa contemporánea'],level:'Avanzado',metrics:[['Bola','260–270 g'],['Frío','40–42 h a 4 °C'],['Masa final','Hasta 24 °C']],
  timeline:['30 min · Autólisis','15 min · Amasado','2 h · Pliegues','40–42 h · Frío','4 h · En bola','60–90 s · Horno a 450 °C'],
  steps:['Mezcla la harina con agua equivalente al 62 % del peso de la harina. Cubre y deja reposar 30 minutos.',
  'Añade la levadura con una pequeña parte del agua reservada. Cuando la mezcla gane consistencia, incorpora la sal.',
  'Añade el resto en hilo fino, dejando que se absorba antes de continuar. Apunta el peso real si decides parar antes.',
  'Termina en torno a 24 °C. Durante dos horas de reposo cubierto haz dos pliegues, uno a los 30 minutos y otro a los 60.',
  'Refrigera el bloque tapado de 40 a 42 horas a 4 °C. Porciona nada más sacarlo y bolea con suavidad.',
  'Deja relajar unas 4 horas en caja a 21–22 °C. Abre sin aplastar la corona y hornea a 450 °C durante 60–90 segundos. Vigila sobre todo cómo se desarrolla y se dora el cornicione.'],
  table:[['4 bolas de 265 g','70 % · Referencia','72 % · Avanzada'],['Harina','613 g','606 g'],['Agua','429 g','436 g'],['Sal','17,2 g','17 g'],['Levadura fresca','0,92 g','0,91 g'],['Total','1.060 g','1.060 g']],
  sections:[['Hidratación','El 70 % es la receta de referencia. El 72 % es una variante avanzada, para cuando ya controles la masa.'],
  harina('La referencia es Caputo Nuvola Super, con W 320–340.'),
  ['Fermentación y levadura','Entre pliegues, frío y bola suma de 46 a 48 horas, sin contar la autólisis ni el amasado. La levadura es un punto de partida. Ajústala según la temperatura real de tu nevera y cómo evoluciona la masa.']],
  check:'Después de cada pliegue la masa debe sostenerse un poco mejor. Si se desparrama y se calienta, interrumpe el amasado y mide la temperatura.'});
add('REC-05','ricettario','Bases bianche y equilibrio de ingredientes','Para una pizza blanca, reparte la crema en una capa fina y limita el líquido que llega al centro.',
  'LAB-4.2 TOOL-04/piscina REC-01 GUI-04',{reviewed:true,tags:['Pizza','Bases blancas'],minutes:12,timeline:['10 min · Preparación','60–90 s · Horno a 450 °C','12 min · Total'],
  sections:[['Preparación previa','Los 12 minutos cuentan con la masa ya fermentada y los ingredientes listos. Si eliges la calabaza, ásala antes entre 25 y 35 minutos. Si eliges el guanciale, cocínalo antes entre 5 y 8 minutos.']],
  metrics:[['Disco','Ø 30 cm'],['Base','60–75 g'],['Fior di latte','80–90 g']],
  table:[['Base','Al horno','Al salir'],['Ricotta batida','Fior di latte escurrido','Limón, pimienta y albahaca'],['Calabaza asada','Provola escurrida','Guanciale cocinado y romero'],['Fior di latte','Queso curado rallado','Mortadela, stracciatella y pistacho']],
  steps:['Ten la masa fermentada. Si usas calabaza o guanciale, deben estar ya cocinados.','Escurre el queso en frío y corta en piezas de tamaño parecido.','Extiende una película fina de base. Si el queso hace de base, cuenta su peso una sola vez.','Distribuye la cobertura sin amontonar en el centro. Hornea y añade los acabados al salir. La mortadela, la stracciatella y el pistacho van siempre después del horno.'],
  check:'Al levantar una porción, el centro se dobla pero conserva su estructura.'});

function guide(n,title,summary,metrics,steps,check,warning,links){
  add('GUI-0'+n,'guias',title,summary,links,{steps,metrics,check,warning,guide:n})
}
guide(1,'Amasado y punto de membrana','Desarrolla la red sin sobrecalentar la masa.',[['Reposo','15 min'],['Pliegues','2–3 series'],['Objetivo','23–25 °C']],
 ['Mezcla hasta eliminar la harina seca. Tapa y deja que se hidrate durante 15 minutos.','A mano, pliega los extremos hacia el centro en dos o tres series separadas por 10 minutos. Con amasadora, usa la velocidad para masa indicada por el fabricante y vigila la temperatura.','Deja relajar una muestra pequeña y estírala entre los dedos a contraluz.'],
 'La muestra forma una película fina y continua.','Si está caliente y se pega cada vez más, para y mide el centro antes de añadir harina.','TOOL-04/pegajosa LAB-2.1 TOOL-02/ddt REC-01');
guide(2,'Boleado · Staglio','Forma bolas lisas sin desgarrar la superficie ni dejar abierta la base.',[['Herramienta','Rasqueta'],['Mesa','Sin harina']],
 ['Corta de una vez con la rasqueta y pesa cada porción.','Recoge los bordes hacia abajo, llevando los pliegues al centro de la base.','Rueda con la mano ahuecada sobre una zona limpia hasta cerrar la unión. Guarda con el cierre abajo.'],
 'La piel queda continua, con una tensión suave.','Si aparecen estrías, deja de tensar y permite que la masa se relaje.','TOOL-04/desgarro LAB-2.1 REC-01 OFF-03');
guide(3,'Estirado · Stesura','Lleva el gas hacia el borde con las yemas y deja un centro de espesor uniforme.',[['Borde libre','2 cm'],['Centro','2–3 mm']],
 ['Pasa ambas caras de la bola por sémola fina y sacude el exceso.','Presiona desde el centro hacia fuera sin tocar los últimos 2 cm. Gira el disco y repite.','Apoya el disco sobre los dorsos de las manos. Rota con suavidad hasta alcanzar el diámetro. Retira la sémola sobrante.'],
 'El disco se mantiene abierto y la corona conserva el gas.','Si vuelve a cerrarse, cubre y deja reposar antes de intentarlo otra vez.','TOOL-04/encoge LAB-2.1 LAB-3.3 REC-01');
guide(4,'Precalentamiento, pala y horneado','Equilibra el calor que recibe la base con el que dora el borde. Ajusta cada etapa al manual de tu horno.',[['Compacto','90–120 s'],['Convencional','4–5 min']],
 ['En un compacto regulable, ensaya 15–20 min a potencia intermedia con la tapa cerrada. Comprueba la superficie de la piedra antes de subir.','Si el equipo lo permite, aumenta la potencia 2–3 minutos antes de cargar para reforzar el calor superior. Anota el resultado.','Comprueba que el disco se desliza sobre la pala. Transfiere y vigila el color. Si el dorado es desigual, gira a mitad de cocción.','En un horno de cocina a 250 °C, usa una piedra o acero compatible precalentado según el fabricante. Empieza a revisar antes de los 4–5 min y continúa hasta que la base esté cocida.'],
 'El borde toma color al mismo tiempo que se afirma la base.','Si la base se ennegrece primero, comprueba el exceso de sémola y la temperatura de la solera.','TOOL-04/quemada TOOL-03 LAB-3.1 LOG-002 OFF-01 OFF-02');
guide(5,'Corte con tijera y servicio','Deja salir el vapor sin aplastar el borde recién horneado.',[['Reposo','30–45 s'],['Apoyo','Rejilla']],
 ['Deja la pizza sobre una rejilla para evitar condensación bajo el disco.','Pásala a la tabla y corta el borde con tijeras de cocina de hoja larga.','Separa las porciones, añade los acabados y sirve.'],
 'El corte deja ver las celdas del borde y la base conserva firmeza.','Si se ablanda al servir, comprueba si el vapor queda atrapado debajo.','TOOL-04/goma LAB-3.3 REC-05');

for(const original of KNOWLEDGE){
  const link={harinas:'TOOL-01',fermentaciones:'LAB-4.1',masas:'TOOL-02',recetas:'LAB-4.2'}[original.category];
  const preset={napolitana:'napolitana',romana:'teglia',focaccia:'focaccia','pan-rustico':'pan'}[original.id];
  add(original.id,'despensa',original.title,original.summary,preset?'TOOL-02/'+preset:link,
    {...original,shelf:CATEGORIES.find(x=>x.id===original.category).name})
}

// En los capítulos por capas el mecanismo reutiliza los apartados de lectura.
// Las fórmulas pasan al desplegable y el resumen sigue disponible en el índice.
function science(id,title,summary,metrics,sections,links,extra={}){
  const blocks=extra.modeloIngenieria?{mecanismo:sections}:{sections};
  add('LAB-'+id,'fase-'+id[0],title,summary,links,{metrics,...blocks,...extra})
}
science('1.1','Del grano a la harina','El grado de refinado y la fuerza W responden a preguntas distintas. Una harina 00 puede ser débil o fuerte.',
 [['Endospermo','≈ 83 %'],['Salvado','≈ 14,5 %'],['Germen','≈ 2,5 %']],
 [['Molienda','El endospermo aporta almidón y proteínas. El salvado retiene agua y sus partículas pueden interrumpir la red de gluten. El germen concentra lípidos.'],
 ['Cenizas','El residuo mineral que queda tras incinerar una muestra seca ayuda a clasificar el refinado italiano. Las capas externas concentran más minerales. Para valorar la resistencia, busca también el alveograma.']],
 'Q-00.1 integral TOOL-01',{figure:'grain'});
science('1.2','Cómo leer un alveograma','El alveógrafo infla una lámina de masa y registra su resistencia hasta que rompe. Observa la altura y la longitud de la curva además del área.',
 [['P','Presión máxima'],['L','Extensión'],['W','Trabajo · 10⁻⁴ J']],
 [['Tenacidad y extensión','La altura máxima indica la presión necesaria para deformar la masa. La longitud hasta la rotura refleja cuánto se extiende. Su cociente P/L permite comparar el equilibrio entre ambas.'],
 ['Dos perfiles','Con el mismo W, una curva alta y estrecha suele corresponder a una masa más tenaz que una curva baja y larga. Para la pizza de la casa partimos de P/L en torno a 0,5–0,7 y contrastamos con el estirado.']],
 'Q-00.1 GUI-03 TOOL-01 REC-01',{figure:'alveo'});
science('1.3','Dureza, pH y minerales del agua','La dureza resume sobre todo calcio y magnesio. El pH expresa acidez. Son dos mediciones diferentes.',
 [['1 °f','10 mg/L de CaCO₃'],['pH 7','Neutro a 25 °C']],
 [['Cómo comparar','Los iones cambian las interacciones entre proteínas. Para comprobar si el agua modifica la tenacidad, mantén la misma harina, la misma temperatura y la misma cantidad de agua potable.'],
 ['Registro','Busca en el informe de suministro la dureza expresada como carbonato cálcico. Divide los mg/L entre diez para obtener grados franceses.']],
 'Q-00.3 REC-01',{table:[['Ejemplo','Equivalencia'],['8 °f','80 mg/L'],['20 °f','200 mg/L'],['30 °f','300 mg/L']]});
science('1.4','Levadura y sal en la masa','La levadura produce gas. La sal cambia tanto la velocidad de fermentación como la respuesta mecánica de la masa.',
 [['Especie','S. cerevisiae'],['Sal sobre harina','2,5–3 %']],
 [['Fermentación alcohólica','La transformación de glucosa produce etanol y CO₂. Parte del gas infla las burbujas que se incorporaron durante la mezcla. La altura final también depende de cuánto gas retenga la red.'],
 ['Sal y presión osmótica','La sal disuelta cambia las interacciones eléctricas entre proteínas y suele reforzar la consistencia. Al elevar la presión osmótica puede ralentizar la actividad de la levadura. Al comparar dos dosis, mantén constante la temperatura.']],
 'Q-00.7 REC-01 TOOL-02',{equation:'C₆H₁₂O₆ → 2 CO₂ + 2 C₂H₅OH'});
science('2.1','Por qué la masa se encoge','La masa es viscoelástica. Recupera parte de la forma y también puede fluir cuando la tensión se mantiene.',
 [['G′','Almacenamiento'],['G″','Pérdidas']],
 [['La red','Las gluteninas conectadas, entre otros mecanismos, por enlaces disulfuro aportan resistencia. Las gliadinas contribuyen al flujo. Los módulos G′ y G″ describen el conjunto y dependen de la frecuencia de deformación.'],
 ['Relajación','En un modelo de Maxwell sencillo, al mantener la deformación fija, la tensión se reduce con el tiempo. Deja un disco cubierto unos minutos y compara su retroceso con el de uno recién boleado.']],
 'GUI-03 Q-00.4 TOOL-04/encoge',{equation:'σ(t) = σ₀ · exp(−t / τ)',figure:'mesh'});
science('2.2','El agua y la movilidad de la masa','Al subir la hidratación cambia la movilidad de los componentes. Una harina que admite agua extra puede dar una masa extensible y difícil de trasladar a la pala.',
 [['Ensayo','58–75 %'],['Un punto','10 g/kg de harina']],
 [['Absorción','Proteínas, almidón y fibra compiten por el agua. La viscosidad aparente suele bajar al aumentar la fracción de agua disponible. La transición depende de la harina y del trabajo mecánico.'],
 ['Añadir en dos fases','Desarrolla primero la estructura con una fracción del agua. Incorpora el resto poco a poco y observa cuánto tarda cada adición en desaparecer.']],
 'Q-00.2 REC-02 LOG-003',{table:[['Hidratación','Agua por kilo','Qué observar'],['58–60 %','580–600 g','Resistencia al abrir'],['65–68 %','650–680 g','Extensión y cierre'],['70–75 %','700–750 g','Forma tras el pliegue']]});
science('2.3','Fermentación, tiempo y regla Q₁₀','Una subida de temperatura puede acelerar la producción de gas. La regla Q₁₀ permite comparar escenarios, con límites.',
 [['Modelo','Q₁₀ ≈ 2'],['Referencia','22 °C']],
 [['Equivalencia','En el intervalo templado del simulador, 26 °C frente a 16 °C representan el doble de ritmo teórico. La propia masa tarda en igualar la temperatura del aire.'],
 ['Fuera del intervalo','El frigorífico se trata aparte. A 4 °C el modelo computa una hora como 0,1 horas equivalentes de ambiente. Es un supuesto de la calculadora. Comprueba el crecimiento real de tu mezcla.']],
 'Q-00.5 REC-01 TOOL-02 CAD-01 OFF-03',{
  enLaMesa:'Si hoy hace más calor, echa un vistazo a la masa antes de la hora de ayer. Marca el nivel inicial en la caja y compara el mismo punto de la pared. Anota también la temperatura de la masa.',
  modeloIngenieria:{source:'Anexo 1 · 4.3.2',name:'Tiempo para alcanzar el mismo desarrollo',
    equation:'t₂ = t₁ × Q₁₀^((T₁ − T₂) / 10)',
    steps:['Supón que tardas 4 h a 20 °C. Mantén iguales la harina, la dosis y el criterio de llegada.','Con 28 °C y Q₁₀ = 2,3, la potencia es (20 − 28) / 10 = −0,8.','4 × 2,3^(−0,8) ≈ 2,05 h. Con Q₁₀ = 2, el supuesto de la calculadora, resultan unas 2,30 h.'],
    limit:'Ejemplo a temperatura uniforme. El coeficiente cambia con la masa y el fermento. Para calibrarlo, compara dos tandas con la misma referencia de altura.',
    tool:'TOOL-02',label:'Simular tiempo y temperatura'}});
science('2.4','Amilasas y proteasas','Durante los reposos, unas enzimas actúan sobre el almidón y otras sobre las proteínas. El frío cambia sus ritmos.',
 [['Amilasas','Almidón'],['Proteasas','Proteínas']],
 [['Azúcares disponibles','La alfa-amilasa rompe cadenas internas de almidón accesible. La beta-amilasa libera maltosa desde los extremos. Estos azúcares participan en la fermentación y el dorado.'],
 ['Extensibilidad','Las proteasas acortan cadenas proteicas. Una degradación moderada puede facilitar la apertura. Si la red pierde continuidad, aparecen desgarros y la masa retiene menos gas.']],
 'GUI-01 Q-00.6 TOOL-04/desgarro',{equation:'Almidón → dextrinas → maltosa'});
science('2.5','El agua de amasado y la DDT','Cómo elegir la temperatura del agua cuando la harina y la cocina ya están calientes.',
 [['Objetivo','24 °C'],['Harina','27 °C'],['Cocina','28 °C']],
 [['De dónde sale el calor','La harina llega a la cuba con su propia temperatura. Durante la mezcla, el amasado y la hidratación aportan calor. El agua te permite compensar parte de ese aporte.'],
 ['Calibrar la amasadora','Mantén el mismo tamaño de tanda, velocidad y duración. Registra las temperaturas del agua, la harina, el ambiente y el centro de la masa al terminar. Ajusta la fricción empírica con tus tandas.']],
 'Q-00.8 REC-01 GUI-01 OFF-02 TOOL-02/ddt',{
  enLaMesa:'Si la masa sale caliente, mide el agua y la harina antes de la próxima tanda. Usa agua más fría y vuelve a comprobar el centro al terminar.',
  modeloIngenieria:{source:'Anexo 1 · 3.3.4',name:'Dos maneras de estimar el agua',
    equation:'Tₐ = DDT − [Cₕ × (Tₕ − DDT) + Q] / Cₐ',
    steps:['Regla de tres factores con 5 °C de fricción estimada. 3 × 24 − 28 − 27 − 5 = 12 °C.','Supón 1 kg de harina y 0,66 kg de agua. Sus capacidades caloríficas son Cₕ = 1,80 kJ/K y Cₐ = 0,66 × 4,186 ≈ 2,763 kJ/K.','La harina aporta 1,80 × (27 − 24) = 5,4 kJ. El ejemplo supone Q = 12 + 18 = 30 kJ adicionales por hidratación y amasado con el entorno.','El balance da 24 − (5,4 + 30) / 2,763 ≈ 11,2 °C. La diferencia respecto a la regla rápida es de unos 0,8 °C.'],
    limit:'Las energías son supuestos del ejercicio. Evita sumar otra vez el factor de fricción al balance. La calculadora usa la regla de tres factores para masa directa.',
    tool:'TOOL-02/ddt',label:'Calcular la temperatura del agua'}});
science('3.1','Cómo entra el calor en la pizza','La base recibe calor por contacto, la superficie por radiación y el aire intercambia energía con ambas.',
 [['Conducción','Solera'],['Radiación','Cúpula'],['Convección','Aire']],
 [['Conducción y aire','La piedra cede calor a los puntos en contacto con el disco. El aire que se mueve sobre la pizza modifica la evaporación. Si uno domina, la base y el borde terminan en momentos distintos.'],
 ['Radiación','A igual emisividad, la potencia emitida por una superficie idealizada cambia con la cuarta potencia de su temperatura en kelvin. Al pasar de 250 a 450 °C, el cociente es de unas 3,65 veces. El flujo neto recibido depende también de la geometría y de la temperatura de la pizza.']],
 'GUI-04 TOOL-03 OFF-01',{equation:'E = ε · σ · T⁴'});
science('3.2','Acero, cordierita y biscotto','A igual temperatura superficial, dos soleras pueden dorar a velocidades muy distintas.',
 [['Efusividad','√(k · ρ · cₚ)'],['Difusividad','k / (ρ · cₚ)']],
 [['Contacto','La efusividad ayuda a explicar el intercambio al entrar en contacto el disco frío y la solera. La difusividad describe la rapidez con que cambia la temperatura dentro del material.'],
 ['Tandas consecutivas','El espesor y la capacidad calorífica influyen en la reserva de energía. Registra la temperatura en el mismo punto antes de cada carga y cuánto tarda en recuperarse entre pizzas.']],
 'GUI-04 OFF-01 TOOL-04/quemada TOOL-03 LOG-002',{
  enLaMesa:'Si la cuarta pizza tiene la base más pálida que la primera, mide la piedra en el mismo sitio antes de cada carga. Dale tiempo para recuperar la temperatura y vuelve a medir.',
  modeloIngenieria:{source:'Anexo 1 · 7.3.1',name:'Recuperación de la piedra entre pizzas',
    equation:'ΔT = (Q aportado − Q extraído) / (m × cₚ)',
    steps:['Ejemplo de cordierita de 31 cm de diámetro y 12 mm de espesor. Con 2.100 kg/m³, la masa es π × 0,155² × 0,012 × 2.100 ≈ 1,90 kg.','Si cₚ = 900 J/(kg·K), la capacidad es 1.710 J/K. Durante 90 s a 250 W útiles entran 22,5 kJ.','Si la pizza extrae 72,5 kJ, el balance neto es −50 kJ. La variación media resulta −50.000 / 1.710 ≈ −29,2 °C.','A 250 W netos constantes tardaría 50.000 / 250 = 200 s en recuperar esa energía, unos 3 min y 20 s.'],
    limit:'La temperatura media del bloque y la de la superficie son diferentes. La potencia útil se ha supuesto. Comprueba la solera con el pirómetro. El simulador muestra la pizza durante la cocción.',
    tool:'TOOL-03',label:'Comparar perfiles de cocción'},table:[['Superficie','k aprox. en W/(m·K)','En la base'],['Acero','45','Entrega rápida'],['Cordierita','1,5–2,5','Intermedia'],['Biscotto poroso','0,6–0,9','Más suave']]});
science('3.3','El impulso del horno · Oven spring','El gas se expande mientras la pared de las burbujas todavía es flexible. Después, el calor fija la estructura.',
 [['Interior húmedo','≈ 100 °C'],['Exterior','Más caliente al secar']],
 [['Expansión','El calentamiento expande el gas atrapado, libera parte del CO₂ disuelto y aumenta la presión de vapor. Si se aplastó el borde al abrir, quedan menos celdas que inflar.'],
 ['Fijación','El almidón hidratado se hincha y las proteínas se transforman. Mientras haya agua que evaporar, la miga se calienta mucho más despacio que la superficie seca. Los intervalos se solapan y dependen de la fórmula.']],
 'GUI-03 GUI-05 TOOL-03',{table:[['Interior aproximado','Proceso dominante'],['60–70 °C','Gelatinización del almidón'],['70–85 °C','Fijación de la red'],['Cerca de 100 °C','Evaporación en la miga']]});
science('3.4','Maillard, caramelización y moteado','El borde puede dorarse por varias rutas. El agua superficial y el tiempo a alta temperatura cambian el resultado.',
 [['Maillard','Azúcares y grupos amino'],['Caramelización','Azúcares']],
 [['Color y aroma','La reacción de Maillard entre azúcares reductores y grupos amino se acelera en la superficie al secarse y calentarse. La caramelización comprende transformaciones térmicas de azúcares. La temperatura de inicio depende del sistema.'],
 ['Leoparding','Las paredes finas de las burbujas expuestas pierden humedad más deprisa. Estas zonas pueden oscurecerse antes que el resto del borde y formar motas. Comprueba también el color de la base.']],
 'GUI-04 TOOL-04/palido TOOL-03');
science('4.1','Prefermentos, pH y acidez','Cómo comparar el aroma y el comportamiento de un prefermento antes de incorporarlo a la masa.',
 [['pH','Acidez activa'],['ATT','Acidez titulable']],
 [['Qué registrar','Anota harina, hidratación, tiempo y temperatura de cada lote. El pH describe la actividad de los iones hidrógeno. La acidez titulable recoge además la respuesta amortiguadora del medio.'],
 ['Qué falta','Falta relacionar las lecturas con el retroceso y la rotura en la apertura. Ni el pH aislado ni la firmeza del cultivo permiten deducir la proporción de ácidos láctico y acético.']],
 'Q-00.7 REC-03 REC-04 masa-madre',{state:'lab'});
science('4.2','Actividad de agua y efecto piscina','El suero liberado al calentar la mozzarella puede acumularse sobre el centro. Evaporarlo consume parte de la energía del horno.',
 [['Calor latente a 100 °C','≈ 2,26 kJ/g'],['Ejemplo · 10 g','≈ 22,6 kJ']],
 [['Qué mide a_w','La actividad de agua compara la presión de vapor de la muestra con la del agua pura a la misma temperatura. Es distinta del contenido de agua y de cuánto líquido soltará el queso al fundirse.'],
 ['Qué medir en la cocina','Pesa el queso antes y después de escurrirlo en frío y observa el centro de dos pizzas con la misma cantidad de salsa. El peso perdido mide drenaje. Para obtener a_w se necesita un medidor específico.']],
 'REC-05 TOOL-04/piscina tomate-crudo',{equation:'a_w = p / p₀',table:[['Medida','Unidad'],['Actividad de agua','0 a 1'],['Suero escurrido','g'],['Carga de cobertura','g por disco']]});
add('LAB-4.3','fase-4','Fermentación en bloque o en bola','Estudio previsto sobre cómo repartir el tiempo entre puntata y appretto y controlar la condensación al salir del frío.','GUI-02 REC-01',{state:'soon'});

add('TOOL-01','herramientas','Comparador de harinas','Contrasta fuerza, P/L y proteína de dos harinas y elige una ventana de trabajo.','Q-00.1 REC-01 REC-02 LAB-1.2');
add('TOOL-02','herramientas','Calculadora de masas y DDT','Escala la hornada, simula la fermentación y calcula la temperatura del agua.','REC-01 REC-02 Q-00.8 LAB-2.3 LAB-2.5');
add('TOOL-03','herramientas','Perfil térmico del horno','Compara la evolución de superficie y núcleo en tres tipos de horno.','GUI-04 LAB-3.1 LAB-3.3');
add('TOOL-04','herramientas','¿Qué ha fallado?','Localiza el síntoma y prueba una corrección en la siguiente hornada.','GUI-03 GUI-04 LAB-2.1');

add('REC-03','ensayos','Masa indirecta · Poolish y biga','Comparar volumen y facilidad de apertura con dos proporciones de harina prefermentada.','poolish biga LAB-4.1 REC-01',{
 state:'lab',metrics:[['Poolish','100 % de agua'],['Biga','45–50 % de agua']],
 sections:[['Variable','Cruzar el tipo de prefermento con un 30 o un 50 % de harina prefermentada. Mantener el peso de bola y la hidratación total.'],['Pendiente','Comparar altura del borde y tiempo de horno en las cuatro combinaciones antes de cerrar una receta.']]});
add('REC-04','ensayos','Masa madre · Lievito madre','Buscar una ventana de refresco repetible para abrir una masa de fermentación larga.','masa-madre Q-00.7 LAB-4.1 TOOL-02/napolitana',{
 state:'lab',metrics:[['Agua total','65–68 %'],['Cultivo al pico','15 %'],['Sal','2,6 %']],
 sections:[['Prueba','Comparar el momento del uso de un cultivo líquido con un refresco 1:2:2 en peso de cultivo, harina y agua. Fijar la temperatura y registrar el crecimiento.'],['Pendiente','Descontar la harina y el agua del cultivo y comparar elasticidad y acidez. La dosis del borrador es experimental.']]});
function log(id,title,summary,control,variable,results,decision,links,state='published'){
 add(id,'ensayos',title,summary,links,{state,sections:[['Control',control],['Variable',variable],[state==='lab'?'Lecturas pendientes':'Resultado del borrador',results],['Decisión',decision]]})
}
log('LOG-001','Pizzeria frente a Nuvola','¿Cambia el volumen del borde si mantenemos la hidratación en el 66 % y solo cambiamos la harina?',
 '1 h 30 a 21 °C, 19 h a 4 °C y 3 h 30 de atemperado. Sal al 2,8 %, levadura fresca al 0,20 % y horneado a unos 415 °C.',
 'Dos lotes con Caputo Pizzeria y Caputo Nuvola.','El texto base describe una apertura estable en ambas y atribuye a Nuvola un 15 % más de volumen de borde. Faltan las mediciones originales, las repeticiones y el método de cálculo.',
 'Repetir con igual gramaje y fotografiar cortes a la misma escala antes de generalizar la diferencia.','REC-01 REC-02 TOOL-01');
log('LOG-002','Precalentamiento en dos etapas','¿Puede un pulso final de calor superior evitar una base quemada antes de que el borde se dore?',
 'Misma masa directa y horno compacto con cordierita. Medir siempre el mismo punto con el pirómetro.',
 'Potencia máxima continua frente a 18 min a potencia intermedia y 3 min al máximo.',
 'Se describen 385–395 °C de solera al cargar y un horneado de 100 s con dorado uniforme. Faltan las series de lecturas y la identificación del equipo.',
 'Usarlo como punto de partida para registrar la curva del horno propio.','GUI-04 REC-01 TOOL-03 OFF-02');
log('LOG-003','64, 66 y 68 % de hidratación','¿En qué momento deja de compensar el extra de agua al pasar de la mesa a la pala?',
 'Nuvola, 24 horas totales, piezas de 255 g y una cantidad constante de sémola.',
 'Tres hidrataciones en pasos de dos puntos.','Pesar antes y después de hornear, contar incidencias en pala y fotografiar el corte a igual distancia.',
 'Esperar a completar la serie antes de modificar el protocolo.','REC-01 GUI-03 LAB-2.2','lab');

function workshop(id,title,summary,metrics,sections,links){
 add(id,'equipo',title,summary,links,{tag:'Horno / Cocina',metrics,sections})
}
workshop('OFF-01','Horno eléctrico compacto','Cómo preparar una serie comparable de cocciones en un equipo de sobremesa.',
 [['Soporte','Piedra de serie'],['Medida','°C y segundos']],
 [['Mapa de la solera','En el mismo punto del ciclo mide centro, frente y fondo. Repite al retirar la pizza y antes de cargar la siguiente. Respeta las posiciones y límites del fabricante.'],['Ajuste','Compara una foto de la base con otra de la corona. Si una zona se dora antes, registra en qué segundo giraste la pizza.']],
 'GUI-04 LOG-002 LAB-3.2');
workshop('OFF-02','Pirómetro y sonda','Dos instrumentos para responder a dos preguntas distintas.',
 [['Infrarrojos','Superficie'],['Sonda','Interior']],
 [['Piedra','Verifica que el rango admite la temperatura prevista y revisa emisividad y relación distancia/diámetro del instrumento. Una superficie metálica brillante puede reflejar radiación del entorno.'],['Masa','Mide con una sonda de contacto en el centro al terminar de amasar. El valor de la piel puede diferir del interior.']],
 'GUI-01 TOOL-02/ddt LOG-002');
workshop('OFF-03','Caja de fermentación','Una caja graduada o una marca exterior ayudan a seguir el crecimiento entre tandas.',
 [['Variables','Altura y tiempo'],['Tapa','Ajustada']],
 [['Antes de enfriar','Elige un recipiente para alimentos que deje sitio al crecimiento. Marca por fuera el nivel inicial y la hora.'],['Comparar','Usa siempre la misma caja y masa inicial. En una caja de paredes inclinadas duplicar la altura no equivale a duplicar el volumen.']],
 'CAD-01 GUI-02 LOG-003 LAB-4.3');
add('CAD-01','disenos','Indicador de nivel','Dos marcas para ver cuánto ha subido la masa sin abrir la caja. Se apoya en la mesa, junto a la pared transparente.',
 'OFF-03 LAB-2.3 REC-01 REC-02 LOG-003',{
 tag:'Horno / Cocina',state:'prototype',
 design:{revision:'01',generator:'nivel',material:'PLA · propuesto',nozzle:'0,4 mm · propuesta',layer:'0,2 mm · propuesta',duration:null,photo:null,download:null,
  use:'Lectura exterior de la altura de una masa en bloque',orientation:'Tumbado sobre la cara ancha del perfil',check:'Compara ambas puntas con una regla desde la mesa. Comprueba que se mantiene en pie y que encaja junto a la caja antes de usarlo.'},
 steps:['Con la caja vacía, mide desde la mesa hasta el fondo interior. Incluye las patas si las tiene.',
 'Con la masa extendida, mide el espesor de la capa junto a la pared. Introduce las dos medidas y la subida que quieres observar.',
 'Abre el STL en tu laminador con la cara ancha en la cama. Comprueba las dimensiones en milímetros y consulta su estimación de tiempo.',
 'Pon la pieza de pie junto a la caja, en la misma superficie. Mira a la altura de la primera punta y compara siempre en ese punto.'],
 sections:[['Qué te dice la segunda marca','Indica el aumento de altura que elegiste. Sirve para comparar tandas. En una caja de paredes inclinadas o con una bola redonda, altura y volumen cambian en proporciones distintas. Usa el tacto y el aspecto para decidir cuándo seguir.'],
 ['Dónde colocarla','El indicador queda fuera de la caja y lejos del horno. Está pensado para una superficie plana y para una masa que cubra la base.']]});
add('CAD-02','disenos','Organizador de boquillas','Clasificar las boquillas de la impresora por diámetro y dejar a la vista la que está en uso.',
 'CAD-01',{tag:'Otros diseños',state:'soon',design:{revision:null,material:null,nozzle:null,duration:null,photo:null,download:null}});
export const library=items;
export const byId=new Map(items.map(item=>[item.id,item]));
export const terms=items.filter(item=>item.words);
