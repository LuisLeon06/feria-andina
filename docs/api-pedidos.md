# Diseño de la API de Pedidos · Feria Andina (`docs/api-pedidos.md`)

Especificación completa diseñada mediante una **cadena incremental de 4 prompts** (registrada en [`docs/bitacora-m2.md`](./bitacora-m2.md)) respetando el Brief de Rosa (*Cooperativa Manos de la Quebrada*), los 5 requerimientos del MVP y las reglas de [`AGENTS.md`](../AGENTS.md).

> **Alcance del MVP:** gestión de cooperativas, productos con stock, pedidos de una sola cooperativa, secuencia estricta de estados (`recibido → preparado → entregado`) y panel de ventas. **Fuera de alcance:** pasarelas de pago y logística de envíos.

---

## Paso 1 · Modelo de Datos (PostgreSQL)

```mermaid
erDiagram
    COOPERATIVAS ||--o{ USUARIOS : "agrupa"
    COOPERATIVAS ||--o{ PRODUCTOS : "publica"
    COOPERATIVAS ||--o{ PEDIDOS : "recibe"
    USUARIOS ||--o{ PEDIDOS : "realiza"
    PEDIDOS ||--|{ ITEMS_PEDIDO : "contiene"
    PRODUCTOS ||--o{ ITEMS_PEDIDO : "referencia"

    COOPERATIVAS {
        serial id PK
        varchar nombre UK
        varchar localidad
        text descripcion
        boolean activa
        timestamptz creado_en
    }
    USUARIOS {
        serial id PK
        varchar nombre
        varchar email UK
        varchar password_hash
        varchar rol
        int cooperativa_id FK
        varchar telefono
    }
    PRODUCTOS {
        serial id PK
        int cooperativa_id FK
        varchar nombre
        varchar categoria
        numeric precio
        int stock_disponible
        boolean eliminado
    }
    PEDIDOS {
        serial id PK
        int cooperativa_id FK
        int comprador_id FK
        varchar comprador_nombre
        varchar comprador_contacto
        varchar estado
        numeric total
        timestamptz creado_en
        timestamptz actualizado_en
    }
    ITEMS_PEDIDO {
        serial id PK
        int pedido_id FK
        int producto_id FK
        int cantidad
        numeric precio_unitario
    }
```

### Invariantes garantizados por el modelo
- **Aislamiento por cooperativa:** `productos.cooperativa_id` y `pedidos.cooperativa_id` son obligatorios (`NOT NULL`).
- **Un pedido pertenece a una sola cooperativa:** `pedidos` referencia una única cooperativa y todos sus `items_pedido` deben corresponder a productos de esa misma cooperativa.
- **Control de stock no negativo:** `CHECK (stock_disponible >= 0)` y `CHECK (precio >= 0)` en `productos`.
- **Precio histórico congelado:** `items_pedido.precio_unitario` guarda el precio del producto al momento de la compra.
- **Secuencia de estados:** `pedidos.estado CHECK (estado IN ('recibido', 'preparado', 'entregado'))`, con valor inicial `'recibido'`.
- **Seguridad:** `usuarios.password_hash` almacena únicamente hashes `scrypt` con sal aleatoria; nunca contraseñas en texto plano.

---

## Paso 2 · Contrato de Endpoints de Pedidos (y soporte)

Todas las rutas autenticadas requieren cabecera `Authorization: Bearer <token>`. El formato estándar de error es `{ "error": "CODIGO", "mensaje": "Descripción legible", "detalles": [] }`.

### 2.1. Crear un pedido (`POST /api/pedidos`)
- **Rol permitido:** `comprador`.
- **Body:**
  ```json
  {
    "cooperativaId": 1,
    "compradorContacto": "+54 9 388 504-1122",
    "items": [
      { "productoId": 1, "cantidad": 2 }
    ]
  }
  ```
- **Respuesta `201 Created`:** devuelve el pedido creado en estado `"recibido"`, el `total` calculado, `items` con `precioUnitario` congelado y el stock ya descontado en transacción.
- **Errores:** `400 PEDIDO_INVALIDO`, `401 NO_AUTENTICADO`, `403 ACCESO_DENEGADO_ROL`, `404 COOPERATIVA_NO_ENCONTRADA / PRODUCTO_NO_ENCONTRADO`, `409 STOCK_INSUFICIENTE` (con detalle de cada producto faltante y rollback completo), `422 PRODUCTO_DE_OTRA_COOPERATIVA`.

### 2.2. Consultar pedidos (`GET /api/pedidos`)
- **Roles permitidos:** `cooperativa` y `comprador`.
- **Comportamiento aislado por rol:**
  - Si el token es `cooperativa`: devuelve **únicamente** pedidos donde `cooperativa_id = req.usuario.cooperativaId`.
  - Si el token es `comprador`: devuelve **únicamente** pedidos donde `comprador_id = req.usuario.id`.
