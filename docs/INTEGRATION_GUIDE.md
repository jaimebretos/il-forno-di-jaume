# Cómo integrar una sección, herramienta o minijuego

[Mapa](../AGENTS.md) · [Arranque local](../README.md#arranque-local) · [Diseño](DESIGN_SYSTEM.md) · [Seguridad](CONVENTIONS_AND_SECURITY.md)

Antes de empezar, especifica qué hará el visitante, desde dónde llegará, cómo volverá, qué estado debe persistir y qué prueba demostrará que funciona. Usa el caso más cercano de esta tabla. Los pasos de API y SQL solo aplican cuando el módulo los necesita.

## 1. Elige la entrada

| Necesidad | Referencia real | Qué modificar |
|---|---|---|
| Página autónoma | [public/fattoria/index.html](../public/fattoria/index.html), [public/bottega/index.html](../public/bottega/index.html) | Crea una subcarpeta de `public/` con el nombre corto del espacio en minúsculas. Usa `index.html`, una hoja local y un módulo de entrada como `app.js`. El nombre de la carpeta da la URL. |
| Herramienta de la biblioteca | `/bottega/#TOOL-02/ddt` | Registra la ficha en [biblioteca-data.js](../public/bottega/biblioteca-data.js), implementa el montaje en [tools.js](../public/bottega/tools.js) y aísla los cálculos en [calculator.js](../public/bottega/calculator.js). |
| Juego breve de portada | [public/rincones/juegos.js](../public/rincones/juegos.js) | Reutiliza el diálogo `#place-game` y conecta la acción del espacio. Si necesita pantalla propia, estudia [public/vicolo/index.html](../public/vicolo/index.html) y [pista.js](../public/vicolo/pista.js). |
| Nuevo contenido de la aventura | [docs/accademia.md](accademia.md) | Edita originales en `content/accademia/`. Para cambiar reglas o interfaz, trabaja en `public/bottega/accademia-rules.js` o `public/bottega/accademia.js`. |
| Nueva operación del obrador | [public/patata/index.html](../public/patata/index.html) y [panel.js](../public/patata/panel.js) | Añade la interfaz al panel, conserva su política de scripts y exige autorización en la función del servidor. |

Los nombres reflejan el dominio. Por ejemplo, `game-rules.js` concentra reglas, `biblioteca-data.js` agrupa datos y `estanteria-art.js` dibuja. Sigue el patrón del espacio afectado. Usa rutas relativas con extensión en importaciones ES y rutas desde `/` para saltar a otra sección.

## 2. Monta la vista y conéctala a la navegación

1. Empieza por el HTML del módulo de referencia. Conserva `lang="es"`, viewport, título propio, favicon, enlace a `/`, un titular y un `main` reconocible. Usa `type="module"` para una entrada ES. Comprueba que el retorno a `/#pedido` siga funcionando cuando proceda.
2. Carga la hoja local y [movimiento.css](../public/movimiento.css) si quieres las transiciones comunes. Reproduce solo las variables necesarias de la [paleta del espacio](DESIGN_SYSTEM.md#paleta-y-alcance). Delimita las reglas del nuevo componente para que sus botones y títulos no alteren otras secciones.
3. En [public/index.html](../public/index.html), busca `id="la-bottega"`, `id="la-fattoria"` y `id="el-obrador"`. Para otra entrada visible, sigue `.forno-place`, da IDs únicos a sección y título, conecta `aria-labelledby` y enlaza imagen y llamada a la misma URL. Actualiza los accesos rápidos pertinentes. Evita duplicar el código de `index.html` de la raíz.
4. Si el acceso es un enlace, deja un `href` funcional sin animación. Si abre un juego, usa un botón con `aria-haspopup="dialog"`. Devuelve el foco al cerrarlo. Para un espacio secreto sigue el apartado siguiente y oculta el acceso hasta el descubrimiento.
5. Comprueba la página por URL directa, desde portada, con recarga y con Atrás. Para páginas públicas indexables revisa URL canónica y [public/sitemap.xml](../public/sitemap.xml). Respeta el tratamiento de páginas ocultas de [robots.txt](../public/robots.txt) y [public/_headers](../public/_headers).

### Cabecera compartida

La portada usa la cabecera y enlaza directamente a `/pizzas/`. Conserva la marca de invitación, el acceso a `/#cuenta` y el pie legal. El pedido conserva el acceso a la bolsa, el código y la cuenta opcional en la reserva. La barra inferior aparece al añadir productos. `navegacion/visita.js` reúne cuenta, ayuda y preferencias. `trasAviso` espera a que se cierre la elección de cookies antes de mostrar la gestión, los errores de QR o la intro.

### Abrir días de recogida

En [Patata](../public/patata/index.html), entra en **Fechas → Fechas y capacidad**, elige una fecha nueva y pulsa **Guardar**. Los valores iniciales son seis pizzas al día, seis por franja, recogida de 20:30 a 21:00 y cierre doce horas antes, a las 08:30 de Pamplona. Son editables. Guardar una fecha existente actualiza y vuelve a abrir esa jornada. Comprueba primero las reservas y el horario en la tabla. Para suspenderla utiliza **Cerrar**.

El panel admite varias franjas separadas por comas. Cada etiqueta debe empezar por la hora local, por ejemplo `19:30 - 20:00`. El cierre se cuenta desde la primera recogida del día. [La carta](../public/recoger/pedido.js) consulta `/api/dates` al entrar y al abrir la bolsa. Las fechas se administran en Patata sin editar el HTML ni desplegar. [Las pruebas](../tests/web/pizzas.mjs) cubren la selección, el cambio de cupo y el alta desde el panel.

Usa [el ejemplo aislado](../tests/web/cabecera.html) y [el mapa de destinos](fase-2-web.md). En el documento anfitrión carga `/fonts/forno.css` y `/navegacion/cabecera.css`. Deja el salto a contenido antes de un `header` reservado al módulo, un `main` enfocable y el pie con privacidad, aviso y cookies. En [Sobre mí](../public/sobre-mi/pagina.js), `biografia` marca la sección activa. En el menú compartido Juegos y secretos abre `/universo/`, Taller abre `/bottega/#taller` y Sobre mí abre `/sobre-mi/`.

```js
import {montarCabecera} from '/navegacion/cabecera.js';
montarCabecera(document.querySelector('header'), 'cuaderno');
```

El segundo argumento es opcional. Marca `aria-current` con `cuaderno`, `taller`, `juegos`, `biografia`, `pizzas` o `cuenta`. Monta una vez por documento. El HTML se construye con valores internos. Mantén destinos fijos y deja la cuenta a cargo de su vista. Al activar una nueva ruta cambia el enlace y su expectativa en [cabecera.mjs](../tests/web/cabecera.mjs). Mantén [las entradas antiguas](../tests/web/rutas.mjs) y ejecuta [la comparación móvil](../README.md#compatibilidad-de-la-web).

### Precios de las invitaciones

En Patata → Carta → Precios de la carta, el interruptor afecta a todas las modalidades de Pizzas. Sin la clave `prices_enabled` en `app_settings` o con el valor `false`, la carta oculta los importes y el servidor registra a cero cada línea, incluidos suplementos, bebidas y postres. No requiere migración.

El panel conserva las tarifas para poder reactivarlas. Se aplica el ajuste vigente al reservar, también para códigos anteriores. Los códigos creados con precios desactivados no llevan un descuento adicional. Al reactivar los precios vuelven a aplicarse las tarifas y los descuentos guardados. Una carta gratuita abierta debe actualizarse antes de enviar un pedido con precios. Los pedidos ya registrados conservan sus importes originales.

### Probar la carta sellada y el resguardo

1. Sigue el [arranque local con Node 24 y las dos D1](../README.md#arranque-local). Usa `SITE_URL="http://127.0.0.1:8788"` y un `ADMIN_SECRET` ficticio en `.dev.vars`, sin credenciales de mensajería. Inicializa la carta antes del panel. Se reutiliza `DB.app_settings` sin migración.
2. En [Patata local](http://127.0.0.1:8788/patata/) abre un día futuro en **Fechas**. En **Códigos QR** elige **Carta sellada**, máximo 2 pizzas y nombre «María José». La etiqueta es privada. **Vista previa** usa [el mismo sobre](../public/recoger/carta-sellada.js) y ambas salidas vuelven al panel sin emitir códigos.
3. Pulsa **Generar QR**. Abre el enlace copiado o decodifica el QR en el equipo local. Ambos llevan a `/?codigo=…`. Tras decidir sobre cookies, toca el lacre o pulsa Enter. Prueba Escape y vuelve a abrir el sobre desde la carta. **Ir a la carta** y **Ver la carta** mantienen el código. El altavoz permite silenciar la apertura hasta recargar la página. Prueba también sin nombre y con movimiento reducido. En ese caso la carta aparece al instante y se omite el audio.
4. Elige una pizza y una franja. Usa «Cliente ficticio» y `+12025550123`. Al registrar el pedido aparece «Reserva recibida». Comprueba la descarga del calendario. Valida en Patata y abre **Cambiar franja o cancelar reserva** para leer «Reserva confirmada». Reabrir el QR usado devuelve 410.
5. Con el servidor local activo, `node --test tests/web/pizzas.mjs` simula también un pedido ya validado, una caída del servidor, una respuesta incompleta y un doble clic. [Las pruebas de API](../tests/fattoria-v2.test.mjs) verifican el consumo único y la privacidad del nombre.

### Imprimir el sello del horno

1. En **Patata → Códigos QR** genera una invitación o pulsa **Ver QR** en el historial. Puedes escribir un nombre en **Nombre en la tarjeta** antes de descargar o compartir la imagen. Si lo dejas vacío, la dedicatoria dirá «Una pizza para ti». El nombre solo aparece en la imagen y se pierde al cerrar la vista. El PNG, el enlace y el 3MF usan el mismo destino. Descargar el archivo no gasta la invitación. Trátalo como un enlace privado.
2. Pulsa **Ver llavero** y luego **Ver reverso**. Para probar en local usa datos ficticios y configura `SITE_URL` con un origen HTTPS corto, sin abrir el destino. El archivo admite enlaces de hasta 62 caracteres ASCII. Con el dominio habitual y un código de 13 caracteres, el QR mide 29 módulos de 0,76 mm y deja cuatro módulos libres alrededor. Los enlaces de más de 53 bytes llevan una matriz de 33 módulos. Comprueba la lectura en la primera pieza física antes de imprimir una serie.
3. Pulsa **Descargar llavero 3D · 3MF**. En Bambu Studio abre el proyecto completo, sin separar por color ni escalarlo. Debe mostrar un único objeto de 35 × 35 × 3,6 mm. El taladro superior izquierdo mide 4 mm y se usa con una anilla metálica de unión. El QR queda a ras de la placa y el relieve del horno mira hacia arriba.
4. Comprueba los cuatro PLA del AMS Lite en orden de proyecto. El 1 es burdeos, el 2 dorado, el 3 marfil claro y el 4 negro. El perfil parte del ajuste A1 de 0,4 mm de Bambu Studio 02.09.02.65 con capas de 0,20 mm, tres paredes, generador Arachne y sin soportes. Revisa la placa y los perfiles de las bobinas antes de laminar. Verifica las tres primeras capas del QR y las dos últimas del sello. La torre de purga se retira al terminar.

[El generador](../public/patata/scatolina-a1.js) cierra el dorso con la matriz de cada enlace y asigna los filamentos a los triángulos. [La matriz](../public/patata/matriz-qr.js) y la compresión conservan sus licencias. Para cambiar el relieve, edita [la geometría](../scripts/sello-a1.py) y ejecuta `python3 scripts/sello-a1.py` con Shapely 2.1 o posterior y GEOS ≥ 3.10. Guarda el resultado en `public/patata/sello-a1.js`. [El perfil](../public/patata/perfil-a1.js) procede de los ajustes del proyecto A1. No contiene trayectorias laminadas ni debe sustituirse con datos de una cuenta. Ejecuta `node --test tests/sello-a1.test.mjs` y la prueba de [Pizzas](../tests/web/pizzas.mjs) con Pages local. Verifica el propio 3MF en Bambu Studio cuando cambies la geometría, los materiales o el perfil.

### Ejemplo de integración en La Bottega

- Para [añadir una cocina](bottega.md#añadir-una-cocina), conserva el detalle en su catálogo original. Regenera los metadatos públicos con `npm run prepare` y comprueba `tests/cuaderno.test.mjs` y `tests/web/cuaderno.mjs`.
- Para [añadir una tarea al Taller](bottega.md#taller-por-tareas), enlaza la ficha o herramienta que ya gestiona el dato. Mantén la comprobación de `navigation` tras cada carga diferida y prueba cambios rápidos de fragmento.
- Sigue `TOOL-02` desde [biblioteca-data.js](../public/bottega/biblioteca-data.js). El grupo pertenece a un espacio mediante `spaces` y `owner`. Para otra ficha conserva el formato de `add(id,group,title,summary,links,extra)`, asigna ID único y usa enlaces a fichas reales.
- Comprueba `route()` en [app.js](../public/bottega/app.js). Resuelve alias y separa ficha y subruta. `#calculadora` sigue apuntando a `TOOL-02` y `#ddt` a `TOOL-02/ddt`. Conserva enlaces antiguos al renombrar.
- Localiza `mountTool`, conecta los controles y presenta resultados con `role="status"`. Verifica buscador y relaciones en [indexer.js](../public/bottega/indexer.js), índice móvil, unidades, límites y redondeo. Sigue [bottega.md](bottega.md) y, para CAD, [officina.md](officina.md).

### Juegos y secretos

Conserva la entrada de la demo en `/juegos/?juego=<id>` y añade el género en [cartelera.js](../public/juegos/cartelera.js). La misma `galeria` sirve a la sala, a [Universo](minijuegos.md#juegos-y-secretos) y al selector de Patata. Comprueba el filtro, la animación única y la vuelta a la tarjeta con el teclado. Mantén en el espacio de origen el guardado, las reglas, el sonido y los botones integrados. Para una colección derivada de una llave, usa el mismo destino de `corners` solo cuando lo permita `doors`.

Para [La Collezione](minijuegos.md#la-collezione-t1) conserva los ID de temporada al modificar títulos o al reordenar una familia. Usa `montarAlbum(ids)` con identificadores de cromo y resuelve las fichas desde el catálogo local. El enlace en Universo, la ruta y el consumo de señales comparten `activacion.js`. Para obtener cartas usa [el motor de T1](minijuegos.md#sobres-forja-y-guardado) desde `archivo.js:turno` y presenta el resultado tras la confirmación. Verifica con y sin llave y después de un cambio de perfil. Prueba [fichas](../tests/web/coleccion.mjs), [sobres y copias](../tests/web/coleccion-juego.mjs) y los juegos de origen.

Para [guardar T1 en cuenta](minijuegos.md#guardado-opcional-de-cuenta) conserva la elección explícita y el modo invitado. Mantén en el servidor las intenciones permitidas y la escritura por titular, temporada y revisión. Si cambia el formato, prueba el registro v1 anterior, la vista previa y la [reproducción en servidor](ARCHITECTURE.md#cuenta-de-la-collezione) con dos dispositivos. Ejecuta `coleccion-api`, `coleccion-sync`, `accademia-sync` y [el recorrido de cuenta](../tests/web/coleccion-cuenta.mjs).

Para [campañas web](minijuegos.md#campañas-web-de-t1) conserva la correspondencia única entre campaña y destacado de T1 en D1. No reutilices un destacado para una segunda campaña de esta temporada. Su ID identifica también la operación local. Prueba [canje](../tests/coleccion-canje.test.mjs), [panel](../tests/panel-campanas.test.mjs) y [confirmación en navegador](../tests/web/campanas.mjs). Mantén fuera de `public/` el listado de códigos. Repite la [comprobación local de agregados](../README.md#campañas-de-prueba).

### Ejemplo de juego con una llave en portada

1. Busca los botones `.place-play` con `data-game="memory"` y `data-game="oven"`. `rincones/puertas.js` importa `jugar` al pulsar y emite `forno:partida` al abrir. En `rincones/juegos.js`, `start()` distingue hoy esos dos casos. Añade la rama explícita para el nuevo juego o acabará abriendo el horno. Conserva la limpieza de `dispose` al repetir y salir.
2. Define cómo se consigue la llave. [viaje.js](../public/viaje.js) mantiene `places` para descubrimientos guardados y `doors(s)` para los derivados de la partida. Por ejemplo, una postal abre `album`. Elige una de las dos formas según el estado que ya exista.
3. En [rincones/secretos.js](../public/rincones/secretos.js), registra en `corners` el mismo identificador, nombre, acción, destino fijo, color e ilustración. Revisa `unlock` y el manejo de clics para llaves sin URL. Los eventos `forno:cell`, `forno:ticket` y `forno:brigade` muestran el patrón de comunicación.
4. Prueba que `#segreti` no revele nada antes del hallazgo, que la llave se abra tras recargar y que no aparezca en otra cuenta. Si afecta a sincronización, amplía [accademia-sync.test.mjs](../tests/accademia-sync.test.mjs). Mantén fuera de esta vía la economía y las invitaciones.

## 3. Conecta solo los datos que necesitas

| Dato | Fuente y uso |
|---|---|
| Negocio, datos legales y visualización | [public/config.js](../public/config.js) expone `window.IFJ_CONFIG`. Una cadena vacía mantiene oculto un dato pendiente. Revisa [PENDIENTES.md](../PENDIENTES.md). |
| Carta, bases y precios | [menu-config.js](../public/menu-config.js) expone `IFJ_MENU`. `loadMenuSettings` en `/pizzas/` aplica `/api/menu-settings`. Si cambian las reglas, revisa [la tarificación del servidor](../functions/api/_pricing.js) y el editor del panel. |
| Extras y recogida | [complementos.js](../public/complementos.js), [recoger/pizza.js](../public/recoger/pizza.js) y [recoger/pedido.js](../public/recoger/pedido.js). Conserva sus dependencias y `iniciarRecogida(state, pizzaCount)`. |
| Identidad y progreso | Carga [auth-client.js](../public/auth-client.js) antes del módulo que espera `window.ifjAuthReady`. Para las llaves usa [pasaporte.js](../public/pasaporte.js). Comprueba también el caso sin sesión. |
| Banco de preguntas | `cuaderno.txt`, `encargos.txt`, `mediciones.txt` y `desenlaces.txt` en [content/accademia/](../content/accademia/). Conserva IDs publicados como `AC-W01-C01-M01-Q01`. Regenera solo si has cambiado el banco. |

```sh
python3 content/accademia/editar.py
node --test tests/accademia*.mjs
git diff --stat -- public/bottega/accademia-content
```

Revisa el manifiesto y los mundos modificados. Los JSON se generan en `public/bottega/accademia-content/`. Si varía el número de mundos o paradas, ajusta también el catálogo ligero de `public/viaje.js` y comprueba la compatibilidad con partidas anteriores.

## 4. Añade una operación de API si hace falta

1. Consulta [las rutas existentes](ARCHITECTURE.md#api). Elige el recurso, método, quién puede invocarlo, datos de entrada, salida, límites y estados de error. Reutiliza la ruta existente si la operación pertenece a ese contrato.
2. Para una ruta nueva crea el archivo bajo `functions/api/` con el nombre del recurso. Ejemplo real, `functions/api/fattoria/orders.js` atiende `/api/fattoria/orders`. Usa `onRequestGet`, `onRequestPost` y equivalentes, o `onRequest` con lista explícita de métodos y 405 como en [events.js](../functions/api/events.js). Reserva el prefijo `_` para auxiliares.
3. Revisa [_middleware.js](../functions/api/_middleware.js) y los [límites](CONVENTIONS_AND_SECURITY.md#peticiones-y-cabeceras). El filtro se aplica por ubicación. No lo llames dos veces. Para operaciones con origen estricto comprueba `sameOrigin` antes de escribir.
4. Importa `json`, `errorJson` y, para el panel, `isAdminAuthorized` desde [_utils.js](../functions/api/_utils.js). Este último delega en [_admin.js](../functions/api/_admin.js). Para datos por cuenta usa `account` y trata `SessionError` como en [fattoria/orders.js](../functions/api/fattoria/orders.js).
5. Valida tipos, rangos, propiedad, estado anterior y permisos antes de modificar nada. Usa consultas preparadas. Protege escrituras concurrentes con una condición y comprueba `meta.changes`. Define qué ocurre si la petición se repite.
6. Conecta la vista con `fetch` al mismo origen. Usa `application/json` para cuerpos JSON y `apiHeaders()` en el panel. Gestiona espera, éxito, error y reintento. Documenta ruta, verbo, acceso y efectos en [arquitectura](ARCHITECTURE.md#api).

Ejemplo reducido de la protección de [GET de pedidos](../functions/api/order.js). Es una operación existente de administración. Para otro recurso limita la consulta a los campos que necesite el destinatario.

```js
import { json, errorJson, isAdminAuthorized } from "./_utils.js";

export async function onRequestGet({ request, env }) {
  if (!await isAdminAuthorized(request, env)) return errorJson("No autorizado.", 401);
  const { results } = await env.DB.prepare(
    "SELECT * FROM orders ORDER BY service_date ASC, pickup_slot ASC, created_at DESC LIMIT 250"
  ).all();
  return json({ ok: true, orders: results });
}
```

## 5. Añade una migración si cambia D1

1. Identifica el enlace por [tabla y dominio](ARCHITECTURE.md#d1). Las migraciones 002 a 006 corresponden a `FATTORIA_DB`. `schema.sql` inicializa `DB`. En producción son bases distintas. No apliques en bloque la carpeta a ambas.
2. Revisa `ls migrations` y crea el siguiente archivo libre siguiendo el formato de tres cifras, guion bajo y descripción en minúsculas de [004_aventura.sql](../migrations/004_aventura.sql). Señala qué enlace necesita. Mantén las migraciones ya aplicadas.
3. Define clave, nulabilidad, restricciones e índices según las consultas. Para crear tablas e índices sigue `IF NOT EXISTS` cuando corresponda. En cambios sobre datos existentes documenta cómo migrar, comprobar y recuperar los valores anteriores.
4. Aplica en local tras preparar el esquema base. El ejemplo usa el archivo y enlace reales de la aventura. Para tu cambio sustituye ambos por los que acabas de revisar.

```sh
npx wrangler d1 execute FATTORIA_DB --local --file=./migrations/004_aventura.sql
npx wrangler d1 execute FATTORIA_DB --local --command="PRAGMA table_info(aventura_partidas)"
```

5. Comprueba una base vacía y una con filas anteriores. Actualiza las pruebas que crean el esquema en memoria, [README.md](../README.md#arranque-local) y la [tabla D1](ARCHITECTURE.md#d1). La ejecución remota es una operación aparte. Describe el orden de migración, despliegue y recuperación antes de tocar datos reales.

## 6. Añade y ejecuta pruebas

Crea el archivo del módulo en `tests/` con sufijo `.test.mjs`. Usa `node:test` y `node:assert/strict`. Ejemplo autocontenido para probar el contrato existente de puertas sin cargar el navegador.

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { doors, normalize } from '../public/viaje.js';

test('La llave del horno solo se muestra después de descubrirla', () => {
  const state = normalize();
  assert.equal(doors(state).has('oven'), false);
  state.places.push('oven');
  assert.equal(doors(normalize(state)).has('oven'), true);
});
```

| Qué cambia | Prueba de referencia | Cobertura mínima para el cambio |
|---|---|---|
| Cálculos o contenido | [bottega.test.mjs](../tests/bottega.test.mjs), [accademia.test.mjs](../tests/accademia.test.mjs) | Caso normal, extremos, dato inválido e IDs enlazados |
| API y permisos | [events.test.mjs](../tests/events.test.mjs), [accademia-sync.test.mjs](../tests/accademia-sync.test.mjs) | Invoca el manejador con `Request` y `env` de prueba. Verifica acceso válido, rechazo, cuerpo inválido y conflicto. Prueba también el middleware si depende de él. |
| Escritura D1 y economía | [fattoria-v2.test.mjs](../tests/fattoria-v2.test.mjs), [custom-pizzas.test.mjs](../tests/custom-pizzas.test.mjs) | Sigue `createDb()` con `DatabaseSync(':memory:')` y adaptador D1. Comprueba reintento, doble uso y efecto en filas. Simula servicios externos. |
| Interfaz | [Sistema de diseño](DESIGN_SYSTEM.md) | Recorre la tarea en móvil y escritorio, con teclado, movimiento reducido, vuelta y recarga. Verifica que los controles sigan accesibles al cerrar diálogos. |

```sh
node --test tests/accademia-sync.test.mjs
node --test tests/*.test.mjs
git diff --check
git status --short
```

Para una edición de recetas o personajes sigue [Paquetes del Cuaderno](paquetes.md). `npm run prepare` regenera el índice. Comprueba ID, perfil antiguo, destinos, consentimiento y posición al volver. Las fichas nuevas se prueban con `node --test tests/edicion.test.mjs` y el recorrido de `tests/web/cuaderno.mjs`.

## Lista de cierre

- [ ] La entrada, el enlace directo y el retorno funcionan. La pantalla tiene estados de carga, vacío y error si corresponden.
- [ ] Se han verificado el estilo del espacio, los textos, el foco, el tamaño móvil y la alternativa sin movimiento.
- [ ] Los permisos se comprueban en el servidor. No hay secretos, datos reales ni destinos arbitrarios en el cambio.
- [ ] Se han probado reintentos, concurrencia, datos antiguos y los enlaces D1 que intervienen. Si hay migración, se conoce el orden de aplicación.
- [ ] Se ejecutaron las pruebas afectadas y la suite. Se compararon los resultados con la [referencia de partida](../README.md#pruebas).
- [ ] [AGENTS.md](../AGENTS.md) localiza módulo y prueba. Se han actualizado las guías afectadas de `docs/`, la matriz de API y el esquema cuando proceda.
- [ ] Si cambia una decisión de arquitectura, se ha registrado en [DECISIONS.md](DECISIONS.md). El resumen de entrega indica cambios, comprobaciones y limitaciones.

### Ilustraciones de ingredientes en Patata

En **Carta → Ingredientes disponibles** escribe el nombre, indica categoría y precio y pulsa **Elegir imagen**. Busca por nombre o grupo. Elige el dibujo, pulsa **Añadir** y después **Guardar cambios**. Para cambiar el dibujo de un ingrediente personalizado, pulsa el icono con el lápiz y guarda. Escape cancela la selección. Los dibujos se pueden reutilizar y no dan de alta productos por sí mismos.

La biblioteca `artGroups` de [Patata](../public/patata/panel.js) combina ilustraciones adicionales con la carta base. Los SVG tienen un área de 48 × 48. La yema se dibuja una vez por dosis, centrada o en pareja. [La API](../functions/api/menu-settings.js) reconoce la antigua «Yema de huevo» por identificador y nombre, incorpora el alérgeno huevos y sustituye la albahaca automática. La elección manual de otro dibujo tiene prioridad. Las ilustraciones no determinan los alérgenos de los ingredientes nuevos.
