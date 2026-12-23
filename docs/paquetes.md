# Paquetes del Cuaderno

## Edición 01 · Diez mesas, tres cocinas

Desde `/bottega/#quaderno` abre [el índice de las diez mesas](../public/bottega/edicion.js) con `#quaderno/mesas-01`. El directorio y las fichas funcionan sin tener cuenta, invitación ni cromos. Busca por título, cocina, ingrediente etiquetado, duración, nombre de anfitrión o identificador. Ejemplo de enlace relativo a la raíz del sitio, `/bottega/#quaderno/M01-06`.

| Anfitrión | Tema | Italia | Francia | China |
|---|---|---|---|---|
| S1-25 Pomina | Tomate en tres tiempos | M01-01 | M01-02 | M01-03 |
| S1-26 Rullo | Harina y sartén | M01-04 | M01-05 | M01-06 |
| S1-27 Nina | Salsas que se abrazan | M01-07 | M01-08 | M01-09 |
| S1-28 Violeta | La huerta a bocados | M01-10 | M01-11 | M01-12 |
| S1-29 Chicco | Un grano, tres texturas | M01-13 | M01-14 | M01-15 |
| S1-30 Forna | Bordes de oro | M01-16, M01-18 | M01-17 | — |
| S1-31 Lou | Cucharas de invierno | M01-19, M01-21 | M01-20 | — |
| S1-32 Crosta | El primer crujido | M01-22, M01-24 | M01-23 | — |
| S1-33 Colette | Al punto de cuajar | M01-25, M01-27 | M01-26 | — |
| S1-34 Nube | La última cucharada | M01-28, M01-30 | M01-29 | — |

## Preparar otra edición

Para añadir una sola receta, sin anfitrión ni cromo, sigue [Añadir una receta](bottega.md#añadir-una-receta).

1. **Seleccionar el contenido público.** Revisa duplicados con `REC-xx`, Asia y ediciones previas. Mantén fuera de este repositorio todo el material de planificación privado, también en ramas, pruebas y mensajes de commit.
2. **Escribir y contrastar.** [Recetas](../public/ediciones/recetas-01.js) conserva medidas métricas, raciones, minutos totales, pasos, indicador sensorial y consejo. Comprobar cantidades contra los pasos, tiempo de reposo y equipo. Confirmar con una elaboración real antes de atribuir una prueba de cocina.
3. **Vincular por identificadores.** Reserva un prefijo de edición nuevo, conserva los enlaces existentes y define cada trío en [mesas](../public/ediciones/mesas.js). Se puede reutilizar un anfitrión. Mantén la receta de entrada de cada cromo. Para añadir otra edición, amplía el registro de ediciones del generador, el enrutado y la selección por mesa sin mezclar tríos de distintas ediciones. Hoy solo existe M01.
4. **Cuidar la partida.** Un nuevo paquete no exige ampliar T1. Si se hace, preserva los ID, rarezas, sorteos históricos y emblemas. Versiona el lector antes de cambiar grupos. Consulta [la simulación y las reglas](minijuegos.md#la-collezione-t1).
5. **Verificar.** Ejecuta `npm run prepare` y guarda el índice generado. Comprueba los dos buscadores, teclado, recarga, Atrás, fichas enlazadas, casillas, filtros y emblemas. El contador de aperturas solo se activa con consentimiento. No adjunta el identificador de receta. Los enlaces no necesitan parámetros de campaña o reserva.

Con Node 24, desde la raíz y con los servicios de pruebas locales que describe el README, ejecuta

```sh
npm run prepare
npm run css
node --test tests/edicion.test.mjs tests/cuaderno.test.mjs tests/coleccion*.test.mjs
node --test tests/*.test.mjs
npm run test:web
node scripts/simular-coleccion.mjs
git diff --check
```

El envío a una rama pública hace visibles sus archivos. La publicación requiere una autorización independiente. Para revertir la presentación restaura únicamente la vista correspondiente. Conserva los lectores v2 de álbum y API mientras existan partidas nuevas. Si hay dudas, pausa la colección y evita cualquier borrado.
