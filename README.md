# Il Forno di Jaume — Plataforma de Reservas por Invitación QR

Proyecto completo listo para desplegar en **Cloudflare Pages + Cloudflare D1** (0 €/mes).

## Minijuegos de invitación

**Antes de diseñar una pantalla o personaje, consulta la [dirección de arte y las dos láminas aprobadas](docs/direccion-artistica.md).**

[Hoja de ruta y guía para Gemini](docs/minijuegos.md) · [Operazione Babbo Natale](docs/operazione-babbo-natale.md) · [Sala de demos](public/juegos/index.html) · [Pruebas de los juegos y los códigos](tests/juegos.test.mjs)

## Qué incluye este repositorio
- **`public/index.html`**: Web interactiva estilo Apple + videojuego (5 Clásicas + estudio "Crea la tuya" con base tomate/blanca, queso libre de cupo, oleadas de pedazos, máx. 2 dosis/ingrediente y 5 totales, Piña Imperial Oro 24k de 500 €, masa Con/Sin Gluten, optimización móvil, lectura automática de `?code=` desde QR, login Google/Apple/Email y envío de pedido por WhatsApp).
- **`public/patata/index.html`**: Panel de control oculto protegido por clave maestra (`ADMIN_SECRET`) y bloqueado para buscadores (`noindex`). Permite generar lotes de códigos de un solo uso con **QR imprimibles**, habilitar fechas con cupo de masa madre y antelación mínima, y gestionar/cancelar pedidos.
- **`functions/api/*`**: Backend serverless en Cloudflare Pages Functions (`/api/tokens`, `/api/dates`, `/api/order`, `/api/admin/verify`) con quemado atómico del token y control de cupo de masa.
- **`schema.sql`**: Tablas SQLite para Cloudflare D1.

---

## Despliegue paso a paso (15 minutos)

### 1. Subir el proyecto a GitHub
1. Descomprime este ZIP y sube la carpeta `il-forno-di-jaume` a un repositorio privado en tu cuenta de **GitHub**.
2. Antes de subir (o después), edita `wrangler.toml` y `public/config.js` con tu teléfono de WhatsApp (`34XXXXXXXXX`) y tu dominio.

### 2. Crear la Base de Datos D1 en Cloudflare
En tu ordenador (con Node.js instalado) o desde el panel de Cloudflare (**Storage & Databases > D1 SQL Database > Create**):
```bash
npm install
npx wrangler login
npx wrangler d1 create il-forno-db
```
Copia el `database_id` que te devuelva y pégalo en `wrangler.toml`. Luego crea las tablas en producción:
```bash
npm run db:init:remote
```

### 3. Conectar GitHub con Cloudflare Pages
1. Entra en **Cloudflare Dashboard > Workers & Pages > Create > Pages > Connect to Git**.
2. Selecciona tu repositorio `il-forno-di-jaume`.
3. En configuración de compilación:
   - **Build command**: *(déjalo vacío)*
   - **Build output directory**: `public`
4. Pulsa **Save and Deploy**.

### 4. Vincular D1 y configurar las variables secretas
Dentro de tu proyecto en **Cloudflare Pages > Settings**:
1. **Bindings > Add > D1 database**:
   - Variable name: `DB`
   - D1 database: `il-forno-db`
2. **Environment variables > Add** (en *Production*):
   - `ADMIN_SECRET` (márcalo como **Encrypt/Secret**): tu contraseña para entrar a `/patata`.
   - `WHATSAPP_PHONE`: tu número con prefijo sin `+` (ej. `34612345678`).
   - `SITE_URL`: tu dominio (ej. `https://ilfornodijaume.com`).
3. Haz un **Retry deployment** (o un push a GitHub) para que tome los cambios.

### 5. Activar Login con Google, Apple y Correo (Supabase Auth)
1. Crea un proyecto gratuito en **Supabase** (`supabase.com`).
2. Ve a **Authentication > Providers**:
   - Activa **Email** (gratis).
   - Activa **Google** (gratis usando tu OAuth Client ID de Google Cloud Console).
   - *(Opcional)* Activa **Apple** (requiere cuenta de Apple Developer de 99 $/año).
3. En **Authentication > URL Configuration**, añade tu dominio (`https://ilfornodijaume.com`) en *Site URL* y *Redirect URLs*.
4. Copia tu `Project URL` y `anon public key` en `public/config.js` y haz push a GitHub.

### 6. Probar tu sistema
1. Entra en `https://tudominio.com/patata` con tu `ADMIN_SECRET`.
2. Ve a **Fechas y Cupos** y habilita una fecha futura (ej. próximo viernes, 14 pizzas, 48h de antelación).
3. Ve a **Códigos y QR**, genera 1 invitación y escanea el QR con tu móvil.
4. Diseña una pizza, inicia sesión, confirma y comprueba cómo se abre WhatsApp con el pedido formateado y el código queda marcado como **Usado** en `/patata`.
