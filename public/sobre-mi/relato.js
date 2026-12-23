// Relato común de /sobre-mi/ y de L’Ingegnere.
export const stages=[
  ['I','El pulso y la materia','Entre la mecánica, los materiales y los años de competición, aprendí a mirar las piezas dos veces. Una, en el plano. Otra, con el motor en marcha y el reloj corriendo. La segunda mirada solía ser la más interesante.'],
  ['II','Del dibujo a las manos','Todavía me hace ilusión coger por primera vez algo que hasta ayer solo existía en mi pantalla. Diseñar desde cero, probar materiales y dirigir un equipo me enseñó cuánto mejora una idea cuando otra persona la tiene en las manos y te dice «¿y si lo hacemos así?».'],
  ['III','La segunda vez','En una multinacional estadounidense aprendí a tirar del hilo de cada fallo. Ahora, cuando una pizza sale especialmente bien, me alegro unos segundos y enseguida me entra una duda bastante incómoda. ¿Sabría repetirla el viernes que viene?'],
  ['IV','Otra escala, la misma pregunta','Hoy trabajo con recetas a escala industrial, cuidando los procesos y la calidad. Al llegar a casa vuelvo a pesar, mezclar y esperar. Aquí la prueba que más me importa llega cuando pongo la pizza en el centro de la mesa y alguien estira la mano a por otra porción.']
];

export const carta={
  presentacion:"Soy Jaume. La cocina llegó mucho antes que los planos.",
  pregunta:"¿Y si hago algo mío?",
  origen:"Así empezó Il Forno di Jaume. Me puse un reto por el gusto de ver hasta dónde podía llevarlo. Quería un sitio donde guardar una receta, apuntar por qué había fallado una masa y dibujar ese pequeño útil que siempre echaba en falta.",
  cocina:"De la cocina me sigue fascinando lo mismo que al principio. Juntas harina, agua, sal y levadura y, unas horas después, tienes a un grupo de gente alrededor de una mesa. Por el camino fui aprendiendo distintas técnicas, con las manos en la masa y la curiosidad de saber qué estaba pasando ahí dentro.",
  despedida:"Si hoy te llevas una idea que te apetece probar, ya ha merecido la pena montar todo esto. Y si te sale bien, apunta qué hiciste. Hazme caso, el viernes que viene te va a venir de maravilla.",
};

// Horas peninsulares. Cambios en Git y primeras publicaciones comprobadas en
// Pages para cada cambio. Las revisiones de ambos lados están en docs/officina.md.
export const hitos=[
  {
    titulo:'Una carta por invitación',icono:'/navegacion/iconos.svg#pizzas',
    texto:'Empecé con una carta y un código QR. Con la invitación podías elegir la pizza y reservar la recogida.',
    enlaces:[['Ver la carta','/pizzas/']],
    fechas:[['Carta con QR','2026-12-09','17:29','17:41']]
  },
  {
    titulo:'De La Bottega a la impresora 3D',icono:'/bottega/tareas.svg#nivel',
    texto:'Primero guardé las recetas y la calculadora en La Bottega. Una semana después dibujé un indicador para ver cuánto sube la masa sin abrir la caja. El diseño sigue en fase de prototipo.',
    enlaces:[['Abrir La Bottega','/bottega/'],['Ver el indicador','/bottega/#CAD-01']],
    fechas:[['La Bottega','2026-12-11','13:02','13:03'],['Indicador 3D','2026-12-18','12:34','13:42']]
  },
  {
    titulo:'Diez mundos para La Accademia',icono:'/bottega/tareas.svg#libro',
    texto:'Las dudas del obrador acabaron convertidas en preguntas de juego. Amplié La Accademia hasta reunir 3.000 preguntas en diez mundos ilustrados.',
    enlaces:[['Visitar La Accademia','/bottega/accademia/']],
    fechas:[['Diez mundos','2026-12-19','01:29','07:17']]
  },
  {
    titulo:'El viaje a Asia',icono:'/bottega/platos.svg?v=2#arroz',
    texto:'Abrí una puerta al pie del Forno. Al otro lado, el gato cambia la pala por los palillos y te lleva a preparar arroz para sushi, guisos y fideos.',
    enlaces:[['Cruzar el portal','https://asia.fornodijaume.com/#portal']],
    fechas:[['Portal del Forno','2026-12-19','13:47','19:19']]
  },
  {
    titulo:'Un reparto para los juegos',icono:'/navegacion/iconos.svg#juegos',
    texto:'Quería reconocer a los personajes al cambiar de juego. Les hice retratos vectoriales que puedo volver a usar y preparé una portada animada para cada uno de los 21 juegos.',
    enlaces:[['Ver la cartelera','/juegos/']],
    fechas:[['Reparto vectorial','2026-12-20','10:43','19:06']]
  }
];
