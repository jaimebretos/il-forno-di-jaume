# Arquitectura de Il Forno di Jaume

[Mapa por módulo](../AGENTS.md) · [API](#api) · [Identidad](#identidad) · [D1](#d1) · [Flujos](#flujos) · [Workers](#workers) · [Alertas](#alertas-y-deuda-técnica)

## Recorrido de una petición

1. [wrangler.toml](../wrangler.toml) publica `public/` en Cloudflare Pages. `/` abre [public/index.html](../public/index.html). Las páginas de cada espacio cargan sus propios JS y CSS. Un fragmento como `/bottega/#REC-01` se resuelve en el navegador.
2. Una petición a `/api/*` pasa por [functions/api/_middleware.js](../functions/api/_middleware.js). Comprueba dominio, origen y cuerpo según el método, llama a `next()`, convierte excepciones imprevistas en 500 y añade cabeceras a la respuesta. Los estáticos usan [public/_headers](../public/_headers).
3. El manejador valida permisos y datos. Puede consultar Supabase Auth, leer o escribir D1 y, en pedidos, intentar un aviso por WhatsApp. Devuelve JSON. El cliente debe comprobar el estado HTTP.
4. La granja puede dejar avisos en D1 para un Worker programado. El calabozo atiende otro dominio. Ninguno de los dos Workers forma parte de la cadena síncrona de `next()`.

| Punto de entrada del navegador | Código que une las piezas | Destino |
|---|---|---|
| [Cabecera compartida](INTEGRATION_GUIDE.md#cabecera-compartida) | `public/navegacion/cabecera.js` → `montarCabecera` | [Rutas actuales y transición](fase-2-web.md). Solo enlaces, sin lecturas de cuenta, API ni almacenamiento. |
| Portada `/` | `public/index.html` → `continuarEnPizzas`, `navegacion/inicio.css`, `rincones/puertas.js` | Cuaderno, pistas públicas y acceso a la cuenta |
| [Ediciones](paquetes.md) `/bottega/#quaderno/mesas-01` y `#quaderno/M01-NN` | `public/ediciones/` → `scripts/cuaderno.mjs` y `public/bottega/edicion.js` | Fichas locales y enlaces desde T1. Sin API nueva, cookies ni persistencia adicional. |
| [Páginas públicas](bottega.md#páginas-públicas) `/recetas/`, `/recetas/<nombre>/` y `/calculadora/` | `scripts/paginas.mjs` | Estáticas, sin API ni cookies. `404.html` devuelve 404 real en direcciones desconocidas. |
| [Cuaderno de recetas](bottega.md#cuaderno-de-recetas) `/bottega/#quaderno` | `public/bottega/app.js:route` → `cuaderno.js:mountCookbook` y `indexer.js:findRecipes` | `scripts/cuaderno.mjs` genera metadatos de lectura pública. La Bottega sirve `#REC-xx` y Asia sirve `/#receta/<id>`. Filtros en la entrada del historial, sin API ni tablas. |
| [Taller](bottega.md#taller-por-tareas) `/bottega/#taller` | `app.js:route` → `taller.js`. `#ensayos/medir` abre el selector. `#<id>/medir` abre `ensayo.js:notebook` | El navegador conserva registros y fotos por ensayo, el historial guarda la lectura y `#CAD-01/…` solo contiene tres medidas. Sin API ni tablas. |
| [Sobre mí](officina.md#04--la-historia-de-jaume) `/sobre-mi/` y `/bottega/#ingegnere` | `sobre-mi/pagina.js` y `bottega/app.js` → `ingegnere.js:story` | `sobre-mi/relato.js` mantiene la carta, cuatro etapas y cinco hitos. Sin API ni almacenamiento. `/historia/` sigue siendo el proceso de la pizza. |
| Pizzas y recogida `/pizzas/` | `public/portada.js`, `loadMenuSettings`, `submitOrder`, `public/recoger/pedido.js` | Carta, códigos, fechas, pedidos y gestión |
| Panel `/patata/` | `public/patata/panel.js`, `editor.js`, `events.js`, `fattoria-admin.js` | Sesión del panel y operaciones administrativas |
| Invitación `/evento/` | `public/evento/index.html` y `card.js` | `/api/events` |
| [Juegos y secretos](minijuegos.md#juegos-y-secretos) `/universo/` | `public/universo/menu.js:abrir`, `juegos/cartelera.js:galeria` y `rincones/secretos.js:montarRincones` | Reutiliza el catálogo y el pasaporte. Asia guarda su colección en su origen. |
| [La Collezione T1](minijuegos.md#la-collezione-t1) `/coleccion/` | `/universo/#colecciones` → `public/coleccion/entrada.js`, `mesa.js`, `album.js` y [motor local](minijuegos.md#sobres-forja-y-guardado) | `archivo.js` separa perfiles por temporada en IndexedDB. `reglas.js` reproduce la partida. Sesión existente para seleccionar perfil y pasaporte para la llave de la celda. [Cuenta opcional](#cuenta-de-la-collezione) con `cuenta.js`, `nube.js` y `/api/coleccion`. |
| Granja `/fattoria/` | `public/fattoria/app.js`, `game-rules.js`, `economy.js` | `/api/fattoria/*` |
| Aventura y puertas de la portada | `public/bottega/accademia.js`, `public/rincones/secretos.js`, `public/pasaporte.js`, `public/viaje.js` | Almacenamiento local y `/api/aventura` con cuenta |
| Asia `/#festival` y `/farol` | `asia/site/festival.js`, `farol.html`, `farol.js` | Worker estático `forno-asia`; progreso local independiente |

## API

20 rutas, 37 combinaciones explícitas de ruta y método. Cada ruta enlaza a su manejador en `functions/api/`. Los archivos auxiliares con prefijo `_` se importan internamente. El inventario recoge los métodos de aplicación, sin inferir otros verbos del servidor HTTP.

- **Panel** requiere `isAdminAuthorized`. **Cuenta** requiere Bearer de Supabase verificado por `account`. **Granja** permite cuenta o el modo invitado descrito en [identidad](#identidad).
- **Origen estricto** exige que `Origin` exista y coincida con `new URL(request.url).origin`. Las demás escrituras siguen sujetas al [control común](CONVENTIONS_AND_SECURITY.md#peticiones-y-cabeceras).
- Los códigos, tokens y tickets dan acceso a operaciones concretas. Evita copiarlos en informes o trazas.

### Acceso, carta y reservas

| Ruta | Método | Acceso | Operación |
|---|---|---|---|
| [`/api/auth/config`](../functions/api/auth/config.js) | GET | Público | URL, clave publicable y proveedores disponibles, o `{}` si la configuración es inválida. |
| [`/api/admin/verify`](../functions/api/admin/verify.js) | POST | Clave Bearer del panel o sesión de panel | Con clave abre sesión. Con cookie y cabecera comprueba la vigente. Devuelve la URL y disponibilidad de WhatsApp. |
| [`/api/admin/verify`](../functions/api/admin/verify.js) | DELETE | `X-Forno-Panel: 1` | Cierra la sesión de la cookie si existe y la caduca. |
| [`/api/menu-settings`](../functions/api/menu-settings.js) | GET | Público | Inicializa ajustes y revisión de precios. Devuelve ingredientes, destacadas, permiso de personalización y estado de los precios. |
| [`/api/menu-settings`](../functions/api/menu-settings.js) | PUT | Panel | Valida y guarda los ajustes de carta suministrados. |
| [`/api/tokens`](../functions/api/tokens.js) | GET | Público con `?code=` no vacío. Panel sin código | Valida estado, límite y descuento. Puede crear una invitación a partir de un premio. El listado devuelve hasta 200 y admite buscar por código exacto con `?buscar=`. Devuelve la modalidad resuelta y solo para una carta sellada activa el nombre opcional `guest_name`. |
| [`/api/tokens`](../functions/api/tokens.js) | POST | Panel | Genera de 1 a 50 códigos. Guarda en el mismo lote el descuento, `game_mode` (por defecto `vicolo`) y, para `sellada`, `guest_name` opcional de hasta 160 caracteres. |
| [`/api/tokens`](../functions/api/tokens.js) | PATCH | Panel | Revoca o reactiva según pedido asociado, o guarda la intro de un código activo. Los premios `FJ-` no se reactivan. |
| [`/api/dates`](../functions/api/dates.js) | GET | Público. Panel con `?all=1` | Fechas dentro de plazo con cupos y `cutoff_at` (instante ISO en UTC). El panel recibe el listado completo y `slots_json` original. |
| [`/api/dates`](../functions/api/dates.js) | POST | Panel | Crea o actualiza el día por `service_date` con cupo, antelación y franjas que empiezan por una hora local válida. |
| [`/api/dates`](../functions/api/dates.js) | PATCH | Panel | Cambia `is_open` o `max_pizzas` por `id`. |
| [`/api/dates`](../functions/api/dates.js) | DELETE | Panel | Elimina por `?id=` solo con `booked_pizzas=0`. |
| [`/api/order`](../functions/api/order.js) | GET | Panel | Lista hasta 250 pedidos por fecha, franja y creación. |
| [`/api/order`](../functions/api/order.js) | POST | `token_code` activo, cuenta opcional | Recalcula la cesta y valida consentimiento, plazo y cupos. Consume código, registra pedido e intenta avisar. Devuelve `status: "pending"` junto al identificador, código, día, franja, cantidad y precio. |
| [`/api/order`](../functions/api/order.js) | PATCH | Panel | `validate`, `deliver` o `cancel`. En cancelación admite `reactivate_token`. |
| [`/api/order-manage`](../functions/api/order-manage.js) | GET | `id` y `token` en la consulta | Devuelve el pedido asociado y las opciones de franja. |
| [`/api/order-manage`](../functions/api/order-manage.js) | PATCH | `id` y `token` en JSON | `change_slot` con `new_slot` o `cancel` dentro del plazo. |
| [`/api/events`](../functions/api/events.js) | GET | Panel | Lista eventos con sus invitaciones. |
| [`/api/events`](../functions/api/events.js) | POST | Panel para `save`, `issue`, `game` y `revoke`. Invitado con `id` y `ticket` para `view` y `confirm` | Edita con revisión, emite o revoca una plaza y asigna la intro del evento o la de un QR pendiente. El invitado solo recibe su vista y confirma fecha y hora. |
| [`/api/analytics`](../functions/api/analytics.js) | POST | Público, consentimiento gestionado en portada | Admite `view_pizzas`, `add_ingredient`, `open_order` y `submit_reservation`. Intenta registrar el paso. |

### Aventura, colección y granja

| Ruta | Método | Acceso | Operación |
|---|---|---|---|
| [`/api/aventura`](../functions/api/aventura.js) | GET | Cuenta | Lee `revision` y `state`. Sin fila devuelve una partida inicial con revisión 0. |
| [`/api/aventura`](../functions/api/aventura.js) | PUT | Cuenta y origen estricto | Normaliza estado v2 y combina progreso. Devuelve estado vigente y 409 si hay conflicto. |
| [`/api/coleccion`](../functions/api/coleccion.js) | GET | Cuenta | Devuelve la revisión de T1 y el estado visible. Sin partida devuelve revisión 0 y estado nulo. |
| [`/api/coleccion`](../functions/api/coleccion.js) | POST | Cuenta y origen estricto | Intención con revisión. Importación validada o jugada confirmada por servidor. 409 si ha cambiado la revisión. |
| [`/api/coleccion/canje`](../functions/api/coleccion/canje.js) | POST | Origen estricto, cuenta o local explícito | Valida la campaña de T1. En cuenta confirma el sobre y guarda su resultado. En local cuenta la solicitud válida. |
| [`/api/coleccion/campanas`](../functions/api/coleccion/campanas.js) | GET, PATCH | Panel | Vigencia, pausa y totales. Escritura condicionada por revisión. |
| [`/api/metricas`](../functions/api/metricas.js) | POST | Origen estricto y consentimiento declarado | Acumula aperturas de receta y búsquedas sin resultados en dos filas de `FATTORIA_DB`. |
| [`/api/fattoria/game`](../functions/api/fattoria/game.js) | GET | Granja | Abre o crea la granja, emite cookie de invitado si procede y devuelve estado, configuración, revisión y tiempos. |
| [`/api/fattoria/game`](../functions/api/fattoria/game.js) | POST | Granja y origen estricto | Aplica una acción por `kind`, `id` UUID y `revision`. Invitado con cookie existente. |
| [`/api/fattoria/action`](../functions/api/fattoria/action.js) | POST | Igual que POST de `game` | El cliente envía aquí sus acciones. Delega en `game.js`. |
| [`/api/fattoria/claim-guest`](../functions/api/fattoria/claim-guest.js) | POST | Cuenta, cookie de invitado y origen estricto | Solo `{"welcome":true}`. Concede una bienvenida única si el invitado reúne las condiciones y la cuenta carece de progreso. |
| [`/api/fattoria/orders`](../functions/api/fattoria/orders.js) | GET | Cuenta con correo confirmado | Hasta 50 pedidos de `DB` por correo verificado, con datos resumidos. |
| [`/api/fattoria/settings`](../functions/api/fattoria/settings.js) | GET | Público | Resuelve economía y configuración guardada en `DB`. |
| [`/api/fattoria/settings`](../functions/api/fattoria/settings.js) | PUT | Panel | Valida y guarda `fattoria_config`. |
| [`/api/fattoria/prizes`](../functions/api/fattoria/prizes.js) | GET | Panel | Premios, recuento activo, datos de dispositivo y auditoría reciente. |
| [`/api/fattoria/prizes`](../functions/api/fattoria/prizes.js) | POST | Panel y origen estricto | Canje `PIZZA-` o conciliación de `FJ-` con un pedido ya registrado. |

## Identidad

| Contexto | Cómo se obtiene | Comprobación y alcance |
|---|---|---|
| Cuenta | [public/auth-client.js](../public/auth-client.js) expone `window.ifjAuthReady`, consulta `/api/auth/config` y carga Supabase JS v2 desde jsDelivr si hace falta. | [fattoria/_session.js](../functions/api/fattoria/_session.js) envía el Bearer a `/auth/v1/user` con `apikey`. Verifica UUID y deriva `user:<id>`, correo normalizado y confirmación. |
| Invitado de granja | `?modo=juego`, o `FATTORIA_GUEST=preview` en `*.pages.dev`. Al abrir el juego sin Bearer, GET puede emitir `__Host-fattoria` por 30 días. | `guestOwner` extrae `guest:<uuid>` de la cookie Secure, HttpOnly, SameSite=Lax. El POST requiere conservarla y seguir en modo invitado. Si se aporta Authorization, se valida la cuenta. |
| Invitado de pedido | Código activo para reservar. El enlace posterior usa `/?manage=…&token=…`. | `order-manage.js` exige la pareja correcta de ID y código. Verificar una cuenta es opcional al pedir y obligatorio para consultar su historial. |
| Invitado de evento | `/evento/#<id>.<ticket>`. El cliente extrae el fragmento. | `events.js` verifica en POST el ticket dentro del evento. Usa hora de Madrid, cupo y revisión propios. |
| Panel | `/patata/` carga [panel.js](../public/patata/panel.js). `apiHeaders` y `/api/admin/verify` gestionan el acceso. | [_admin.js](../functions/api/_admin.js) valida el secreto o la sesión de panel. Una cuenta de Supabase no concede este permiso. |

### Entrada de una cuenta

1. [auth/config.js](../functions/api/auth/config.js) exige `SUPABASE_URL` HTTPS y `SUPABASE_ANON_KEY` publicable o de rol `anon`. Consulta `/auth/v1/settings` para Google, Apple y correo. Si falla esta consulta aún se puede restaurar una sesión.
2. En ambas páginas, `initAuth` de [visita.js](../public/navegacion/visita.js) usa el cliente con PKCE y `detectSessionInUrl: false`. Se inicia OAuth con `signInWithOAuth` o correo con `signInWithOtp`.
3. [public/auth/callback/index.html](../public/auth/callback/index.html) recoge `code`, limpia la URL con `history.replaceState`, usa `exchangeCodeForSession` y vuelve a `/` si hay éxito. Autoriza en Supabase el retorno `/auth/callback/` del entorno correspondiente.
4. El cliente pasa el token de acceso a la API. `account` devuelve un error de sesión si la identidad no es válida (401) o no puede verificarse por configuración o red (503). `SUPABASE_JWT_SECRET` figura en un comentario de Wrangler. La comprobación activa es remota.

**Dónde configurar el acceso** — Los campos Supabase vacíos y el comentario de `public/config.js` son anteriores al flujo de `/api/auth/config`. La configuración efectiva procede de `env` en Pages. [La Fattoria](../public/fattoria/index.html) omite el SDK al abrir `?modo=juego` y lo carga antes de importar `/auth-client.js` en los demás casos.

### Cuenta de La Collezione

El contrato T1 v2 lee `coleccion_partidas.partida` v1 y v2. La partida de cuenta contiene el estado, por lo que leer conserva ID, harina y emblema sin repetir sorteos. La respuesta anuncia v2 y la próxima escritura aceptada guarda v2. Las copias locales sí se reproducen por operaciones según [ADR-015](DECISIONS.md#adr-015--ampliar-t1-sin-repetir-sorteos). Se mantienen las revisiones condicionales y los canjes separados. No cambia el esquema D1.

[El endpoint](../functions/api/coleccion.js) deriva `owner` de `account` de Supabase. Solo admite T1, sin parámetros de consulta. Verifica `Origin` en POST y cuando se incluye en GET, y comprueba `Sec-Fetch-Site` si se envía. Todas las respuestas son `private, no-store`. Limita la suma de lecturas y escrituras a 60 por minuto fijo y titular mediante una escritura condicional. Al agotar la ventana responde 429 con `Retry-After`.

- **GET** devuelve `temporada`, `version`, `revision`, `estado`, `locales` y `aceptado`. Proyecta el día de Madrid usando el reloj del servidor. La consulta consume cuota sin crear ni modificar una partida. La semilla y las garantías permanecen en servidor.
- **POST** acepta JSON de hasta 64 KiB con `temporada`, `revision` e `id`. Solo `adoptar` y `unir` requieren además `registro`. La API reproduce de 1 a 1024 operaciones v1 o v2 de invitado o del mismo perfil local con [las reglas de 07](../public/coleccion/reglas.js). Rechaza fechas futuras, totales declarados, órdenes desconocidas y registros incoherentes.
- `iniciar` crea la partida de cuenta. `adoptar` requiere revisión cero y fila ausente. Usa el estado reconstruido y renueva la semilla para las tiradas futuras. `unir` requiere una partida existente, incorpora solo ID de cromos ausentes, marca los hitos ya usados en la copia para impedir su repetición y comprueba el emblema. El saldo, los contadores y el calendario de cuenta se conservan. Se registra la procedencia local, exclusivamente cosmética. No se importan canjes.
- `sobre:N`, `forja:S1-NN` y `hito:tipo` identifican intenciones estables. El ordinal, los ID poseídos y los hitos procesados impiden repetir el gasto. Una operación ya aplicada con revisión al día devuelve `aceptado=false`. Cada cambio se confirma con un único `INSERT OR IGNORE` o `UPDATE` condicionado por titular, temporada y revisión, con parámetros ligados. Si la revisión es obsoleta o se pierde la carrera, la API devuelve 409 y el estado actual.
- [CuentaT1](../public/coleccion/nube.js) hace GET tras un 409 y conserva la misma intención hasta tres intentos de escritura en total. La unión exige una nueva confirmación si cambia la revisión. Al perder la conexión, comprueba el estado antes de seguir y recupera las últimas tres cartas con «Ver último sobre».

**Preparación y recuperación** — Aplicar [005](../migrations/005_coleccion.sql) en `FATTORIA_DB` tras 004 siguiendo el [arranque local](../README.md#arranque-local). Comprobar las dos tablas, la conservación de `aventura_partidas` y el aislamiento de `DB` antes de activar la nube. No hay creación automática. Si falta el esquema o se fija `COLECCION_NUBE=0`, la API responde 503. Para revertir, [pausar solo la nube](minijuegos.md#guardado-opcional-de-cuenta), conservar las filas y usar las partidas locales. Ante una pérdida de datos remotos recuperar la base desde su respaldo, verificar titular, versión y revisión antes de reactivar. Las copias del dispositivo restauran el perfil local y solo admiten importación por el flujo validado.

### Campañas y contadores

[006](../migrations/006_campanas.sql) sigue a 005 en `FATTORIA_DB`. Repetirla conserva fechas, estado y totales. Las rutas comparten [origen, lectura acotada y límites](../functions/api/coleccion/_comun.js). Sin parámetros de consulta. GET de administración valida el origen cuando se incluye. Las escrituras exigen el origen exacto y JSON. Se rechazan campos adicionales.

- **Canje**. Hasta 1024 bytes con `{"temporada":"T1","modo":"cuenta","codigo":"CASO01"}`. El código canónico debe pertenecer a las seis campañas. La cuenta se deriva del Bearer con `account` y comparte las 60 operaciones por minuto de T1. Primero se busca el resultado previo del titular. Si existe, se devuelve el `sobre` original con su ordinal y sus tres cartas junto al estado actual, incluso después de la pausa. En un canje nuevo se abre un sobre extra usando el motor de 07. Un solo `batch` condiciona la partida a la revisión, ausencia de canje y vigencia, y registra el resultado si `changes()=1`. La clave primaria protege de repeticiones y un fallo revierte ambas escrituras. Tras un conflicto se vuelve a leer hasta tres intentos en total. Si persiste se responde 409. Confirmar otra vez el mismo código recupera el resultado.
- **Modo local**. `"modo":"local"` exige omitir Authorization. El reloj del servidor decide `inicio ≤ ahora < fin`. Un único UPDATE devuelve el destacado y suma una solicitud válida. La ventana global es de 120 intentos por minuto. Se cuentan también las validaciones repetidas. La unicidad es local por perfil y depende de IndexedDB. [El registro local](minijuegos.md#campañas-web-de-t1) no acredita un canje de cuenta.
- **Panel**. Se exige `X-Forno-Panel: 1` e `isAdminAuthorized` en los dos métodos. GET devuelve hora del servidor, campañas y conteos agregados sin titulares. PATCH admite hasta 1024 bytes con `temporada`, `codigo`, `revision`, `activa` booleana, `inicio` y `fin` en milisegundos UTC, ambos nulos solo si está en pausa. La revisión de edición no cambia al contar solicitudes. Si hay conflicto, 409 y nueva lectura. Para suspender todas las concesiones, pausar las seis filas desde el panel. No eliminar datos ni migraciones.
- **Analítica opcional**. Hasta 128 bytes con `consentimiento:true` y `evento` limitado a `receta_abierta` o `sin_resultados`. El [cliente](bottega.md#medición-opcional) comprueba el permiso local. Se omiten cookies, referente, sesión, URL y texto. Límite global independiente de 600 por minuto. Solo se confirma si el incremento afecta una fila. Los totales son indicativos, el servidor no puede verificar el consentimiento del navegador por sí solo. No se usa el embudo de pedidos.
- **Errores**. 400 por formato incorrecto, 401 por falta de autorización, 403 por origen, 410 por campaña fuera de plazo o pausada, 413 por tamaño y 429 con `Retry-After` al agotar una ventana. Si falta el esquema o falla D1 se devuelve 503. [Pruebas reproducibles](../README.md#campañas-de-prueba).

### Sesión del obrador

- El panel presenta `ADMIN_SECRET` como Bearer al entrar. La validación por Bearer sigue admitida para clientes administrativos anteriores. Se limita a ocho intentos por origen y minuto mediante HMAC de la IP y contador en D1. Un acierto borra el contador.
- `openSession` genera un identificador opaco. La cookie `__Host-ifj-panel` dura dos horas, con `Path=/`, Secure, HttpOnly y SameSite=Strict. D1 guarda su HMAC como parte de la clave y la caducidad como valor.
- En la vía de sesión, cada operación requiere la cookie y `X-Forno-Panel: 1`. `closeSession` borra el registro y caduca la cookie. Rotar `ADMIN_SECRET` invalida las sesiones existentes.

## D1

La [guía de salida](salida-web.md#bases-y-reversión) recoge el orden aditivo, el ensayo con el código anterior y los cambios de filas observados en local. [La prueba](../tests/salida.test.mjs) comprueba que las escrituras de T1 y de los contadores permanecen fuera de las reservas.

Los nombres de enlace son los que recibe `env` en Pages. El nombre físico varía por entorno según [wrangler.toml](../wrangler.toml).

| Enlace | Producción | `env.preview` | Fuente del esquema |
|---|---|---|---|
| `DB` | `il-forno-db` | `il-forno-fattoria-preview` | [schema.sql](../schema.sql) y creación de `app_settings` en [menu-settings.js](../functions/api/menu-settings.js) |
| `FATTORIA_DB` | `il-forno-fattoria-production` | `il-forno-fattoria-preview` | [002_la_fattoria.sql](../migrations/002_la_fattoria.sql), [003_la_fattoria_phase2.sql](../migrations/003_la_fattoria_phase2.sql), [004_aventura.sql](../migrations/004_aventura.sql), [005_coleccion.sql](../migrations/005_coleccion.sql), [006_campanas.sql](../migrations/006_campanas.sql) |

| Enlace y fuente | Tabla | Clave y columnas relevantes | Invariante |
|---|---|---|---|
| `DB` · esquema | `available_dates` | `id`, `service_date` única, `max_pizzas`, `booked_pizzas`, `cutoff_hours`, `slots_json`, `is_open`, `notes` | Cupo diario almacenado. La ocupación por franja se calcula desde pedidos sin cancelar. |
| `DB` · esquema | `invite_tokens` | `code` PK, `status`, `max_pizzas_allowed`, `label`, `used_at`, `used_by_email`, `order_id` | `active`, `used` o `revoked`. El código se consume condicionalmente. |
| `DB` · esquema | `orders` | `id` PK, `token_code` → `invite_tokens.code`, `user_email`, `user_name`, `user_phone`, `service_date`, `pickup_slot`, `items_json`, `total_pizzas`, `total_price`, `customer_notes`, `status` | La API inserta `pending`. Hay índices de fecha en pedidos y disponibilidad y de estado en códigos. |
| `DB` · en ejecución | `app_settings` | `key` PK, `value_json`, `updated_at` | La crea `ensureTable` al acceder a la carta. Inicialízala antes de usar el panel, eventos o granja en una base vacía. |
| `FATTORIA_DB` · 002 | `fattoria_farms` | `owner` PK, `revision`, `state`, `last_request`, `last_action` | Actualización condicionada a la revisión. |
| `FATTORIA_DB` · 002 | `fattoria_actions` | PK compuesta `(owner, request_id)`, `action` | El disparador `fattoria_record_action` escribe tras cada UPDATE de la granja. Conserva los dos campos `last_*`. |
| `FATTORIA_DB` · 003 | `fattoria_prizes` | `id` PK, `code` único, `owner`, `user_email`, `prize_label`, `demo`, `created_at`, `expires_at`, `redeemed_at`, `redeemed_by` | Canje único. Índice por propietario y fecha. |
| `FATTORIA_DB` · 003 | `fattoria_audit_log` | `id` PK, `owner`, `event_type`, `detail_json`, `ip_hash`, `created_at` | Índice temporal e índice único parcial `idx_fattoria_guest_claim_once` por propietario para `guest_claimed`. |
| `FATTORIA_DB` · 004 | `aventura_partidas` | `owner` PK, `revision`, `partida`, `updated_at` | Una partida por cuenta. `aventura.js` también puede crear la tabla si falta tras verificar la sesión. |
| `FATTORIA_DB` · 005 | `coleccion_partidas` | PK compuesta `(owner, temporada)`, `revision` positiva, `partida` JSON, `updated_at` en ms | Una fila por titular y temporada con versión, estado completo, ID de origen local e hitos importados descartados. |
| `FATTORIA_DB` · 005 | `coleccion_limites` | `owner` PK, `ventana` en minutos desde época Unix, `usadas` | Una fila reutilizable por cuenta y dos claves globales independientes, `web:canje` y `web:metricas`. Sin correo, IP o token. |
| `FATTORIA_DB` · 006 | `coleccion_campanas` | PK `(temporada,codigo)`, destacado único por temporada, activa, inicio, fin, revisión y solicitudes | Seis filas T1 en pausa de origen. Se conserva el contador al editar fechas. |
| `FATTORIA_DB` · 006 | `coleccion_canjes` | PK `(owner,temporada,codigo)`, FK a campaña, resultado y fecha | Solo concesiones de cuenta confirmadas. Índice por temporada y campaña para totales. |
| `FATTORIA_DB` · 006 | `bottega_metricas` | `evento` PK y `total` positivo | Dos eventos permitidos, sin historial individual. |

**Claves de `app_settings`**. Los prefijos con `…` representan valores variables.

| Claves | Quién las usa |
|---|---|
| `disabled_ingredients`, `custom_ingredients`, `featured_pizzas`, `custom_pizzas_enabled`, `prices_enabled` | `menu-settings.js` y `_pricing.js` |
| `prices_revision_20261211`, `price_backup_20261211_…` | `ensurePriceRevision` conserva los valores anteriores y aplica una vez el factor 0,8 a precios almacenados de ingredientes propios y destacadas. |
| `invite_discount:…`, `fattoria_config` | `tokens.js`, `_pricing.js`, `fattoria/_reservation.js` y `fattoria/settings.js` |
| `invite_game:…` | `tokens.js` guarda la modalidad del código. En su ausencia mantiene `vicolo`. |
| `invite_name:…` | Nombre de la carta sellada en JSON. La etiqueta de `invite_tokens` sigue siendo privada. Al cambiar de modalidad se conserva el nombre y se omite de la validación pública hasta volver a `sellada`. |
| `event:…` | `events.js` guarda evento, revisión e invitados en un documento JSON. |
| `panel:session:…`, `panel:attempt:…` | `_admin.js` mantiene caducidades y contadores. |

## Flujos

### Reserva, cancelación y avisos

1. [Pizzas](../public/pizzas/index.html) consulta carta y fechas. `validateInviteCode` valida el código recibido o guardado en la sesión antes de permitir la recogida. `order.js` valida datos, consentimiento si hay alergias, invitación, cesta y capacidad. [_pricing.js](../functions/api/_pricing.js) reconstruye las pizzas desde `public/menu-config.js` y D1. `public/complementos.js` resuelve complementos y presupuesto.
2. [`bookingCutoff`](../functions/api/_utils.js) resuelve la primera franja de cada día en `Europe/Madrid` y resta `cutoff_hours` en horas transcurridas. Lee etiquetas antiguas y objetos con cupo. Si el reloj se retrasa, toma la primera ocurrencia. Rechaza horas inexistentes. Desde el instante de cierre, `GET /api/dates` omite el día e `isDateBookable` impide reservar y modificar en `order.js` y `order-manage.js`. Las fechas se guardan en `DB.available_dates`. Véase [pruebas de horarios](../tests/reservas.test.mjs).
3. Un `DB.batch` condiciona el consumo del código al cupo y al estado. `changes()=1` encadena incremento de reservas e inserción de `pending`. Si el estado cambió, devuelve 409. [La confirmación](../public/portada.js) requiere una respuesta correcta con identificador, código y turno coincidentes, cantidad y total válidos. `pending` o la respuesta antigua sin estado muestran «Reserva recibida». `validated` y `confirmed` muestran «Reserva confirmada». La gestión lee de nuevo el estado sin repetir la animación.
4. El panel valida `pending` → `validated` y entrega `validated` o `confirmed` → `delivered`. `cancelOrder` permite cancelar `pending`, `validated` o `confirmed` una sola vez. Libera el cupo y puede reactivar un código ordinario. La gestión por cliente pide reactivación al cancelar.
5. `order.js` intenta notificar al obrador al reservar y al cliente al validar. Lee `ADMIN_WHATSAPP_PHONE` o `WHATSAPP_PHONE`, `WHATSAPP_CLOUD_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` y las opciones `WHATSAPP_ADMIN_TEMPLATE` y `WHATSAPP_CUSTOMER_TEMPLATE`. El resultado del aviso va separado de la escritura del pedido. `SITE_URL` define el enlace de gestión.

### Granja y canje entre bases

- `fattoria/game.js` carga la granja, normaliza estado y prepara misiones en hora de Madrid. `_game.js` reutiliza `public/fattoria/game-rules.js`. El servidor aplica la acción, controla el reloj y resuelve sorteos en `_tickets.js`. Revisión e identificador distinguen un reintento de un conflicto.
- [fattoria/_reservation.js](../functions/api/fattoria/_reservation.js) comprueba el premio `FJ-` en `FATTORIA_DB`. `reservationReward` crea con `INSERT OR IGNORE` el código y descuento en `DB`. Puede ocurrir en GET de códigos. Repetir la consulta conserva el estado del código.
- Tras guardar el pedido en `DB`, `recordReservation` marca el premio en `FATTORIA_DB`. Si falla esta segunda escritura, el código sigue gastado. El panel puede conciliarlo mediante POST de premios. Ningún lote cubre ambas bases.

### Aventura en varios dispositivos

- [pasaporte.js](../public/pasaporte.js) separa las copias locales por identidad con el prefijo `ifj_viaje_1/`. Distingue invitado y cuenta y permite importar el progreso local. Conserva compatibilidad con `ifj_accademia_v1` y `ifj_accademia_v2`.
- [viaje.js](../public/viaje.js) normaliza el formato y combina base, progreso local y remoto. [aventura.js](../functions/api/aventura.js) comprueba `state.version === 2`, `done` y revisión. Una escritura concurrente devuelve 409 con la copia actual para combinar los cambios.
- Los sellos, postales y accesos son simbólicos. Mantén separados este guardado y la economía de la granja. Véanse [La Accademia](accademia.md) y [las pruebas de sincronización](../tests/accademia-sync.test.mjs).

### Juegos y secretos

[El menú](../public/universo/menu.js) reutiliza las rutas de cada juego. Guarda el filtro y el origen del foco en la entrada del historial. Los tres botones integrados vuelven a `/#segreti` con una intención de sesión que caduca y se consume al llegar. La portada comprueba de nuevo las llaves del perfil. El acceso sigue funcionando manualmente si falla ese almacenamiento. Sin rutas de API, tablas ni campos de progreso adicionales.

En [La Fattoria](../public/fattoria/app.js), `leerRespuesta` comprueba la respuesta antes de reemplazar `confirmed`. Si se pierde la confirmación de una acción, `run` descarta la proyección y vuelve a leer la granja. Un fallo de lectura conserva la última partida y ofrece recarga. Las [señales opcionales](minijuegos.md#señales-locales) no participan en la conciliación.

## Workers

El archivo de [old.fornodijaume.com](https://old.fornodijaume.com/) se sirve con el Worker independiente `forno-portada-anterior` en Cloudflare, versión inicial `4ea9c3d4-e3bf-4c67-97a8-d3c34eb572ed`. Empaqueta la portada y los recursos de `e8f9ca7` con un aviso de archivo. Solo admite GET y HEAD, sin D1 ni acceso a cuentas. Envía los accesos de pedido y cuenta a la web principal. El código de este Worker está en Cloudflare, fuera del despliegue de Pages. Para recuperarlo se puede volver a la versión indicada sin tocar `main`.

| Archivo | Activación | Contrato |
|---|---|---|
| [workers/reservas.js](../workers/reservas.js) | `fetch` privado | Tras insertar el pedido, `order.js` programa un intento con `waitUntil` a través de `RESERVAS` en producción. Desplegar antes de Pages como `forno-avisos-reservas`, sin URL pública, con secreto `TO` y enlace de envío `MAIL` restringido a ese mismo destino verificado. El fallo se registra sin invalidar la reserva. Sin reintento automático. |
| [workers/avisos.js](../workers/avisos.js) | `scheduled` | [fattoria/_alerts.js](../functions/api/fattoria/_alerts.js) registra `reward_device` y, si procede, `reward_mail`. El Worker lee `fattoria_audit_log` por `env.FARM`, reserva hasta 20 trabajos por ejecución durante 10 minutos, envía con `env.MAIL` a `env.TO` y marca `reward_sent`. Borra `reward_device` de más de 30 días. |
| [asia/preparar.mjs](../asia/preparar.mjs) | Archivos estáticos del Worker `forno-asia` en `asia.fornodijaume.com` | Desde `/#portal-asia` de la portada hacia [Asia](asia.md) en `/#portal`. Recetas, calculadora, estantería, `/#accademia`, `/#festival`, `/#juego/{wok,te,bento,rio}`, `/#album` y `/#banquete` se resuelven por fragmento. El progreso y la generación de postales son locales. Sin funciones, cuentas ni tablas. |
| [workers/jail.js](../workers/jail.js) | `fetch` en `jail.fornodijaume.com` | GET y HEAD de `/` y `/robots.txt`. Otras rutas devuelven 404 y otros métodos del dominio, 405. Prueba en [calabozo.test.mjs](../tests/calabozo.test.mjs). |

## Alertas y deuda técnica

| Evidencia | Consecuencia para el próximo cambio |
|---|---|
| [index.html](../index.html) y [public/index.html](../public/index.html) difieren. También coexisten `public/historia.js` y `public/historia.css` con sus homónimos en `public/historia/`. | Pages sirve la portada en `public/`. `/historia/` enlaza los archivos de su propia carpeta. Verifica referencias antes de sincronizar o retirar copias. |
| La geometría de [El sello del horno](INTEGRATION_GUIDE.md#imprimir-el-sello-del-horno) se carga al consultar o descargar el 3MF. El lienzo de la invitación solo necesita el módulo QR. Los diez JSON de mundos suman unos 2,7 MB. | Busca por símbolo, abre solo el mundo afectado y edita el original en `content/accademia/`. Mantén los avisos de licencia del código de exportación. |
| El script `npm run dev` fija `--d1=DB`. Con Wrangler 3.114.17 abrió `local-DB` en lugar de la base inicializada por `db:init:local`. | Usa el [arranque local probado](../README.md#arranque-local). El runtime local también avisó de que usaba 2025-07-18 frente a `compatibility_date = "2026-01-01"`. |
| En vista previa ambos enlaces D1 apuntan a la misma base y `SITE_URL` fija un subdominio de rama. | Una prueba allí puede ocultar un enlace equivocado o producir URLs de otra rama. Prueba también con dos bases locales. |
| [evento/editor.html](../public/evento/editor.html) y el modo de laboratorio de [fattoria/game.js](../functions/api/fattoria/game.js) comprueban nombres concretos de ramas en `pages.dev`. | El editor de muestra y la aceleración de la granja solo se activan en sus respectivos dominios de prueba. |
| `schema.sql` omite `app_settings` y da a `orders.status` el valor inicial `confirmed`. | Inicializa primero la carta. Sigue las transiciones de `order.js`. Un GET de carta puede ejecutar la revisión de precios. |
| [analytics.js](../functions/api/analytics.js) intenta escribir `funnel_events(step, session_id, meta_json)`. Falta su definición en el SQL versionado. | Se ignora el fallo de escritura. `ok: true` no garantiza que el evento se haya guardado. |
| `_alerts.js` incluye la IP de conexión en `detail_json` de `reward_device` aunque exista `ip_hash`. | Revisa acceso, minimización y ejecución de la limpieza programada. No copies esos datos a incidencias ni pruebas. |
| El TOML de Pages no describe la programación ni los enlaces de `avisos.js`. [calabozo.js](../public/secreto/calabozo.js) enlaza `/fuga/#entrada` en el dominio del Worker, ruta ausente en `jail.js`. | Comprueba por separado la configuración efectiva de Workers y el destino de la fuga antes de modificar esa experiencia. |
| [PENDIENTES.md](../PENDIENTES.md) mantiene datos de negocio, alérgenos y campos legales por confirmar. | Contrasta los valores con el obrador antes de publicarlos. |

## Carga de vistas

La portada resuelve primero los enlaces antiguos. Conserva únicamente el par completo `manage` y `token` o la invitación `codigo`/`code` y el ancla `#carta` o `#pedido`. `location.replace` salta al mismo origen. [entrada.js](../public/navegacion/entrada.js) limpia el fragmento transitorio o la consulta directa con `history.replaceState`. La gestión tiene prioridad y no se persiste. El retorno PKCE y el evento usan sus propios documentos.

Si se queda en `/`, activa los estilos y la cabecera. [dibujos.js](../public/rincones/dibujos.js) comparte las pistas SVG. [puertas.js](../public/rincones/puertas.js) carga [amasado.js](../public/rincones/amasado.js) al acercarse a la ilustración. La portada y Pizzas comparten el dibujo y un solo reloj. [obrador.js](../public/rincones/obrador.js) añade los efectos al primer toque o al abrir la brigada. Las partidas de [juegos.js](../public/rincones/juegos.js) se cargan al elegirlas. La cuenta y el consentimiento se montan antes de `dialogos.js` en ambas páginas.

La selección de `/` enlaza directamente al Ricettario y a Asia con ilustraciones de [platos.svg](../public/bottega/platos.svg). El índice [recetas-publicas.js](../public/bottega/recetas-publicas.js) solo se carga en La Bottega. El navegador del Forno no importa módulos ni lee el almacenamiento de Asia.

En `/pizzas/` los scripts clásicos usan `defer` en orden. [portada.js](../public/portada.js) monta la carta al entrar y prepara el editor según la configuración o al editar una pizza. [pedido.js](../public/recoger/pedido.js) conserva los botones de cantidad. El contenido de la bolsa se monta al abrirla. La carta y la bolsa comparten la fecha elegida. Una franja única queda marcada automáticamente. Si falta cupo al actualizar, se pide otra fecha. La portada conserva los accesos a los demás espacios.

En La Fattoria, [clock.js](../public/fattoria/clock.js) elige el próximo vencimiento con la hora corregida del servidor. Las cuentas visibles avanzan cada 500 ms (120 ms en laboratorio) o antes si termina la espera. El reloj se cancela al ocultar la página y se calcula de nuevo al volver. Las acciones y el cambio de día se siguen confirmando en el servidor.
