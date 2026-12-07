# Spec 04 — Plan de implementación

- **Estado:** vigente
- **Objetivo:** reconstruir el CMS headless de Cuchaforas replicando la infraestructura de `up10_blog/apps/cms`, sin romper el contrato del frontend.

---

## 1. Herramientas y dependencias

Revisado el `package.json` de up10 y el estado del repo:

| Herramienta | Uso | Cómo se instala |
|---|---|---|
| **pnpm** (workspace) | Monorepo (`apps/*`, `packages/*`) | `corepack enable` / instalación de pnpm |
| **Node ≥ 22** | Frontend y scripts del workspace | `.nvmrc` / `engines` |
| **@wordpress/env** | WordPress local | `pnpm dlx @wordpress/env …` (sin dependencia local) |
| **WP-CLI** | Comandos del CMS | `pnpm dlx @wordpress/env run cli wp …` |
| **PHP 8.1+ / MySQL 8** | WordPress | Hosting / Docker de wp-env |
| **Prettier** + `prettier-plugin-tailwindcss` | Formato en la raíz | devDependency de la raíz |
| Frontend (React, Vite, Vitest, Playwright, ESLint, TS) | `apps/web` | ya existentes |

- `apps/cms` **no tiene dependencias npm**: es PHP.
- `packages/api-client` (opcional) es un paquete TS fino con tipos y cliente del contrato.
- No se agregan librerías de UI de WordPress ni builders.

---

## 2. Fases

### Fase 0 — Monorepo pnpm (habilitador)

- Crear `pnpm-workspace.yaml` (`apps/*`, `packages/*`) y `package.json` raíz (scripts `dev`, `build`, `test`, `typecheck`, `format`).
- Mover el frontend a `apps/web` y renombrar el paquete a `@cuchaforas/web`.
- Crear `apps/cms/`, `packages/` y las carpetas de documentación.
- Revisar alias `@/`, rutas de assets, `vercel.json`, `vite.config`, `vitest`, `playwright`.

**Aceptación:** `pnpm install && pnpm dev && pnpm build && pnpm test` idénticos a hoy.

> Riesgo principal del proyecto. Hacerla aislada y verificar antes de continuar.

✅ **Implementada (3 dic 2026).** Workspace pnpm creado; frontend movido a `apps/web` (`@cuchaforas/web`); `pnpm build`, `pnpm test` (78 tests), `pnpm lint` y `pnpm dev` verificados. Ajustes no previstos: `framer-motion` declarado como dependencia directa (antes era transitiva de `motion`, que pnpm aísla) y glob de Vitest restringido a `src/**` para no ejecutar los specs de Playwright.

### Fase 1 — Especificaciones (entregada)

- `specs/00-indice.md`, `01-modelo-de-contenido.md`, `02-contrato-api.md`, `03-wordpress-cms.md`, `04-plan-de-implementacion.md`.
- `adr/0001`–`0004`.

**Aceptación:** specs y ADRs aprobados como fuente de verdad.

### Fase 2 — Plugin: tipos de contenido + campos

- `cuchaforas-core.php` (bootstrap, constantes, activación idempotente + `flush_rewrite_rules`).
- `includes/content-types.php`: `register_post_type('artesana')`.
- `includes/fields.php`: grupo SCF con los 10 campos; save/load point a `acf-json/`.

**Aceptación:** en wp-env aparece el menú "Artesanas" con el grupo completo.

✅ **Implementada (3 dic 2026).** Plugin creado en `apps/cms/plugin/cuchaforas-core` (`cuchaforas-core.php`, `includes/content-types.php`, `includes/fields.php`, `acf-json/`). Verificado en wp-env: CPT `artesana` registrado (label "Artesanas"), SCF activo y `group_cuchaforas_artesana` con 13 entradas (3 tabs + los 10 campos con los nombres exactos del contrato).

### Fase 3 — Plugin: API + serializadores

- `includes/serializers.php`: `cuchaforas_serialize_artesana()` → `{ id, slug, date, title: { rendered }, acf }`.
- `includes/rest.php`: `GET /ping`, `GET /artesanas`, `GET /artesanas/{id}`, CORS, caché.
- `includes/hardening.php`: restringir `wp/v2`, XML-RPC off, cabeceras, enumeración.

**Aceptación:** `curl /wp-json/cuchaforas/v1/artesanas` devuelve el array con la forma exacta; `/artesanas/{id}` un objeto; `/ping` ok.

✅ **Implementada (3 dic 2026).** `includes/media.php`, `serializers.php`, `rest.php` y `hardening.php` creados. Verificado en wp-env: forma exacta `{id, slug, date, modified, title.rendered, acf}` con las 10 claves e imágenes como URL; paginación fuera de rango → 400; `wp/v2` anónimo → 401; CORS `*` en GET con `X-WP-Total` y `Cache-Control`.

