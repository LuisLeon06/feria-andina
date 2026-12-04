---
name: code-review
description: Lista de verificación de seguridad, aislamiento multi-cooperativa y calidad TypeScript antes de confirmar cambios.
---

# Skill: `code-review`

## Nombre
`code-review` — Auditoría de Seguridad, Dominio y Tipado Estricto

## Descripción
Guía la revisión crítica de cambios generados por IA o por desarrolladores antes de integrarlos en `main`, verificando las reglas de `AGENTS.md` y los riesgos típicos de aplicaciones multi-cooperativa.

## Cuándo utilizarla
- Antes de hacer commit o aprobar un Pull Request.
- Después de generar código con IA para endpoints de pedidos, stock o ventas.

## Instrucciones
1. **Cero `any`:** buscar ocurrencias de `: any` o `as any` y ejecutar `npm run lint`.
2. **Aislamiento de cooperativas:** confirmar que ningún endpoint confíe en un `cooperativaId` enviado por un usuario con rol `cooperativa`, y que exista verificación de pertenencia (`403`) antes de editar/borrar productos o cambiar estados de pedidos.
3. **SQL seguro:** verificar que todas las consultas usen parámetros `$1, $2` y transacciones cuando haya múltiples escrituras.
4. **Secretos y contraseñas:** comprobar con `git status` que no se incluyan archivos `.env` y que las contraseñas pasen siempre por `hashearPassword`.
5. **Validación empírica:** correr `npm test` y `npm run build` y comprobar su salida real.

## Ejemplo de uso
> **Prompt:** "Ejecutá una revisión completa con la skill `code-review` sobre `server/servicios/tiendaServicio.ts` buscando posibles fugas de datos entre cooperativas o condiciones de carrera en el stock."
