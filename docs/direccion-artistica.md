# Il Forno di Jaume · Dirección de arte

**Referencia aprobada · diciembre de 2026.** Leer esta página antes de dibujar un personaje, abrir una aventura o pedirle una variación a otra IA. Es el criterio visual para el universo de Il Forno. La web de pedidos conserva sus superficies crema. Las escenas nocturnas y portadas parten de *El calabozo del Forno*.

## Dos láminas maestras

![Carrusel del chef y portada de Operazione Babbo Natale](referencias/portadas.png)

![Jaume de cuerpo entero y sus cuatro expresiones](referencias/jaume.png)

Las láminas son referencias de proporción, luz y tono. Están fuera de `public`. No usarlas como fondo con botones invisibles encima. Dibujar con SVG o trazados de Canvas, permitir animar por separado las partes y mantener los textos y botones en HTML siempre que sea posible. Para trabajar desde Gemini basta con adjuntar estas dos imágenes y esta guía. No se necesita la fotografía personal.

## La gramática visual

- **Una escena por pantalla.** Sobre fondo oscuro, un cono de luz cálido descubre una pequeña historia. En el Calabozo, el candado y la porción de pizza cuentan el delito. En Navidad, la luz sube desde la chimenea hasta el trineo. Dejar aire alrededor y una silueta que se lea a 64 px.
- **Trazos.** Contorno café casi negro, extremos y uniones redondos. Como punto de partida usar 3–4 unidades en un lienzo lógico de 390 de ancho. Dibujar caras con círculos, elipses y pocas curvas grandes. Manos tipo manopla, ojos crema con pupilas ovaladas, nariz cálida y coloretes planos. Mantener el grosor visual al cambiar de escala.
- **Luz.** Color plano y, como mucho, una segunda masa de sombra por pieza. Reservar las transparencias y degradados para luz, cielo y profundidad. Los destellos acompañan un acierto. Evitar el relieve metálico en letras, realismo, texturas, ilustraciones recargadas y marcos de feria.
- **Movimiento.** Elegir un gesto protagonista y uno ambiental. Un reno trota mientras cae la nieve. Los cambios de pantalla duran unos 200–350 ms. Mostrar de dónde sale cada objeto y adónde va. Con movimiento reducido conservar las pistas de tiempo y eliminar la decoración en movimiento, sacudidas y barridos.
- **Humor.** Frases de sobremesa, cortas y en español de España. «Le han caído 48 horas de fermentación». Hacer reír con el mundo de la pizzería y sus personajes. El invitado siempre puede seguir a su invitación.

| Función | Color de partida | Aplicación |
|---|---|---|
| Noche | `#19151C` | Lienzo continuo y aire |
| Tinta | `#211619` | Contornos, letras de botón |
| Crema | `#FFF3D6` | Títulos, ojos y harina |
| Melocotón | `#E8CEBA` | Cuerpo secundario |
| Mantequilla | `#F8CF6B` | Acción principal, ticket, pequeña luz |
| Horno | `#995B32` | Sombra inferior de botón |
| Tomate | `#B6432C` | Delantal, trineo, aviso con símbolo |
| Albahaca | `#28714E` | Pañuelo, botones secundarios de juego |

**Acentos por historia.** Añadir esmeralda negra y verde eléctrico en Doomsday, azul tinta, granate y nieve en Navidad, crema y barro cocido en Nonna. Reservar el amarillo para guiar el ojo. Si se quita el color, el ticket, el peligro y el objetivo deben seguir siendo distinguibles.

## Pantalla de entrada

1. Marca pequeña, dorada, en mayúsculas espaciadas entre dos filetes. Título en Fraunces negrita o serif gruesa equivalente. Subtítulo y acción en Fredoka. Texto de apoyo en Nunito.
2. Ilustración de aproximadamente el 40 % del alto útil en vertical. En la sala, flechas, deslizamiento y puntos permiten cambiar de aventura. Evitar rejillas de fichas, fachadas llenas de carteles y botones flotantes sobre caras.
3. Una idea en dos líneas, un botón mantequilla en forma de píldora con borde crema y sombra corta, un enlace de salida. Usar un verbo del juego. En Navidad, «Lanzar la primera pizza» tiene que lanzar una pizza.
4. Si el invitado ya tiene un juego asignado, llevarlo a su aventura sin obligarle a pasar por el selector. Confirmar, reservar, elegir pizzas o usar un código nunca depende de la puntuación.

## Reparto que se conserva

| Personaje | Rasgos invariables | Lo que puede cambiar |
|---|---|---|
| Jaume | Tupé alto en cuatro ondas, gafas negras redondas, barba corta continua, pequeña perilla, pañuelo verde, delantal rojo con horno y paño a cuadros | Concentrado, riendo, sorprendido y escéptico. Vestuario por aventura sin tapar la silueta |
| Chef original | Gorro crema alto, bigote ancho y pañuelo rojo | Maestro, rival o anfitrión del ticket. Convive con Jaume |
| Babbo Natale y Rodolfo | Barba blanca, gorro blando y trineo rojo. Nariz de tomate en el reno | Siesta, sobresalto, turbo y aterrizaje |
| Nonna Concetta | Moño blanco, gafas y rubor | Cocinera orgullosa, jueza o cómplice |
| Ciro | Pelo oscuro, camiseta celeste y sonrisa traviesa | Corriendo, en bici o con una red |
| Ispettore Micio | Gato con gafas de aviador y bigote | Inspector a pie o en helicóptero. Es distinto del gato ladrón |
| Il Basilico | Villano propio, máscara de horno, hojas, gorro y energía esmeralda | Poderes y expresiones. Cometa y Centella son los guardianes |
| La Piña | Corona de hojas y rombos dorados | Anomalía escondida y origen de incidentes |

En la cárcel, Jaume, Il Basilico y Papá Noel comparten un máximo de una aparición entre los tres por cada 200 visitas. Un sorteo del 0,5 % por sí solo no garantiza esa separación. Es una regla para el futuro reparto de la cárcel, no un límite a sus apariciones en sus propios juegos.

## Revisión antes de integrar

- Comparar con las dos láminas en móvil. Probar 320 × 568, 390 × 844, horizontal y escritorio. Respetar áreas seguras. Las zonas táctiles miden al menos 44 × 44 px.
- Revisar con una mano, teclado, sonido apagado y movimiento reducido. Comprobar pausa, salida, repetición y foco. Hacer una partida sin tocar nada desde que empieza y otra buscando el final secreto.
- Variar el reto, manteniendo rutas alcanzables y pistas visibles. Comprobar que una mala racha no bloquea la invitación. Distinguir la demo de una invitación real.
- [Hoja de ruta](minijuegos.md) · [Sala](../public/juegos/index.html) · [Dibujo común](../public/juegos/arte.js) · [Pruebas](../tests/juegos.test.mjs)
