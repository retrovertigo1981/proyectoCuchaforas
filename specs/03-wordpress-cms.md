# Spec 03 — WordPress como CMS

- **Estado:** borrador para implementación
- **Rol de WordPress:** solo backend de contenido. Sin tema público, sin plantillas, sin page builders.
- **Frontend:** React/Vite en `apps/web`; WordPress en `api.proyectocuchaforas.cl`.

---

## 1. Decisión: plugin propio + SCF

| Pieza | Qué usamos | Por qué |
|---|---|---|
| Lógica del proyecto | **Plugin propio `cuchaforas-core`** | Control total, versionado en Git, sin dependencias innecesarias |
| Campos editoriales | **Secure Custom Fields (SCF)** | Fork GPL gratuito de ACF; repeater, galería y options pages sin licencia (ADR 0002) |
| Todo lo demás | **Nada** | Menos superficie de ataque y menos actualizaciones |

**No instalamos:** page builders (Elementor, Divi), suites SEO (Yoast, RankMath), plugins de caché, seguridad (Wordfence) ni formularios (Contact Form 7). Lo necesario se implementa en `cuchaforas-core`.

---

## 2. Estructura del plugin

```text
apps/cms/
├── plugin/cuchaforas-core/
│   ├── cuchaforas-core.php        # bootstrap, constantes, hooks, activación
│   ├── includes/
│   │   ├── content-types.php      # CPT artesana
│   │   ├── fields.php             # grupo SCF + JSON
│   │   ├── media.php              # tamaños y serialización de imágenes
│   │   ├── serializers.php        # WP → forma del contrato
│   │   ├── rest.php               # endpoints cuchaforas/v1 + CORS
│   │   ├── contacto.php           # POST /contacto (hCaptcha + wp_mail)
│   │   ├── admin.php              # avisos y columnas del listado
│   │   ├── cli.php                # utilidades WP-CLI (opcional)
│   │   └── hardening.php          # XML-RPC, REST, enumeración, cabeceras
│   ├── acf-json/                  # grupos de campos versionados
│   └── tests/                     # pruebas PHP del serializador
├── theme/cuchaforas-headless/
│   ├── functions.php              # redirige vistas públicas al frontend
│   ├── index.php
│   └── style.css
├── scripts/
│   ├── smoke.sh
│   └── security-check.sh
├── .wp-env.json
└── README.md
```

Mapeo al servidor:

```text
apps/cms/plugin/cuchaforas-core/  →  wp-content/plugins/cuchaforas-core/
apps/cms/theme/cuchaforas-headless/ →  wp-content/themes/cuchaforas-headless/
```

---

## 3. Responsabilidades del plugin

1. Registrar el CPT `artesana` **en código**, no desde la UI.
2. Declarar el grupo SCF y versionarlo en `acf-json/`.
3. Exponer la API `cuchaforas/v1` con respuestas normalizadas.
4. Proveer el endpoint `POST /contacto`.
5. Aplicar el hardening.
6. Registrar tamaños de imagen y serializar adjuntos.

---

## 4. Modelo de contenido

Detalle en `specs/01-modelo-de-contenido.md`. Resumen:

| Tipo | Implementación |
|---|---|
| Artesana | CPT `artesana` (nombre en `post_title`) |
| Campos | Grupo SCF `group_cuchaforas_artesana` (10 campos) |
| Ajustes globales | Opcional en fase posterior; no requerido por el MVP |

---

## 5. Campos (SCF)

- Los grupos base se declaran en `includes/fields.php` y se pueden editar desde el admin de SCF.
- Al editarlos, se exportan con `wp scf json export` a `acf-json/` y se versionan.
- Nunca se editan solo en producción: se cambian en local/staging y se despliega.
- Los valores quedan en `postmeta`, por lo que una eventual migración no pierde datos.

---

## 6. API

Namespace: `/wp-json/cuchaforas/v1`. Contrato completo en `specs/02-contrato-api.md`.

| Endpoint | Método | Uso |
|---|---|---|
| `/ping` | GET | Health check |
| `/artesanas` | GET | Listado paginado (forma actual) |
| `/artesanas/{id}` | GET | Detalle (forma actual) |
| `/contacto` | POST | Formulario de contacto |

Reglas:

