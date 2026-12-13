# Prueba manual — Bloques 3 y 4

Realizar las pruebas en una copia de la carpeta extraída, con Live Server. No borres el almacenamiento de KEIK 0.6.0 ni el respaldo de migración.

## Preparación
- [ ] Abrir `index.html` mediante Live Server.
- [ ] Entrar a `#/admin` y seleccionar el acceso de administrador de prueba.
- [ ] Comprobar que los valores iniciales son 09:00, 17:00 y 30 minutos, salvo que ya existan ajustes guardados de Bloques 3 y 4.

## Horario general
- [ ] Cambiar el horario a 09:00–12:00 con intervalos de 30 minutos.
- [ ] Guardar, recargar y comprobar que se conservan los ajustes.
- [ ] Verificar que se generan 09:00, 09:30, 10:00, 10:30, 11:00 y 11:30, pero no 12:00.
- [ ] Probar una hora inicial igual o posterior a la final y confirmar que se rechaza.
- [ ] Probar intervalo cero, negativo o que no genere ningún intervalo y confirmar que se rechaza.

## Bloqueos
- [ ] Bloquear una fecha completa y comprobar que aparece no disponible.
- [ ] Liberar esa fecha y comprobar que vuelve a estar disponible.
- [ ] Bloquear un horario concreto para una fecha.
- [ ] Comprobar que el horario desaparece del selector y que el resto continúa disponible.
- [ ] Liberar el horario y comprobar que vuelve a aparecer.
- [ ] Bloquear todos los horarios de una fecha y comprobar que no se puede seleccionar.

## Formulario de solicitud
- [ ] Abrir un producto general y pulsar preparar solicitud.
- [ ] Confirmar que aparece el resumen correcto y que fecha y hora son obligatorias.
- [ ] Seleccionar fecha y verificar que se cargan los horarios disponibles.
- [ ] Seleccionar una fecha pasada, una bloqueada y otra anterior a la anticipación mínima; comprobar que se rechazan.
- [ ] Añadir observaciones y comprobar el límite de caracteres.
- [ ] Continuar por WhatsApp y comprobar producto, variante, cantidad, fecha, hora y observaciones.
- [ ] Repetir con un producto de Promociones o Temporadas.
- [ ] Repetir desde Personalizados y comprobar que se incluyen las opciones elegidas.
- [ ] Cambiar o bloquear un producto/horario después de crear el borrador y comprobar que la validación final lo rechaza cuando corresponde.
- [ ] Confirmar que el mensaje aclara que no es reserva ni precio confirmado.

## Dispositivos y presentación
- [ ] Revisar escritorio, tableta y móvil.
- [ ] Revisar ambos temas claro y oscuro.
- [ ] Comprobar que no hay desbordamiento horizontal y que los controles se pueden usar con teclado.

Registrar resultado, navegador, dispositivo, fecha y capturas de cualquier incidencia.
