# Especificaciones — Proyecto Cuchaforas

Índice de las specs de desarrollo. Cada documento es la fuente de verdad para su área; si el código y la spec difieren, la spec se actualiza primero.

## Contexto

El WordPress original del proyecto se perdió y solo sobrevive el frontend. Este repositorio reconstruye el CMS headless **desde cero** con enfoque propio (plugin `cuchaforas-core` + Secure Custom Fields), **sin migración de datos** y **sin cambiar el contrato** que el frontend ya consume.

La prioridad es que volver a subir la información al CMS sea **expedito** y que **no rompa** lo ya construido en el frontend.

## Documentos

| # | Documento | Estado | Alcance |
|---|---|---|---|
| 00 | `00-indice.md` | Vigente | Este índice |
| 01 | `01-modelo-de-contenido.md` | Borrador | CPT `artesana`, campos SCF y reglas editoriales |
| 02 | `02-contrato-api.md` | Borrador | Endpoints `cuchaforas/v1`, respuestas, CORS y errores |
| 03 | `03-wordpress-cms.md` | Borrador | Plugin, SCF, hardening, entorno local y despliegue |
| 04 | `04-plan-de-implementacion.md` | Vigente | Fases, entregables y criterios de aceptación |

## Documentos relacionados

- `docs/wordpress-headless-playbook.md` — manual replicable de WordPress headless
- `adr/0001-cms-wordpress-headless.md` — decisión de CMS
- `adr/0002-secure-custom-fields.md` — SCF en lugar de ACF Pro
- `adr/0003-namespace-y-contrato-artesanas.md` — namespace propio con la forma actual
- `adr/0004-contacto-en-core.md` — formulario de contacto dentro del plugin core

## Convenciones

- Los campos en `snake_case` son los nombres internos de WordPress/SCF y **forman parte del contrato** que ya consume el frontend.
- La API vive en el namespace `cuchaforas/v1`.
- `/artesanas*` conserva la forma actual `{ id, title.rendered, acf }`; no se envuelve en `{ data, meta }`.
- Las fechas son ISO 8601 en UTC.
- Ningún requerimiento puede quedar sin spec, criterio de aceptación y fase asignada.
