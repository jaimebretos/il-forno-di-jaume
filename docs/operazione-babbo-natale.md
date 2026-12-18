# Operazione Babbo Natale

**Prototipo jugable para validar.** [Dirección de arte](direccion-artistica.md) · [Mapa de juegos](minijuegos.md) · [Abrir en local](http://localhost:8240/juegos/?juego=navidad)

Es Nochebuena y el árbol de la Piazza del Plebiscito está a oscuras. A Papá Noel le queda una pila de pizzas por entregar antes de medianoche. Cada chimenea dorada es una ocasión de recuperar un poco de luz. Al final del viaje queda una caja. Es para ti.

## Cómo empieza

Al abrir el QR asignado a Navidad aparece la luna sobre el Vesubio, un trineo lleno de cajas y una chimenea encendida. El invitado puede pasar directamente a su invitación. En la sala de demos se puede cambiar de juego con flechas, puntos, gesto lateral o «Sorpréndeme». La cara de Papá Noel, el trineo y Rodolfo se dibujan con las mismas piezas durante la aventura.

«Lanzar la primera pizza» ya hace una entrega. A partir de ahí el jugador elige entre dejar que la chimenea se acerque o lanzar antes cargando el tiro. Con cada acierto se enciende una casa. El primer reto es acertar, el siguiente es cumplir todos los pedidos y el tercero es descubrir quién entrega la última caja.

| Momento | Qué ve el invitado | Decisión |
|---|---|---|
| 0–5 s · Chiaia | La primera pizza vuela sola. Flecha, puntos de la parábola y primeras pistas en los botones | Tocar una pizza cuando pasa la chimenea. Elegir el sabor del tercer pedido |
| 5–14 s · Tejados | Hielo azul, gato, chimeneas doradas y primeras rachas de viento | Doble tiro, esperar o mantener pulsado para ganar distancia |
| 14–30 s · Ventisca | Nieve inclinada, red de Ciro, humo negro, pedidos que se alternan. Se acelera la música | Guardar el turbo o gastarlo para salvar una racha |
| 30–45 s · Puerto | El trineo alcanza su velocidad máxima. Quedan pocas oportunidades de completar la colección de estrellas | Buscar el rebote del gato o asegurar el pedido |
| 45–53 s · La plaza | El trineo frena. Una estrella cruza la copa del árbol. Cada estrella ganada ensancha el aro | Tocar al coincidir. Hay varios intentos. Un acierto adelanta el final |
| Desenlace · 2,55 s | Se encienden las guirnaldas, estallan los fuegos y se abre la última caja con el ticket y un personaje | Ver la postal, repetir o volver a la invitación. En una demo siempre se indica que no hay canje |

## Reglas y controles

- Diavola lleva el disco rojo de pepperoni, a la izquierda. Margherita lleva la hoja verde, a la derecha. Se puede pulsar una mitad del escenario, usar los botones o mantener A y D, flechas o 1 y 2. Un toque corto llega a la casa próxima. Mantener hasta 0,68 s aumenta el alcance en 90 unidades y eleva la parábola. Soltar dispara.
- La guía dibuja el punto de encuentro sobre el tejado actual, incluido el desplazamiento del trineo. Cada pizza conserva el viento de salida durante los 0,78 s de vuelo. El aro debajo de la línea de puntos indica el alcance. Una flecha hacia abajo confirma la ventana de tiro.
- Deslizar hacia abajo, pulsar «Turbo Reno» o usar S o flecha abajo cancela la carga y enciende la nariz de Rodolfo durante 3 s. Aumenta el margen, atraviesa hielo, humo y red, acepta los dos sabores y duplica la puntuación ordinaria. La siguiente activación está disponible a los 11 s del inicio. Cada tercera entrega perfecta seguida recarga el turbo.
- En la plaza funciona cualquier toque en la escena o el botón de encendido. Con teclado se puede usar espacio con el foco en el escenario. P pausa y cancela el tiro en preparación. Escape permite salir. Ocultar la pestaña pausa el juego.
- Base de 100 puntos por acierto correcto. El pedido equivocado cuenta como entrega, rompe la racha y no da puntos. Una casa omitida o un tiro al vacío también rompe la racha. Nunca se quita la invitación.

| Señal | Qué hacer | Qué ocurre |
|---|---|---|
| Pizza entera | Cualquier sabor | Se enciende la casa y sale humo en forma de corazón |
| Hoja o pepperoni | Repetir el icono del pedido | Cuenta para la racha |
| Dos destellos dorados | Acertar el sabor | 200 puntos y una estrella. El radio horizontal del objetivo final aumenta de 46 a un máximo de 76 unidades |
| Hielo y ×2 | Lanzar dos veces o usar turbo | La primera pizza rompe el hielo, la segunda entra. Se aceptan las dos en vuelo a la vez |
| Humo y aspa | Esperar a que se despeje o usar turbo | El centro de la pasada de un toque corto siempre queda libre |
| Ciro con red y flecha hacia arriba | Empezar a cargar cuando entra por la derecha y soltar en verde | La pizza supera la red a partir del 34 % de carga. El turbo también la atraviesa |
| Gato de ojos dorados | Apuntar a su chimenea | 300 puntos. Si queda una casa libre a continuación y hay tiempo, la pizza rebota hasta ella de forma automática |

## Sorpresas y finales

En cada partida se sortean un cielo de luna, aurora o temporal, la dirección e intensidad del viento, la separación de casas y los horarios de la siesta y la patrulla. Tras siete casas de aprendizaje se barajan grupos de seis tipos de tejado. El Ispettore Micio sobrevuela el puerto en helicóptero durante cinco segundos y añade margen de puntería.

<details>
<summary>Cómo probar el secreto y los cuatro finales, por orden de prioridad</summary>

Durante los siete segundos de siesta de Papá Noel, tocar cinco veces al personaje o pulsar H cinco veces. Los ronquidos y el contador de toques son las pistas. Un panettone dorado provoca una lluvia de pizzas sobre las chimeneas visibles disponibles. Solo se puede activar una vez por partida.

1. **Jaume salva la Nochebuena.** Despertar a Papá Noel y encender la estrella. Jaume aparece con sus gafas, pañuelo verde, panettone y el ticket.
2. **Tregua navideña.** Conseguir tres rebotes directos. El gato se pone una bufanda y estampa su huella en la invitación.
3. **Navidad salvada.** Encender la estrella sin cumplir los secretos anteriores. Papá Noel trae la caja.
4. **Reparto con turbulencias.** Dejar pasar la estrella sin activar los otros finales. Rodolfo asoma por la nieve con el ticket mordido. La plaza se enciende igualmente.

</details>

## Qué validar antes de producción

1. Dar el móvil a alguien sin instrucciones. Comprobar si acierta la segunda o tercera entrega y reconoce las dos pizzas. Si confunde los pedidos, revisar las siluetas y el tiempo que se ven antes de aumentar las ayudas.
2. Probar el hielo y la red con el pulgar. Anotar si se entiende cuándo empezar a mantener y cuándo soltar. Si todos se limitan a tocar repetidamente, revisar el incentivo de tiro largo.
3. Preguntar qué pasó con las estrellas del reparto al llegar al árbol. Si no se percibe su efecto, mostrar cada estrella viajando hasta el aro.
4. Probar en iPhone y Android reales con sonido, sin sonido y con reducción de movimiento. Verificar los dos caminos de salida con invitaciones de prueba, sin canjear códigos ni confirmar asistencia.

**Decisiones del prototipo.** Se mantienen los dos sabores siempre disponibles. La cinta de próximas pizzas, gastar una pizza al alimentar al reno, la nieve que se limpia de la postal, compartir y el pasaporte común quedan como ideas posteriores. Cambiar una sola de esas decisiones por prueba para saber qué mejora realmente la segunda partida.

## Código y pruebas

[Portada](../public/juegos/portada.js) · [Motor y controles](../public/juegos/festival.js) · [Reglas de vuelo](../public/juegos/reglas.js) · [Ruta y puntuación](../public/juegos/ruta-navidad.js) · [Escenas y finales](../public/juegos/navidad.js) · [Reparto](../public/juegos/reparto.js) · [Cameos](../public/juegos/invitados-navidad.js) · [Cielo](../public/juegos/nochebuena.js) · [Sonido](../public/juegos/sonido.js) · [Pruebas](../tests/juegos.test.mjs)

Desde la raíz, ejecutar `node --test tests/*.mjs` en Node 24. Para la demo basta `python3 -m http.server 8240 -d public`. La prueba con QR, código y evento requiere el entorno de Pages Functions con D1 de pruebas. Los resultados del juego se calculan en memoria y no se escriben en la reserva.
