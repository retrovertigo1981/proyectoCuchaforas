# Deploy del CMS en Hostinger

Checklist para publicar `cuchaforas-core` + `cuchaforas-headless` en
`api.proyectocuchaforas.cl`. Ejecutar desde la raíz del repositorio.

Reemplaza estos valores por los reales del hosting:

```bash
SSH_USER="USUARIO"
SSH_HOST="HOST"
REMOTE_PATH="~/domains/api.proyectocuchaforas.cl/public_html"
```

> **Nunca** subas credenciales, `wp-config.php`, `uploads/` ni el core de WordPress al repo.

---

## 0. Antes de tocar producción

1. **Backup** de `wp-content`, `wp-config.php` y la base de datos desde hPanel.
2. Verifica el acceso y WP-CLI:

   ```bash
   ssh "$SSH_USER@$SSH_HOST" "cd $REMOTE_PATH && wp --info"
   ```

   Si `proc_open` está deshabilitado (Hostinger PHP 8.3), usa el PHP CLI alternativo
   o el administrador de hPanel para backups.

3. Confirma la URL pública del frontend (`https://proyectocuchaforas.cl`) y la del CMS.

---

## 1. Subir plugin y tema

```bash
rsync -avz --delete \
  apps/cms/plugin/cuchaforas-core/ \
  "$SSH_USER@$SSH_HOST:$REMOTE_PATH/wp-content/plugins/cuchaforas-core/"

rsync -avz --delete \
  apps/cms/theme/cuchaforas-headless/ \
  "$SSH_USER@$SSH_HOST:$REMOTE_PATH/wp-content/themes/cuchaforas-headless/"
```

> `--delete` elimina archivos remotos que no estén en el repo. Si editaste grupos SCF
> desde el admin, respalda primero `wp-content/plugins/cuchaforas-core/acf-json/`.

---

## 2. Activar

```bash
ssh "$SSH_USER@$SSH_HOST" "cd $REMOTE_PATH && \
  wp plugin install secure-custom-fields --activate && \
  wp plugin activate cuchaforas-core && \
  wp theme activate cuchaforas-headless && \
  wp rewrite flush"
```

Si WP-CLI no está disponible, hazlo desde `wp-admin`:

1. **Plugins → Añadir nuevo** → buscar **Secure Custom Fields** → instalar y activar.
2. **Plugins** → activar **Cuchaforas Core**.
3. **Apariencia → Temas** → activar **Cuchaforas Headless**.
4. **Ajustes → Enlaces permanentes** → guardar (refresca las rewrite rules).

---

## 3. Constantes en `wp-config.php`

Añade antes de `/* That's all, stop editing! */`:

```php
define( 'CUCHAFORAS_CONTACT_EMAIL', 'holacuchaforas@gmail.com' );
define( 'CUCHAFORAS_HCAPTCHA_SECRET', 'SECRET_DE_HCAPTCHA' );
define( 'CUCHAFORAS_CONTACT_FROM', 'no-reply@proyectocuchaforas.cl' );
define( 'CUCHAFORAS_FRONTEND_URL', 'https://proyectocuchaforas.cl' );

// SMTP del hosting. El plugin configura PHPMailer con estas credenciales.
define( 'CUCHAFORAS_SMTP_HOST', 'smtp.hostinger.com' );
define( 'CUCHAFORAS_SMTP_PORT', 465 );
define( 'CUCHAFORAS_SMTP_USER', 'no-reply@proyectocuchaforas.cl' );
define( 'CUCHAFORAS_SMTP_PASS', 'CONTRASEÑA_DEL_BUZON' );
define( 'CUCHAFORAS_SMTP_SECURE', 'ssl' );
```

- `CUCHAFORAS_HCAPTCHA_SECRET`: la **Secret Key** del dashboard de hCaptcha (no la Site Key).
- `CUCHAFORAS_CONTACT_FROM`: remitente; debe existir en el dominio y tener SPF/DKIM.
- `CUCHAFORAS_SMTP_PASS`: contraseña del buzón. Nunca debe ir al repositorio.
- `CUCHAFORAS_FRONTEND_URL`: a dónde redirige el tema headless.

---

## 4. Verificar la API

```bash
curl -s https://api.proyectocuchaforas.cl/wp-json/cuchaforas/v1/ping
curl -s https://api.proyectocuchaforas.cl/wp-json/cuchaforas/v1/artesanas
curl -s -o /dev/null -w "%{http_code}\n" https://api.proyectocuchaforas.cl/wp-json/wp/v2/artesana  # 401
```

- `/` debe redirigir (302) al frontend.
- `/wp-admin/` debe seguir accesible.

---

## 5. hCaptcha

1. Crear un sitio en <https://dashboard.hcaptcha.com> con hostnames:
   `proyectocuchaforas.cl`, `www.proyectocuchaforas.cl`, `localhost`.
2. **Site Key** → `VITE_HCAPTCHA_SITE_KEY` en el frontend (Vercel).
3. **Secret Key** → `CUCHAFORAS_HCAPTCHA_SECRET` en `wp-config.php`.
4. Para desarrollo local se pueden usar las claves de prueba de hCaptcha
   (ver `apps/web/.env.example`).

---

## 6. SMTP

El plugin configura PHPMailer automáticamente con las constantes
`CUCHAFORAS_SMTP_*`. **No necesitas WP Mail SMTP** para el formulario.

1. Crea el buzón `no-reply@proyectocuchaforas.cl` en hPanel → Correos electrónicos.
2. Define las constantes SMTP del paso 3 en `wp-config.php`.
3. Prueba el envío directo desde el servidor:

   ```bash
   wp eval 'var_dump(wp_mail("holacuchaforas@gmail.com", "Prueba Cuchaforas", "Correo de prueba"));'
   ```

4. Debe devolver `true`. Revisa la bandeja y spam de Gmail; confirma SPF/DKIM.

Si instalaste WP Mail SMTP antes, desactívalo para que no compita con el mailer
del plugin. Solo hace falta si quieres logs, reenvíos o una UI de diagnóstico.

---

## 7. Frontend (Vercel)

Define las variables de entorno del proyecto:

```env
VITE_API_URL=https://api.proyectocuchaforas.cl/wp-json/cuchaforas/v1
VITE_HCAPTCHA_SITE_KEY=TU_SITE_KEY
```

Despliega el frontend y verifica:
- La cartografía carga las artesanas reales.
- El formulario de contacto envía y llega el correo.
- La posición del mapa es estable entre recargas.

---

## 8. Post-deploy

```bash
CUCHAFORAS_API_URL=https://api.proyectocuchaforas.cl bash apps/cms/scripts/smoke.sh
CUCHAFORAS_API_URL=https://api.proyectocuchaforas.cl bash apps/cms/scripts/security-check.sh
```

El `security-check` completo incluye reglas de servidor (`xmlrpc.php`, `readme.html`,
`license.txt`, `wp-cron.php`). Si el servidor no las bloquea, configúralas en
`.htaccess` o en el panel de Hostinger.

---

## 9. Rollback

- Restaurar el backup de `wp-content` y `wp-config.php`.
- Si el plugin nuevo falla: `wp plugin deactivate cuchaforas-core`.
- Si el tema falla: `wp theme activate twentytwentyfive` (o el tema anterior).
- El frontend puede volver a una versión anterior desde Vercel.
