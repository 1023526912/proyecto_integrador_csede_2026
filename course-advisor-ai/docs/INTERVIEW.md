# Cómo presentar CourseMatch

## Presentación de 45 segundos

“Creé este proyecto de portafolio para resolver una tarea comercial concreta: identifica objetivos de formación y construye paquetes de cursos y libros dentro de un presupuesto y una disponibilidad de tiempo. Utilicé asistencia de IA para desarrollar el software y documenté sus límites. Puedo mostrar el recorrido, explicar el contrato de la API y distinguir qué calcula el código y qué redacta el modelo.”

## Preguntas que deberías poder responder

1. ¿Qué problema concreto resuelve? Ejecuta el recorrido del README.
2. ¿Qué parte usa IA? Revisa `src/ai.js` y la llamada a `generate` en `src/domain.js`.
3. ¿Cómo proteges la clave? Solo servidor, `.env.local` ignorada y lista explícita de archivos públicos.
4. ¿Qué pasa si OpenAI falla? El resultado muestra un error; demo se selecciona explícitamente y no sustituye silenciosamente a OpenAI.
5. ¿Cómo verificas la calidad? Ejecuta las pruebas y explica dos casos límite.
6. ¿Qué mejorarías para producción? Autenticación, almacenamiento adecuado al despliegue, evaluación con casos comerciales, observabilidad y límites de gasto.

## Ejercicio para familiarizarte

Ejecuta el proyecto, modifica un recurso ficticio o un escenario de prueba y vuelve a correr las comprobaciones. Revisa cada archivo antes de presentarlo como parte de tus habilidades. No necesitas memorizar el código: debes comprender el flujo y reconocer lo que aún necesitas aprender.

## Validación honesta

La suite automatizada usa mocks para la API. La prueba de OpenAI devolvió 429 el 27 de octubre de 2026. No afirmes que se ha validado generación real end-to-end hasta contar con una prueba exitosa. No afirmes experiencia laboral ni resultados de ventas basándote en este prototipo.
