# Cuchaforas CMS

WordPress headless para `api.proyectocuchaforas.cl`. El frontend vive en `apps/web` y
consume la API `/wp-json/cuchaforas/v1`.

- Contrato: [`specs/02-contrato-api.md`](../../specs/02-contrato-api.md)
- Modelo de contenido: [`specs/01-modelo-de-contenido.md`](../../specs/01-modelo-de-contenido.md)
- Guía de WordPress headless: [`docs/wordpress-headless-playbook.md`](../../docs/wordpress-headless-playbook.md)

## Requisitos

- WordPress 6.5+ (idealmente 7.x).
- PHP 8.1+.
- PHP/MySQL con SSL.
- **Secure Custom Fields (SCF)** activo (no se usa ACF Pro).
- WP-CLI para mantenimiento.
- Docker para el entorno local (`@wordpress/env`).
- Acceso SSH/SFTP al hosting para desplegar.

## Estructura

```text
apps/cms/
├── plugin/cuchaforas-core/
│   ├── cuchaforas-core.php
│   ├── includes/
│   │   ├── content-types.php   # CPT artesana
│   │   ├── fields.php          # grupo SCF + JSON
│   │   ├── media.php           # serialización de imágenes
│   │   ├── serializers.php     # WP → contrato del frontend
│   │   ├── rest.php            # /cuchaforas/v1 (lectura + CORS)
│   │   ├── contacto.php        # POST /contacto
│   │   └── hardening.php       # XML-RPC, wp/v2, cabeceras
│   ├── acf-json/
│   └── tests/
├── theme/cuchaforas-headless/  # redirige las vistas públicas al frontend
├── .wp-env.json.example
└── README.md
```

Mapeo al servidor:

```text
apps/cms/plugin/cuchaforas-core/    →  wp-content/plugins/cuchaforas-core/
apps/cms/theme/cuchaforas-headless/ →  wp-content/themes/cuchaforas-headless/
```

## Desarrollo local

```bash
cd apps/cms
cp .wp-env.json.example .wp-env.json
pnpm dlx @wordpress/env start
```

Comandos útiles:

```bash
pnpm dlx @wordpress/env run cli wp plugin list
pnpm dlx @wordpress/env run cli wp theme list
pnpm dlx @wordpress/env run cli wp theme activate cuchaforas-headless
pnpm dlx @wordpress/env stop
```

Para apuntar el frontend a este WordPress, crea `apps/web/.env` (ignorado por Git):

```env
VITE_API_URL=http://localhost:8888/wp-json/cuchaforas/v1
VITE_USE_MOCKS=false
```

`.wp-env.json` es local (está en `.gitignore`); el archivo versionado es `.wp-env.json.example`.

## API

| Endpoint | Método | Uso |
|---|---|---|
| `/ping` | GET | Health check |
| `/artesanas` | GET | Listado paginado (forma `{id, title.rendered, acf}`) |
| `/artesanas/{id}` | GET | Detalle |
| `/contacto` | POST | Formulario de contacto |

La API de lectura devuelve la **forma actual** que ya consume el frontend. No se
envuelve en `{ data, meta }` y las imágenes salen como URL (`acf.imagen_de_perfil`,
`acf.imagenes_trabajo_1`, `acf.imagenes_trabajo_2`).

`wp/v2` se restringe a usuarios autenticados; el frontend solo usa `cuchaforas/v1`.

## Contenido

- CPT **Artesanas**: el título es el nombre público.
- Campos SCF: `email`, `region`, `comuna`, `telefono`, `disciplina`,
  `historia_y_vivencia`, `motivacion_participacion`, `imagen_de_perfil`,
  `imagenes_trabajo_1`, `imagenes_trabajo_2`.
- `region` y `disciplina` son texto libre; el frontend agrupa y filtra.
- Ningún campo editorial es obligatorio: se puede guardar un borrador y publicar una ficha sin imágenes, región, disciplina ni email. Solo el título es necesario para que aparezca en el frontend.
- La **posición en la constelación no se administra**: el frontend la deriva del `id`.

