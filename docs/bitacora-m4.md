# Bitácora M4 · Calidad antes del deploy

## Tests

- **Regla elegida:** Validación de **pedidos, stock y secuencia de estados** (`server/validaciones/esquemas.ts`: `validarEntradaPedido`, `validarEntradaProducto`, `esTransicionEstadoValida`, `validarEntradaCambioEstado`) + límites de descuento en `web/src/carrito/calcularTotal.ts`, junto con integración de `POST /api/pedidos` sobre base en memoria (`pg-mem`).
- **Casos borde de la IA (✅ validados / ❌ descartados):**
  - ✅ **Límite inferior de producto (`precio = 0`, `stockDisponible = 0`) y límites de longitud de nombre (`2` y `150` caracteres válidos vs `1` y `151` inválidos):** validado en `tests/unit/casosBordeM4.test.ts`; también se rechazaron `stockDisponible = 1.5` (decimal) y `precio = Infinity`.
  - ✅ **Límite de cantidad y estructura en pedido (`cantidad = 1` válido vs `0`, `-5`, `2.5`, cuerpo `null`, `[]` o ítem no objeto):** validado en `tests/unit/casosBordeM4.test.ts`.
  - ✅ **Límite exacto de stock en `POST /api/pedidos`:** pedir exactamente el total de unidades disponibles devuelve `201` y deja el stock en `0`; un pedido inmediato por `1` unidad más responde `409 STOCK_INSUFICIENTE`, y pedir `stock + 1` revierte la transacción intacta (`tests/integration/pedidosM4.test.ts`, junto con `400 PEDIDO_INVALIDO` para pedido vacío o cantidad `0`).
  - ✅ **Límites de estados (`"  preparado  "` con espacios, `entregado -> entregado` inválido, payload sin `estado` o numérico):** validado en `tests/unit/casosBordeM4.test.ts`.
  - ✅ **Límites exactos de descuento (`0` y `1` válidos vs `-0.01` y `1.01` inválidos) en `calcularTotal`:** validado en `tests/unit/casosBordeM4.test.ts`.
  - ❌ **Descartado — Conversión multimoneda (USD/EUR) y recargos por cuotas:** no aplica al MVP de Feria Andina (precios únicamente en ARS y sin pasarela de pago según el brief de Rosa Vilte).
  - ❌ **Descartado — Cupones promocionales acumulables:** fuera del alcance del MVP.
- **Qué mostró la cobertura (`npx vitest run --coverage` con `@vitest/coverage-v8`):**
  - Antes de sumar los tests del Módulo 4 (35 tests): `server/validaciones/esquemas.ts` estaba en **76,39% Stmts / 63,63% Branch**, `server/app.ts` en **89,60% Stmts**, `server/middlewares/autenticacion.ts` en **57,69% Stmts** (no se probaban rutas sin token ni token inválido en integración), y `All files` en **30,65% Stmts**.
  - Después de los tests y refactors del Módulo 4 (10 archivos, **44/44 tests en verde**): `server/app.ts` subió a **97,00% Stmts (91,30% Branch)**, `server/validaciones/esquemas.ts` a **93,54% Stmts (86,66% Branch)**, `server/middlewares/autenticacion.ts` a **81,92% Stmts**, y el nuevo `server/middlewares/rateLimitLogin.ts` alcanzó **94,44% Stmts**.
  - **Qué sigue sin cubrir (lectura honesta):** `src/App.tsx`, `src/components/ModalLogin.tsx`, `PanelCarrito.tsx`, `PanelCooperativa.tsx`, `src/services/api.ts` y `scripts/dev.mjs` están en **0%** porque las pruebas automatizadas del MVP priorizaron reglas de negocio, API REST y componentes del catálogo; cubrir esas pantallas completas con tests E2E queda registrado como deuda técnica (`HU-13`).

## Refactors

Diagnóstico de **3 code smells** identificados con IA en `server/app.ts` (antes de modificar código):
1. **Bloques `try / catch (error) { next(error); }` duplicados** en 11 handlers asíncronos de `server/app.ts`.
2. **Validación manual inline duplicada** de `cooperativaId` y `pagina` dentro de `GET /productos` en `server/app.ts`, en lugar de delegarla a `server/validaciones/esquemas.ts` como el resto de los endpoints.
3. **Función larga (`crearApp`)** que concentra configuración de middlewares, headers de seguridad y las 12 rutas (registrado para futura modularización por routers en `server/routes/`).

Se aplicaron **2 refactors en commits separados**, manteniendo todos los tests en verde y sin alterar el comportamiento observable:

