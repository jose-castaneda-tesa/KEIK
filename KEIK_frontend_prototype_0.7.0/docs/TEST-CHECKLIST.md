# KEIK 0.5.0 — Checklist de pruebas

Estados: VERIFIED (comprobado por KEIK), PARTIAL (requiere ajuste/integración), PENDING (no implementado).

## Calendario
- [ ] El mes y año coinciden con la fecha local del equipo.
- [ ] Con anticipación activada en 2 días, hoy+1 y hoy+2 aparecen bloqueados; hoy+3 aparece disponible.
- [ ] Desactivar anticipación elimina únicamente los bloqueos automáticos.
- [ ] Cambiar anticipación a 3 días actualiza el calendario tras guardar.
- [ ] Un bloqueo manual sigue bloqueado aunque se desactive la anticipación.
- [ ] Liberar un bloqueo manual no modifica la regla automática.
- [ ] Comprobar cambio de mes al llegar al siguiente mes (reabrir página).

## Publicaciones
- [ ] Una sola casilla publica/oculta Promociones en Inicio y habilita/deshabilita su ruta.
- [ ] Repetir con Temporadas.
- [ ] Recargar y verificar persistencia local.
- [ ] Abrir ruta deshabilitada directamente y comprobar mensaje de no disponible.

## Productos y cantidades
- [ ] Productos reemplaza las vistas Catálogo y Productos.
- [ ] Búsqueda y filtro funcionan conjuntamente.
- [ ] Editar mínimo, máximo y múltiplo en administración.
- [ ] Probar vacío, decimal, negativo, texto, menor al mínimo, mayor al máximo y múltiplo incorrecto.
- [ ] Probar cantidad válida.
- [ ] Añadir, bloquear, activar y eliminar producto de prueba.

## Configurador
- [ ] Límite inicial de 30 caracteres.
- [ ] Intentar escribir/pegar más del límite.
- [ ] Cambiar el límite desde administración y verificar el nuevo máximo.
- [ ] Editar las listas de bases y rellenos y comprobarlas en el configurador.

## Promociones y Temporadas
- [ ] Añadir un artículo de prueba.
- [ ] Bloquear/publicar y comprobar visibilidad pública.
- [ ] Eliminar artículo de prueba.
- [ ] Registrar como PARTIAL la edición completa de fichas y opciones avanzadas si se requiere.

## Fotografías y logos
- [ ] Verificar que se puede cambiar/eliminar la representación de foto por producto en la demo.
- [ ] La carga real de archivos (input file, validación y almacenamiento) está PENDING para backend/panel definitivo.
- [ ] Confirmar los cuatro SVG oficiales y copiarlos a `assets/brand/` para el prototipo estático; ruta definitiva: `frontend/src/assets/brand/`.

## Responsive y regresión
- [ ] Menú hamburguesa en móvil/tablet.
- [ ] Galería en móvil, tablet horizontal y escritorio.
- [ ] Tema claro/oscuro sin recarga.
- [ ] Solicitud mantiene revisión manual de precio y pago.
- [ ] Seguimiento no aparece en navegación pública.

## Limitaciones conocidas
- Administración y persistencia locales; no son seguridad real ni sincronización multiusuario.
- No hay carga binaria real de fotografías ni backend.
- Catálogo, campañas y opciones son datos demostrativos.
- Calendario no consulta pedidos/capacidad real ni bloquea reservas en base de datos.
