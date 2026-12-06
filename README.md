# Cronela — Bandeja de soporte con IA

Aplicación web de asistencia a agentes de soporte. Clasifica tickets en español y portugués, determina su urgencia y recomienda una respuesta fundamentada en documentación interna o el escalamiento a otro equipo. La decisión final permanece bajo control humano.

## Instalación y ejecución

Entorno validado: Python 3.15.2 en Windows 11 (64 bits).
Se requiere una clave válida de Omnirouter.

Crear el entorno virtual:

```bash
python -m venv .venv
```

Activar el entorno virtual en Windows (PowerShell):

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned
.\.venv\Scripts\Activate.ps1
```

En Linux o macOS:

```bash
source .venv/bin/activate
```

Instalar y verificar las dependencias:

```bash
python -m pip install -r requirements.txt
python -m pip check
```

Copiar `.env.example` como `.env` y configurar la clave de API.

Iniciar la aplicación:

```bash
python -m streamlit run app.py
```

Abrir http://localhost:8501 en el navegador.

Se verificó la instalación desde un clon limpio del repositorio en Windows, con las 27 pruebas automatizadas aprobadas y las 40 predicciones validadas.

## Predicciones y evaluación

```bash
python predict.py --reset
python validate_delivery.py
python evaluate.py
python -m unittest test_guardrails test_retry test_parser -v
```

El comando `python predict.py` permite recuperar el progreso de una ejecución interrumpida sin repetir las predicciones ya almacenadas.

## Decisiones técnicas

- **Python y Streamlit:** desarrollo rápido de una interfaz funcional, priorizando la lógica de negocio y la evaluación.
- **Contexto completo:** se proporcionan los 15 documentos al modelo. El tamaño reducido de la base permite evitar infraestructura vectorial y considerar políticas contradictorias.
- **Arquitectura modular:** separación de interfaz, motor, prompts, sanitización, interpretación de respuestas y validación.
- **Modelo:** Claude Sonnet 4.6 mediante Omnirouter, seleccionado tras problemas de compatibilidad y disponibilidad en otras rutas.
- **Robustez:** validación con Pydantic, normalización JSON, mapeo de campos, reintentos limitados y persistencia del progreso.
- **Seguridad:** credenciales mediante variables de entorno, exclusión de etiquetas de evaluación y sanitización básica de datos sensibles.
- **Control humano:** respuestas editables y fuentes consultables; ningún mensaje se envía automáticamente.

## Resultados de evaluación

Evaluación final sobre 20 tickets etiquetados:

| Métrica | Resultado |
|---|---:|
| Exactitud de categoría | 95% |
| Exactitud de urgencia | 100% |
| Exactitud de acción | 100% |
| Exact Match | 95% |
| Recall de urgencia alta | 100% |
| Recall de escalamiento | 100% |
| Precisión de citas | 94,74% |
| Recall de citas | 94,74% |
| Procesamiento exitoso | 100% |

La primera versión obtuvo un Exact Match del 70% y un recall de escalamiento del 25%. Los ajustes posteriores se basaron en el análisis de errores.

Se aprobaron 27 pruebas automatizadas y se validaron estructuralmente las 40 predicciones solicitadas.

## Costo y latencia

- Evaluación final: 5,903 segundos y 9.098 tokens registrados por ticket en promedio.
- Generación de las 40 predicciones: 8,073 segundos y 9.170,52 tokens registrados por ticket en promedio.
- Costo ilustrativo: USD 0,0299 por ticket, suponiendo tarifas de USD 3 por millón de tokens de entrada y USD 15 por millón de salida, aplicadas al consumo medio de la evaluación final.

La tarifa efectiva de Omnirouter no está confirmada. Las métricas de tokens no incluyen necesariamente todos los intentos rechazados ni los descuentos por caché.

## Alcance y limitaciones

No se implementaron autenticación multiusuario, base de datos persistente para la interfaz, búsqueda vectorial, envío automático ni fallback automático entre proveedores. Se priorizó una solución funcional, evaluable y mantenible dentro del alcance de la prueba.

La sanitización por expresiones regulares es parcial. La validación estructural no garantiza la exactitud semántica de las respuestas. Persiste una confusión entre acceso y uso en un ticket de verificación en dos pasos.

Los 20 tickets etiquetados también orientaron las mejoras del prompt; por lo tanto, los resultados no constituyen una evaluación independiente. La exactitud de las 40 predicciones sin etiquetas permanece desconocida.