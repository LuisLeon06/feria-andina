// @vitest-environment node
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { crearApp } from '../../server/app';
import { crearConexionBaseDatos, inicializarBaseDatos } from '../../server/db/conexion';

describe('Etapa 12 · Verificación del Recorrido Completo Punta a Punta', () => {
  it('ejecuta el flujo íntegro: login cooperativa -> publicar producto -> login comprador -> catálogo -> pedido -> cambio de estados -> panel de ventas', async () => {
    const conexion = crearConexionBaseDatos('pg-mem');
    await inicializarBaseDatos(conexion.pool, { cargarSemilla: true });
    const app = crearApp(conexion.pool, conexion.motor);

    // 1. Iniciar sesión como cooperativa (Manos de la Quebrada)
    const loginCoop = await request(app)
      .post('/api/auth/login')
      .send({ email: 'rosa@manosquebrada.org', password: 'quechua2026' });
    expect(loginCoop.status).toBe(200);
    const tokenCoop = loginCoop.body.token as string;

    // 2. Publicar un producto nuevo
    const pubProd = await request(app)
      .post('/api/productos')
      .set('Authorization', `Bearer ${tokenCoop}`)
      .send({
        nombre: 'Tapiz Ceremonial de Quebrada',
        descripcion: 'Tejido fino en telar vertical',
        categoria: 'Textiles',
        unidad: 'pieza',
        precio: 52000,
        stockDisponible: 5,
      });
    expect(pubProd.status).toBe(201);
    const productoNuevoId = pubProd.body.id as number;

    // 3. Iniciar sesión como comprador
    const loginComp = await request(app)
      .post('/api/auth/login')
      .send({ email: 'martin@comprador.com', password: 'comprador2026' });
    expect(loginComp.status).toBe(200);
    const tokenComp = loginComp.body.token as string;

    // 4. Consultar el catálogo y verificar que el producto recién publicado está disponible
    const catalogo = await request(app).get('/api/productos?cooperativaId=1');
    expect(catalogo.status).toBe(200);
    const tapizEnCatalogo = (
      catalogo.body as Array<{ id: number; nombre: string; stockDisponible: number }>
    ).find((p) => p.id === productoNuevoId);
    expect(tapizEnCatalogo).toBeDefined();
    expect(tapizEnCatalogo?.stockDisponible).toBe(5);

    // 5. Confirmar un pedido de 2 unidades del nuevo producto
    const crearPedido = await request(app)
      .post('/api/pedidos')
      .set('Authorization', `Bearer ${tokenComp}`)
      .send({
        cooperativaId: 1,
        compradorContacto: '+54 9 388 504-1122',
        items: [{ productoId: productoNuevoId, cantidad: 2 }],
      });
    expect(crearPedido.status).toBe(201);
    expect(crearPedido.body.estado).toBe('recibido');
    expect(crearPedido.body.total).toBe(104000);
    const pedidoId = crearPedido.body.id as number;

    // 6. Volver a la cooperativa y verificar que llegó el pedido
    const pedidosCoop = await request(app)
      .get('/api/pedidos')
      .set('Authorization', `Bearer ${tokenCoop}`);
    expect(pedidosCoop.status).toBe(200);
    const pedidoRecibido = (pedidosCoop.body as Array<{ id: number; estado: string }>).find(
      (p) => p.id === pedidoId
    );
    expect(pedidoRecibido?.estado).toBe('recibido');

    // 7. Cambiar el estado del pedido: recibido -> preparado -> entregado
    const pasoPreparado = await request(app)
      .patch(`/api/pedidos/${pedidoId}/estado`)
      .set('Authorization', `Bearer ${tokenCoop}`)
      .send({ estado: 'preparado' });
    expect(pasoPreparado.status).toBe(200);
    expect(pasoPreparado.body.estado).toBe('preparado');

    const pasoEntregado = await request(app)
      .patch(`/api/pedidos/${pedidoId}/estado`)
      .set('Authorization', `Bearer ${tokenCoop}`)
      .send({ estado: 'entregado' });
    expect(pasoEntregado.status).toBe(200);
    expect(pasoEntregado.body.estado).toBe('entregado');

    // 8. Consultar el panel de ventas y comprobar que incluye las 2 unidades ($104.000) del tapiz
    const panelVentas = await request(app)
      .get('/api/ventas/resumen')
      .set('Authorization', `Bearer ${tokenCoop}`);
    expect(panelVentas.status).toBe(200);

    const ventaTapiz = (
      panelVentas.body.ventasPorProducto as Array<{
        productoId: number;
        unidadesVendidas: number;
        ingresosTotales: number;
      }>
    ).find((v) => v.productoId === productoNuevoId);
    expect(ventaTapiz).toBeDefined();
    expect(ventaTapiz?.unidadesVendidas).toBe(2);
    expect(ventaTapiz?.ingresosTotales).toBe(104000);
    expect(panelVentas.body.totalRecaudado).toBe(230400 + 104000);
  });
});
