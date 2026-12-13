# Migración KEIK 0.6.0 → 0.7.0

## Objetivo

Actualizar el modelo de datos local sin modificar ni eliminar el almacenamiento de KEIK 0.6.0.

## Claves de almacenamiento

- Origen: `keik-v060` (solo lectura durante la migración).
- Respaldo: `keik-v060-backup` (copia textual exacta del JSON original).
- Destino: `keik-v070` (datos con `schemaVersion: 7`).
- Fotografías: se conserva IndexedDB `keik-photo-store-v1`, almacén `productPhotos`.

## Procedimiento

1. Si `keik-v070` ya existe y tiene `schemaVersion: 7`, se utiliza como almacenamiento activo.
2. Si no existe, se lee `keik-v060`.
3. Se transforma el JSON en memoria y se normalizan los campos.
4. Los tipos antiguos de `settings.bocaditoTypes` se migran a `settings.bocaditoCategories.salados` con identificadores estables generados a partir de su posición y nombre.
5. La lista `dulces` comienza vacía; los propietarios o administradores deberán agregar los tipos reales.
6. Los productos antiguos cuya categoría sea `Bocaditos` quedan con `classificationPending: true` cuando no existe una clasificación explícita `salados` o `dulces`. No se infiere la categoría a partir del nombre.
7. Las campañas existentes conservan sus metadatos y reciben `products: []` si no tenían productos asociados.
8. Se guarda una copia exacta del JSON original en `keik-v060-backup` y se escribe el destino en `keik-v070`.
9. La clave `keik-v060` nunca se modifica ni elimina.

## Fallos

Si la lectura, conversión o escritura produce una excepción, se registra el error y la interfaz muestra un aviso de migración fallida. No se permite guardar cambios mientras exista ese error. No borrar manualmente las claves de almacenamiento.

## Verificación

Ejecutar `node --test tests/data-model.test.cjs` desde la carpeta del proyecto. Además, probar la migración en un navegador con datos de prueba y confirmar que `keik-v060` y `keik-v060-backup` conservan el JSON original.


## Compatibilidad con Bloques 3 y 4

Los datos ya migrados a `keik-v070` siguen siendo válidos. Si `settings.delivery` no existe en un almacenamiento 0.7.0 previo, la aplicación aplica valores predeterminados de lectura (09:00–17:00, intervalos de 30 minutos y sin bloqueos de horario) y crea la estructura al guardar la configuración desde administración. No se requiere una nueva migración destructiva ni se cambia `schemaVersion: 7`.
