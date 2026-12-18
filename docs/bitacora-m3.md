# Bitácora M3 · Catálogo de Feria Andina

## Herramienta usada

- **Antigravity** (asistente de programación con lectura del repositorio, edición guiada por `AGENTS.md`, `docs/openapi.yaml` y las skills de `.agents/skills/`).

## Decisiones sobre el código de la IA

### 1. Slice `catalogo` con Redux Toolkit (`createAsyncThunk`) y hooks tipados en `web/src/store/`

- **Decisión:** 🟢 aceptar
- **Por qué:** Separa el estado compartido del catálogo (`items`, `pagina`, `totalPaginas`, `estado`, `error`) de la vista, maneja explícitamente los estados `inactivo | cargando | exito | error` y evita repetir `useDispatch` / `useSelector` sin tipar en los componentes.
- **Qué cambié:** Verifiqué que `catalogoSlice.ts`, `store.ts` y `hooks.ts` cumplieran `"strict": true` y `"noImplicitAny": true` sin ningún `any` (tipando `{ rejectValue: string }` en `createAsyncThunk`), y dejé expuesta la factory `crearStoreCatalogo()` para aislar el estado en los tests de Testing Library.

### 2. Endpoint `GET /productos` paginado de a 20 con filtro obligatorio por `cooperativaId`

- **Decisión:** 🟡 ajustar
- **Por qué:** La primera propuesta tendía a reutilizar directamente `GET /api/productos` (que devuelve todas las columnas, no pagina y trata `cooperativaId` como filtro opcional) y devolvía errores en formato `{ codigo, mensaje }` en vez del contrato pedido para este endpoint (`400` con `{ error }`). Además, modificar `/api/productos` habría roto el catálogo existente del MVP y sus tests de integración.
- **Qué cambié:** Creé una consulta dedicada `listarProductosCatalogoPaginado(cooperativaId, pagina)` en `server/servicios/tiendaServicio.ts` que usa SQL parametrizado (`$1`, `LIMIT $2 OFFSET $3` con `porPagina = 20`) y selecciona solo las columnas que usa el front (`id`, `nombre`, `precio`, `stock_disponible`, `categoria`, `unidad`, `imagen_url`). En `server/app.ts` monté `GET /productos` validando enteros positivos para `cooperativaId` (obligatorio) y `pagina` (opcional, por defecto `1`), devolviendo `400` con `{ error }` ante datos inválidos y sin exponer trazas internas; también agregué el proxy `/productos` en `vite.config.ts` y documenté el endpoint en `docs/openapi.yaml`.

### 3. Estilos y estado local en `Catalogo` y `TarjetaProducto`

- **Decisión:** 🔴 descartar
- **Por qué:** Se descartó guardar el listado del catálogo en `useState` local dentro de `Catalogo` y aplicar estilos con clases utilitarias sueltas o estilos inline sin encapsular, porque incumplía la arquitectura acordada (Redux para datos compartidos + CSS Modules con nombres locales) y mezclaba lógica de fetch con presentación.
- **Qué cambié:** Implementé `TarjetaProducto.module.css` y `Catalogo.module.css` con CSS Modules, moví toda la carga asíncrona al thunk `cargarCatalogo` consumido con `useAppDispatch` y `useAppSelector`, aseguré `key={producto.id}` estable en la grilla y validé que `TarjetaProducto` muestre el precio formateado en pesos argentinos (`ARS`) y el texto exacto `«Sin stock»` cuando `stock === 0`.

## Prueba de los tests

Para comprobar que la suite realmente protege el comportamiento y no pasa «por inercia», introduje un error a propósito en `web/src/catalogo/TarjetaProducto.tsx` (línea 26):

- **Qué rompí a propósito:** Cambié la condición `const agotado = producto.stock <= 0;` por `const agotado = producto.stock < 0;` para que un producto con stock `0` dejara de mostrar `Sin stock`.
- **Comando ejecutado:** `npx vitest run web/src/catalogo/TarjetaProducto.test.tsx`
- **Qué tests fallaron (2 de 4):**
  1. `Módulo 3 · TarjetaProducto (Testing Library) > muestra «Sin stock» cuando el stock es 0` (`web/src/catalogo/TarjetaProducto.test.tsx:52`) → `TestingLibraryElementError: Unable to find an element with the text: Sin stock` (el DOM renderizó `Stock: 0 (pieza)`).
  2. `Módulo 3 · Catalogo con Redux Toolkit (carga, éxito y error) > muestra estado de carga y luego renderiza los productos obtenidos desde GET /productos` (`web/src/catalogo/TarjetaProducto.test.tsx:85`) → mismo error al verificar la tarjeta agotada dentro de la grilla.
- **Restauración:** Revertí la línea a `const agotado = producto.stock <= 0;` y volví a ejecutar `npm test` confirmando los 7 archivos y 35/35 tests en verde.

## Lo que sumaría al AGENTS.md

1. **Regla de contrato explícito por endpoint:** Cuando se agrega un endpoint nuevo para una pantalla concreta (como `GET /productos`), proyectar en el `SELECT` únicamente las columnas que consume el front y verificar siempre el formato de error acordado (`{ error }` en `400`) sin alterar contratos ya consumidos por otros módulos.
2. **Regla de estado compartido y CSS Modules en `web/src/`:** Todo dato compartido obtenido por API en `web/src/` debe vivir en un slice de Redux Toolkit con `createAsyncThunk` y hooks tipados (`useAppSelector`, `useAppDispatch`), y los componentes deben usar CSS Modules y `key` estables por ID.
3. **Regla de verificación negativa de tests:** Antes de dar por terminada una suite nueva, introducir un fallo controlado en una condición de negocio (por ejemplo, stock `0` o validación `400`) para confirmar que el test realmente falla cuando el código se rompe.