- **Respuesta `200 OK`:** arreglo de pedidos ordenados del más reciente al más antiguo, con sus `items` hidratados.
- **Errores:** `401 NO_AUTENTICADO`.

### 2.3. Cambiar estado de un pedido (`PATCH /api/pedidos/:id/estado`)
- **Rol permitido:** `cooperativa` propietaria del pedido.
- **Body:**
  ```json
  { "estado": "preparado" }
  ```
- **Regla de transición:** únicamente `recibido → preparado` y `preparado → entregado`.
- **Respuesta `200 OK`:** pedido actualizado con su nuevo `estado` y `actualizadoEn`.
- **Errores:** `400 ID_INVALIDO / ESTADO_INVALIDO`, `401 NO_AUTENTICADO`, `403 ACCESO_DENEGADO_ROL / ACCESO_DENEGADO_COOPERATIVA`, `404 PEDIDO_NO_ENCONTRADO`, `409 TRANSICION_ESTADO_INVALIDA`.

### 2.4. Endpoints complementarios del MVP (documentados en `docs/openapi.yaml`)
- `POST /api/auth/login` · `GET /api/auth/perfil` (RF1)
- `GET /api/cooperativas` · `GET/POST/PUT/DELETE /api/productos` (RF2)
- `GET /api/ventas/resumen` (RF5 — ventas por producto y por mes aisladas por cooperativa)

---

## Paso 3 · Estructura en Express (`/server` y `/api`)

```text
server/
├── index.ts                      # Arranque HTTP, carga .env y conexión PostgreSQL / pg-mem
├── app.ts                        # Registro de rutas REST, headers de seguridad y manejador de errores
├── types.ts                      # DTOs estrictos en español y clase ErrorHttpDominio
├── db/
│   └── conexion.ts               # Pool pg / pg-mem, DDL SQL y datos semilla
├── middlewares/
│   └── autenticacion.ts          # exigirAutenticacion, exigirRol y manejadorErrores
├── seguridad/
│   └── cripto.ts                 # scryptSync, timingSafeEqual y firma/verificación HMAC-SHA256
├── validaciones/
│   └── esquemas.ts               # Validadores puros de entrada y máquina de estados esTransicionEstadoValida
└── servicios/
    └── tiendaServicio.ts         # Lógica de negocio y consultas SQL parametrizadas/transaccionales
```

**Flujo por petición:**
`Ruta (app.ts)` → `Middleware auth/rol (autenticacion.ts)` → `Validador puro (esquemas.ts)` → `Servicio + SQL parametrizado (tiendaServicio.ts)` → `Respuesta JSON` o `manejadorErrores`.

---

## Paso 4 · Matriz de Validaciones y Códigos HTTP

| Endpoint | Qué se valida | Código HTTP | Código de error |
| :--- | :--- | :---: | :--- |
| `POST /api/pedidos` | Sin token o token inválido/expirado | `401` | `NO_AUTENTICADO` / `TOKEN_INVALIDO` |
| `POST /api/pedidos` | Usuario con rol `cooperativa` intentando comprar | `403` | `ACCESO_DENEGADO_ROL` |
| `POST /api/pedidos` | `cooperativaId` inválido, `items` vacío, `cantidad <= 0` o `productoId` repetido | `400` | `PEDIDO_INVALIDO` |
| `POST /api/pedidos` | Cooperativa inactiva o producto inexistente/eliminado | `404` | `COOPERATIVA_NO_ENCONTRADA` / `PRODUCTO_NO_ENCONTRADO` |
| `POST /api/pedidos` | Algún producto pertenece a otra cooperativa distinta a `cooperativaId` | `422` | `PRODUCTO_DE_OTRA_COOPERATIVA` |
| `POST /api/pedidos` | `cantidad > stock_disponible` en uno o más ítems (con `ROLLBACK` total) | `409` | `STOCK_INSUFICIENTE` |
| `GET /api/pedidos` | Sin sesión válida | `401` | `NO_AUTENTICADO` |
| `PATCH /api/pedidos/:id/estado` | `:id` no entero positivo o `estado` fuera de `recibido/preparado/entregado` | `400` | `ID_INVALIDO` / `ESTADO_INVALIDO` |
| `PATCH /api/pedidos/:id/estado` | Rol `comprador` o cooperativa intentando tocar pedido de otra cooperativa | `403` | `ACCESO_DENEGADO_ROL` / `ACCESO_DENEGADO_COOPERATIVA` |
| `PATCH /api/pedidos/:id/estado` | Pedido inexistente | `404` | `PEDIDO_NO_ENCONTRADO` |
| `PATCH /api/pedidos/:id/estado` | Salto `recibido → entregado`, retroceso o repetición del mismo estado | `409` | `TRANSICION_ESTADO_INVALIDA` |
| Cualquier endpoint | Fallo no controlado en servidor o base de datos (sin exponer stack trace) | `500` | `ERROR_INTERNO` |
