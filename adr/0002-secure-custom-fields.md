# ADR 0002 — Secure Custom Fields en lugar de ACF Pro

- **Estado:** aceptada
- **Fecha:** 3 de diciembre de 2026
- **Decisores:** equipo Cuchaforas
- **Relacionado:** `adr/0001-cms-wordpress-headless.md`, `specs/01-modelo-de-contenido.md`, `specs/03-wordpress-cms.md`

---

## Contexto

El proyecto necesitaba campos editoriales con una buena UI (imágenes, textareas, etc.). ACF Pro cubre ese caso, pero implica una licencia anual que el proyecto no puede asumir. Reconstruir toda la UI de campos en el plugin propio retrasaría el CMS y empeoraría la experiencia del editor.

## Decisión

Usar **Secure Custom Fields (SCF)**, fork gratuito (GPL) de ACF mantenido por WordPress.org y la comunidad.

- Aporta la UI de campos; `cuchaforas-core` sigue siendo dueño del CPT, la API, los serializadores y el hardening.
- Los grupos se declaran en `includes/fields.php` y se versionan en `acf-json/`.
- Los valores se guardan en `postmeta`, por lo que una migración futura a metaboxes nativos no pierde datos.
- Fijar versión en producción y probar actualizaciones en staging.

## Alternativas descartadas

| Alternativa | Motivo |
|---|---|
| ACF Pro | Licencia anual que el proyecto no puede asumir |
| Construir todos los campos en `cuchaforas-core` | Trabajo extra y peor experiencia editorial |
| Carbon Fields | Viable y gratuita, pero exige integrar una librería y no ofrece la UI nativa |
| Meta Box / Pods | Dependencia adicional para funciones que no se necesitan |

## Consecuencias

- Se elimina el costo de licencia.
- Se mantiene la misma estructura de campos y de API.
- Al ser mantenido por la comunidad, hay que fijar versión y probar actualizaciones.
- Si SCF dejara de mantenerse, los datos siguen en `postmeta` y se pueden migrar.