## Constantes (`wp-config.php`, nunca en el repo)

```php
define( 'CUCHAFORAS_CONTACT_EMAIL', 'holacuchaforas@gmail.com' );
define( 'CUCHAFORAS_HCAPTCHA_SECRET', '...' );
define( 'CUCHAFORAS_CONTACT_FROM', 'no-reply@proyectocuchaforas.cl' );
define( 'CUCHAFORAS_FRONTEND_URL', 'https://proyectocuchaforas.cl' );

// SMTP: el plugin configura PHPMailer si estas constantes existen.
define( 'CUCHAFORAS_SMTP_HOST', 'smtp.hostinger.com' );
define( 'CUCHAFORAS_SMTP_PORT', 465 );
define( 'CUCHAFORAS_SMTP_USER', 'no-reply@proyectocuchaforas.cl' );
define( 'CUCHAFORAS_SMTP_PASS', '...' );
define( 'CUCHAFORAS_SMTP_SECURE', 'ssl' );
```

El mailer vive en `includes/mailer.php` y no requiere WP Mail SMTP. Si defines
`CUCHAFORAS_SMTP_DISABLED` como `true`, el plugin deja el transporte por defecto
de WordPress (útil para pruebas locales).

## Verificación

```bash
curl -s https://api.proyectocuchaforas.cl/wp-json/cuchaforas/v1/ping
curl -s https://api.proyectocuchaforas.cl/wp-json/cuchaforas/v1/artesanas
curl -s -o /dev/null -w "%{http_code}\n" https://api.proyectocuchaforas.cl/wp-json/wp/v2/artesana  # 401
```

## Pruebas

```bash
# Serializador (requiere Docker; alternativa con PHP local: pnpm test:cms:php)
pnpm test:cms

# Con wp-env levantado:
CUCHAFORAS_API_URL=http://localhost:8888/wp-json/cuchaforas/v1 bash apps/cms/scripts/smoke.sh
CUCHAFORAS_API_URL=http://localhost:8888 bash apps/cms/scripts/security-check.sh plugin
```

En producción, ejecutar `scripts/smoke.sh` y `scripts/security-check.sh` (sin `plugin`)
contra `https://api.proyectocuchaforas.cl`.

## Despliegue

Ajusta usuario, host y ruta al hosting real (Hostinger):

```bash
rsync -avz --delete \
  apps/cms/plugin/cuchaforas-core/ \
  USUARIO@HOST:~/domains/api.proyectocuchaforas.cl/public_html/wp-content/plugins/cuchaforas-core/

rsync -avz --delete \
  apps/cms/theme/cuchaforas-headless/ \
  USUARIO@HOST:~/domains/api.proyectocuchaforas.cl/public_html/wp-content/themes/cuchaforas-headless/
```

En el servidor:

```bash
wp plugin install secure-custom-fields --activate
wp plugin activate cuchaforas-core
wp theme activate cuchaforas-headless
wp rewrite flush
```

> Antes de desplegar: si editaste grupos desde el admin, respalda
> `wp-content/plugins/cuchaforas-core/acf-json/`. El `--delete` elimina los archivos
> que no estén en el repo.

## Seguridad

El plugin desactiva XML-RPC, cierra comentarios, restringe `wp/v2` a usuarios
autenticados, elimina los endpoints públicos de usuarios, bloquea `?author=` y agrega
cabeceras de seguridad. No expongas `/wp-admin` sin 2FA en producción.

## Notas

- Los grupos SCF declarados en `includes/fields.php` se guardan/exportan a `acf-json/`.
- El envío de correo requiere SMTP autenticado en el hosting (no uses `mail()`).
- El hCaptcha se valida contra `https://hcaptcha.com/siteverify`; sin secreto, el
  endpoint responde `400 hcaptcha_invalido`.
