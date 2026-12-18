# Carpeta `api/` · Backend Feria Andina

El servidor backend de **Feria Andina** (Node.js + Express + PostgreSQL) está implementado en [`../server/`](../server/) y documentado formalmente en [`../docs/openapi.yaml`](../docs/openapi.yaml).

- **Entrada principal:** [`server/index.ts`](../server/index.ts)
- **Rutas y middlewares:** [`server/app.ts`](../server/app.ts) y [`server/middlewares/autenticacion.ts`](../server/middlewares/autenticacion.ts)
- **Lógica transaccional y SQL:** [`server/servicios/tiendaServicio.ts`](../server/servicios/tiendaServicio.ts)
- **Ejecutar solo la API:** `npm run dev:api`
