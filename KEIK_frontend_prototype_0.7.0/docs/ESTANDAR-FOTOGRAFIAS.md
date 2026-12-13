# Estándar de fotografías — KEIK 0.6.0

## Alcance
Carga local de fotografías de productos en el prototipo estático. Los archivos binarios se guardan en IndexedDB del navegador actual; no se sincronizan entre dispositivos y no sustituyen el futuro almacenamiento backend.

## Reglas iniciales
- Formatos: JPEG/JPG, PNG y WebP.
- Rechazados: SVG, GIF, HEIC/HEIF, BMP, TIFF y otros formatos.
- Máximo por archivo: 5 MiB.
- Máximo por producto: 3 fotografías.
- Dimensiones iniciales: mínimo 800 × 800 px; máximo 3000 × 3000 px.
- El administrador puede ajustar los límites de ancho y alto desde Administración. Los máximos no pueden ser inferiores a los mínimos.
- La interfaz mantiene la proporción: `cover` en tarjetas y miniaturas; `contain` en la fotografía principal.

## Validación
Se comprueban extensión, MIME declarado, tamaño y decodificación/dimensiones reales del archivo en el navegador. Un archivo que no se pueda decodificar se rechaza. Esta validación cliente mejora la experiencia, pero no reemplaza controles del servidor cuando exista backend.

## Persistencia y privacidad
IndexedDB guarda los blobs localmente en el perfil del navegador. Limpiar los datos del sitio puede eliminarlos. No se cargan a un servidor ni se comparten con otros dispositivos.

## Operación
1. Abrir `#/admin` y entrar en el administrador de prueba.
2. En Estándar de fotografías, revisar o ajustar dimensiones.
3. En el producto correspondiente, seleccionar hasta el máximo permitido.
4. Revisar las miniaturas y metadatos; eliminar una foto si es necesario.
5. Abrir el detalle del producto y el catálogo para revisar la presentación.
