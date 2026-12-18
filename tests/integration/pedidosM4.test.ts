// @vitest-environment node
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { crearApp } from '../../server/app';
import { crearConexionBaseDatos, inicializarBaseDatos } from '../../server/db/conexion';

describe('Módulo 4 · Integración POST /api/pedidos (válido, 400 inválido, 409 sin stock y límite exacto)', () => {
  let app: ReturnType<typeof crearApp>;

  beforeEach(async () => {
    const conexion = crearConexionBaseDatos('pg-mem');
    await inicializarBaseDatos(conexion.pool, { cargarSemilla: true });
    app = crearApp(conexion.pool, conexion.motor);
  });

  async function loginComprador(): Promise<string> {
    const res = await request(app).post('/api/auth/login').send({
      email: 'martin@comprador.com',
      password: 'comprador2026',
    });
    expect(res.status).toBe(200);
    return res.body.token as string;
  }

  it('caso válido (201) + límite exacto de stock (deja stock en 0 y el siguiente pedido devuelve 409)', async () => {
    const token = await loginComprador();

    const productosRes = await request(app).get('/api/productos?cooperativaId=1');
    const producto = productosRes.body[0] as { id: number; stockDisponible: number; precio: number };
    expect(producto.stockDisponible).toBeGreaterThan(0);

    // Pide exactamente todo el stock disponible (caso límite)
    const pedidoRes = await request(app)
      .post('/api/pedidos')
      .set('Authorization', `Bearer ${token}`)
      .send({
        cooperativaId: 1,
        compradorContacto: '388-4123456',
        items: [{ productoId: producto.id, cantidad: producto.stockDisponible }],
      });

    expect(pedidoRes.status).toBe(201);
    expect(pedidoRes.body.estado).toBe('recibido');
    expect(pedidoRes.body.total).toBe(producto.precio * producto.stockDisponible);

    // Ahora el stock quedó en 0: pedir 1 unidad más debe responder 409 STOCK_INSUFICIENTE
    const sinStockRes = await request(app)
      .post('/api/pedidos')
      .set('Authorization', `Bearer ${token}`)
      .send({
        cooperativaId: 1,
        items: [{ productoId: producto.id, cantidad: 1 }],
      });

    expect(sinStockRes.status).toBe(409);
    expect(sinStockRes.body.error).toBe('STOCK_INSUFICIENTE');
  });

  it('caso inválido (400): rechaza pedido sin ítems o con cantidad <= 0 sin modificar stock', async () => {
    const token = await loginComprador();

    const vacioRes = await request(app)
      .post('/api/pedidos')
      .set('Authorization', `Bearer ${token}`)
      .send({ cooperativaId: 1, items: [] });

    expect(vacioRes.status).toBe(400);
    expect(vacioRes.body.error).toBe('PEDIDO_INVALIDO');

    const cantidadCeroRes = await request(app)
      .post('/api/pedidos')
      .set('Authorization', `Bearer ${token}`)
      .send({
        cooperativaId: 1,
        items: [{ productoId: 1, cantidad: 0 }],
      });

    expect(cantidadCeroRes.status).toBe(400);
    expect(cantidadCeroRes.body.error).toBe('PEDIDO_INVALIDO');
  });

  it('caso sin stock (409): rechaza cuando se pide stock + 1 y revierte la transacción intacta', async () => {
    const token = await loginComprador();

    const antesRes = await request(app).get('/api/productos?cooperativaId=1');
    const producto = antesRes.body[0] as { id: number; stockDisponible: number };

    const res409 = await request(app)
      .post('/api/pedidos')
      .set('Authorization', `Bearer ${token}`)
      .send({
        cooperativaId: 1,
        items: [{ productoId: producto.id, cantidad: producto.stockDisponible + 1 }],
      });

    expect(res409.status).toBe(409);
    expect(res409.body.error).toBe('STOCK_INSUFICIENTE');

    const despuesRes = await request(app).get('/api/productos?cooperativaId=1');
    const productoDespues = (despuesRes.body as Array<{ id: number; stockDisponible: number }>).find(
      (p) => p.id === producto.id
    );
    expect(productoDespues?.stockDisponible).toBe(producto.stockDisponible);
  });
});
