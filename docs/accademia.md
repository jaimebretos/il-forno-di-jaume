# La Accademia · Il Libro dei Maestri

Il Professore abre un libro al que le faltan diez sellos. Cada mundo plantea un problema del obrador. El último encargo de cada capítulo resuelve parte de la historia y el quinto desafío recupera el sello del mundo. En la última página se decide qué receta merece la firma del aprendiz.

## Probar la aventura

En La Bottega, el libro rojo de la estantería conduce a `/bottega/accademia/#libro`. La entrada directa por `/bottega/accademia/` conserva la portada del libro en una sesión nueva. La ilustración viene de `estanteria-art.js`.

Para una prueba de contenido rápida, abre **Mundos**, elige un mundo bloqueado y pulsa **Probar 3 preguntas**. La visita permite resolver una pregunta de concepto, un cálculo y un diagnóstico en tabla. La misión, los fallos, las marcas, los XP y la racha de la aventura se conservan.

El mapa muestra un capítulo a la vez. La ficha roja indica la siguiente parada y el camino dorado recuerda el trayecto recorrido. Se puede consultar la historia pulsando a Il Professore. Las fichas completadas permiten repasar. El cuaderno reúne los sellos, las preguntas guardadas, los fallos pendientes y los diplomas. El sonido es opcional, con tonos generados en el navegador. La interfaz respeta la preferencia de movimiento reducido.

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

- Las cinco lecciones de aprendiz y sus 15 preguntas siguen en [accademia-data.js](../public/bottega/accademia-data.js). Cada lección exige tres aciertos. La última abre el primer mundo y el diploma de aprendiz.
- Cada mundo contiene cinco capítulos. Cada capítulo incluye cinco misiones y un desafío. Cada parada nueva tiene diez preguntas. En total se añaden 300 misiones, incluidos los 50 desafíos, y 3.000 preguntas.
- Se necesitan 8 de 10 en las misiones y 9 de 10 en los desafíos. Cuenta la primera ronda. Una vez alcanzada la nota, el jugador vuelve a responder los fallos hasta acertarlos. Si queda por debajo de la nota, puede reintentar la parada completa. Los fallos no restan experiencia.
- Se conceden 30 XP una sola vez por parada. El máximo con el prólogo es de 9.150 XP. Los rangos son Aprendiz, Ayudante tras el prólogo, Pizzaiolo con tres sellos, Especialista con seis y Maestro del Forno con diez. Los premios son simbólicos y quedan separados de los pedidos y premios comerciales.
- La racha cuenta días locales consecutivos con una parada superada, incluso en repetición. El repaso por listas va en grupos de hasta diez. Acertar elimina el fallo. Las preguntas marcadas se mantienen hasta quitar la marca.
- La partida se guarda en el navegador. La clave `ifj_accademia_v2` conserva identificadores completados en orden, fechas, fallos, marcas, audio e intento actual. Se importa el progreso continuo y las fechas de `ifj_accademia_v1` sin borrar la clave anterior. Los XP, rango y sellos se calculan a partir del progreso. Borrar el almacenamiento del navegador puede eliminar la partida.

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

El cliente lee [manifest.json](../public/bottega/accademia-content/manifest.json) y descarga el [archivo de cada mundo](../public/bottega/accademia-content/worlds/) al necesitarlo. Las preguntas incluyen el identificador de posición, por ejemplo `AC-W01-C01-M01-Q01`, un `objectiveId` editorial y las claves de mundo, capítulo y misión. `correctIndex` comienza en cero. Las tablas incluyen `data.columns` y `data.rows`. Una fila se asocia a su opción por el nombre del lote. La interfaz está en [accademia.js](../public/bottega/accademia.js), el arte en [accademia-art.js](../public/bottega/accademia-art.js) y las reglas en [accademia-rules.js](../public/bottega/accademia-rules.js).

Desde la raíz del proyecto, con Python 3.11 o posterior y una versión de Node compatible con los módulos del repositorio, se puede regenerar el banco y ejecutar las comprobaciones.

```sh
python3 content/accademia/editar.py
node --test tests/accademia*.mjs
node --test tests/*.mjs
python3 -m http.server 8080 --directory public
```

La ruta local de entrada desde el libro es `http://localhost:8080/bottega/accademia/#libro`. El servidor estático sirve para probar esta aventura. La generación se hace antes de integrar los cambios. La partida no necesita Python ni llamadas a modelos de IA.

Antes de publicar, revisar en cada capítulo la exactitud culinaria, la naturalidad del texto, la plausibilidad de las dos alternativas y el vínculo entre la explicación y la referencia. Los tests recalculan las expresiones y resuelven las tablas, pero no pueden decidir si el planteamiento de un problema refleja bien el trabajo en el obrador. El estado editorial se genera en `editar.py` y la página de esta rama permite probar los borradores. Al modificar el orden de preguntas tras una publicación, versionar también el guardado o migrar sus identificadores para conservar marcas y respuestas pendientes.
