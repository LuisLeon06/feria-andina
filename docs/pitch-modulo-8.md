# Pitch · Módulo 8 — Feria Andina (90 segundos)

Presentación ejecutiva de **Feria Andina**, preparada por **Luis Emanuel Leon Arancibia** para el Módulo 8 y el portfolio técnico.

---

## Guion para presentación oral / video (≈ 90 segundos)

### 1. El problema (15 s)
> "En la Quebrada de Humahuaca y la Puna, cooperativas de artesanas como *Manos de la Quebrada* en Tilcara venden en ferias y por WhatsApp. El problema es concreto: no tienen control real de stock, los pedidos se pierden entre mensajes y a fin de mes no saben qué productos se vendieron más."

### 2. La solución y mi rol (20 s)
> "Para resolverlo desarrollé **Feria Andina**, una aplicación web full-stack con **React 19, TypeScript estricto, Node.js, Express y PostgreSQL**. Cada cooperativa administra su propio catálogo con stock disponible, los compradores arman pedidos para una sola cooperativa y la organización gestiona los pedidos paso a paso —`recibido → preparado → entregado`— viendo sus ventas reales por producto y por mes."

### 3. Decisión técnica clave (20 s)
> "La decisión técnica más importante fue blindar el aislamiento entre cooperativas y el stock desde el backend: el `cooperativaId` se toma siempre del token firmado con HMAC-SHA256 —nunca del cliente—, las contraseñas se protegen con `scrypt` nativo sin dependencias innecesarias, y cada pedido descuenta stock dentro de una transacción SQL con control optimista que responde `409 STOCK_INSUFICIENTE` si falta disponibilidad."

### 4. Uso de IA con criterio (20 s)
> "Usé **Antigravity** gobernado por reglas explícitas en `AGENTS.md`, pero validando cada salida con pruebas reales. Por ejemplo, `tsc --noEmit` detectó un error de tipado en las clases de error, Supertest atrapó un fallo `500` en la consulta de descuento de stock y la primera corrida de GitHub Actions expuso un problema de binarios entre Windows y Ubuntu. Corregí cada fallo y los documenté en la bitácora."

### 5. Resultados verificados (15 s)
> "El resultado es un MVP funcional con los 5 requerimientos completos, **0 errores en TypeScript estricto**, **19 de 19 pruebas automatizadas pasando** (unitarias, integración, UI y recorrido punta a punta), documentación OpenAPI 3.0 y pipeline CI en verde en GitHub Actions sobre PostgreSQL 16."

---

## Enlaces de respaldo
- **Código fuente:** https://github.com/LuisLeon06/feria-andina
- **Tablero Scrum / Kanban:** https://github.com/users/LuisLeon06/projects/1
- **Contrato OpenAPI 3.0:** [`docs/openapi.yaml`](./openapi.yaml)
- **Bitácora de uso de IA:** [`docs/bitacora.md`](./bitacora.md)
