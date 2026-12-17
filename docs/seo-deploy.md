# SEO y despliegue — Cucháforas

Este documento resume lo que genera el build y los pasos de infraestructura que
no viven en el repositorio (Hostinger, Search Console y webhook del CMS).

## 1. Qué genera `pnpm build`

`apps/web` construye el cliente, compila la entrada SSR y prerenderiza cada ruta
con `scripts/prerender.mjs`:

- `dist/index.html`, `dist/proyecto/index.html`, `dist/proceso/index.html`,
  `dist/creadoras/index.html`, `dist/equipo/index.html`, `dist/contacto/index.html`
- Una carpeta `dist/creadoras/<slug>/index.html` por cada artesana publicada
  en la API en el momento del build.
- `dist/404.html` (con `robots: noindex`).
- `dist/sitemap.xml` con todas las URLs canónicas y `lastmod` de cada ficha.
- `dist/robots.txt` (copiado de `apps/web/public/robots.txt`).
- `dist/redirects.json` y `dist/htaccess-redirects.conf`: redirecciones 301
  generadas desde los IDs numéricos y del historial de slugs.
- `dist/404.html`, cabeceras por ruta, JSON-LD (`Organization`, `WebSite`,
  `CollectionPage`/`ItemList`, `ProfilePage`/`Person`, `BreadcrumbList`) y
  contenido completo en el HTML, sin depender de JavaScript.

La lista de artesanas se consulta a la API en cada build; no hay slugs ni
cantidades fijas en el código. Si la API falla, el build termina con error y no
se debe desplegar (la versión anterior sigue publicada).

## 2. Configuración en Hostinger

> El sitio de producción responde con `platform: hostinger`. `apps/web/vercel.json`
> no aplica a ese hosting.

1. Subir el **contenido** de `apps/web/dist/` a `public_html` (no la carpeta
   `dist` completa). Deben quedar accesibles `/robots.txt`, `/sitemap.xml`,
   `/404.html` y las carpetas de rutas (`/proyecto/`, `/creadoras/.../`).
2. El rewrite de la SPA (hPanel o `.htaccess`) debe dejar pasar archivos y
   directorios existentes:
   - Si existe el archivo o directorio, se sirve ese contenido.
   - Solo las rutas desconocidas caen a `404.html` (o al fallback de la SPA si se
     prefiere, pero con `404.html` evitamos soft 404).
3. **Canonical con barra final**: las rutas se sirven como directorios
   (`/proyecto/`, `/creadoras/<slug>/`). Los canonical, OG y sitemap usan la
   versión con barra final. Verificar que Hostinger responda 200 directamente en
   `/proyecto/` y `/creadoras/<slug>/`.
4. **Redirección www → ápice**: aplicar en hPanel o añadir al `.htaccess`:
   ```apache
   RewriteEngine On
   RewriteCond %{HTTP_HOST} ^www\.proyectocuchaforas\.cl$ [NC]
   RewriteRule ^ https://proyectocuchaforas.cl%{REQUEST_URI} [R=301,L]
   ```
5. **Redirecciones de IDs y slugs anteriores**: copiar las reglas de
   `dist/htaccess-redirects.conf` dentro del `.htaccess` de Hostinger (bloque
   `<IfModule mod_rewrite.c>`). Se regeneran en cada build.
6. **404 personalizado**: en hPanel (o `.htaccess`) apuntar el error 404 a
   `/404.html`.
7. Limpiar la caché de Hostinger/hcdn después de cada despliegue y verificar que
   el HTML no quede cacheado demasiado tiempo (los assets con hash sí pueden
   cachearse largo).

### Verificación con curl

```bash
# robots y sitemap reales (no el index.html de la SPA)
curl -s https://proyectocuchaforas.cl/robots.txt
curl -s https://proyectocuchaforas.cl/sitemap.xml | head -20

# www redirige al ápice
curl -sI https://www.proyectocuchaforas.cl/ | grep -iE 'HTTP/|location:'

# HTML con contenido y metadatos sin ejecutar JS
curl -s https://proyectocuchaforas.cl/creadoras/ | grep -oE '<title>[^<]+|<h1[^>]*>[^<]+'
curl -s https://proyectocuchaforas.cl/creadoras/<slug>/ | grep -oE '<title>[^<]+|rel="canonical" href="[^"]+"'

# URL inexistente debe ser 404
curl -s -o /dev/null -w '%{http_code}\n' https://proyectocuchaforas.cl/no-existe
```

