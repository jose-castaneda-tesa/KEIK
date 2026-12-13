# KEIK Frontend Prototype 0.7.0

Prototipo frontend navegable para revisión de catálogo, administración, disponibilidad y solicitudes. Esta entrega está destinada a pruebas en navegador, no a producción.

## Ejecutar para pruebas
1. Extraer el ZIP completo, sin mover `index.html` fuera de su carpeta.
2. Abrir la carpeta en Visual Studio Code.
3. Iniciar **Live Server** desde `index.html`.
4. Abrir la dirección local indicada por Live Server.
5. Entrar a `#/admin` y pulsar **Entrar como administrador de prueba**.
6. Seguir `docs/TEST-CHECKLIST.md` y `docs/TEST-CHECKLIST-FOTOGRAFIAS.md`.

## Funcionalidades incluidas

### Sitio público
- Inicio, Productos, detalle de producto, Personalizados, Promociones, Temporadas, Disponibilidad, Solicitud y Contacto.
- Catálogo unificado con búsqueda y filtro por categoría.
- Galería de producto adaptable a escritorio y móvil.
- Tema claro/oscuro sin recargar; logotipo simple para claro y simple-dark para oscuro.
- `keik-logo-simple-bw.svg` se conserva como referencia y no se muestra.
- Calendario con horario general configurable para todos los días, intervalos de entrega, anticipación mínima, fechas bloqueadas y horarios bloqueados por fecha.
- Validación de cantidad por mínimo, máximo e incremento.
- Configurador con bases, sabores y rellenos predefinidos.
- Flujo de solicitud conectado: el cliente elige producto, fecha, horario y observaciones; la disponibilidad se valida de nuevo antes de preparar WhatsApp. No se calcula precio final ni se reserva automáticamente. KEIK confirma manualmente disponibilidad, precio y entrega.
- Para productos de bocaditos, la suma de los tipos seleccionados debe coincidir con la cantidad total.

### Administración demostrativa
- Publicación de Promociones y Temporadas.
- Alta y eliminación de categorías; reasignación a “Sin categoría” cuando se elimina una categoría.
- Alta, edición de nombre/descripción/categoría, activación y eliminación de productos.
- Reglas de cantidad, variantes y personalizaciones.
- Administración de tipos de bocaditos.
- Edición de título y descripción de promociones/temporadas y carga/reemplazo de portada.
- Configuración de bases, sabores y rellenos.
- Configuración de anticipación, bloqueos y límite de mensaje.
- Configuración de dimensiones permitidas para fotografías.

### Fotografías
- Formatos: JPEG/JPG, PNG y WebP.
- Hasta 3 fotografías por producto.
- Máximo 5 MiB por archivo.
- Dimensiones iniciales: 800×800 mínimo y 3000×3000 máximo; configurables desde Administración.
- Validación de extensión, MIME declarado, peso y decodificación/dimensiones de imagen.
- Persistencia de blobs mediante IndexedDB; miniaturas, reemplazo por nueva carga y eliminación individual.
- Portada individual para promociones y temporadas con el mismo estándar de formato/peso/dimensiones.
- Presentación adaptable; recorte visual en tarjetas y conservación de proporción en detalle.

## Límites y advertencias
- No se conecta al backend ni a MariaDB.
- Los datos de catálogo, categorías, campañas y administración se guardan localmente en el navegador.
- IndexedDB conserva fotografías solo en el perfil de navegador y origen local donde se cargaron. No hay sincronización ni copia en servidor.
- El acceso de administrador es una simulación de prototipo, no autenticación ni autorización segura.
- WhatsApp oficial configurado: 0980644224 (enlace internacional `https://wa.me/593980644224`). El número se centraliza en `KEIK_WHATSAPP`.
- Las reglas de validación del navegador son para experiencia de prototipo. La futura API deberá validar de nuevo contenido, MIME, peso, dimensiones, permisos y almacenamiento.
- No se calcula precio definitivo, no se procesa pago ni se confirma automáticamente una solicitud.

## Documentación
- `docs/ESTANDAR-FOTOGRAFIAS.md`
- `docs/TEST-CHECKLIST-FOTOGRAFIAS.md`
- `docs/TEST-CHECKLIST.md`
- `docs/GUIA-LOGOTIPOS-SVG.md`
- `docs/GUIA-INCORPORAR-PRODUCTOS-Y-FOTOS.md`
- `docs/RESULTADOS-PRUEBAS-FOTOGRAFIAS.md`

## Bloques 3 y 4 — Disponibilidad y solicitudes
- Configuración administrativa de hora inicial, hora final e intervalo en minutos.
- Los intervalos incluyen la hora inicial y excluyen la hora final.
- Se pueden bloquear fechas completas y horarios concretos de una fecha.
- Las fechas pasadas, bloqueadas, anteriores a la anticipación mínima o sin horarios disponibles no se aceptan.
- Para el día actual, los horarios anteriores a la hora local actual no se ofrecen.
- Los productos generales, productos de campañas y solicitudes de Personalizados utilizan el mismo formulario de fecha, horario y observaciones.
- La validación final vuelve a comprobar producto, cantidad, fecha y horario antes de preparar el mensaje.
- El mensaje de WhatsApp es una solicitud de información; no representa reserva, confirmación ni precio final.

## Bloque 5 — Administración, medios y ajustes finales
- Panel administrativo organizado con navegación interna por secciones: publicaciones, reglas, horarios, bloqueos, configurador, fotografías, categorías, bocaditos, productos, campañas y Personalizados.
- Eliminadas las secciones obsoletas “Fotos provisionales” y “Logotipos SVG”.
- Portada propia para Personalizados, guardada en IndexedDB, con dimensiones mínimas y máximas configurables y eliminación confirmada.
- Confirmación antes de eliminar productos, tipos de bocaditos, campañas, productos de campaña y categorías.
- Al eliminar un producto se eliminan sus fotografías asociadas; al reordenar fotografías se liberan las URLs temporales anteriores.
- La carga múltiple de fotos valida todos los archivos antes de escribirlos en una sola transacción IndexedDB.
- Título de pestaña actualizado por sección y por nombre en las fichas de producto/publicación.
- Tema claro: navegación con gradiente de identidad y botones cálidos de contraste; tema oscuro: fondo con gradiente celeste/fucsia/rosado, botones previos preservados y texto de opciones legible.
- El panel continúa siendo demostrativo: persistencia local en el navegador, sin autenticación ni permisos reales.

## Pruebas automatizadas
Ejecutar desde la carpeta del proyecto:
```bash
node --check app.js
node --test tests/*.test.cjs
```
