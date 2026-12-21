// Cada anfitrión tiene una receta de entrada estable, independiente del orden visual.
export const mesas = [
  ['S1-25','pomina','Pomina','La pintora del mercado','El rojo también se tuesta.','Tomate en tres tiempos','M01-01'],
  ['S1-26','rullo','Rullo','El acróbata del rodillo','Mi truco favorito es el último pliegue.','Harina y sartén','M01-04'],
  ['S1-27','nina','Nina','La tejedora de nidos','Si la salsa abraza la pasta, ya está.','Salsas que se abrazan','M01-07'],
  ['S1-28','violeta','Violeta','La guardiana de la huerta','¡Cada verdura tiene su minuto!','La huerta a bocados','M01-10'],
  ['S1-29','chicco','Chicco','El explorador del arroz','Hoy viajo en cuchara.','Un grano, tres texturas','M01-13'],
  ['S1-30','forna','Forna','La manopla del obrador','Yo escucho el pan por la corteza.','Bordes de oro','M01-16'],
  ['S1-31','lou','Lou','La soprano de la cazuela','A fuego lento afino mejor.','Cucharas de invierno','M01-19'],
  ['S1-32','crosta','Crosta','El detective del crujido','La primera pista siempre es una miga.','El primer crujido','M01-22'],
  ['S1-33','colette','Colette','La directora de orquesta','Un golpe de muñeca y entra el coro.','Al punto de cuajar','M01-25'],
  ['S1-34','nube','Nube','La estrella de la sobremesa','Guardadme un huequito, que vengo bailando.','La última cucharada','M01-28']
].map(([cromo,personaje,nombre,rol,frase,tema,receta]) =>
  ({cromo,personaje,nombre,rol,frase,tema,receta,imagen:'/ediciones/reparto.svg#'+personaje}));
