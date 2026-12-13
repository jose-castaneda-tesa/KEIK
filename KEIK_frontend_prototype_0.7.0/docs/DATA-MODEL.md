# Modelo de datos KEIK 0.7.0

## Versión

El objeto raíz contiene `schemaVersion: 7`.

## Productos generales

Cada producto conserva sus campos previos: `id`, `name`, `cat`, `emoji`, `desc`, `min`, `max`, `step`, `variants`, `custom`, `photos` y `active`.

Los productos cuya categoría sea `Bocaditos` incorporan:

- `bocaditoCategory`: `salados`, `dulces` o `null`.
- `classificationPending`: `true` mientras no exista clasificación válida.

No se permite preparar una solicitud de bocaditos mientras la clasificación esté pendiente.

## Tipos de bocaditos

`settings.bocaditoCategories` contiene dos listas independientes: `salados` y `dulces`. Cada tipo utiliza `{ id, name, active }`.

La cantidad solicitada debe respetar `min`, `max` e `step` del producto. Cada cantidad por tipo debe ser un entero no negativo, no superar el total solicitado y la suma de todas las cantidades debe coincidir exactamente con dicho total.

## Campañas

`campaigns.promociones[]` y `campaigns.temporadas[]` conservan sus metadatos y contienen `products[]`. Cada producto de campaña tiene identificador propio, nombre, descripción, variante(s), reglas de cantidad y estado de publicación.

Los productos de campaña no se insertan automáticamente en `products[]`; así se mantiene separado el catálogo general.

## Fotografías

Se conserva IndexedDB `keik-photo-store-v1` / `productPhotos` para compatibilidad con las imágenes del prototipo anterior.


## Configuración de entregas (Bloque 3)

`settings.delivery` contiene:
- `enabled`: habilita el calendario de entregas.
- `startTime`: hora inicial `HH:MM`, incluida en los intervalos.
- `endTime`: hora final `HH:MM`, excluida como hora de inicio.
- `intervalMinutes`: duración del intervalo en minutos.
- `blockedSlots`: objeto `{ "YYYY-MM-DD": ["HH:MM"] }` con bloqueos por fecha.

Los bloqueos de fechas completas se conservan en `settings.blocked`; la anticipación mínima se conserva en `settings.advanceOn` y `settings.advance`.

## Borrador de solicitud (Bloque 4)

Se guarda temporalmente en `sessionStorage` bajo `keik-request-draft`. Puede representar un producto general, un producto de promoción/temporada o una solicitud personalizada. Incluye selección, variante, cantidad y distribución cuando corresponde. La fecha, hora y observaciones se incorporan en el formulario antes de preparar WhatsApp.
