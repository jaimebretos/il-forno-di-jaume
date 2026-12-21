# Fase 2 · Relevo de la web

**Edición 01 preparada en `fase-2-web`** · [Diez mesas, tres cocinas](paquetes.md). Parte de `475163685c641474304ffc3aad52847b7e2d7a23`, con las correcciones anteriores de imágenes. Pendiente de publicación junto con ellas. La producción consultada sigue en `f95a4b047451693652aa91963b84bb59a68d9394`. Antes de preparar otra entrega contrasta el último cierre con HEAD, los remotos y Pages.

**Después de 10/10** · [Publicación del 21 de diciembre](salida-web.md#publicación-y-comprobación-del-21-de-diciembre) y [corrección de las imágenes con secretos](#imágenes-con-secretos) en `fase-2-web`. La corrección sigue pendiente de autorización para publicar. Lee [AGENTS.md](../AGENTS.md), comprueba estado y remotos y compara desde el último cierre. Recupera los SHA de salida con `git log --format="%H %s" -- docs/fase-2-web.md`. Al cerrar, completa una fila en el mismo commit que el cambio.

El 21-12-2026 la rama faltaba. Se creó desde `origin/main` vigente, `e8f9ca740c722a45ef190d191a17a6dabc09573f`. Pages `il-forno-di-jaume` servía ese mismo SHA en su despliegue canónico de producción, correcto y sin diferencia con `main`. Es una referencia histórica. Continúa desde la punta común.

Pages sigue `main` en producción y admite vistas previas de todas las ramas. Sin workflows de despliegue en el repositorio. Para trabajar sin publicar, comprueba los ajustes y empieza el mensaje del commit de envío con [`[CF-Pages-Skip]`](https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/). Solo avance normal de `fase-2-web`. Sin D1 remota.

## Mapa de rutas y responsables

La [cabecera](INTEGRATION_GUIDE.md#cabecera-compartida) está activa en `/`. «Abrir el Cuaderno» lleva a `/bottega/#quaderno`. La carta y la bolsa viven en `/pizzas/`. Se conservan las copias anteriores. [Cambiar cada destino cuando funcione](DECISIONS.md#adr-011--activar-cada-destino-cuando-se-pueda-recorrer).

| Entrada vigente | Dato y responsable | Transición |
|---|---|---|
| Pizzas · Solo por invitación → `/pizzas/`. `/#pedido`, `/#carta`, `/?codigo=…`, `/?code=…`, `/?manage=…&token=…` | `portada.js` mantiene la bolsa en memoria y `ifj_invite_code` en sesión. `tokens.js`, `_pricing.js`, `order.js` y `order-manage.js` validan invitación, precio, aforo y pedido en `DB`. | 02 · `continuarEnPizzas` y `entradaPizzas` limpian el enlace en el mismo origen. Gestión completa antes que QR. |
| `/patata/`, `/evento/#id.ticket` | Sesión del panel en `_admin.js`. Carta, fechas e invitados a cargo del panel y las API en `DB`. `events.js` recibe el par en el cuerpo. | Conservar el acceso privado y las intros. |
| `/#cuenta`, `/auth/callback/?code=…`, `/legal/{privacidad,aviso-legal,cookies}` | Supabase y `auth-client.js` gestionan identidad y retorno PKCE. `config.js` aporta los datos legales. Consentimiento local en `ifj_cookie_consent`. | El código de retorno solo se intercambia en el callback. |
| [Cuaderno](bottega.md#cuaderno-de-recetas) → `/bottega/#quaderno` | `ediciones/` reúne las mesas y sus recetas, `biblioteca-data.js` conserva fórmulas, `asia/site/cocina.js` los platos. `npm run prepare` deriva metadatos. Filtros en el historial, lecturas y ensayos locales. | 03 · `#biblioteca` abre el Cuaderno. `#recetas` y `#ricettario` abren Italia. Se conservan `#REC-xx` y `#estanteria`. Asia abre `/#receta/<id>` sin sesión. |
| [Taller](bottega.md#taller-por-tareas) → `/bottega/#taller` | `tools.js` guarda la escala en memoria, `ensayo.js` los registros y fotos locales, `officina.js` las tres medidas en el fragmento. | 04 · Se conservan `#laboratorio`, `#ensayos`, `#calculadora`, `#officina`, `#TOOL-02/ddt` y `#CAD-01/…`. |
| [Sobre mí](officina.md#cómo-ha-crecido-il-forno) → `/sobre-mi/` | `sobre-mi/relato.js` alimenta la página propia y `/bottega/#ingegnere`. | 04 · La búsqueda anterior abre L’Ingegnere. `/historia/` conserva los siete pasos de la pizza. |
| [Juegos y secretos](minijuegos.md#juegos-y-secretos) → `/universo/`, `/juegos/?juego=…`, `/#segreti`, `/vicolo/`, `/bottega/accademia/` | `catalogo.js` y `elenco.js` definen juegos y personajes. `viaje.js:doors` deriva las diez llaves. `pasaporte.js` separa invitado local y partida de cuenta en `FATTORIA_DB`. | 05 · Cartelera compartida, diez puertas según perfil, postales y álbum de Asia separados. |
| [La Collezione T1](minijuegos.md#la-collezione-t1) → `/coleccion/` | `temporada.js` identifica los 34 cromos, `catalogo.js` resuelve las fichas y `album.js` presenta los ID obtenidos. | 08 · Desde Universo, `reglas.js` y `archivo.js` mantienen el modo local. [Cuenta opcional](minijuegos.md#guardado-opcional-de-cuenta) mediante `/api/coleccion` en `FATTORIA_DB`. |
| [Campañas T1](minijuegos.md#campañas-web-de-t1) → `/coleccion/?c=…` y `/patata/` | `/api/coleccion/canje` y `/api/coleccion/campanas` en `FATTORIA_DB`. `/api/metricas` acumula dos contadores opcionales de La Bottega. | 09 · Seis campañas en pausa. Mantener separadas las invitaciones, la validación anónima, la concesión de cuenta y la analítica. |
| `/fattoria/` y premios | `FATTORIA_DB` lleva granja, acciones, premios y auditoría. `DB` guarda la configuración y el token de reserva. | Mantener separados el álbum, las campañas y los QR. |
| `/#portal-asia` ↔ `https://asia.fornodijaume.com/#portal` | `asia/site/` es dueño del contenido y del progreso local en su origen. | Con bolsa, abrir otra pestaña. Nunca pasar pedido ni sesión. |

## Referencia móvil de 01

[Reproducción](../README.md#compatibilidad-de-la-web) con Node 24.24.0, Wrangler 3.114.17 y Chromium 149.0.7827.0. Tres cargas por ruta y revisión a 360 × 800. Bytes de cuerpos y peticiones por carga idénticos en ambas revisiones, cero errores. Tiempos locales de fin de carga en ms, sensibles al equipo.

| Ruta | Bytes | Peticiones | Base | Rama |
|---|---:|---:|---|---|
| `/` | 404638 | 41 | 327, 216, 206 | 224, 153, 156 |
| QR ficticio | 404719 | 42 | 215, 200, 224 | 172, 158, 145 |
| `/bottega/#quaderno` | 243871 | 16 | 94, 91, 93 | 70, 78, 90 |
| `/juegos/` | 230993 | 28 | 179, 139, 117 | 123, 130, 126 |

**Límites de 01.** D1 locales separadas y tres consultas de arranque con HTTP 200. Avisos, autenticación, fuentes externas y datos privados simulados. Sin simular la CDN de producción. En la base, Asia pide Google Fonts y su prueba sin red bloqueaba `/css2`. Se respondió con las fuentes locales en ambas revisiones. Wrangler 3 reduce la fecha de compatibilidad a 2025-07-18. En este entorno se acotó la detección de interfaces de Wrangler a localhost. Solo Chromium emulado.

## Comparación móvil de 02

Mismo entorno y límites de 01. Base de trabajo `98aca32`, sin cambios paralelos. Se probaron primero cinco recorridos en `/pizzas/` y después la portada a 360, 768 y 1440 px. Tres cargas de 360 × 800 por ruta, cero errores. La medición del QR cuenta ambos HTML y cronometra la navegación final. El salto de los QR antiguos cuesta 10 218 bytes y cuatro peticiones más en total. Cuaderno y Juegos conservan los bytes y peticiones de 01.

| Ruta | Bytes | Peticiones | Carga en ms |
|---|---:|---:|---|
| `/` antes → ahora | 404638 → 268915 | 41 → 33 | 158, 148, 172 → 182, 165, 173 |
| `/pizzas/` | 400717 | 44 | 213, 217, 208 |
| QR antes → ahora | 404719 → 414937 | 42 → 46 | 179, 145, 171 → 234, 238, 209 |

`visita.js` comparte sesión, ayuda y avisos. `puertas.js` importa los juegos al usarlos. La invitación válida sobrevive a un fallo de la intro. Sin ella se puede llenar la bolsa, pero la recogida queda bloqueada. Dos 410 simulados verifican los rechazos. Avisos y pedidos sin envío real. Se mantiene la restricción de `#caso-112` directo a vistas previas. Probados el horno local y `#caso-404`, sin publicar una vista previa.

## Comprobación de 03

Sin cambios desde el cierre de 02. La portada destaca masa directa y arroz para sushi. El índice de 3 989 bytes reúne tres fórmulas pendientes de confirmar y 22 platos de Asia. `REC-05` no indica tiempo. `REC-03` y `REC-04` siguen en ensayos. Los premios quedan fuera. [Regeneración y alta de otra cocina](bottega.md#añadir-una-cocina).

Mismo entorno y límites de 01. Tres cargas móviles por ruta sin errores. Portada de 268 915 a 274 396 bytes y de 33 a 34 peticiones. Cuaderno de 243 871 a 262 667 bytes y de 16 a 20 peticiones. El QR antiguo suma 899 bytes por el HTML inicial. Pizzas y Juegos mantienen bytes y peticiones. El regreso desde Asia se probó en Chromium con la segunda web local en 8263 y navegación entre orígenes.

## Comprobación de 04

Sin cambios paralelos desde 03. Taller y biografía en dos commits. `REC-02` recupera posición y foco desde cálculo y CAD. `#CAD-01/6-32-100` marca 38 y 70 mm. Se verificaron STL, OpenSCAD, PDF de una hoja A4 y JSON con foto ficticia. La prueba física del indicador y la validación de las fórmulas siguen pendientes. Cinco hitos con [fechas de Git y de producción contrastadas](officina.md#cómo-ha-crecido-il-forno). Para Asia se fecha el portal del Forno.

Mismos límites locales de 01. Revisión visual a 360, 768 y 1440 px, teclado y movimiento reducido. Tres cargas móviles por ruta sin errores. Portada de 274 396 a 274 651 bytes y Cuaderno de 262 667 a 268 976, sin peticiones adicionales. El QR antiguo suma 199 bytes de HTML.

## Comprobación de 05

La copia local faltaba. Se recuperó la punta de `fase-2-web` y se verificó el árbol de Git del cierre 04. Sin diferencias desde ese relevo. Pages sigue `main` y admite vistas previas de todas las ramas. Se mantiene la omisión de despliegue.

En [Universo](minijuegos.md#juegos-y-secretos) se probaron las 21 demos, filtros, regreso con foco, pausa, preferencia de sonido, selector de Patata, estantería, portal, las diez llaves y las acciones integradas de portada. Los dos casos conservan sus entradas y la fuga. Se reprodujo en la base un fallo de contexto de `fetch` al recuperar la cuenta en Chromium. `Passport` ya conserva ese contexto. Probado el cambio de perfil sin mezclar hallazgos.

[Las cuatro señales](minijuegos.md#señales-locales) son opcionales y locales. El ensayo del horno incluye HTML al abrir, al recoger y al intentar recuperar la partida. Se conservó la copia confirmada y se reintentó la lectura sin repetir el POST. Ninguna señal modifica el juego ni da derecho a un premio.

Comparación sobre 04 con Node 24.24.0, Wrangler 3.114.17 y Chromium 149.0.7827.0. Mismos límites locales de 01. D1 solo local, servicios simulados y datos ficticios. Asia en el puerto 8263. Revisión a 320, 360, 768 y 1440 px, teclado, ratón, tacto y movimiento reducido. Tres cargas móviles por ruta sin errores. Cuerpos descomprimidos y peticiones por carga.

| Ruta | Bytes en 04 | Bytes en 05 | Peticiones en 05 |
|---|---:|---:|---:|
| `/` | 274651 | 277436 | 34 |
| `/pizzas/` | 400717 | 403175 | 44 |
| QR ficticio | 416035 | 418688 | 46 |
| `/bottega/#quaderno` | 268976 | 268976 | 20 |
| `/juegos/` | 230993 | 232980 | 28 |
| `/universo/` | — | 175918 | 28 |

Las rutas anteriores conservan su número de peticiones. Se probó el Festival y el álbum con otro origen local. Quedan fuera la autenticación real, los dispositivos físicos y la CDN. En 06 construir La Collezione y verificar su recorrido antes de enlazarla. Mantener independientes las colecciones y el canje. Dejar los consumidores de señales para 07.

## Comprobación de 06

Punta local y remota coincidentes con el cierre 05, sin cambios pendientes ni diferencias desde el relevo. Se usó un árbol separado para la referencia. Pages seguía `main` y admitía vistas previas de todas las ramas. Mantener `[CF-Pages-Skip]`.

[La Collezione T1](minijuegos.md#la-collezione-t1) tiene 24 ID estables, cuatro familias de seis y 10 comunes, 6 raras, 5 épicas y 3 legendarias. Se comprobaron los 21 protagonistas de la sala, los tres SVG existentes, los destinos y el recuento con duplicados e ID ajenos. El acceso a PoliGato comprueba `cell` con el pasaporte y se retira al cambiar de perfil sin esa llave.

Node 24.24.0, Wrangler 3.114.17 y Chromium 149.0.7827.0. D1 solo local, Asia en 8263, datos ficticios y autenticación simulada. [Pruebas de catálogo](../tests/coleccion.test.mjs) con juegos, universo y sincronización antes de `node --test tests/*.test.mjs`. [Recorridos de navegador](../tests/web/coleccion.mjs) con 0/24, progreso parcial y 24/24 mediante sustitución local de la entrada. Se repasaron las 24 fichas con teclado y la vuelta desde una demo, el desplazamiento táctil, la carga diferida y la parada del brillo fuera de pantalla y con movimiento reducido. Revisados anchos de 320 a 1440 px, incluida una pantalla de 320 × 480. Sin dispositivos físicos, CDN ni sesiones reales.

La base pasó 60 de 61 pruebas de navegador en la primera ejecución. La prueba de enlaces de Sobre mí canceló una fuente al navegar y pasó al repetirla aislada. En una ejecución de 06 pasaron 67 de 68. En `tests/web/universo.mjs:74` se animó `ayer` al enfocar `radio` tras filtrar. Se reprodujo el mismo fallo intermitente en un árbol limpio de 05. No se modificaron la cartelera ni su prueba.

En el álbum se corrigieron el foco tras el salto al contenido, la animación al quedar visible solo el borde y el cierre tardío al recorrer fichas seguidas. Cinco repeticiones de las tres pruebas de foco pasaron con la versión final. Resultado final de 06 con Node 24, 44/44 afectadas, 139/139 en la suite y 68/68 en `npm run test:web`, incluidas las siete del álbum.

La entrada de `public/coleccion/entrada.js` sigue vacía. Sin persistencia, consumos de señales, sobres ni premios en 06. En 07 conectar la obtención de cromos por ID, verificar el recorrido completo y solo entonces enlazar desde `/universo/#colecciones`. Conservar la separación de cuentas, postales, Festival, pedidos y premios.

## Comprobación de 07

Recuperada `fase-2-web` desde el cierre 06, `db85a529`, sin cambios locales ni diferencias con el relevo. Se usó un árbol separado para la referencia. Pages seguía `main` y admitía vistas previas en todas las ramas. Mantener `[CF-Pages-Skip]`.

[La mesa de T1](minijuegos.md#sobres-forja-y-guardado) se abre desde `/universo/#colecciones`. El interruptor `public/coleccion/activacion.js` permite pausarla sin borrar datos. El motor reproduce los registros v1 con semilla, fecha y órdenes únicas. Solo hay guardado local, también para perfiles con sesión. Sin cambios en D1, cuentas remotas, premios o campañas.

- Node 24.24.0. Ejecutados `npm run prepare`, los tests `coleccion*`, `universo`, `juegos`, `accademia-sync`, `fattoria-v2`, `vicolo`, `accademia-aventura` y `caso-404`, y después `node --test tests/*.test.mjs`. Base 92/92 y 139/139. Etapa 07 con 100/100 y 147/147. Los 29 recorridos específicos de Colección y Universo pasaron. `npm run test:web` pasó de 68/68 a 74/74.
- Chromium 149.0.7827.0, teclado, tacto y movimiento reducido. Revisados 320 × 480, 360, 768 y escritorio. Doble gesto, recarga y dos pestañas con dos sobres. Reloj atrasado y medianoches de Madrid en ambos cambios de hora. Cuatro señales desde los juegos, perfiles aislados, pausa, copia manipulada, bloqueo del almacenamiento, saldo insuficiente, forja final y escena repetible. Se corrigieron la colisión del fragmento `#completo` y la cancelación de la animación al reducir movimiento.
- Tres cargas móviles por ruta sin errores. Universo pasó de 175 918 bytes y 28 peticiones a 176 806 y 29. Sin variación en portada, pizzas, QR, Cuaderno ni Juegos. Wrangler 3.114.17 con interfaces limitadas a localhost, compatibilidad efectiva de 2025-07-18, dos D1 locales y Asia en 8263. Datos ficticios y autenticación simulada. Sin dispositivos físicos, CDN ni sesiones reales.
- [Simulación](minijuegos.md#simulación-de-la-t1) con semilla 20261221 y 10 000 partidas en cada uno de seis escenarios, sin extras. Los lunes y jueves el tope de dos dio mediana de 50 días, P90 de 60 y 74,46 % a 56 días. El motor y el anexo de Python coinciden en medianas y P90. Usan generadores distintos.

En 08 partir de `reglas.js:reproducir` y del formato local de `archivo.js`. Conservar el modo invitado. Validar en servidor identidad, revisión, fecha e intenciones de cuenta. No aceptar saldos locales ni fusionar partidas sin elección. Comprobar el siguiente número libre en `FATTORIA_DB` y conservar `004_aventura.sql`.

## Comprobación de 08

Se recuperó la base de 07 en un árbol separado. `HEAD`, `origin/fase-2-web` y el relevo coincidían en `74c01208`, con el árbol limpio. Pages seguía `main` con vistas previas habilitadas para todas las ramas. Mantener `[CF-Pages-Skip]` y comprobar el SHA remoto antes de avanzar.

[La cuenta de T1](ARCHITECTURE.md#cuenta-de-la-collezione) es opcional por perfil y dispositivo. El invitado conserva su registro v1. «Consultar mi cuenta» permite comparar sin enviar la partida. «Unir a mi cuenta» guarda una copia previa y reproduce el registro acotado en el servidor. Una cuenta vacía puede adoptarlo una vez. En una existente solo se añaden cromos inéditos de procedencia local, con valor cosmético. «Mantener separada» conserva las dos partidas. [Recuperación y pausa](minijuegos.md#guardado-opcional-de-cuenta) con `nubeActiva` para la web y `COLECCION_NUBE=0` para el corte de API. Sin cambios en el acceso, la economía de 07 ni los canjes.

- Node 24.24.0 con `npm run prepare`. Primero `accademia-sync`, `coleccion*`, `fattoria-v2` y `universo`. Base 56/56 y etapa 08 con 67/67. Después `node --test tests/*.test.mjs`, de 147/147 a 158/158. Probados 401, 403, 409, 413, 429 y 503, JSON inválido, desconexión después de escribir, nueva lectura y reintento, doble gasto, perfiles, dos dispositivos, registro manipulado, importación repetida y vista previa obsoleta.
- [005_coleccion.sql](../migrations/005_coleccion.sql) añade `coleccion_partidas` y `coleccion_limites`. Dos enlaces independientes con SQLite en las pruebas y D1 local con Wrangler 3.114.17. Aplicada 005 dos veces en `FATTORIA_DB`. Verificada 004 intacta con partida anterior, `DB` sin tablas de colección y aperturas concurrentes con 200 y 409. Sin D1 remota. Límite de 60 peticiones por titular y minuto, 64 KiB y 1024 operaciones por importación.
- Chromium 149.0.7827.0 con tacto, teclado y movimiento reducido. Revisados 320 × 480, 360, 768 y 1280 px, preferencia por perfil, copia descargable, cancelación si falla IndexedDB, apertura tras confirmación, última tirada y pausa independiente. Al cargar el adaptador de señales ya queda disponible `guardarHito` para evitar descargas interrumpidas al salir de la celda. Dos pruebas pulsaban Intro antes de acabar la lectura. Ahora esperan el foco de la vista previa y de la copia validada. Comprobadas también la lectura lenta y la recuperación del mismo sobre tras 409 y 503 en dos contextos.
- `npm run test:web` en la base dio 72/74 en dos ejecuciones. Ambas detectaron peticiones canceladas en Rincones. El segundo fallo varió entre Anclajes y Miniatura activa. Las dos ejecuciones finales de 08 dieron 78/79 cada una. Pasaron los recorridos de Colección en ambas. En la primera falló Miniatura activa (ayer en lugar de radio, también en la base). En la segunda se cancelaron las peticiones de `tareas.svg` y `platos.svg` durante la navegación en Bottega. Al repetir solo esos recorridos, Bottega pasó 3/3 y Miniatura 2/3. Sin cambios en Bottega ni en el selector. Tres cargas de Universo sin errores, 176 909 bytes y 29 peticiones frente a 176 806 y 29 en la base.
- Wrangler en localhost con compatibilidad efectiva de 2025-07-18 y Asia en 8263. Datos ficticios y Supabase simulado, incluido el retorno PKCE por `/auth/callback/`. Sin proyecto de pruebas con plantilla y comprobación de código por correo disponibles. No se probó el código ni se envió correo. Sin dispositivos físicos ni despliegue.

En 09 revisar el contrato de códigos y el panel antes de introducir canjes. Comprobar de nuevo el número libre de migración (006 si sigue disponible). Mantener aisladas las reservas, la granja y la aventura. Nunca conceder canjes por un registro local.

## Comprobación de 09

Base recuperada del cierre de 08 en `2a53446f151c601564c616bd22601ca4e800b940`. `HEAD`, rama remota y relevo coincidían. Sin cambios locales ni diferencias desde el relevo. 006 era la siguiente migración libre. Pages seguía `main` con vistas previas para todas las ramas y omisión verificada del envío anterior.

- [Seis campañas web de T1](minijuegos.md#campañas-web-de-t1) en pausa por defecto. `proponer` solo lee `c` en el álbum. El extra se abre al confirmar y conserva los sobres diarios. `canjear` usa el motor de 07 y registra en un lote la partida y el resultado único de cuenta. `turno` limita cada destacado a una operación persistente por perfil local. Al importar, `reproducir` excluye los extras completos para que ninguna copia acredite un canje. No hay garantía anónima entre dispositivos. Sin cambios en QR ni en las invitaciones.
- [Panel y contadores](ARCHITECTURE.md#campañas-y-contadores) con vigencia, pausa, revisión, canjes confirmados y solicitudes anónimas válidas, incluidos reintentos. Métricas opcionales separadas con consentimiento y sin campos libres. Cuotas por minuto de 60 por cuenta compartidas con 08, 120 globales para canje local y 600 globales para medición. Los agregados indican actividad, no personas únicas.
- Node 24.24.0, `npm run prepare` y `npm run css`. Primero `events`, `juegos`, `coleccion*`, `panel-campanas`, `cuaderno`, `bottega`, `accademia-sync`, `fattoria-v2` y `universo`. Base 101/101, etapa 09 con 109/109. Después `node --test tests/*.test.mjs`, de 158/158 a 166/166. Incluye duplicados, dos campañas simultáneas, reversión al fallar la segunda escritura, pausa, inicio futuro, caducidad, sesión, origen, 409, 413, 429 y reintento tras perder la respuesta.
- [006](../migrations/006_campanas.sql) aplicada dos veces solo en `FATTORIA_DB` local con Wrangler 3.114.17 y compatibilidad efectiva de 2025-07-18. Supabase simulado en localhost. Dos POST simultáneos de cuenta devolvieron la misma tirada en revisión 1. Se comprobó directamente en D1 un canje, una solicitud anónima válida, una apertura y dos búsquedas sin resultados. Seis campañas en pausa al terminar y cero tablas nuevas en `DB`. [Cómo repetirlo](../README.md#campañas-de-prueba).
- Chromium 158.0.8127.0 local con Playwright, tacto, teclado y movimiento reducido. Revisados 320 × 480, 360, 768 y 1280 px. Dos pestañas del invitado obtuvieron dos validaciones y una sola entrega. Comprobados el panel con sesión local, la retirada del consentimiento y el regreso a Códigos QR. La base pasó 79/79. El primer recorrido de 09 dio 83/84 porque la prueba de teclado omitía el nuevo control. Se añadió el paso por «Código de campaña» y se comprobó el foco por separado. La repetición completa pasó 84/84, incluidos los cinco recorridos de campañas.
- Solo datos ficticios. Sin dispositivos físicos, cuenta externa real, D1 remota, fusión ni publicación. El entorno de ejecución requirió limitar la detección de interfaces de Wrangler a localhost. No se modifica el arranque del proyecto.

En 10 comparar con la punta de 09, repetir los recorridos y revisar las condiciones de salida. Conservar las campañas desactivadas y separar cualquier activación, migración remota o publicación de esta comprobación local.

## Comprobación de 10

`HEAD` y la rama remota coincidían en `c822a89109cb23a61abe080c62585b96826a7acb`, sin cambios desde 09 ni cambios locales. Se recuperaron árboles separados de 09 y de `main`. Este último coincidía con el SHA canónico de producción de Pages, `e8f9ca740c722a45ef190d191a17a6dabc09573f`. [Despliegues independientes y dictamen por módulo](salida-web.md#qué-se-comparó). Asia, calabozo y avisos sin cambios.

- Node 24.24.0, `npm run prepare` y `npm run css`. Focales y después `node --test tests/*.test.mjs`. `main` 90/90 y 123/123, 09 con 137/137 y 166/166, 10 con 140/140 y 169/169. Chromium local de 84/84 a 93/93. [Pruebas, límites e intermitencias](salida-web.md#cómo-repetir-las-pruebas).
- Corregidos el foco táctil de las miniaturas, la carga anticipada de estilos de la estantería y la falta de la hoja común de movimiento en el álbum. `noindex` permanente en retorno de cuenta y descripciones de las tres páginas legales. [Tres cargas en frío](salida-web.md#tres-cargas-en-frío) y análisis del umbral del 10 %. Repetir en dispositivos y CDN.
- [Ensayo de reversión](salida-web.md#bases-y-reversión) a la interfaz de `main` y vuelta en local con dos D1 persistentes. 005 y 006 aditivas en `FATTORIA_DB`. Se conservó incluso un avance guardado por el código anterior. Cero pedidos e invitaciones, seis campañas en pausa. Identidad ficticia. Sin SQL remoto.
- [Prueba de dos recetas](salida-web.md#dos-recetas-en-un-minuto) preparada sin participantes. [Seguimiento en D7, D30 y D56](salida-web.md#seguimiento) separado de la simulación. [Revisión pendiente del obrador, configuración y gestoría](salida-web.md#revisión-previa).

Siguiente paso para Jaime · revisar las condiciones de salida, completar las comprobaciones humanas y decidir si autoriza actuaciones remotas. Mantener separadas fusión, publicación, migración y activación de campañas. Si cambia un SHA, volver a comparar antes de actuar.

## Imágenes con secretos

La referencia de producción de Pages coincide con `origin/main` en `f95a4b047451693652aa91963b84bb59a68d9394`. La rama de trabajo partía de `1077988`. Se incorporaron los tres commits publicados por avance directo antes de probar los cambios.

- **Escaparate y Pizzas.** Al entrar en pantalla, el obrador vuelve a mostrar a Jaume con la masa, las manos y la pizza. El primer toque activa los efectos sobre el mismo SVG. Se probaron doble toque durante la carga, lanzamiento con acierto y caída, pizza servida, horno vacío, la brigada y regreso con Escape. También la gallina, el gato y el libro rojo, las seis parejas, el horno por turnos y los cuatro escondites de la piña. Se inspeccionaron los cuatro guardias del caso 404 y las tres rutas del 112 en local.
- **La Accademia.** En el prólogo, la etiqueta de una lección interceptaba parte de la llave. A 320 px se solapaban también dos pistas de los mundos 7 y 9 con los rótulos superiores. Tras el ajuste, un barrido con `elementFromPoint` sobre el círculo táctil del secreto, el centro de las lecciones y las postales de los 51 mapas, a 320, 360, 600, 680, 681, 768, 1024 y 1440 px, dio 408 combinaciones sin interferencias en los puntos muestreados. [La prueba permanente](../tests/web/rincones.mjs) cubre los once objetos, el foco y el cambio de ancho.
- **Juegos y secretos.** Se corrigieron el encuadre del molino y las flechas de los enlaces externos. Revisión visual del llavero completo a 320 px. En 96 SVG locales de los módulos revisados se comprobó la sintaxis XML, los identificadores y las referencias internas.
- **Pruebas.** Node 24.24.0, `npm run prepare` y `npm run css`. Focales 69/69. La suite `node --test tests/*.test.mjs` pasó 169/169 en la base publicada y en la rama. `npm run test:web` pasó 101/101, incluidas las siete pruebas nuevas. En tres cargas móviles limpias de portada se mantuvieron las 34 peticiones iniciales.
- **Límites.** Chromium 158 local, tacto emulado, teclado y ambas preferencias de movimiento. Se simuló un fallo de descarga de la ilustración. Quedan visibles la pizza y la masa, con aviso de recarga al intentar jugar. Falta contraste en móviles físicos, Safari y Firefox. Sin pedidos, datos reales, cambios en D1 ni publicación.

## Edición 01 · Diez mesas, tres cocinas

El Cuaderno reúne 55 entradas. Las 30 nuevas tienen enlaces permanentes, cantidades, pasos y tiempos orientativos. Los diez anfitriones de [estas mesas](paquetes.md) completan el catálogo de 34 cromos. En pizzas, el acabado se limita a la vista de invitación, la carta y el recorrido de reserva. No cambian precios, permisos, canjes ni fechas.

Con Node 24.24, 73 pruebas focales y 173 de 173 en la suite frente a 169 de 169 de referencia. Recorrido completo en Chromium local de 102 de 102 y, tras los ajustes, pases focales de 20 de 20 y 5 de 5, incluido el caso adicional de migración en IndexedDB. Revisadas capturas a 320, 360, 768 y 1440 px, teclado, foco y movimiento reducido. Se corrigieron los filtros partidos en móvil y la coincidencia entre un ID y los minutos de otra receta. La medición solo guarda agregados consentidos. Datos ficticios, sin pedidos ni D1 remota.

La simulación diaria pasa de 28 a 38 días de mediana para completar T1. Conservar los lectores v2 y el reparto clásico tras una reversión de interfaz. No hay SQL nuevo. Pendientes la elaboración en cocina, dispositivos reales y autorización de salida. Comprobar el SHA de producción y las rutas de edición tras esa futura salida.

## Cierres

| Etapa | Estado | SHA de entrada | Símbolos | Pruebas | Fallos heredados | Próximo paso |
|---|---|---|---|---|---|---|
| 01 · Base | Cerrada | `e8f9ca740c722a45ef190d191a17a6dabc09573f` | `montarCabecera`, `accesos`, `visita` | Node afectadas 88→89, suite 123→124. Web 12→17, todas verdes. Cabecera 360/768/1440, teclado, tacto y movimiento reducido. | Ninguno en la suite. Límites arriba. | 02 · extraer pizzas y probar continuidad antes de activar la portada. |
| 02 · Pizzas | Cerrada | `98aca32dc72941e98ede66043c080375916d284b` | `continuarEnPizzas`, `validateInviteCode`, `submitOrder`, `iniciarRecogida`, `trasAviso` | `npm run css`, Node afectadas 83→83, suite 124→124, web 17→26. QR, reintento, gestión, evento, cuenta, Asia, pistas, teclado y movimiento reducido. | Ninguno. Límites arriba. | 03 · Cuaderno, conservando alias, fichas y estantería. |
| 03 · Cuaderno | Cerrada | `3a5aeaab463c7c0eea90fa707a02fb248eb46714` | `generar`, `findRecipes`, `mountCookbook`, `route` | `npm run prepare` y `css`. Node afectadas 25→28, suite 124→127, web 26→32. Sushi, 48 h, sin tiempo, alias, Atrás, foco, teclado y movimiento reducido a 360/768/1440. | Ninguno. Límites arriba. | 04 · Taller y biografía, conservando laboratorio, herramientas y enlaces CAD. |
| 04 · Taller y biografía | Cerrada | `da7c1fdde7eeffab0dd52dbdc03d9e018378a139` | `taller`, `elegirEnsayo`, `route`, `configure`, `story`, `hitos` | `npm run prepare` y `npm run css`. Node afectadas 16→20, suite 127→131, web 32→44. Atrás, mediciones, exportación, búsqueda, hitos e importaciones lentas. | Ninguno. Límites arriba. | 05 · Universo, conservar puertas, enlaces y visibilidad según progreso. |
| 05 · Universo | Cerrada | `e4faffaa950ac4a7f6579d52b98cf19e7675fd2b` | `abrir`, `galeria`, `montarRincones`, `Passport`, `leerRespuesta`, `forno:senal` | `npm run prepare` y `npm run css`. Node afectadas 108→111, suite 131→134, web 44→61. Recorridos y límites arriba. | Ninguno en la suite. Corregida la llamada a `fetch` de la base. | 06 · Álbum, sin activar La Collezione hasta que funcione. |
| 06 · Álbum | Cerrada | `695c1a8567b112808f934810ce4d1d9bce86561f` | `familias`, `progreso`, `catalogo`, `destino`, `montarAlbum`, `expositor` | Node afectadas 39→44, suite 134→139, web 61→68. Límites arriba. | Intermitencias de Sobre mí y de la miniatura de Universo observadas en la base. Detalle arriba. | 07 · Economía y obtención por ID antes de activar el enlace público. |
| 07 · Economía | Cerrada | `db85a529a8de463e3b0628b2eca30a530095c8c8` | `activa`, `aplicar`, `reproducir`, `turno`, `guardarHito`, `revelar`, `celebrar` | Node afectadas 92→100, suite 139→147, web 68→74. Simulación y límites arriba. | Ninguno en las ejecuciones finales. | 08 · Guardado opcional de cuenta y recuperación con confirmación. |
| 08 · Cuenta | Cerrada | `74c0120824febd8e21f1b6850f60739a7297deb4` | `PanelCuenta`, `CuentaT1`, `respaldar`, `confirmarHitos`, `coleccion.js:onRequest`, `005_coleccion.sql` | Node afectadas 56→67, suite 147→158. Web 72/74 → 78/79. | Rincones y dos fallos intermitentes en la base. Detalle arriba. | 09 · Códigos. |
| 09 · Códigos | Cerrada | `2a53446f151c601564c616bd22601ca4e800b940` | `proponer`, `canjear`, `reproducir`, `ficha`, `medir`, `006_campanas.sql` | Node afectadas 101→109, suite 158→166. Web 79→84, todas verdes al cierre. | Ninguno en la base. Límites arriba. | 10 · Salida. |
| 10 · Salida | Ensayo local cerrado | `c822a89109cb23a61abe080c62585b96826a7acb` | `cargarSala`, `galeria`, `movimiento.css`, `simular-coleccion.mjs` | Node 137→140 y 166→169. Web 84→93. | Foco táctil reproducido y corregido. Vigilar transiciones y tiempos. | [Validaciones y autorización de Jaime](salida-web.md#guía-de-salida). |
| Tras la salida · Imágenes con secretos | Verificado en local | `f95a4b047451693652aa91963b84bb59a68d9394` | `amasar`, `posar`, `tocar`, `map`, `clues` | Node 169/169, navegador 101/101 y [barrido de mapas](#imágenes-con-secretos). | Sin fallos pendientes en las suites. | Comprobar en móvil físico y esperar autorización de Jaime para publicar. |
| Tras la salida · Edición 01 | Preparada en rama | `475163685c641474304ffc3aad52847b7e2d7a23` | `generar`, `vista`, `prefijo`, `reproducir`, `invitacion.css` | Node 173/173, Chromium 102/102 y focales 20/20 y 5/5 | Ninguno detectado | Validación culinaria y móvil real antes de publicar con autorización |
