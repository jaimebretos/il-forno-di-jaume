# La Accademia · Il Libro dei Maestri

Il Professore abre un libro al que le faltan diez sellos. Cada mundo plantea un problema del obrador. El último encargo de cada capítulo resuelve parte de la historia y el quinto desafío recupera el sello del mundo. En la última página se decide qué receta merece la firma del aprendiz.

## Probar la aventura

En La Bottega, el libro rojo de la estantería conduce a `/bottega/accademia/#libro`. La entrada directa por `/bottega/accademia/` conserva la portada del libro en una sesión nueva. La ilustración viene de `estanteria-art.js`.

Para una prueba de contenido rápida, abre **Mundos**, elige un mundo bloqueado y pulsa **Probar 3 preguntas**. La visita permite resolver una pregunta de concepto, un cálculo y un diagnóstico en tabla. La misión, los fallos, las marcas, los XP y la racha de la aventura se conservan.

El mapa muestra un capítulo a la vez. La ficha roja indica la siguiente parada y el camino dorado recuerda el trayecto recorrido. Toca a Jaume y a Il Professore para consultar la historia y recibir una pista. Las fichas completadas permiten repasar. El cuaderno reúne los sellos, las preguntas guardadas, los fallos pendientes y los diplomas. El sonido es opcional, con tonos generados en el navegador. La interfaz respeta la preferencia de movimiento reducido.

| Mundo | Problema del obrador | Sello |
| --- | --- | --- |
| 1 · La Città della Pizza | Distinguir estilos, utensilios y etapas de servicio | La llave de cobre |
| 2 · Il Mulino | Elegir harina y leer un alveograma | La espiga dorada |
| 3 · La Fonte | Cuadrar proporciones, hidratación y rendimiento | La gota de cristal |
| 4 · Il Giardino Vivo | Comprender levadura, masa madre y prefermentos | La burbuja de ámbar |
| 5 · La Torre del Tempo | Coordinar fermentación, temperatura y hora de salida | El péndulo de latón |
| 6 · La Sala dell’Impasto | Evaluar la mezcla, los pliegues, el boleado y la apertura | La mano de bronce |
| 7 · La Dispensa | Distribuir tomate, queso y acabados sin sobrecargar el centro | La hoja de albahaca |
| 8 · Il Regno del Fuoco | Equilibrar el color de la corona y el de la base | La brasa azul |
| 9 · Il Laboratorio | Distinguir causas, comparar tandas y valorar las medidas | La lente de cuarzo |
| 10 · La Prova del Maestro | Dirigir el servicio y defender una receta reproducible | El sello del Forno |

## Progresión y recompensas

- Las cinco lecciones de aprendiz y sus 15 preguntas siguen en [accademia-data.js](../public/bottega/accademia-data.js). Cada lección consta de tres preguntas. La última abre el primer mundo y el diploma de aprendiz.
- Cada mundo contiene cinco capítulos. Cada capítulo incluye cinco misiones y un desafío. Cada parada nueva tiene diez preguntas. En total se añaden 300 misiones, incluidos los 50 desafíos, y 3.000 preguntas.
- Basta con responder una vez a cada pregunta para completar el bloque, incluso si hay cero aciertos. Las metas de 3/3, 8/10 y 9/10 siguen orientando al jugador. Cada error se guarda en **Pendientes** de inmediato y un nuevo fallo lo mueve al final de la cola sin duplicarlo. El resultado permite avanzar o practicar solo los fallos que quedan de esa tanda.
- Se conceden 30 XP una sola vez por parada. El máximo con el prólogo es de 9.150 XP. Los rangos son Aprendiz, Ayudante tras el prólogo, Pizzaiolo con tres sellos, Especialista con seis y Maestro del Forno con diez. Los premios son simbólicos y quedan separados de los pedidos y premios comerciales.
- La racha cuenta días locales consecutivos con una parada completada, incluso en repetición. El repaso por listas va en grupos de hasta diez. Acertar elimina el fallo. Las preguntas marcadas se mantienen hasta quitar la marca.
- Las partidas de invitado quedan en el navegador. Las cuentas conservan una copia local separada y sincronizan el avance con el servidor. El rango, los sellos y los XP se calculan a partir de las paradas completadas. Borrar los datos del navegador elimina la partida de invitado y cualquier cambio que esté pendiente de envío.

## Fase 2 · Secretos y animaciones

### El taller de Jaume

