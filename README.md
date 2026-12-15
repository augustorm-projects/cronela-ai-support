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

## Despliegue en Cloudflare Workers (Plan Gratuito)

En la rama `deploy/cloudflare-workers` se incorporó una adaptación para ejecución online 100% en el **plan gratuito de Cloudflare Workers**, preservando intactos los archivos Python originales, los 15 documentos de `kb/`, los 40 tickets de `data/tickets_sin_etiquetar.jsonl`, `SYSTEM_PROMPT`, `CHAT_SYSTEM_PROMPT`, la sanitización, la normalización ES/PT, las validaciones, el control humano y la página independiente **Chat de prueba** (`/chat`) desarrollada durante la demostración técnica.

- **Arquitectura:** Worker en TypeScript (`src/`) + frontend estático en **Workers Static Assets** (`public/`, con `/` para la bandeja de soporte y `/chat` para el chat de prueba).
- **Seguridad:** Acceso restringido (fail-closed) mediante el secret `APP_ACCESS_KEY` y cookies firmadas `HttpOnly; SameSite=Strict; Secure`. Las credenciales (`APP_ACCESS_KEY`, `OMNIROUTER_API_KEY`) permanecen exclusivamente como secrets en el backend de Cloudflare. El historial del chat se limpia automáticamente al cerrar sesión y `/api/chat` aplica límites de mensajes, longitud, tokens de salida y tasa por IP.
- **Comandos principales (Windows PowerShell 5.1):**

```powershell
npm.cmd test
npm.cmd run deploy:dry-run
npm.cmd run dev
npm.cmd run deploy
```

Consulte [DEPLOY_CLOUDFLARE.md](DEPLOY_CLOUDFLARE.md) para ver la arquitectura detallada, las limitaciones del plan gratuito, la creación de API Token con privilegio mínimo y las instrucciones completas de despliegue.