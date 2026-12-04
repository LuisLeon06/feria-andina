# Paso 1 · Modelo de Datos (`cooperativas`, `productos`, `pedidos`, `items_pedido`)

Diseño del esquema relacional en **PostgreSQL** y contratos en **TypeScript estricto** para la API REST de **Feria Andina**, derivado directamente del [Brief de Rosa](./brief-rosa.md) y las reglas de [AGENTS.md](../AGENTS.md).

---

## 1. Diagrama Entidad-Relación

```mermaid
erDiagram
    COOPERATIVAS ||--o{ PRODUCTOS : "publica"
    COOPERATIVAS ||--o{ PEDIDOS : "recibe"
    PEDIDOS ||--|{ ITEMS_PEDIDO : "contiene"
    PRODUCTOS ||--o{ ITEMS_PEDIDO : "referencia"

    COOPERATIVAS {
        int id PK
        varchar nombre UK
        varchar localidad
        varchar coordinadora
        boolean activa
        timestamptz creado_en
    }

    PRODUCTOS {
        int id PK
        int cooperativa_id FK
        varchar nombre
        text descripcion
        numeric precio
        int stock_disponible
        boolean activo
        timestamptz creado_en
    }

    PEDIDOS {
        int id PK
        int cooperativa_id FK
        varchar comprador_nombre
        varchar comprador_contacto
        varchar estado
        numeric total
        timestamptz creado_en
        timestamptz preparado_en
    }

    ITEMS_PEDIDO {
        int id PK
        int pedido_id FK
        int producto_id FK
        int cooperativa_id FK
        int cantidad
        numeric precio_unitario
    }
```

---

## 2. Decisiones clave de diseño (Trazabilidad con el Brief)

1. **Autonomía por cooperativa (`cooperativas`):**
   Permite registrar a *«Manos de la Quebrada»* (Tilcara) y sumar otras cooperativas donde cada una maneja únicamente su catálogo y sus pedidos.
2. **Un pedido pertenece a una sola cooperativa (`pedidos.cooperativa_id` + FK compuesta en `items_pedido`):**
   - `pedidos` tiene `cooperativa_id NOT NULL`.
   - `productos` expone una clave única compuesta `UNIQUE (id, cooperativa_id)` y `pedidos` expone `UNIQUE (id, cooperativa_id)`.
   - `items_pedido` incluye `cooperativa_id` con dos claves foráneas compuestas hacia `(pedido_id, cooperativa_id)` y `(producto_id, cooperativa_id)`. Así, **PostgreSQL garantiza por integridad referencial que jamás se pueda insertar en un pedido un producto de otra cooperativa**.
3. **Control estricto de stock (`productos.stock_disponible`):**
   `CHECK (stock_disponible >= 0)` impide que el stock quede en negativo ante pedidos concurrentes o superiores a la disponibilidad, respaldando la validación inmediata en la API (*"Si alguien pide más de lo que hay, tiene que enterarse en el momento"*).
4. **Precio histórico congelado (`items_pedido.precio_unitario`):**
   Se guarda el `precio_unitario` vigente al momento de confirmar el pedido. Si la cooperativa actualiza el precio de un producto más adelante, los pedidos históricos conservan su importe real.
5. **Flujo simple de preparación (`pedidos.estado`):**
   Restringido a `'pendiente'` y `'preparado'` (`CHECK (estado IN ('pendiente', 'preparado'))`), cubriendo exactamente *"ver los pedidos que llegan y marcarlos como preparados"*.
6. **Sin sobre-ingeniería (Fuera de alcance respetado):**
   No existen tablas ni columnas de pagos (`metodo_pago`, `pagado`) ni de envíos (`direccion_envio`, `costo_envio`, `tracking`), cumpliendo con *"Por ahora no queremos pagos ni envíos desde la web"*.

---

## 3. Definición de Tablas

### 3.1. Tabla `cooperativas`
| Columna | Tipo | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY GENERATED ALWAYS AS IDENTITY` | Identificador único de la cooperativa. |
| `nombre` | `VARCHAR(120)` | `NOT NULL UNIQUE` | Nombre oficial (ej. `Manos de la Quebrada`). |
| `localidad` | `VARCHAR(100)` | `NOT NULL` | Localidad en Quebrada o Puna (ej. `Tilcara`). |
| `coordinadora` | `VARCHAR(120)` | `NULL` | Referente de contacto (ej. `Rosa Vilte`). |
| `activa` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Estado operativo de la cooperativa. |
| `creado_en` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Fecha de alta. |

### 3.2. Tabla `productos`
| Columna | Tipo | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY GENERATED ALWAYS AS IDENTITY` | Identificador único del producto. |
| `cooperativa_id` | `INTEGER` | `NOT NULL REFERENCES cooperativas(id)` | Cooperativa dueña del producto. |
| `nombre` | `VARCHAR(150)` | `NOT NULL` | Nombre del producto artesanal o agrícola. |
| `descripcion` | `TEXT` | `NULL` | Detalle opcional de materiales o elaboración. |
| `precio` | `NUMERIC(12,2)` | `NOT NULL CHECK (precio >= 0)` | Precio unitario actual en moneda local. |
| `stock_disponible` | `INTEGER` | `NOT NULL CHECK (stock_disponible >= 0)` | Unidades disponibles para pedir ahora mismo. |
| `activo` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Permite ocultar un producto sin borrar historial. |
| `creado_en` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Fecha de publicación. |

