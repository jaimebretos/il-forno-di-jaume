# Il Forno di Jaume · entrada obligatoria para agentes

Empieza aquí en cada chat sobre Il Forno di Jaume. Trabaja desde la raíz de `jaimebretos/il-forno-di-jaume`.

**Migración web** · En `fase-2-web`, consulta [el relevo de la rama](docs/fase-2-web.md) y el [dictamen de salida](docs/salida-web.md). La preparación local no autoriza fusionar, publicar ni migrar las bases remotas. Revisa los cambios desde su último cierre y [repite los recorridos](README.md#compatibilidad-de-la-web). Para trabajar sin publicar, comprueba los ajustes de Pages y antepón `[CF-Pages-Skip]` al mensaje del commit que envías.

## Inicio rápido y continuidad entre chats

1. **Sitúate.** Comprueba la rama, el último commit y los cambios locales con `git status --short --branch` y `git log -1 --oneline`. Si trabajas desde GitHub, consulta la revisión de la rama del encargo, por defecto `main`. Preserva los cambios paralelos.
2. **Acota la lectura.** Busca la tarea en [atajos](#atajos-para-archivos-grandes) o en el [mapa](#mapa-de-trabajo). Abre la sección pertinente de la guía, el símbolo y su prueba. Amplía la búsqueda si hay dependencias, riesgos o discrepancias. El código vigente manda.
3. **Si retomas un cambio**, parte del commit o PR anterior cuando esté disponible. Compara los archivos afectados y los cambios sin confirmar. Reutiliza lo ya comprobado que siga vigente. Si falta contexto, consulta el último cambio del archivo antes de recorrer el historial.
4. **Verifica el resultado.** Prueba el recorrido del usuario y los casos límite. Sigue las [reglas de oro](#reglas-de-oro) para validar el cambio antes de entregarlo.
5. **Facilita la continuación.** Si queda trabajo pendiente, indica en la entrega o en la PR la rama o el commit, el archivo y el símbolo, qué se probó y el siguiente paso. Reserva este índice para información estable.

## Arquitectura en un minuto

- Cloudflare Pages sirve **`public/`**. HTML, CSS, JavaScript vanilla (scripts clásicos y módulos ES), SVG y Canvas, con CSS ya generado. Si cambian las utilidades de portada, pizzas, cuenta o legal, ejecuta `npm run css` y guarda `public/utilidades.css`.
- `functions/api/` contiene Cloudflare Pages Functions. `_middleware.js` envuelve `/api/*`. Los auxiliares con `_` no son endpoints. Los Cloudflare Workers `workers/avisos.js`, `workers/reservas.js` (correo privado de Pizzas) y `workers/jail.js` se ejecutan por separado. La [portada anterior](docs/ARCHITECTURE.md#workers) vive en un Worker independiente de Pages.
- `wrangler.toml` enlaza D1 SQLite. `DB` usa `schema.sql` para reservas. `FATTORIA_DB` usa las migraciones 002 a 006 de `migrations/` para granja, aventura, colección y los contadores de La Bottega. Supabase Auth identifica al jugador. El panel tiene sesión propia.
- `tests/*.test.mjs` usa `node:test` y, para D1, adaptadores de `node:sqlite` en memoria. Arranque comprobado en [README.md](README.md).

## Mapa de trabajo

Carpetas relativas a `public/`, archivos de entrada relativos a su fila, pruebas relativas a `tests/`. «Manual» indica que la interfaz requiere comprobación en navegador. Una prueba de lógica no cubre toda la pantalla.

| Carpeta | Responsabilidad | Entrada o símbolo | Prueba asociada |
|---|---|---|---|
| `./` | [Verificación de salida](docs/salida-web.md) | `sitemap.xml`, metadatos, estáticos, dos D1, perfiles y reversión | `salida.test.mjs`, `web/salida.mjs`, `web/movil.mjs` |
| `navegacion/` | [Cabecera compartida](docs/INTEGRATION_GUIDE.md#cabecera-compartida) | `cabecera.js` → `montarCabecera`, `cabecera.css`, `iconos.svg`, `visita.js` (cuenta, avisos y consentimiento) | `web/cabecera.mjs`, `web/rutas.mjs`, `web/movil.mjs` con `npm run test:web` |
| `./` | Portada y entradas antiguas | `index.html` → `continuarEnPizzas`, `navegacion/inicio.css` | `web/rutas.mjs`, `web/movil.mjs` |
| `pizzas/` | Carta por invitación, bolsa, fechas y gestión | `index.html`, `../recoger/invitacion.css`, `../recoger/sello.svg`, `../navegacion/entrada.js`, `../portada.js` → `loadAvailableDates`, `validateInviteCode`, `submitOrder` | `reservas.test.mjs`, `custom-pizzas.test.mjs` (precios), `fattoria-v2.test.mjs` (pedido y avisos), `web/rutas.mjs` (QR y gestión), `web/pizzas.mjs` |
| `recoger/` | [Carta sellada y resguardo](docs/INTEGRATION_GUIDE.md#probar-la-carta-sellada-y-el-resguardo) | `carta-sellada.js` → `mostrarCarta`, `papeleria.css`, `../portada.js` → `startChase`, `submitOrder`, `../patata/panel.js` → `generateTokens`, `../../functions/api/tokens.js` | `web/pizzas.mjs`, `juegos.test.mjs`, `fattoria-v2.test.mjs` |
| `auth/callback/` | Retorno de Supabase | `index.html`, `../../auth-client.js` | `fattoria-v2.test.mjs` (servidor), `web/rutas.mjs` (retorno simulado) |
| `../asia/` | [Asia](docs/asia.md), Bottega y Accademia independientes. Entrada al pie del escaparate | `preparar.mjs`, `site/app.js` → `route()`, `site/escuela.js`, `site/portal.js` → `cross()`, `rincones/portal-asia.svg` | `asia.test.mjs`, `estanteria.test.mjs`, manual |
| `../asia/site/` | [Festival, álbum y banquete](docs/asia.md#festival-y-secretos) | `festival.js` → `montarJuego`, `festival-reglas.js`, `fiesta-arte.js`, `album.js`, `banquete.js`, `puestos.js`, `vajilla.js`, `clases.js` | `asia-festival.test.mjs`, `asia.test.mjs` |
| `../asia/site/` | [Prisión del farol](docs/asia.md#la-prisión-del-farol) | `farol.html`, `farol.js`, `farol-reglas.js`, `farol-sonido.js`, `festival.js` | `asia-farol.test.mjs`, manual |
| `bottega/` | Biblioteca, buscador y rutas por fragmento | `index.html` (mapa de importación y precargas) → `app.js`, `route()`, `indexer.js` | `bottega.test.mjs`, `web/cuaderno.mjs` (caché anterior) |
| `ediciones/` | [Paquetes del Cuaderno](docs/paquetes.md) y anfitriones T1 | `mesas.js`, `recetas-01.js`, [`recetas-sueltas.js`](docs/bottega.md#añadir-una-receta), `reparto.svg`, `bottega/edicion.js:vista` | `edicion.test.mjs`, `web/cuaderno.mjs` y `web/campanas.mjs` |
| `bottega/` | [Cuaderno de recetas](docs/bottega.md#cuaderno-de-recetas), glosario y despensa | `#quaderno` → `cuaderno.js`, `capitulos.js` (orden y familias), `cuaderno.css`, `platos.svg`, `indexer.js:findRecipes`, `biblioteca-data.js` y `bottega-data.js` | `bottega.test.mjs`, `cuaderno.test.mjs`, `web/cuaderno.mjs` |
| `recetas/` y `calculadora/` | [Páginas públicas para buscadores](docs/bottega.md#páginas-públicas), `404.html` y `sitemap.xml`. Generadas, se editan en su fuente | `../scripts/paginas.mjs:paginas`, `recetas/recetas.css`, `recetas/calculadora.js` | `paginas.test.mjs`, `salida.test.mjs` |
| `../scripts/` | Índice público de Italia y [Asia](docs/asia.md). Regenera con `npm run prepare` tras editar las fuentes | `cuaderno.mjs:generar` → `bottega/recetas-publicas.js` | `cuaderno.test.mjs`, `asia*.test.mjs`, `estanteria.test.mjs` |
| `bottega/` | [Taller por tareas](docs/bottega.md#taller-por-tareas) | `app.js:route` → `#taller`, `taller.js`, `tareas.svg`, `taller.css`, `#ensayos/medir` | `taller.test.mjs`, `web/taller.mjs` |
| `bottega/` | Il Laboratorio, cálculo y ensayos | `#laboratorio`, `tools.js`, `calculator.js`, `lab-data.js`, `ensayo.js` | `bottega.test.mjs` |
| `bottega/` | L’Officina, planos y exportación 3D | `#officina`, `officina.js`, `indicador.js` | `taller.test.mjs`, `web/taller.mjs` (A4 y descargas) |
| `sobre-mi/` y `bottega/` | [Sobre mí y L’Ingegnere](docs/officina.md#04--la-historia-de-jaume) | `pagina.js` y `#ingegnere` → `bottega/ingegnere.js:story`. Fuente única en `sobre-mi/relato.js` | `sobre-mi.test.mjs`, `web/sobre-mi.mjs` |
| `bottega/` | Estantería y libro rojo | `#estanteria`, `estanteria.js`, `estanteria-art.js` | `estanteria.test.mjs` |
| `bottega/accademia/` | Aventura, mundos, capítulos y repaso | `index.html` → `../accademia.js`, `../accademia-rules.js` | `accademia.test.mjs`, `accademia-aventura.test.mjs`, `web/rincones.mjs` (once objetos) |
| `./` | Pasaporte, puertas y partida por cuenta | `pasaporte.js`, `viaje.js`, `/api/aventura` | `accademia-sync.test.mjs` |
| `fattoria/` | Granja, misiones, economía y premios | `index.html`, `app.js`, `game-rules.js`, `economy.js`, `clock.js` | `fattoria-v2.test.mjs`, `fattoria-clock.test.mjs` |
| `patata/` | Panel, pedidos, fechas, QR y carta | `index.html`, `panel.js` → `saveDate`, `loadDates`, `bindSetting` → [precios](docs/INTEGRATION_GUIDE.md#precios-de-las-invitaciones), `editor.js`, `qr-share.js` | `reservas.test.mjs`, `web/pizzas.mjs` (fechas), `fattoria-v2.test.mjs` (API), manual |
| `patata/` | [Tarjeta QR y llavero de una pieza](docs/INTEGRATION_GUIDE.md#imprimir-el-sello-del-horno) | `panel.js` → `renderQRCards`, `qr-share.js` → `invitacionSello`, `matriz-qr.js`, `scatolina-a1.js` → `llavero`, `archivo3mf`, `pintarLlavero`, `perfil-a1.js`, `sello-a1.js` desde `../scripts/sello-a1.py` | `sello-a1.test.mjs`, `web/pizzas.mjs` |
| `patata/` | Eventos y granja del panel | `events.js`, `fattoria-admin.js` | `events.test.mjs`, `fattoria-v2.test.mjs` (API) |
| `vicolo/` | Carrera en Canvas | `index.html`, `carrera.js`, `pista.js`, `corredores.js` | `vicolo.test.mjs` |
| `secreto/` | Caso de la piña y calabozo, desde portada | `caso.js`, `reparto.js`, `rutas.js`, `traslado.js`, `calabozo.js` | `caso-404.test.mjs`, `calabozo.test.mjs` (Worker) |
| `rincones/` | [Ilustraciones, puertas y persecución](docs/accademia.md#el-llavero-de-la-portada) | `puertas.js`, `dibujos.js`, `amasado.js`, `secretos.js`, `juegos.js`, `obrador.js`, `persecucion.js` | `accademia-sync.test.mjs`, `web/rincones.mjs` |
| `universo/` | [Juegos y secretos](docs/minijuegos.md#juegos-y-secretos), cuatro vistas y retorno | `menu.js` → `abrir`, `menu.css`, `ilustraciones.svg`, `../juegos/cartelera.js:galeria`, `../rincones/secretos.js:montarRincones` | `web/universo.mjs`, `web/movil.mjs`, `juegos.test.mjs`, `accademia-sync.test.mjs` |
| `universo/` | [Señales locales](docs/minijuegos.md#señales-locales) → hitos cosméticos T1 | `senales.js` desde `fattoria/app.js:run`, `vicolo/carrera.js:result`, `bottega/accademia.js:end` y `rincones/secretos.js` | `universo.test.mjs`, `web/universo.mjs` |
| `coleccion/` | [La Collezione T1](docs/minijuegos.md#la-collezione-t1), 34 cromos, copias v1 y v2, fichas por ID | `temporada.js:progreso`, `catalogo.js:destino`, `album.js:montarAlbum`, `entrada.js` | `coleccion.test.mjs`, `juegos.test.mjs`, `web/coleccion.mjs` |
| `coleccion/` | [Sobres, hitos y forja](docs/minijuegos.md#sobres-forja-y-guardado) | `activacion.js`, `reglas.js:aplicar`, `archivo.js:turno`, `mesa.js`, `teatro.js`, `mesa.css` | `coleccion-reglas.test.mjs`, `web/coleccion-juego.mjs`, `web/universo.mjs` |
| `coleccion/` | [Guardado opcional y copia previa](docs/minijuegos.md#guardado-opcional-de-cuenta) | `cuenta.js:PanelCuenta`, `nube.js:CuentaT1`, `perfil.js`, `preferencia.js`, `archivo.js:respaldar` | `coleccion-sync.test.mjs`, `web/coleccion-cuenta.mjs` |
| `../functions/api/` | [GET y POST de T1](docs/ARCHITECTURE.md#cuenta-de-la-collezione) | `coleccion.js:onRequest`, `fattoria/_session.js:account`, `005_coleccion.sql` en `FATTORIA_DB` | `coleccion-api.test.mjs`, `soporte/coleccion.mjs`, `accademia-sync.test.mjs` |
| `coleccion/` y `patata/` | [Campañas web de T1](docs/minijuegos.md#campañas-web-de-t1), propuestas y vigencia | `canje.js:proponer`, `mesa.js:jugar`, `reglas.js:reproducir`, `../patata/campanas.js:ficha` | `web/campanas.mjs` |
| `../functions/api/` | [Canje y administración](docs/ARCHITECTURE.md#campañas-y-contadores) en `FATTORIA_DB` | `coleccion/{_comun,canje,campanas}.js`, `006_campanas.sql` | `coleccion-canje.test.mjs`, `panel-campanas.test.mjs` |
| `bottega/` | [Medición opcional](docs/bottega.md#medición-opcional) | `metricas.js:medir`, `busquedas` en `app.js` y `cuaderno.js`, `/api/metricas` | `panel-campanas.test.mjs`, `web/campanas.mjs` |
| `../scripts/` | [Simulación T1](docs/minijuegos.md#simulación-de-la-t1) | `simular-coleccion.mjs` con las reglas de la web | `node scripts/simular-coleccion.mjs` |
| `juegos/` | [Intros de invitación y demos](docs/minijuegos.md) | `catalogo.js`, `festival.js`, `sesiones.js`, `sesion.js`, `aventuras.js`, `estrenos.js`, `cine.js`, `compania.js`, `decorados.js`, `guiones.js`, `finales.js`, `../portada.js`, `../evento/index.html`, `../patata/events.js`, `../patata/panel.js` | `juegos.test.mjs`, `events.test.mjs` |
| `juegos/` | [Menús vectoriales y selección de intro en Patata](docs/minijuegos.md#cartelera) | `cartelera.js` → `selectorVisual`, `portada.js`, `escenas.js`, `vector.js`, `arte.js`, `rodaje.js`, `acentos.js` | `juegos.test.mjs`, manual |
| `juegos/` | [Catálogo de personajes y retratos](docs/minijuegos.md#personajes) | `elenco.js` → `retrato`, `compania.js`, `abuela.js`, `reparto.js`, `basilico.js`, `../vicolo/corredores.js` | `juegos.test.mjs`, `vicolo.test.mjs`, manual |
| `recoger/` | Carta y recogida con un mismo calendario | `pedido.js` → `iniciarRecogida`, `fechas`, `pizza.js`, `../../functions/api/_utils.js` → `bookingCutoff` | `web/pizzas.mjs`, `custom-pizzas.test.mjs` (precios) |
| `evento/` | Invitación y confirmación | `index.html`, `card.js` | `events.test.mjs` |
| `historia/` | Proceso de la pizza en siete pasos | `index.html`, `historia.js`, `historia.css` | `web/sobre-mi.mjs`, manual |
| `legal/` | Aviso, privacidad y cookies | `aviso-legal.html`, `privacidad.html`, `cookies.html`, `datos.js` | Manual |

`recoger/` pertenece a `/pizzas/`. La portada conserva `rincones/` y `secreto/`. El pedido carga solo la intro asignada tras validar la invitación. Desde `/universo/` los juegos integrados vuelven a los botones de `/#segreti`. Las carpetas por sí solas no tienen página de entrada.

## Atajos para archivos grandes

| Quiero cambiar | Ir directamente a |
|---|---|
| Precio, descuento o límites de una pizza | `functions/api/_pricing.js` → `priceItems`, `public/complementos.js` → `quote`, `functions/api/order.js` |
| Un mundo o capítulo | `public/bottega/accademia-atlas.js` → `worldLayout`, `public/bottega/accademia-escenas.js` → `centerpiece`, `public/bottega/accademia-campus.js` para el final |
| Una llave desbloqueable | `public/viaje.js` → `places` y `doors`, `public/rincones/secretos.js` → `corners` y `unlock` |
| Una acción de granja | `public/fattoria/game-rules.js` → `act`, `functions/api/fattoria/game.js`, `functions/api/fattoria/_tickets.js` para sorteos |

## Si vas a tocar…

| Trabajo | Lee primero | Continúa por |
|---|---|---|
| Arranque local, versiones o pruebas | [README.md](README.md) | `package.json`, `wrangler.toml` |
| API, login, administración, Workers o SQL | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Busca la ruta o el nombre de tabla |
| DOM, validación, cobros, premios o permisos | [docs/CONVENTIONS_AND_SECURITY.md](docs/CONVENTIONS_AND_SECURITY.md) | `functions/api/_middleware.js` y el manejador |
| Colores, tipografía, arte, tono o animación | [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) | CSS del espacio y su HTML |
| Módulo, enlace, endpoint, migración o test nuevo | [docs/INTEGRATION_GUIDE.md](docs/INTEGRATION_GUIDE.md) | Sigue la lista de cierre |
| Decisión estructural o cambio de contrato | [docs/DECISIONS.md](docs/DECISIONS.md) | Añade una decisión si procede |
| Biblioteca, grupos, fórmulas o ensayos | [docs/bottega.md](docs/bottega.md) | `public/bottega/biblioteca-data.js` |
| CAD, equipos o biografía | [docs/officina.md](docs/officina.md) | `public/bottega/officina.js` |
| Preguntas, mundos, secretos o sincronización | [docs/accademia.md](docs/accademia.md) | `content/accademia/editar.py` o `public/viaje.js` |
| Datos reales del negocio, alérgenos o legal | [PENDIENTES.md](PENDIENTES.md) | `public/config.js` |

## Reglas de oro

1. Conserva el estilo del módulo y sus rutas, fragmentos, IDs y claves guardadas. No introduzcas frameworks ni bundlers sin permiso.
2. Mantén en el servidor precios, descuentos, cupo, identidad, permisos y economía. Nunca aceptes totales, premios o un propietario declarados por el cliente.
3. Valida tipos y límites. Usa `textContent` para texto externo, parámetros `prepare().bind()` en D1 y `await isAdminAuthorized(request, env)` para operaciones del panel. No publiques secretos.
4. Escoge `env.DB` o `env.FATTORIA_DB` por dominio. Usa `--local` para pruebas. Conserva escrituras condicionales, revisiones y protección ante reintentos. Un lote solo cubre una base.
5. Prueba con Node 24. Ejecuta primero el archivo afectado, por ejemplo `node --test tests/bottega.test.mjs`, y después `node --test tests/*.test.mjs`. Compara los fallos con la base. Revisa cambios visuales en móvil, teclado y movimiento reducido.
6. **Cada vez que añadas o cambies un módulo, endpoint o tabla, actualiza en el mismo cambio el documento correspondiente en `docs/`.** Registra módulos y pruebas aquí, rutas y tablas en [arquitectura](docs/ARCHITECTURE.md) y cambios de arranque en el README. Mantén los punteros breves.

## Alertas para ahorrar lecturas y evitar errores

- Edita `public/index.html` para la portada y `public/pizzas/index.html` para el pedido. El `index.html` de la raíz difiere. Para `/historia/` comprueba los archivos de la subcarpeta.
- Busca por símbolo con salida acotada, por ejemplo `rg -n --max-columns 160 --max-columns-preview 'submitOrder|loadMenuSettings' public/portada.js`. Evita abrir en bloque la geometría y los perfiles de `public/patata/*-a1.js`, los SVG y los JSON de mundos. Edita preguntas en `content/accademia/` y regenera.
- El script `dev` cambia el enlace local de D1. Sigue el README. `schema.sql` por sí solo deja tablas fuera. La vista previa comparte una base para los dos enlaces. Consulta [alertas y deuda técnica](docs/ARCHITECTURE.md#alertas-y-deuda-técnica).
