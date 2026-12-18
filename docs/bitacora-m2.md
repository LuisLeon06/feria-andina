# Bitácora M2 · Diseño de la API de pedidos

## Herramienta usada
**Antigravity** (bajo las reglas de [`AGENTS.md`](../AGENTS.md) y las skills de [`.agents/skills/`](../.agents/skills/)).

---

## Cadena de prompts

### Paso 1 · Modelo de datos
- **Prompt:**
  > Basándote en el Brief de Rosa (`docs/historico-clase-2/brief-rosa.md`), `AGENTS.md` y los 5 requerimientos del MVP (roles cooperativa/comprador, catálogo con stock, pedidos de una sola cooperativa, estados `recibido → preparado → entregado` y ventas), diseñá el modelo de datos relacional en PostgreSQL con `cooperativas`, `usuarios`, `productos`, `pedidos` e `items_pedido`, indicando claves foráneas y restricciones `CHECK`. No incluyas pagos ni envíos.
- **Qué revisé:**
  Verifiqué que cada pedido perteneciera a una única cooperativa (`cooperativa_id NOT NULL`), que `stock_disponible` no pudiera quedar negativo, que `items_pedido` congelara `precio_unitario` histórico y que `usuarios` no guardara contraseñas en texto plano.
- **Qué corregí y por qué:**
  En la primera iteración de clase el modelo solo contemplaba 2 estados (`pendiente`, `preparado`) y no tenía tabla `usuarios`. Lo corregí para incluir `usuarios` con `password_hash` y `rol`, y actualicé el `CHECK` de `pedidos.estado` a `('recibido', 'preparado', 'entregado')` para cumplir RF1 y RF4 desde la base de datos.

### Paso 2 · Contrato de endpoints
- **Prompt:**
  > Tomando como base exacta el modelo de datos aprobado en el Paso 1 (`cooperativas`, `usuarios`, `productos`, `pedidos`, `items_pedido`), definí el contrato REST de la API de pedidos (`POST /api/pedidos`, `GET /api/pedidos`, `PATCH /api/pedidos/:id/estado`): método, ruta, cabeceras de autenticación, body JSON, respuestas exitosas y códigos de error en español.
- **Qué revisé:**
  Revisé que las rutas fueran simples, coherentes entre sí, que el contrato cubriera el 100% del flujo del MVP sin sobre-alcance y que los códigos HTTP diferenciaran formato inválido (`400`), permisos (`403`), falta de stock (`409`) y mezcla de cooperativas (`422`).
- **Qué corregí y por qué:**
  En una primera versión la IA había anidado la ruta como `POST /api/cooperativas/:cooperativaId/pedidos`. Lo corregí a la ruta plana **`POST /api/pedidos`** recibiendo `cooperativaId` en el body, y definí que `GET /api/pedidos` filtre automáticamente según el usuario autenticado para evitar fugas entre cooperativas.

### Paso 3 · Estructura en Express
- **Prompt:**
  > Usando el modelo aprobado del Paso 1 y el contrato aprobado del Paso 2, proponé la estructura de carpetas y archivos en Express + TypeScript estricto (`server/`) separando rutas, middlewares de autenticación/roles, validaciones puras, servicios con SQL parametrizado y conexión a PostgreSQL, respetando `AGENTS.md`.
- **Qué revisé:**
  Comprobé que la separación de responsabilidades fuera simple de navegar, que permitiera testear los validadores sin levantar la base de datos (`tests/unit/reglasNegocio.test.ts`) y que `crearApp(pool)` en `server/app.ts` pudiera montarse directamente en Supertest (`tests/integration/api.test.ts`).
- **Qué corregí y por qué:**
  Pedí extraer la máquina de estados (`esTransicionEstadoValida`) y todos los validadores de entrada a funciones puras en `server/validaciones/esquemas.ts` en lugar de mezclar `if` de validación dentro de los controladores o del servicio SQL.

### Paso 4 · Validaciones y errores
- **Prompt:**
  > Tomando el contrato del Paso 2 y la estructura de `server/` aprobada en el Paso 3, armá la matriz completa de validaciones por endpoint indicando exactamente qué se valida, qué código HTTP corresponde y qué código de error en español devuelve `ErrorHttpDominio`, asegurando atomicidad en el stock.
- **Qué revisé:**
  Auditamos cada combinación de fallo posible: falta de token (`401`), rol equivocado (`403`), acceso cruzado entre cooperativas (`403`), stock insuficiente con varios ítems en el mismo pedido (`409` con rollback), producto de otra cooperativa (`422`) y saltos/retrocesos de estado (`409`).
- **Qué corregí y por qué:**
  Corregí que los errores de stock devolvieran `409 Conflict` (`STOCK_INSUFICIENTE`) con el array `detalles` indicando cuánto pidió el comprador y cuánto queda realmente disponible, en vez de un `400 Bad Request` genérico, porque el payload es válido pero choca con el estado actual del inventario.

---

## Una decisión que tomó el equipo (y no la IA)

Decidimos **dos reglas críticas de seguridad y simplicidad** que la IA no habría garantizado sola sin nuestra directiva explícita:
1. **Nunca confiar en un `cooperativaId` enviado por el cliente en operaciones de cooperativa:** aunque el cliente mande otro ID en el body o intente editar/cambiar estado de un recurso ajeno, el servidor toma `cooperativaId` exclusivamente del token HMAC verificado y bloquea cualquier cruce con `403 ACCESO_DENEGADO_COOPERATIVA`.
2. **Resolver hash de contraseñas y firma de tokens con `node:crypto` nativo (`scrypt` + `timingSafeEqual` + HMAC-SHA256)** en lugar de instalar múltiples dependencias externas de autenticación, manteniendo el proyecto auditable y respetando la regla de no sumar librerías sin necesidad.

---

## Qué skill usaría más y por qué

La skill que más usaría en el día a día es **`debug-error`** (`.agents/skills/debug-error/SKILL.md`), seguida de **`nuevo-endpoint`**.
- **`debug-error`** obliga a trabajar con disciplina ingenieril: parte del error real (stack trace o test fallido), exige explicar la causa raíz exacta antes de tocar código y prohíbe cerrar el fix sin un test de regresión que compruebe que el fallo no vuelve a aparecer. En este proyecto demostró ser la más valiosa al atrapar y corregir el bug de inferencia SQL en `POST /api/pedidos` y el fallo multiplataforma de GitHub Actions.
