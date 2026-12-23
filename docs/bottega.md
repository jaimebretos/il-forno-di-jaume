# La Bottega · Guía de desarrollo y edición

La fase 1 adapta el documento base v1 de «Biblioteca de Ingeniería» y conserva la biblioteca anterior. La segunda fase incorpora L’Ingegnere, la primera pieza paramétrica de L’Officina y tres modelos piloto de «Biblioteca de Ingeniería anexo 1». Consulta [el contrato del taller y la revisión del anexo](officina.md). Las propuestas de fórmulas, los resultados transcritos y las piezas pendientes requieren revisión del obrador antes de presentarlos como propios.

## Un sitio para cada pregunta

| Espacio | Pregunta del lector | Mantiene | Ejemplo de entrada |
| --- | --- | --- | --- |
| 01 // Il Quaderno | ¿Qué cocinamos hoy? | Recetas de Italia y Asia, glosario, protocolos, guías y despensa | `/bottega/#quaderno` |
| 02 // Il Laboratorio | ¿Por qué ocurre y cuánto cambia? | Cuatro fases de ciencia, herramientas y ensayos | `/bottega/#LAB-2.1` |
| 03 // L’Officina | ¿Con qué lo hago o cómo lo fabrico? | Equipo, útiles y piezas 3D | `/bottega/#officina` |
| 04 // L’Ingegnere | ¿Quién hay detrás del proyecto? | Relato personal de Jaume, cuatro etapas y cinco hitos del Forno | `/sobre-mi/` y `/bottega/#ingegnere` |

**Una duda, dos caminos.** Desde `GUI-03` sigue el aviso de retracción hasta `TOOL-04/encoge`. Allí se abre el síntoma concreto. Puedes volver a la guía o abrir `LAB-2.1` para entender por qué el reposo ayuda. El término subrayado en el texto técnico muestra la entrada del glosario sin abandonar la página.

**Una fórmula, dos escalas.** Abre `REC-02`, elige 7 piezas de 265 g al 72 % con levadura seca y comprueba la reserva de agua. Abre la calculadora completa para experimentar con el tiempo en frío. Al volver al protocolo conserva su proporción de ingredientes. La pestaña de agua está en `TOOL-02/ddt`.

## Carga por ruta

La entrada `public/bottega/index.html` declara el mapa de importación antes de las precargas. Al cambiar las exportaciones o los datos de las fichas, actualiza en el mismo cambio la versión de las dependencias afectadas en el mapa, sus precargas y la entrada de la aplicación. Así el buscador y el Cuaderno comparten un único índice aunque la caché conserve el de la carta anterior. La prueba de `tests/web/cuaderno.mjs` sirve un índice antiguo si se solicita sin versión.

`route()` importa Cuaderno, estantería, herramientas, ensayos, taller y biografía según el fragmento. Solo la navegación más reciente puede pintar la vista. Comprueba los accesos directos y Atrás al cambiar una dependencia. `indexer.js` carga los metadatos de recetas y construye el índice general al buscar por primera vez.

## Taller por tareas

`/bottega/#taller` reúne los accesos de Il Laboratorio y L’Officina. Sigue siendo válida la navegación por los cuatro volúmenes. [taller.js](../public/bottega/taller.js) organiza las tareas. Cada destino conserva la propiedad de sus datos.

| Tarea | Destino | Comprobación |
|---|---|---|
| Calcular | `#calculadora`, `#TOOL-02/REC-02` y `#TOOL-02/ddt` | `tools.js` comparte la escala de la tanda en memoria. El ajuste libre conserva separadas las condiciones del protocolo. |
| Consultar ensayos | `#ensayos` en `#laboratorio` | Las fichas publicadas pueden contener resultados por contrastar. `REC-03` y `REC-04` continúan en pruebas. |
| Registrar | `#ensayos/medir` → por ejemplo `#LOG-003/medir` | `ensayo.js:notebook` usa la misma clave `ifj_bottega_LOG-003` en ambas entradas. El enlace compartido abre el formulario sin transmitir texto ni imagen. |
| Fabricar | `#CAD-01` en `#officina` | [Indicador exterior de nivel](officina.md) en fase de prototipo. `CAD-02` es un boceto sin archivo. |

