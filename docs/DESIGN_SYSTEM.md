# Diseño y voz de Il Forno

[Mapa](../AGENTS.md) · [Añadir un espacio](INTEGRATION_GUIDE.md) · [Narrativa de La Accademia](accademia.md)

Empieza por el HTML del espacio. Comprueba qué hojas carga y en qué orden. La identidad común viene del papel cálido, la tinta oscura, los contornos redondeados y los objetos del obrador. Cada página define su propia cascada.

## Paleta y alcance

La portada declara estas variables en [inicio.css](../public/navegacion/inicio.css) y el pedido en [pizzas/index.html](../public/pizzas/index.html). La portada usa [entrada.css](../public/entrada.css). [fattoria/farm.css](../public/fattoria/farm.css) vuelve a declararlas en su primer `:root`.

| Variable | Color | Uso de referencia |
|---|---|---|
| `--crema` | `#FFF4E0` | Fondo principal |
| `--crema-horneada` | `#F6DFB5` | Fondos secundarios |
| `--carbon` | `#2B1B14` | Texto, borde y sombra sólida |
| `--corteza` | `#8A4B24` | Rótulos y separadores |
| `--tomate` | `#C8321E` | Acción principal y palabras destacadas |
| `--brasa` | `#F29B26` | Detalles naranjas |
| `--mantequilla` | `#FFC93C` | Destacados y controles activos al pasar el cursor |
| `--albahaca` | `#2F6B3A` | Enlaces y foco de la granja |

| Hoja y ámbito | Variables o valores locales |
|---|---|
| [recoger/pedido.css](../public/recoger/pedido.css) · `#carta` y `#recogida` | `--ink:var(--carbon)`, `--paper:var(--crema)`, `--red:var(--tomate)` |
| [bottega/bottega.css](../public/bottega/bottega.css) · `:root` | `--paper #fff6e5`, `--card #fffbf1`, `--ink #301d17`, `--muted #735744`, `--line #ddc8a9`, `--tomato #ae3422`, `--leaf #245b3a`, `--butter #ffcf66` |
| [bottega/accademia.css](../public/bottega/accademia.css) · `:root` | `--paper #fff6e5`, `--card #fffbef`, `--ink #35221c`, `--red #ac3625`, `--leaf #296044`, `--gold #ffcb54`, `--line #ddc39c`, `--dim #74533b` |
| [fattoria/farm.css](../public/fattoria/farm.css) · segundo `:root` | `--ink #462b1c`, `--paper #fffaf0`, `--leaf #23603d`, `--shadow 0 3px 0 #63341430` |
| [patata/obrador.css](../public/patata/obrador.css) · `@media screen` y `#obrador` | Literales de fondo `#fff4e0`, tinta `#2b1b14`, tarjeta `#fffdf6` y pestaña activa con sombra `#f29b26`. Preserva la impresión. |
| [historia/historia.css](../public/historia/historia.css) · `:root` | `--tomate #c8321e`, `--brasa #f29b26`, `--paper #fff4df`, `--ink #351f19`. `--p` empieza en 0 y representa el progreso. |

Al añadir una página independiente, declara en ella las variables que necesite. Un enlace a `entrada.css` por sí solo deja sin definir las variables que hereda de la portada. Evita importar hojas completas de otras secciones que redefinen `body`, `button` o `:root`.

## Texto, retícula y controles

