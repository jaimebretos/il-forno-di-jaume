# Fuga del Forno · Cómo retomar el trabajo

La rama de trabajo es `feature/fuga-forno` en `jaimebretos/il-forno-di-jaume`. Tiene dos destinos independientes. Antes de continuar, comprobar en GitHub la punta de la rama y en Cloudflare los dos despliegues. El commit anterior al local y las pegatinas es `cfa98bc174349a82d78092485ab1a13e52e5d300`. El estado inicial de producción de Pages era `4f770c05a87975b394891f05e7eb091e77841016`.

## Carta y página de error

- Cloudflare Pages, proyecto `il-forno-di-jaume`, carpeta `public`. La rama de producción es `main`. Probar en la vista previa de la rama antes de decidir el paso a la web principal.
- `public/index.html` carga los recursos de `public/secreto/`. `public/recoger/pedido.js` construye la pegatina para cada pizza al pintar la carta. El tirador solo está en la pizza con id `quattro`. La Dolce comparte su imagen de reserva. No identificar la pizza por el archivo ni por su posición.
- En la esquina inferior derecha, arrastrar hacia arriba a la izquierda o tocar dos veces. Probar también Intro, cancelar el arrastre, Escape, volver a la carta y los controles +/−. Con bolsa llena el enlace abre otra pestaña para conservar el carrito en memoria. El juego jamás recibe parámetros de la carta.
- Comprobar una ruta inexistente, p. ej. `/caso-404`, con respuesta HTTP 404. Pulsar «Investigar lo ocurrido». No redirigir las API, las reservas ni los errores de pago. Verificar los enlaces existentes que dependen de rutas limpias después de añadir `public/404.html`.

## Juego

- Worker de Cloudflare `forno-calabozo`, dominio `jail.fornodijaume.com`. Sin bindings. La portada sigue sin JavaScript. Al pulsar «Iniciar la fuga» se carga `/fuga/` y, desde la sala 14 completada, se abre Mi local. El botón del tablero permite volver sin perder los movimientos del intento actual.
- `workers/local.js` calcula los desbloqueos y dibuja el escenario. `workers/casa.js` gestiona el nombre, las diez elecciones, las animaciones, el álbum y el epílogo. `workers/fuga.js` gestiona los turnos y el guardado. `workers/jail.js` sirve el HTML y los módulos del juego. `workers/campaign.js` tiene los niveles. Las flechas ganadoras están en `tests/fuga.test.mjs`.
- El progreso pertenece a ese navegador y origen. Se conserva `ifj_fuga_1`, con `best`, `last`, `campaign`, `localName` y `decor`. El saldo de deshacer sigue en `ifj_fuga_undo_1`. No borrar estos datos. El nombre se escribe con textContent. No hay alta de usuario, premios reales ni escritura en D1.
- Hitos de revisión. Sala 14 abre el local, 28 inaugura, 31 a 58 desbloquean estilos cada tres salas, 72 da la copa. Para el epílogo hacen falta 216 estrellas. La decoración se puede cambiar sin gastar estrellas.

## Comprobar y desplegar

Con Node 24, desde la raíz del proyecto:

```sh
node --test tests/*.mjs
node scripts/empacar-calabozo.mjs > /tmp/jail.mjs
node --check /tmp/jail.mjs
```

Para actualizar el juego, enviar el módulo de salida como módulo ES del Worker `forno-calabozo` conservando su configuración. Comparar después las respuestas de `/`, `/fuga/` y `/fuga/game.js` con las generadas por el módulo. No utilizar el proyecto Pages para sustituir este Worker. Para revertir el juego se puede volver al despliegue anterior desde las versiones de ese Worker.

## Siguiente sesión

1. Revisar la vista previa de Pages en un iPhone real con Safari, en particular el tirador, la bolsa y el botón atrás. Si Jaime aprueba la carta, pasar los cambios de `public/` a producción sobre el último `main`, sin reemplazar cambios de otras ramas.
2. Pulir las animaciones de instalación. Hoy se comparte una caja que se abre y vuela al objeto o al rótulo. Faltan animaciones propias para cada mueble, un recorrido más largo por la calle y continuidad de cámara entre tablero y local.
3. Ampliar el recetario. Hoy recoge las historias desbloqueadas de las salas 29 a 58. Añadir recetas reales solo cuando estén definidas. La vista del mapa conserva la fachada compacta original.
4. Si se quiere acceso directo a Mi local desde la raíz, mantener el aislamiento de la portada y ofrecer un enlace explícito a `/fuga/`. La raíz no consulta partidas guardadas.
