---
name: testing
description: Estrategia de pruebas unitarias, de integración de API y de componentes UI con Vitest, Supertest y Testing Library.
---

# Skill: `testing`

## Nombre
`testing` — Pruebas Automatizadas de Reglas de Negocio, Endpoints y UI

## Descripción
Define cómo escribir y ejecutar pruebas reproducibles en `tests/` cubriendo tanto el camino feliz como errores de autorización (`401`, `403`), falta de stock (`409`), mezcla de cooperativas (`422`) y transiciones inválidas de estados.

## Cuándo utilizarla
- Al agregar una nueva funcionalidad o endpoint que modifique stock, pedidos, estados o ventas.
- Al reproducir y corregir un bug antes de hacer commit.

## Instrucciones
1. Para pruebas de API (`tests/integration/*.test.ts`), incluir `// @vitest-environment node` en la primera línea e instanciar una base limpia en `beforeEach` mediante `crearConexionBaseDatos('pg-mem')` + `inicializarBaseDatos(pool)`.
2. Probar siempre ambos roles (`cooperativa` y `comprador`) y el aislamiento cruzado entre dos cooperativas distintas (`Manos de la Quebrada` vs `Puna Viva`).
3. Verificar efectos colaterales en casos de error: por ejemplo, tras un `409 STOCK_INSUFICIENTE`, consultar `GET /api/productos` para comprobar que el `ROLLBACK` mantuvo intacto el stock de los demás productos del pedido.
4. Para pruebas de componentes React (`tests/ui/*.test.tsx`), usar `@testing-library/react` y `@testing-library/user-event` buscando elementos por rol accesible (`getByRole`).
5. Nunca usar `.skip` ni eliminar tests para forzar un resultado verde.

## Ejemplo de uso
> **Prompt:** "Usando la skill `testing`, agregá un test de integración en `tests/integration/api.test.ts` que verifique que eliminar un producto con ventas históricas lo oculta del catálogo activo sin alterar el total histórico en `/api/ventas/resumen`."
