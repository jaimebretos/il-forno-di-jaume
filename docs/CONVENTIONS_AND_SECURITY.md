# Convenciones y seguridad

[Mapa](../AGENTS.md) · [Matriz de acceso de la API](ARCHITECTURE.md#api) · [Guía de integración](INTEGRATION_GUIDE.md)

Estas reglas se aplican al código nuevo y a los cambios. Los enlaces muestran los patrones del proyecto. Las [alertas](ARCHITECTURE.md#alertas-y-deuda-técnica) recogen excepciones y límites del código actual.

## Código y estado

| Área | Patrón observado | Al modificar |
|---|---|---|
| Portada | [public/index.html](../public/index.html) combina scripts clásicos, scripts diferidos y módulos. `config.js` define `CONFIG` y `window.IFJ_CONFIG`. En `/pizzas/`, `recoger/pedido.js` declara `iniciarRecogida(state, pizzaCount)`. | Conserva orden y visibilidad si una función se invoca desde el HTML. Encapsula cambios locales. Evita nuevos globales. |
| Módulos ES | [bottega/app.js](../public/bottega/app.js) y [fattoria/app.js](../public/fattoria/app.js) importan archivos relativos con extensión `.js`. | Para un espacio autónomo sigue `<script type="module">`. Separa vista, datos y reglas comprobables sin DOM. Respeta las referencias versionadas existentes. |
| Compartido con Functions | [menu-config.js](../public/menu-config.js) y [complementos.js](../public/complementos.js) exponen `globalThis.IFJ_MENU` y `globalThis.IFJ_EXTRAS`. [viaje.js](../public/viaje.js) exporta funciones ES. | Evita acceder a `window`, `document` o almacenamiento al importar un archivo usado también en servidor. Todo lo que viva en `public/` es público. |
| Almacenamiento local | [pasaporte.js](../public/pasaporte.js) selecciona la identidad y tolera lecturas o escrituras fallidas. [viaje.js](../public/viaje.js) normaliza y combina versiones. | Conserva claves e identificadores o prepara una migración probada. Aísla cuentas, invitado y pestañas. Pide la elección del jugador antes de importar progreso. |
| Vista provisional | `public/fattoria/app.js` mantiene `state` y `confirmed`. `project` copia con `structuredClone` antes de proyectar una acción. | Reconcilia con el resultado del servidor. Deshaz la proyección si se rechaza. Limpia escuchadores, intervalos y animaciones al cerrar. |

## DOM, URLs y datos personales

- **Trata como externos** los datos del formulario, URL, almacenamiento, API y panel. Para texto usa `textContent` y `createElement`, como [legal/datos.js](../public/legal/datos.js). Usa `addEventListener` para las acciones.
- Limita `innerHTML` a estructuras controladas. [recoger/pizza.js](../public/recoger/pizza.js) ofrece `window.FornoArt.esc` para escapar caracteres HTML. Validar protocolos, destinos, atributos y SVG requiere controles propios. Evita interpolar datos externos en JS, CSS o controladores de eventos.
- Para un destino usa rutas de una lista conocida. [rincones/secretos.js](../public/rincones/secretos.js) asocia identificadores a enlaces fijos. [menu-settings.js](../functions/api/menu-settings.js) limita ilustraciones a SVG locales de `/assets/cartoon/` y valida IDs. Construye parámetros con `URLSearchParams` o `encodeURIComponent`. Para pestañas externas sigue `rel="noopener noreferrer"`.
- **Secretos** en Cloudflare o `.dev.vars` local excluido de Git. Mantén fuera de `public/`, TOML versionado, respuestas y logs las claves administrativas, tokens privados y credenciales de mensajería. Usa solo la clave publicable en la configuración pública de Supabase.
- No registres Bearers, cookies, tickets, enlaces de gestión, teléfonos, alergias ni cuerpos de petición. En `/pizzas/`, `trackFunnelStep` comprueba `hasAnalyticsConsent`. El servidor limita los pasos aceptados. No incluyas datos personales en `meta`.
- `order.js` requiere `allergy_consent === true` cuando recibe alergias. Revisa [PENDIENTES.md](../PENDIENTES.md) antes de publicar afirmaciones sobre alérgenos o datos legales. La IP de premios en `detail_json` es una [deuda documentada](ARCHITECTURE.md#alertas-y-deuda-técnica).

## Peticiones y cabeceras

[functions/api/_middleware.js](../functions/api/_middleware.js) aplica los controles comunes. La autorización se comprueba dentro de cada manejador.

| Control | Comportamiento actual | Regla para cambios |
|---|---|---|
| Dominio | Con `SITE_URL` de producción se rechaza el acceso a la API desde el dominio alternativo `*.pages.dev`. | Conserva la separación de producción y vista previa. |
| Origen | Salvo GET y HEAD, rechaza `Origin` distinto del origen de la URL o `Sec-Fetch-Site` informado y distinto de `same-origin`. Las cabeceras ausentes pueden pasar este filtro. | Si la operación requiere origen estricto, llama además a `sameOrigin(request)` de [fattoria/_session.js](../functions/api/fattoria/_session.js). Es obligatorio en las escrituras de colección, aventura, juego, bienvenida y canje. |
| Tipo y longitud | Para escrituras con cuerpo no vacío exige `application/json`. Si falta `Content-Length` cuenta bytes del flujo clonado. | Conserva 415 para el tipo y 413 para el tamaño. Valida también el JSON, tipos y límites de cada campo. |
| Tamaño máximo | 8 KiB por defecto. `/api/coleccion` y `/api/fattoria/settings` 64 KiB, `/api/order` y `/api/menu-settings` 128 KiB, `/api/aventura` 256 KiB. | Justifica y prueba cualquier excepción en `limits` por ruta exacta. |
| API | Respuesta con `private, no-store`, `noindex, nofollow`, `nosniff`, `no-referrer` y HSTS 2592000 s. CSP con `default-src 'none'`, `frame-ancestors 'none'` y `base-uri 'none'`. | Devuelve la `Response` por el middleware, también en errores. Comprueba que se conserva `Set-Cookie` cuando corresponda. |
| Estáticos | [public/_headers](../public/_headers) aplica `X-Frame-Options: DENY`, HSTS, `nosniff`, `no-referrer`, denegación de cámara, micrófono y geolocalización y CSP de base, objetos y marcos. | Revisa la política del recurso servido. Los cambios de cabeceras estáticas y los de la API se mantienen por separado. |
| `/patata/*` | CSP específica con scripts propios y la URL concreta de qrcodejs, conexión y formularios al mismo origen, fuentes autorizadas, `private, no-store` y `noindex, nofollow`. | Conserva el atributo `integrity` de [patata/index.html](../public/patata/index.html). Evita scripts en línea y permisos globales para resolver un bloqueo puntual. |

## Identidad y permisos

| Operación | Comprobación obligatoria |
|---|---|
| Administrar | Ejecuta `await isAdminAuthorized(request, env)` antes de consultar o modificar datos del panel. [_utils.js](../functions/api/_utils.js) reexporta la función de [_admin.js](../functions/api/_admin.js). La URL oculta y `robots.txt` solo afectan al descubrimiento. |
| Mantener la sesión de panel | Usa `apiHeaders()` en [panel.js](../public/patata/panel.js) con la cookie HttpOnly y `X-Forno-Panel: 1`. El formulario vacía la clave tras leerla y elimina la antigua copia de `sessionStorage`. No persistas `ADMIN_SECRET` en el navegador. |
| Actuar como usuario | Deriva propietario y correo con `await account(request, env)`. Para historial exige `confirmed` y correo. En pedidos, conserva `invitado` si no hay una dirección confirmada. Si se presenta un Bearer inválido devuelve el error. |
| Gestionar una reserva o asistir a un evento | Verifica juntos `id` y `token` del pedido, o `id` y `ticket` del evento. Devuelve únicamente los campos necesarios para esa persona. |
| Jugar como invitado | Valida el modo y la cookie con `guestOwner`. Solo `claim-guest.js` concede el paquete de bienvenida. Se comprueba elegibilidad, cuenta sin progreso y uso único. |

## Validación de negocio

### Reserva y carta

El QR antiguo ya contiene el código en la consulta del primer GET. Evita repetirlo en el segundo GET, en enlaces externos, mensajes o analítica. La portada pasa un fragmento temporal a `/pizzas/`, que lo retira antes de iniciar la cuenta. Solo los endpoints de validación y gestión reciben sus respectivos datos. La reserva usa el código en el cuerpo. Un 404 o 409 al confirmar vuelve a comprobar código y fechas sin reenviar la reserva.

1. [order.js](../functions/api/order.js) comprueba contacto, fecha, franja, consentimiento, invitación y límites de cesta. Exige al menos una pizza, hasta 200 elementos y hasta 99 complementos.
2. [_pricing.js](../functions/api/_pricing.js) reconstruye las líneas con `priceItems`. Usa `classicId` y productos activos, masa `gluten` o `nogluten` y la configuración D1 vigente. Conserva la compatibilidad con los pedidos clásicos antiguos que reconoce la función.
3. Personalizar exige `custom_pizzas_enabled === true`, base conocida, queso 0, 1 o 2, ingredientes habilitados, dosis enteras de 0 a 2 por ingrediente y máximo 5 en total. El queso se cuenta aparte.
4. Resuelve complementos con `IFJ_EXTRAS.line` y presupuesto con `IFJ_EXTRAS.quote`. El servidor obtiene descuentos de `inviteDiscount` o del premio, opera en céntimos y comprueba día, cierre y franja al reservar. Descarta importes, descuentos y reglas enviados por el cliente.

### Economía y aventura

- [economy.js](../public/fattoria/economy.js) contiene `ECONOMY` y `resolveConfig`. [settings.js](../functions/api/fattoria/settings.js) valida el multiplicador de velocidad, tiempos, probabilidades, límites y activación de premios. [game.js](../functions/api/fattoria/game.js) aplica `act` a la granja leída en servidor. Acepta una acción y sus parámetros. Nunca guardes como saldo una copia enviada por el navegador.
- El tiempo, las misiones y los sorteos dependen del servidor. Revisa [_missions.js](../functions/api/fattoria/_missions.js), [_tickets.js](../functions/api/fattoria/_tickets.js) y [rewards.js](../public/fattoria/rewards.js). En `*.pages.dev` el juego desactiva premios reales. `buyTicket` condiciona el premio real a victoria, configuración y premio reciente. No deduzcas que todo invitado está en simulación.
- [coleccion.js](../functions/api/coleccion.js) verifica la cuenta y limita GET y POST a 60 peticiones por titular y minuto. Cuenta los bytes reales incluso con longitud declarada y reproduce hasta 1024 operaciones locales. Acepta solo intenciones de T1, con revisión y titular derivados de fuentes separadas. Un registro reproducible puede haberse fabricado. Los cromos locales y los hitos solo tienen efectos cosméticos en el álbum. No conceden canjes, llaves ni derechos fuera de T1.
- [aventura.js](../functions/api/aventura.js) acepta progreso normalizado de la cuenta. Nunca uses XP, llaves o capítulos del pasaporte para autorizar descuentos, permisos administrativos o premios reales.

### Campañas y medición

- [Canje T1](ARCHITECTURE.md#campañas-y-contadores) usa `?c=` únicamente para proponer. No reutilices `?codigo=`, tokens, QR, sesiones de pedido ni el acceso de la granja. No envíes enlaces a terceros. La página y la petición omiten el referente.
- Comprueba en servidor campaña, vigencia y tipo de perfil. Con cuenta, confirma progreso y canje en la misma transacción de `FATTORIA_DB`. En local limita la entrega dentro de la transacción de IndexedDB. Una validación anónima puede repetirse y no demuestra una entrega.
- Mide solo con consentimiento. Los dos contadores de La Bottega no admiten metadatos, identificadores, direcciones IP, correos, códigos ni consultas. Mantén separados el registro operativo de cuenta, las solicitudes anónimas y las métricas opcionales. Comprueba los totales escritos y el error sin esquema.

## D1, errores y reintentos

- Escoge la base del [mapa D1](ARCHITECTURE.md#d1). Usa consultas preparadas con `?` y `.bind(...)` para valores. Los identificadores y órdenes SQL variables deben proceder de una lista fija. Lee con `.first()` o `.all()` y verifica `.meta.changes` tras `.run()` cuando importe la fila afectada.
- Protege la escritura con condiciones sobre el estado o revisión anterior. Usa `batch` para operaciones dependientes en la misma base. En reservas respeta el orden de `changes()`. En granjas preserva el disparador del historial. Entre bases conserva la [conciliación de premios](ARCHITECTURE.md#granja-y-canje-entre-bases).
- Para la API general usa `json(data, status)` y `errorJson(message, status, extra)`. Para los flujos que usan `privateReply` conserva su formato y propaga el estado de `SessionError`. Evita incluir excepciones, SQL o trazas en la respuesta.
- Distingue entrada inválida (400), sesión ausente o inválida (401), origen o permiso insuficiente (403), recurso ausente (404), método no admitido (405), conflicto (409) y servicio no disponible (503). El middleware reserva 500 para excepciones inesperadas.
- En el navegador comprueba `response.ok` y maneja fallos al leer JSON. Ante 409 recupera el estado válido antes de decidir si corresponde reintentar. Reutiliza el identificador de una misma acción de granja. En aventura combina el progreso. Evita repetir una reserva a ciegas.
