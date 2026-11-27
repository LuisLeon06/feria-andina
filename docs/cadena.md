# Cadena de Prompts y Registro de Revisión · Feria Andina

- **Challenge:** Clase 2 · API REST encadenando prompts (`Encadená, revisá, avanzá`)
- **Proyecto:** Feria Andina — Cooperativa «Manos de la Quebrada»
- **Stack:** Node + Express + PostgreSQL (`/api`) · TypeScript estricto sin `any` · Dominio en español

---

## Paso 1 · Modelo de datos (Completado y revisado)
**Qué se pidió:** Tablas de `cooperativas`, `productos`, `pedidos` e `items`.

### Prompt utilizado
> Basándote en el Brief de Rosa (cooperativa «Manos de la Quebrada», Tilcara) y en `AGENTS.md` (PostgreSQL, TypeScript estricto sin `any`, nombres del dominio en español, sin pagos ni envíos web), diseñá en Markdown el **Paso 1: Modelo de datos** con las tablas `cooperativas`, `productos`, `pedidos` e `items_pedido`, reflejando precio, cantidad disponible (`>= 0`), un pedido por cooperativa y estado `preparado`.

### Revisión del Paso 1
- **¿Refleja lo que contó Rosa?:** Sí. Incluye múltiples cooperativas autónomas, catálogo con `precio` y `stock_disponible >= 0`, `precio_unitario` histórico en `items_pedido`, estados `'pendiente'` y `'preparado'`, y cero columnas de pagos o envíos.
- **¿Un pedido es de una sola cooperativa?:** Sí, garantizado en SQL con `pedidos.cooperativa_id NOT NULL` y claves foráneas compuestas en `items_pedido` hacia `pedidos(id, cooperativa_id)` y `productos(id, cooperativa_id)`.
- **Resultado:** Funcionó a la primera.

---

## Paso 2 · Contrato (Completado, revisado y corregido)
**Qué se pidió:** Endpoints: método, ruta, body, respuestas y errores.

### Prompt utilizado
> Siguiendo el modelo de datos del Paso 1, el Brief de Rosa y `AGENTS.md`, documentá en `docs/paso-2-contrato-api.md` el **Paso 2: Contrato de la API REST** detallando método HTTP, ruta, body, respuestas y errores. Respondé: **¿Cubre el MVP?** y **¿Los códigos HTTP tienen sentido?**

### Revisión y corrección realizada
- **¿Cubre el MVP?:** Sí. Cubre cooperativas, productos con stock, creación de pedidos con control inmediato de stock, listado de pedidos recibidos y cambio de estado a `preparado`.
- **¿Los códigos HTTP tienen sentido?:** Sí (`201` creación, `200` lectura/`PATCH`, `400` entrada inválida, `404` inexistente, `409 Conflict` cuando no alcanza el stock o el pedido ya está preparado, `422` si un producto pertenece a otra cooperativa).
- **Corrección aplicada tras revisar contra el Paso 4:**
  En la primera versión la IA anidó la ruta como `POST /api/cooperativas/:cooperativaId/pedidos` porque el prompt no especificó rutas planas. Al cruzar con el requerimiento del **Paso 4 (`POST /pedidos`)**, se corrigió el contrato a ruta plana `POST /pedidos` pasando `cooperativaId` en el `body`.

---

## Cierre · Respuestas para la Puesta en Común

1. **¿Hasta qué paso llegó el equipo con todo revisado?**
   Llegamos con los **Pasos 1 (Modelo de datos) y 2 (Contrato REST)** completamente documentados, auditados contra las preguntas de revisión y subidos al repositorio con *Conventional Commits*.

2. **¿En qué paso hubo que corregir más? ¿Qué le faltaba al prompt?**
   En el **Paso 2 (Contrato)**. Al prompt inicial le faltó especificar la convención de rutas planas (`/pedidos` en lugar de rutas anidadas `/api/cooperativas/:cooperativaId/pedidos`). También en la configuración inicial de TypeScript fue necesario explicitar `"strict": true` en `tsconfig.json` para respaldar la regla de no usar `any`.

3. **¿Qué skill de la biblioteca les sirvió? ¿Cuál van a mejorar?**
   Nos sirvió estructurar las reglas e invariantes de negocio en `AGENTS.md` junto con una skill/guía de diseño y validación de contratos API REST (códigos semánticos `409` vs `400` vs `422`). Mejoraríamos la skill de **diseño de contratos REST** agregándole como regla explícita definir prefijos y nivel de anidamiento de rutas antes de generar los endpoints.

4. **¿Qué error del paso 1 o 2 apareció recién en el paso 4 o 5?**
   El **desajuste en la firma de la ruta del Paso 2**: haber diseñado `POST /api/cooperativas/:cooperativaId/pedidos` (con `cooperativaId` en la URL) chocaba directamente al llegar al **Paso 4**, que pedía `POST /pedidos` (donde `cooperativaId` debe viajar obligatoriamente en el `body`). Detectar eso en la revisión evitó arrastrar un contrato incompatible a la implementación y a los tests del Paso 5.
