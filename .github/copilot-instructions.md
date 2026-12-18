# Instrucciones de GitHub Copilot · Feria Andina

Este archivo está alineado con [`AGENTS.md`](../AGENTS.md) para que GitHub Copilot y cualquier otro asistente trabajen bajo exactamente las mismas reglas en todo el proyecto.

## Stack
- **Frontend:** React 19 + TypeScript (modo estricto) + Tailwind CSS v4 + Vite (`src/`, `web/src/`).
- **Backend:** Node.js + Express + PostgreSQL (`server/`, con `pg` y `pg-mem` para tests locales).
- **Testing:** Vitest + React Testing Library + Supertest (`tests/`, `web/src/**/*.test.ts`).

## Comandos
- Instalar dependencias: `npm install`
- Desarrollo local (API + Web): `npm run dev`
- Chequeo de tipos (lint): `npm run lint`
- Ejecutar tests: `npm test`
- Build de producción: `npm run build`

## Convenciones
- **TypeScript estricto:** respetar `"strict": true` y `"noImplicitAny": true`; nunca usar `any`.
- **Dominio en español:** nombrar archivos, tipos, variables, funciones, endpoints y mensajes de error en español (`cooperativas`, `productos`, `pedidos`, `items_pedido`, `recibido`, `preparado`, `entregado`).
- **Commits claros y chicos:** seguir Conventional Commits (`feat:`, `fix:`, `test:`, `docs:`, `refactor:`, `ci:`, `chore:`).
- **Seguridad y negocio:**
  - Tomar `cooperativaId` siempre del token verificado en el servidor (`req.usuario.cooperativaId`).
  - Usar siempre consultas SQL parametrizadas (`$1, $2, ...`) y transacciones al descontar stock (`409 STOCK_INSUFICIENTE`).
  - Respetar la secuencia estricta `recibido → preparado → entregado`.
  - Validar casos borde en funciones de negocio y cubrirlos con tests en Vitest.

## Qué NO hacer
- No agregar dependencias nuevas sin consultar antes.
- No leer, editar ni commitear archivos `.env` ni credenciales.
- No eliminar ni omitir tests (`skip`) para que pasen las pruebas.
- No implementar pagos electrónicos ni envíos postales (fuera de alcance del MVP).
