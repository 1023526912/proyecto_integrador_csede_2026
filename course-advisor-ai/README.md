# CourseMatch · Asesor de formación con IA

![Node.js](https://img.shields.io/badge/Node.js-24-43853d) ![JavaScript](https://img.shields.io/badge/JavaScript-ES_modules-f7df1e) ![OpenAI](https://img.shields.io/badge/OpenAI-Responses_API-087d70) ![Tests](https://img.shields.io/badge/tests-9_passing-2b8a57) ![License](https://img.shields.io/badge/license-MIT-7651c7)

Identifica objetivos de formación y construye paquetes de cursos y libros dentro de un presupuesto y una disponibilidad de tiempo.

Proyecto funcional de portafolio de **Nicole Bolivar**, construido con asistencia de IA. Todos los recursos y clientes son ficticios. No representa experiencia comercial en producción ni resultados de ventas reales.

![Vista conceptual de CourseMatch](docs/overview.svg)

## Qué resuelve

Selección por profesión y temas; optimización combinatoria de hasta tres recursos; precios y horas calculados por código; explicación generada por IA; propuesta para copiar en WhatsApp.

## Ejecución rápida

Requiere **Node.js 24 o superior**. No necesita instalar paquetes: utiliza APIs nativas de Node y JavaScript del navegador.

```bash
npm start
```

Abre **http://127.0.0.1:3101**. El modo predeterminado es `demo`: funciona sin clave, sin conexión con OpenAI y sin consumo de API. Es un motor local de reglas y plantillas, no un modelo de lenguaje.

### Activar IA real

```bash
cp .env.example .env.local
```

Configura `AI_MODE=live` y una clave en `OPENAI_API_KEY` dentro de `.env.local`. La clave se utiliza exclusivamente en el servidor. El archivo está excluido de Git. `OPENAI_MODEL` permite cambiar el modelo; el valor predeterminado es `gpt-4o-mini`.

```bash
npm start
```

La API real requiere una cuenta con acceso y saldo disponible. Un error del proveedor se muestra como error; nunca se disfraza una respuesta de demo como IA real. El servidor también acepta una `.env.local` en el directorio padre para ejecutar la colección completa sin duplicar secretos. Las variables del entorno del proceso tienen prioridad.

## Recorrido de demostración · 2 minutos

1. Pulsa **Cargar ejemplo** y revisa profesión, presupuesto y horas.
2. Genera el paquete y compara total y horas con los límites.
3. Copia la propuesta y consulta los recursos en **Catálogo**.
4. Prueba un presupuesto de cero: el sistema devuelve una alternativa vacía y explica el límite.

## Arquitectura

```mermaid
flowchart TD
  A[Interfaz web] --> B[API Node.js]
  B --> C[Validación y reglas de negocio]
  C --> D[Contexto local]
  C --> E[Adaptador de IA]
  E --> F[OpenAI o modo demo]
  F --> G[Validación de salida]
  G --> A
```

- `src/server.js`: HTTP, configuración de entorno, límites de solicitudes, archivos públicos y encabezados de seguridad.
- `src/domain.js`: reglas del producto y endpoints.
- `src/ai.js`: integración con Responses API, esquema JSON estricto y validación adicional de salida.
- `public/`: interfaz adaptable, navegación por teclado y estados de carga/error.
- `data/`: catálogo y fuentes ficticias.
- `tests/`: pruebas unitarias, del adaptador y HTTP.
- `docs/`: arquitectura, demostración, alcance y evaluación.

## API

`GET /api/health` devuelve estado, producto y modo configurado; nunca devuelve claves.

**POST /api/recommend**

```json
{"profession":"odontologia","goal":"Fotografía dental y marketing","budget":400000,"maxHours":16}
```

Consulta [la referencia de API](docs/API.md) para los demás endpoints y errores.

## Calidad y verificación

```bash
npm run check
npm test
```

**9 pruebas pasan localmente**. GitHub Actions vuelve a ejecutar las comprobaciones en cada push y pull request. Las pruebas del proveedor usan respuestas simuladas y no consumen API.

La prueba de integración real con OpenAI se intentó el **27 de octubre de 2026**: la cuenta devolvió HTTP 429 (límite de uso o cuota). La conectividad hasta el proveedor quedó comprobada; la generación real end-to-end permanece pendiente de disponibilidad de cuota. El modo demo y el contrato del adaptador están comprobados.

## Decisiones técnicas

- Sin dependencias de ejecución: facilita revisar y ejecutar el proyecto en una entrevista.
- Salidas estructuradas y validación: el navegador recibe datos con un contrato definido.
- El indicador de motor distingue OpenAI, reglas y demostración.
- Los textos de usuario y del modelo se insertan escapados para evitar ejecutar HTML.
- OpenAI recibe `store: false`; esto no reemplaza la revisión de las políticas de retención del proveedor.
- La aplicación no ejecuta herramientas ni acciones dictadas por el modelo.

## Alcance y límites

Demo local de un solo usuario, enlazada por defecto a `127.0.0.1`. No incluye autenticación, control de acceso multiusuario, pagos ni integración con WhatsApp Business. Antes de usar datos reales o exponerla a Internet requiere esos controles, HTTPS, gestión de consentimiento, protección de datos y límites de gasto.

El recomendador usa coincidencias temáticas y una búsqueda exhaustiva entre hasta tres productos. No es un recomendador entrenado ni utiliza embeddings. La IA explica una selección ya calculada. Las horas cuentan cursos; los libros requieren tiempo de lectura adicional.

## Para la hoja de vida

> Asesor de formación con IA: Identifica objetivos de formación y construye paquetes de cursos y libros dentro de un presupuesto y una disponibilidad de tiempo. Implementación con Node.js, JavaScript, integración de OpenAI, validación de datos y pruebas automatizadas. Proyecto de portafolio desarrollado con asistencia de IA.

Para preparar la entrevista, consulta [INTERVIEW.md](docs/INTERVIEW.md). No presentes este prototipo como una herramienta usada por clientes reales ni atribuyas mejoras porcentuales que no hayas medido.

## Autoría y licencia

Portfolio de **Nicole Bolivar** · [GitHub](https://github.com/1023526912). Desarrollo realizado con asistencia de inteligencia artificial. Licencia [MIT](LICENSE).
