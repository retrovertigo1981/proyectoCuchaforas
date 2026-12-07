# ADR 0003 — Namespace propio con la forma actual de artesanas

- **Estado:** aceptada
- **Fecha:** 3 de diciembre de 2026
- **Decisores:** equipo Cuchaforas
- **Relacionado:** `specs/02-contrato-api.md`, `adr/0001-cms-wordpress-headless.md`

---

## Contexto

El frontend terminado consume hoy:

```text
https://api.proyectocuchaforas.cl/wp-json/wp/v2/artesanas
```

y espera esta forma (`src/types/index.ts`):

```ts
type ArtesanaApi = {
  id: number;
  title: { rendered: string };
  acf: { /* 10 campos en snake_case */ };
};
```

El patrón de `up10_blog` usa un namespace propio (`up10/v1`) con serializadores en `camelCase`, respuesta `{ data, meta }` y `wp/v2` restringido. Aplicarlo literalmente obligaría a reescribir el adapter del frontend y cambiaría el contrato.

La premisa del proyecto es que el frontend está casi terminado y **no debe romperse** al reconstruir el CMS.

## Decisión

Exponer un **namespace propio `cuchaforas/v1`** pero **conservando la forma actual** del recurso:

- `GET /cuchaforas/v1/artesanas` → **array plano** de `ArtesanaApi`.
- `GET /cuchaforas/v1/artesanas/{id}` → un `ArtesanaApi`.
- Se aceptan `page` y `per_page` (`snake_case`) y se devuelve `400` fuera de rango, igual que `wp/v2`.
- Los campos internos siguen en `snake_case`.
- El frontend solo cambia la **URL base** (hardcodeada → `VITE_API_URL`); su adapter y tipos no cambian.

Se restringe `wp/v2` a usuarios autenticados (admin/Gutenberg siguen funcionando con sesión).

## Alternativas descartadas

| Alternativa | Motivo |
|---|---|
| Mantener `wp/v2` público para artesanas | Impide restringir `wp/v2`; diverges del hardening de up10 |
| `cuchaforas/v1` con `camelCase` + `{ data, meta }` | Cambia el contrato y obliga a reescribir el adapter y los tipos del frontend |
| `cuchaforas/v1` nuevo modelo (`artesanas[]` con otro esquema) | Rehacer el frontend; contradice el objetivo |

## Consecuencias

- Cambio mínimo en el frontend: una variable de entorno.
- Se obtiene el beneficio del namespace propio y del hardening sin romper nada.
- El contrato queda documentado y probado contra el fixture `ArtesanaApi`.
- Si en el futuro se quiere `camelCase`/imágenes enriquecidas, se versiona (`v2`) y se migra el frontend de forma explícita.
