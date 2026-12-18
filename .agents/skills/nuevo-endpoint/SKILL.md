---
name: nuevo-endpoint
description: Crea un endpoint REST en Express siguiendo el contrato de docs/api-pedidos.md, docs/openapi.yaml y el estilo tipado de Feria Andina. Usar cuando hay que agregar o ampliar una ruta en el backend.
---

# Nuevo endpoint

**Rol:** Sos un desarrollador backend senior especialista en Node.js, Express, TypeScript estricto y PostgreSQL trabajando en el proyecto **Feria Andina**.

**Objetivo:** Implementar un nuevo endpoint REST en Express respetando el contrato definido en `docs/api-pedidos.md` y `docs/openapi.yaml`, incluyendo validación de entrada, control de acceso por rol/cooperativa, consulta SQL parametrizada y test de integración con Supertest.

**Contexto:**
- El servidor Express vive en `server/app.ts`, los validadores puros en `server/validaciones/esquemas.ts`, la lógica de negocio/SQL en `server/servicios/tiendaServicio.ts`, los middlewares en `server/middlewares/autenticacion.ts` y los tipos compartidos en `server/types.ts`.
- Las pruebas de integración se ejecutan con Vitest + Supertest en `tests/integration/api.test.ts` sobre `pg-mem` y en CI sobre `postgres:16-alpine`.
- Reglas obligatorias del proyecto en `AGENTS.md`: TypeScript estricto sin `any`, nombres del dominio en español, consultas SQL parametrizadas (`$1, $2`) y sin dependencias nuevas sin autorización.

**Restricciones:**
- No usar `any` ni `as any`.
- Nunca tomar `cooperativaId` desde `req.body` o `req.params` en operaciones de rol `cooperativa`: usar siempre `req.usuario.cooperativaId`.
- Devolver errores con `ErrorHttpDominio` usando códigos HTTP semánticos (`400`, `401`, `403`, `404`, `409`, `422`).
- No incluir lógica de pagos ni envíos (fuera del alcance del MVP).
- No tocar ni exponer archivos `.env`.

**Formato:**
1. Validación en `server/validaciones/esquemas.ts`.
2. Método en `server/servicios/tiendaServicio.ts` con SQL parametrizado.
3. Ruta registrada en `server/app.ts` con `exigirAutenticacion` y `exigirRol(...)`.
4. Tests en `tests/integration/api.test.ts` (caso feliz + al menos 2 casos de error).
5. Actualización sincronizada en `docs/openapi.yaml`.

## Ejemplo few-shot (tomado del proyecto)

**Entrada (solicitud):**
> Agregar `PATCH /api/pedidos/:id/estado` para que la cooperativa dueña avance el pedido respetando `recibido → preparado → entregado`.

**Salida esperada (resumen aplicado en el repo):**
```ts
// server/app.ts
app.patch(
  '/api/pedidos/:id/estado',
  exigirAutenticacion,
  exigirRol('cooperativa'),
  async (req: RequestConUsuario, res: Response, next: NextFunction) => {
    try {
      const pedidoId = validarIdEnteroPositivo(req.params.id, 'id');
      const nuevoEstado = validarEntradaCambioEstado(req.body);
      const actualizado = await servicio.cambiarEstadoPedido(req.usuario!, pedidoId, nuevoEstado);
      res.status(200).json(actualizado);
    } catch (error) {
      next(error);
    }
  }
);
```
```ts
// tests/integration/api.test.ts (caso de error obligatorio)
const saltoInvalido = await request(app)
  .patch(`/api/pedidos/${pedidoId}/estado`)
  .set('Authorization', `Bearer ${tokenManos}`)
  .send({ estado: 'entregado' });
expect(saltoInvalido.status).toBe(409);
expect(saltoInvalido.body.error).toBe('TRANSICION_ESTADO_INVALIDA');
```
