# ADR 0001 — CMS WordPress headless

- **Estado:** aceptada
- **Fecha:** 3 de diciembre de 2026
- **Decisores:** equipo Cuchaforas
- **Relacionado:** `adr/0002-secure-custom-fields.md`, `adr/0003-namespace-y-contrato-artesanas.md`, `specs/03-wordpress-cms.md`

---

## Contexto

El WordPress original del proyecto se perdió y solo sobrevive el frontend React/Vite (≈90% terminado). Hay que reconstruir la capa de contenido para que el equipo pueda volver a cargar la información sin tocar el frontend.

El contenido es principalmente de lectura, con una entidad fuerte (artesanas), imágenes y un formulario de contacto. Se busca una experiencia editorial conocida, con roles y biblioteca de medios, pero sin pagar licencias.

## Decisión

Usar **WordPress como CMS headless** en `api.proyectocuchaforas.cl`, con:

- Un **plugin propio** (`cuchaforas-core`) que registra el CPT, los campos, la API REST, el contacto y el hardening.
- Un **tema headless** (`cuchaforas-headless`) que no renderiza el sitio: redirige las vistas públicas al frontend.
- El **frontend** (React/Vite) vive en `apps/web` y consume solo `/wp-json/cuchaforas/v1`.

## Alternativas descartadas

| Alternativa | Motivo |
|---|---|
| CMS propietario (Contentful, Sanity, Strapi Cloud) | Costo recurrente y/o hosting Node persistente |
| Contenido en Git/Markdown | El equipo editorial necesita panel, medios y roles |
| Rehacer el backend a medida | Semanas de trabajo; WordPress cubre roles, medios y programación |
| WordPress + page builder | Superficie de ataque y HTML impredecible; no aporta al frontend desacoplado |

## Consecuencias

- El contrato de la API es el centro: define el CMS y el frontend.
- WordPress se puede reemplazar sin tocar el frontend si el contrato se mantiene.
- Hay que mantener WordPress actualizado, respaldado y endurecido.
- El equipo editorial trabaja en `/wp-admin`; el público nunca ve WordPress.
