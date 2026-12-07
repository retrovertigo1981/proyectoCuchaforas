# acf-json

Grupos de campos de **Secure Custom Fields** exportados desde el admin.

- La fuente de verdad de los campos base es `includes/fields.php`.
- Este directorio versiona los cambios hechos desde la UI de SCF (filtro
  `acf/settings/save_json`).
- No edites a mano un grupo que también exista en `includes/fields.php`: los
  campos locales tienen prioridad.
- Despliega el plugin completo (incluido este directorio) para conservar los
  campos entre entornos.
