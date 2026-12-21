# La Bottega de Asia

La última sección de `public/index.html` y de `public/pizzas/index.html`, después del pie legal, enlaza desde `#portal-asia` a [Asia](https://asia.fornodijaume.com/#portal). En pizzas, si la bolsa contiene artículos se abre otra pestaña. La portada no monta una bolsa. El origen principal conserva la sesión de compra. El portal no envía datos del pedido.

## Sitio y contenido

- [preparar.mjs](../asia/preparar.mjs) crea un directorio temporal con los archivos de `asia/site/`, el SVG de entrada incrustado y los recursos de la estantería de `public/bottega/`. Sirve solo esa salida. Incluye módulos ES sin empaquetar.
- [portal.js](../asia/site/portal.js) presenta la secuencia de 6,62 s y sustituye `#portal` por `#inicio`. La entrada directa en la raíz y el movimiento reducido omiten la secuencia. Se puede saltar con el botón o Escape.
- [app.js](../asia/site/app.js) contiene las rutas `#inicio`, `#recetas`, `#receta/sushi`, `#laboratorio/sushi/160`, `#despensa`, `#taller`, `#estanteria` y las de la escuela. [cocina.js](../asia/site/cocina.js) guarda cantidades para dos personas, tiempos orientativos y relaciones entre fichas. Para la olla, parte de gramos de arroz en crudo y mililitros de agua o caldo. Solo calcula aliño para sushi. Al cambiar raciones se escalan las cantidades, no los tiempos.
- [escuela.js](../asia/site/escuela.js) sirve `#accademia`, `#leccion/1` a `#leccion/24` y `#repaso`. Las 8 etapas suman 24 lecciones y 96 preguntas. En [preguntas.js](../asia/site/preguntas.js) y [clases.js](../asia/site/clases.js) cada lección lleva título, receta y cuatro preguntas. Cada pregunta contiene enunciado, respuesta correcta, dos alternativas y una explicación. Se barajan las opciones en pantalla. El banco de Asia es independiente del de Italia.
- `localStorage` conserva los platos marcados en `ifj_asia_recetas_v1` y los aciertos y fallos en `ifj_asia_accademia_v1`. Cada pregunta se identifica por la posición de lección y pregunta. Si reordenas el banco, migra los índices o cambia la versión de la clave. Los sellos requieren cuatro aciertos distintos. Los repasos conservan los sellos. El libro usa `sessionStorage` en el origen de Asia. No hay sincronización con el pasaporte, navegación por mapa ni premios comerciales.

- El recetario contiene 22 platos de acceso libre y 2 secretos. [puestos.js](../asia/site/puestos.js) añade los nuevos platos, fichas de despensa y técnicas. [vajilla.js](../asia/site/vajilla.js) contiene sus ilustraciones. El campo opcional `pieces` indica unidades por comensal. El cambio de raciones reinicia las casillas de ingredientes para revisar las cantidades.

## Platos visibles en el Cuaderno

`npm run prepare` genera el [índice del Forno](bottega.md#cuaderno-de-recetas) sin arrancar el sitio de Asia. [El adaptador](../scripts/cuaderno.mjs) parte de `cocina.js:recetas`, incluidas las incorporaciones de `puestos.js`. Respeta la visibilidad de `app.js` y `album.js:recetasAbiertas` mediante `visible(normalizar(), r)`, sin progreso. Excluye también cualquier `unlock` y todo `regalos`. Si cambian las reglas, revisa el adaptador y la prueba de regeneración.

El enlace directo usa `https://asia.fornodijaume.com/#receta/<id>` con `rel="noopener noreferrer"`. Asia conserva instrucciones, raciones, progreso y estado de sus juegos. Los accesos desde el Cuaderno y los dos destacados de portada son independientes del portal. Comprueba el regreso en [las pruebas locales](../README.md#compatibilidad-de-la-web).

## Festival y secretos

[Juegos y secretos](minijuegos.md#juegos-y-secretos) abre `#festival` y `#album` en Asia. Desde el Forno se indica el tamaño del álbum. Solo Asia lee las pegatinas y los faroles obtenidos. Los dos contadores se mantienen separados de las llaves y las postales del Forno. El portal sigue volviendo a `/#portal-asia`.

Diseño de diez mundos · [La prisión del farol](asia-prision-del-farol.md).

[festival.js](../asia/site/festival.js) monta los juegos y se encarga de los controles y del sonido opcional. [fiesta-arte.js](../asia/site/fiesta-arte.js) y [festival.css](../asia/site/festival.css) componen las escenas. [festival-reglas.js](../asia/site/festival-reglas.js) contiene las reglas puras. Desde `#festival` se puede ganar un farol por puesto en cualquier orden.

| Ruta | Cómo jugar |
|---|---|
| `#juego/wok` | Saltea en la zona verde tres veces de cinco. Sin reloj, suma 2 o 3 hasta alcanzar la cifra indicada. |
| `#juego/te` | Repite secuencias de tres, cuatro y cinco notas. Usa las tazas o las teclas 1 a 4. Se puede volver a escuchar o ver la secuencia escrita. |
| `#juego/bento` | Completa una de las tres cajas. Coloca el punto de cada pieza, gira con el botón o R y retírala tocándola. La pista busca una solución desde la posición actual. |
| `#juego/rio` | Requiere los tres faroles. Usa los botones, el escenario, las flechas o 1 a 3. Recoge al menos siete estrellas en doce olas sin agotar las vidas. Sin reloj, confirma cada jugada. Desbloquea `#receta/luna`. |

El movimiento reducido activa el modo sin reloj en wok y río. El índice y las pestañas ocultas pausan el reloj del juego. `route()` descarta los controles, las tareas y los fotogramas pendientes al salir.

- [album.js](../asia/site/album.js) gestiona `#album`, las cuatro pistas y la colección. Para probarla, acaricia tres veces al gato, sacude el cerezo, introduce 888 g en la calculadora y abre la grulla, busca «piña» en el recetario y toca la fruta. Se abre `#receta/pina`.
- Tras ambas recetas, [banquete.js](../asia/site/banquete.js) abre `#banquete`. Hay tres menús. Una estrella por etapa completa de la Accademia y una corona al completar las ocho. La postal se genera localmente en PNG de 1920 × 1440, con alternativa en SVG. No se envían datos. Al cambiar de menú o salir se libera la URL temporal.
- `ifj_asia_faroles_v1` guarda solo identificadores de juegos ganados y pegatinas en `localStorage`. Si el almacenamiento falla, la partida continúa en memoria. Es progreso lúdico editable en el navegador, sin efectos en la tienda o la granja.

## La prisión del farol

El Festival ofrece una entrada libre a `/farol` ([farol.html](../asia/site/farol.html)). El Mundo I tiene cinco habitaciones, objetos interactivos, tres pistas por sala, efectos de sonido opcionales, transiciones saltables y movimiento reducido. La salida «Festival» vuelve a `/#festival`. Se carga como documento independiente para no incrementar el coste de entrada de los juegos anteriores.

[farol.js](../asia/site/farol.js) monta el prototipo y [farol-reglas.js](../asia/site/farol-reglas.js) contiene las reglas puras. `ifj_asia_farol_v1` conserva la sala y configuración válida en almacenamiento local; acepta el progreso de la maqueta si existe. Durante una transición se guarda el destino. No requiere cuenta, API ni premios. `preparar.mjs` incluye la página y las fuentes locales. El calabozo original permanece independiente.

[farol-sonido.js](../asia/site/farol-sonido.js) guarda la preferencia en `ifj_asia_farol_sonido_v1`. Activar sonido emite tres notas. Al volver a la pestaña, la siguiente jugada reanuda el audio.

Prueba `node --test tests/asia-farol.test.mjs` y recorre las cinco salas, el regreso al Festival, recarga y movimiento reducido.

## Verificación y publicación

1. Ejecuta `node --test tests/asia*.test.mjs tests/estanteria.test.mjs tests/cuaderno.test.mjs` y después `node --test tests/*.test.mjs`. Sigue el [arranque local](../README.md#bottega-de-asia).
2. Comprueba el portal con teclado, movimiento reducido y móvil. Prueba la receta de sushi con tres raciones y su enlace al laboratorio. Abre el libro rojo, falla y acierta una pregunta, recarga y comprueba el repaso.
3. Completa los tres puestos, recarga y abre el río. Prueba también el fallo, la pausa y el reinicio. Completa el álbum y cambia el menú de la postal. Verifica los enlaces de las dos recetas secretas antes y después del desbloqueo.
4. Para desplegar el sitio con autorización, publica el contenido de `node asia/preparar.mjs` como recursos estáticos del Worker `forno-asia` en Cloudflare, sin script de servidor, bindings ni rutas comodín. El dominio personalizado es `asia.fornodijaume.com`. Los fragmentos se resuelven en el navegador. Los archivos inexistentes deben devolver 404.
5. Cloudflare Pages publica el acceso desde la portada por separado. Verifica los dos enlaces y el regreso al Forno. Para deshacer una versión de Asia utiliza el despliegue anterior del Worker. Para retirar el acceso de la portada revierte el cambio correspondiente en Pages.
