# ADR 0004 — Formulario de contacto dentro del plugin core

- **Estado:** aceptada
- **Fecha:** 3 de diciembre de 2026
- **Decisores:** equipo Cuchaforas
- **Relacionado:** `specs/02-contrato-api.md`, `specs/03-wordpress-cms.md`, `INSTRUCCIONES_CONTACTO.md`

---

## Contexto

La página `Contacto` del frontend hoy simula el envío (`setTimeout`) y no llama a ningún backend. Existe un documento previo (`INSTRUCCIONES_CONTACTO.md`) que describe un plugin aparte (`cuchaforas-contacto`) con `POST /cuchaforas/v1/contacto`, hCaptcha y `wp_mail`.

El patrón de `up10_blog` concentra todo en un único plugin core. Mantener dos plugins fragmenta la lógica de API y el versionado.

## Decisión

Implementar el contacto **dentro de `cuchaforas-core`** (`includes/contacto.php`), respetando el contrato descrito en `INSTRUCCIONES_CONTACTO.md`:

- `POST /wp-json/cuchaforas/v1/contacto`.
- Validación/sanitización de `nombre`, `email`, `mensaje`.
- Verificación de hCaptcha contra `https://hcaptcha.com/siteverify`.
- Honeypot `website` (si viene con contenido, responde `200` sin enviar).
- Rate limit por IP.
- Envío con `wp_mail` al correo de `CUCHAFORAS_CONTACT_EMAIL`, configurado vía SMTP autenticado (nunca `mail()`).
- Secretos en `wp-config.php`, fuera del repo.

## Alternativas descartadas

| Alternativa | Motivo |
|---|---|
| Plugin separado `cuchaforas-contacto` | Dos plugins para una sola API; más superficie y versionado |
| Contact Form 7 / WPForms | Dependencia extra y HTML propio; no se necesita |
| Servicio externo (Formspree, etc.) | Dependencia externa y datos del cliente fuera del CMS |

## Consecuencias

- Una sola API (`cuchaforas/v1`) y un solo plugin.
- El contrato del formulario queda documentado en `specs/02`.
- El frontend debe cablear `Contacto.tsx` a este endpoint (Fase 6).
- Requiere configurar SMTP en el hosting para que el correo llegue; se documenta en el playbook.
- Si el volumen crece, se puede migrar a un ESP sin cambiar el contrato.
