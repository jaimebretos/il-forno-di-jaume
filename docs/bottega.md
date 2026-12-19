# La Bottega · Guía de desarrollo y edición

La fase 1 adapta el documento base v1 de «Biblioteca de Ingeniería» y conserva la biblioteca anterior. La segunda fase incorpora L’Ingegnere, la primera pieza paramétrica de L’Officina y tres modelos piloto de «Biblioteca de Ingeniería anexo 1». Consulta [el contrato del taller y la revisión del anexo](officina.md). Las propuestas de fórmulas, los resultados transcritos y las piezas pendientes requieren revisión del obrador antes de presentarlos como propios.

## Un sitio para cada pregunta

| Espacio | Pregunta del lector | Mantiene | Ejemplo de entrada |
| --- | --- | --- | --- |
| 01 // Il Quaderno | ¿Qué es y cómo lo hago? | Glosario, protocolos, guías, despensa de fichas anteriores | `/bottega/#REC-01` |
| 02 // Il Laboratorio | ¿Por qué ocurre y cuánto cambia? | Cuatro fases de ciencia, herramientas y ensayos | `/bottega/#LAB-2.1` |
| 03 // L’Officina | ¿Con qué lo hago o cómo lo fabrico? | Equipo, útiles y piezas 3D | `/bottega/#officina` |
| 04 // L’Ingegnere | ¿Quién hay detrás del proyecto? | Relato personal de Jaume y cuatro etapas de su trayectoria | `/bottega/#ingegnere` |

**Una duda, dos caminos.** Desde `GUI-03` sigue el aviso de retracción hasta `TOOL-04/encoge`. Allí se abre el síntoma concreto. Puedes volver a la guía o abrir `LAB-2.1` para entender por qué el reposo ayuda. El término subrayado en el texto técnico muestra la entrada del glosario sin abandonar la página.

**Una fórmula, dos escalas.** Abre `REC-02`, elige 7 piezas de 265 g al 72 % con levadura seca y comprueba la reserva de agua. Abre la calculadora completa para experimentar con el tiempo en frío. Al volver al protocolo conserva su proporción de ingredientes. La pestaña de agua está en `TOOL-02/ddt`.

## Carga por ruta

`route()` importa estantería, herramientas, ensayos, taller y biografía según el fragmento. Solo la navegación más reciente puede pintar la vista. Comprueba los accesos directos y Atrás al cambiar una dependencia. `indexer.js` construye el índice en la primera búsqueda con texto.

## Cómo editar el catálogo

Todo lo que sigue vive en `public/bottega/`. Se sirve como módulos ES sin compilación. No hay migraciones ni requisitos de sesión.

| Archivo | Responsabilidad |
| --- | --- |
| `biblioteca-data.js` | Catálogo, espacios, grupos, estados, protocolos, términos y relaciones. Los identificadores son enlaces permanentes. |
| `bottega-data.js` | Las 18 fichas heredadas y los 4 perfiles de masa previos. Se importan por referencia al crear la despensa. |
| `indexer.js` | Búsqueda sin tildes y primera mención de cada concepto por párrafo. Las variantes del término viven en `words` del glosario. |
| `calculator.js` y `tools.js` | Matemáticas y presentación de las herramientas. Una receta invoca el mismo cálculo que la vista completa. |
| `lab-data.js` | Referencias de harinas, ventanas de uso y diagnóstico por síntoma. |
| `ensayo.js` | Registro personal con variables, mediciones, conclusión y foto opcional. |
| `app.js`, `index.html` y `bottega.css` | Rutas por fragmento, índices, fichas, progreso local y diseño adaptable. |
| `dibujos.js` | Portadas, ilustraciones de las guías y diagramas esquemáticos en SVG. |
| `officina.js` y `indicador.js` | Ficha del taller, dibujo acotado, geometría, salida STL y OpenSCAD. |
| `ingegnere.js` y `taller.css` | Página personal y estilos de los cuatro volúmenes, el taller, la impresión y la lectura por capas. |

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

Desde la raíz, ejecutar `node --test tests/*.mjs` con Node 24. Para revisar la interfaz, ejecutar `python -m http.server 8262 -d public` y abrir `http://localhost:8262/bottega/`. Comprobar el buscador y el índice móvil, el cambio de receta a DDT y vuelta, cada filtro de taller, el registro y la exportación de una prueba y la compatibilidad con `#calculadora`, `#biblioteca` y los identificadores antiguos.

Antes de pasar a producción, contrastar las fórmulas con tandas reales, revisar las mediciones de los ensayos y probar la estabilidad del indicador. La tabla de decisiones y las condiciones pendientes de calibración están en [officina.md](officina.md).
