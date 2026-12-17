# Spec 02 — Contrato de API

- **Estado:** borrador para implementación
- **Base URL:** `https://api.proyectocuchaforas.cl/wp-json/cuchaforas/v1`
- **Namespace:** `cuchaforas/v1`
- **Formato:** JSON UTF-8
- **Autenticación:** ninguna para lectura; la escritura se protege con hCaptcha + rate limit

---

## 1. Principio rector

El contrato **no cambia** lo que el frontend ya consume. El endpoint `/artesanas*` devuelve la misma forma que hoy entrega `wp/v2/artesanas`:

```ts
type ArtesanaApi = {
  id: number;
  title: { rendered: string };
  acf: {
    email: string;
    region: string;
    comuna: string;
    telefono: string;
    disciplina: string;
    historia_y_vivencia: string;
    motivacion_participacion: string;
    imagen_de_perfil: string;   // URL, o "" si no hay imagen
    imagenes_trabajo_1: string; // URL, o "" si no hay imagen
    imagenes_trabajo_2: string; // URL, o "" si no hay imagen
  };
};
```

Por eso `/artesanas` devuelve un **array plano** (no `{ data, meta }`) y acepta `page` / `per_page` en `snake_case`, igual que el cliente actual. Ver ADR 0003.

Campos adicionales permitidos (`slug`, `slug_history`, `date`, `modified`, `link`) pueden incluirse sin romper nada; el frontend solo lee `id`, `title.rendered` y `acf`.

---

## 2. Endpoints

### 2.1 `GET /ping`

Health check público del plugin.

```json
{ "ok": true, "plugin": "cuchaforas-core", "version": "0.1.0", "time": "2026-12-03T12:00:00+00:00" }
```

### 2.2 `GET /artesanas`

Lista paginada de artesanas publicadas. Devuelve `ArtesanaApi[]` (array plano).

| Parámetro | Tipo | Default | Descripción |
|---|---|---|---|
| `page` | int | 1 | Página (1-based) |
| `per_page` | int | 100 | Máx. 100 |
| `orderby` | enum | `title` | `title` \| `date` |
| `order` | enum | `asc` | `asc` \| `desc` |

Comportamiento:

- Solo devuelve `post_status = publish`.
- Orden estable por `title` ascendente.
- Cabeceras informativas `X-WP-Total` y `X-WP-TotalPages`.
- **Página fuera de rango → `400`** (`rest_post_invalid_page_number`), para que el bucle de paginación actual del frontend termine igual que con `wp/v2`.
- `acf` se emite siempre con las 10 claves (string vacío si falta), para que el filtro del frontend (`a.acf && a.title.rendered`) no descarte registros válidos.

```json
[
  {
    "id": 12,
    "slug": "rosa-painequeo",
    "date": "2026-11-20T14:30:00",
    "title": { "rendered": "Rosa Painequeo" },
    "acf": {
      "email": "rosa@example.com",
      "region": "Región de La Araucanía",
      "comuna": "Temuco",
      "telefono": "+56 9 ...",
      "disciplina": "Textil",
      "historia_y_vivencia": "…",
      "motivacion_participacion": "…",
      "imagen_de_perfil": "https://api.../rosa.jpg",
      "imagenes_trabajo_1": "https://api.../obra-1.jpg",
      "imagenes_trabajo_2": ""
    }
  }
]
```

### 2.3 `GET /artesanas/{id}`

Devuelve un `ArtesanaApi`. `404` (`artesana_not_found`) si no existe o no está publicada.

### 2.3.1 `GET /artesanas/{slug}`

Variante por slug (URL amigable, p. ej. `/artesanas/rosa-painequeo`) que busca
una artesana publicada por `post_name` y devuelve el mismo `ArtesanaApi` o `404`
(`artesana_not_found`). El campo `slug_history` expone los slugs anteriores para
generar redirecciones 301 en el build del frontend.

### 2.4 `POST /contacto`

Formulario de contacto. Hereda el contrato de `INSTRUCCIONES_CONTACTO.md`, integrado en `cuchaforas-core` (ver ADR 0004).

**Request**

```json
{
  "nombre": "Camila",
  "email": "camila@example.com",
  "mensaje": "…",
  "hcaptcha_token": "…",
  "website": ""
}
```

| Campo | Regla |
|---|---|
| `nombre` | Obligatorio, sanitizado |
| `email` | Obligatorio, `is_email` |
| `mensaje` | Obligatorio, sanitizado |
| `hcaptcha_token` | Obligatorio; se valida contra `https://hcaptcha.com/siteverify` |
| `website` | Honeypot opcional; si viene con contenido se responde `200` sin enviar |

**Respuesta OK**

```json
{ "success": true, "message": "Mensaje enviado correctamente. Te responderemos pronto." }
```

**Errores**

| HTTP | `code` | Cuándo |
|---|---|---|
| 400 | `hcaptcha_invalido` | Token inválido o ausente |
| 400 | `validation_failed` | Campos faltantes o email inválido |
| 429 | `rate_limited` | Exceso de envíos por IP/minuto |
| 500 | `error_envio` | `wp_mail` falla |

- Destinatario en `CUCHAFORAS_CONTACT_EMAIL`.
- Secreto en `CUCHAFORAS_HCAPTCHA_SECRET`.
- `Cache-Control: no-store`.
- La IP solo se usa para el rate limit; no se almacena.

---

## 3. CORS

| Origen | Métodos |
|---|---|
| `https://cuchaforas.cl` | GET, POST, OPTIONS |
| `https://www.cuchaforas.cl` | GET, POST, OPTIONS |
| `https://proyectocuchaforas.cl` | GET, POST, OPTIONS |
| `http://localhost:5173` | GET, POST, OPTIONS (solo desarrollo) |

- `GET` públicos: `Access-Control-Allow-Origin: *` sin `Allow-Credentials` (evita el problema de variantes cacheadas por CDN).
- `POST`/`OPTIONS`: solo orígenes de la lista; nunca `*`.
- Confirmar el dominio público exacto del frontend antes de producción.

---

## 4. Caché

| Endpoint | `Cache-Control` |
|---|---|
| `GET /ping` | `no-store` |
| `GET /artesanas` | `public, max-age=60` |
| `GET /artesanas/{id}` | `public, max-age=120` |
| `POST /contacto` | `no-store` |

---

## 5. Errores

Formato nativo de WordPress (`WP_Error`):

```json
{ "code": "artesana_not_found", "message": "La artesana solicitada no existe o no está publicada.", "data": { "status": 404 } }
```

Los mensajes van en español y sin detalles internos.

---

## 6. Reglas de implementación

1. Endpoints en `cuchaforas-core`, no en `functions.php`.
2. `register_rest_route` con `permission_callback` explícito.
3. Serializador único `cuchaforas_serialize_artesana()`.
4. Imágenes: ID en SCF → URL en el serializador.
5. El frontend solo consume `cuchaforas/v1`; `wp/v2` se bloquea para anónimos.