### Fase 4 — Contacto

- `includes/contacto.php`: `POST /cuchaforas/v1/contacto` (sanitización, validación, hCaptcha, honeypot, rate limit, `wp_mail`).
- Constantes `CUCHAFORAS_CONTACT_EMAIL` y `CUCHAFORAS_HCAPTCHA_SECRET`.

**Aceptación:** envío válido manda mail; token inválido → 400; honeypot/rate-limit no envían.

✅ **Implementada (3 dic 2026).** `includes/contacto.php` con honeypot → rate limit (5/min por IP) → validación → hCaptcha → `wp_mail`. Verificado en wp-env: honeypot 200 sin envío; faltantes 400 `validation_failed`; token inválido 400 `hcaptcha_invalido`; 6.ª petición 429; `Cache-Control: no-store`; verificación hCaptcha y envío probados con mocks (destinatario y headers correctos). El envío real y las claves se validan en Fase 7 con SMTP/hCaptcha de producción.

### Fase 5 — Tema headless + entorno local

- `theme/cuchaforas-headless/` (redirige vistas públicas, deja libres REST/admin/cron).
- `.wp-env.json` + `.example`; `README.md` del CMS.

**Aceptación:** `pnpm dlx @wordpress/env start` levanta WP con plugin y tema activos; `/ping` responde.

✅ **Implementada (3 dic 2026).** Tema `cuchaforas-headless` (`functions.php`/`index.php`/`style.css`) redirige las vistas públicas a `CUCHAFORAS_FRONTEND_URL` (default `https://proyectocuchaforas.cl`) y deja libres REST/admin/AJAX/cron. `.wp-env.json` + `.example` (plugin + SCF + tema, puerto 8888) y `apps/cms/README.md` creados. Verificado en wp-env: tema activado; `/` y `/creadoras` → 302 al frontend; `/wp-json/cuchaforas/v1/ping` → 200; `/wp-admin/` → wp-login.

### Fase 6 — Repuntar el frontend

- `apps/web`: `artesanasApi.ts` usa `import.meta.env.VITE_API_URL`; eliminar URL hardcodeada.
- Reemplazar `generateRandomPosition` por posición **determinista seedeada por id** (mapa estable, sin responsabilidad editorial).
- Cablear `Contacto.tsx` al endpoint real (hCaptcha + fetch POST).
- `.env.example` con `VITE_API_URL`, `VITE_USE_MOCKS`, `VITE_HCAPTCHA_SITE_KEY`.

**Aceptación:** el frontend corre contra WP local y contra producción; la cartografía es estable entre recargas; el formulario envía.

✅ **Implementada (3 dic 2026).** `apps/web/src/lib/api.ts` centraliza `VITE_API_URL` (con fallback al dominio real); `artesanasApi.ts` apunta a `cuchaforas/v1`. Posición determinista con `lib/deterministic.ts` (FNV-1a + mulberry32) en `transformArtesanaFromApi` y en el layout real de `ConstellationMapImproved` (antes usaba `Math.random()`). `Contacto.tsx` envía a `POST /contacto` con hCaptcha, honeypot y manejo de éxito/error. `.env.example` y `vite-env.d.ts` añadidos. `pnpm build` OK, 79 tests, lint limpio.

### Fase 7 — Pruebas, hardening, despliegue y docs

- `apps/cms/scripts/smoke.sh` y `security-check.sh`.
- Tests PHP del serializador (`apps/cms/plugin/cuchaforas-core/tests/`).
- `packages/api-client` (tipos + cliente, opcional).
- Completar el playbook y el checklist de producción.

**Aceptación:** smoke y security-check pasan; contrato verificado extremo a extremo.

✅ **Implementada en local (3 dic 2026).** Test PHP del serializador (`tests/serializer.php`, OK), `scripts/smoke.sh` y `scripts/security-check.sh` (smoke OK; security **17 OK / 0 fallos** en wp-env local). `apps/cms/DEPLOY.md` con el checklist de Hostinger y script `pnpm test:cms`. **Pendiente:** despliegue real en `api.proyectocuchaforas.cl` (SSH), hCaptcha/SMTP de producción y correr smoke/security contra producción. `packages/api-client` queda opcional.

---

## 3. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Mover el frontend en Fase 0 rompe alias/rutas | Hacerlo aislado; build+tests antes de seguir |
| Forma de respuesta distinta a la actual | Tests del serializador contra el fixture `ArtesanaApi` |
| Imágenes como ID y no URL | Serializador resuelve a URL; test explícito |
| Restringir `wp/v2` rompe Gutenberg | Patrón `is_user_logged_in()`; probar el admin en local |
| CORS de POST | Lista explícita de orígenes; nunca `*` en escritura |
| `wp_mail` no envía | SMTP autenticado en el hosting (ver playbook) |
| Posición aleatoria inestable | Derivar determinista por `id` en el frontend |
