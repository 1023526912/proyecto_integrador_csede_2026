# Evaluación funcional

| Escenario | Resultado esperado |
|---|---|
| Modo demo sin clave | Funciona y muestra motor de demostración |
| API con cuota agotada | Error visible; no sustituye por demo |
| JSON mal formado | HTTP 400 |
| Solicitud de más de 16 KiB | HTTP 413 |
| Acceso a .env.local o código servidor | HTTP 404 |
| Mutación desde otro origen | HTTP 403 |
| Salida del modelo con forma incorrecta | HTTP 502 |
| Texto con HTML | Se presenta como texto, sin ejecutarse |

Las pruebas automatizadas cubren contratos y reglas. No son una medición de precisión semántica de un modelo en producción. Antes de uso real debe elaborarse un conjunto de consultas comerciales etiquetadas, evaluar errores y probar resistencia a instrucciones maliciosas con un proveedor disponible.
