# Salida de la migración web

**21 de diciembre de 2026 · preparación local.** La candidata permite recorrer la web sin pedidos. Mantener la publicación en espera de los datos del obrador, la revisión de privacidad y la validación en dispositivos y con personas. Fusión, despliegue y SQL remoto requieren una orden explícita de Jaime. Las seis campañas siguen en pausa.

## Qué se comparó

- Al inicio, el cierre 09, `HEAD` y `origin/fase-2-web` coincidían en `c822a89109cb23a61abe080c62585b96826a7acb`, sin cambios locales ni paralelos. El [relevo](fase-2-web.md) registra el SHA de **entrada** de cada etapa. Para obtener el de salida de 10 usa `git log -1 --format=%H --grep="10/10" -- docs/salida-web.md`.
- `origin/main` y el despliegue canónico satisfactorio de Pages `il-forno-di-jaume` coincidían en `e8f9ca740c722a45ef190d191a17a6dabc09573f`. Pages sirve `public/` desde `main` sin comando de compilación. Vistas previas habilitadas para todas las ramas, envío de 09 omitido. Comparación de metadatos de despliegue y ejecución local de los dos árboles. Sin tráfico contra la web de producción.
- Hasta 09 había 125 archivos distintos respecto de `main`. La API incorpora colección, canjes, panel, contadores y un límite de cuerpo en el middleware. No cambia el esquema de pedidos, ni los SQL 002 a 004, ni las funciones de invitación, precio o reserva. No hay cambios en `wrangler.toml`, `asia/` ni `workers/`. Ver [mapa de rutas](fase-2-web.md#mapa-de-rutas-y-responsables).
- Cloudflare mostraba tres despliegues de Workers independientes de Pages, cada uno con el 100 % del tráfico en una versión. Solo se consultaron metadatos. No se invocaron tareas de aviso.

| Worker | Entrada | Despliegue observado | Versión |
|---|---|---|---|
| `forno-asia` | `asia.fornodijaume.com` | `4c64fada-7c05-4a40-a637-ca7a5eeab462` | `934e1f0b-0fbf-4f91-9593-235d30fe4ffd` |
| `forno-calabozo` | `jail.fornodijaume.com` | `9d5200a4-eb43-41e6-a674-c1a5fca011e6` | `d90945f4-d68d-4f38-b9a4-329e94beeb76` |
| `forno-avisos-fattoria` | cron `*/5 * * * *` | `8b699bab-8f49-4486-a64c-c070b10f9b88` | `980123f9-d6b5-4491-b24c-4ae2aecd2576` |

## Dictamen por módulo

| Módulo | Dictamen y evidencia local | Pendiente o límite |
|---|---|---|
| Portada y cabecera | Apto. Saltar al contenido, foco, cuenta, navegación sin pedido, destinos antiguos y regreso. La portada evita descargar carta y motores. | Repetir en navegadores físicos. |
| Cuaderno y búsqueda general | Apto en local. 3 fichas italianas y 22 platos de Asia. Filtros, tildes, estado vacío, duración desconocida, teclado y Atrás conservando la selección entre orígenes. | Confirmar REC-01, REC-02 y REC-05 en el obrador. REC-05 sin tiempo indicado. Prueba de facilidad pendiente. |
| Taller | Apto en pantalla. Desde REC-02 se conserva escala, foco y lectura. Exportación JSON con foto ficticia, STL, OpenSCAD y plano PDF A4. | Verificar físicamente la pieza y las marcas de 38 y 70 mm. |
| Sobre mí e historia | Apto. Cuatro etapas y cinco hitos, acceso anterior desde L’Ingegnere y siete pasos de la historia de la pizza. | Los enlaces a otros orígenes se ensayaron en local. |
| Carta, gestión y evento | Apto con datos ficticios. Sin QR se puede preparar bolsa y se bloquea la recogida. QR válido, usado, revocado, modo directo, intro fallida, gestión prioritaria y evento por fragmento. Se limpian los datos de entrada. | Reservas y avisos interceptados. Mantener el acceso por invitación. Revisar la configuración antes de publicar. |
| Juegos, secretos y granja | Apto. 21 fichas, 21 motores y las 21 intros desde QR ficticio. Escape permite volver a la carta. Filtro, foco, diez llaves previas, separación por perfil, cobro de granja y recuperación sin repetir el POST. | Se abrió cada intro, sin completar todas sus variantes. `#caso-112` directo sigue limitado a vistas previas. Ningún premio real. |
| Álbum T1 | Apto local. Invitado, dos pestañas, doble gesto, cambio de día de Madrid, hitos, repetición, copia, forja final y escena de 24/24. | Se usaron partidas reproducibles y reloj simulado. El progreso anónimo depende del almacenamiento del perfil. |
| Cuenta | Apto con identidad simulada. Dos perfiles y dos contextos independientes, separación, copia, unión, respuesta inválida, desconexión antes de enviar y reconsulta. La pérdida de respuesta tras confirmar y el 429 permiten recuperar la misma tirada. | Faltan dos equipos físicos y una sesión de prueba real. La cuenta necesita confirmación del servidor. |
| Patata y campañas | Apto en local, mantener en pausa. Sesión y cabecera del panel, denegación sin permisos, vigencia, cambio de revisión y pausa. Repetición y concurrencia sin doble concesión. | Separar canjes de cuenta y solicitudes anónimas. No hay unicidad anónima entre dispositivos. |
| Metadatos y consentimiento | Apto técnicamente. Verificaciones abajo. | Los datos legales y del obrador siguen pendientes. |
| Datos y reversión | Apto en las dos D1 locales. El código de la versión anterior lee y escribe tras las ampliaciones. | No se ha inspeccionado ni modificado el esquema remoto. |

### Cómo repetir las pruebas

Usar el [arranque y las pruebas del README](../README.md#compatibilidad-de-la-web), con datos ficticios, identidad simulada y servidores en loopback. Node 24.24.0, Playwright 1.61.1 y Chromium 158.0.8127.0. Wrangler 3.114.17 aplicó compatibilidad efectiva de 2025-07-18 frente a 2026-01-01 declarada. En este entorno la detección de interfaces se limitó a localhost. Tres consultas de arranque con HTTP 200. `npm run prepare` y `npm run css` sin diferencias en los generados.

`node --test tests/{salida,events,juegos,coleccion*,panel-campanas,cuaderno,bottega,accademia-sync,fattoria-v2,universo,taller,sobre-mi,custom-pizzas,asia,caso-404,calabozo,estanteria,vicolo}.test.mjs` sobre los archivos disponibles en cada árbol, seguido de `node --test tests/*.test.mjs`. La suite de navegador va aparte.

| Revisión | Focales | Toda la suite Node | Navegador |
|---|---:|---:|---|
| `main` | 90/90 | 123/123 | 4 rutas comparables, tres cargas por ruta |
| Cierre 09 | 137/137 | 166/166 | 84/84 |
| Candidata 10 | 140/140 | 169/169 | 93/93 |

[Recorridos de salida](../tests/web/salida.mjs), [cuenta](../tests/web/coleccion-cuenta.mjs) y [control de estáticos y D1](../tests/salida.test.mjs). Anchos de 360, 768 y 1440 px, también casos de 320 px y poca altura. Teclado, foco al cerrar y volver, movimiento reducido y normal, tacto emulado y ratón. Chromium fue el navegador ejecutable disponible. Firefox ausente y WebKitGTK sin pantalla ni controlador compatible. No se probaron iOS, Android ni equipos físicos. Antes de salir, repetir en Safari móvil y Chromium Android, Firefox de escritorio y dos equipos con la misma cuenta de prueba. Verificar historial, descargas, modo sin conexión, foco, lectura y salida de diálogos.

### Regresiones y repeticiones

La prueba de foco reprodujo que al recalcular visibilidad después de tocar «Ritmo» se animaba la primera película en vez de la enfocada. `galeria` prioriza el foco táctil visible. Al pasar del Cuaderno al Taller se espera a la vista de destino antes de continuar la prueba. Cambiar solo el fragmento no genera un nuevo documento. Para simular la desconexión de la cuenta se espera a que el control sea operable.

La primera suite ampliada dio 92/93. Chromium notificó una transición abortada entre Universo y el álbum con movimiento normal. Colección carecía de la hoja de movimiento compartida. Se añadió la misma hoja condicionada a la preferencia del usuario y se espera al final de la transición antes de adelantar el reloj de prueba. En la primera repetición aún ocurrió una vez. Pasaron las dos siguientes, tres adicionales con seguimiento de `pageswap` y `pagereveal` y la suite final de 93 pruebas. Mantener la vigilancia en equipos reales y al cambiar la preferencia durante la apertura. No se suprimen errores de navegación en el entorno de pruebas.

### Metadatos y privacidad

Se verificaron los nueve destinos del [mapa](../public/sitemap.xml), títulos, descripciones, URL canónicas, coherencia de URL y recurso de Open Graph y URL de JSON-LD cuando existen. Las otras nueve páginas llevan `noindex`, incluidas las de evento, editor, Patata y retorno de cuenta. Se hizo permanente el `noindex` del callback y se completaron las tres descripciones legales sin cambiar condiciones ni inventar valores. Las páginas públicas añaden `noindex` en `.pages.dev`. Panel y API usan cabeceras privadas. La portada y la carta son públicas, también al recibir enlaces antiguos. Las pruebas revisan la limpieza de la URL y la ausencia de códigos en el referente. La primera petición de un enlace antiguo con parámetros sí llega al servidor. Evitar guardar esas URL en informes y registros de diagnóstico. Comprobar el acceso también con sesión ausente y sin `X-Forno-Panel`.

Se resolvieron 567 referencias locales literales de HTML, CSS e importaciones JS contra archivos, evitando aceptar como válido un 200 de la portada para rutas inexistentes. Los recorridos comprueban además fragmentos y enlaces generados. No se rastrearon servicios externos. `public/` pasa de 255 archivos y 4 800 891 bytes a 301 y 5 001 280 bytes (+4,17 % en tamaño). Los 46 archivos netos adicionales separan vistas, estilos y módulos que se cargan por ruta. El mayor sigue siendo `patata/scatolina-a1.js` con 434 801 bytes, fuera de la navegación pública.

[Consentimiento](bottega.md#medición-opcional) ausente, concedido y retirado. Las aperturas y búsquedas vacías solo se envían con permiso, sin consulta, correo, IP, código ni sesión de pedido en la carga. Los dos contadores de La Bottega están separados de las operaciones de T1. El embudo antiguo de pizzas intenta escribir en `funnel_events`, ausente del SQL versionado. Un 200 de esa API no acredita persistencia. Es [deuda anterior](ARCHITECTURE.md#alertas-y-deuda-técnica) y queda fuera de las mediciones de esta fase.

## Bases y reversión

### Orden y comprobaciones

1. Reservas en `DB`. En una instalación local vacía aplicar [schema.sql](../schema.sql) y consultar `/api/menu-settings` para inicializar `app_settings`. No volver a inicializar la carta en una base existente. Esta fase no añade SQL de pedidos.
2. En la otra base, `FATTORIA_DB`, partir de [002](../migrations/002_la_fattoria.sql), [003](../migrations/003_la_fattoria_phase2.sql) y [004](../migrations/004_aventura.sql). Verificar granjas, acciones, premios, auditoría y aventura. No usar la vista previa como prueba de separación porque ambos enlaces apuntan allí a la misma base.
3. Aplicar [005](../migrations/005_coleccion.sql) para partidas y límites. Después [006](../migrations/006_campanas.sql) para campañas, canjes, índice y agregados. Solo tablas e índice nuevos con `IF NOT EXISTS` y seis altas con `ON CONFLICT … DO NOTHING`. Repetir no restablece una configuración anterior. Comprobar el esquema y el estado real de las seis filas. Detenerse ante una colisión de nombres o columnas.
4. Antes de plantear SQL remoto, identificar enlaces y entorno de destino, registrar versiones y disponer de un punto de recuperación verificado. Acordar por separado copia, migración y reversión. No extrapolar el resultado local a los datos remotos. En una instalación existente solo se aplicarán migraciones faltantes y autorizadas en orden.

Comprobaciones reproducibles **solo en el entorno local** preparado con el [README](../README.md#arranque-local). Mantener el mismo `--persist-to` en todos los comandos. Usar un directorio nuevo para la prueba si ya se trabaja con datos de desarrollo.

```sh
npx wrangler d1 execute il-forno-db --local --persist-to=.wrangler/state --command="SELECT COUNT(*) FROM orders; SELECT COUNT(*) FROM invite_tokens; SELECT name FROM sqlite_master WHERE name LIKE 'coleccion_%'"
npx wrangler d1 execute FATTORIA_DB --local --persist-to=.wrangler/state --command="SELECT COUNT(*),SUM(activa) FROM coleccion_campanas; SELECT evento,total FROM bottega_metricas; SELECT COUNT(*) FROM coleccion_canjes; SELECT name FROM sqlite_master WHERE name='orders'"
```

### Ensayo realizado

Se usaron dos D1 persistentes de Wrangler en un directorio nuevo. Se insertó una aventura ficticia en revisión 7 **antes** de 005 y 006. Dos procesos de Pages local sirvieron la candidata en 8788 y un árbol separado de `main` en 8789. En Playwright se cambiaron solo las respuestas locales de navegación y recursos, manteniendo el origen visible, el contexto y el almacenamiento. Los controles de API usaron el puerto de cada versión, el mismo identificador ficticio de sesión validado en loopback y la misma cookie de granja.

| Paso | Operación y resultado observado |
|---|---|
| Candidata | Abrir el primer sobre en la cuenta dejó revisión 2. El invitado guardó tres cartas en IndexedDB. Se conservaron una llave local y una granja en revisión 0. Un evento de apertura y dos búsquedas vacías consentidas llegaron al panel. |
| Versión de `main` | Volvió la carta en `/` con seis pizzas y la biblioteca anterior en `/bottega/#quaderno`. Consultó fechas, leyó la misma granja y la aventura 7. Guardar otro descubrimiento elevó la revisión a 8. |
| Vuelta a la candidata | Mismo estado de cuenta, las mismas tres cartas al repetir, la llave, la granja, la aventura 8, las campañas y los dos agregados. Se comparó el contenido excluyendo únicamente la hora de respuesta. |
| Reaplicar 005 y 006 | Lectura directa de los dos almacenes. Revisiones 2 y 8, una granja, seis campañas y cero activas. Una apertura y dos vacías. Cero pedidos e invitaciones y ninguna tabla cruzada. |

**Si hay que volver atrás**, aislar primero la función afectada. Si falla la navegación o se altera una reserva, detener la salida. Con autorización, volver al artefacto íntegro del SHA anterior verificado, con sus Functions, en el mismo origen. Conservar ambas bases ampliadas, sus claves, IndexedDB y almacenamiento local. No deshacer SQL ni vaciar partidas. Comprobar carta y biblioteca antiguas, acceso a fechas y conservación del progreso. Las rutas nuevas y las consultas de cuenta T1 dejarán de estar disponibles en esa versión. Retirar enlaces nuevos y advertir del cambio, sin reenviar parámetros privados. Para recuperar la candidata repetir la comparación de revisiones. Solo se ensayó la conmutación local.

### Consumo D1

`total_changes()` en las dos bases SQLite del [soporte de prueba](../tests/soporte/coleccion.mjs) mide cambios de filas por petición real del manejador con identidad ficticia. La lectura directa de D1 local anterior confirma persistencia. Los valores excluyen el inicio de sesión del administrador y la preparación de la carta.

| Operación normal | Filas modificadas en `FATTORIA_DB` |
|---|---:|
| Consultar la cuenta o repetir un canje confirmado, por la ventana de cuota | 1 |
| Iniciar cuenta o abrir un sobre normal | 2 |
| Canje de cuenta nuevo, incluida concesión y registro | 3 |
| Validación anónima válida o evento consentido | 2 |
| Consultar panel o rechazar un evento sin consentimiento | 0 |
| Cambiar la vigencia de una campaña | 1 |

Cero escrituras en `DB` en estas operaciones de prueba. El invitado ordinario abre sobres sin D1. Una fila de partida por cuenta y temporada, una de cuota por titular más dos ventanas globales, hasta seis canjes por cuenta T1, seis campañas y hasta dos agregados. En D1 local `EXPLAIN QUERY PLAN` confirmó búsquedas por el índice de titular y temporada de partidas y por `canjes_campana` para los totales del panel. La comprobación de claves foráneas dio cero huérfanos. El número de entradas que debe contar crece con los canjes. Revisar lecturas y duración al aumentar el volumen. Las cuotas son 60 por minuto por cuenta, 120 globales de canje local y 600 globales de medición. Los cambios observados no estiman lecturas, mantenimiento de índices, facturación ni capacidad remota.

## Tres cargas en frío

[Medidor](../tests/web/movil.mjs) con contextos separados de 360 × 800, DPR 2, movimiento normal y caché de navegador vacía. Mismo Chromium y Wrangler local, sin limitar la red. Una serie de `main` seguida de otra de la candidata, con la misma captura del HTML inicial del QR en ambas. Para el álbum se repitió la medición tras incorporar los estilos de transición. Bytes descomprimidos y peticiones por carga, mediana de primer contenido visible (FCP) y tres tiempos de fin de carga en ms. Cero errores en las muestras. El guion indica que no existía esa ruta. Las duraciones corresponden al último documento y no miden el momento en que termina cada importación dinámica.

| Ruta | Bytes main → 10 | Peticiones | FCP | Carga main | Carga 10 |
|---|---:|---:|---:|---|---|
| Portada | 404638 → 277519 | 41 → 34 | 388 → 160 | 1166, 660, 573 | 338, 262, 249 |
| QR antiguo | 404719 → 418771 | 42 → 46 | 240 → 176 | 420, 429, 404 | 344, 495, 335 |
| Cuaderno | 243871 → 256183 | 16 → 20 | 116 → 104 | 159, 144, 243 | 179, 132, 131 |
| Juegos | 230993 → 233005 | 28 → 28 | 92 → 96 | 223, 223, 208 | 342, 252, 229 |
| Pizzas frente a la carta anterior en `/` | 404638 → 403258 | 41 → 44 | 388 → 176 | 1166, 660, 573 | 432, 289, 280 |
| Universo | 176934 | 29 | 112 | — | 159, 156, 165 |
| Taller | 252868 | 20 | 148 | — | 138, 186, 237 |
| Sobre mí | 174967 | 18 | 76 | — | 229, 227, 205 |
| Colección | 172398 | 31 | 136 | — | 187, 152, 165 |

### Qué cambió más del 10 %

- En 09 el Cuaderno pesaba 270 614 bytes frente a 243 871 en `main` (+10,97 %). La estantería descargaba 14 906 bytes de CSS incluso al abrir solo el buscador. Se difirió esa hoja junto al módulo. El saldo es +5,05 % en bytes y cuatro peticiones netas adicionales (+25 %). La lista de recursos identifica estilos y código del Cuaderno, iconos, índice y medición, menos la hoja de la sala. El regreso desde la estantería preserva la consulta.
- En Juegos la mediana de carga subió de 223 a 252 ms (+13 %). Se compararon las rutas de los 28 recursos, idénticas. Solo cambiaron la cartelera y sus estilos dentro de Juegos, con 2 012 bytes adicionales en total (+0,87 %). La otra terna local dio 444 → 285 ms y el cierre 09 dio 286 ms. El aumento de tiempo no se reprodujo de forma estable. Mantener el control en dispositivos reales y CDN antes de aceptar el rendimiento.
- Los QR antiguos suman 14 052 bytes (+3,47 %) y cuatro peticiones (+9,52 %). El salto conserva la compatibilidad. Se suman `/pizzas/`, `entrada.js`, `visita.js`, `dibujos.js` y `puertas.js` y se evita `rincones/juegos.js`. Una comparación anterior de carga final dio 301 → 333 ms (+10,63 %). Al instrumentar idénticamente el documento de entrada, los tiempos completos `hastaCarga` dieron 421, 430, 405 → 382, 544, 401 ms. El primer documento y el salto añadieron 38, 49 y 66 ms sobre la navegación final de la candidata. El dato incluye la interceptación de Playwright. No quitar la limpieza de parámetros para ahorrar ese salto.
- Comparando 09 y 10, la portada conservó 277 519 bytes y 34 peticiones. El FCP mediano local varió de 136 a 160 ms y fue 156 ms en la otra terna. El HTML de portada y sus recursos iniciales no cambiaron en 10. La nueva hoja del álbum añade 1 002 bytes con su enlace y una petición. Frente al primer ensayo, su mediana cambió de 100 a 165 ms. En la misma ejecución también subieron los tiempos de rutas sin cambios, como Universo de 159 a 251 ms. Las oscilaciones del servidor y el navegador locales impiden inferir una mejora o un deterioro de producción con tres muestras. Repetir si cambia el SHA o la infraestructura.

## Dos recetas en un minuto

**Objetivo** de 4 éxitos completos entre 5 personas. No se ha reclutado a nadie. Estado pendiente, sin tiempos ni tasa observada.

1. Preparar cinco sesiones individuales con perfiles limpios y los mismos datos, sin cuenta ni QR. Dejar resuelto el aviso de cookies rechazando la medición opcional. Abrir la portada ya cargada. Probar antes el destino de Asia en el servidor local de pruebas. Para hacerlo sin salir del entorno, usar la sustitución de origen del [recorrido de Cuaderno](../tests/web/cuaderno.mjs).
2. Leer una vez «Encuentra la ficha de la pizza contemporánea que fermenta dos días y la del arroz para sushi. Abre las dos como lo harías en casa». Alternar el orden entre sesiones. No sugerir búsqueda, filtros ni navegación. Iniciar un único cronómetro al dar paso.
3. Verificar que se llega al contenido de `#REC-02` y `#receta/sushi`. Parar al ver la segunda ficha o a los 60 segundos. Solo cuenta como éxito abrir ambas sin ayuda dentro de ese tiempo total. Una tarjeta sin abrir, pedir ayuda o agotar el minuto cuenta como fallo. Anotar aparte una interrupción técnica y repetir con el mismo protocolo.
4. Si hay menos de cuatro éxitos, localizar el paso común de abandono, corregirlo y repetir con una muestra nueva. Registrar solo tiempos y categoría de obstáculo, sin identidad ni consultas.

| Sesión prevista | Dispositivo | Primera ficha (s) | Ambas (s) | Resultado | Obstáculo |
|---|---|---:|---:|---|---|
| 1 | — | — | — | Pendiente | — |
| 2 | — | — | — | Pendiente | — |
| 3 | — | — | — | Pendiente | — |
| 4 | — | — | — | Pendiente | — |
| 5 | — | — | — | Pendiente | — |

## Seguimiento

Fijar D0 en la activación autorizada y anotar SHA, zona Europe/Madrid, hora y funciones activas. En D0, D7, D30 y D56 tomar instantáneas de totales. Calcular diferencias contra el corte previo y por día del intervalo. Si se reinicia un contador, marcar el intervalo incompleto. Mantener separadas tres fuentes.

| Corte | Uso de La Bottega | Fallos y consumo | Progresión |
|---|---|---|---|
| D7 | Aperturas y vacías consentidas desde D0. Contrastar con la prueba de 60 s. | Repetir navegación y reintento sin pedidos. Revisar 4xx, 429, 5xx, duración y filas leídas y escritas por D1. | Comparar aperturas, cromos distintos y primer hito en partidas de prueba. Verificar una sola entrega de cada campaña. |
| D30 | Comparar eventos por día entre D8–30 y D1–7. Revisar filtros y vuelta desde la ficha si suben las vacías. | Repetir tres cargas. Investigar aumentos de más del 10 %, fallos de guardado y conflictos. | Comparar duplicados, harina y disponibilidad de la primera forja. Separar perfiles locales, cuentas y campañas. |
| D56 | Registrar acumulado y cambio diario de D31–56. Repetir la prueba humana si se cambió la búsqueda. | Revisar tendencia de errores, cuotas y coste del panel. Repetir la prueba de restauración en local. | Medir 24/24 y días hasta el emblema en la muestra disponible. Revisar el tope de dos según la frecuencia de visita. |

Las aperturas incluyen fichas italianas y clics de salida a Asia. Las vacías suman ambos buscadores. Se desconoce el total de búsquedas, personas únicas y permanencia. No calcular una tasa de fracaso con las aperturas como denominador. Para errores técnicos usar, cuando exista acceso autorizado, recuentos agregados por ruta sin parámetros, clase de respuesta y total de peticiones del mismo tipo. Separar rechazos esperados de errores 5xx. Para fallos sin respuesta usar la prueba controlada. Sin fuente disponible, indicar «sin dato».

El panel distingue solicitudes anónimas válidas y canjes confirmados de cuenta. Ninguna de esas cifras mide 24/24. La versión actual carece de cohortes de progreso. Usar partidas de prueba y, para observaciones humanas futuras, únicamente recuentos voluntarios agregados con denominador y ventana conocidos. Sin rastrear dispositivos ni añadir telemetría individual.

[Simulación reproducida](minijuegos.md#simulación-de-la-t1) con `node scripts/simular-coleccion.mjs`, semilla 20261221, 10 000 partidas por escenario y sin extras ni abandono. Con el tope vigente de dos, los porcentajes simulados de 24/24 en D7, D30 y D56 fueron 0 / 1,11 / 74,46 para lunes y jueves, 0 / 26,76 / 100 para lunes, miércoles y sábado y 0 / 67,08 / 100 para visitas diarias. No representan uso observado.

## Publicación y comprobación del 21 de diciembre

Con autorización de Jaime, el commit de fusión `2780203ce35f1c45dba962a6b9ac636f31402188` publicó el árbol de `1077988` en Pages. El apartado inicial describe la preparación previa. Se aplicaron por orden 004, 005 y 006 en FATTORIA_DB. Las seis campañas de T1 quedaron apagadas y sin fechas. La portada anterior de `e8f9ca7` se conserva en el Worker independiente `forno-portada-anterior` en https://old.fornodijaume.com/. Sirve recursos de archivo sin acceso a las bases. Los botones de reserva y cuenta conducen al dominio principal.

En producción, el Cuaderno recibió un índice anterior sin `kitchens` incluso tras purgar las URL afectadas. La entrada de Bottega versiona ahora las dependencias y las precargas juntas. En Chromium 149 se reprodujo además una espera de cuatro segundos entre Universo y el álbum cuando no llegaba el evento `pagereveal`. La entrada en `public/movimiento.css` usa una animación local de 160 ms solo si se admite movimiento. Comprobar `tests/web/cuaderno.mjs` y `tests/web/coleccion-juego.mjs` en cada salida. La revisión de datos del obrador, las sesiones reales, los dispositivos físicos y la prueba con personas siguen pendientes.

La corrección de recursos `c983efe8982c09d24db6fafabb0539e14b1e5670` quedó canónica en Pages con estado satisfactorio y sin omitir. En una pestaña nueva, la portada abrió el Cuaderno con 25 recetas, «48 h» devolvió REC-02 y Atrás conservó el filtro y el foco. Se verificaron también CAD-01 (38 mm y 70 mm), los cuatro accesos del Taller, la entrada de invitado al álbum desde Universo y el paso del archivo a Pizzas. En los servicios independientes se abrieron la sala 1 de 72 de la fuga y la 1 de 5 de la prisión del farol. No se publicaron esos Workers. Las pruebas públicas se detuvieron antes de pedidos, canjes o sesiones reales.

La prueba de importaciones lentas de `tests/web/taller.mjs` compara ahora el nombre de ruta al interceptar y esperar las respuestas, conservando el retraso simulado con o sin versión. Con Node 24.24.0 y Chromium 149, la última ejecución dio 169/169 en Node y 94/94 en navegador. Una pasada anterior registró la cancelación de `platos.svg` al cambiar rápidamente entre vistas de Bottega. Se repitieron ese caso y la suite sin suprimir errores. Estas comprobaciones usan datos ficticios y bases locales independientes.

## Guía de salida

### Revisión previa

1. Obtener la punta actual de `main` y de `fase-2-web`, ejecutar `git status --short --branch` y comparar desde los dos SHA anteriores. Verificar de nuevo el SHA canónico de Pages. Si ha avanzado alguno, revisar los cambios paralelos y repetir las pruebas que afecten al candidato. No forzar ni sustituir trabajo ajeno.
2. Contrastar [PENDIENTES.md](../PENDIENTES.md) con [config.js](../public/config.js). Siguen vacíos `direccion`, `horarios`, `diasHorneado`, `formaPago`, `politicaCancelacion`, `plazoConfirmacion` y `recompensaFattoria`. Confirmar con Jaime el teléfono público existente, el cierre configurado de 48 horas y la validación manual. Verificar el aforo en fechas y franjas del panel.
3. Siguen vacíos `legal.titular`, `nif`, `domicilio`, `email`, `telefono` y `fechaActualizacion` bajo `legal`. Pendiente revisar con gestoría proveedores, transferencias, garantías, conservación y consentimiento de alergias. `respuestaCeliacos` está vacía y `alergenosVerificados` sigue en `false`. No completar por suposición. Validar cada ingrediente con el obrador.
4. Repetir pruebas, regenerar el índice y el CSS, verificar que Git los incluye y que no hay diferencias imprevistas. Completar la prueba humana, la revisión física y la cuenta de prueba. Registrar artefacto anterior, configuración de funciones y resultados. Mantener la rama de preparación con `[CF-Pages-Skip]` al principio de cada mensaje de envío.

### Secuencia propuesta tras autorización

Cada acción remota queda supeditada a la orden que la cubra. Antes de servir la nueva versión preparar las bases en el [orden indicado](#orden-y-comprobaciones). Si una comprobación falla, detener la activación de la función implicada.

| Orden | Función y control | Comprobación y pausa |
|---|---|---|
| 1 | Interfaz y navegación de Pages | Portada, Cuaderno, Taller, Sobre mí, Universo y carta se entregan juntos. No tienen interruptores remotos independientes. Verificar cada ruta y volver al artefacto anterior si falla una entrada crítica. |
| 2 | T1 local en [activacion.js](../public/coleccion/activacion.js) | `activa=true` muestra el álbum y habilita señales. `false` pausa T1 conservando partidas. Es un cambio de código. |
| 3 | Cuenta opcional después de 005 y validación de identidad | `nubeActiva=true` permite la elección explícita. Para una salida solo local preparar y probar antes otra revisión con `nubeActiva=false`. `COLECCION_NUBE=0` bloquea operaciones de cuenta en servidor, sin trasladar la partida al invitado. Validar de nuevo el SHA si se cambian los archivos. |
| 4 | Contadores tras 005 y 006 | Solo se miden eventos con permiso. Comprobar rechazo y retirada. No existe un interruptor global de panel para esta función. Su fallo no debe impedir consultar recetas. |
| 5 | Campañas tras 006 | Dejar las seis apagadas. Cada activación futura requiere decisión expresa, fechas y sesión protegida en Patata. Habilitar individualmente y pausar desde la misma ficha. La pausa conserva los resultados anteriores. |

### Comprobar SHA y navegar sin pedidos

Si Jaime autoriza la fusión y publicación, registrar el **SHA resultante en `main`**. Puede diferir de la punta de esta rama. Comprobar en el proyecto `il-forno-di-jaume` que el despliegue canónico de producción está terminado, con `latest_stage.status=success`, `is_skipped=false` y `deployment_trigger.metadata.commit_hash` igual al SHA completo de `main`. Revisar dominio, directorio y fecha. No confundir la última actividad de una rama con la versión que se sirve. Si no coincide, suspender la validación y averiguar qué versión está activa antes de volver a actuar.

Con sesión limpia y sin parámetros abrir la portada, rechazar la medición, buscar «48 h», abrir la ficha y volver. Probar Taller, Sobre mí, historia, catálogo de juegos, álbum como invitado y carta sin código. Comprobar accesos de teclado, foco, Atrás, títulos, estáticos y ausencia de errores. Detenerse antes de reservar, canjear, generar QR, otorgar premios, enviar avisos o confirmar eventos. Las pruebas de escritura y de enlaces privados se hacen con dobles locales. No publicar Asia, calabozo ni avisos como parte de esta secuencia.
