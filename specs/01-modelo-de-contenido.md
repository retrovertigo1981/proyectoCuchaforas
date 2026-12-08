# Spec 01 — Modelo de contenido

- **Estado:** borrador para implementación
- **CMS:** WordPress headless + Secure Custom Fields (SCF)
- **Base de datos:** MySQL 8
- **Contrato:** ver `02-contrato-api.md`

---

## 1. Principios

1. **Un solo tipo de contenido dinámico:** el CPT `artesana`. En el MVP no hay posts, taxonomías ni CPTs adicionales.
2. **Los nombres de los campos están congelados:** son exactamente los que el frontend ya consume (`snake_case`). Cambiarlos rompe el contrato.
3. **El frontend es el centro:** todo campo declarado aquí debe llegar a `/artesanas` en la forma `{ id, title.rendered, acf }`.
4. **SCF solo aporta la UI**; el plugin `cuchaforas-core` es dueño del CPT, los endpoints y los serializadores.
5. **La posición en la cartografía no se administra:** el frontend la deriva de forma determinista a partir del `id`. No es un campo del CMS ni una decisión editorial.

---

## 2. Tipo de contenido `artesana`

| Atributo | Valor |
|---|---|
| `post_type` | `artesana` |
| Nombre del menú | Artesanas |
| Soporta | `title`, `thumbnail` (opcional), `revisions`, `editor` (notas internas) |
| Público | No (`public: false`); se expone por `cuchaforas/v1` |
| `show_in_rest` | Sí (lo requiere el editor de bloques); el acceso anónimo a `wp/v2` se bloquea en hardening |
| Archivo | No (el archivo vive en el frontend) |

El **título nativo** (`post_title`) es el nombre público de la artesana. Es lo que el frontend lee como `title.rendered`.

---

## 3. Campos SCF — grupo `Artesana`

Grupo: `group_cuchaforas_artesana`, ubicación `post_type == artesana`, `show_in_rest: true`. Se versiona en `apps/cms/plugin/cuchaforas-core/acf-json/`.

| Etiqueta | Nombre | Tipo | Obligatorio | Retorno | Notas |
|---|---|---|---|---|---|
| Nombre | `post_title` (nativo) | string | Sí | — | Se publica como `title.rendered` |
| Email | `email` | email | No | string | Opcional; se usa para contacto |
| Región | `region` | text | No | string | Texto libre (ej. "Región de Aysén"). El frontend la agrupa en Norte/Central/Sur/Insular/Internacional |
| Comuna | `comuna` | text | No | string | — |
| Teléfono | `telefono` | text | No | string | Se conserva aunque hoy no se muestre |
| Disciplina | `disciplina` | text | No | string | Texto libre (ej. "Textil"). El frontend arma la lista de filtros dinámicamente |
| Historia y vivencia | `historia_y_vivencia` | textarea | No | string | Se usa como biografía |
| Motivación de participación | `motivacion_participacion` | textarea | No | string | Respaldo de biografía si falta la anterior |
| Imagen de perfil | `imagen_de_perfil` | image | No | `return_format: id` | El serializador la convierte a URL; si falta, se muestra la inicial |
| Imagen de trabajo 1 | `imagenes_trabajo_1` | image | No | `return_format: id` | — |
| Imagen de trabajo 2 | `imagenes_trabajo_2` | image | No | `return_format: id` | — |

### 3.1 Imágenes

- SCF guarda el **ID del adjunto** (`return_format: id`). El serializador resuelve a URL pública (`wp_get_attachment_image_url($id, 'full')`).
- Motivo: conservar la relación con la biblioteca de medios (alt, tamaños, WebP futuro) sin cambiar el string que ya espera el frontend.
- Si en el futuro se quiere `srcset`/WebP para las imágenes de artesanas, se agrega un campo paralelo y **no** se altera `acf.imagen_de_perfil`.

### 3.2 Reglas de publicación

- Ningún campo editorial es obligatorio: se puede guardar un borrador y publicar una ficha incompleta. Solo el título nativo (`post_title`) es necesario para que el frontend muestre la artesana.
- El frontend descarta artesanas sin `acf` o sin título (`filter(a => a.acf && a.title.rendered)`).
- Si falta `imagen_de_perfil`, la galería y el detalle muestran la inicial del nombre como respaldo. No rompe el sitio.
- Si falta `region`, la ficha no se asigna a una región y se omite la etiqueta en la tarjeta.
- Si falta `disciplina`, no aparece en el selector de filtros ni en la tarjeta.
- El contenido (`post_content`) no se usa en el frontend; se conserva para notas internas.

---

## 4. Mapeo al modelo del frontend

`src/utils/artesanasApi.ts` (`transformArtesanaFromApi`) hace:

| Modelo frontend | Origen |
|---|---|
| `id` | `id` (convertido a string) |
| `nombre` | `title.rendered` |
| `disciplina` | `acf.disciplina` |
| `region` | `mapRegionFromApi(acf.region)` → Norte/Central/Sur/Insular/Internacional, o `null` si falta |
| `biografia` | `acf.historia_y_vivencia \|\| acf.motivacion_participacion \|\| ''` |
| `imagenUrl` | `acf.imagen_de_perfil` (URL) |
| `imagenesTrabajo` | `[acf.imagenes_trabajo_1, acf.imagenes_trabajo_2].filter(Boolean)` |
| `posicion` | **derivada en el frontend** (determinista por `id`); no viene del CMS |

---

## 5. Roles

| Rol | Capacidades |
|---|---|
| Administrador | Todo |
| Editor | Crear, editar y publicar artesanas |
| Autor | Crear y editar borradores propios; no publicar |

Registro público cerrado; rol Suscriptor deshabilitado.

---

## 6. Reglas editoriales

- Subida "expedita": el editor completa el formulario y publica; no hay pasos de taxonomía ni de posición en el mapa.
- `region` y `disciplina` son texto libre para no obligar a mantener listas; el frontend agrupa y filtra.
- No se administran etiquetas, categorías ni coordenadas.
