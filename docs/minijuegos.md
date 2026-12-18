# Il Forno di Jaume · Hoja de ruta de minijuegos de invitación

**Estado** · Tres minijuegos jugables en revisión, una carrera anterior y 17 conceptos pendientes. Aquí se puede decidir qué prototipar sin leer conversaciones anteriores. Las duraciones de las propuestas son objetivos de juego. El coste es una estimación relativa al resto de la lista.

[Abrir el catálogo de código](../public/juegos/catalogo.js) · [Sala de demos](../public/juegos/index.html) · [Pruebas](../tests/juegos.test.mjs) · [Encargo para Gemini](#encargo-para-gemini)

## Experiencia que queremos conservar

Alguien recibe una invitación a una pizzería artesanal, quizá mientras camina, con el móvil en una mano y el sonido apagado. El QR o el código le lleva directamente al juego que le ha tocado. En pocos segundos entiende qué hacer. Un fracaso debe provocar una sonrisa. Al final recupera su ticket con un rango personal y pasa a la carta o a la confirmación de asistencia.

- El estilo combina formas redondeadas, ilustración plana, trazo carbón y la paleta de crema, tomate, mantequilla y albahaca. Fredoka en titulares, Nunito en texto. Reutilizar el universo de Nápoles, la Nonna, el horno y la piña fugitiva.
- Apertura de 3 a 4 segundos que se pueda saltar. Una acción principal, botones de al menos 44 px y alternativa con teclado. Sin permisos de cámara, micrófono o movimiento.
- Distinguir ayudas y peligros por silueta y movimiento además del color. Dar tiempo para reaccionar. Variar la partida dentro de límites comprobables. Si hay un puzle, generarlo desde una solución.
- Siempre se puede salir, repetir o llegar al ticket sin superar una puntuación. El rango es decorativo. Jugar no consume una invitación, confirma una plaza, altera una ventaja ni añade productos a la bolsa.
- Las sesiones de cine usan personajes, escenarios y música propios. La inspiración puede venir del género, el ritmo o el dilema de la película.

## Fase 1 · Qué probar ahora

| Juego | Cómo se juega | Qué cambia | Momento que conviene validar |
|---|---|---|---|
| [Operazione Babbo Natale](../public/juegos/navidad.js) · hasta 53 s | Elige tomate o albahaca al aparecer la flecha. Consigue entregas perfectas y enciende la plaza con una estrella fugaz. | Pedidos, viento, casas especiales, gatos y velocidad. | ¿Se entiende el pedido al salir de la ventisca? ¿Se distingue la estrella de las luces del árbol? |
| [Forno Doomsday](../public/juegos/doomsday.js) · 53 s | Pilota la Vespa entre Sol y Luna, salva los fragmentos e invoca a los guardianes. Devuelve tres rayos de Il Basilico para calentar el horno. | Tres actos entre cinco mundos, combinación de alturas y ritmo creciente. | ¿Se distingue el peligro del fragmento? ¿Se entiende cuándo tocar para devolver el rayo? |
| [Nonna sabe más](../public/juegos/nonna.js) · hasta 55 s | Memoriza cuatro recetas de 2 a 5 ingredientes. Repite el orden. La Nonna te la vuelve a enseñar si fallas. | Recetas, delantal y posición de los botones en las rondas finales. | ¿La zapatilla se entiende como broma? Probar la piña fuera de turno. |
| [El ticket dorado](../public/vicolo/carrera.js) · anterior | Corre por tres carriles detrás del scugnizzo. Desliza o pulsa izquierda y derecha. | Trazado, ambiente, obstáculos, premios y desenlace. | Comprobar que sigue disponible como opción al asignar un juego. |

**Prueba sin códigos reales.** Desde la raíz se puede ejecutar `python3 -m http.server 8240 -d public` y abrir [la sala local](http://localhost:8240/juegos/). Para revisar una sola aventura se puede añadir `?juego=navidad`, `?juego=doomsday` o `?juego=nonna`. La carrera está en `/vicolo/`. El servidor estático sirve las demos. Para validar invitaciones se necesitan Pages Functions y D1 de pruebas.

### Segunda versión de Navidad y Doomsday

Cada partida dura menos de un minuto con la introducción de 3,2 s y el desenlace. La tecla P permite pausar. El sonido se sintetiza en el navegador al interactuar. Se puede silenciar y la preferencia dura toda la sesión. Al activar la reducción de movimiento se omite la introducción y se simplifican los efectos.

**Operazione Babbo Natale** · [Escenario](../public/juegos/nochebuena.js)

- De 0 a 14 s se aprende en Chiaia. Las primeras dos chimeneas aceptan cualquier pizza. Luego se pide tomate a la izquierda o albahaca a la derecha. Se puede usar la mitad de la pantalla, los botones, las flechas o A y D. Una entrega con el ingrediente equivocado suma una entrega y rompe la racha.
- A los 14 s llega la ventisca. A los 30 s se acelera el trineo sobre el puerto. El lanzamiento dura 0,97 s y conserva el viento de salida. La flecha anticipa dónde estará la chimenea al aterrizar. Los gatos rescatan tiros cercanos y las chimeneas especiales dan una estrella por acierto perfecto.
- Cada tres perfectas seguidas se puede activar la magia durante 4,4 s. Amplía la zona de acierto y admite ambos sabores. A los 45 s se llega a la plaza. Hay que tocar cuando la estrella fugaz cruza el círculo sobre el árbol. Si no se consigue, Babbo Natale enciende la plaza y deja la última caja. Con 14 perfectas y la estrella se consigue el rango Estrella de Nápoles.

**Forno Doomsday** · [Personajes](../public/juegos/basilico.js) · [Mundos](../public/juegos/mundos.js)

- En cada acto se superponen dos versiones de Nápoles. Se permutan Castel Nuovo, el golfo submarino, la ciudad de neón, el Vesubio y los ingredientes gigantes. Cambian las parejas a los 15 y 29 s. Tocar o pulsar espacio cambia la altura. Conservarla si el fragmento ya está en la trayectoria.
- Cada tres fragmentos seguidos entra Cometa o Centella. El escudo protege de un impacto y conserva la racha. Se puede llevar un escudo a la vez.
- A los 43 s empieza el duelo. Tocar al coincidir los anillos devuelve un rayo. Hay tres oportunidades. El horno empieza en 295 °C, sube 5 °C por fragmento y 35 °C por devolución, con 5 °C adicionales por precisión. Al alcanzar 450 °C se consigue el rango Leyenda del multiverso. En caso contrario los guardianes completan el encendido.
- Para validar ambas demos conviene hacer una partida sin tocar nada, otra buscando la mejor racha y una tercera con pausa, sonido desactivado y salida anticipada. Revisar la tarjeta final y la vuelta a la invitación en móvil. El resultado nunca determina el canje.

## Fase 2 · Siete ideas originales pendientes

| ID | Idea | Control | Ocasión | Coste |
|---|---|---|---|---|
| A01 | La maledizione del Forno | Tocar ventanas | Halloween | Bajo |
| A02 | Vesuvio 450° | Deslizar una pala | Todo el año | Bajo |
| A03 | Gran Premio di Napoli | Mantener para derrapar | Noche de carreras | Alto |
| A04 | Jurassic Forno | Cargar y soltar | Cine de aventuras | Medio |
| A05 | El golpe del siglo | Tres pruebas táctiles | Cine de atracos y Jail | Alto |
| A06 | Amore a prima pizza | Dibujar rampas | San Valentín | Medio |
| A07 | Houston, tenemos una pizza | Dar impulsos | Cine espacial | Medio |

### A01 · La maledizione del Forno

**35 segundos.** A medianoche se apaga el cartel del horno. En seis ventanas aparecen fantasmas de mozzarella, tomates vampiro, una piña zombi y vecinos disfrazados. Toca los monstruos para encender las bombillas. Los vecinos llevan una caja de reparto y saludan. Si los tocas se enfadan y pierdes la racha. Un relámpago ilumina todas las ventanas antes de la ronda final.

**Variación y cierre.** Cambia el orden, la fachada y la ventana encantada. El último fantasma es Jaume cubierto de harina. Al sacudirse, descubre tu entrada. **Prueba clave** · ¿Se distingue al vecino de un monstruo viendo solo su silueta? Probar primero tres ventanas sin oscuridad y añadir la linterna después.

### A02 · Vesuvio 450°

**40 segundos.** El volcán lanza ingredientes. Desliza la pala para recoger la receta que aparece dibujada arriba y aparta las piedras de lava. Una sacudida puede tirar lo último que hayas recogido. Al completar una pizza la mandas al horno y llega otra comanda.

**Variación y cierre.** Alternar ráfagas y recetas con un ingrediente comodín. El volcán hornea tu mejor creación y la imprime sobre el ticket. **Prueba clave** · ¿Llega la pala al siguiente ingrediente a tiempo? Empezar con una receta y reutilizar el dibujo de pizza sin modificar el pedido real.

### A03 · Gran Premio di Napoli

**45 segundos.** Vista cenital. Tu moto acelera sola por el puerto. Mantén pulsado antes de cada curva para iniciar el derrape y suelta en la marca para salir disparado. Dos curvas enlazadas recargan un espresso turbo. Los rivales son repartidores locales.

**Variación y cierre.** Unir curvas, rectas y adoquines con suficiente margen entre giros. Cambiar rival y atajo. El podio termina con un baño de aceite de oliva y la bandera a cuadros se convierte en el ticket. **Prueba clave** · Probar una sola curva a tres velocidades antes de dibujar el circuito completo.

### A04 · Jurassic Forno

**40 segundos.** Una masa madre antiquísima abre una grieta en la cocina. Desde una furgoneta en marcha mantienes pulsado para cargar el lanzamiento y sueltas para alimentar al dinosaurio que pide pizza. El herbívoro busca albahaca y el pequeño exige bocados cortos. La caja cambia de receta automáticamente.

**Variación y cierre.** Cambian las distancias, los apetitos y la combinación de criaturas. El gigante solo quería una porción y lleva la invitación enganchada entre los dientes. **Prueba clave** · ¿Se ve con claridad cómo cambia el alcance al mantener pulsado? Prototipar dos distancias y un arco de puntos.

### A05 · El golpe del siglo

**45 segundos.** Tres salas protegen la reserva de parmesano. Cruza un láser durante el apagón, gira el dial de la caja fuerte siguiendo el pulso del horno y sigue con la vista una caja que cambia de sitio con dos señuelos. Cada fallo añade una pegatina de sospechoso y permite avanzar.

**Variación y cierre.** Elegir orden de pruebas, combinación y caja. Un gato policía descubre el parmesano dorado, ficha a la piña y te entrega la única prueba que puedes llevarte, el ticket. **Prueba clave** · ¿Se entiende cada nueva acción sin otra pantalla de tutorial? Si hay dudas, empezar solo por el dial. La pista de Jail será opcional.

### A06 · Amore a prima pizza

**35 segundos.** Un tomate y una mozzarella están separados por el hueco entre dos balcones. Dibuja una rampa con el dedo. Al soltar, la mozzarella rueda, rebota en un toldo y debe llegar al tomate. Los ventiladores del restaurante modifican la caída y dejan ver el viento con hojas de albahaca.

**Variación y cierre.** Barajar tres diseños con solución conocida. Tras dos intentos aparece una rampa sugerida. Al reunirse forman una pizza de corazón con el ticket en el centro. **Prueba clave** · Probar si una rampa basta antes de añadir la segunda. El dibujo de dos personajes no cambia el aforo real de la invitación.

### A07 · Houston, tenemos una pizza

**45 segundos.** El horno se convierte en cohete. Mantén pulsado para subir y suelta para descender. Recoge combustible de oliva entre asteroides de parmesano. En los últimos segundos debes frenar para posar el horno suavemente en la luna de mozzarella.

**Variación y cierre.** Gravedad, posición de los asteroides y anchura de la pista. Un aterrizaje brusco deja un cráter de salsa y un robot planta la bandera de Il Forno con tu ticket. **Prueba clave** · ¿Se anticipa la inercia? Incluir una cuenta atrás visual para frenar y asistencia automática si se agota el aceite.

## Fase 3 · Diez conceptos nuevos

| ID | Idea | Qué hace el jugador | Ocasión | Coste |
|---|---|---|---|---|
| B01 | El encierro de las masas | Cambia las barreras de un recorrido | San Fermín | Medio |
| B02 | La última porción | Reparte una pizza con un único corte | Cenas de amigos | Bajo |
| B03 | Las 48 horas de ayer | Colabora con sus acciones del pasado | Cine de bucles temporales | Alto |
| B04 | Radio Forno | Toca instrumentos de cocina a ritmo | Festival de música | Medio |
| B05 | La sombra del pizzaiolo | Compone una silueta con utensilios | Noche de misterio | Bajo |
| B06 | El juicio de la piña | Encuentra contradicciones en las pruebas | Comedia judicial y Jail | Medio |
| B07 | El belén de los balcones | Gira tramos de guirnalda | Navidad | Medio |
| B08 | El fantasma de la fila 7 | Rebobina una película y atrapa un cambio | Halloween y cine de terror | Medio |
| B09 | El truco del mantel | Da un tirón sin volcar la cena | Cumpleaños | Bajo |
| B10 | El primer pizzaiolo del mundo | Ensaya una cadena de inventos | Cine mudo | Alto |

### B01 · El encierro de las masas

**40 segundos.** Suena el cohete en Pamplona y por la cuesta de Santo Domingo aparecen seis bolas de masa con pañuelo rojo. Tú gestionas dos cruces. Toca cada barrera para desviar las masas pequeñas al obrador y las que ya han fermentado al horno. Si se juntan dos, ¡sale una familiar!

**Variación y cierre.** Alternan tamaño de las tandas, dirección inicial y distancia entre cruces. La última masa llega a la plaza y se estira hasta formar una pizza con tu asiento marcado. **Prueba clave** · ¿Se entiende el destino por tamaño y dibujo? Probar una sola bifurcación y garantizar al menos un segundo por decisión.

### B02 · La última porción

**30 segundos.** Dos amigos quieren repartirse la pizza. Uno pide todas las aceitunas, el otro quiere tres tomates y a ambos les importa el tamaño de su trozo. Traza un corte. Antes de soltar, dos bocadillos actualizan el reparto. Suman puntos los deseos cumplidos y el equilibrio de superficie.

**Variación y cierre.** Generar primero un corte válido y colocar después los ingredientes. Barajar parejas de comensales y peticiones. En la tercera pizza es el gato quien exige el borde. Al separar los trozos aparece la invitación debajo. **Prueba clave** · ¿La vista previa se lee sin que el dedo tape el resultado? Empezar con dos colores y un único deseo por persona.

### B03 · Las 48 horas de ayer

**36 segundos.** Un temporizador roto repite los mismos doce segundos tres veces. La primera vez pulsas para amasar. La segunda ves a tu yo de hace doce segundos repitiendo tus gestos y echas salsa sobre las bases que fabrica. En la tercera sacas las pizzas del horno mientras tus dos copias trabajan.

**Variación y cierre.** Cambia el ritmo de la cinta, los tiempos de cocción y la excusa que da cada copia. Si te quedas quieto la Nonna prepara una masa de emergencia. Los tres se disputan el ticket hasta que descubren que tienen el mismo nombre. **Prueba clave** · Grabar solo instantes de pulsación en memoria. Comprobar si se entiende la repetición al ver al segundo personaje imitar un error.

### B04 · Radio Forno

**35 segundos.** Una cuchara golpea un bol, la pala marca el bajo y el horno remata con un «ding». Pulsa cuando cada objeto cruza la marca de su instrumento. Los aciertos añaden capas a una pieza original. Los pulsos también se ven en el borde de la mesa para jugar en silencio.

**Variación y cierre.** Elegir un compás entre varios patrones compatibles y asignar un solo al utensilio que mejor tocaste. El disco de vinilo se transforma en pizza y la funda en entrada de concierto. **Prueba clave** · Comparar resultados con y sin sonido. Empezar con un ritmo lento y añadir síncopas solo después de dos compases acertados.

### B05 · La sombra del pizzaiolo

**35 segundos.** Un apagón deja el horno como única fuente de luz. Desliza una espumadera, una pala y un rodillo entre la llama y la pared. Sus sombras juntas deben formar la silueta dibujada en el cartel, por ejemplo una moto, un gato o el Vesubio.

**Variación y cierre.** Cambian las piezas, su escala al acercarse a la luz y el orden de las siluetas. Las sombras cobran vida y una mano de luz sella el ticket. **Prueba clave** · Encajar suavemente las piezas cerca de una solución y puntuar por área cubierta. ¿Se disfruta igual sin exigir precisión de un píxel?

### B06 · El juicio de la piña

**45 segundos.** La piña está acusada de haberse colado en una Margherita. En cada audiencia compara dos pruebas ilustradas y toca la contradicción. El recibo dice que el horno estaba apagado, pero la foto muestra una llama. La coartada de la aceituna cambia según la partida.

**Variación y cierre.** Escoger tres expedientes con pistas verificadas. Si fallas, la Nonna subraya lo que se te pasó. A veces la piña es inocente y en otras resulta ser una rodaja de pimiento disfrazada. Tu citación judicial se convierte en invitación a cenar. **Prueba clave** · Validar con tres personas que haya una única explicación por viñeta. Una pegatina puede insinuar el secreto de Jail.

### B07 · El belén de los balcones

**40 segundos.** En un callejón de Nápoles la familia ha enchufado todas las luces menos las del belén. Toca un balcón para girar un tramo de cable. Al conectarlo al horno se ilumina esa casa, se abre una ventana y alguien aporta un personaje al belén.

**Variación y cierre.** Partir de una red de tres por tres conectada y girar entre tres y seis piezas. Variar balcones y pequeñas historias. Al llegar la corriente a la estrella, se enciende la mesa de la cena y aparece debajo tu tarjeta. **Prueba clave** · ¿Se distingue una unión a oscuras? Probar con líneas gruesas y una chispa que recorra el camino conectado.

### B08 · El fantasma de la fila 7

**35 segundos.** En un cine antiguo se proyecta una cena en bucle. En cada vuelta un objeto hace algo imposible durante un instante. Una aceituna flota, un reflejo come solo o una silla deja de tener sombra. Arrastra la tira de película para rebobinar y toca el objeto para congelarlo.

**Variación y cierre.** Cambiar el instante, la mesa y el objeto de tres microescenas. Si tardas, el proyector pasa a cámara lenta. El fantasma solo quería que le guardaran sitio. Arranca un fotograma y te lo entrega como entrada. **Prueba clave** · Hacer primero una escena de cuatro segundos que se pueda recorrer en ambos sentidos sin cargar vídeo.

### B09 · El truco del mantel

**30 segundos.** La invitación está atrapada bajo el mantel de cumpleaños. En tres mesas, arrastra despacio para recolocar la vajilla y da un tirón corto y rápido para liberar el papel. El dibujo de una onda sugiere la velocidad. Los vasos tiemblan antes de volcar.

**Variación y cierre.** Cambian el peso de los platos, la longitud del mantel y el postre inestable. Si se cae el tiramisú, aterriza de sombrero sobre el camarero. El ticket queda a salvo en ambos casos. **Prueba clave** · Normalizar el gesto por ancho de pantalla y ofrecer un botón que cargue el tirón. ¿Se percibe la diferencia entre preparar y tirar?

### B10 · El primer pizzaiolo del mundo

**45 segundos.** Una película muda en blanco y negro cuenta la invención de la pizza. Antes de que suene la claqueta, elige entre dos utensilios para cada hueco de una máquina absurda. La harina baja por un embudo, la masa rebota en un tambor y una pala de molino la lanza al horno. Pulsa «¡Acción!» y observa el resultado.

**Variación y cierre.** Combinar módulos con entradas y salidas compatibles y reservar un fallo cómico para cada elección. Cada toma permite cambiar una pieza. El final colorea la primera Margherita y los créditos imprimen tu rango de director sobre el ticket. **Prueba clave** · Prototipar dos huecos con cuatro películas breves generadas por código. ¿Se puede deducir qué pieza conviene cambiar tras ver una toma?

## Orden de trabajo sugerido

1. Validar las tres demos de la fase 1 en móvil. Anotar cuándo entiende cada persona el primer gesto, qué le hace fallar y si identifica cómo continuar con la invitación. Corregir lo que interrumpa una reserva antes de promover la rama.
2. Prototipar **A01** para Halloween, **B02** como reto permanente y **B01** para San Fermín. Aportan reacción, geometría y estrategia, cada uno con una acción diferente. Si la siguiente cita es navideña, **B07** ofrece una alternativa tranquila al trineo.
3. Reservar **B03** para experimentar con el tiempo y **A05** o **B06** para profundizar en el misterio de la piña. Antes de producir decorados, comprobar el chiste y el control en una versión de diez segundos.
4. Si hay jugadores que repiten, estudiar un pasaporte local de sellos ilustrados. Guardar identificadores de juegos y rangos sin códigos, datos del pedido ni nombres de invitados. Es una idea pendiente.

## Mapa para desarrollo

- [Catálogo](../public/juegos/catalogo.js) define identificadores y títulos. `auto` reparte los cuatro juegos de forma determinista por código, sin calendario. Una misma invitación recibe el mismo juego al escribir o escanear. Cada nueva partida vuelve a sortear la escena o sus reglas. `directo` omite el juego. Al ampliar el catálogo, revisar el reparto para que un cambio en el tamaño de la lista no reasigne por sorpresa los enlaces anteriores.
- [Página principal](../public/index.html) valida tanto `?codigo=` y `?code=` como el texto del formulario. [API de invitaciones](../functions/api/tokens.js) devuelve `game` tras validar el estado. En [el historial de Patata](../public/patata/panel.js) buscar el código completo y seleccionar el juego. El panel hace `PATCH /api/tokens` con `code` y `game_mode`. D1 guarda la preferencia en `app_settings` bajo `invite_game:<código>`. Se mantiene el QR original.
- [Fechas especiales](../public/patata/events.js) guarda el valor general del evento y permite cambiarlo para cada invitado pendiente. `heredar` retira la excepción. [API de eventos](../functions/api/events.js) aplica la preferencia individual, después la del evento y por defecto el acceso directo. [La invitación](../public/evento/index.html) conserva el enlace privado y devuelve al botón de confirmación. Solo ese botón confirma asistencia.
- [Sala](../public/juegos/index.html), [motor común](../public/juegos/festival.js), [estilos](../public/juegos/festival.css), [dibujo](../public/juegos/arte.js) y [reglas](../public/juegos/reglas.js). Para ampliar, registrar una edición con carga diferida y crear un módulo que exporte una función con el mismo identificador. Implementar `intro`, `step`, `fire`, `render`, `hint`, `score`, `result`, `poster` y duración. Seguir `doomsday.js` para un botón, `navidad.js` para dos acciones que cambian en el final o `nonna.js` para una secuencia. Los efectos comunes están en [efectos.js](../public/juegos/efectos.js) y la música en [sonido.js](../public/juegos/sonido.js). La carrera conserva su motor.
- Verificación con Node 24 mediante `node --test tests/*.mjs`. Probar también en pantalla estrecha, horizontal, teclado, movimiento reducido, pausa y pestaña en segundo plano. Verificar entradas inválidas o ya usadas, juego forzado y automático, salida inmediata, fin sin puntos, repetición y vuelta al pedido o evento. Usar datos ficticios en un entorno de pruebas.

## Encargo para Gemini

Copia el siguiente texto, sustituye el ID y señala la rama que contiene esta hoja de ruta. En la fase de revisión es `feature/festival-invitaciones`.

> Lee `docs/minijuegos.md` y trabaja solo el concepto **B03** de Il Forno di Jaume. Revisa las reglas, el motor, la ilustración y las integraciones enlazadas en el documento. Distingue las funciones ya implementadas de las ideas pendientes. Diseña dos variantes con un solo gesto y compara su legibilidad, humor, duración, coste y capacidad para sorprender en una segunda partida. Describe una partida segundo a segundo, el primer acierto, un error recuperable, las reglas de generación aleatoria y un final que siempre permita usar la invitación. Incluye una propuesta de prototipo de diez segundos, los archivos que tocarías, tres pruebas automatizables y una prueba en móvil. Respeta las plazas, descuentos, códigos, privacidad y el estilo gráfico del repositorio. Termina con la decisión de diseño que más convendría probar. En esta fase solo quiero discutir el diseño.
