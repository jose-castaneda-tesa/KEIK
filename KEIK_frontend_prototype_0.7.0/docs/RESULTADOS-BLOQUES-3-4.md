# Resultados de implementación — Bloques 3 y 4

Fecha: 18-11-2026

## Bloque 3 — Calendario y horarios

- [x] Horario general para todos los días.
- [x] Configuración de hora inicial, hora final e intervalo.
- [x] Generación de intervalos con inicio incluido y fin excluido.
- [x] Bloqueo y liberación de fechas completas.
- [x] Bloqueo y liberación de horarios específicos por fecha.
- [x] Rechazo de fechas pasadas, fechas bloqueadas y fechas anteriores a la anticipación mínima.
- [x] Rechazo de fechas sin horarios disponibles.
- [x] Exclusión de horas pasadas para el día actual.
- [x] Sugerencia de próxima fecha con disponibilidad cuando una fecha no puede seleccionarse.

## Bloque 4 — Solicitudes y WhatsApp

- [x] Producto general conectado al formulario de solicitud.
- [x] Producto de promoción/temporada conectado al formulario.
- [x] Personalizados conectado al mismo formulario.
- [x] Resumen de selección antes de enviar.
- [x] Fecha, horario y observaciones opcionales.
- [x] Revalidación final del producto, cantidad, fecha y horario.
- [x] Mensaje de WhatsApp con los datos de la solicitud.
- [x] Mensaje aclara que no constituye reserva ni confirma precio.

## Pruebas automatizadas

- `node --check app.js`: correcto.
- `node --test tests/*.test.cjs`: 10 pruebas aprobadas, 0 fallidas.
- Casos cubiertos: generación de intervalos, exclusión de hora final, bloqueos de horario, validación de fechas, anticipación mínima, campos del formulario, controles administrativos, revalidación de producto y contenido del mensaje de WhatsApp.

## Pendiente de prueba manual por KEIK

- Abrir el proyecto con Live Server en escritorio y móvil.
- Guardar un horario diferente desde administración y comprobar su persistencia tras recargar.
- Bloquear y liberar una fecha completa.
- Bloquear y liberar un horario concreto.
- Probar un producto general, uno de campaña y Personalizados de principio a fin.
- Confirmar que el enlace abre WhatsApp correctamente en el dispositivo de prueba.
- Verificar el aspecto y la facilidad de uso del calendario y el formulario.

Las pruebas automatizadas no sustituyen la prueba visual en navegador. Estos bloques están preparados para revisión, no declarados listos para producción.
