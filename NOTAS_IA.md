# Notas sobre el uso de asistentes de IA

## Herramienta utilizada

Utilicé ChatGPT como asistente de desarrollo durante la planificación, implementación, depuración, evaluación y documentación de la prueba técnica.

## Tareas asistidas por IA

La asistencia incluyó:

- Interpretación del enunciado y propuesta de arquitectura.
- Selección de tecnologías y organización de archivos.
- Generación de código Python y de la interfaz Streamlit.
- Diseño de prompts y esquemas de validación.
- Implementación de sanitización, interpretación de JSON y mecanismos de reintento.
- Desarrollo de scripts de evaluación y generación de predicciones.
- Creación de pruebas automatizadas.
- Análisis de errores y preparación de documentación técnica.

## Mi participación

Realicé la configuración del entorno local, instalación de dependencias, integración de las credenciales, creación y modificación de archivos, ejecución de la aplicación y comprobación de los resultados.

Durante el desarrollo ejecuté los scripts, revisé las respuestas generadas y compartí los errores con el asistente para identificar sus causas y aplicar correcciones.

La implementación fue ampliamente asistida por IA. No considero que el código generado sea correcto solamente por haber sido producido por un asistente: las decisiones y correcciones se comprobaron mediante ejecuciones reales y pruebas automatizadas.

## Problemas encontrados y correcciones

| Problema | Corrección aplicada |
|---|---|
| Error HTTP 401 | Revisión de la configuración y carga de credenciales. |
| Error HTTP 400 en la ruta inicial | Prueba de modelos alternativos. |
| Error HTTP 403 de otro proveedor | Selección de una ruta funcional. |
| JSON acompañado de Markdown y explicaciones | Implementación de un parser específico. |
| Campos traducidos al portugués | Normalización mediante un mapeo explícito. |
| Bajo recall de escalamiento | Revisión de las reglas generales del prompt. |
| Datos sensibles en mensajes | Sanitización básica antes de llamar a la API. |
| Respuestas estructuralmente inválidas | Validación y reintentos limitados. |
| Interrupción del procesamiento por lotes | Persistencia y recuperación del progreso. |

## Evaluación y validación

Se realizaron varias evaluaciones sobre los 20 tickets etiquetados. El Exact Match pasó del 70% inicial al 95% en la versión final, y el recall de escalamiento pasó del 25% al 100%.

También se ejecutaron 27 pruebas automatizadas y se comprobó la integridad estructural de las 40 predicciones requeridas.

Estos resultados no garantizan un rendimiento equivalente en datos nuevos, especialmente porque el conjunto etiquetado se utilizó para orientar las mejoras.

## Reflexión

El asistente de IA permitió acelerar considerablemente el desarrollo. Sin embargo, la generación de código no eliminó la necesidad de realizar pruebas, interpretar errores y evaluar las limitaciones de la solución.

El principal aprendizaje fue combinar la capacidad probabilística de los modelos de lenguaje con controles deterministas, métricas objetivas y supervisión humana.

---

## Adaptación a Cloudflare Workers (rama `deploy/cloudflare-workers`)

### Herramienta utilizada

Durante la adaptación para publicación online en el plan gratuito de Cloudflare Workers se utilizó **Antigravity (asistente de desarrollo con IA)** en el entorno local del repositorio, manteniendo preservada la implementación original en Python/Streamlit y sin modificar la rama `main`.

### Tareas asistidas por IA

- Análisis completo del repositorio original (`app.py`, `engine.py`, `prompts.py`, `schemas.py`, `sanitizer.py`, `output_parser.py`, `kb/` y `data/`) y verificación de la documentación oficial vigente de Cloudflare Workers y Static Assets.
- Diseño de la arquitectura para el plan gratuito: Worker en TypeScript (ESM, sin dependencias de runtime externas) + frontend en Workers Static Assets (`public/`), con generación automática del bundle de datos (`scripts/build-bundle-data.mjs`) a partir de `kb/` y `data/`.
- Portado fiel de la lógica de negocio: `SYSTEM_PROMPT` idéntico a `prompts.py`, sanitización de datos sensibles, extracción de JSON puro/Markdown, normalización de campos ES/PT, validación estricta (`extra="forbid"`, verificación de citas existentes y excepción de cortesía en `otro`) y reintentos ante errores de calidad y de red.
- Implementación de interfaz web equivalente a Streamlit en español y portugués, manteniendo revisión humana editable, citas desplegables, métricas técnicas, descarga JSON y ausencia total de envío automático.
- Implementación de control de acceso fail-closed (`APP_ACCESS_KEY`, cookies firmadas con HMAC-SHA256 `HttpOnly; SameSite=Strict; Secure`, validación CSRF de `Origin`, cabeceras `CSP`/`noindex` y rate limiting básico por isolate), sin exponer tickets, documentación ni credenciales antes de autenticarse.
- Creación de 42 pruebas automatizadas (`tests/*.test.ts`) y verificación en ejecución real sobre el runtime local `workerd` (`wrangler dev`) y `wrangler deploy --dry-run`.
- Redacción de la guía de arquitectura, limitaciones del plano gratuito, creación de API Token con privilegio mínimo y despliegue (`DEPLOY_CLOUDFLARE.md`).

