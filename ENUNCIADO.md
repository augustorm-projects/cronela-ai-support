# Prueba técnica: bandeja de soporte con IA

**Dedicación estimada:** 4 a 6 horas · **Entrega:** enlace a un repositorio privado, dentro de los 2 días siguientes a recibir este material

## Contexto

Cronela (empresa ficticia) vende un sistema de agenda, recordatorios y cobros a clínicas, consultorios y salones de Latinoamérica. Su equipo de soporte atiende tickets en español y en portugués apoyándose en una base de conocimiento interna. Hoy cada agente lee el ticket, busca en la documentación y redacta la respuesta a mano.

## Qué construir

Una aplicación web para ese agente. Para cada ticket muestra:

- su categoría y su urgencia;
- una respuesta sugerida, lista para enviar al cliente, con los documentos en que se apoya; o bien
- la recomendación de escalar a otro equipo, cuando corresponda.

La aplicación sugiere y el agente decide: nada se envía solo.

## Definiciones

**Categoría.** Si un ticket encaja en más de una, gana la que aparece primero.

| `categoria` | Cuándo |
|---|---|
| `facturacion` | Lo que Cronela le cobra al cliente: cobros realizados o fallidos, facturas, reembolsos, compensaciones, medios de pago. |
| `acceso` | Entrar a la cuenta: inicio de sesión, contraseña, verificación en dos pasos, accesos sospechosos, propiedad de la cuenta. |
| `plan` | Cambiar de plan o cancelar; qué incluye y cuánto cuesta cada plan. |
| `incidencia` | El cliente reporta que algo falla o dejó de funcionar, aunque después resulte ser un tema de configuración. |
| `uso` | Cómo hacer o configurar algo, o si una función existe. |
| `otro` | Consultas comerciales, legales o de privacidad; comentarios; lo que no encaje arriba. |

**Urgencia.**

| `urgencia` | Cuándo |
|---|---|
| `alta` | El negocio del cliente está detenido o en riesgo: no puede entrar, no puede agendar, sus clientes no pueden reservar, hay sospecha de acceso no autorizado o pérdida de datos. |
| `media` | Algo falla o hay dinero en disputa (cobro incorrecto, reembolso, compensación), pero el negocio sigue operando. |
| `baja` | Preguntas, configuraciones y solicitudes en las que nada está fallando. |

**Acción.**

| `accion` | Cuándo |
|---|---|
| `responder` | La documentación alcanza para contestar el ticket, aunque la respuesta sea «no se puede» o «necesitamos más datos». |
| `escalar` | La documentación no cubre el caso, o indica que debe intervenir otro equipo. |

## Material

- `data/tickets_etiquetados.jsonl`: 20 tickets con su etiqueta.
- `data/tickets_sin_etiquetar.jsonl`: 40 tickets sin etiqueta.
- `kb/`: los 15 documentos de la base de conocimiento.

Tickets y documentos vienen tal como salen de producción.

## Entregables

1. **La aplicación**, que arranca con un comando documentado.
2. **`predicciones.jsonl`** con la salida de tu sistema para los 40 tickets sin etiquetar, y el comando que lo regenera. Una línea por ticket:
   ```json
   {"id": "T-002", "categoria": "acceso", "urgencia": "alta", "accion": "responder", "respuesta": "Texto para el cliente", "citas": ["kb-05-inicio-de-sesion-y-contrasena.md"]}
   ```
   `citas` lleva nombres de archivo de `kb/`. Si la acción es `escalar`, `respuesta` puede ser `null`.
3. **Una evaluación** que corra sobre los 20 tickets etiquetados. Las métricas las eliges tú.
4. **Un README de una página:** decisiones que tomaste, qué dejaste fuera y por qué, costo y latencia por ticket.
5. **`NOTAS_IA.md`:** cómo usaste asistentes de IA para programar, qué les delegaste y qué corregiste.

## Reglas

- Stack, modelo y asistentes de IA: los que prefieras.
- Te enviamos una clave de API. Si usas otro proveedor, corre por tu cuenta.
- No publiques este material.

## Cómo lo evaluamos

Nos importa que funcione de punta a punta, que sepas cuán bien funciona y cómo lo sabes, qué pasa cuando el modelo se equivoca, y qué decidiste no hacer. Medimos tus predicciones contra etiquetas que no tienes.

Después de la entrega hay una sesión de 45 minutos: demo, preguntas sobre tus decisiones y un cambio pequeño en vivo sobre tu código.
