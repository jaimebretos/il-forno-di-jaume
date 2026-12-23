# Il Forno di Jaume

[Il Forno di Jaume](https://fornodijaume.com/) reúne una pizzería por invitación QR, su panel de reservas, la biblioteca de La Bottega y los juegos de La Accademia y La Fattoria. La web está hecha con HTML, CSS y JavaScript. Cloudflare Pages sirve [public/](public/) y ejecuta [las funciones de la API](functions/api/). Los datos se guardan en dos bases D1.

**Para localizar código y pruebas**, abre [AGENTS.md](AGENTS.md). Si vas a encargar o añadir un módulo, empieza por la [guía de integración](docs/INTEGRATION_GUIDE.md).

## Arranque local

Desde la raíz del repositorio usa **Node.js 24** con npm. Los tests usan `node:sqlite`. [package.json](package.json) incluye Wrangler 3 como dependencia de desarrollo. El frontend se sirve directamente. El árbol actual no incluye un archivo de bloqueo de npm.

### 1. Instala y prepara las dos bases locales

```sh
npm install --no-package-lock
npm run db:init:local
npx wrangler d1 execute FATTORIA_DB --local --file=./migrations/002_la_fattoria.sql
npx wrangler d1 execute FATTORIA_DB --local --file=./migrations/003_la_fattoria_phase2.sql
npx wrangler d1 execute FATTORIA_DB --local --file=./migrations/004_aventura.sql
npx wrangler d1 execute FATTORIA_DB --local --file=./migrations/005_coleccion.sql
npx wrangler d1 execute FATTORIA_DB --local --file=./migrations/006_campanas.sql
```

La instalación ejecuta `npm run prepare`. Con Node 24, [el generador del Cuaderno](scripts/cuaderno.mjs) lee los catálogos del repositorio y escribe `public/bottega/recetas-publicas.js`. Después [las páginas públicas](docs/bottega.md#páginas-públicas) se generan en `public/recetas/` y `public/calculadora/`. Si has desactivado los scripts de npm o editas las recetas, ejecútalo expresamente. Guarda el índice junto con los cambios de origen. En un clon limpio, `git diff --exit-code -- public/bottega/recetas-publicas.js` debe quedar vacío tras regenerar.

El primer script SQL aplica [schema.sql](schema.sql) a la base de reservas. Las cinco migraciones preparan granja, aventura, colección y campañas. Las seis campañas se crean en pausa. Los datos locales persisten en `.wrangler/state`. Los comandos `npm run db:init:remote` y `npm run deploy` afectan a Cloudflare y quedan fuera de este arranque.

### 2. Inicia Pages y las funciones

```sh
npx wrangler pages dev public --persist-to=.wrangler/state --ip=127.0.0.1 --port=8788
```

Este comando toma ambos enlaces D1 de [wrangler.toml](wrangler.toml). Con Wrangler 3.114.17, `npm run dev` fija `--d1=DB` y abre una base local distinta de la que prepara `db:init:local`.

### 3. Inicializa la carta y comprueba la API

En otra terminal, ejecuta primero la consulta de carta. Crea `app_settings` si falta y aplica la revisión de precios pendiente. En una instalación nueva se espera HTTP 200 en las tres consultas.

```sh
curl -i http://127.0.0.1:8788/api/menu-settings
curl -i http://127.0.0.1:8788/api/dates
curl -i http://127.0.0.1:8788/api/fattoria/settings
```

Abre [la portada local](http://127.0.0.1:8788/), [Pizzas](http://127.0.0.1:8788/pizzas/), [La Bottega](http://127.0.0.1:8788/bottega/) o [La Accademia](http://127.0.0.1:8788/bottega/accademia/). Para revisar solo los estáticos puedes usar `python3 -m http.server 8080 --directory public`. Ese servidor carece de API.

### Configuración opcional

| Para probar | Configuración |
|---|---|
| Panel en `/patata/` | Define `ADMIN_SECRET` con un valor de prueba en `.dev.vars` antes de iniciar Wrangler. Está excluido de Git. Inicializa primero la carta. |
| QR y enlaces de gestión | Revisa `SITE_URL` y usa el origen local para las pruebas. Los valores del TOML incluyen el dominio real. Usa datos ficticios y evita enviar mensajes. |
| Cuenta y partida sincronizada | Usa un proyecto de prueba de Supabase con `SUPABASE_URL` y `SUPABASE_ANON_KEY` publicable, y permite el retorno a `/auth/callback/` en el origen local. El cliente obtiene la configuración desde `/api/auth/config`. |
| Avisos de pedidos | Las credenciales de WhatsApp Cloud son opcionales para el recorrido local. Consulta [reservas y avisos](docs/ARCHITECTURE.md#reserva-cancelación-y-avisos) antes de habilitarlos. |

### Bottega de Asia

[Asia](docs/asia.md) se sirve desde otro origen sin D1 ni cuenta. Con Node 24, desde la raíz, ejecuta `python3 -m http.server 8263 --directory "$(node asia/preparar.mjs)"`. Abre [el portal](http://localhost:8263/#portal) o [la Accademia](http://localhost:8263/#accademia). Repite la preparación al editar los archivos.

## Pruebas

```sh
node --test tests/bottega.test.mjs tests/cuaderno.test.mjs tests/asia*.test.mjs tests/estanteria.test.mjs
node --test tests/accademia*.mjs
node --test tests/*.test.mjs
```

La última orden ejecuta la suite completa. Para editar el banco de preguntas también necesitas Python 3.11 o posterior. Sigue [la guía de La Accademia](docs/accademia.md) antes de regenerarlo.

La prueba de asociación del pedido habilita las pizzas personalizadas en su base de prueba. Para el reloj de La Fattoria ejecuta `node --test tests/fattoria-clock.test.mjs`.

### Compatibilidad de la web

Consulta el [dictamen por módulo y el ensayo de reversión](docs/salida-web.md) antes de proponer una salida. Para repetir la comparación, conserva el código de pruebas de la rama y cambia solo el servidor local de Pages. Con `main` en 8788 usa `FORNO_REFERENCIA=main node --test tests/web/movil.mjs`. Con la candidata en 8788 ejecuta `node --test tests/web/movil.mjs`. `FORNO_RECURSOS=1` muestra las rutas de la primera muestra sin consultas. Usa dos bases locales separadas incluso al probar la versión anterior.

En un clon de `fase-2-web`, sigue [el arranque local](#arranque-local) con Node 24, las dos D1 vacías y los tres HTTP 200. Usa `SITE_URL="http://127.0.0.1:8788"` en el archivo local `.dev.vars`, sin credenciales. Mantén Pages en 8788 y arranca Asia en otra terminal desde la raíz.

```sh
python3 -m http.server 8263 --bind 127.0.0.1 --directory "$(node asia/preparar.mjs)"
```

En una tercera terminal instala Chromium para Playwright una vez o define `CHROMIUM_PATH` con la ruta de un Chromium compatible. Las pruebas de navegador son independientes de la suite de Node.

```bash
npx playwright install chromium --only-shell
node --test tests/{salida,events,custom-pizzas,juegos,fattoria-v2,accademia-sync,caso-404,estanteria,asia}.test.mjs
node --test tests/{bottega,taller,sobre-mi,cuaderno,asia-festival,asia-farol}.test.mjs
node --test tests/{universo,coleccion,coleccion-reglas,coleccion-api,coleccion-sync,coleccion-canje,panel-campanas,vicolo,calabozo,accademia,accademia-aventura,fattoria-clock}.test.mjs
npm run test:web
node --test tests/*.test.mjs
```

[El entorno de prueba](tests/web/entorno.mjs) solo deja salir lecturas locales de estáticos, carta y fechas. Simula autenticación, recursos externos y datos privados. El test de reservas intercepta los avisos en memoria. [La cabecera aislada](tests/web/cabecera.html) se sirve desde Playwright, fuera de `public/`. [Las medidas](tests/web/movil.mjs) usan tres contextos limpios por ruta, pantalla táctil de 360 × 800, DPR 2, movimiento normal y red local sin limitación. Incluyen cuerpos descomprimidos, peticiones, errores, primer contenido visible (FCP) y fin de carga en ms. Se espera a la red en reposo y las fuentes. En los QR antiguos se cuentan los dos documentos. `carga` y `fcp` corresponden a la navegación final y `hastaCarga` incluye el salto desde la entrada original. [La prueba de salida](tests/web/salida.mjs) abre las 21 demos y las 21 intros con invitación ficticia, y verifica que las rutas públicas funcionan sin pedir. [Pizzas](tests/web/pizzas.mjs) intercepta la reserva y comprueba los 410 esperados de códigos usados o revocados. No introduzcas códigos ni contactos reales.

En `/` comprueba que puedes abrir el Cuaderno y la cuenta con teclado. Recorrer la página hasta el portal de Asia no debe descargar carta, bolsa ni motores. En `/pizzas/` comprueba que «Tengo invitación» permite reintentar sin perder la bolsa y que solo una validación correcta permite elegir recogida.

En [el Cuaderno local](http://127.0.0.1:8788/bottega/#quaderno) busca «48 h» y vuelve desde la ficha. Elige «Hasta 30 min», limpia y prueba «sushi». [El recorrido automatizado](tests/web/cuaderno.mjs) intercepta el enlace de Asia y sirve la ficha desde 8263. Con Atrás deben volver búsqueda, cocina, tiempo, foco y posición. El enlace normal sale al dominio canónico.

En [el Taller](http://127.0.0.1:8788/bottega/#taller) registra una medición ficticia y exporta el JSON. Desde `REC-02` abre la calculadora y el indicador. Comprueba Atrás y el enlace de vuelta. [La variante 6-32-100](http://127.0.0.1:8788/bottega/#CAD-01/6-32-100) debe dar 38 y 70 mm. [La prueba de navegador](tests/web/taller.mjs) compara los archivos STL y OpenSCAD y comprueba una hoja A4 en Chromium.

En [Sobre mí](http://127.0.0.1:8788/sobre-mi/) revisa las cuatro etapas y los cinco hitos. Busca «Jaume» en La Bottega y comprueba que `#ingegnere` abre el mismo relato. [La prueba de enlaces](tests/web/sobre-mi.mjs) redirige el portal de Asia al puerto local y recorre los siete pasos de `/historia/` con movimiento reducido.

En [Juegos y secretos](http://127.0.0.1:8788/universo/) filtra por Ritmo, abre una demo y pulsa P, P y Escape. Vuelve con Atrás y comprueba el filtro y el foco. En Mis rincones, compara el estado vacío con una partida de prueba. [Los recorridos](tests/web/universo.mjs) simulan cambios de perfil, respuestas HTML en la granja y las cuatro señales locales. El Festival y el álbum se prueban en el origen local de Asia.

Abre [Colecciones](http://127.0.0.1:8788/universo/#colecciones) y entra en La Collezione. Con un perfil nuevo hay un sobre y 0/24 cromos. Ábrelo, salta la animación y recarga. Ver el último sobre debe enseñar las mismas tres cartas. Abre un hueco con Espacio y vuelve con Escape. «Mi partida» permite descargar y comprobar una copia local.

Para probar el [guardado opcional](docs/minijuegos.md#guardado-opcional-de-cuenta), ejecuta `node --test tests/{accademia-sync,coleccion-api,coleccion-sync}.test.mjs`. El [soporte de prueba](tests/soporte/coleccion.mjs) usa dos bases SQLite independientes en memoria y simula Supabase. Con ambos servidores, `node --test tests/web/coleccion-cuenta.mjs` prueba el panel, la copia previa y dos dispositivos sin credenciales ni correo.

Con ambos servidores ejecuta `node --test --test-concurrency=1 tests/web/coleccion*.mjs tests/web/universo.mjs` para comprobar teclado, perfiles, dos pestañas, las cuatro señales y la escena de 24/24. Las partidas de muestra solo se preparan en Playwright. Para repetir [los seis escenarios de progresión](docs/minijuegos.md#simulación-de-la-t1) basta con `node scripts/simular-coleccion.mjs`.

### Campañas de prueba

Para probar [las campañas de T1](docs/minijuegos.md#campañas-web-de-t1) sin servicios externos, ejecuta `node --test tests/{events,juegos,coleccion*,panel-campanas}.test.mjs` y, con los servidores locales, `node --test tests/web/campanas.mjs`. Se simulan las sesiones del jugador y del panel. Se comprueba la escritura en dos bases SQLite separadas.

Para probar con Wrangler prepara las bases locales como arriba. Usa un `ADMIN_SECRET` ficticio en `.dev.vars`, reinicia Pages y entra al [panel local](http://127.0.0.1:8788/patata/). En Campañas elige un intervalo que incluya el momento actual, habilita CASO01 y guarda. Abre [el enlace de prueba](http://127.0.0.1:8788/coleccion/?c=CASO01) como invitado. Solo «Confirmar y abrir» valida la campaña. Comprueba el primer cromo S1-02 y el mismo saldo de sobres diarios. Actualiza los totales y pulsa «Pausar».

Con la analítica aceptada en la portada, abre una receta italiana y confirma una búsqueda inventada sin resultados en el Cuaderno. Comprueba los cambios de los dos contadores y repite tras retirar el consentimiento. En una instalación nueva los totales deberían permanecer en uno cada uno. Para comprobar los valores persistidos usa únicamente la base local.

```sh
npx wrangler d1 execute FATTORIA_DB --local --command="SELECT evento,total FROM bottega_metricas"
npx wrangler d1 execute FATTORIA_DB --local --command="SELECT codigo,activa,solicitudes FROM coleccion_campanas"
npx wrangler d1 execute FATTORIA_DB --local --command="SELECT codigo,COUNT(*) FROM coleccion_canjes GROUP BY codigo"
```

### Comparación con la base

Para reconstruir la referencia de 01 sin mover la rama, usa el padre del primer cierre. Para comparar otra etapa usa su SHA de entrada del [relevo](docs/fase-2-web.md).

```sh
cierre=$(git log -1 --diff-filter=A --format=%H -- docs/fase-2-web.md)
git worktree add --detach ../forno-base "${cierre}^"
```

En ese directorio repite instalación, D1, arranque y consultas con el puerto 8789 y su propio estado local. Arranca también Asia desde esa copia en 8263 tras detener la anterior. Ejecuta allí `node --test tests/*.test.mjs`. Para comparar 02 con 01, crea el directorio con `git worktree add --detach ../forno-base 98aca32dc72941e98ede66043c080375916d284b` en lugar de la orden anterior. Ejecuta las pruebas desde cada copia con sus propios selectores y el mismo Chromium. La referencia de 01 todavía tiene la carta en `/`. Para su servidor en 8789 ejecuta desde esa copia

```sh
FORNO_PORT=8789 npm run test:web
```

### Estilos de portada y páginas legales

Pages sirve el CSS incluido en Git. Al cambiar las clases de Tailwind en la portada, `pizzas/index.html`, `navegacion/visita.js`, la recogida o las páginas legales, ejecuta `npm run css` después de instalar las dependencias y guarda `public/utilidades.css`. Mantén las clases completas en las plantillas. El script de `package.json` enumera las fuentes que examina.

## Documentación

| Necesito… | Abrir |
|---|---|
| Encontrar el archivo y la prueba de un módulo | [AGENTS.md](AGENTS.md) |
| Retomar la migración y comparar rutas y cargas | [Relevo de fase 2](docs/fase-2-web.md) |
| Entender la API, las cuentas, D1, Workers y la deuda técnica | [Arquitectura](docs/ARCHITECTURE.md) |
| Mantener colores, tipografía, gráficos y voz | [Sistema de diseño](docs/DESIGN_SYSTEM.md) |
| Añadir una sección, juego, endpoint o migración | [Guía de integración](docs/INTEGRATION_GUIDE.md) |
| Revisar código, permisos, precios o premios | [Convenciones y seguridad](docs/CONVENTIONS_AND_SECURITY.md) |
| Entender una decisión o registrar otra | [Memoria de decisiones](docs/DECISIONS.md) |
| Editar recetas, herramientas y ensayos | [La Bottega](docs/bottega.md) |
| Trabajar en piezas 3D y la historia de Jaume | [L’Officina y L’Ingegnere](docs/officina.md) |
| Mantener Juegos y secretos, las señales y el álbum | [Minijuegos](docs/minijuegos.md#juegos-y-secretos) y [La Collezione](docs/minijuegos.md#la-collezione-t1) |
| Editar la aventura, sus preguntas y secretos | [La Accademia](docs/accademia.md) |
| Confirmar información del negocio y textos legales | [PENDIENTES.md](PENDIENTES.md) |

[Ver toda la carpeta docs/](docs/) · [Configuración de Pages](wrangler.toml) · [Pruebas](tests/)
