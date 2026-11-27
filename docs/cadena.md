# Cadena de Prompts y Registro de Revisión · Feria Andina

- **Challenge:** Clase 2 · API REST encadenando prompts (`Encadená, revisá, avanzá`)
- **Proyecto:** Feria Andina — Cooperativa «Manos de la Quebrada» y red de cooperativas
- **Stack:** Node + Express + PostgreSQL (`/api`) · TypeScript estricto sin `any` · Dominio en español

---

## Paso 1 · Modelo de datos
**Objetivo:** Tablas de `cooperativas`, `productos`, `pedidos` e `items_pedido`.

### Prompt utilizado
> Basándote en el Brief de Rosa (cooperativa «Manos de la Quebrada», Tilcara) y en las convenciones de `AGENTS.md` (PostgreSQL, TypeScript estricto sin `any`, nombres del dominio en español, sin pagos ni envíos web), diseñá en un archivo Markdown el **Paso 1: Modelo de datos** con las tablas de `cooperativas`, `productos`, `pedidos` e `items_pedido`. Asegurate de reflejar que cada producto tiene precio y cantidad disponible (`>= 0`), que cada pedido es para una sola cooperativa, y que los pedidos pueden marcarse como `preparado`.

### Resultado generado
- Documento detallado: [paso-1-modelo-datos.md](./paso-1-modelo-datos.md)
- Se definieron las 4 tablas (`cooperativas`, `productos`, `pedidos`, `items_pedido`) con:
  - `CHECK (stock_disponible >= 0)` y `CHECK (precio >= 0)` en `productos`.
  - `cooperativa_id` en `pedidos` + clave foránea compuesta en `items_pedido` para impedir mezclar productos de distintas cooperativas en el mismo pedido.
  - `precio_unitario` congelado en `items_pedido` para preservar el historial de ventas.
  - `estado IN ('pendiente', 'preparado')` en `pedidos`.
  - Sin columnas ni tablas de pagos o envíos (respetando el alcance del brief).

### Pregunta de revisión del Paso 1
- **Pregunta:** ¿Las tablas (`cooperativas`, `productos`, `pedidos`, `items_pedido`) cubren las reglas del Brief de Rosa sin agregar pagos ni envíos?
- **Respuesta del equipo:** Sí: `pedidos` se asocia a una única cooperativa, `items_pedido` guarda `precio_unitario` histórico y valida pertenencia a la misma cooperativa mediante FK compuesta, `stock_disponible` no puede ser negativo y no existen campos de pago ni envío.
- **¿Funcionó a la primera o hubo que corregir?:** Funcionó a la primera.

---

## Paso 2 · Contrato
**Objetivo:** Endpoints: método, ruta, body, respuestas y errores.

### Prompt utilizado
> Siguiendo el modelo de datos del Paso 1, el Brief de Rosa y `AGENTS.md`, documentá en `docs/paso-2-contrato-api.md` el **Paso 2: Contrato de la API REST** detallando para cada endpoint su método HTTP, ruta, body de entrada, respuestas exitosas y códigos/mensajes de error. Respondé explícitamente las preguntas de revisión: **¿Cubre el MVP?** y **¿Los códigos HTTP tienen sentido?**

### Resultado generado
- Documento detallado: [paso-2-contrato-api.md](./paso-2-contrato-api.md)
- Se definieron 8 endpoints anidados bajo `/api/cooperativas/:cooperativaId/...` para garantizar aislamiento por cooperativa y pedidos de una única cooperativa.
- Se estandarizó el formato de error `{ error, mensaje, detalles }` en español.

### Pregunta de revisión del Paso 2
- **Pregunta:** ¿Cubre el MVP? ¿Los códigos HTTP tienen sentido?
- **Respuesta del equipo:**
  - **¿Cubre el MVP?:** Sí. Cubre alta/listado de cooperativas, publicación y ajuste de catálogo con precio y stock, creación de pedido para una sola cooperativa con aviso inmediato si falta stock, listado de pedidos entrantes y cambio de estado a `preparado`, sin pagos ni envíos.
  - **¿Los códigos HTTP tienen sentido?:** Sí. Se usa `201` para creaciones, `200` para lecturas/actualizaciones parciales (`PATCH`), `400` para datos de entrada inválidos, `404` para recursos inexistentes, `409 Conflict` para falta de stock en tiempo real o pedido ya preparado, y `422` cuando un producto no pertenece a la cooperativa del pedido.
- **¿Funcionó a la primera o hubo que corregir?:** *(Validar con el equipo antes de pasar al Paso 3)*

---

## Paso 3 · *(Pendiente de consigna)*
- **Prompt utilizado:**
- **Skill utilizada (si aplica):**
- **Pregunta de revisión del Paso 3:**
- **Correcciones realizadas:**

---

## Paso 4 · *(Pendiente de consigna)*
- **Prompt utilizado:**
- **Skill utilizada (si aplica):**
- **Pregunta de revisión del Paso 4:**
- **Correcciones realizadas:**

---

## Paso 5 · *(Pendiente de consigna)*
- **Prompt utilizado:**
- **Skill utilizada (si aplica):**
- **Pregunta de revisión del Paso 5:**
- **Correcciones realizadas:**

---

## Cierre y Puesta en Común
- **¿Qué paso funcionó a la primera?:**
- **¿Cuál hubo que corregir y por qué?:**
