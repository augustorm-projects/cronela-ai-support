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