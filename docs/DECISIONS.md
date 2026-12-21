# Memoria de decisiones de arquitectura

[Mapa](../AGENTS.md) · [Arquitectura y deudas](ARCHITECTURE.md) · [Integración](INTEGRATION_GUIDE.md)

Los registros 001–009 se reconstruyen a partir del [código de referencia](https://github.com/jaimebretos/il-forno-di-jaume/tree/af80be4ce2bc30a121279dba565fcbe28087ce39). Su estado es **observado en el código**. Las razones son inferencias técnicas para orientar cambios futuros. Las fechas y motivaciones originales quedan sin atribuir.

## ADR-001 · Servir el frontend directamente desde public

- **Evidencia** — [wrangler.toml](../wrangler.toml) publica `public/`. [package.json](../package.json) declara Wrangler y Tailwind 3.4.17. El comando de mantenimiento `npm run css` genera la hoja versionada para evitar compilar estilos en el navegador. Pages sirve los archivos directamente. Hay scripts clásicos, módulos ES y recursos por CDN.
- **Razón inferida** — Cada espacio puede abrirse y modificarse con herramientas del navegador. La entrega conserva la estructura de archivos.
- **Coste** — Importan el orden de carga, las rutas y las versiones de recursos. La portada concentra mucho código. Introducir un framework o bundler requiere una decisión explícita.

## ADR-002 · Agrupar el conocimiento en La Bottega

- **Evidencia** — [biblioteca-data.js](../public/bottega/biblioteca-data.js) relaciona espacios, grupos y fichas. [app.js](../public/bottega/app.js) resuelve fragmentos y alias. La Accademia tiene [entrada propia](../public/bottega/accademia/index.html) desde la estantería.
- **Razón inferida** — Una receta, un cálculo y un plano pueden compartir buscador, índice y referencias. El libro conserva una interfaz de juego independiente.
- **Coste** — Los IDs y fragmentos son enlaces publicados. Cambiarlos afecta búsquedas, marcadores y fichas relacionadas. Conserva alias y comprueba el índice móvil.

## ADR-003 · Separar la web, la API y las tareas de Workers

- **Evidencia** — [_middleware.js](../functions/api/_middleware.js) envuelve las funciones de API. [avisos.js](../workers/avisos.js) procesa trabajos programados. [jail.js](../workers/jail.js) responde en otro dominio.
- **Razón inferida** — Pages concentra peticiones de la web. El correo de premios se puede procesar después y el calabozo tiene su propia respuesta HTTP.
- **Coste** — El despliegue de Pages por sí solo no verifica la programación, los enlaces ni las rutas de los Workers. Las cabeceras estáticas, de API y de Worker se revisan por separado.

## ADR-004 · Separar reservas y juegos en D1

- **Evidencia** — [wrangler.toml](../wrangler.toml) separa `DB` y `FATTORIA_DB` en producción. [fattoria/_reservation.js](../functions/api/fattoria/_reservation.js) conecta un premio válido con un código de reserva.
- **Razón inferida** — Las escrituras frecuentes de juego tienen su propio esquema. Las reservas siguen controlando el cupo y el consumo de códigos.
- **Coste** — El canje atraviesa dos bases. Hace falta idempotencia y una operación de conciliación en el panel. La vista previa comparte base y puede ocultar errores de enlace.

## ADR-005 · Recalcular y reservar en el servidor

- **Evidencia** — [_pricing.js](../functions/api/_pricing.js) comparte el catálogo con el cliente. [order.js](../functions/api/order.js) recalcula importes y encadena actualizaciones condicionadas en D1. [_utils.js](../functions/api/_utils.js) centraliza la cancelación.
- **Razón inferida** — Una cesta desactualizada o dos envíos simultáneos deben respetar el precio vigente, la disponibilidad y el uso único del QR.
- **Coste** — El cliente tiene que explicar los rechazos y refrescar los datos. Cambiar precios o estados implica revisar la interfaz, las validaciones y las pruebas de concurrencia.

## ADR-006 · Compartir reglas de granja y confirmar acciones en servidor

- **Evidencia** — [economy.js](../public/fattoria/economy.js) define costes, niveles y tiempos. [game-rules.js](../public/fattoria/game-rules.js) aplica `act`. [game.js](../functions/api/fattoria/game.js) decide qué se persiste y [_tickets.js](../functions/api/fattoria/_tickets.js) resuelve sorteos.
- **Razón inferida** — Proyectar una siembra o cosecha ofrece respuesta inmediata. La revisión de D1 y el ID de petición conservan la autoridad del servidor sobre saldos y premios.
- **Coste** — Cada acción nueva debe cubrir repetición, conflicto y recuperación. Si añade parámetros, revisa también la representación de `action` que compara el servidor y el disparador de [002_la_fattoria.sql](../migrations/002_la_fattoria.sql).

## ADR-007 · Sincronizar la aventura por cuenta y conservar el juego local

- **Evidencia** — [pasaporte.js](../public/pasaporte.js) mantiene copias locales por identidad. [viaje.js](../public/viaje.js) combina tres versiones. [aventura.js](../functions/api/aventura.js) comprueba cuenta y revisión.
- **Razón inferida** — El jugador puede seguir al cambiar de dispositivo sin perder hallazgos ni recuperar fallos que ya corrigió. El invitado decide si importa su progreso.
- **Coste** — Una lista editable, como los errores pendientes, requiere resolver también las eliminaciones. El estado educativo solo da recompensas simbólicas. Revisa [accademia-sync.test.mjs](../tests/accademia-sync.test.mjs).

## ADR-008 · Generar el banco por mundos

- **Evidencia** — [editar.py](../content/accademia/editar.py) genera [el manifiesto](../public/bottega/accademia-content/manifest.json) y diez archivos de mundo. [accademia-data.js](../public/bottega/accademia-data.js) conserva el prólogo. [viaje.js](../public/viaje.js) reconstruye el catálogo ligero.
- **Razón inferida** — Permite editar el material fuente, cargar las preguntas de un mundo al entrar y saber qué está desbloqueado desde la portada sin leer el banco completo.
- **Coste** — El catálogo, los IDs y la salida generada deben coincidir. Las 3.000 preguntas añadidas más las 15 del prólogo explican las 3.015 comprobadas en los tests. El [estado editorial](accademia.md) es distinto de la validación automática.

## ADR-009 · Distinguir cuenta, panel e invitación

- **Evidencia** — [auth-client.js](../public/auth-client.js) utiliza Supabase. [_session.js](../functions/api/fattoria/_session.js) resuelve cuentas e invitados. [_admin.js](../functions/api/_admin.js) protege el panel. [events.js](../functions/api/events.js) verifica invitaciones individuales.
- **Razón inferida** — Un visitante puede confirmar una plaza o reservar con su código sin obtener acceso administrativo. Una cuenta verificada permite recuperar su historial y partidas.
- **Coste** — Cada operación necesita declarar qué identidad acepta. Revisa la [matriz de acceso](ARCHITECTURE.md#api) y prueba el rechazo de credenciales de otro contexto.

## ADR-010 · Aislar el primer cuaderno de Asia

- **Evidencia** — [preparar.mjs](../asia/preparar.mjs) combina las fuentes de Asia con la ilustración del portal y tres recursos de la estantería. [Asia](asia.md) tiene su propio dominio y publicación.
- **Razón** — Experimentar con otra cocina y sus lecciones sin alterar el pasaporte italiano, los pedidos ni la economía de juego. El viaje se anima en el destino para poder mostrar la cocina en cuanto acaba.
- **Coste** — Los avances quedan en cada navegador. Si cambia un recurso compartido, hay que probar los dos sitios y volver a generar los archivos de Asia.

## ADR-011 · Activar cada destino cuando se pueda recorrer

- **Fecha y estado** — 2026-12-21 · aceptada para la migración.
- **Decisión** — Preparar [la navegación compartida](INTEGRATION_GUIDE.md#cabecera-compartida) en aislamiento y conservar las entradas que ya funcionan. Activar cada destino después de verificar enlaces directos, vuelta y recarga.
- **Motivo** — Un cambio simultáneo de portada y reservas dificultaría aislar fallos en los QR ya entregados. La cabecera solo necesita rutas fijas. El servidor conserva identidad, cupo y precios.
- **Seguimiento** — El [relevo](fase-2-web.md) identifica la etapa y la fuente de cada dato. Si falla un destino nuevo, recuperar el enlace anterior y repetir [las pruebas de compatibilidad](../README.md#compatibilidad-de-la-web).

## ADR-012 · Reproducir la colección desde operaciones locales

- **Fecha y estado** — 2026-12-21 · aceptada para la etapa 07.
- **Decisión** — Separar el [motor de T1](minijuegos.md#sobres-forja-y-guardado) de la vista. Guardar semilla e intenciones únicas por temporada y perfil en IndexedDB. Resolverlas dentro de una transacción y mostrar las cartas tras la confirmación.
- **Motivo** — Una recarga o el mismo gesto en dos pestañas debe conservar la tirada. El invitado puede jugar sin cuenta y recuperar una copia comprobada.
- **Seguimiento** — Los datos del dispositivo solo tienen valor lúdico. En 08 cualquier guardado de cuenta deberá verificar identidad, versión e intenciones en servidor y pedir confirmación antes de unir progresos.

## ADR-013 · Confirmar las jugadas de cuenta en el servidor

- **Fecha y estado** — 2026-12-21 · aceptada para la etapa 08.
- **Decisión** — Mantener [el registro local de 07](#adr-012--reproducir-la-colección-desde-operaciones-locales) y ofrecer [una cuenta independiente por temporada](ARCHITECTURE.md#cuenta-de-la-collezione). Crear una copia antes de importar. Una cuenta vacía puede adoptar una reproducción validada. A partir de ahí solo se unen ID inéditos con confirmación.
- **Motivo** — El cliente puede producir una historia coherente de juego local sin acreditar cómo obtuvo los cromos. Se declara la procedencia y se limita el efecto al álbum. La revisión condicional y las intenciones estables evitan gastar dos veces entre dispositivos.
- **Seguimiento** — Conservar el servidor como autoridad sobre las aperturas de cuenta. Mantener fuera del registro importable los canjes y cualquier premio con valor externo.

## ADR-014 · Separar la concesión del sobre de las mediciones

- **Fecha y estado** — 2026-12-21 · aceptada para la etapa 09.
- **Decisión** — La cuenta conserva el resultado del [canje](ARCHITECTURE.md#campañas-y-contadores) en la misma transacción que el álbum. Una validación anónima se cuenta sin identificar al navegador. El perfil local guarda la operación por destacado. Los extras se excluyen al importar. La analítica opcional de La Bottega tiene dos contadores propios sin sesión.
- **Motivo** — Un registro local puede reproducirse y modificarse. Tampoco una petición de validación confirma que se haya guardado el sobre en el dispositivo. Mezclar estas cifras con el embudo de pedidos impediría distinguir entregas de intentos.
- **Consecuencias** — [006](../migrations/006_campanas.sql) es aditiva. Las campañas se pueden pausar sin anular los resultados anteriores. Se admite el coste de no garantizar unicidad anónima entre navegadores. [Las pruebas](../tests/coleccion-canje.test.mjs) verifican reintentos, concurrencia, reversión e importación.

## ADR-015 · Ampliar T1 sin repetir sorteos

- **Fecha y estado** — 2026-12-21 · aceptada para la rama.
- **Contexto** — Al crecer de 24 a 34, una semilla y un ordinal dan la misma rareza pero pueden seleccionar otro ID. Eso altera incluso la viabilidad de forjas ya efectuadas.
- **Decisión** — Al continuar, conservar el prefijo v1 de operaciones locales y usar los grupos ampliados solo para las nuevas. Rechazar prefijos alterados al restaurar sobre una partida. En cuenta basta leer el estado v1 y avanzar de versión al escribir.
- **Consecuencias** — Se evita guardar saldos declarados o borrar emblemas. Un lector anterior no entiende v2. En caso de reversión hay que conservar el lector compatible y la API o pausar T1. Otra ampliación requiere comprobar de nuevo las dos versiones anteriores.
- **Evidencia** — [Reglas y referencia fija](../tests/coleccion-reglas.test.mjs), [cuenta](../tests/coleccion-api.test.mjs), [IndexedDB](../tests/web/coleccion-juego.mjs). Complementa ADR-012 y ADR-013.

## Plantilla para la próxima decisión

Añade el siguiente número libre antes de esta plantilla. Conserva el registro anterior y enlázalo si queda sustituido. Para una decisión nueva documenta la razón confirmada por quien la toma.

```md
## ADR-NNN · Título breve

- **Fecha y estado** — AAAA-MM-DD · propuesta, aceptada o sustituida
- **Contexto** — problema, restricciones y módulos afectados
- **Opciones** — alternativas consideradas con el mismo criterio
- **Decisión y motivo** — opción elegida y razón comprobada
- **Consecuencias** — beneficios, costes, riesgos, migración y reversión
- **Evidencia** — enlaces al cambio, archivos, pruebas y documentación
- **Seguimiento** — responsable, condición para revisarla y ADR relacionada
```