| Espacio | Tipografía | Medidas tomadas del CSS |
|---|---|---|
| Bienvenida | Nunito para leer, Fredoka 600 en titulares. `.welcome h1` usa `clamp(2rem,10vw,4.7rem)` y altura de línea 1,04. | `.welcome` y `.opening` miden `min(1100px,92%)`. `.copy p` limita el texto a `29em`. |
| Entrada a un espacio | `.bt-label` en Nunito 800, mayúsculas y espaciado `.18em`. `.bt-enter` en Fredoka 600. | `.forno-place` usa margen superior `clamp(28px,4vw,48px)`, borde de 2 px, radio de 24 px, fondo `#fffaec` y sombra `0 5px var(--carbon)`. Entre dos espacios consecutivos se reduce el margen. |
| Acción y carta | `.bt-enter` toma `var(--acento,var(--tomate))`. La etiqueta explica el destino. | Base de 50 px de alto mínimo, radio de 40 px, relleno `12px clamp(16px,5vw,26px)` y sombra de 4 px. `pedido.css` aplica `padding:10px` y `gap:0 12px` a `#menu-cards article`. Controles de cantidad y recogida de al menos 44 × 44 px. |
| La Bottega | Nunito `600 16px/1.53`. `--serif` usa Fraunces y Georgia, `--round` Fredoka y Trebuchet MS, `--mono` ui-monospace, SFMono-Regular y Consolas. | `.wrap` de `min(1140px,93%)`, índice de 265 px en `.layout`. Cuadrícula de papel de 27 px en `body[data-space=home]`. Foco de 3 px en `#166997`. |
| La Accademia | Nunito `700 16px/1.45`, `--serif` en títulos y `--round` en acciones. | Papel cuadriculado de 27 px. `.wrap` de `min(1140px,94%)`. `.primary` base con mínimo de 55 px, radio de 17 px y relleno `12px 22px`. Foco de 4 px en `#1770a1`. |
| [Juegos y secretos](minijuegos.md#juegos-y-secretos) | Fredoka en rótulos y Nunito en texto. [Ilustraciones](../public/universo/ilustraciones.svg) en SVG con trazo carbón. | Cuatro enlaces en dos filas hasta 740 px. Cartelera oscura de dos, tres o cuatro columnas. Las aventuras conservan valle, papel y mercado nocturno. |
| [La Collezione](minijuegos.md#la-collezione-t1) | Fredoka en rótulos, Nunito en pistas. [Cuatro tintes](../public/coleccion/album.css) y rareza escrita. | Seis cromos por fila, tres hasta 780 px y dos hasta 350 px. Solo el dibujo activo y visible recibe el brillo. El detalle conserva la vuelta accesible al desplazar el texto. [Los sobres](../public/coleccion/mesa.css) pasan a tres filas hasta 520 px. «Saltar» y el movimiento reducido muestran el resultado inmediatamente. La escena de cierre conserva texto y emblema. |
| La Fattoria | Nunito para el cuerpo, Fredoka para títulos. | La última regla de `main` limita el ancho a 680 px y deja 12 px laterales y `calc(105px + env(safe-area-inset-bottom))` abajo. Respeta las barras fijas. |
| Obrador | Nunito en controles y Fredoka para títulos, marca y pestañas. | `#obrador .card` usa borde de 2 px y sombra de 4 px. `.tabs` reparte seis columnas con `gap:7px`. |

Las páginas del Forno comparten las fuentes latinas variables en [fonts/forno.css](../public/fonts/forno.css). Los WOFF2 proceden de Google Fonts y llevan sus licencias OFL en la misma carpeta. Al sustituir un archivo cambia su nombre versionado y los enlaces de precarga porque el navegador lo conserva un año. La Bottega y La Accademia precargan también Fraunces.

En Historia la barra de progreso se actualiza en la cabecera. La vista de movimiento reducido genera sus siete escenas al activarse y evita repetirlas al recibir `pageshow`.

## Adaptación a pantalla

Puntos de cambio principales en píxeles. Prueba justo por debajo y por encima del que afecte al componente. Incluye una pantalla baja y comprueba foco, desbordamiento y botones con textos largos.

| Referencia | Consultas que conviene probar |
|---|---|
| [Cabecera compartida](../public/navegacion/cabecera.css) | A 360 px una columna, a 768 dos y a 1440 barra abierta. Probar a ambos lados de 38 y 78 rem. El menú admite Intro, Espacio y Escape. |
| `entrada.css`, `rincones/secretos.css` | Desde 730, la bienvenida reparte 54/46 y se adapta el estante. Desde 750, `.forno-place` reserva 55 % a la escena. Ajustes entre 750 y 950 y hasta 365. |
| `recoger/pedido.css` | Desde 730 y hasta 540 y 370. Revisa carta y pasos de recogida por separado. |
| `bottega/bottega.css` | Hasta 1040, 880, 700 y 390. Prueba índice lateral, menú móvil y buscador. [taller.css](../public/bottega/taller.css) también define impresión. |
| [estanteria.css](../public/bottega/estanteria.css) | Hasta 620, de 621 a 1020 y apaisado de poca altura (500 y 520). |
| `accademia.css`, [accademia-magia.css](../public/bottega/accademia-magia.css) y [accademia-viaje.css](../public/bottega/accademia-viaje.css) | Hasta 900 y 680. En 680 se pasa a `calc(100% - 24px)` y [accademia.js](../public/bottega/accademia.js) cambia el mapa con `matchMedia`. Hay ajustes hasta 450, 400, 365 y 350 según la hoja. |
| `fattoria/farm.css` | Hasta 500, 440, 425, 400 y 355 de ancho y 650 de alto. Comprueba el inventario y los controles inferiores. |
| `patata/obrador.css` | Hasta 800, 740 (tres columnas de pestañas) y 560. Hay reglas desde 440. |
| `historia/historia.css` | Desde 800 de ancho o en apaisado hasta 540 de alto. Revisa los siete actos y el final con desplazamiento reducido. |

En la [cabecera](INTEGRATION_GUIDE.md#cabecera-compartida) reutiliza los símbolos de [iconos.svg](../public/navegacion/iconos.svg) con `use` y el logo del horno. Reserva el borde discontinuo para la invitación. El subrayado identifica el destino actual. Conserva objetivos de 44 × 44 px y foco azul de 3 px. El pequeño giro al enfocar solo se activa con movimiento permitido.

La selección de portada y los capítulos de [cuaderno.css](../public/bottega/cuaderno.css) comparten los símbolos de [platos.svg](../public/bottega/platos.svg). En el Cuaderno el dibujo pertenece al capítulo y las recetas se leen como un índice, con título, país y tiempo entre filetes finos. Fraunces y el vino `#592131` quedan para los títulos de capítulo. Una fila entera es un enlace. Identifica la cocina en texto y marca la salida a otro origen con `#salir`. Conserva el estado de confirmación, el foco de 3 px y controles de al menos 44 px. La lista se actualiza sin animación.

El Taller usa los símbolos de [tareas.svg](../public/bottega/tareas.svg). Las cuatro tareas pasan a una columna hasta 700 px. El verde identifica Il Laboratorio y el azul L’Officina. Escribe el estado de cada prototipo o ensayo en texto. [taller.css](../public/bottega/taller.css) reserva la página de impresión `indicador` para el plano A4.

Sobre mí reutiliza `cover("ingegnere")` y los estilos de lectura de La Bottega en ambas entradas. Distingue las cuatro etapas personales con números romanos y los hitos de la web con fecha, ilustración y enlace. Reserva `/historia/` para los siete pasos de la pizza.

## Cómo dibujar una entrada

1. Busca `#la-fattoria` en [public/index.html](../public/index.html). La bienvenida `#la-bottega` comparte la escena con pizzas y prioriza «Abrir el Cuaderno». `.forno-place` contiene `.bt-scene` y `.bt-invite`. La ilustración enlaza con `.bt-front`. El texto reúne `.bt-label`, titular, una frase corta y `.bt-enter`. `.bt-fast` sirve para atajos.
2. Mantén el formato 720 × 510 de [escaparate.svg](../public/assets/cartoon/escaparate.svg), [valle.svg](../public/rincones/valle.svg) y [horno.svg](../public/rincones/horno.svg). Declara tamaño en el HTML y usa `loading="lazy"` y `decoding="async"` para las escenas bajo la primera pantalla.
3. Dibuja siluetas legibles con rellenos cálidos, bordes oscuros y uniones redondas. El horno usa trazo 5 en `#321c15`. [ing-basil.svg](../public/assets/cartoon/ing-basil.svg) usa 3,2 sobre 48 × 48 y [coin.svg](../public/fattoria/art/coin.svg) usa 2,5 sobre 64 × 64. Ajusta el trazo al tamaño visible.
4. Si el enlace ya tiene nombre accesible, marca el adorno con `alt=""` o `aria-hidden="true"`. Si el dibujo transmite información, da una alternativa. Conserva el foco visible. Una flecha puede heredar `currentColor`.
5. Para ilustrar un capítulo, busca en [accademia-atlas.js](../public/bottega/accademia-atlas.js) la geometría y los pigmentos, en [accademia-escenas.js](../public/bottega/accademia-escenas.js) el objeto de `centerpiece(w,c)` y en [accademia-campus.js](../public/bottega/accademia-campus.js) las salas finales. Elige un objeto que explique la lección. El molino y el horno tienen funciones distintas en el relato.

## Movimiento y accesibilidad

| Efecto | Implementación | Duración observada |
|---|---|---|
| Cambio de documento | [movimiento.css](../public/movimiento.css) con `prefers-reduced-motion: no-preference` | `mostrarPagina` 160 ms |
| Apertura de diálogo, cambio de panel y paso de recogida | `abrirForno`, `entradaForno` y `pasoForno` con `--paso-x` | 310, 240 y 250 ms respectivamente |
| Puerta y gato del escaparate | [escaparate.js](../public/bottega/escaparate.js) respeta teclas modificadoras y movimiento reducido. Cancela la navegación pendiente con otro clic, Escape o `pagehide`. | Puerta 445 ms, gato 320 ms |
| Amasado | [amasado.js](../public/rincones/amasado.js) mantiene las manos, la cara y el disco en el encuadre del horno. Con movimiento reducido usa poses fijas. | En pausa fuera de pantalla y al ocultar la pestaña |
| Flecha de entrada | `entrada.css` toma `--spring` de la portada, `cubic-bezier(0.34, 1.56, 0.64, 1)`. | 240 ms para desplazarla 4 px |

Conserva el `href` y el resultado de la acción aunque se omita la animación. Para efectos nuevos, comprueba la preferencia en CSS y en el JS que arranca temporizadores o dibuja fotogramas. Detén el trabajo al salir. En portada, [dialogos.js](../public/dialogos.js) observa la clase `hidden` de los diálogos ya presentes, apila paneles, aplica `inert` y devuelve el foco. Un diálogo creado después necesita gestionar su propio ciclo.

## Voz y secretos

- Conserva los nombres propios italianos de la casa, como **La Bottega**, **Il Quaderno**, **La Fattoria**, **La Accademia** e **Il Professore**. Explica las acciones en español y de tú. Usa los nombres exactos en la navegación.
- La portada abre con «¿Qué cocinamos hoy?». Pizzas ofrece «Tengo invitación» antes de la carta. Los botones concretan la acción con «Elegir pizza», «Entrar en la granja» o «Ver la historia». Para un error, explica qué pasó y cómo seguir. Evita el humor en alergias, datos personales o confirmaciones.
- El gato enlaza con `/bottega/#estanteria`. El libro rojo lleva a `/bottega/accademia/#libro`. La piña activa el caso de [secreto/caso.js](../public/secreto/caso.js). La sorpresa debe permitir volver al pedido.
- En «Mis rincones secretos», [rincones/secretos.js](../public/rincones/secretos.js) dibuja solo llaves obtenidas. Los títulos, iconos y destinos salen de `corners`. Los progresos alimentan `doors` en [viaje.js](../public/viaje.js). Mantén destinos fijos y diferencia enlaces de botones que abren juegos.

## Pizzas por invitación y mesas del Cuaderno

[La carta](../public/recoger/invitacion.css) combina vino `#601e30`, marfil `#fffaf1` y detalles en latón. [El sello](../public/recoger/sello.svg) enlaza al inicio. Fraunces identifica títulos y fechas, y Nunito se usa para ingredientes, precios y controles. La cabecera reúne código y bolsa. El calendario muestra la disponibilidad del día seleccionado y comparte la elección con la recogida. La carta se lee en una columna en móvil y dos en escritorio. Mantén visibles el foco, los avisos sobre alérgenos y las cantidades. Los rincones, relatos y portales permanecen en la portada.

[La papelería](../public/recoger/papeleria.css) comparte sello, Cormorant Garamond y la firma de la invitación impresa. Al tocar el sobre burdeos el lacre se eleva con la solapa y el papel asoma por detrás del bolsillo. Mantén sincronizadas las curvas de `bajarSobre` y `revelarPapel`. La firma se dibuja en dos trazos sobre la tipografía de la tarjeta. [El sonido](../public/recoger/abrir-sobre.mp3) se reproduce una vez al abrir y se detiene al cerrar. El foco pasa al título y, al avanzar con el teclado, termina la animación.

El resguardo mantiene las acciones y el resumen accesibles mientras se cierra la caja, cae el sello y sale el talón. Con movimiento reducido ambas escenas pasan directamente a su estado final al abrir o registrar.

[La tarjeta de Patata](../public/patata/qr-share.js) lleva el sello del horno sobre marfil, un filete dorado y una dedicatoria en Cormorant Garamond. La firma de Jaume en Mrs Saint Delafield y el dominio aparecen juntos al pie del lienzo de 1080 × 1440. El código se imprime bajo el QR. La dedicatoria solo incluye el nombre escrito para esa tarjeta. Se omiten el saludo de la carta, la etiqueta privada y la tarifa. Los premios de La Fattoria conservan su tarjeta de estrellas. La fibra del papel pasa por un lienzo antes de usarse como patrón, porque Safari no exporta un lienzo con un patrón SVG. Si el móvil rechaza compartir, `saveInvite` descarga la imagen y `copyInvite` muestra el enlace para copiarlo a mano.

En [el llavero](INTEGRATION_GUIDE.md#imprimir-el-sello-del-horno) el relieve dorado forma la orla, las siete dovelas del horno, la llama y los destellos. El anverso queda sin texto para que el sello se distinga a 35 mm. Reserva el negro y el marfil para el dorso y su contraste. El visor dibuja la malla de impresión y permite girarla con teclado.

En el Cuaderno el mismo color vino identifica la edición, con el papel habitual para leer y marcar ingredientes. [Los diez retratos](../public/ediciones/reparto.svg) usan contornos de 4 sobre 120, siluetas de ingredientes o utensilios y un fragmento SVG estable por personaje. Se distinguen incluso sin color. El nombre acompaña al retrato en cada mesa y en su ficha del álbum. Revisa los filtros con textos completos a 320 y 360 px y la navegación por teclado sin depender de animaciones.
