# Paso 2 · Contrato de la API REST (`Endpoints, body, respuestas y errores`)

Especificación del contrato HTTP para **Feria Andina**, alineado con el [Brief de Rosa](./brief-rosa.md), el [Modelo de Datos del Paso 1](./paso-1-modelo-datos.md) y las convenciones de [AGENTS.md](../AGENTS.md).

---

## 1. Resumen de Endpoints del MVP

Todas las rutas de negocio cuelgan de `/api/cooperativas/:cooperativaId` para reflejar en la propia URL que **cada cooperativa maneja lo suyo** y que **cada pedido es para una sola cooperativa**.

| Método | Ruta | Propósito en el MVP | Éxito | Errores posibles |
| :--- | :--- | :--- | :---: | :--- |
| `GET` | `/api/cooperativas` | Listar cooperativas activas | `200` | `500` |
| `POST` | `/api/cooperativas` | Sumar una nueva cooperativa | `201` | `400`, `409`, `500` |
| `GET` | `/api/cooperativas/:cooperativaId/productos` | Ver catálogo disponible de una cooperativa | `200` | `400`, `404`, `500` |
| `POST` | `/api/cooperativas/:cooperativaId/productos` | Publicar producto con precio y stock | `201` | `400`, `404`, `500` |
| `PATCH` | `/api/cooperativas/:cooperativaId/productos/:productoId` | Actualizar precio o reponer stock | `200` | `400`, `404`, `500` |
| `POST` | `/api/cooperativas/:cooperativaId/pedidos` | Crear pedido validando stock en el acto | `201` | `400`, `404`, `409`, `422`, `500` |
| `GET` | `/api/cooperativas/:cooperativaId/pedidos` | Ver pedidos que llegan a la cooperativa | `200` | `400`, `404`, `500` |
| `PATCH` | `/api/cooperativas/:cooperativaId/pedidos/:pedidoId/estado` | Marcar un pedido como `preparado` | `200` | `400`, `404`, `409`, `500` |

> **Fuera de alcance respetado:** no se exponen endpoints de pagos (`/pagos`, `/checkout`) ni de envíos (`/envios`).

---

## 2. Formato Estándar de Errores

Todas las respuestas de error devuelven JSON con estructura uniforme en español:

```json
{
  "error": "CODIGO_ERROR",
  "mensaje": "Descripción legible para mostrar al usuario en el momento.",
  "detalles": []
}
```

### Criterio semántico de códigos HTTP
- **`200 OK`**: Lectura o actualización parcial exitosa (`GET`, `PATCH`).
- **`201 Created`**: Recurso nuevo creado (`POST` de cooperativa, producto o pedido).
- **`400 Bad Request`**: Datos de entrada mal formados, tipos inválidos, `precio < 0`, `stockDisponible < 0`, `cantidad <= 0` o lista de `items` vacía.
- **`404 Not Found`**: La cooperativa, el producto o el pedido solicitado no existe (o el pedido/producto consultado no pertenece a esa cooperativa).
- **`409 Conflict`**: Conflicto con el estado actual del recurso en el servidor:
  - **Stock insuficiente** al intentar confirmar un pedido (*"Si alguien pide más de lo que hay, tiene que enterarse en el momento"*).
  - Nombre de cooperativa duplicado.
  - Intento de volver a preparar un pedido que ya está en estado `preparado`.
- **`422 Unprocessable Entity`**: El `productoId` existe pero pertenece a **otra cooperativa** distinta de `:cooperativaId` o está inactivo (*"Cada pedido es para una sola cooperativa"*).
- **`500 Internal Server Error`**: Fallo inesperado de servidor o conexión a PostgreSQL.

---

## 3. Detalle por Endpoint

### 3.1. Listar cooperativas
- **Método y ruta:** `GET /api/cooperativas`
- **Respuesta `200 OK`:**
  ```json
  [
    {
      "id": 1,
      "nombre": "Manos de la Quebrada",
      "localidad": "Tilcara",
      "coordinadora": "Rosa Vilte",
      "activa": true,
      "creadoEn": "2026-11-27T19:00:00.000Z"
    }
  ]
  ```

---

### 3.2. Registrar una cooperativa
- **Método y ruta:** `POST /api/cooperativas`
- **Body:**
  ```json
  {
    "nombre": "Manos de la Quebrada",
    "localidad": "Tilcara",
    "coordinadora": "Rosa Vilte"
  }
  ```
