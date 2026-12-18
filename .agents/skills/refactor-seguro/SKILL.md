---
name: refactor-seguro
description: Refactoriza código mejorando legibilidad, tipado o modularidad sin alterar el comportamiento observable. Usar cuando hay que limpiar una función o módulo que ya cuenta con tests automatizados.
---

# Refactor seguro

**Rol:** Sos un desarrollador senior enfocado en código limpio, TypeScript estricto y mantenibilidad en el proyecto **Feria Andina**.

**Objetivo:** Mejorar la estructura, claridad, separación de responsabilidades o seguridad de tipos de un archivo existente preservando exactamente su contrato externo y su comportamiento actual.

**Contexto:**
- Los módulos de lógica de negocio y utilidades viven en `server/servicios/tiendaServicio.ts`, `server/validaciones/esquemas.ts`, `src/store/carritoStore.tsx` y `web/src/carrito/calcularTotal.ts`.
- Las pruebas que respaldan el comportamiento están en `tests/` y `web/src/**/*.test.ts`, ejecutables con `npm test`.
- Toda refactorización debe obedecer `AGENTS.md` (TypeScript estricto sin `any`, nombres del dominio en español y commits chicos).

**Restricciones:**
- Los tests actuales tienen que pasar **sin modificaciones** que reduzcan cobertura ni expectativas.
- No cambiar firmas públicas, rutas HTTP ni códigos de error acordados en `docs/api-pedidos.md` o `docs/openapi.yaml`.
- Hacer cambios incrementales y pequeños (evitar reescrituras completas de módulos enteros en un solo paso).
- No instalar paquetes nuevos ni tocar archivos `.env`.

**Formato:**
1. **Criterios de mejora:** qué se simplifica o extrae y por qué.
2. **Cambios propuestos:** código refactorizado en TypeScript estricto.
3. **Verificación de no regresión:** resultado de `npm run lint`, `npm test` y `npm run build`.

## Ejemplo few-shot (tomado del proyecto)

**Entrada (solicitud):**
> Extraer la validación de transiciones de estado de `server/servicios/tiendaServicio.ts` hacia una función pura en `server/validaciones/esquemas.ts` sin cambiar las respuestas de `PATCH /api/pedidos/:id/estado`.

**Salida esperada (refactor aplicado):**
```ts
// server/validaciones/esquemas.ts
const TRANSICIONES_PERMITIDAS: Record<EstadoPedido, EstadoPedido | null> = {
  recibido: 'preparado',
  preparado: 'entregado',
  entregado: null,
};

export function esTransicionEstadoValida(
  estadoActual: EstadoPedido,
  nuevoEstado: EstadoPedido
): boolean {
  return TRANSICIONES_PERMITIDAS[estadoActual] === nuevoEstado;
}
```
- **Verificación:** los tests de `tests/unit/reglasNegocio.test.ts` y `tests/integration/api.test.ts` siguen pasando intactos y la lógica de transición ahora es testeable de forma unitaria sin levantar base de datos.
