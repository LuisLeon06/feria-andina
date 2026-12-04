---
name: backend-endpoints
description: Creación de rutas, validadores y servicios Express con autenticación por roles y aislamiento multi-cooperativa.
---

# Skill: `backend-endpoints`

## Nombre
`backend-endpoints` — Diseño e Implementación de Endpoints Express Seguros

## Descripción
Define el flujo obligatorio para exponer nuevos endpoints REST en `server/app.ts`, validarlos en `server/validaciones/esquemas.ts` y ejecutar la lógica de dominio en `server/servicios/tiendaServicio.ts`.

## Cuándo utilizarla
- Al agregar o modificar endpoints bajo `/api/*`.
- Al implementar reglas de negocio que dependan del rol (`cooperativa` vs `comprador`) o pertenencia a una cooperativa.

## Instrucciones
1. Proteger la ruta con `exigirAutenticacion` y `exigirRol(...)` cuando no sea pública.
2. Validar `req.params`, `req.query` y `req.body` usando funciones puras en `server/validaciones/esquemas.ts` antes de invocar al servicio.
3. Nunca aceptar `cooperativaId` desde el cliente en operaciones de rol `cooperativa`: tomar siempre `req.usuario.cooperativaId`.
4. Verificar propiedad del recurso antes de `UPDATE` o `DELETE`; si pertenece a otra cooperativa, lanzar `ErrorHttpDominio(403, 'ACCESO_DENEGADO_COOPERATIVA', ...)`.
5. Respetar códigos HTTP semánticos: `200` lectura/edición, `201` creación, `400` validación sintáctica, `401` sin sesión, `403` sin permisos, `404` inexistente, `409` conflicto de estado/stock, `422` regla semántica entre cooperativas.

## Ejemplo de uso
> **Prompt:** "Aplicá la skill `backend-endpoints` para crear un endpoint `GET /api/pedidos/:id` que devuelva el detalle de un pedido únicamente si pertenece a la cooperativa autenticada o al comprador que lo creó."