- **Respuesta `201 Created`:** objeto `Cooperativa` creado con su `id`.
- **Errores:**
  - `400 Bad Request` (`DATOS_INVALIDOS`): `nombre` o `localidad` vacíos.
  - `409 Conflict` (`COOPERATIVA_DUPLICADA`): ya existe una cooperativa con ese `nombre`.

---

### 3.3. Listar productos de una cooperativa
- **Método y ruta:** `GET /api/cooperativas/:cooperativaId/productos`
- **Query opcional:** `?soloDisponibles=true`
- **Respuesta `200 OK`:**
  ```json
  [
    {
      "id": 10,
      "cooperativaId": 1,
      "nombre": "Poncho de Alpaca en Telar",
      "descripcion": "Tejido artesanal con tintes naturales",
      "precio": 68500,
      "stockDisponible": 6,
      "activo": true,
      "creadoEn": "2026-11-27T19:05:00.000Z"
    }
  ]
  ```
- **Errores:**
  - `400 Bad Request`: `:cooperativaId` no es un entero positivo.
  - `404 Not Found` (`COOPERATIVA_NO_ENCONTRADA`): no existe la cooperativa.

---

### 3.4. Publicar un producto en el catálogo
- **Método y ruta:** `POST /api/cooperativas/:cooperativaId/productos`
- **Body:**
  ```json
  {
    "nombre": "Poncho de Alpaca en Telar",
    "descripcion": "Tejido artesanal con tintes naturales",
    "precio": 68500,
    "stockDisponible": 6
  }
  ```
- **Respuesta `201 Created`:** objeto `Producto` creado.
- **Errores:**
  - `400 Bad Request` (`DATOS_INVALIDOS`): `nombre` vacío, `precio < 0` o `stockDisponible < 0` o no entero.
  - `404 Not Found` (`COOPERATIVA_NO_ENCONTRADA`): no existe `:cooperativaId`.

---

### 3.5. Actualizar precio o stock de un producto
- **Método y ruta:** `PATCH /api/cooperativas/:cooperativaId/productos/:productoId`
- **Body (al menos un campo):**
  ```json
  {
    "precio": 70000,
    "stockDisponible": 10,
    "activo": true
  }
  ```
- **Respuesta `200 OK`:** objeto `Producto` actualizado.
- **Errores:**
  - `400 Bad Request` (`DATOS_INVALIDOS`): `precio < 0` o `stockDisponible < 0`.
  - `404 Not Found` (`PRODUCTO_NO_ENCONTRADO`): el producto no existe en esa cooperativa.

---

### 3.6. Crear un pedido (Validación inmediata de stock y cooperativa única)
- **Método y ruta:** `POST /api/cooperativas/:cooperativaId/pedidos`
- **Body:**
  ```json
  {
    "compradorNombre": "Martín Quispe",
    "compradorContacto": "+54 9 388 504-1122",
    "items": [
      { "productoId": 10, "cantidad": 2 },
      { "productoId": 11, "cantidad": 1 }
    ]
  }
  ```
- **Respuesta `201 Created`:** descuenta el stock dentro de una transacción SQL y devuelve el pedido creado:
  ```json
  {
    "id": 101,
    "cooperativaId": 1,
    "compradorNombre": "Martín Quispe",
    "compradorContacto": "+54 9 388 504-1122",
    "estado": "pendiente",
    "total": 161900,
    "creadoEn": "2026-11-27T19:20:00.000Z",
    "preparadoEn": null,
    "items": [
      {
        "id": 1,
        "productoId": 10,
        "cantidad": 2,
        "precioUnitario": 68500
      },
      {
        "id": 2,
        "productoId": 11,
        "cantidad": 1,
        "precioUnitario": 24900
      }
    ]
  }
  ```
