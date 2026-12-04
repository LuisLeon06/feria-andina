# Brief de Rosa · Cooperativa «Manos de la Quebrada»

Lucía, la PO, confirmó con Rosa Vilte, de la cooperativa «Manos de la Quebrada», cómo se arman los pedidos:

> "Soy Rosa Vilte y coordino la cooperativa Manos de la Quebrada, en Tilcara: somos 20 artesanas. Queremos publicar nuestros productos y recibir pedidos. Cada producto tiene un precio y una cantidad disponible. Si alguien pide más de lo que hay, tiene que enterarse en el momento. Cada pedido es para una sola cooperativa. Necesitamos ver los pedidos que llegan y marcarlos como preparados. Hay otras cooperativas que también quieren sumarse, y cada una maneja lo suyo. Por ahora no queremos pagos ni envíos desde la web."

## Síntesis de requerimientos de dominio

| Regla | Impacto técnico |
| :--- | :--- |
| Varias cooperativas independientes | Entidad `cooperativas`; todo producto y todo pedido referencia a su `cooperativa_id`. |
| Productos con precio y stock | Entidad `productos` con `precio >= 0` y `stock_disponible >= 0`. |
| Aviso inmediato si falta stock | Validación transaccional al crear el pedido + restricción `CHECK (stock_disponible >= 0)`. |
| Un pedido = una sola cooperativa | `pedidos.cooperativa_id` obligatorio y validación de que todos los `items_pedido` pertenezcan a esa misma cooperativa. |
| Ver pedidos y marcarlos como preparados | Estado del pedido (`pendiente` -> `preparado`) con fecha de preparación opcional. |
| Sin pagos ni envíos web | No modelar pasarelas de pago, estados de cobro, direcciones postales ni costos de envío. |
