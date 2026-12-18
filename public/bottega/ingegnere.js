import {cover} from './dibujos.js';

const stages=[
  ['I','El pulso y la materia','Entre la mecánica, los materiales y los años de competición, aprendí a mirar las piezas dos veces. Una, en el plano. Otra, con el motor en marcha y el reloj corriendo. La segunda mirada solía ser la más interesante.'],
  ['II','Del dibujo a las manos','Todavía me hace ilusión coger por primera vez algo que hasta ayer solo existía en mi pantalla. Diseñar desde cero, probar materiales y dirigir un equipo me enseñó cuánto mejora una idea cuando otra persona la tiene en las manos y te dice «¿y si lo hacemos así?».'],
  ['III','La segunda vez','En una multinacional estadounidense aprendí a tirar del hilo de cada fallo. Ahora, cuando una pizza sale especialmente bien, me alegro unos segundos y enseguida me entra una duda bastante incómoda. ¿Sabría repetirla el viernes que viene?'],
  ['IV','Otra escala, la misma pregunta','Hoy trabajo con recetas a escala industrial, cuidando los procesos y la calidad. Al llegar a casa vuelvo a pesar, mezclar y esperar. Aquí la prueba que más me importa llega cuando pongo la pizza en el centro de la mesa y alguien estira la mano a por otra porción.']
];

export function story(){
  return `<article class="story ingegnere">
    <header class="banner ingegnere"><div><small>04 // Sobre mí</small>
    <h1>L’Ingegnere</h1><p>Soy Jaume. La cocina llegó mucho antes que los planos.</p></div>${cover('ingegnere')}</header>
    <div class="letter">
      <h2>¿Y si hago algo mío?</h2>
      <p>Así empezó Il Forno di Jaume. Me puse un reto por el gusto de ver hasta dónde podía llevarlo. Quería un sitio donde guardar una receta, apuntar por qué había fallado una masa y dibujar ese pequeño útil que siempre echaba en falta.</p>
      <p>De la cocina me sigue fascinando lo mismo que al principio. Juntas harina, agua, sal y levadura y, unas horas después, tienes a un grupo de gente alrededor de una mesa. Por el camino fui aprendiendo distintas técnicas, con las manos en la masa y la curiosidad de saber qué estaba pasando ahí dentro.</p>
      <h2>Lo que me traje de cada etapa</h2>
      <ol class="journey">${stages.map(([n,title,copy])=>`<li><span>${n}</span><h3>${title}</h3><p>${copy}</p></li>`).join('')}</ol>
      <aside class="postscript"><small>Una nota antes de irte</small>
        <p>Si hoy te llevas una idea que te apetece probar, ya ha merecido la pena montar todo esto. Y si te sale bien, apunta qué hiciste. Hazme caso, el viernes que viene te va a venir de maravilla.</p>
        <strong>Jaume</strong>
      </aside>
      <h2>Por dónde seguir</h2>
      <a class="archive" href="#REC-01">Una masa para mañana <span>→</span></a>
      <a class="archive" href="#LAB-2.3">Lo que cambia cuando se calienta la cocina <span>→</span></a>
      <a class="archive" href="#CAD-01">Un invento para mirar la masa sin abrir la caja <span>→</span></a>
    </div>
  </article>`
}
