# API HTTP

Todas las solicitudes con cuerpo usan `Content-Type: application/json`. Las respuestas son JSON. Los errores tienen la forma `{"error":"mensaje"}`. Códigos comunes: 400 validación, 403 origen bloqueado, 404 ruta o registro, 413 cuerpo demasiado grande, 415 tipo de contenido, 429 límite/cuota, 502 proveedor, 503 configuración.

El límite del cuerpo es 16 KiB. Las mutaciones están limitadas a 40 por dirección IP cada diez minutos. No se habilita CORS. El control de origen no sustituye autenticación: el servidor es una demo local.

`GET /api/health`: `ok`, `app`, `kind`, `mode`, `configured` (presencia de clave, sin mostrarla).

## Conocimiento
`GET /api/knowledge` → `{sources: [...]}`.

## Borrador
`POST /api/draft` → `message` entre 5 y 4000 caracteres, `tone` en `profesional|cercano|breve`.

Devuelve `reply`, `summary`, `questions`, `intent`, `escalate`, `sources`, `products`, `engine` y `model`. Las fuentes son la evidencia suministrada, no una atribución automática por frase. No hay un endpoint de envío de mensajes.
