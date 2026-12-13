# Changelog KEIK Frontend Prototype

## 0.6.0 — Integración ampliada para pruebas
- Integración de logotipo oficial simple para modo claro y simple-dark para modo oscuro; variante B/W solo como referencia.
- Gestión local de fotografías de productos mediante IndexedDB: JPEG/PNG/WebP, máximo 5 MiB, hasta 3 imágenes por producto y dimensiones configurables.
- Carga/reemplazo de portadas para promociones y temporadas.
- Administración de categorías y edición de datos principales del producto.
- Edición de títulos y descripciones de campañas.
- Administración de tipos de bocaditos y validación de suma contra cantidad total.
- Configurador con bases, sabores y rellenos; preparación de resumen de solicitud para WhatsApp sin precio final.
- Se mantiene el calendario, anticipación, bloqueos manuales, reglas de cantidad, publicaciones y navegación de 0.5.0.
- Se documentan límites del prototipo y pruebas pendientes.

## 0.5.0
- Consolidación de navegación, calendario, campañas y panel de administración demostrativo.


## 0.7.0 — Bloques 3 y 4
- Horario general de entrega configurable para todos los días.
- Generación de intervalos, bloqueos de fechas y bloqueos de horarios concretos.
- Validación de anticipación mínima, fechas pasadas y disponibilidad real de intervalos.
- Flujo unificado de solicitud para productos, campañas y Personalizados.
- Fecha, hora y observaciones opcionales incluidas en el mensaje de WhatsApp.
- Revalidación final de producto, cantidad, fecha y horario antes de preparar el mensaje.
- Pruebas automatizadas para disponibilidad y flujo de solicitudes.


## 0.7.0 — Bloque 5
- Título dinámico del navegador para cada sección y nombre de producto/publicación en sus detalles.
- Número oficial de WhatsApp centralizado: 0980644224 / `wa.me/593980644224`.
- Panel administrativo organizado por secciones con navegación interna.
- Portada configurable para Personalizados y validación de sus dimensiones.
- Retiro de los campos “Fotos provisionales” y sección “Logotipos SVG”.
- Confirmaciones y limpieza de fotografías al eliminar productos y publicaciones.
- Carga múltiple de fotografías validada previamente y persistida mediante una única transacción IndexedDB.
- Ajustes de tema claro/oscuro, contraste, gradientes y transiciones.
