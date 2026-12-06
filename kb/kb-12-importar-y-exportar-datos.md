# Importar y exportar datos

Última actualización: 2026-02-18 · Audiencia: soporte nivel 1

## Importar clientes

Configuración > Datos > Importar. Acepta CSV y XLSX, hasta 5.000 filas por archivo. Columnas obligatorias: `nombre` y `telefono` (con código de país). Opcionales: `correo`, `fecha_nacimiento`, `notas`.

Si un teléfono ya existe, el cliente se actualiza en lugar de duplicarse.

Problemas frecuentes:

- **Nombres con símbolos raros en lugar de tildes:** el archivo no está en UTF-8. Guardarlo como «CSV UTF-8» y volver a importarlo; los clientes se corrigen porque coinciden por teléfono.
- **Filas rechazadas:** teléfono sin código de país o fecha en un formato distinto de AAAA-MM-DD.

## Importar citas

Las citas históricas no se pueden importar por archivo. La migración asistida del historial desde otro sistema existe solo para el plan Clínica y la coordina el equipo de Onboarding: escalar con el nombre del sistema de origen y el volumen aproximado.

## Exportar

Configuración > Datos > Exportar. Clientes, citas y pagos, en CSV (se abre con Excel). Solo el propietario y los administradores. El enlace de descarga llega por correo y vale 24 horas.

## Solicitudes de privacidad

Cuando una persona, sea cliente de Cronela o paciente de un negocio que usa Cronela, pide acceder a sus datos personales, recibir una copia, corregirlos, eliminarlos o que dejen de usarse, nivel 1 no lo resuelve ni confirma qué datos existen. Se escala al equipo de Privacidad (privacidad@cronela.example).

La exportación de datos del negocio descrita arriba no es una solicitud de privacidad.
