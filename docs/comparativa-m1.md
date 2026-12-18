# Comparativa M1 · `calcularTotal`

Evaluación comparativa de dos asistentes de IA ejecutando exactamente el mismo prompt sobre ramas separadas (`feat/m1-copilot` y `feat/m1-antigravity`) bajo las reglas de [`AGENTS.md`](../AGENTS.md) y [`.github/copilot-instructions.md`](../.github/copilot-instructions.md).

## Prompt utilizado (idéntico en ambas herramientas)

> Creá la función `calcularTotal(items)` en `web/src/carrito/calcularTotal.ts`. Cada item tiene `{ precio: number; cantidad: number; descuento?: number }`, donde descuento va de 0 a 1. Devolvé el total redondeado a 2 decimales. Si alguna cantidad es negativa, lanzá un `Error` con el mensaje `"Cantidad inválida"`. Agregá tests con Vitest para: carrito vacío, un producto con descuento y cantidad negativa.

## Herramientas usadas
- **Herramienta A:** GitHub Copilot (rama [`feat/m1-copilot`](../tree/feat/m1-copilot))
- **Herramienta B:** Antigravity (rama [`feat/m1-antigravity`](../tree/feat/m1-antigravity))

## Comparación

| Criterio | GitHub Copilot (`feat/m1-copilot`) | Antigravity (`feat/m1-antigravity`) |
| :--- | :--- | :--- |
| **Tiempo hasta una versión aceptable** | Rápido (~2 min) para cumplir los 3 casos mínimos pedidos en el prompt. | Rápido (~2 min) incluyendo validaciones defensivas extra y 8 tests en la primera entrega. |
| **Correcciones necesarias** | Requirió agregar validaciones defensivas para `precio < 0`, `descuento` fuera de `[0, 1]`, `NaN`/`Infinity` y normalización de `-0`. | Mínimas: solo revisión de legibilidad del redondeo decimal y confirmación de que no usó `any`. |
| **Tests (¿pasan? ¿cubren casos borde?)** | **5/5 tests pasan** en Vitest (`carrito vacío`, `producto con descuento`, `redondeo 2 decimales`, `múltiples productos`, `cantidad negativa`). No cubría descuentos inválidos, precios negativos ni valores no finitos. | **8/8 tests pasan** en Vitest. Además de los pedidos, cubre `cantidad = 0`, descuentos en extremos `0` y `1`, `precio < 0`, `descuento < 0` / `> 1`, `NaN` e `Infinity`. |
| **Fidelidad a `AGENTS.md`** | Alta: TypeScript estricto sin `any`, nombres y mensajes en español, sin dependencias nuevas. | Muy alta: TypeScript estricto sin `any`, dominio en español, sin dependencias nuevas y validación estricta de invariantes de negocio. |

### Evidencia técnica (fragmentos comparados)

En `feat/m1-copilot`, la validación se limitó literalmente a `item.cantidad < 0`:
```ts
if (item.cantidad < 0) {
  throw new Error('Cantidad inválida');
}
const descuento = item.descuento ?? 0;
total += item.precio * item.cantidad * (1 - descuento);
```

En `feat/m1-antigravity`, se incorporaron guardas de dominio y finitud numérica antes de acumular, además de evitar `-0`:
```ts
if (!Number.isFinite(item.cantidad) || item.cantidad < 0) {
  throw new Error('Cantidad inválida');
}
if (!Number.isFinite(item.precio) || item.precio < 0) {
  throw new Error('Precio inválido');
}
const descuento = item.descuento ?? 0;
if (!Number.isFinite(descuento) || descuento < 0 || descuento > 1) {
  throw new Error('Descuento inválido');
}
```

## Qué acepté, qué corregí y por qué

- **Qué acepté de ambas propuestas:**
  - La interfaz tipada `ItemCarrito` con `readonly ItemCarrito[]` (inmutabilidad de entrada y cero uso de `any`).
  - La técnica de redondeo a centavos mediante notación exponencial (`split('e')` + `Math.round`), porque evita errores clásicos de punto flotante binario de JavaScript como `10.075 * 100 = 1007.4999999999999`.
- **Qué corregí / descarté y por qué:**
  - En la versión de **Copilot**, descarté dejar sin validar `descuento` y `precio`, porque un `descuento: 1.5` generaba un total **negativo** silencioso (la cooperativa "debería plata" al comprador) y un `precio: -10` permitía descontar saldo del carrito.
  - Consolidé en `main` la versión endurecida de **`feat/m1-antigravity`** (8/8 tests pasando en `npm test`) manteniendo ambas ramas publicadas en GitHub como evidencia directa de la comparación.

## Un caso borde que el prompt no contemplaba

El prompt indicaba que `descuento` va de `0` a `1` y pedía lanzar error solo para cantidades negativas, pero **no contemplaba qué hacer si alguien pasa un descuento fuera de rango (`descuento < 0` o `descuento > 1`), un precio negativo o un valor no finito (`NaN` / `Infinity`)**:
- Con `descuento: 1.5`, `1 - descuento` resulta `-0.5`, produciendo un **total negativo** en un pedido real.
- Con `Number.NaN`, las comparaciones `NaN < 0` evalúan a `false`, por lo que `if (item.cantidad < 0)` dejaba pasar `NaN` y devolvía `NaN` como total sin lanzar error.
- Por eso se agregaron validaciones explícitas con `Number.isFinite(...)`, rangos `[0, 1]` para descuento, `precio >= 0` y tests dedicados en `web/src/carrito/calcularTotal.test.ts`.

## Para qué tarea usaría cada herramienta

- **GitHub Copilot:** ideal para autocompletado rápido dentro del editor, funciones pequeñas con requisitos cerrados y escritura veloz de boilerplate o primeros borradores de tests mientras voy codeando línea a línea.
- **Antigravity:** ideal para tareas de mayor contexto y arquitectura multi-archivo (endurecer reglas de negocio, detectar casos borde no explicitados, auditar seguridad multi-cooperativa, ejecutar tests/CI y sincronizar documentación).