En el prólogo y en cada mundo hay un objeto, once en total. Se mantiene en la misma ubicación durante los cinco capítulos de un mundo. **Pista de Jaume** permite señalizarlo. Tiene un botón accesible por teclado y un área táctil de 46 píxeles. La colección de **Mi cuaderno** permite consultar cada historia. [El taller](../public/bottega/accademia-taller.js) contiene las ilustraciones, las coordenadas para los dos tamaños del mapa y las pistas. Jaume conserva las gafas y el tupé de [su aparición en el calabozo](../public/secreto/reparto.js).

Para mover una pista comprueba el círculo entero, incluidos los rótulos de las lecciones, el botón Mundos y los bordes. El prólogo usa `geometry` de [accademia-art.js](../public/bottega/accademia-art.js). El cambio de composición está entre 680 y 681 px. Al descubrir un objeto, `map` devuelve el foco al destello que acaba de dibujar antes de abrir la historia. [La prueba de navegador](../tests/web/rincones.mjs) recorre los once destinos y cierra con Escape.

El primer objeto abre [la buhardilla](../public/bottega/accademia-buhardilla.js). Las cuatro masas se pueden tocar libremente o con las teclas 1 a 4. Al jugar, Jaume dirige cinco rondas de tres a siete notas. Cada acierto colectivo añade una nota a la secuencia. Se puede escuchar otra vez o repetir la misma ronda tras un fallo. La luz, el número y el nombre de la masa permiten jugar con el sonido desactivado. Al salir se cancelan los temporizadores y se conserva la mejor ronda.

<details>
<summary>Dos sorpresas para comprobar</summary>

Saluda tres veces a Jaume en la buhardilla para conseguir el gorro de gala. Aparece de nuevo en el mapa y en las lecciones. En el colegio el profesor reserva su birrete para la ceremonia. La undécima pieza desbloquea el concierto de la orquesta.

</details>

### Cine y viajes

Cada lección, misión o desafío hecho sin fallos marca una estrella en el mapa y muestra una de las veinte escenas de [cine](../public/bottega/accademia-cine.js). Se sortean sin reemplazo hasta ver las veinte. La primera de la siguiente vuelta difiere de la última anterior. Los plenos en bloques completos repetidos también cuentan. Las visitas, las listas de repaso y las reproducciones del cuaderno mantienen intacta la baraja.

El final del prólogo y los diez finales de mundo activan diez llegadas distintas y la graduación. El resultado se muestra antes del viaje. Si se cierra la página desde el resultado, el viaje aparece al volver. Se puede continuar en cualquier momento. Las preferencias de movimiento reducido desactivan la coreografía y muestran la ilustración fija. Todo el dibujo es SVG y el sonido opcional usa Web Audio.

El mundo diez conserva las misiones e identificadores de **La Prova del Maestro**. Ahora transcurre en el [Collegio della Luna](../public/bottega/accademia-campus.js), un colegio nocturno con cinco postales. Cada capítulo cambia la luz. Desde **Mundos → Mundo 10 → Visitar el colegio** se puede recorrer el patio, los estandartes de la galería, el telescopio, el libro flotante y el banquete del gran salón antes de desbloquear las misiones. El diseño y las animaciones están acotados a [La Accademia](../public/bottega/accademia-magia.css).

### Partidas guardadas y comprobaciones

El formato v2 incluye `perfect` (paradas con estrella), `films` (cine), `cycle` (sorteo en curso), `arrival` (siguiente llegada), `found` (objetos), `hat` (gorro) y `record` (mejor ronda). Las partidas anteriores conservan la ruta y las preguntas pendientes. Si había una corrección en curso se toma la nota de la primera vuelta y se respetan los fallos ya resueltos. Los logros nuevos empiezan vacíos porque antes no se guardaba ese detalle. Una vista previa y el dominio de producción guardan partidas independientes.

1. En el prólogo, falla una respuesta. Termina el bloque y comprueba que puedes avanzar. Recarga, abre **Pendientes** y resuelve esa pregunta. Comprueba que sigues en la siguiente parada con 30 XP.
2. Vuelve a la primera parada y consigue un pleno. Comprueba la estrella, reproduce la escena en **Mi cuaderno → Cine de plenos** y verifica que sigues con 30 XP.
3. Encuentra la llave entre los limones y entra en la buhardilla. Juega una ronda sin sonido y otra con audio. Sal durante la demostración y comprueba que deja de sonar.
4. Abre las postales de los mundos, visita el colegio y elige una de las cinco vistas. Prueba tres preguntas y vuelve al mapa para comprobar que la visita conserva la partida.

