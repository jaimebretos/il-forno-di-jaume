# Il Forno di Jaume · Hoja de ruta de minijuegos de invitación

**Estado** · Cuatro juegos originales y 17 aventuras con personaje, entrada animada, variaciones y dos finales cada una. En la sala de demos, «Final cómico» y «Final de éxito» reproducen las escenas sin jugar. Vuelve a tocar el botón activo para recuperar el menú. Las invitaciones solo muestran el desenlace de la partida. Los guiones extensos de A y B son referencias de diseño, con algunas ideas aún sin implementar.

[Catálogo](../public/juegos/catalogo.js) · [Sala de demos](../public/juegos/index.html) · [Pruebas](../tests/juegos.test.mjs)

## Juegos y secretos

[Universo](../public/universo/index.html) se abre desde la cabecera y los accesos de portada. [El menú](../public/universo/menu.js) conserva los fragmentos de sus cuatro secciones, el foco y el historial. No transporta la partida ni parámetros del pedido entre páginas.

| Entrada | Recorrido |
|---|---|
| `#rapida` · Partida rápida | [La cartelera](../public/juegos/cartelera.js) usa el catálogo de 21 demos, los mismos cinco géneros y los enlaces `/juegos/?juego=<id>`. La sala completa permanece en `/juegos/` y la carrera libre en `/vicolo/`. |
| `#aventuras` · Aventuras | Entradas originales a La Fattoria, La Accademia y el Festival de Asia. Accesos a `/bottega/#estanteria` y `/#portal-asia`. |
| `#mis-rincones` · Mis rincones | [Las diez puertas](accademia.md#el-llavero-de-la-portada) dependen de `doors(profile.current)`. [El mismo llavero](../public/rincones/secretos.js) pinta únicamente las obtenidas. La importación de invitado sigue siendo voluntaria en la portada. |
| `#colecciones` · Colecciones | Postales de Jaume abre `/bottega/accademia/#album` al obtener la llave. La cuenta de postales sobre 50 es independiente de las diez llaves. [Asia](asia.md#festival-y-secretos) muestra las pegatinas sobre cuatro en su propio origen. [La Collezione](#la-collezione-t1) abre el álbum de 24 cromos en `/coleccion/` si T1 está activa. |

En pantallas táctiles, `galeria` da prioridad a la tarjeta visible con foco incluso si el navegador oculta el indicador del teclado. El observador mantiene el umbral del 65 %. Comprueba la vuelta al filtro y las 21 aperturas con y sin invitación en [las pruebas de salida](../tests/web/salida.mjs).

Parejas del huerto, Pizza al punto y la brigada usan los botones del escaparate. Al pulsar una llave, `ifj_abrir_rincon` guarda en la sesión el identificador de acción y un vencimiento de 30 segundos. En `/#segreti` se consume una vez, se comprueba la llave y se espera al cierre del aviso de cookies. Sin almacenamiento se puede pulsar la llave en portada. Las carpetas de scripts carecen de página. Los casos 404 y 112 conservan sus entradas anteriores. La celda y la fuga mantienen la pestaña independiente del llavero.

Al revisar las imágenes, prueba `#aventuras` a 320 px. El encuadre de La Fattoria conserva las aspas del molino y el tejado. Las flechas diagonales de Asia y las llaves externas salen de la misma flecha horizontal girada. Para probar los secretos de las imágenes de portada, consulta [el llavero y la brigada](accademia.md#el-llavero-de-la-portada).

## Señales locales

[senales.js](../public/universo/senales.js) se importa bajo demanda. Cada adaptador emite en `window` un `CustomEvent` llamado `forno:senal` con una única cadena en `detail`. El juego continúa si falla la importación o no hay oyentes. Los eventos son efímeros y se pueden simular desde el navegador. El juego conserva la señal en el dispositivo. Si se eligió el [guardado de cuenta](#guardado-opcional-de-cuenta), el álbum confirma después el tipo de hito con su API. Las señales carecen de valor fuera de la colección.

| `detail` | Origen | Condición |
|---|---|---|
| `oven_collect` | `fattoria/app.js:run` → `horno` | Respuesta válida del POST de recogida con la revisión siguiente. Se excluyen proyección, fallo y lectura de recuperación. |
| `vicolo_result` | `vicolo/carrera.js:result` → `carrera` | Resultado de la carrera libre. Se excluyen invitaciones, pausa y abandono. |
| `first_mission` | `bottega/accademia.js:end` → `mision` | `finish` avanzó de verdad en `W01-C01-M01`, tras el prólogo. Una visita o un repaso no cuentan. |
| `cell` | `rincones/secretos.js` → `celda` | Un aviso por `forno:cell`. No se reenvían su raíz DOM ni los datos del caso. |

El consumidor opcional llama a `guardarHito` en la página de origen. Cada señal cuenta una vez por perfil y temporada. Horno da S1-10, carrera S1-16, misión S1-17 y celda S1-23. Si ya tienes la carta, la primera consecución da la harina de una repetida. Las cuatro cartas siguen disponibles en sobres y forja. [Pruebas de los adaptadores](../tests/universo.test.mjs) y [recorridos de navegador](../tests/web/universo.mjs).

## Cartelera

[/juegos/](../public/juegos/index.html) muestra 21 escenas SVG que se pueden filtrar por género. En Patata, «Galería» abre el mismo menú junto a los selectores de reserva, evento, emisión e invitado pendiente. [selectorVisual](../public/juegos/cartelera.js) usa el select existente y los eventos locales de formulario. La selección mantiene los permisos, el guardado y la restauración de valor si falla la API. Tras restablecer valores por código se envía `ifj-sync` al select. Los modos sin juego fijo se muestran por separado. Las filas con el mismo juego comparten la definición SVG mediante `use`.

[escena](../public/juegos/escenas.js) compone cada escenario en 360 × 252 unidades lógicas. [arte](../public/juegos/arte.js) y [vector](../public/juegos/vector.js) permiten dibujar la misma escena en el Canvas de la partida y en el SVG de [portada](../public/juegos/portada.js). Cada pista de movimiento indica posición relativa, grados, escala y opacidad. Solo se anima la miniatura activa por foco o puntero. La galería se detiene al quedar oculta, al cambiar de sección o al cerrar el selector. En pantallas táctiles se anima una de las tarjetas visibles. Con movimiento reducido se usa el primer fotograma y las fichas cambian sin giro. La portada detiene la animación al abrir la partida. Los cuatro juegos originales conservan sus motores.

## Personajes

[elenco](../public/juegos/elenco.js) asocia a cada protagonista con un identificador estable, nombre, rol, color, frase y juego. `protagonistas.premio` busca por juego y `elenco.lola` por personaje. El álbum usa el identificador del personaje para buscar su retrato. La posición en la galería y el nombre visible pueden cambiar.

```js
import {retrato} from '/juegos/elenco.js';
import {animar} from '/juegos/vector.js';

const lola = retrato('lola', {gesto: 1, saludo: 1});
contenedor.append(lola);
animar(lola, !matchMedia('(prefers-reduced-motion: reduce)').matches);
// Al ocultar la ficha
animar(lola, false);
```

El retrato es un SVG independiente de fondo transparente con un encuadre de 224 × 224. Para componer en Canvas, llama a `interpretar(g, id, opciones)` dentro de `g.place`. Los accesorios y gestos dependen del personaje. «Ver ficha» en cada portada muestra el retrato y la frase. La ficha de la sala no otorga cromos.

[rodaje](../public/juegos/rodaje.js) dispone a los personajes y objetos de cada final. [cine](../public/juegos/cine.js) revela la escena siguiente mediante un recorte distinto por aventura. [acentos](../public/juegos/acentos.js) reúne las reacciones, tintas y secuencias de notas que interpreta [sonido](../public/juegos/sonido.js) en Web Audio. En las pruebas de navegador comprobar las dos vistas previas de cada ficha, el paso al juego, la vuelta al QR, el silencio y la reducción de movimiento.

## La Collezione T1

Abre «Colecciones» en `/universo/`. [La entrada](../public/coleccion/entrada.js) activa la mesa desde `/coleccion/`. Se conserva el acceso directo y se mantiene fuera de la portada y del mapa del sitio. El total sobre 34 es independiente de las postales de Jaume, las llaves y las pegatinas del Festival.

[La temporada](../public/coleccion/temporada.js) fija el ID de cada cromo. El orden solo sirve para presentarlos. `progreso(ids)` cuenta una vez cada ID conocido y agrupa por familia. C significa común, R rara, E épica y L legendaria.

| Familia | ID | Rarezas en orden |
|---|---|---|
| En el horno | S1-01 a S1-06 | CCRREL |
| De viaje | S1-07 a S1-12 | CCCREL |
| A contrarreloj | S1-13 a S1-18 | CCCREE |
| Al caer la noche | S1-19 a S1-24 | CCRREL |
| Día de mercado | S1-25 a S1-29 | CCRRE |
| Mantel de fiesta | S1-30 a S1-34 | CCREL |

Los diez anfitriones de [la edición 01](paquetes.md) comparten retrato entre el Cuaderno y T1. Cada ficha conseguida enlaza su receta de entrada y desde allí se alcanzan las otras dos. Leer recetas es libre y no concede cromos.

Los huecos ofrecen una pista. [El álbum](../public/coleccion/album.js) importa [el catálogo](../public/coleccion/catalogo.js) al entrar en pantalla un cromo obtenido o al abrir su detalle. Para 21 personajes cruza `elenco` y `protagonistas`, conserva las frases de los guiones y dibuja con `retrato(personaje)`. La demo recibe únicamente el ID de juego de la sala. El pistacho y la piña dorada usan los SVG de La Fattoria y enlazan a la granja.

S1-23 usa `secreto/gato.svg`. Para visitar el calabozo también hace falta `cell` en `doors(perfil.current)`. Al cambiar de perfil el pasaporte actualiza el origen y quita el enlace si se pierde la llave. Abrir una ficha no gasta harina ni inicia la partida de su juego.

[El control del catálogo](../tests/coleccion.test.mjs) comprueba las identidades, el reparto 14/9/7/4 y los destinos. [Los recorridos locales](../tests/web/coleccion.mjs) sustituyen solo la entrada de ese navegador. No hay un modo de muestra por URL o almacenamiento. Intro y Espacio abren el detalle. Escape, Atrás y el botón de vuelta devuelven el foco. El brillo se detiene al ocultar el dibujo o la página y se desactiva con movimiento reducido.

### Sobres, forja y guardado

[Las reglas puras](../public/coleccion/reglas.js) reciben semilla, fecha en milisegundos UTC e intención. No leen el reloj ni el almacenamiento. El primer acceso o hito inicia la partida con un sobre. Cada nueva fecha de Europe/Madrid aporta uno, con dos como máximo. Se cuentan fechas civiles incluso en jornadas de 23 o 25 horas. El máximo de fecha guardado impide recobrar días al atrasar el reloj. Un almacén lleno descarta los días sobrantes. La T1 sigue abierta.

| Rareza | Hueco 1 | Hueco 2 | Hueco 3 | Harina por repetida | Coste de forja |
|---|---:|---:|---:|---:|---:|
| Común | 90 % | 80 % | 0 % | 5 | 30 |
| Rara | 10 % | 16 % | 75 % | 15 | 90 |
| Épica | 0 % | 3,5 % | 20,5 % | 40 | 240 |
| Legendaria | 0 % | 0,5 % | 4,5 % | 120 | 540 |

Se sortean las tres rarezas antes de elegir las cartas. Si el sobre no cumple por sí solo, se sustituye el tercer hueco. La primera legendaria llega como tarde en el sobre 10 y las siguientes con un intervalo máximo de 16. Esta garantía tiene prioridad sobre la épica o superior del sexto sobre. Dentro de cada rareza se elige uniformemente entre ID ordenados. Se excluyen legendarias propias mientras falte alguna, incluso dentro de la misma apertura. La forja y los hitos dejan intactos los contadores de sobres.

[La mesa](../public/coleccion/mesa.js) muestra el saldo y el coste en cada hueco. La selección de un hueco permite leer la pista antes de gastar. [La apertura](../public/coleccion/teatro.js) permite saltar la animación o volver a ver el último sobre. A 34/34 se completa «La mesa de los 34». Los perfiles que ya ganaron «La mesa de los 24» conservan la fecha y pueden repetir la escena original mientras reúnen los diez nuevos. El álbum solo concede recompensas digitales. Ni la forja ni el emblema alteran códigos, permisos, llaves, pedidos o saldos de otros juegos.

[El archivo](../public/coleccion/archivo.js) usa IndexedDB `ifj-coleccion`, almacén `partidas`. Las claves distinguen temporada e invitado o perfil local. La sesión existente selecciona el perfil. El inicio de sesión no importa el invitado. Si falta IndexedDB se avisa del modo temporal y se conserva la partida en la pestaña cuando hay almacenamiento de sesión o en memoria si tampoco lo hay. Si se bloquea todo el almacenamiento, salir de la página pierde los cambios sin exportar.

- Formato original v1 con `temporada`, `version`, `perfil`, `semilla`, `inicio`, `fecha` y `operaciones`. Cada operación guarda `id` y `fecha`. El perfil de cuenta es una etiqueta seudónima, sin correo ni token. Una partida usa su semilla de 32 bits y el ordinal del sobre para reproducir los sorteos. Los registros v2 añaden `clasicas`, número de operaciones iniciales de la edición de 24. Vale cero para una partida nueva. Al continuar una copia v1 se fija en su longitud previa. También se respeta al reconstruir sin extras. Una copia que cambie el reparto de operaciones ya jugadas se rechaza.
- `turno` lee, reproduce y escribe en una transacción de lectura y escritura. La clave lógica de operación es `sobre:N`, `forja:S1-NN` o `hito:tipo`. Se confirma la transacción antes de revelar. Las pestañas se avisan por `BroadcastChannel` y cada una lee su propio perfil. Al volver al primer plano también se actualiza.
- «Mi partida» permite exportar JSON y previsualizar una copia de hasta 2 MiB. `validarCopia` comprueba esquema, perfil, versión, cronología y operaciones reproduciéndolas. La restauración requiere confirmación y un álbum vacío o una continuación exacta. La copia no aporta totales, multiplicadores ni permisos. El control local detecta inconsistencias, pero no acredita juego legítimo ni una fecha fiable para un servidor.
- Para pausar T1 cambia `activa` a `false` en [activacion.js](../public/coleccion/activacion.js). Al cargar de nuevo se ocultan el enlace y los controles, la ruta directa avisa de la pausa y las señales dejan de escribir. Restablece `true` y recarga para recuperar el mismo registro. Las páginas que ya estaban abiertas conservan la configuración con la que se cargaron.

### Guardado opcional de cuenta

El invitado sigue en IndexedDB. Al iniciar sesión se abre el perfil local de esa persona, salvo que haya elegido la cuenta antes en este navegador. El [panel de cuenta](../public/coleccion/cuenta.js) conserva el acceso y el retorno por `/auth/callback/` existentes.

1. «Consultar mi cuenta» lee la partida remota. Si hay registros locales con jugadas, elige «Invitado» o «Perfil local». La comparación muestra qué cromos faltan, el total resultante y el efecto sobre la harina. «Mantener separada» cierra la vista sin importar. También se puede abrir el álbum remoto o empezar uno vacío.
2. «Unir a mi cuenta» guarda primero el registro elegido en IndexedDB, en `respaldo/T1/<perfil>/<origen>` del mismo almacén. Mantiene el original y la última copia previa por origen y perfil. Si falla la escritura se cancela el envío. El [servidor](ARCHITECTURE.md#cuenta-de-la-collezione) reproduce el registro, con un máximo de 1024 operaciones y 64 KiB por petición.
3. Una cuenta vacía puede adoptar el progreso reconstruido una vez. Una existente recibe únicamente los ID inéditos. Conserva sus días, sobres, harina, garantías y contadores. Los cromos de origen local solo tienen valor cosmético. Mientras uses la cuenta, cada apertura espera confirmación del servidor. Puedes volver a ver el último sobre.
4. [La preferencia](../public/coleccion/preferencia.js) se guarda por temporada y [perfil](../public/coleccion/perfil.js) en `localStorage`. Las cuatro señales de juegos pueden dejar una marca pendiente por tipo. Al leer el álbum de cuenta se confirma cada hito y se retira la marca tras la respuesta. Si el almacenamiento está bloqueado la elección puede durar solo hasta recargar y los hitos se procesan en local.

**Recuperación y pausa**

- Tras una desconexión, respuesta ilegible o error, pulsa «Volver a consultar» y comprueba el último sobre. Con sesión caducada vuelve a entrar. Si la revisión cambia durante la unión, revisa de nuevo la diferencia antes de confirmar. [El cliente](../public/coleccion/nube.js) cancela las peticiones del perfil anterior al cambiar la cuenta.
- «Usar solo este dispositivo» vuelve a la partida local sin borrar la remota. «Copia previa» descarga el JSON local. Para recuperarlo abre «Mi partida» en el perfil original, sin sesión para el invitado. Siguen vigentes los controles de continuidad de v1. Para recuperar la cuenta en otro dispositivo inicia sesión, consulta y abre el álbum existente.
- Para pausar solo el guardado de cuenta, deja `activa = true` y establece `nubeActiva = false` en [activacion.js](../public/coleccion/activacion.js). Tras recargar, el invitado y los perfiles locales siguen disponibles. Restablece `true` para recuperar el acceso a la cuenta. El corte de emergencia `COLECCION_NUBE=0` devuelve 503 solo en la API y permite elegir el modo local en la web. No borres preferencias, registros ni tablas.

[Pruebas de API](../tests/coleccion-api.test.mjs), [conflictos y reintentos](../tests/coleccion-sync.test.mjs) y [recorrido de cuenta](../tests/web/coleccion-cuenta.mjs).

### Campañas web de T1

Las seis campañas de [006](../migrations/006_campanas.sql) son opcionales. Empiezan en pausa y sin fechas. Se puede completar el álbum sin usarlas. No requieren redes sociales, publicaciones, pruebas externas ni una reserva.

| Código | Primer hueco |
|---|---|
| CASO01 | S1-02 |
| CASO02 | S1-03 |
| CASO03 | S1-05 |
| CASO04 | S1-07 |
| CASO05 | S1-19 |
| CASO06 | S1-21 |

En `/coleccion/` abre «Código de campaña» o entra con `?c=…`. [La propuesta](../public/coleccion/canje.js) retira solo `c` de la URL. No usa `?codigo=` ni la sesión de invitación. Confirma para abrir directamente un sobre adicional, incluso con cero o dos sobres diarios. Sustituye el primer hueco antes de comprobar garantías. Los otros dos mantienen sus probabilidades. Se cuentan las rarezas entregadas, las repetidas dan harina y la apertura avanza el ordinal habitual. El estreno y la repetición usan el mismo teatro del álbum.

- **Cuenta**. Con el álbum de cuenta activo, el [servidor](ARCHITECTURE.md#campañas-y-contadores) decide la concesión. Si se corta la red, confirma de nuevo el mismo código. Se muestran las tres cartas originales aunque ya hayas abierto otro sobre. Una sesión inválida no pasa a invitado.
- **Dispositivo**. El servidor valida el plazo y devuelve el destacado. `turno` registra `extra:S1-NN` en IndexedDB una vez por perfil y temporada. Cada destacado identifica una campaña distinta. Se exige almacenamiento persistente. El límite anónimo no se comparte entre dispositivos, navegadores ni perfiles. Borrar el almacenamiento elimina esa protección.
- **Unión**. El registro local conserva sus extras. Al adoptar o unir, la vista previa y el servidor reconstruyen solo el progreso ordinario. Se excluyen todos los extras, incluso los ya canjeados en cuenta, sus duplicados y las forjas que dependían de su harina. Se conservan los cromos de aperturas diarias posteriores. Si quieres usar una campaña vigente en tu cuenta, confirma el código con ese álbum activo.
- **Panel**. En `/patata/` → Campañas configura inicio y fin en hora local. Marca «Habilitar durante el plazo» y guarda. El servidor acepta desde el inicio incluido hasta el fin excluido. «Pausar» conserva las fechas, los canjes y los contadores. Actualiza los totales antes de editar si otra sesión cambió la configuración.

[Prueba local paso a paso](../README.md#campañas-de-prueba) · [API](../tests/coleccion-canje.test.mjs) · [panel](../tests/panel-campanas.test.mjs) · [navegador](../tests/web/campanas.mjs).

### Simulación de la T1

Ejecuta `node scripts/simular-coleccion.mjs` en Node 24. [La simulación](../scripts/simular-coleccion.mjs) usa el motor de la web. Reinicia Mulberry32 con 20261221 para generar las mismas 10.000 semillas de partida por escenario. Día 1 en lunes, apertura de todos los sobres disponibles en cada visita y forja solo al poder cubrir todos los huecos. Sin códigos, hitos ni abandonos. Mediana y P90 en los puestos 5.000 y 9.000 de la serie ordenada.

| Visitas | Tope | Mediana en días | P90 en días | 34/34 día 7 | Día 30 | Día 56 |
|---|---:|---:|---:|---:|---:|---:|
| Lunes y jueves | 1 | 130 | 151 | 0,00 % | 0,00 % | 0,00 % |
| Lunes y jueves | 2 | 67 | 78 | 0,00 % | 0,00 % | 10,93 % |
| Lunes, miércoles y sábado | 1 | 87 | 101 | 0,00 % | 0,00 % | 0,52 % |
| Lunes, miércoles y sábado | 2 | 45 | 52 | 0,00 % | 0,79 % | 98,28 % |
| A diario | 1 | 38 | 44 | 0,00 % | 8,10 % | 100,00 % |
| A diario | 2 | 38 | 44 | 0,00 % | 8,10 % | 100,00 % |

Con el tope vigente de dos, la mediana para 24 cromos era 50, 34 y 28 días respectivamente. El aumento afecta especialmente a quien juega dos veces por semana. Repetir la simulación antes de ampliar T1 de nuevo. Son resultados simulados, sin participantes reales.

[Pruebas del motor](../tests/coleccion-reglas.test.mjs) y [recorrido completo](../tests/web/coleccion-juego.mjs). Mantener las dos pruebas de origen de cada señal, la del adaptador y la del juego que la provoca.

## Probar las aventuras

En la sala elige una portada o añade el identificador a `/juegos/?juego=`. Espacio activa el botón, P pausa y las flechas cambian la selección. Los números corresponden a las posiciones de izquierda a derecha. En la carrera de Lola suelta al llegar al arco dorado del asfalto. En Jurassic Forno usa la trayectoria de puntos para apuntar a la boca de Pipo. En ambos puedes pulsar dos veces el botón inferior o mantener y soltar sobre la escena.

| ID | Control de la versión jugable |
|---|---|
| `maledizione` | Toca los monstruos. Respeta las cajas. |
| `vesuvio` | Desliza la pala bajo el ingrediente pedido. |
| `premio` | Mantén y suelta la moto en el tramo dorado. |
| `jurassic` | Mantén y suelta al apuntar a la boca de Pipo. |
| `golpe` | Cruza sin láser, abre la caja y sigue el queso. |
| `amore` | Arrastra el extremo de la rampa para unirlos. |
| `houston` | Mantén para subir, suelta para bajar. |
| `encierro` | Pequeñas al obrador, grandes al horno. |
| `porcion` | Traza un corte que separe tomates y aceitunas. |
| `ayer` | Amasa, añade salsa y hornea siguiendo a tu eco. |
| `radio` | Toca cada instrumento al cruzar la línea. |
| `sombra` | Arrastra los utensilios a su sombra. |
| `juicio` | Toca la prueba que contradice al testigo. |
| `belen` | Gira los cables para encender los nueve balcones. |
| `fantasma` | Rebobina y toca el ingrediente que levita. |
| `mantel` | Tira rápido cuando la vajilla esté en equilibrio. |
| `pizzaiolo` | Elige dos piezas y rueda la primera pizza. |

[Sesiones](../public/juegos/sesiones.js) registra las fichas y carga bajo demanda [aventuras A](../public/juegos/aventuras.js) o [estrenos B](../public/juegos/estrenos.js). [Sesión](../public/juegos/sesion.js) adapta los gestos, el reloj y el resultado al motor común. El modo automático conserva los cuatro originales. Los 17 nuevos se eligen expresamente en Patata para reservas, eventos o invitados.

## Animación y desenlaces

[Guiones](../public/juegos/guiones.js) define el reparto, la meta y dos parejas de rango y frase. [Cine](../public/juegos/cine.js) anima la apertura, el personaje durante el juego y el desenlace de 3,6 segundos con el reloj de Festival. [Compañía](../public/juegos/compania.js) dibuja los personajes, [decorados](../public/juegos/decorados.js) reutiliza el fondo y [finales](../public/juegos/finales.js) transforma los objetos y dibuja cada sello. No hay temporizadores externos. Con movimiento reducido se omite la introducción y se muestra el último fotograma del final. La postal usa la zona entre 202 y 460 del lienzo de 390 × 760.

| Juego | Protagonista | Final de éxito | Qué puede cambiar |
|---|---|---|---|
| A01 | Jaume | 12 luces encendidas | Fachada y ventana doble |
| A02 | Lava | 6 aciertos | Receta y lluvia de ingredientes |
| A03 | Lola | 5 estrellas | Velocidad de carga, rival y curvas |
| A04 | Pipo | 4 estrellas | Distancias y tamaño de los bocados |
| A05 | Bruno | 3 pruebas | Pulso, caja y sentido del cambio |
| A06 | Bianca | 2 encuentros | Altura del balcón |
| A07 | Olio | Aterrizar a menos de 95 px/s | Gravedad y órbita de la albahaca |
| B01 | Txiki | 7 aciertos | Tamaño, velocidad y barrera inicial |
| B02 | Mora | 3 cortes | Eje de los grupos de ingredientes |
| B03 | Tic | Hornear siguiendo el eco en el tercer turno | Cinta y ritmo de emergencia |
| B04 | Pep | 12 notas | Secuencia de instrumentos |
| B05 | Fiamma | 3 encajes | Orden de sombras y pieza inicial |
| B06 | Ada | 3 contradicciones | Expedientes y pruebas |
| B07 | Stella | 9 balcones | Tres recorridos completos y giros |
| B08 | Lino | 3 fotogramas | Objetos, momento y posición |
| B09 | Enzo | 3 tirones | Ritmo, peso y mantel |
| B10 | Nico | Hornear una pizza | Tres máquinas iniciales reparables |

Sin intervención se muestra el final cómico. `won()` tiene prioridad sobre los puntos cuando la meta exige una acción concreta. El sorteo se realiza al abrir la partida o al cambiar de ronda. Las animaciones decorativas nunca sortean valores por fotograma. Repetir crea una sesión nueva sin modificar el código ni el RSVP.

Amore usa una rampa, el encierro un cruce y el reparto un corte central. El eco guarda pulsaciones en memoria, Radio usa el pulso común con tres timbres y las sombras se encajan en tres huecos. El cine mudo combina dos pares de utensilios.

## Experiencia que queremos conservar

Alguien recibe una invitación a una pizzería artesanal, quizá mientras camina, con el móvil en una mano y el sonido apagado. El QR o el código le lleva directamente al juego que le ha tocado. En pocos segundos entiende qué hacer. Un fracaso debe provocar una sonrisa. Al final recupera su ticket con un rango personal y pasa a la carta o a la confirmación de asistencia.

- El estilo combina formas redondeadas, ilustración plana, trazo carbón y la paleta de crema, tomate, mantequilla y albahaca. Fraunces en los títulos de portada, Fredoka en acciones y subtítulos, Nunito en texto. Reutilizar el universo de Nápoles, la Nonna, el horno y la piña fugitiva.
- La portada propone una acción inmediata. Si hay introducción, debe poder saltarse y durar como máximo 3 o 4 segundos. Una acción principal, botones de al menos 44 px y alternativa con teclado. Sin permisos de cámara, micrófono o movimiento.
- Distinguir ayudas y peligros por silueta y movimiento además del color. Dar tiempo para reaccionar. Variar la partida dentro de límites comprobables. Si hay un puzle, generarlo desde una solución.
- Siempre se puede salir, repetir o llegar al ticket sin superar una puntuación. El rango es decorativo. Jugar no consume una invitación, confirma una plaza, altera una ventaja ni añade productos a la bolsa.
- Las sesiones de cine usan personajes, escenarios y música propios. La inspiración puede venir del género, el ritmo o el dilema de la película.

## Fase 1 · Qué probar ahora

| Juego | Cómo se juega | Qué cambia | Momento que conviene validar |
|---|---|---|---|
| [Operazione Babbo Natale](../public/juegos/navidad.js) · hasta 53 s | Toca o carga una pizza, supera la red de Ciro, consigue estrellas y enciende la plaza. | Cielo, ruta, viento, siesta, pedidos, Micio y cuatro desenlaces. | ¿Se aprende el tiro con la primera entrega? ¿Se entiende el doble toque de hielo? |
| [Forno Doomsday](../public/juegos/doomsday.js) · 53 s | Pilota la Vespa entre Sol y Luna, salva los fragmentos e invoca a los guardianes. Devuelve tres rayos de Il Basilico para calentar el horno. | Tres actos entre cinco mundos, combinación de alturas y ritmo creciente. | ¿Se distingue el peligro del fragmento? ¿Se entiende cuándo tocar para devolver el rayo? |
| [Nonna sabe más](../public/juegos/nonna.js) · hasta 55 s | Memoriza cuatro recetas de 2 a 5 ingredientes. Repite el orden. La Nonna te la vuelve a enseñar si fallas. | Recetas, delantal y posición de los botones en las rondas finales. | ¿La zapatilla se entiende como broma? Probar la piña fuera de turno. |
| [El ticket dorado](../public/vicolo/carrera.js) · anterior | Corre por tres carriles detrás del scugnizzo. Desliza o pulsa izquierda y derecha. | Trazado, ambiente, obstáculos, premios y desenlace. | Comprobar que sigue disponible como opción al asignar un juego. |

**Prueba sin códigos reales.** Desde la raíz se puede ejecutar `python3 -m http.server 8240 -d public` y abrir [la sala local](http://localhost:8240/juegos/). Para revisar una sola aventura se puede añadir `?juego=navidad`, `?juego=doomsday` o `?juego=nonna`. La carrera está en `/vicolo/`. El servidor estático sirve las demos. Para validar invitaciones se necesitan Pages Functions y D1 de pruebas.

### Navidad y Doomsday en pruebas

La tecla P permite pausar. El sonido se sintetiza en el navegador al interactuar. Se puede silenciar y la preferencia dura toda la sesión. Al activar la reducción de movimiento se omite la introducción y se simplifican los efectos.

**Operazione Babbo Natale** · [Ruta](../public/juegos/ruta-navidad.js) · [Escenario](../public/juegos/nochebuena.js)

La portada es el primer gesto jugable. La aventura continúa sobre los tejados, atraviesa una ventisca y termina en la Piazza del Plebiscito. Las estrellas del reparto amplían la zona de acierto del último toque. Probar sin sonido y con un pulgar antes de publicar.

**Forno Doomsday** · [Personajes](../public/juegos/basilico.js) · [Mundos](../public/juegos/mundos.js)

- En cada acto se superponen dos versiones de Nápoles. Se permutan Castel Nuovo, el golfo submarino, la ciudad de neón, el Vesubio y los ingredientes gigantes. Cambian las parejas a los 15 y 29 s. Tocar o pulsar espacio cambia la altura. Conservarla si el fragmento ya está en la trayectoria.
- Cada tres fragmentos seguidos entra Cometa o Centella. El escudo protege de un impacto y conserva la racha. Se puede llevar un escudo a la vez.
- A los 43 s empieza el duelo. Tocar al coincidir los anillos devuelve un rayo. Hay tres oportunidades. El horno empieza en 295 °C, sube 5 °C por fragmento y 35 °C por devolución, con 5 °C adicionales por precisión. Al alcanzar 450 °C se consigue el rango Leyenda del multiverso. En caso contrario los guardianes completan el encendido.
- Para validar ambas demos conviene hacer una partida sin tocar nada, otra buscando la mejor racha y una tercera con pausa, sonido desactivado y salida anticipada. Revisar la tarjeta final y la vuelta a la invitación en móvil. El resultado nunca determina el canje.

## Fase 2 · Siete aventuras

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

## Fase 3 · Diez estrenos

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

## Mapa para desarrollo

- [Catálogo](../public/juegos/catalogo.js) define identificadores y títulos. `auto` reparte los cuatro juegos de forma determinista por código, sin calendario. Una misma invitación recibe el mismo juego al escribir o escanear. Cada nueva partida vuelve a sortear la escena o sus reglas. `directo` omite el juego. Al ampliar el catálogo, revisar el reparto para que un cambio en el tamaño de la lista no reasigne por sorpresa los enlaces anteriores.
- [Pizzas](../public/pizzas/index.html) valida `?codigo=`, `?code=` y el formulario mediante `portada.js`. Los QR antiguos entran por `/`. `startChase` respeta el movimiento reducido, la gestión y el modo directo. Si falla la importación, conserva la invitación válida. [Pruebas](../tests/web/pizzas.mjs). [API de invitaciones](../functions/api/tokens.js) devuelve `game` tras validar el estado. En [el historial de Patata](../public/patata/panel.js) buscar el código completo y seleccionar el juego. El panel hace `PATCH /api/tokens` con `code` y `game_mode`. D1 guarda la preferencia en `app_settings` bajo `invite_game:<código>`. Se mantiene el QR original.
- [Carta sellada](INTEGRATION_GUIDE.md#probar-la-carta-sellada-y-el-resguardo) pertenece a `invitationModes` de Pizzas. Se elige al crear un código o en su historial. Es independiente del reparto de `auto`, las demos y los eventos. Con movimiento reducido sigue disponible la apertura manual inmediata.
- [Fechas especiales](../public/patata/events.js) guarda el valor general del evento y permite cambiarlo para cada invitado pendiente. `heredar` retira la excepción. [API de eventos](../functions/api/events.js) aplica la preferencia individual, después la del evento y por defecto el acceso directo. [La invitación](../public/evento/index.html) conserva el enlace privado y devuelve al botón de confirmación. Solo ese botón confirma asistencia.
- [Sala](../public/juegos/index.html), [motor común](../public/juegos/festival.js), [estilos](../public/juegos/festival.css), [dibujo](../public/juegos/arte.js) y [reglas](../public/juegos/reglas.js). Para ampliar, registrar una edición con carga diferida y crear un módulo que exporte una función con el mismo identificador. Implementar `intro` o `start`, `step`, `fire`, `render`, `hint`, `score`, `result`, `poster` y duración. Seguir `doomsday.js` para un botón, `navidad.js` para dos acciones que cambian en el final o `nonna.js` para una secuencia. Los efectos comunes están en [efectos.js](../public/juegos/efectos.js) y la música en [sonido.js](../public/juegos/sonido.js). La carrera conserva su motor.
- Verificación con Node 24 mediante `node --test tests/*.mjs`. Probar también en pantalla estrecha, horizontal, teclado, movimiento reducido, pausa y pestaña en segundo plano. Verificar entradas inválidas o ya usadas, juego forzado y automático, salida inmediata, fin sin puntos, repetición y vuelta al pedido o evento. Usar datos ficticios en un entorno de pruebas.
