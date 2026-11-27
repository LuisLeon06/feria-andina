# Feria Andina · Instrucciones para agentes de IA

## Stack
- **Front:** React + TypeScript + Redux Toolkit (`/web`)
- **Back:** Node + Express + PostgreSQL (`/api`)

## Convenciones
- **TypeScript estricto:** no usar `any`.
- **Nombres del dominio en español:** tablas, columnas, tipos, variables, endpoints y mensajes de error de negocio en español (`cooperativas`, `productos`, `pedidos`, `items_pedido`, etc.).
- **Commits con Conventional Commits:** `feat:`, `fix:`, `docs:`, `refactor:`, `chore:`.

## Reglas de negocio (Brief de Rosa)
1. Cada cooperativa gestiona su propio catálogo y sus propios pedidos de manera independiente.
2. Cada producto tiene precio y cantidad disponible (`stock_disponible >= 0`).
3. Si alguien pide más cantidad de la disponible, debe rechazarse e informarse en el momento.
4. **Cada pedido pertenece a una sola cooperativa** (no se mezclan productos de distintas cooperativas en un mismo pedido).
5. La cooperativa necesita listar los pedidos recibidos y marcarlos como `preparado`.
6. **Fuera de alcance:** no incluir pagos ni envíos en el modelo ni en la API.

## No hacer
- No agregar dependencias nuevas sin avisar.
- No leer ni modificar archivos `.env`.
