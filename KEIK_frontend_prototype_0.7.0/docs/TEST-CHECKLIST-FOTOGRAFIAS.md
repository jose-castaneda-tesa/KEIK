# Pruebas funcionales de fotografías — KEIK 0.6.0

| ID | Caso | Resultado esperado |
|---|---|---|
| FOT-01 | Cargar JPEG válido | Aceptado y visible |
| FOT-02 | Cargar PNG válido | Aceptado y visible |
| FOT-03 | Cargar WebP válido | Aceptado y visible |
| FOT-04 | Cargar PDF/SVG/GIF | Rechazado |
| FOT-05 | Archivo mayor de 5 MiB | Rechazado |
| FOT-06 | Ancho o alto inferior al mínimo | Rechazado |
| FOT-07 | Ancho o alto superior al máximo | Rechazado |
| FOT-08 | Intentar cargar cuarta fotografía | Rechazado |
| FOT-09 | Eliminar una foto | Eliminada; las restantes conservadas |
| FOT-10 | Recargar la página | Fotografías conservadas en el mismo navegador |
| FOT-11 | Revisar escritorio y móvil | Imágenes sin deformación ni desbordamiento |

Los resultados reales deben registrarse al ejecutar cada caso en navegador. No marcar como aprobado un caso no ejecutado.