`REC-02` ofrece la calculadora completa y el indicador junto a la fórmula. `app.js:route` usa `history.state.lectura` para devolver el foco al enlace y recuperar su altura en pantalla tras Atrás o «Volver a REC-02». Al ajustar la pieza, `officina.js:configure` cambia el fragmento sin borrar ese estado. `navigation` impide que una importación lenta sustituya la última página solicitada.

## Cuaderno de recetas

`#quaderno` y `#biblioteca` abren el Cuaderno. `#recetas` y `#ricettario` conservan la lista italiana. Cada enlace `#REC-xx` lleva a su ficha original. `#guias` reúne técnicas, `#glosario` conceptos y `#despensa` ingredientes y preparaciones anteriores. Los ensayos siguen en `#ensayos` y la estantería en `#estanteria`. El buscador general distingue estos tipos y añade las recetas externas una sola vez.

[El generador](../scripts/cuaderno.mjs) reúne tres fichas publicadas del Ricettario, [22 platos abiertos de Asia](asia.md#platos-visibles-en-el-cuaderno), [30 recetas locales de la edición 01](paquetes.md) y las [recetas sueltas](#añadir-una-receta). `REC-01` y `REC-02` suman las horas de ambiente y frío del protocolo. `REC-05` declara `minutes` en su ficha, 12 min con la masa ya fermentada. Las tres están revisadas técnicamente y les falta una tanda medida en el obrador. Solo activa `confirmed` con la validación correspondiente. Los minutos de lectura de la ficha son independientes de la duración de la receta.

La edición se abre en `#quaderno/mesas-01`. Cada `#quaderno/M01-NN` carga `edicion.js` y el recetario al pedirlo, con un enlace de vuelta y dos platos relacionados. El buscador general comparte el índice y el título de la pestaña distingue las fichas. Para volver a una receta concreta se puede buscar su ID. Buscar `S1-25` devuelve la mesa de Pomina. Las casillas de ingredientes duran hasta salir de la vista. Las fichas son propuestas domésticas con tiempos orientativos.

La lista se lee por capítulos. [capitulos.js](../public/bottega/capitulos.js) fija su orden y qué familias reúne cada uno. La familia es la primera etiqueta de la receta. Dentro del capítulo manda el orden alfabético y el orden de escritura no influye. El índice salta a cada capítulo y muestra cuántas recetas quedan con los filtros puestos. Se oculta al escribir en el buscador. Cada fila indica el país con `origin`. China también forma parte de Asia, así que sus platos aparecen en ambos filtros aunque la ficha sea de otra fuente.

`findRecipes` cruza palabras sin tildes, cocina y duración. Los límites de 30 y 60 min son inclusivos. Las recetas sin tiempo aparecen con «Cualquier duración». «Sin tiempo indicado» solo se ofrece si hay alguna. Intro en el buscador enfoca el primer resultado y «Limpiar filtros» vuelve al campo. `mountCookbook` guarda consulta, cocina, tiempo, posición y clave de tarjeta en `history.state.cuaderno` de esa entrada. Atrás los recupera incluso tras visitar Asia. «Volver al Cuaderno» recupera también la selección al salir de una ficha italiana. Nada se añade al enlace.

`app.js:cargarSala` descarga el módulo y los estilos de la estantería al entrar en la sala. Si el usuario cambia de sección mientras se carga la sala, la respuesta tardía respeta la última navegación. [La prueba de salida](../tests/web/salida.mjs) comprueba la ausencia del CSS al buscar, su carga al abrir la estantería y la vuelta a la consulta con Atrás.

### Medición opcional

[El módulo de medición](../public/bottega/metricas.js) comprueba `ifj_cookie_consent.analytics === true` al iniciar y enviar. El buscador general y el Cuaderno cuentan una consulta con texto que deja cero resultados al pulsar Intro o después de 750 ms de pausa. Limpiar, volver por el historial o teclear una consulta con resultados cancela la espera. Nunca se envía el texto. Se cuenta la apertura al mostrar una ficha del Ricettario o al pulsar un enlace de receta externa desde La Bottega. En ese último caso se mide la salida, sin comprobar la carga del destino.

[La API de contadores](ARCHITECTURE.md#campañas-y-contadores) solo recibe el tipo de evento y el consentimiento. Los fallos no bloquean la navegación ni generan una cola. La pestaña Campañas del panel muestra ambos totales aparte de las cifras de canje. [Cómo comprobarlos en local](../README.md#campañas-de-prueba). Para evaluar la facilidad de búsqueda usa la [prueba de dos recetas en un minuto](salida-web.md#dos-recetas-en-un-minuto) y los [cortes de seguimiento](salida-web.md#seguimiento).

### Añadir una receta

1. Copia el ejemplo de [recetas-sueltas.js](../public/ediciones/recetas-sueltas.js) dentro de la lista y cámbialo. Da igual en qué posición quede. El `id` forma parte del enlace y no se cambia después de publicar.
2. Elige la familia, que es la primera etiqueta. Si ninguna encaja, añádela al capítulo que corresponda en [capitulos.js](../public/bottega/capitulos.js). Para crear un capítulo añade una línea con un símbolo de [platos.svg](../public/bottega/platos.svg).

| Capítulo | Familias |
|---|---|
| Pizza | Pizza |
| Panes y masas | Panes, Crêpes |
| Para picar | Bocados |
| De la huerta | Ensaladas, Verduras |
| Sopas y guisos | Sopas, Guisos |
| Pasta y fideos | Pasta, Fideos |
| Arroces | Arroces |
| Huevos y gratinados | Huevos, Salteados, Tartas, Gratinados |
| Dulces | Dulces |

3. Ejecuta `npm run prepare` con Node 24. Si falta un dato o la familia no tiene capítulo, el mensaje dice qué receta corregir. El comando actualiza `recetas-publicas.js` y la huella de ambos archivos en `bottega/index.html`, para que la caché no conserve la lista anterior.
4. Ejecuta `node --test tests/cuaderno.test.mjs tests/paginas.test.mjs` y guarda juntos todos los archivos que cambien, incluida la página nueva en `public/recetas/`.

Las recetas sueltas no tienen mesa ni cromo. Para una edición con anfitriones sigue [Paquetes del Cuaderno](paquetes.md).

### Páginas públicas

El Cuaderno usa fragmentos (`#`). Para un buscador, todas sus fichas son una sola dirección. [paginas.mjs](../scripts/paginas.mjs) genera desde el mismo catálogo una página con dirección propia para cada receta local en `/recetas/<nombre>/`, el índice `/recetas/`, la calculadora breve `/calculadora/`, `404.html` y `sitemap.xml`. Se ejecuta con `npm run prepare` después del índice del Cuaderno. Las páginas se leen sin JavaScript e incluyen datos estructurados.

- **Direcciones.** Salen del título. Si cambias el título de una receta ya publicada, añade `slug` con la dirección anterior para no romper enlaces ni vídeos. Las del Ricettario están en `ricettario`, dentro del generador.
- **Fotos.** Guarda la foto real del plato como `public/recetas/fotos/<nombre>.jpg`, en horizontal 4:3 y con 1.200 px de ancho como mínimo. La página la muestra, la usa al compartir y la declara para los resultados de recetas de Google. Sin foto no se declara ninguna imagen.
- **Vídeos.** Enlaza siempre estas direcciones desde las redes, nunca las que llevan `#`.
- Las 22 recetas de Asia siguen en su propio sitio, también con fragmentos.

La orientación de harina tiene una única fuente, `calculator.js:fuerzas`. W 270–300 para horno normal y W 310–350 para horno pro de más de 350 °C. La usan la calculadora, el comparador, las fichas y la página pública. Una harina fuera del rango es válida.

### Añadir una cocina

1. Mantén una única ficha en su catálogo original. En `scripts/cuaderno.mjs` añade a `generar` un adaptador que lea solo lo abierto a una visita nueva. Excluye borradores, premios y elementos condicionados al progreso.
2. Pasa a `ficha` un `source` estable, el `id` original validado, `title`, `tags` (familia y procedencia), `minutes` si se conoce y `url`. Construye el destino con un origen y una ruta fijos y el identificador validado. Omite parámetros, cuerpos de receta y datos personales. Se rechazan claves `source:id` y URL repetidas.
3. Añade el nombre de la cocina en `capitulos.js:kitchens` y comprueba que cada familia tiene capítulo. La portada enlaza dos fichas directamente. Si cambias una de ellas revisa `public/index.html` y ejecuta `npm run css`.
4. Ejecuta `npm run prepare` y revisa el cambio en `public/bottega/recetas-publicas.js`. Amplía [la prueba de regeneración](../tests/cuaderno.test.mjs) con la selección pública exacta y las exclusiones de la nueva fuente. Prueba su recorrido con [ambos orígenes locales](../README.md#compatibilidad-de-la-web).

## Cómo editar el catálogo

Todo lo que sigue vive en `public/bottega/`. Se sirve como módulos ES sin compilación. No hay migraciones ni requisitos de sesión.

| Archivo | Responsabilidad |
| --- | --- |
| `biblioteca-data.js` | Catálogo, espacios, grupos, estados, protocolos, términos y relaciones. Los identificadores son enlaces permanentes. |
| `bottega-data.js` | Las 18 fichas heredadas y los 4 perfiles de masa previos. Se importan por referencia al crear la despensa. |
| `indexer.js` | Búsqueda sin tildes y primera mención de cada concepto por párrafo. Las variantes del término viven en `words` del glosario. |
| `cuaderno.js` y `cuaderno.css` | Buscador de recetas, filtros, índice, capítulos con `platos.svg` y vuelta a la lista. |
| `capitulos.js` | Cocinas, orden de los capítulos y familias de cada uno. |
| `recetas-publicas.js` | Metadatos generados al instalar. Se edita la fuente de cada cocina. |
| `calculator.js` y `tools.js` | Matemáticas y presentación de las herramientas. Una receta invoca el mismo cálculo que la vista completa. |
| `lab-data.js` | Referencias de harinas, ventanas de uso y diagnóstico por síntoma. |
| `ensayo.js` | Registro personal con variables, mediciones, conclusión y foto opcional. |
| `app.js`, `index.html` y `bottega.css` | Rutas por fragmento, índices, fichas, progreso local y diseño adaptable. |
| `dibujos.js` | Portadas, ilustraciones de las guías y diagramas esquemáticos en SVG. |
| `officina.js` y `indicador.js` | Ficha del taller, dibujo acotado, geometría, salida STL y OpenSCAD. |
| `ingegnere.js` y `taller.css` | `story` lee [el relato compartido](../public/sobre-mi/relato.js). El buscador conserva `#ingegnere`. Estilos de los cuatro volúmenes, el Taller, la impresión y la lectura por capas. |

La entrada `add(id, group, title, summary, links, extra)` asigna la pertenencia por `group`. `links` es una lista de destinos separados por espacios. Se permiten destinos específicos como `TOOL-04/quemada`. Para el anexo, buscar primero el tema ya existente. Si lo amplía, actualizar la misma ficha. Si cambia la pregunta, crear una ficha con otro identificador y vincularlas. Mantener el código del bloque y evitar duplicar porcentajes, definiciones o comparaciones.

Las entradas editoriales son texto revisado del repositorio. Antes de importar contenido externo hay que normalizarlo y revisar el marcado y las URL. Las notas del lector se insertan como texto y se mantienen fuera del catálogo.

## Madurez y trazabilidad

- `published` indica que la ficha está disponible para leer. Una ficha de ensayo publicada puede describir un resultado provisional. Solo pasan al Ricettario los procedimientos repetibles.
- `lab` identifica trabajo abierto. `REC-03` y `REC-04` pertenecen a los ensayos y se enlazan automáticamente desde «Todavía en pruebas». `LAB-4.1` recoge la materia técnica en estudio.
- `soon` describe un alcance futuro. No cuenta en el progreso de lectura. `LAB-4.3` y `CAD-02` son avances.
- `prototype` identifica una pieza digital utilizable que todavía requiere prueba física. `CAD-01` pertenece al taller y no suma una lectura validada.

**Para cerrar una prueba** conserva en un registro `LOG-…` la hipótesis, el método, las constantes, la variable, las unidades, las repeticiones, las imágenes disponibles y la conclusión. Tras confirmar que se repite, cambia la ficha candidata `REC-…` a `ricettario` y `published`, añade sus pasos, puntos de control y enlace al registro. Incluye la referencia de vuelta en el ensayo. La vista también busca automáticamente ensayos que citen la receta. No cambies un identificador de registro ya distribuido.

**Para añadir una pieza** usa `disenos` y la etiqueta exacta `Horno / Cocina` u `Otros diseños`. El resumen explica la utilidad. `design` admite `material`, `nozzle`, `duration`, `photo` y `download`. Deja a nulo lo pendiente. Publica el archivo únicamente si se va a compartir. La guía de cocina puede enlazar la pieza por código.

## Criterios de cálculo y de revisión

- Las fórmulas directas parten del borrador. `REC-01` usa 66 % de agua y `REC-02` admite 70–72 %, con 62 % al inicio. El 100 % es la harina total, incluida la aportada por la masa madre. El fermento ya contiene parte del agua y de la harina.
- En la vista completa, cambiar condiciones fuera del protocolo activa una estimación. Con levadura y una receta de referencia, se multiplica su porcentaje por `(horas de referencia / horas nuevas)^0,65` en horas equivalentes. La estimación usa como mínimo una hora equivalente. Los perfiles anteriores mantienen su modelo general.
- Una hora a temperatura ambiente equivale a `2^((T − 22)/10)` horas a 22 °C. El frío a 4 °C pesa un 10 % en este modelo. La curva de volumen es ilustrativa a dosis constante. Verifica los resultados en el obrador. El modelo no mide el crecimiento de cada harina.
- La DDT de masa directa usa tres factores. Agua = 3 × objetivo − ambiente − harina − fricción. Los valores 2, 5 y 8 °C son puntos de partida ajustables. El [método de King Arthur Baking](https://www.kingarthurbaking.com/pro/reference/dough-temperature) explica cómo calibrar el aporte de la máquina y tratar un prefermento.
- El comparador distingue datos del molino de ventanas orientativas. Referencias de Caputo para [Pizzeria](https://www.mulinocaputo.it/en/prodotti/pizzeria/), [Nuvola](https://www.mulinocaputo.it/en/prodotti/nuvola/) y [Saccorosso de 5 kg](https://www.mulinocaputo.it/es/prodotti/saccorosso-5kg/). Revisar formato y ficha antes de actualizar valores.
- Las curvas de horno interpolan hitos de ejemplo. Para sustituirlas por medidas, anotar equipo, ubicación del sensor y muestras con marca temporal. Los resultados de `LOG-001` y `LOG-002` proceden del borrador y faltan las series originales. `LOG-003` sigue abierto.

## Estantería compartida

`mountShelf(elemento)` conserva la biblioteca italiana y el destino original del libro. [Asia](asia.md) aporta sus propios `titles` y la función `openBook` al montar la misma sala en otro origen. Al cambiar de ruta, ejecuta la función de limpieza devuelta por `mountShelf`.

## Datos del lector y pruebas

El progreso reside en `ifj_bottega_leidas_v1`. Cada ensayo tiene su clave `ifj_bottega_<id>` en el almacenamiento local del navegador. La imagen se reduce a JPEG de 900 px como máximo en su lado largo. Exportar a JSON guarda una copia de la prueba con su foto. Cambiar de navegador, de dominio o de dispositivo no transfiere los datos. Borrar los datos del sitio también elimina las pruebas locales.

Con Node 24 ejecuta `node --test tests/bottega.test.mjs tests/taller.test.mjs tests/sobre-mi.test.mjs tests/cuaderno.test.mjs tests/asia*.test.mjs tests/estanteria.test.mjs`, los recorridos de `npm run test:web` y `node --test tests/*.test.mjs`. Para revisar la interfaz, ejecutar `python -m http.server 8262 -d public` y abrir `http://localhost:8262/bottega/`. Comprobar el buscador y el índice móvil, el cambio de receta a DDT y vuelta, cada filtro de taller, el registro y la exportación de una prueba y la compatibilidad con `#calculadora`, `#biblioteca` y los identificadores antiguos.

Antes de pasar a producción, contrastar las fórmulas con tandas reales, revisar las mediciones de los ensayos y probar la estabilidad del indicador. La tabla de decisiones y las condiciones pendientes de calibración están en [officina.md](officina.md).