## Fase 3 · El viaje de Jaume

### Del mercado al gran salón

En [el atlas](../public/bottega/accademia-atlas.js), cada mundo tiene su propia luz, horizonte, suelo y camino. El prólogo conserva la bahía original. [Las escenas](../public/bottega/accademia-escenas.js) se ordenan como los cinco capítulos de cada mundo del manifiesto. Por ejemplo, las cinco mesas de la plaza dan paso al puesto con cinco cajas sin etiqueta. En el molino, el viaje va del grano al ensayo de la harina. En el colegio, el aprendiz termina defendiendo su propia receta.

Se puede visitar cualquier mundo desde `/bottega/accademia/#atlas` y cambiar de capítulo con los botones del 1 al 5. Las flechas pasan de mundo. El enlace se puede compartir con el capítulo seleccionado, por ejemplo `/bottega/accademia/#visita-1-2` para El puesto del mercado. Las tres preguntas de muestra proceden del capítulo visible. Esta visita enseña la ilustración y el relato. Para coleccionar la postal hay que llegar al capítulo en la aventura y tocar el sobre del mapa. **Mi cuaderno → Postales de Jaume** reúne los [50 consejos](../public/bottega/accademia-postales.js). Cada postal usa un número estable, de 0 a 49 en el guardado. Un cambio de orden exige migrar los identificadores.

### El llavero de la portada

En `/` y `/pizzas/`, [puertas.js](../public/rincones/puertas.js) carga [amasado.js](../public/rincones/amasado.js) cuando el horno lleva 120 ms a menos de 240 px de la vista. Mientras llega, `dibujos.js` mantiene visibles la pizza y la masa. Tocar el horno o la masa adelanta la carga y ejecuta `tocar` una sola vez. La llave de la brigada y la vista previa del caso 112 llaman a `abrirBrigada`. Ambas acciones usan [obrador.js](../public/rincones/obrador.js) sobre el mismo dibujo.

Comprueba que se puede sacar la pizza con el teclado y que un segundo toque con el horno vacío lleva a los bomberos. Al cerrar el diálogo, el foco regresa al horno o a la llave que lo abrió. Con movimiento reducido se conserva la secuencia mediante poses fijas y se omite la persecución.

[Mis rincones](../public/rincones/secretos.js) aparece al descubrir el primer lugar, con un acceso junto a la carta y una sección en `/#segreti`. Las partidas antiguas permiten deducir qué colecciones de La Accademia estaban abiertas. Los lugares externos que antes carecían de guardado aparecen al visitarlos de nuevo.

| Acceso | Cuándo se añade |
| --- | --- |
| La Accademia | Abrir el libro o recuperar una partida con progreso |
| La buhardilla | Encontrar el primer objeto escondido |
| El cine de Jaume | Conseguir la primera escena de pleno |
| Postales de Jaume | Recoger el primer sobre |
| El calabozo | Llegar a la celda por la piña o por el caso 112 |
| La brigada | Llegar a la celda por el incidente del obrador |
| La fuga | Seguir el enlace de fuga en la celda |
| Parejas del huerto y Pizza al punto | Iniciar la partida de cada juego |
| El callejón | Empezar la persecución del ticket. El acceso abre la versión pública del juego |

La celda y la fuga se abren en otra pestaña desde la colección para conservar el pedido. Los accesos carecen de efectos sobre invitaciones, premios y reservas.

