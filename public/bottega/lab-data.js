// Los perfiles de Caputo corresponden a formatos concretos de Mulino Caputo.
// Agua y horas son ventanas del obrador, no especificaciones del molino.
export const flours=[
 {name:'Caputo Pizzeria · 1 kg',type:'00',w:[260,280],pl:[.5,.6],protein:[12.5],water:[60,66],hours:[12,24],to:['REC-01'],url:'https://www.mulinocaputo.it/en/prodotti/pizzeria/'},
 {name:'Caputo Nuvola · 1 kg',type:'0',w:[270,290],pl:[.5,.6],protein:[12.5],water:[65,72],hours:[24,48],to:['REC-01','REC-02'],url:'https://www.mulinocaputo.it/en/prodotti/nuvola/'},
 // Sin ficha localizada en la web del molino. W, P/L y proteína según distribuidores.
 {name:'Caputo Nuvola Super · 25 kg',type:'0',w:[320,340],pl:[.5,.6],protein:[13.5],water:[70,72],hours:[46,48],to:['REC-02']},
 {name:'Caputo Saccorosso · 5 kg',type:'00',w:[300,320],pl:[.5,.6],protein:[13],water:[68,75],hours:[48,72],to:['REC-02','REC-03'],url:'https://www.mulinocaputo.it/es/prodotti/saccorosso-5kg/'},
 {name:'Genérica floja · Ejemplo',type:'Variable',w:[150,180],pl:null,protein:[9.5,10.5],water:[55,60],hours:[2,6],to:['00-floja']}
];
export const failures=[
 ['encoge','Estirado','La masa se encoge al estirarla','El disco está frío o la red conserva demasiada tensión después del boleado. Una harina con P/L alta puede acentuarlo.',
 'Cubre la bola y deja que se relaje. Prueba de nuevo en 15 minutos. Si sigue fría, amplía el atemperado y comprueba el centro con la sonda.','GUI-03','LAB-2.1'],
 ['desgarro','Estirado','El centro se rasga o aparecen agujeros','La red puede estar poco desarrollada o haber perdido fuerza durante el reposo. También ocurre al estirar siempre el mismo punto.',
 'Comprueba la membrana antes del frío. Si antes estaba bien y ahora se deshace, acorta el reposo en la siguiente prueba. Abre girando el disco.','GUI-01','LAB-2.4'],
 ['pegajosa','Amasado','Masa pegajosa y sin estructura','Puede haber más agua de la que admite la harina o un exceso de calor por fricción.',
 'Mide la masa y dale un reposo cubierto. Si está caliente, corrige el agua de la próxima tanda. Si está en rango, prueba a bajar la hidratación dos puntos.','GUI-01','TOOL-02/ddt'],
 ['palido','Horneado','Borde pálido después de hornear','Falta de radiación superior o escasez de azúcares disponibles tras una fermentación excesiva.',
 'Comprueba primero la resistencia superior. Si el horno está a punto, compara con una tanda de fermentación más corta.','GUI-04','LAB-3.4'],
 ['quemada','Horneado','Base quemada y borde crudo','Demasiada conducción desde la solera respecto al calor superior. La harina suelta puede carbonizarse antes que la masa.',
 'Sacude la sémola y mide la piedra. Prueba el precalentamiento por etapas y registra el color a mitad de cocción.','GUI-04','LAB-3.2'],
 ['piscina','Textura final','El centro queda aguado','El suero del queso y el agua de la salsa se acumulan en la zona más fina del disco.',
 'Escurre la mozzarella en frío, reduce la salsa en el centro y compara un disco con menos cobertura.','REC-05','LAB-4.2'],
 ['plano','Textura final','Borde bajo y sin alvéolos','Puede faltar gas o haberse escapado por rotura de la red o presión sobre el borde.',
 'Observa la bola antes de abrir. Si se ha hundido, acorta la fermentación. Si apenas creció, revisa dosis y temperatura. Reserva los 2 cm exteriores al estirar.','GUI-03','TOOL-02'],
 ['goma','Textura final','Textura gomosa al enfriarse','El disco puede haberse secado por una cocción larga o tener demasiada tenacidad para un reposo corto.',
 'Compara el tiempo de cocción con el perfil del horno y revisa la fuerza de la harina. Deja salir el vapor sobre una rejilla.','TOOL-01','TOOL-03']
];
