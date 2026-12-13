# KEIK 0.7.0 — Disponibilidad y flujo de solicitudes

## Configuración general

`settings.delivery` contiene `enabled`, `startTime`, `endTime`, `intervalMinutes` y `blockedSlots`. El horario se aplica a todos los días de la semana. Los intervalos se generan desde la hora inicial (incluida) hasta antes de la hora final (excluida).

Ejemplo: 09:00–17:00 con intervalos de 30 minutos genera 09:00, 09:30, ... 16:30.

`blockedSlots` es un objeto cuyas claves son fechas locales `YYYY-MM-DD` y cuyos valores son listas de horas `HH:MM`. Los bloqueos de fecha completa permanecen en `settings.blocked`.

## Reglas de validación

1. La fecha debe tener formato válido y existir en el calendario.
2. No se permiten fechas anteriores al día local actual.
3. Si `advanceOn` está activo, se respeta `settings.advance`.
4. No se permiten fechas incluidas en `settings.blocked`.
5. La fecha debe conservar al menos un horario disponible.
6. El horario debe pertenecer a los intervalos generados y no estar bloqueado.
7. Para el día actual, se excluyen los intervalos cuya hora de inicio ya pasó.
8. El producto y sus reglas se revalidan al enviar la solicitud, por si cambió o fue desactivado.

Funciones compartidas: `generateDeliverySlots`, `validateDeliveryDate`, `validateDeliverySlot` y `findNextAvailableDate`. El calendario y el formulario utilizan estas mismas funciones.

## Flujo de solicitud

Los detalles de productos generales y productos de promociones/temporadas guardan una solicitud temporal en `sessionStorage` y navegan a `#/solicitud`. El configurador de Personalizados utiliza el mismo formulario. El formulario solicita fecha, hora y observaciones opcionales. Antes de preparar WhatsApp, se vuelven a validar la solicitud, el producto, las cantidades, la fecha y el horario.

El mensaje incluye el resumen de producto/opciones, fecha solicitada, hora solicitada y observaciones. No calcula precios, no confirma disponibilidad y no crea reservas. KEIK revisa y confirma manualmente por WhatsApp.

## Administración

El panel de administración permite cambiar inicio, finalización e intervalo; bloquear fechas completas; bloquear horas concretas por fecha; y liberar los bloqueos. La interfaz administrativa continúa siendo una demostración local, sin autenticación real ni sincronización.

## Limitaciones

- El calendario visual muestra el mes local actual.
- La disponibilidad es informativa y no bloquea capacidad ni reserva cupos.
- No se configuraron días diferentes por semana: el horario general se aplica todos los días, como aprobó KEIK.
- El destino de WhatsApp sigue sin número específico configurado; se utiliza el enlace genérico con el texto preparado.
