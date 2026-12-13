# KEIK — Guía para incorporar productos y fotografías

## Estado de los datos incluidos
Los seis productos del prototipo son **ejemplos demostrativos**, no un catálogo oficial aprobado por KEIK. Antes de publicar, sustituir nombres, descripciones, categorías, reglas, variantes y opciones por la ficha autorizada de cada producto.

## 1. Preparar la ficha del producto
Para cada producto recopilar:
- Identificador corto único para la URL (por ejemplo `torta-chocolate`).
- Nombre público aprobado.
- Categoría.
- Descripción y texto de disponibilidad.
- Tipo de producto (torta, bocaditos, postre u otro tipo definido por KEIK).
- Variantes válidas.
- Cantidad mínima, máxima y paso técnico de cantidad. El paso se valida internamente y **no se muestra como “Incremento” al cliente**.
- Opciones de personalización autorizadas.
- Precio fijo, si KEIK lo aprueba, o indicación de cotización manual.

## 2. Fotografías
1. Usar solo fotografías que KEIK haya aprobado y tenga derecho a publicar.
2. Crear una carpeta por producto, usando el identificador como nombre: `assets/products/torta-chocolate/`.
3. Nombrar archivos en orden: `principal.webp`, `detalle-01.webp`, `detalle-02.webp`.
4. Usar imágenes nítidas, bien iluminadas y con el producto completo visible. Evitar textos, precios o marcas de agua incrustados en la imagen.
5. Mantener proporciones coherentes dentro de la galería; no estirar imágenes. Preferir WebP o JPEG optimizado.
6. La fotografía `principal` será la imagen de portada y las de detalle irán como miniaturas. Si una foto falta, mostrar un marcador de imagen faltante y no una foto de otro producto.
7. Comprobar cada imagen en móvil vertical, tablet horizontal y escritorio.

## 3. Actualizar el prototipo actual
En esta versión, el registro de productos está en `app.js`, al comienzo, dentro del arreglo `products`. Cada entrada contiene `id`, `name`, `cat`, `price`, `emoji`, `desc`, `type`, `min`, `max`, `step`, `variants` y `customizations`.

- Sustituir los valores de ejemplo por datos autorizados.
- Mantener IDs únicos y URLs simples, sin espacios ni tildes.
- Ajustar `min`, `max` y `step` según las reglas aprobadas por producto.
- Reemplazar las ilustraciones provisionales por las imágenes locales aprobadas en una tarea posterior de integración de assets.
- No presentar datos de ejemplo como catálogo oficial.

## 4. Checklist por producto
- [ ] Ficha aprobada por KEIK.
- [ ] Categoría correcta.
- [ ] Variante y opciones válidas.
- [ ] Cantidades mínima, máxima y paso probados.
- [ ] Foto principal y galería corresponden al producto.
- [ ] Imágenes cargan sin errores.
- [ ] Galería comprobada en móvil, tablet horizontal y escritorio.
- [ ] Enlace desde catálogo al detalle funciona.
- [ ] No se muestra la palabra “Incremento” al público.