## 3. Actualización automática al cambiar artesanas en WordPress

El plugin `cuchaforas-core` incluye `includes/deploy-webhook.php`. Escucha
altas, ediciones, cambios de estado (publicar/borrador/papelera) y eliminaciones
de artesanas, y guarda el historial de slugs en `_cuchaforas_slugs_anteriores`.

Constantes en `wp-config.php` (nunca en el repo):

```php
// URL a la que se enviará el POST al cambiar una artesana.
define( 'CUCHAFORAS_DEPLOY_WEBHOOK_URL', 'https://api.github.com/repos/OWNER/REPO/dispatches' );
// Token con permiso de escritura de contenidos si se usa GitHub repository_dispatch.
define( 'CUCHAFORAS_DEPLOY_WEBHOOK_TOKEN', 'github_pat_...' );
// Opcional: secreto para firmar el cuerpo con HMAC SHA-256 (X-Cuchaforas-Signature).
define( 'CUCHAFORAS_DEPLOY_WEBHOOK_SECRET', 'una-cadena-larga' );
```

El payload incluye los campos planos (`event`, `post_id`, `slug`, `post_type`,
`timestamp`) y los campos que espera GitHub (`event_type: "cms-update"`,
`client_payload`). Si el token está definido se envía
`Authorization: Bearer <token>` y `Accept: application/vnd.github+json`.

### Flujo recomendado (GitHub Actions)

1. Crear un workflow en el repo que escuche `repository_dispatch` de tipo
   `cms-update` y también `push` a la rama principal.
2. El workflow instala dependencias, ejecuta `pnpm build` (que prerenderiza y
   genera sitemap/redirecciones consultando la API) y sube `apps/web/dist/` a
   Hostinger por FTP/SFTP/SSH o el método habilitado en el hosting.
3. Ejemplo base (ajustar credenciales a secrets del repositorio):

```yaml
name: build-deploy
on:
  push:
    branches: [main]
  repository_dispatch:
    types: [cms-update]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm build
      - name: Deploy a Hostinger
        run: |
          # Ejemplo: rsync por SSH; reemplazar por FTP/SFTP o el método del hosting.
          rsync -az --delete apps/web/dist/ "$HOSTINGER_USER@$HOSTINGER_HOST:~/domains/proyectocuchaforas.cl/public_html/"
        env:
          HOSTINGER_USER: ${{ secrets.HOSTINGER_USER }}
          HOSTINGER_HOST: ${{ secrets.HOSTINGER_HOST }}
```

Mientras no se configure el webhook/CI, cada cambio en el CMS requiere ejecutar
`pnpm build` y subir `apps/web/dist/` manualmente para reflejar altas, bajas o
ediciones en el sitio.

## 4. Lanzamiento SEO

1. Verificar la propiedad de dominio en **Google Search Console** (DNS TXT) y
   **Bing Webmaster Tools**.
2. Enviar `https://proyectocuchaforas.cl/sitemap.xml` y solicitar indexación de
   `/`, `/creadoras/` y de las fichas principales.
3. Validar JSON-LD en Rich Results Test y las vistas previas sociales
   (Facebook Sharing Debugger / WhatsApp).
4. Asegurar que el enlace de la bio de Instagram y la bitácora de Blogger
   apunten al sitio oficial.
5. Revisar periódicamente páginas indexadas, consultas de marca (`cuchaforas`),
   Core Web Vitals y errores de cobertura.

## 5. Notas

- `api.proyectocuchaforas.cl` ya responde con `x-robots-tag: noindex`; el
  contenido indexable es el del frontend.
- Las redirecciones incluyen `/creadoras/:id` → `/creadoras/:slug/` y los slugs
  anteriores guardados en el CMS. Si se renombra una artesana, el siguiente
  build genera la nueva regla 301 automáticamente.
- Si una artesana se elimina o pasa a borrador, el siguiente build quita su
  página, su enlace en la galería, su URL del sitemap y sus redirecciones; la
  URL antigua responde 404.
