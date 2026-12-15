# Il Forno di Jaume · Visibilidad y recogida en Pamplona

Auditoría del 15 de diciembre de 2026. Las líneas corresponden a [la versión de producción revisada](https://github.com/jaimebretos/il-forno-di-jaume/tree/98f60465e469fd734c052c91d1e6b1bc12e660fd), anterior a la rama. Se inventariaron 147 archivos, incluidos los recursos gráficos, los endpoints, las migraciones, la configuración, los documentos y las pruebas.

## 1. Qué había en producción

| Evidencia en el commit 98f6046 | Diagnóstico |
|---|---|
| `wrangler.toml:1–3,9–10` y `index.html:34–40,769–770,829` | Pages publica public/. El número ficticio y las marcas de datos incompletos estaban en la copia antigua de la raíz, fuera del sitio servido. Se retiraron y se marcó esa copia como no indexable. |
| `public/robots.txt:1–6`, `public/sitemap.xml:1–26`, `public/BingSiteAuth.xml:1–4` | Regla general permisiva, restricciones de administración y API. Seis URL limpias con prioridad, sin fechas. XML de verificación Bing disponible. Faltaban llms.txt y _redirects. Un archivo de Bing presente no prueba que la propiedad siga verificada. |
| `public/_headers:1–8`, `public/patata/index.html:7`, `public/auth/callback/index.html:1–3`, `functions/api/_utils.js:3–10`, `functions/api/fattoria/_session.js:11`, `functions/api/fattoria/settings.js:15` | El panel tenía meta y cabecera de exclusión. La API devolvía JSON sin X-Robots-Tag. El callback solo añadía noindex por JS en pruebas. La rama aplica cabeceras estáticas y middleware de API porque Pages Functions no hereda _headers. Disallow limita el rastreo y puede impedir leer noindex. Ninguna directiva sustituye la autenticación. |
| `public/index.html:7–22`, `public/bottega/index.html:6–21`, `public/fattoria/index.html:4–12`, `public/legal/{aviso-legal,cookies,privacidad}.html:4–10` | Canónicas HTTPS sin www coherentes con el sitemap. Barra en directorios, páginas legales sin extensión. Solo español, sin equivalentes traducidos que justifiquen hreflang. Previews con meta JS y noindex predeterminado de Pages. La rama añade reglas por host también para el dominio base pages.dev. Faltaban tarjetas sociales en granja y legales y twitter:card en Bottega. |
| `public/index.html:297,337,343,367,543,546–644,685–872`, `public/historia.js:4–10,72` | Header, secciones, main del configurador, artículos, footer y H2 editoriales ya presentes. Un H1 vacío hasta ejecutar el relato. H3 centrados en diálogos. Las imágenes HTML estáticas tienen alt, incluidas las decorativas con alt vacío. La rama rellena H1 sin modificar la animación y usa H3 en las fichas estáticas. |
| `public/index.html:351,454,563–598,602–638,1924–1938` | Método, trazas, invitación, cómo pedir y cinco respuestas reales en HTML. La confirmación, dirección, horario y preguntas opcionales dependían de JS y configuración. No había zona confirmada. Se mantiene la invitación sin prometer reparto ni venta libre. |
| `public/index.html:24–54,638,1286–1313,2015–2037`, `public/menu-config.js:7–13,107–181`, `functions/api/menu-settings.js:15–41` | El JSON-LD inicial ya contenía seis precios, pero el contenedor visual estaba vacío. JS reescribía el menú y podía sustituir el domicilio estructurado por texto. Se cotejaron los seis nombres, descripciones y precios con featured_pizzas en D1 mediante lectura. De 10,00 a 13,52 € en las destacadas. Las sugerencias y la base personalizable son combinaciones, no otras pizzas de precio fijo. |
| `public/config.js:4–11`, `wrangler.toml:9`, `public/legal/datos.js:1–16`, `public/legal/aviso-legal.html:22–23`, `public/legal/privacidad.html:21–22` | WhatsApp real coincidente. No había titular, domicilio fiscal, correo ni perfiles oficiales confirmados. No confundir dirección de recogida con domicilio fiscal. Las advertencias de titular están restringidas a pruebas y local. |
| `public/bottega/index.html:21,35–40,69–78`, `public/bottega/app.js:109–151`, `public/fattoria/index.html:7–12,24–26`, `public/legal/*.html:17–22` | Un H1 en cada una. La biblioteca y cuatro Recipe se construían en JS. Se generan ahora HTML para las cuatro recetas y JSON-LD desde KNOWLEDGE. La interfaz sigue rellenando la biblioteca con 18 fichas. La granja se identifica como juego virtual. |

### Comprobaciones remotas previas

- HTTP 200 para las seis canónicas, robots.txt, sitemap.xml, BingSiteAuth.xml y [la imagen OG](https://fornodijaume.com/assets/cartoon/og-forno.png). PNG de 1200 × 630 idéntico al de Git. Panel con noindex y API pública de configuración sin esa cabecera.
- HTTP de la raíz ya respondió 301 hacia la raíz HTTPS. El ajuste global Always Use HTTPS figura apagado. SSL full, sin regla de redirección simple de zona detectada. El host www no tenía registro DNS propio y dio 503 desde el entorno de comprobación.
- Bot Fight Mode apagado, protección general contra bots de IA desactivada y robots.txt gestionado por Cloudflare desactivado. No se comprobó acceso desde IP auténtica de cada rastreador ni se hicieron cambios de zona.

## 2. Datos para todas las fichas

Fornodijaume SL · hola@fornodijaume.com · Solo recogida. Cualquiera puede solicitar una invitación. Existe un rótulo que se va a renovar. Cloudflare ya redirige www a HTTPS sin www, conservando ruta y consulta. El correo funciona como reenvío entrante.

**Il Forno di Jaume** · Miguel Astrain 32, 31006 Pamplona, España · +34 711 295 901 · https://fornodijaume.com/

Recogida de jueves a sábado, de 20:00 a 23:00, solo con invitación y reserva confirmada. La disponibilidad de cada día se gestiona en el panel. El horario publicado no crea franjas. No se ha anunciado reparto, comedor ni acceso sin invitación.

### Datos que debe rellenar Jaume

- Antes de publicar, confirmar que se puede difundir el número de la calle como punto de recogida. Ya aparece en el HTML, JSON-LD y llms.txt de la rama. Una preview noindex no es privada.
- Confirmar si el rótulo es permanente, si hay atención presencial durante el horario indicado y si se opera al menos 12 semanas consecutivas al año. Indicar municipios reales si se hace reparto.
- Facilitar perfil oficial de Instagram y, cuando existan, URL públicas de las tres fichas. En `public/config.js` se encuentran recogida, whatsapp, perfiles y legal. No se rellenan perfiles ni identificadores con enlaces a búsquedas.
- Para los textos legales, facilitar NIF, domicilio fiscal, teléfono y fecha de revisión. Confirmar con la gestoría qué datos publicar. Revisar también PENDIENTES.md.

## 3. Mantenimiento y pruebas

1. Editar los datos en `public/config.js`, las seis destacadas en `public/menu-config.js`, las FAQ visibles en `public/index.html` o las recetas en `public/bottega/bottega-data.js`.
2. Ejecutar `node scripts/seo.mjs` con Node 24. Mantener los comentarios delimitadores en HTML. Revisar el diff y actualizar lastmod de las URL que hayan cambiado de forma significativa. No renovar todas las fechas en cada despliegue.
3. Ejecutar `node scripts/seo.mjs --check` y `node --test tests/*.mjs`. La generación es local, no requiere instalar paquetes ni cambiar el build de Pages.
4. Si se edita la carta desde /patata, el navegador sigue usando D1. Replicar los cambios en CLASSICS y regenerar antes de publicar para mantener sincronizados HTML y llms.txt. Las pruebas sin conexión no leen D1.
5. Tras publicar, pasar la portada y Bottega por [Schema Markup Validator](https://validator.schema.org/) y [Rich Results Test](https://search.google.com/test/rich-results). JSON correcto no implica resultados enriquecidos. llms.txt es un resumen auxiliar, no garantiza citas. ClaudeBot puede recopilar para entrenamiento y Claude-SearchBot para búsqueda. Ambos están permitidos por petición expresa.

## 4. Acciones externas en orden

1. **Cloudflare.** Ya realizado y comprobado. Configuración de referencia para www. En DNS añadir www como CNAME con destino fornodijaume.com y proxy naranja, comprobando la cobertura TLS. En Rules → Redirect Rules crear una regla para `http.host eq "www.fornodijaume.com"`, destino dinámico `concat("https://fornodijaume.com", http.request.uri.path)`, código 301, conservar la consulta. Probar HTTP y HTTPS con /bottega/ y /?codigo=PRUEBA sin canjear códigos. Verificar primero el 301 de HTTP sin www. Activar Always Use HTTPS solo si se necesita en toda la zona y todos los hosts admiten TLS. Evitar reglas duplicadas. En AI Crawl Control comprobar OAI-SearchBot, PerplexityBot y Claude-SearchBot, permitir rastreo público y revisar eventos de seguridad. No crear excepciones basadas solo en User-Agent. Mantener robots gestionado desactivado para evitar reglas contradictorias.
2. **Google.** Tras publicar en main, abrir [Search Console](https://search.google.com/search-console/sitemaps?resource_id=sc-domain%3Afornodijaume.com). El sitemap ya fue aceptado el 14 de diciembre. Reenviar una vez https://fornodijaume.com/sitemap.xml si procede. Inspeccionar la raíz, /bottega/ y /legal/privacidad, probar la versión publicada y revisar canónica seleccionada. Solicitar rastreo solo para contenidos actualizados. No pedir indexación de URL con QR, antiguas .html, duplicados ni previews.
3. **Bing.** Abrir [Webmaster Tools](https://www.bing.com/webmasters/), importar desde Search Console o verificar con el XML existente si coincide con el de la cuenta. En Sitemaps enviar el mismo mapa. En Inspección de URL comprobar portada y Bottega y solicitar indexación si procede.
4. **Google Business Profile.** Buscar primero si ya existe ficha. Dar de alta un establecimiento solo si hay atención presencial real, señalización fija y personal durante el horario comunicado. Si se visita o entrega al cliente sin recibirlo en el domicilio, ocultar la dirección y declarar únicamente las zonas atendidas. La recogida privada por sí sola no acredita el modelo de área de servicio. Usar el método de verificación ofrecido por Google. Si pide vídeo, mostrar calle, rótulo, equipamiento y prueba de gestión sin datos de clientes.
5. **Apple Business.** En [Apple Business](https://business.apple.com/) verificar la organización. Para validar el dominio, copiar exactamente nombre y contenido del TXT que entregue Apple en Cloudflare → DNS → Add record → TXT. Conservar los registros existentes. Volver a Apple y verificar. Completar el segundo método solicitado. La validación del dominio por sí sola no verifica un establecimiento. Si admite la ubicación, crear o reclamar la ficha, revisar dirección, pin y horario, y añadir la acción de pedido a https://fornodijaume.com/#pedido si se permite y el acceso es adecuado para clientes.
6. **Tripadvisor.** Esperar mientras sea solo por invitación. La categoría admite comida preparada para llevar. Exige atender al público sin membresía, operar con horario regular al menos 12 semanas consecutivas al año y mantener ubicación permanente en una localidad. Mostrar dirección y horario comprobables. Cuando se cumpla, comprobar duplicados y solicitar el alta con la misma identidad, web, teléfono y fotos reales.

### Referencias oficiales

[Headers de Pages](https://developers.cloudflare.com/pages/configuration/headers/) · [Redirección www](https://developers.cloudflare.com/rules/url-forwarding/examples/redirect-www-to-root/) · [Google Business Profile](https://support.google.com/business/answer/3038177) · [Apple, verificación](https://support.apple.com/guide/business/sign-up-and-verify-your-organization-axm402206497/web) · [Apple, acciones](https://support.apple.com/en-ie/guide/business/abcba5e65376/1/web/1) · [Tripadvisor](https://www.tripadvisor.com/Trust-lvz7RK0Xs9UI.html) · [Bing](https://www.bing.com/webmasters/help/url-inspection-55a30305) · [Anthropic](https://privacy.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler)