| Smell | Archivo | Commit |
|---|---|---|
| Duplicación de `try / catch (error) { next(error); }` en 11 handlers async | `server/middlewares/autenticacion.ts`, `server/app.ts` | [`3ae3a4b`](https://github.com/LuisLeon06/feria-andina/commit/3ae3a4b) (`refactor(api): extraer envolverAsync para eliminar try/catch repetidos en app.ts`) |
| Validación manual inline de query params en `GET /productos` | `server/validaciones/esquemas.ts`, `server/app.ts` | [`3fa5a19`](https://github.com/LuisLeon06/feria-andina/commit/3fa5a19) (`refactor(api): extraer validarConsultaCatalogoPaginado a validaciones/esquemas`) |

## Code review (PR: https://github.com/LuisLeon06/feria-andina/compare/3db3db7...feat/m1-copilot)

Revisión de la rama del Módulo 1 `feat/m1-copilot` (commit [`7dd10b9`](https://github.com/LuisLeon06/feria-andina/commit/7dd10b9): `web/src/carrito/calcularTotal.ts` y `web/src/carrito/calcularTotal.test.ts`):

| Comentario de la IA | Veredicto | Motivo |
|---|---|---|
| `calcularTotal` no valida que `descuento` esté entre `0` y `1`, por lo que `descuento: 1.5` produce totales negativos o `descuento: -0.2` aplica un recargo silencioso. | 🟢 correcto | Es un bug real de borde: el contrato dice que `descuento` va de `0` a `1`, y la versión de `feat/m1-copilot` solo hacía `const descuento = item.descuento ?? 0` sin validar rango. |
| El redondeo mediante `total.toString().split('e')` y rearmado de string con notación científica es poco legible y frágil frente a `Math.round((total + Number.EPSILON) * 100) / 100`. | 🟡 discutible | Aunque es menos legible para quien mantiene el código, el truco con exponente evita ciertos errores de coma flotante en casos como `1.005`; es un trade-off de legibilidad vs precisión binaria, no un bug inmediato para precios enteros en ARS. |
| Deberías reemplazar el bucle `for (const item of items)` por `Array.prototype.reduce` y mover el tipo `ItemCarrito` a un archivo `types.ts` separado para mejorar el rendimiento. | 🔴 incorrecto | `for..of` es igual o más rápido que `.reduce`, permite leer el `throw` de validación de forma más clara y `ItemCarrito` solo se usa en ese módulo; crear un archivo aparte solo agrega indirección innecesaria. |

- **Mi observación (que la IA no hizo):** Al inspeccionar el diff real de `7dd10b9`, ambos archivos (`web/src/carrito/calcularTotal.ts` y `web/src/carrito/calcularTotal.test.ts`) se guardaron con marca **BOM UTF-8 (`\uFEFF`)** al inicio de la línea 1 (artefacto típico de PowerShell 5.1 en Windows). Aunque TypeScript lo tolera, ensucia diffs y puede romper linters o herramientas POSIX en CI; conviene guardar siempre en UTF-8 sin BOM.

## Seguridad

- **npm audit:**
  - `npm audit --omit=dev`: **1 vulnerabilidad `low`** en `esbuild` (`0.27.3 - 0.28.0`, `GHSA-g7r4-m6w7-qqqr`: lectura arbitraria de archivos en dev server en Windows; no afecta al bundle de producción).
  - `npm audit` (incluyendo `devDependencies`): **4 vulnerabilidades** (1 low en `esbuild`, 1 moderate en `@vitest/mocker` y 2 critical en `tinypool`, estas últimas dentro de `vitest@3.2.7` y cuyo fix automático requiere `vitest@5.1.2` con breaking changes; 0 vulnerabilidades en dependencias de runtime de Express, PostgreSQL o React).
  - **Revisión de secretos e historial de Git:** `git ls-files | Select-String "\.env"` confirma que solo está trackeado `.env.example`, y la búsqueda en todo el historial (`git log --all -S "ghp_"` / `"github_pat_"`) arrojó **0 secretos** expuestos.
  - **Revisión OWASP Top 10:2025:** Control de acceso (`A01:2025 Broken Access Control`) verificado en todos los endpoints (aislamiento por `req.usuario.cooperativaId`, `401` sin token/token inválido, `403` por rol o cooperativa ajena); consultas SQL 100% parametrizadas (`A05:2025 Injection`). Se detectó ausencia de límite de intentos en `POST /api/auth/login` (`A07:2025 Authentication Failures`).
- **Vulnerabilidad corregida:** Fuerza bruta sin límite de intentos en `POST /api/auth/login` (**categoría OWASP: `A07:2025 Authentication Failures`**). Se implementó el middleware `crearLimitadorLogin` en `server/middlewares/rateLimitLogin.ts` (commit [`28d3360`](https://github.com/LuisLeon06/feria-andina/commit/28d3360)) que bloquea con `HTTP 429 DEMASIADOS_INTENTOS` y encabezado `Retry-After` tras 5 intentos fallidos consecutivos por combinación `IP + email` en una ventana de 15 minutos, limpiando el contador al autenticarse correctamente.
- **Test que lo demuestra:** `tests/integration/seguridadM4.test.ts` (`A07:2025 — bloquea con 429 DEMASIADOS_INTENTOS tras 5 intentos fallidos de login consecutivos`):
  - **Antes del fix (ROJO):** falló con `AssertionError: expected 200 to be 429` porque tras 5 contraseñas incorrectas el 6º intento siguió pudiendo iniciar sesión sin bloqueo.
  - **Después del fix (VERDE):** pasó con `429 DEMASIADOS_INTENTOS` y header `Retry-After` presente, junto con la suite completa de 44/44 tests en verde.