- `/artesanas*` devuelve la forma actual `{ id, title.rendered, acf }`, sin sobre `{ data, meta }`.
- Serializador único; imágenes con ID en SCF y URL en la respuesta.
- Cada endpoint declara `args` con validación y `permission_callback`.
- `wp/v2` no se expone a anónimos; el frontend solo usa `cuchaforas/v1`.
- CORS: `*` para `GET` públicos; lista de orígenes para `POST`/`OPTIONS`.

---

## 7. Medios

- El editor sube JPG/PNG como siempre.
- Tamaños de WordPress estándar (`thumbnail`, `medium`, `large`, `1536x1536`) más los tamaños que necesite el frontend (si se usan, documentarlos).
- `alt` recomendado por accesibilidad (el frontend hoy usa el nombre como `alt`).
- Límite de subida coherente con el hosting.
- WebP es opcional en el MVP; si se activa, se agrega sin cambiar el contrato (campo paralelo).

---

## 8. Hardening

Checklist mínimo:

- XML-RPC deshabilitado.
- Edición de archivos deshabilitada (`DISALLOW_FILE_EDIT`).
- Registro público cerrado; sin suscriptores.
- Comentarios y pingbacks cerrados.
- Enumeración de usuarios bloqueada (`?author=N`, `/wp/v2/users` anónimo).
- `wp/v2` restringido a usuarios autenticados (el admin/Gutenberg sigue funcionando con sesión).
- Cabeceras de seguridad en REST (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`).
- Secretos fuera del repo (`wp-config.php`).
- Actualizaciones probadas en staging.

---

## 9. Entorno local

```bash
cd apps/cms
cp .wp-env.json.example .wp-env.json
pnpm dlx @wordpress/env start
pnpm dlx @wordpress/env run cli wp plugin list
pnpm dlx @wordpress/env run cli wp theme list
```

`.wp-env.json` referencia el plugin local, el tema local y SCF:

```json
{
  "core": null,
  "plugins": [
    "./plugin/cuchaforas-core",
    "https://downloads.wordpress.org/plugin/secure-custom-fields.latest-stable.zip"
  ],
  "themes": ["./theme/cuchaforas-headless"],
  "config": { "WP_DEBUG": true, "WP_ENVIRONMENT_TYPE": "local" },
  "port": 8888
}
```

Frontend contra ese WordPress (`.env`):

```env
VITE_API_URL=http://localhost:8888/wp-json/cuchaforas/v1
VITE_USE_MOCKS=false
```

---

## 10. Constantes

```php
// wp-config.php (nunca en el repo)
define( 'CUCHAFORAS_CONTACT_EMAIL', 'contacto@cuchaforas.cl' );
define( 'CUCHAFORAS_HCAPTCHA_SECRET', '...' );
define( 'CUCHAFORAS_CONTACT_FROM', 'no-reply@cuchaforas.cl' ); // opcional: remitente
define( 'CUCHAFORAS_FRONTEND_URL', 'https://proyectocuchaforas.cl' ); // redirección del tema
```

---

## 11. Despliegue

```bash
rsync -avz --delete \
  apps/cms/plugin/cuchaforas-core/ \
  USUARIO@HOST:~/domains/api.proyectocuchaforas.cl/public_html/wp-content/plugins/cuchaforas-core/

rsync -avz --delete \
  apps/cms/theme/cuchaforas-headless/ \
  USUARIO@HOST:~/domains/api.proyectocuchaforas.cl/public_html/wp-content/themes/cuchaforas-headless/
```

```bash
wp plugin install secure-custom-fields --activate
wp plugin activate cuchaforas-core
wp theme activate cuchaforas-headless
wp rewrite flush
```

- No editar en producción.
- Staging para actualizaciones.
- Backup antes de cambios grandes.

---

## 12. Checklist de puesta en marcha

- [ ] WordPress instalado (PHP 8.1+, MySQL 8, SSL).
- [ ] Zona horaria e idioma definidos.
- [ ] Enlaces permanentes en `/%postname%/`.
- [ ] Secure Custom Fields instalado y activo.
- [ ] `cuchaforas-core` y `cuchaforas-headless` activos.
- [ ] Constantes de contacto/hCaptcha/frontend definidas.
- [ ] Usuarios con roles Editor/Autor.
- [ ] `wp-json/cuchaforas/v1/ping` responde.
- [ ] `/artesanas` devuelve la forma actual.
- [ ] Hardening aplicado.
- [ ] Backups y restauración probados.