- **Errores:**
  - `400 Bad Request` (`PEDIDO_INVALIDO`): `compradorNombre` o `compradorContacto` vacíos, `items` vacío, `cantidad <= 0` o `productoId` repetido en la lista.
  - `404 Not Found` (`RECURSO_NO_ENCONTRADO`): la cooperativa o algún `productoId` no existe.
  - `422 Unprocessable Entity` (`PRODUCTO_DE_OTRA_COOPERATIVA`): alguno de los productos pertenece a otra cooperativa o está inactivo.
  - `409 Conflict` (`STOCK_INSUFICIENTE`): cuando `cantidad > stockDisponible`. Informa en el momento qué productos no alcanzan y cuánto stock real queda:
    ```json
    {
      "error": "STOCK_INSUFICIENTE",
      "mensaje": "Uno o más productos superan la cantidad disponible en este momento.",
      "detalles": [
        {
          "productoId": 10,
          "nombre": "Poncho de Alpaca en Telar",
          "cantidadSolicitada": 8,
          "stockDisponible": 6
        }
      ]
    }
    ```

---

### 3.7. Ver los pedidos recibidos por una cooperativa
- **Método y ruta:** `GET /api/cooperativas/:cooperativaId/pedidos`
- **Query opcional:** `?estado=pendiente` o `?estado=preparado`
- **Respuesta `200 OK`:** lista de pedidos de esa cooperativa ordenados del más reciente al más antiguo, incluyendo sus `items`.
- **Errores:**
  - `400 Bad Request` (`FILTRO_INVALIDO`): `estado` distinto de `pendiente` o `preparado`.
  - `404 Not Found` (`COOPERATIVA_NO_ENCONTRADA`): no existe `:cooperativaId`.

---

### 3.8. Marcar pedido como preparado
- **Método y ruta:** `PATCH /api/cooperativas/:cooperativaId/pedidos/:pedidoId/estado`
- **Body:**
  ```json
  {
    "estado": "preparado"
  }
  ```
- **Respuesta `200 OK`:**
  ```json
  {
    "id": 101,
    "cooperativaId": 1,
    "compradorNombre": "Martín Quispe",
    "compradorContacto": "+54 9 388 504-1122",
    "estado": "preparado",
    "total": 161900,
    "creadoEn": "2026-11-27T19:20:00.000Z",
    "preparadoEn": "2026-11-27T19:45:00.000Z"
  }
  ```
- **Errores:**
  - `400 Bad Request` (`ESTADO_INVALIDO`): `estado` distinto de `"preparado"`.
  - `404 Not Found` (`PEDIDO_NO_ENCONTRADO`): el pedido no existe o pertenece a otra cooperativa.
  - `409 Conflict` (`PEDIDO_YA_PREPARADO`): el pedido ya había sido marcado como `"preparado"`.

---

## 4. Respuestas a las Preguntas de Revisión del Paso 2

### ¿Cubre el MVP?
**Sí, al 100% y sin sobre-alcance:**
1. **Sumar cooperativas y autonomía:** `GET/POST /api/cooperativas` + rutas anidadas por `:cooperativaId` para que cada una maneje lo suyo.
2. **Publicar productos con precio y cantidad disponible:** `GET/POST/PATCH /api/cooperativas/:cooperativaId/productos`.
3. **Recibir pedidos para una sola cooperativa e informar falta de stock en el momento:** `POST /api/cooperativas/:cooperativaId/pedidos` devuelve `409 STOCK_INSUFICIENTE` con el stock disponible exacto y `422` si se intenta mezclar un producto ajeno.
4. **Ver los pedidos que llegan y marcarlos como preparados:** `GET /api/cooperativas/:cooperativaId/pedidos` y `PATCH .../pedidos/:pedidoId/estado`.
5. **Sin pagos ni envíos:** excluidos explícitamente según el pedido de Rosa.

### ¿Los códigos HTTP tienen sentido?
**Sí, respetan la semántica estándar de REST (RFC 9110):**
- `201 Created` únicamente cuando se persiste una entidad nueva (`POST`), y `200 OK` para lecturas (`GET`) y actualizaciones parciales (`PATCH`).
- `400 Bad Request` se reserva para errores de formato/validación sintáctica de entrada (campos vacíos, números negativos).
- `404 Not Found` cuando el identificador buscado no existe dentro del ámbito de esa cooperativa.
- `409 Conflict` para conflictos de estado del negocio en tiempo real (falta de stock disponible, pedido ya preparado, nombre duplicado), diferenciándolo claramente de un `400`.
- `422 Unprocessable Entity` cuando la sintaxis JSON es válida pero viola la regla semántica de pertenencia del producto a la cooperativa del pedido.

---

## 5. Commit sugerido para el Paso 2

```text
docs(api): definir contrato REST de endpoints, payloads, respuestas y errores
```
