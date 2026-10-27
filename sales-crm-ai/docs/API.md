# API HTTP

Todas las solicitudes con cuerpo usan `Content-Type: application/json`. Las respuestas son JSON. Los errores tienen la forma `{"error":"mensaje"}`. Códigos comunes: 400 validación, 403 origen bloqueado, 404 ruta o registro, 413 cuerpo demasiado grande, 415 tipo de contenido, 429 límite/cuota, 502 proveedor, 503 configuración.

El límite del cuerpo es 16 KiB. Las mutaciones están limitadas a 40 por dirección IP cada diez minutos. No se habilita CORS. El control de origen no sustituye autenticación: el servidor es una demo local.

`GET /api/health`: `ok`, `app`, `kind`, `mode`, `configured` (presencia de clave, sin mostrarla).

## Prospectos
`GET /api/leads` → `{leads, metrics}`. Las métricas excluyen ganados y perdidos del valor activo.

`POST /api/leads` → 201 y registro creado. Campos: `name` (1–80 caracteres), `profession` (`odontologia|medicina|otra`), `interest` (1–500), `value` (entero 0–100.000.000 COP), `stage` (`nuevo|contactado|propuesta|ganado|perdido`), `next_date` (fecha real YYYY-MM-DD), `notes` (0–3000).

`PATCH /api/leads/:id` actualiza campos y devuelve el registro.

`DELETE /api/leads/:id` elimina el registro y devuelve `{deleted:true}`.

`POST /api/leads/:id/analyze` con `{}` devuelve `summary`, `nextAction`, `message`, `missing`, `engine`, `model`. Lee exclusivamente el contexto del prospecto seleccionado y no envía mensajes.