### Problemas encontrados y correcciones en esta fase

| Problema | Corrección aplicada |
|---|---|
| Restricción de ejecución de scripts `npx.ps1` en PowerShell 5.1 | Uso de `npx.cmd` / `npm.cmd` documentado para Windows PowerShell 5.1. |
| Limpieza prematura del mensaje de error en el bloque `finally` del frontend tras fallo en `/api/analyze` | Ajuste en `public/app.js` para preservar la visualización del error hasta un nuevo intento o cambio de ticket. |
| Riesgo de exposición pública previa a configurar credenciales | Implementación en modo fail-closed (`503` si falta `APP_ACCESS_KEY`) y respuesta explícita `503` si falta `OMNIROUTER_API_KEY`, sin respuestas simuladas. |
| Validación de paridad con el prompt original | Prueba automatizada que compara `src/prompts.ts` carácter por carácter contra `prompts.py`. |

### Validación realizada

- 42/42 pruebas automatizadas aprobadas (`npm.cmd test`), cubriendo todos los escenarios de `test_guardrails.py`, `test_parser.py`, `test_retry.py` más pruebas de autenticación, seguridad, CSRF, rate limiting y flujo completo del Worker con Omnirouter simulado únicamente en pruebas unitarias.
- Verificación de empaquetado (`wrangler deploy --dry-run`): bundle total de 71,25 KiB (21,85 KiB gzip).
- Pruebas de integración en vivo sobre `wrangler dev --local` (`workerd`) confirmando bloqueo `401`, login con cookie `HttpOnly`, carga de 40 tickets sin `correo` y 15 documentos, cabeceras de seguridad y ausencia de respuestas simuladas cuando falta `OMNIROUTER_API_KEY`.
- La prueba de extremo a extremo contra la API real de Omnirouter queda pendiente únicamente de la recepción y carga de la nueva `OMNIROUTER_API_KEY` proporcionada por el responsable técnico.

---

## Integración del Chat de prueba (`/chat`) en Cloudflare Workers

### Contexto y referencia

Tras el despliegue inicial validado con Omnirouter (tickets `T-002`, `T-003` y `T-005`), se localizó en el entorno original de la demostración (`C:\Users\noteb\orca\cronela-ai-support`) la implementación del chat añadida en vivo (`pages/chat.py`, `consultar_chat` en `engine.py` y `CHAT_SYSTEM_PROMPT` en `prompts.py`) y se portó fielmente a la rama `deploy/cloudflare-workers` con asistencia de **Antigravity**.

### Cambios integrados con asistencia de IA

- **Prompts y motor (`src/prompts.ts`, `src/engine.ts`, `src/types.ts`):** incorporación literal de `CHAT_SYSTEM_PROMPT`, función `consultarChat` con contexto de los 15 documentos internos, ticket de referencia opcional sanitizado (sin `correo`), sanitización de mensajes del usuario, filtrado de roles y retorno de métricas técnicas (`modelo`, `latencia_segundos`, `tokens_entrada`, `tokens_saida`, `tokens_total`).
- **Endpoint protegido (`src/index.ts`):** incorporación de `POST /api/chat` detrás de la misma autenticación fail-closed (`APP_ACCESS_KEY`, cookie `HttpOnly; SameSite=Strict; Secure`), validación CSRF, búsqueda server-side de `ticketId` y límites contra abuso de API (24 mensajes por conversación, 2.000 caracteres por mensaje, 16.000 caracteres acumulados, `max_tokens: 1500` y 15 solicitudes/min por IP).
- **Página independiente `/chat` (`public/chat/index.html`, `public/chat.js`, `public/styles.css`, `public/index.html`, `public/app.js`):** navegación multipage entre `/` y `/chat`, historial conversacional, 3 sugerencias rápidas iniciales, selector y tarjeta de ticket de referencia, botón `Nueva conversación`, detalles técnicos desplegables, soporte ES/PT, ningún envío automático a clientes y limpieza total del historial en `sessionStorage` al cerrar sesión o expirar el cookie.
- **Pruebas y verificación:** 50/50 pruebas automatizadas aprobadas (`npm.cmd test`), sonda real sobre `workerd` (`wrangler dev --local`), verificación visual y de navegación con navegador headless y `wrangler deploy --dry-run`.