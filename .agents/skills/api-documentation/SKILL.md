---
name: api-documentation
description: Mantenimiento sincronizado de la especificación OpenAPI 3.0 (docs/openapi.yaml) con los endpoints reales implementados en Express.
---

# Skill: `api-documentation`

## Nombre
`api-documentation` — Documentación Realista de Contratos OpenAPI 3.0

## Descripción
Garantiza que `docs/openapi.yaml` refleje con exactitud únicamente las rutas, esquemas de petición, cabeceras `BearerAuth`, respuestas y códigos de error realmente implementados en `server/app.ts`.

## Cuándo utilizarla
- Cada vez que se crea, modifica o elimina una ruta en `server/app.ts` o cambia un DTO en `server/types.ts`.

## Instrucciones
1. Auditar primero `server/app.ts` y `server/validaciones/esquemas.ts` antes de editar `docs/openapi.yaml`.
2. Prohibido documentar rutas deseadas o futuras que no existan en el código (como pagos o envíos).
3. Documentar el esquema común de error `{ error, mensaje, detalles }` y los códigos reales (`400`, `401`, `403`, `404`, `409`, `422`, `500`).
4. Indicar explícitamente `security: [{ bearerAuth: [] }]` en todos los endpoints protegidos e indicar en `description` qué rol requiere cada operación.

## Ejemplo de uso
> **Prompt:** "Con la skill `api-documentation`, revisá `server/app.ts` y actualizá `docs/openapi.yaml` verificando que todos los códigos de error de `PATCH /api/pedidos/{id}/estado` coincidan con la implementación."