En [Juegos y secretos](minijuegos.md#juegos-y-secretos), `montarRincones` usa el mismo pasaporte, catálogo de diez puertas y conteo de postales. La entrada pública de La Accademia respeta la cubierta. La llave y el acceso al álbum solo aparecen cuando les corresponde. La unión de partidas sigue en la portada. En el navegador, `Passport` conserva el contexto de `fetch` al consultar la cuenta. [La prueba de cambio de perfil](../tests/web/universo.mjs) comprueba también que las postales anteriores desaparecen.

### Continuidad de la partida

[El cliente](../public/pasaporte.js) usa la sesión habitual de la pizzería. Recupera `ifj_accademia_v1` y `ifj_accademia_v2` como invitado y mantiene las claves originales. La copia de invitado y las de cada usuario viven en claves distintas con prefijo `ifj_viaje_1/`. Para llevar una partida antigua a otro dispositivo, inicia sesión en el navegador original, pulsa **Unir a mi cuenta** y espera a **Partida sincronizada**. Se conserva una copia local de la importación vinculada al perfil que la aceptó. **Mantener separada** oculta el aviso durante esa visita. Se puede volver a la opción desde el estado del guardado.

[La API](../functions/api/aventura.js) atiende GET y PUT en `/api/aventura`. Verifica la sesión con Supabase y utiliza el identificador de usuario obtenido del servidor. Guarda solo las propiedades admitidas de la partida en la tabla `aventura_partidas` del enlace D1 `FATTORIA_DB`. Se crea en la primera lectura autenticada si falta. También se puede preparar con [004_aventura.sql](../migrations/004_aventura.sql). Las bases de vista previa y producción están separadas. Un servidor de ficheros local solo permite probar el modo invitado.

Cada envío incluye la revisión leída. Un conflicto devuelve la última versión con HTTP 409. [La combinación](../public/viaje.js) conserva la ruta más avanzada, el intento más largo en esa parada, las colecciones y el mejor récord. Si dos dispositivos responden al mismo punto con la misma longitud, prevalece la respuesta ya guardada en el servidor. Para las preguntas pendientes y las marcas se comparan los dos cambios con la última copia compartida. Una respuesta corregida no reaparece por abrir una copia anterior. Tras un fallo de red, el cliente reintenta al recuperar la conexión, al volver a la página y con pausas crecientes. La partida se consulta de nuevo al regresar a la pestaña.

### Comprobación antes de publicar

1. Ejecuta `node --test tests/accademia*.mjs` en Node con `node:sqlite`. Las [pruebas de continuidad](../tests/accademia-sync.test.mjs) simulan sesiones independientes con una base en memoria.
2. En un teléfono y una tableta, inicia sesión con la misma cuenta en el mismo entorno. Responde parte de una misión y espera a que se confirme el guardado. Abre el libro en el otro dispositivo y comprueba la pregunta en curso, los XP, los fallos y los sobres.
3. En portada, comprueba los enlaces ganados y entra de nuevo. Cierra la sesión y verifica que el invitado y otra cuenta quedan separados.
4. Comprueba los mapas en móvil y escritorio, con teclado y con movimiento reducido. Revisa la plaza, el mercado y el colegio en la visita y en el mapa jugable.

## Cómo se han escrito las preguntas

El banco es una primera edición jugable. Los 3.000 registros están marcados como `draft`. Se han escrito los casos, las situaciones de medición, los encargos y los desenlaces. Un compilador combina ese material con formatos reutilizables para practicar un mismo concepto desde varias perspectivas. Hay 3.000 enunciados distintos y se repiten intencionadamente conceptos, estructuras de pregunta y operaciones. La comprobación de unicidad textual no certifica que cada objetivo sea pedagógicamente distinto.

| Familia | Cantidad | Qué debe hacer el jugador |
| --- | ---: | --- |
| Concepto | 600 | Identificar un término o justificar un consejo |
| Aplicación | 750 | Escoger una intervención, clasificar pistas o elegir una medida |
| Cálculo | 600 | Resolver 500 ejercicios de registro y 100 encargos de receta o servicio |
| Diagnóstico | 600 | Localizar el fallo, revisar el archivo o leer 250 tablas |
| Decisión | 450 | Cruzar restricciones en 400 tablas y resolver 50 desenlaces |

Los niveles son Descubrir (600), Aplicar (950), Resolver (950) y Dominar (500). La asignación depende de la complejidad estimada de la tarea y de la cuota por mundo. Aún falta calibrarla con partidas reales. Cada mundo tiene 100 respuestas correctas en cada una de las tres posiciones. El orden es reproducible para poder retomar un intento.

Los datos de ensayos, los lotes, los límites y los costes son ejemplos del ejercicio. Cuando una pregunta usa un modelo simplificado, la conclusión se limita a ese supuesto. Las cifras no son consignas universales del obrador.

## Edición y referencias

Los materiales editables están en [content/accademia](../content/accademia/). Cada línea de los archivos de texto es una unidad editorial. El orden de las líneas enlaza los archivos.

| Archivo | Contenido |
| --- | --- |
| [cuaderno.txt](../content/accademia/cuaderno.txt) | Diez cabeceras de mundo con `@`, 50 escenas con `#` y cinco casos por capítulo. Cada caso contiene referencia, nombre, pista, incidencia, acción, fundamento y medida con valor y unidad. |
| [mediciones.txt](../content/accademia/mediciones.txt) | Una situación por caso, en el mismo orden. Las referencias van de `MED-001` a `MED-250`. |
| [encargos.txt](../content/accademia/encargos.txt) | Dos problemas por capítulo con expresión, unidad y dos alternativas. De `ENC-001` a `ENC-100`. |
| [desenlaces.txt](../content/accademia/desenlaces.txt) | Una decisión por capítulo con respuesta, dos alternativas, motivo y resolución narrativa. De `FIN-01` a `FIN-50`. |
| [editar.py](../content/accademia/editar.py) | Aplica el reparto de ejercicios, genera alternativas, resuelve expresiones con aritmética decimal y exporta los diez mundos. |

Los códigos de contenido de La Bottega se resuelven en [biblioteca-data.js](../public/bottega/biblioteca-data.js). Las fichas relacionadas son puntos de consulta. La referencia de una ficha no implica que esta documente por sí sola cada cifra ficticia o cada alternativa generada.

- `CAL` identifica una operación explícita reproducible a partir del enunciado y de `formula`. Las tasas panaderas y el modelo térmico pueden contrastarse con [la calculadora del Forno](../public/bottega/calculator.js), [porcentajes panaderos](https://www.kingarthurbaking.com/blog/2022/04/28/what-is-bakers-math-and-how-can-i-use-it-in-my-everyday-bread-baking) y [temperatura de masa](https://www.kingarthurbaking.com/pro/reference/dough-temperature).
- `MET` agrupa lecturas, dispersión, sesgo y repetibilidad. Referencia de trabajo en el [manual de mediciones del NIST](https://www.itl.nist.gov/div898/handbook/toolaids/pff/mpc.pdf).
- `EXP` agrupa diseño de comparaciones, cambios controlados y otras decisiones sobre datos simulados. Referencia de trabajo en el [manual de métodos estadísticos del NIST](https://www.itl.nist.gov/div898/handbook/toolaids/pff/E-Handbook.pdf).
- `PLAN` identifica supuestos de operación establecidos en el caso, como el orden del servicio, sus recursos y sus tiempos. La tradición napolitana se puede contrastar con el [disciplinar de la AVPN](https://www.pizzanapoletana.org/public/pdf/Disciplinare%202024%20ESP.pdf). Para los modos de transferencia de calor se puede consultar [OpenStax Physics](https://openstax.org/books/physics/pages/11-section-summary).

## Integración y validación

El navegador precarga el manifiesto con `as="fetch"` y `crossorigin`. El cliente lee [manifest.json](../public/bottega/accademia-content/manifest.json) y descarga el [archivo de cada mundo](../public/bottega/accademia-content/worlds/) al necesitarlo. Las preguntas incluyen el identificador de posición, por ejemplo `AC-W01-C01-M01-Q01`, un `objectiveId` editorial y las claves de mundo, capítulo y misión. `correctIndex` comienza en cero. Las tablas incluyen `data.columns` y `data.rows`. Una fila se asocia a su opción por el nombre del lote. La interfaz está en [accademia.js](../public/bottega/accademia.js), el arte en [accademia-art.js](../public/bottega/accademia-art.js) y las reglas en [accademia-rules.js](../public/bottega/accademia-rules.js).

Desde la raíz del proyecto, con Python 3.11 o posterior y una versión de Node compatible con los módulos del repositorio, se puede regenerar el banco y ejecutar las comprobaciones.

```sh
python3 content/accademia/editar.py
node --test tests/accademia*.mjs
node --test tests/*.mjs
python3 -m http.server 8080 --directory public
```

La ruta local de entrada desde el libro es `http://localhost:8080/bottega/accademia/#libro`. El servidor estático sirve para probar esta aventura. La generación se hace antes de integrar los cambios. La partida no necesita Python ni llamadas a modelos de IA.

Antes de publicar, revisar en cada capítulo la exactitud culinaria, la naturalidad del texto, la plausibilidad de las dos alternativas y el vínculo entre la explicación y la referencia. Los tests recalculan las expresiones y resuelven las tablas, pero no pueden decidir si el planteamiento de un problema refleja bien el trabajo en el obrador. El estado editorial se genera en `editar.py` y la página de esta rama permite probar los borradores. Al modificar el orden de preguntas tras una publicación, versionar también el guardado o migrar sus identificadores para conservar marcas y respuestas pendientes.
