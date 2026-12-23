# L’Officina y L’Ingegnere · Primera revisión

La Bottega conserva `/bottega/` y los enlaces anteriores. Los cuatro accesos comparten el menú y el índice móvil. Este documento registra decisiones y casillas por comprobar. El contenido que consume la web se edita en `public/bottega/`.

## 03 // El taller

Desde [el Taller por tareas](bottega.md#taller-por-tareas) entra en «Fabricar un útil» o sigue la fórmula `REC-02` hasta el indicador. Puedes volver al punto de lectura con Atrás o «Volver a REC-02». El enlace compartido incluye las medidas y funciona por sí solo.

La entrada `#officina` destaca la pieza que se puede adaptar a la caja de cada persona. Le siguen los equipos que ya se pueden consultar y los bocetos. Se filtra por `Horno / Cocina` y `Otros diseños`. El catálogo distingue equipamiento (`OFF-…`, grupo `equipo`) de diseños (`CAD-…`, grupo `disenos`).

### Plantilla de una ficha

| Campo | Qué escribir |
| --- | --- |
| `id`, `title`, `summary` | Código estable, nombre de la pieza y problema que resuelve en una o dos frases. |
| `tag` y `state` | Uso principal y estado editorial. `soon` para una idea, `prototype` para un modelo pendiente de impresión y verificación, `published` al cerrar su validación. |
| `design.revision` | Número de revisión. Registrar cambios para poder reproducir el archivo. |
| `design.use` | Uso, entorno y limitaciones. |
| `design.material`, `nozzle`, `layer` y `orientation` | Polímero, diámetro de boquilla, altura de capa y orientación. Diferenciar ajustes propuestos y ajustes que se han probado. |
| `design.duration` | Tiempo real y, cuando se conozca, impresora y perfil del laminador. Mantener `null` si falta la medición. |
| `design.photo` y `design.download` | Rutas opcionales de foto y archivo que se autoriza a compartir. El botón de descarga estática se oculta si falta el archivo. |
| `design.generator` | Solo para un modelo ajustable. `nivel` usa la geometría de `indicador.js` y crea ambos archivos localmente. |
| `design.check` | Comprobación pendiente en el prototipo. Al resolverla, registrar el resultado en `sections` y retirar la nota. |
| `steps`, `sections` y `links` | Medición, fabricación y uso. Enlazar la guía, el ensayo o la ciencia por ID. |

Para una herramienta comercial bastan `metrics` con las magnitudes útiles, `sections` con su uso y comprobaciones, y `links` con los protocolos en los que se emplea. Ver `OFF-02` para el pirómetro y la sonda. Las ilustraciones del catálogo están en `officina.js`.

### CAD-01 · Indicador exterior de nivel · Revisión 01

La pregunta de partida es cuánto ha crecido la masa en bloque sin destapar la caja. Un soporte independiente se apoya al lado de la caja transparente, sobre la misma mesa. Dos puntas señalan las cotas de inicio y objetivo. La segunda es una referencia de observación elegida por quien cocina. En una caja de sección variable, un cambio de altura no equivale al mismo cambio porcentual de volumen.

| Medida en la pantalla | Intervalo de esta revisión | Ejemplo |
| --- | --- | --- |
| Fondo elevado, desde la mesa hasta la cara interior del fondo | 0–20 mm | 5 mm |
| Espesor de la masa al inicio, desde el fondo | 20–65 mm | 30 mm |
| Subida a observar | 50–100 % | 50 % |

El ejemplo sitúa la primera marca a 5 + 30 = 35 mm. La segunda queda a 35 + 30 × 0,50 = 50 mm. Son 40 mm de ancho, 22 mm de fondo y 60 mm de alto. El porcentaje se aplica solo al espesor de masa. Estos límites de diseño mantienen al menos 10 mm entre centros de las puntas. Se han elegido para el prototipo.

- `#CAD-01` abre el ejemplo. `#CAD-01/6-32-100` recupera otra geometría con cotas de 38 y 70 mm. La configuración viaja en el fragmento del enlace.
- La vista de uso y el plano comparten vértices con el modelo. El STL está orientado para apoyar la cara ancha en la cama. Importar en milímetros. OpenSCAD permite cambiar las tres entradas y regenerar el contorno.
- El botón de impresión compone una ficha A4 vertical. `taller.css` fija márgenes de 10 mm y oculta los controles y el enlace de regreso. Las cotas escritas son las que mandan. Las vistas se adaptan al papel.
- Verificación digital de las dos configuraciones de ejemplo. Cada STL consta de 76 triángulos. La malla de cada descarga y la que se obtiene al compilar su fuente OpenSCAD tienen los mismos vértices y volumen. El volumen geométrico del sólido difiere del consumo de filamento con relleno parcial.

**Prueba física pendiente.** Medir la caja real, laminar una unidad, anotar material, boquilla, capa, tiempo y masa de la pieza. Comprobar planitud, estabilidad, alcance visual y altura de cada punta con una regla. Fotografiarla desde el nivel de lectura. Repetir con la caja en su lugar de uso. Revisar la base si vuelca. La pieza solo se apoya por fuera. No se propone contacto con alimentos ni uso cerca del horno.

## 04 // La historia de Jaume

La cabecera y el acceso de la portada llevan a `/sobre-mi/`. `/bottega/#ingegnere` y la búsqueda por «Jaume», «Sobre mí», «ingeniero» o «mi historia» mantienen la entrada anterior. En ambos casos la página abre con la cocina y el origen del reto. Las cuatro etapas enlazan competición y materiales, diseño y liderazgo, análisis de fallos y control de procesos. Una nota firmada cierra el texto con el guiño al viernes siguiente. El lector puede salir hacia una receta, un cálculo o la pieza del taller.

[relato.js](../public/sobre-mi/relato.js) es la fuente de `carta`, `stages` e `hitos`. [ingegnere.js](../public/bottega/ingegnere.js) aporta una sola vista `story` a [pagina.js](../public/sobre-mi/pagina.js) y a La Bottega. El retrato procede de `dibujos.js`. Para editar el perfil conserva la primera persona, los cuatro momentos y la nota firmada. Las fechas pertenecen a la web. `/historia/` sigue contando cómo se hace la pizza en siete pasos.

### Cómo ha crecido Il Forno

Cinco hitos con seis cambios. La Bottega y el indicador comparten uno. Fechas de diciembre de 2026 en hora de Madrid. La primera columna temporal usa la fecha del commit. La segunda recoge el primer despliegue correcto de producción encontrado en Pages que contiene el cambio. Para Asia se verificó la apertura del portal en el Forno. El sitio independiente tiene su propio calendario.

| Cambio | En Git | En la web del Forno | Destino actual |
|---|---|---|---|
| Carta por invitación | 09 · 17:29 · `e76039a` | 09 · 17:41 · `9ed1491` | `/pizzas/` |
| La Bottega | 11 · 13:02 · `4165426` | 11 · 13:03 · `4165426` | `/bottega/` |
| Indicador 3D | 18 · 12:34 · `34320aa` | 18 · 13:42 · `89ffd30` | `/bottega/#CAD-01` |
| Ampliación de La Accademia a diez mundos | 19 · 01:29 · `1a0a4c2` | 19 · 07:17 · `232bcfc` | `/bottega/accademia/` |
| Portal a Asia | 19 · 13:47 · `f0378b3` | 19 · 19:19 · `8785bab` | `https://asia.fornodijaume.com/#portal` |
| Reparto vectorial y 21 menús | 20 · 10:43 · `e8f9ca7` | 20 · 19:06 · `e8f9ca7` | `/juegos/` |

Para contrastar una fila revisa `git show --stat <cambio>` y `git merge-base --is-ancestor <cambio> <publicado>`. Comprueba en Pages el final del despliegue de producción. Una vista previa o una fecha de commit por sí solas no acreditan el estreno. Las pruebas de [Sobre mí](../tests/web/sobre-mi.mjs) recorren los destinos localmente.

## Revisión de documentos y calendario editorial

### Qué se puede comprobar en papel

| Ficha | Decisión en la vista previa | Dato o prueba pendiente |
| --- | --- | --- |
| REC-01 | Directa de 24 h. 250–260 g, 66 % de agua y 2,8 % de sal. Referencia de cálculo de 19 h en frío y 5 h en ambiente. | Confirmar gramaje, sal, levadura y tiempos de una tanda repetida. |
| REC-02 | Contemporánea de 48 h. 260–270 g, 70–72 % de agua, 2,8 % de sal. 42 h de frío y 6 h en ambiente. | Confirmar absorción final. Las 48 h excluyen autólisis y amasado. |
| REC-03 | Poolish y biga permanecen en ensayos. | Comparar tipo y proporción de prefermento por separado antes de fijar fórmula. |
| REC-04 | Masa madre en ensayos. | Registrar refresco, estado del cultivo, dosis y temperatura antes de ajustar la receta. |
| REC-05 | Ficha de coberturas para disco de 30 cm. Se enlaza con la base y se evita otra fórmula de masa. | Validar escurrido y gramajes de cobertura. |
| LOG-001 | Publicación documental, resultado por contrastar. | Método de medida, repeticiones y fotos que permitan contrastar la diferencia de volumen. |
| LOG-002 | Publicación documental, precalentamiento por estudiar. | Modelo de horno, punto de lectura y serie original de temperaturas. |
| LOG-003 | Ensayo abierto al 64, 66 y 68 % de agua. | Pérdida de masa, incidencias al cargar y fotografías comparables. |

Los capítulos del anexo contienen ejemplos numéricos. No sustituyen las mediciones del obrador. Las fichas `REC-01`, `REC-02` y `REC-05` llevan `reviewed: true` y muestran «Revisada técnicamente». Sus fórmulas, sumas de tiempo y horneado se repasaron sobre el papel. `confirmed: true` queda para una tanda medida en el obrador y retira la nota. Sin ninguno de los dos aparece «Pendiente de confirmar». `biblioteca-data.js:revision` decide el texto en todas las vistas. Los ensayos conservan la evidencia y enlazan con el protocolo que originan.

### Contrato de lectura por capas

Dentro de `science()` las fichas piloto guardan `enLaMesa` como texto práctico, `mecanismo` como pares de título y párrafo, y `modeloIngenieria` con `source`, `name`, `equation`, `steps`, `limit`, `tool` y `label`. El mecanismo reutiliza los apartados de la ficha. Las ayudas salen del glosario de Il Quaderno. El estado global se guarda en `ifj_bottega_ingeniero_v1`. Cada acordeón se puede abrir por separado.

| Anexo técnico v1 | Decisión |
| --- | --- |
| 1 · Harina y molienda | Reservar la estimación de absorción hasta contrastarla con cada harina. Mantener el comparador actual. |
| 2 · Agua y sal | Reservar el modelo osmótico. La concentración en la fase acuosa requiere hipótesis explícitas. |
| 3 · Reología y amasado | `LAB-2.5` compara 12 °C según la regla empírica y 11,2 °C según un balance con energías supuestas. El enlace abre la regla de tres factores. |
| 4 · Cinética | `LAB-2.3` compara el Q₁₀ de 2,3 del ejemplo con el de 2 de la calculadora. El coeficiente del simulador se mantiene hasta disponer de datos. |
| 5 y 6 · Horno y cocción | Reservar los modelos de interfaz, radiación y expansión. Mantener las curvas identificadas como ilustrativas. |
| 7 · Control del proceso | `LAB-3.2` distingue variación media de la piedra y lectura superficial. La variación es negativa al restar energía extraída de la aportada. Los 200 s son un ejemplo con potencia neta supuesta. |
| 8 · Referencias | Usar como índice de unidades y términos. Evitar una segunda colección de definiciones. |

### Cómo validar un cambio

Con Node 24, ejecutar `node --test tests/bottega.test.mjs tests/taller.test.mjs tests/sobre-mi.test.mjs`, [los recorridos locales](../README.md#compatibilidad-de-la-web) y `node --test tests/*.test.mjs`. Abrir la portada y seguir `#Q-00.2` → `#REC-01` → `#TOOL-02/REC-01`. Desde `#officina` cambiar los filtros y entrar en `#CAD-01`. Variar las medidas, recargar el enlace, comprobar impresión y descargar ambos formatos. Revisar `#ingegnere` y abrir `#LAB-2.3` desde el final de la historia. Activar el Modo Ingeniero, navegar a `#LAB-2.5` y confirmar que el cálculo continúa abierto.