### 3.3. Tabla `pedidos`
| Columna | Tipo | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY GENERATED ALWAYS AS IDENTITY` | Número de pedido. |
| `cooperativa_id` | `INTEGER` | `NOT NULL REFERENCES cooperativas(id)` | Única cooperativa destinataria del pedido. |
| `comprador_nombre` | `VARCHAR(120)` | `NOT NULL` | Nombre de quien realiza el pedido. |
| `comprador_contacto` | `VARCHAR(100)` | `NOT NULL` | Teléfono / WhatsApp de contacto del comprador. |
| `estado` | `VARCHAR(20)` | `NOT NULL DEFAULT 'pendiente' CHECK (...)` | `'pendiente'` al crearse; `'preparado'` al armarse. |
| `total` | `NUMERIC(12,2)` | `NOT NULL CHECK (total >= 0)` | Suma total de `cantidad * precio_unitario`. |
| `creado_en` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Fecha y hora de recepción del pedido. |
| `preparado_en` | `TIMESTAMPTZ` | `NULL` | Marca temporal cuando pasa a `'preparado'`. |

### 3.4. Tabla `items_pedido`
| Columna | Tipo | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY GENERATED ALWAYS AS IDENTITY` | Identificador del renglón del pedido. |
| `pedido_id` | `INTEGER` | `NOT NULL` | Pedido al que pertenece el ítem. |
| `producto_id` | `INTEGER` | `NOT NULL` | Producto solicitado. |
| `cooperativa_id` | `INTEGER` | `NOT NULL` | Cooperativa (valida coincidencia entre pedido y producto). |
| `cantidad` | `INTEGER` | `NOT NULL CHECK (cantidad > 0)` | Cantidad solicitada (siempre mayor a cero). |
| `precio_unitario` | `NUMERIC(12,2)` | `NOT NULL CHECK (precio_unitario >= 0)` | Precio unitario congelado al confirmar el pedido. |

---

## 4. Script SQL DDL (PostgreSQL)

```sql
CREATE TABLE cooperativas (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL UNIQUE,
  localidad VARCHAR(100) NOT NULL,
  coordinadora VARCHAR(120),
  activa BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE productos (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  cooperativa_id INTEGER NOT NULL REFERENCES cooperativas(id) ON DELETE RESTRICT,
  nombre VARCHAR(150) NOT NULL,
  descripcion TEXT,
  precio NUMERIC(12, 2) NOT NULL CHECK (precio >= 0),
  stock_disponible INTEGER NOT NULL CHECK (stock_disponible >= 0),
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (id, cooperativa_id)
);

CREATE TABLE pedidos (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  cooperativa_id INTEGER NOT NULL REFERENCES cooperativas(id) ON DELETE RESTRICT,
  comprador_nombre VARCHAR(120) NOT NULL,
  comprador_contacto VARCHAR(100) NOT NULL,
  estado VARCHAR(20) NOT NULL DEFAULT 'pendiente'
    CHECK (estado IN ('pendiente', 'preparado')),
  total NUMERIC(12, 2) NOT NULL CHECK (total >= 0),
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  preparado_en TIMESTAMPTZ,
  UNIQUE (id, cooperativa_id)
);

CREATE TABLE items_pedido (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  pedido_id INTEGER NOT NULL,
  producto_id INTEGER NOT NULL,
  cooperativa_id INTEGER NOT NULL,
  cantidad INTEGER NOT NULL CHECK (cantidad > 0),
  precio_unitario NUMERIC(12, 2) NOT NULL CHECK (precio_unitario >= 0),
  UNIQUE (pedido_id, producto_id),
  FOREIGN KEY (pedido_id, cooperativa_id)
    REFERENCES pedidos(id, cooperativa_id) ON DELETE CASCADE,
  FOREIGN KEY (producto_id, cooperativa_id)
    REFERENCES productos(id, cooperativa_id) ON DELETE RESTRICT
);

CREATE INDEX idx_productos_cooperativa ON productos(cooperativa_id);
CREATE INDEX idx_pedidos_cooperativa_estado ON pedidos(cooperativa_id, estado);
CREATE INDEX idx_items_pedido_pedido ON items_pedido(pedido_id);
```

---

## 5. Tipos del Dominio en TypeScript Estricto (`/api`)

```typescript
export type EstadoPedido = 'pendiente' | 'preparado';

export interface Cooperativa {
  id: number;
  nombre: string;
  localidad: string;
  coordinadora: string | null;
  activa: boolean;
  creadoEn: Date;
}

export interface Producto {
  id: number;
  cooperativaId: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
  stockDisponible: number;
  activo: boolean;
  creadoEn: Date;
}

export interface ItemPedido {
  id: number;
  pedidoId: number;
  productoId: number;
  cooperativaId: number;
  cantidad: number;
  precioUnitario: number;
}

export interface Pedido {
  id: number;
  cooperativaId: number;
  compradorNombre: string;
  compradorContacto: string;
  estado: EstadoPedido;
  total: number;
  creadoEn: Date;
  preparadoEn: Date | null;
  items?: ItemPedido[];
}
```

---

## 6. Commit sugerido para el Paso 1

```text
feat(db): definir modelo de datos de cooperativas, productos, pedidos e items
```
