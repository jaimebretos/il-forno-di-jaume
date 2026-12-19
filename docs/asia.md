# La Bottega de Asia

La última sección de `public/index.html`, después del pie legal, enlaza desde `#portal-asia` a [Asia](https://asia.fornodijaume.com/#portal). Si la bolsa contiene artículos se abre otra pestaña. El origen principal conserva la sesión de compra. El portal no envía datos del pedido.

## Sitio y contenido

- [preparar.mjs](../asia/preparar.mjs) crea un directorio temporal con los archivos de `asia/site/`, el SVG de entrada incrustado y los recursos de la estantería de `public/bottega/`. Sirve solo esa salida. Incluye módulos ES sin empaquetar.
- [portal.js](../asia/site/portal.js) presenta la secuencia de 6,62 s y sustituye `#portal` por `#inicio`. La entrada directa en la raíz y el movimiento reducido omiten la secuencia. Se puede saltar con el botón o Escape.
- [app.js](../asia/site/app.js) contiene las rutas `#inicio`, `#recetas`, `#receta/sushi`, `#laboratorio/sushi/160`, `#despensa`, `#taller`, `#estanteria` y las de la escuela. [cocina.js](../asia/site/cocina.js) guarda cantidades para dos personas, tiempos orientativos y relaciones entre fichas. Para la olla, parte de gramos de arroz en crudo y mililitros de agua o caldo. Solo calcula aliño para sushi. Al cambiar raciones se escalan las cantidades, no los tiempos.
- [escuela.js](../asia/site/escuela.js) sirve `#accademia`, `#leccion/1` a `#leccion/12` y `#repaso`. En [preguntas.js](../asia/site/preguntas.js) cada lección lleva título, receta y cuatro preguntas. Cada pregunta contiene enunciado, respuesta correcta, dos alternativas y una explicación. Se barajan las opciones en pantalla. El banco de Asia es independiente del de Italia.
- `localStorage` conserva los platos marcados en `ifj_asia_recetas_v1` y los aciertos y fallos en `ifj_asia_accademia_v1`. Cada pregunta se identifica por la posición de lección y pregunta. Si reordenas el banco, migra los índices o cambia la versión de la clave. Los sellos requieren cuatro aciertos distintos. Los repasos conservan los sellos. El libro usa `sessionStorage` en el origen de Asia. No hay sincronización con el pasaporte, navegación por mapa ni premios.

## Verificación y publicación

1. Ejecuta `node --test tests/asia.test.mjs tests/estanteria.test.mjs` y después `node --test tests/*.test.mjs`. Sigue el [arranque local](../README.md#bottega-de-asia).
2. Comprueba el portal con teclado, movimiento reducido y móvil. Prueba la receta de sushi con tres raciones y su enlace al laboratorio. Abre el libro rojo, falla y acierta una pregunta, recarga y comprueba el repaso.
3. Para desplegar el sitio con autorización, publica el contenido de `node asia/preparar.mjs` como recursos estáticos del Worker `forno-asia` en Cloudflare, sin script de servidor, bindings ni rutas comodín. El dominio personalizado es `asia.fornodijaume.com`. Los fragmentos se resuelven en el navegador. Los archivos inexistentes deben devolver 404.
4. Cloudflare Pages publica el acceso desde la portada por separado. Verifica los dos enlaces y el regreso al Forno. Para deshacer una versión de Asia utiliza el despliegue anterior del Worker. Para retirar el acceso de la portada revierte el cambio correspondiente en Pages.
