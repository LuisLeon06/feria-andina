# Feria Andina · Instrucciones para Agentes de IA (`AGENTS.md`)

## Stack del Proyecto
- **Frontend:** React 19 + TypeScript + Tailwind CSS v4 + Vite (`src/` y utilidades modulares en `web/src/`)
- **Backend:** Node.js + Express + PostgreSQL (`server/`, con driver `pg` y motor compatible `pg-mem` para pruebas locales herméticas; documentación de API en `api/` y `docs/openapi.yaml`)
- **Testing:** Vitest + Testing Library + Supertest (`tests/` y `web/src/**/*.test.ts`)

## Comandos del Proyecto (`package.json`)
- `npm install` — instalar dependencias.
- `npm run dev` — levantar API Express (`3001`) y frontend Vite (`3000`).
- `npm run lint` — verificación estricta de tipos (`tsc --noEmit`).
- `npm test` — ejecutar toda la suite de tests (`vitest run`).
- `npm run build` — compilar bundle de producción (`vite build`).

## Convenciones Obligatorias
1. **TypeScript estricto:** `"strict": true` y `"noImplicitAny": true`. Prohibido usar `any`.
2. **Nombres del dominio en español:** entidades, columnas, rutas, DTOs, funciones y mensajes de negocio en español (`cooperativas`, `productos`, `pedidos`, `items_pedido`, `recibido`, `preparado`, `entregado`, `calcularTotal`).
3. **Commits con Conventional Commits:** commits chicos y claros (`feat:`, `fix:`, `docs:`, `test:`, `ci:`, `refactor:`, `chore:`).

## Invariantes de Dominio y Seguridad
- **Separación estricta entre cooperativas:** el `cooperativaId` se toma exclusivamente del token autenticado del servidor (`req.usuario.cooperativaId`), nunca del cliente.
- **Un pedido pertenece a una sola cooperativa:** ni el carrito ni `POST /api/pedidos` pueden mezclar cooperativas.
- **Control transaccional de stock:** `POST /api/pedidos` descuenta stock dentro de una transacción SQL y responde `409 STOCK_INSUFICIENTE` si falta disponibilidad.
- **Secuencia estricta de estados:** únicamente `recibido → preparado → entregado` (`409 TRANSICION_ESTADO_INVALIDA` ante saltos o retrocesos).
- **Contraseñas y secretos:** contraseñas hasheadas con `scrypt` + sal aleatoria y `timingSafeEqual`; consultas SQL siempre parametrizadas (`$1, $2, ...`).

## Qué NO debe hacer la IA
- No agregar dependencias nuevas sin autorización previa.
- No leer, modificar, exponer ni subir archivos `.env` reales ni credenciales al repositorio.
- No desactivar ni borrar tests para forzar un resultado en verde.
- No inventar pasarelas de pago ni módulos de envío postal (fuera del alcance del MVP).
