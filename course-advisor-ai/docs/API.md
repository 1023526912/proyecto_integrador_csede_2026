# API HTTP

Todas las solicitudes con cuerpo usan `Content-Type: application/json`. Las respuestas son JSON. Los errores tienen la forma `{"error":"mensaje"}`. Códigos comunes: 400 validación, 403 origen bloqueado, 404 ruta o registro, 413 cuerpo demasiado grande, 415 tipo de contenido, 429 límite/cuota, 502 proveedor, 503 configuración.

El límite del cuerpo es 16 KiB. Las mutaciones están limitadas a 40 por dirección IP cada diez minutos. No se habilita CORS. El control de origen no sustituye autenticación: el servidor es una demo local.

`GET /api/health`: `ok`, `app`, `kind`, `mode`, `configured` (presencia de clave, sin mostrarla).

## Catálogo
`GET /api/catalog` → `{items: [...]}`. Los productos incluyen id, profesión, título, etiquetas, precio COP, horas y tipo.

## Recomendación
`POST /api/recommend` → profesión `odontologia|medicina`, objetivo de 3–1200 caracteres, presupuesto entero de 0–10.000.000 COP, horas enteras de 0–500.

Devuelve `items`, `total`, `hours`, `summary`, `reasons`, `nextSteps`, `proposal`, `engine` y `model`. Sin coincidencias devuelve una lista vacía, sin forzar una venta. Los valores y las restricciones se calculan en el servidor, incluso en modo OpenAI.
