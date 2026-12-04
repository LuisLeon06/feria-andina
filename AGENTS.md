# Feria Andina · Instrucciones para Agentes de IA (`AGENTS.md`)

## Stack del Proyecto
- **Frontend:** React 19 + TypeScript + Tailwind CSS v4 + Vite (`src/`)
- **Backend:** Node.js + Express + PostgreSQL (`server/`, con driver `pg` y motor compatible `pg-mem` para pruebas locales herméticas)
- **Testing:** Vitest + Testing Library + Supertest (`tests/`)

## Convenciones Obligatorias
1. **TypeScript estricto:** `"strict": true` y `"noImplicitAny": true`. Prohibido usar `any`.
2. **Nombres del dominio en español:** entidades, columnas, rutas, DTOs, variables y mensajes de negocio en español (`cooperativas`, `productos`, `pedidos`, `items_pedido`, `recibido`, `preparado`, `entregado`).
3. **Commits con Conventional Commits:** `feat:`, `fix:`, `docs:`, `test:`, `ci:`, `refactor:`, `chore:`.

## Invariantes de Dominio y Seguridad
- **Separación estricta entre cooperativas:** el `cooperativaId` para crear/editar/eliminar productos, cambiar estados de pedidos o consultar el panel de ventas se toma **exclusivamente** del token autenticado del servidor (`req.usuario.cooperativaId`), nunca del cuerpo enviado por el cliente.
- **Un pedido pertenece a una sola cooperativa:** ni el carrito ni `POST /api/pedidos` pueden mezclar productos de distintas cooperativas.
- **Control transaccional de stock:** `POST /api/pedidos` descuenta stock dentro de una transacción SQL y devuelve `409 STOCK_INSUFICIENTE` si la cantidad solicitada supera `stock_disponible`.
- **Secuencia estricta de estados:** únicamente `recibido → preparado → entregado`. Cualquier salto o retroceso responde `409 TRANSICION_ESTADO_INVALIDA`.
- **Contraseñas y secretos:** contraseñas siempre hasheadas con `scrypt` + sal aleatoria y comparadas con `timingSafeEqual`. Prohibido guardar contraseñas en texto plano o leer/versionar archivos `.env`.
- **Consultas SQL parametrizadas:** usar siempre placeholders `$1, $2, ...`; jamás concatenar entradas del usuario en strings SQL.

## No Hacer
- No agregar dependencias nuevas sin autorización previa.
- No leer, exponer ni subir archivos `.env` reales al repositorio.
- No inventar pasarelas de pago ni módulos de envío postal (fuera del alcance del MVP).
