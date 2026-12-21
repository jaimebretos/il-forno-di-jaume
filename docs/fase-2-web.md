# Fase 2 · Relevo de la web

**03 cerrada · sigue 04 en `fase-2-web`.** Lee [AGENTS.md](../AGENTS.md), comprueba estado y remotos y compara desde el último cierre. Recupera los SHA de salida con `git log --format="%H %s" -- docs/fase-2-web.md`. Al cerrar, completa una fila en el mismo commit que el cambio.

El 21-12-2026 la rama faltaba. Se creó desde `origin/main` vigente, `e8f9ca740c722a45ef190d191a17a6dabc09573f`. Pages `il-forno-di-jaume` servía ese mismo SHA en su despliegue canónico de producción, correcto y sin diferencia con `main`. Es una referencia histórica. Continúa desde la punta común.

Pages sigue `main` en producción y admite vistas previas de todas las ramas. Sin workflows de despliegue en el repositorio. Para trabajar sin publicar, comprueba los ajustes y empieza el mensaje del commit de envío con [`[CF-Pages-Skip]`](https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/). Solo avance normal de `fase-2-web`. Sin D1 remota.

## Mapa de rutas y responsables

La [cabecera](INTEGRATION_GUIDE.md#cabecera-compartida) está activa en `/`. «Abrir el Cuaderno» lleva a `/bottega/#quaderno`. La carta y la bolsa viven en `/pizzas/`. Se conservan las copias anteriores. [Cambiar cada destino cuando funcione](DECISIONS.md#adr-011--activar-cada-destino-cuando-se-pueda-recorrer).

| Entrada vigente | Dato y responsable | Transición |
|---|---|---|
| Pizzas · Solo por invitación → `/pizzas/`. `/#pedido`, `/#carta`, `/?codigo=…`, `/?code=…`, `/?manage=…&token=…` | `portada.js` mantiene la bolsa en memoria y `ifj_invite_code` en sesión. `tokens.js`, `_pricing.js`, `order.js` y `order-manage.js` validan invitación, precio, aforo y pedido en `DB`. | 02 · `continuarEnPizzas` y `entradaPizzas` limpian el enlace en el mismo origen. Gestión completa antes que QR. |
| `/patata/`, `/evento/#id.ticket` | Sesión del panel en `_admin.js`. Carta, fechas e invitados a cargo del panel y las API en `DB`. `events.js` recibe el par en el cuerpo. | Conservar el acceso privado y las intros. |
| `/#cuenta`, `/auth/callback/?code=…`, `/legal/{privacidad,aviso-legal,cookies}` | Supabase y `auth-client.js` gestionan identidad y retorno PKCE. `config.js` aporta los datos legales. Consentimiento local en `ifj_cookie_consent`. | El código de retorno solo se intercambia en el callback. |
| [Cuaderno](bottega.md#cuaderno-de-recetas) → `/bottega/#quaderno` | `biblioteca-data.js` conserva fórmulas, `asia/site/cocina.js` los platos. `npm run prepare` deriva metadatos. Filtros en el historial, lecturas y ensayos locales. | 03 · `#biblioteca` abre el Cuaderno. `#recetas` y `#ricettario` abren Italia. Se conservan `#REC-xx` y `#estanteria`. Asia abre `/#receta/<id>` sin sesión. |
| Taller → `/bottega/#officina` · Sobre mí → `/bottega/#ingegnere` | `tools.js`, `ensayo.js`, `officina.js` y `ingegnere.js`. `/historia/` cuenta el proceso de la pizza. | 04 · `/bottega/#taller` y `/sobre-mi/`. Mantener `#laboratorio`, `#ensayos`, `#calculadora`, `#TOOL-02/ddt` y `#CAD-01/…`. |
| Juegos y secretos → `/juegos/`, `?juego=…`, `/#segreti`, `/vicolo/`, `/bottega/accademia/` | `catalogo.js` y `elenco.js` definen juegos y personajes. `viaje.js:doors` deriva las diez llaves. `pasaporte.js` separa invitado local y partida de cuenta en `FATTORIA_DB`. | 05 · `/universo/`. Respetar la visibilidad de las puertas. |
| `/fattoria/` y premios | `FATTORIA_DB` lleva granja, acciones, premios y auditoría. `DB` guarda la configuración y el token de reserva. | El futuro álbum `/coleccion/` mantendrá separados progreso, campañas y QR. |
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

## Cierres

| Etapa | Estado | SHA de entrada | Símbolos | Pruebas | Fallos heredados | Próximo paso |
|---|---|---|---|---|---|---|
| 01 · Base | Cerrada | `e8f9ca740c722a45ef190d191a17a6dabc09573f` | `montarCabecera`, `accesos`, `visita` | Node afectadas 88→89, suite 123→124. Web 12→17, todas verdes. Cabecera 360/768/1440, teclado, tacto y movimiento reducido. | Ninguno en la suite. Límites arriba. | 02 · extraer pizzas y probar continuidad antes de activar la portada. |
| 02 · Pizzas | Cerrada | `98aca32dc72941e98ede66043c080375916d284b` | `continuarEnPizzas`, `validateInviteCode`, `submitOrder`, `iniciarRecogida`, `trasAviso` | `npm run css`, Node afectadas 83→83, suite 124→124, web 17→26. QR, reintento, gestión, evento, cuenta, Asia, pistas, teclado y movimiento reducido. | Ninguno. Límites arriba. | 03 · Cuaderno, conservando alias, fichas y estantería. |
| 03 · Cuaderno | Cerrada | `3a5aeaab463c7c0eea90fa707a02fb248eb46714` | `generar`, `findRecipes`, `mountCookbook`, `route` | `npm run prepare` y `css`. Node afectadas 25→28, suite 124→127, web 26→32. Sushi, 48 h, sin tiempo, alias, Atrás, foco, teclado y movimiento reducido a 360/768/1440. | Ninguno. Límites arriba. | 04 · Taller y biografía, conservando laboratorio, herramientas y enlaces CAD. |
| 04 · Taller y biografía | Pendiente | — | — | — | — | — |
| 05 · Universo | Pendiente | — | — | — | — | — |
| 06 · Álbum | Pendiente | — | — | — | — | — |
| 07 · Economía | Pendiente | — | — | — | — | — |
| 08 · Cuenta | Pendiente | — | — | — | — | — |
| 09 · Códigos | Pendiente | — | — | — | — | — |
| 10 · Salida | Pendiente | — | — | — | — | — |
