# Changelog · Feria Andina

Todos los cambios relevantes de este proyecto se documentan siguiendo [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [Versionado Semántico (SemVer)](https://semver.org/lang/es/), con commits bajo [Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/).

---

## [1.1.0] - 2026-12-18 · Catálogo Redux, Calidad Pre-Deploy y Automatización CI

### Agregado (`Added`)
- **Catálogo paginado (`GET /productos`) y Redux Toolkit (`web/src/`):** endpoint paginado de a 20 filtrado obligatoriamente por `cooperativaId` con SQL parametrizado, slice `catalogo` con `createAsyncThunk`, hooks tipados (`useAppDispatch`, `useAppSelector`) y componentes `Catalogo` y `TarjetaProducto` con CSS Modules.
- **Protección contra fuerza bruta en login (`OWASP A07:2025`):** middleware `crearLimitadorLogin` en `server/middlewares/rateLimitLogin.ts` que devuelve `429 DEMASIADOS_INTENTOS` y header `Retry-After` tras 5 intentos fallidos consecutivos.
- **Pruebas de casos borde, cobertura y seguridad:** `tests/unit/casosBordeM4.test.ts`, `tests/integration/pedidosM4.test.ts`, `tests/integration/seguridadM4.test.ts` y soporte de cobertura con `@vitest/coverage-v8` (**44/44 tests en 10 archivos**).
- **Automatizaciones reutilizables:** scripts `npm run check` (`lint + test + build`) y `npm run test:coverage` en `package.json`, y comando personalizado de IA `/describir-pr` en `.agents/commands/describir-pr.md`.
- **Bitácoras de módulos 3, 4 y 5:** `docs/bitacora-m3.md`, `docs/bitacora-m4.md` y `docs/bitacora-m5.md`.

### Cambiado (`Changed`)
- **Refactors de mantenibilidad en API:** extracción del wrapper `envolverAsync` en `server/middlewares/autenticacion.ts` (eliminando `try/catch` repetidos en 11 rutas) y de `validarConsultaCatalogoPaginado` en `server/validaciones/esquemas.ts`.
- **Pipeline de CI endurecido (`.github/workflows/ci.yml`):** permisos mínimos (`permissions: contents: read`), instalación reproducible con `npm ci` y verificación explícita de versiones de acciones (`actions/checkout@v4`, `actions/setup-node@v4`).
- **Documentación sincronizada:** `README.md` verificado en clon limpio y `docs/openapi.yaml` actualizado a `1.1.0` incorporando `429` + `Retry-After` en `POST /api/auth/login`.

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
