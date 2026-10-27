# Nicole Bolivar

### Portafolio de desarrollo · Inteligencia artificial aplicada a procesos comerciales

Soluciones para recomendar formación, preparar respuestas a clientes y organizar el seguimiento de oportunidades. Tres aplicaciones funcionales con JavaScript, Node.js y OpenAI, construidas con asistencia de IA.

[![Quality](https://github.com/1023526912/proyecto_integrador_cesde_2026/actions/workflows/portfolio-quality.yml/badge.svg)](https://github.com/1023526912/proyecto_integrador_cesde_2026/actions/workflows/portfolio-quality.yml)
![Node.js 24](https://img.shields.io/badge/Node.js-24-43853d)
![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules-f7df1e)
![OpenAI](https://img.shields.io/badge/OpenAI-Responses_API-087d70)

## Proyectos

| Proyecto | Problema que resuelve | Capacidades |
|---|---|---|
| [**CourseMatch — asesor de formación**](course-advisor-ai/) | Encontrar cursos y libros según profesión, objetivos, presupuesto y disponibilidad | Optimización de paquetes, validación comercial, explicación con IA y propuesta para WhatsApp |
| [**ReplyDesk — copiloto de atención**](whatsapp-sales-copilot/) | Preparar respuestas comerciales consistentes a consultas de clientes | Clasificación de intención, recuperación de contexto, borradores y derivación humana |
| [**FollowUp — CRM comercial**](sales-crm-ai/) | Organizar prospectos y dar continuidad a cada conversación | CRUD, SQLite, filtros, métricas y seguimiento asistido por IA |

### CourseMatch

[![Concepto de CourseMatch](course-advisor-ai/docs/overview.svg)](course-advisor-ai/)

### ReplyDesk

[![Concepto de ReplyDesk](whatsapp-sales-copilot/docs/overview.svg)](whatsapp-sales-copilot/)

### FollowUp

[![Concepto de FollowUp](sales-crm-ai/docs/overview.svg)](sales-crm-ai/)

Las imágenes son ilustraciones conceptuales del producto, no capturas de pantalla.

## Ejecutar una demostración

Requiere **Node.js 24 o superior**. No necesita instalar dependencias.

```bash
# Asesor de formación — http://127.0.0.1:3101
cd course-advisor-ai
npm start
```

Para los otros proyectos, ejecuta `npm start` dentro de `whatsapp-sales-copilot` (puerto 3102) o `sales-crm-ai` (puerto 3103). Las aplicaciones son independientes; puedes abrir cada una desde su carpeta.

Por defecto se usa **modo demo**, que funciona sin claves ni consumo de API mediante reglas y plantillas locales. Para usar IA real, sigue la configuración de `.env.local` del README de cada aplicación. La clave se mantiene en el servidor y está excluida del repositorio.

## Tecnología y decisiones

- **Backend:** Node.js, API HTTP y JavaScript modular.
- **Frontend:** HTML, CSS y JavaScript, con interfaz adaptable y estados de carga y error.
- **Inteligencia artificial:** OpenAI Responses API, salidas estructuradas y validación de respuestas.
- **Persistencia:** SQLite para el CRM; catálogo y conocimiento ficticios en JSON.
- **Calidad:** pruebas unitarias y HTTP con `node:test`, más integración continua con GitHub Actions.
- **Control humano:** se preparan recomendaciones y borradores; no se envían mensajes, realizan pagos ni confirman ventas.

## Verificación

**28 pruebas automatizadas aprobadas localmente** entre las tres aplicaciones. Se revisaron en navegador la recomendación de paquetes, la derivación de reclamaciones y el flujo de creación, persistencia y seguimiento de prospectos en modo demo.

La prueba real de OpenAI del **27 de octubre de 2026** devolvió HTTP 429 (límite de uso o cuota). La integración y el manejo del error están implementados; la generación real end-to-end queda pendiente de disponibilidad de cuota. Las pruebas del adaptador usan respuestas simuladas y no consumen API.

Cada aplicación incluye instrucciones, referencia de API, casos de evaluación y una guía para explicar el proyecto en una entrevista:

- [CourseMatch — guía de entrevista](course-advisor-ai/docs/INTERVIEW.md)
- [ReplyDesk — guía de entrevista](whatsapp-sales-copilot/docs/INTERVIEW.md)
- [FollowUp — guía de entrevista](sales-crm-ai/docs/INTERVIEW.md)

## Alcance

Proyectos de portafolio con datos ficticios y desarrollo asistido por IA. No representan experiencia laboral en producción ni resultados comerciales medidos. Las aplicaciones se ejecutan localmente para un usuario; requieren autenticación y controles adicionales antes de exponerlas a Internet o utilizar datos reales.

**Nicole Bolivar** · Colombia · [Perfil de GitHub](https://github.com/1023526912)
