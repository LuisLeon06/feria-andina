# Changelog · Feria Andina

Todos los cambios relevantes de este proyecto se documentan en este archivo siguiendo [Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/).

---

## [1.0.0] - 2026-12-04 · Entrega Final MVP Alkemy

### Agregado (`Added`)
- **Backend Express + PostgreSQL (`server/`):** servidor API REST completo con consultas SQL parametrizadas, transacciones `BEGIN/COMMIT/ROLLBACK` y compatibilidad automática con `postgresql` real y `pg-mem` en pruebas herméticas.
- **RF1 · Autenticación y Roles:** login (`POST /api/auth/login`) y perfil (`GET /api/auth/perfil`), contraseñas hasheadas con `crypto.scryptSync` + sal aleatoria, verificación constante con `timingSafeEqual` y tokens firmados con HMAC-SHA256 diferenciando roles `cooperativa` y `comprador`.
- **RF2 · Gestión Completa de Productos:** alta (`POST /api/productos`), consulta con filtros (`GET /api/productos`), edición de datos/precio/stock (`PUT /api/productos/:id`) y baja lógica (`DELETE /api/productos/:id`) preservando integridad histórica.
- **RF3 · Confirmación Real de Pedidos:** `POST /api/pedidos` con descuento transaccional de stock, regla estricta de una sola cooperativa por pedido (`422`) y manejo explícito de falta de stock (`409 STOCK_INSUFICIENTE`).
- **RF4 · Secuencia Estricta de Estados:** `PATCH /api/pedidos/:id/estado` aplicando únicamente `recibido → preparado → entregado` y bloqueando saltos o retrocesos (`409`) y accesos cruzados entre cooperativas (`403`).
- **RF5 · Panel de Ventas Real:** `GET /api/ventas/resumen` y vista interactiva con ventas agregadas por producto y por mes calculadas desde la base de datos exclusivamente para la cooperativa autenticada.
- **Suite de Pruebas (`tests/`):** pruebas unitarias, de reglas de negocio, de integración de API con Supertest y de componentes React con Testing Library sobre Vitest.
- **CI/CD (`.github/workflows/ci.yml`):** pipeline de GitHub Actions para `main` y Pull Requests con contenedor `postgres:16-alpine`, `npm ci`, `npm run lint`, `npm test` y `npm run build`.
- **Documentación, Biblioteca de Skills y Entrega:** `README.md` completo, `docs/openapi.yaml`, `docs/plan.md`, `docs/bitacora.md`, `docs/impacto.md`, `docs/cheatsheet.md`, seis skills reutilizables en `.agents/skills/` e informe `docs/entrega/ENTREGA_FINAL_FERIA_ANDINA.pdf`.

### Corregido (`Fixed`)
- Resuelto conflicto `ERESOLVE` en `package.json` actualizando `esbuild` de `^0.25.0` a `^0.27.2` para permitir instalaciones limpias con `npm ci` y `npm install`.
- Impedida en `carritoStore.tsx` la mezcla de productos de distintas cooperativas dentro del mismo carrito, incorporando alerta inmediata al usuario.
- Reemplazado `__dirname` por `fileURLToPath(import.meta.url)` en `vite.config.ts` para compatibilidad limpia con módulos ESM.
- Incorporado menú de navegación móvil desplegable y contenedores adaptables en tablas y formularios para celular, tablet y escritorio.

---

## [0.2.0] - 2026-11-27 · Diseño de Modelo de Datos y Contrato API REST

### Agregado (`Added`)
- Relevamiento de reglas de negocio a partir del Brief de Rosa (*Cooperativa Manos de la Quebrada*).
- Diseño inicial de esquema relacional PostgreSQL y contrato de endpoints REST con registro de revisión de prompts (`cadena.md`).
- Habilitación de `"strict": true` en `tsconfig.json`.

### Corregido (`Fixed`)
- Alineación del contrato de creación de pedidos hacia la ruta plana `POST /pedidos` con `cooperativaId` en el cuerpo.

---

## [0.1.0] - 2026-11-25 · Prototipo Inicial de Catálogo y Carrito

### Agregado (`Added`)
- Interfaz inicial en React 19 + TypeScript + Tailwind CSS v4 con catálogo de productos cooperativos, recursos gráficos propios, filtro por categoría y estado de carrito en memoria.
