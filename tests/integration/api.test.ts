// @vitest-environment node
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { crearApp } from '../../server/app';
import { crearConexionBaseDatos, inicializarBaseDatos } from '../../server/db/conexion';

describe('Integración API REST · Feria Andina (RF1 a RF5 y Seguridad)', () => {
  let app: ReturnType<typeof crearApp>;
  let tokenManos: string;
  let tokenPuna: string;
  let tokenComprador: string;

  beforeEach(async () => {
    const conexion = crearConexionBaseDatos('pg-mem');
    await inicializarBaseDatos(conexion.pool, { cargarSemilla: true });
    app = crearApp(conexion.pool, conexion.motor);

    const resManos = await request(app)
      .post('/api/auth/login')
      .send({ email: 'rosa@manosquebrada.org', password: 'quechua2026' });
    tokenManos = resManos.body.token as string;

    const resPuna = await request(app)
      .post('/api/auth/login')
      .send({ email: 'juana@punaviva.org', password: 'puna2026' });
    tokenPuna = resPuna.body.token as string;

    const resComp = await request(app)
      .post('/api/auth/login')
      .send({ email: 'martin@comprador.com', password: 'comprador2026' });
    tokenComprador = resComp.body.token as string;
  });

  it('RF1: autentica roles cooperativa y comprador, y rechaza credenciales inválidas con 401', async () => {
    const perfilCoop = await request(app)
      .get('/api/auth/perfil')
      .set('Authorization', `Bearer ${tokenManos}`);
    expect(perfilCoop.status).toBe(200);
    expect(perfilCoop.body.usuario.rol).toBe('cooperativa');
    expect(perfilCoop.body.usuario.cooperativaId).toBe(1);

    const fallo = await request(app)
      .post('/api/auth/login')
      .send({ email: 'rosa@manosquebrada.org', password: 'clave_erronea' });
    expect(fallo.status).toBe(401);
    expect(fallo.body.error).toBe('CREDENCIALES_INVALIDAS');
  });

  it('RF1 y Seguridad: bloquea con 403 si un comprador intenta crear productos o ver ventas', async () => {
    const crearProd = await request(app)
      .post('/api/productos')
      .set('Authorization', `Bearer ${tokenComprador}`)
      .send({
        nombre: 'Intento No Autorizado',
        categoria: 'Textiles',
        precio: 5000,
        stockDisponible: 3,
      });
    expect(crearProd.status).toBe(403);

    const verVentas = await request(app)
      .get('/api/ventas/resumen')
      .set('Authorization', `Bearer ${tokenComprador}`);
    expect(verVentas.status).toBe(403);
  });

  it('RF2 y Seguridad: permite crear, editar y eliminar productos propios e impide tocar los de otra cooperativa', async () => {
    const creado = await request(app)
      .post('/api/productos')
      .set('Authorization', `Bearer ${tokenManos}`)
      .send({
        nombre: 'Faja Tejida Tilcareña',
        descripcion: 'Lana de oveja teñida con cochinilla',
        categoria: 'Textiles',
        unidad: 'pieza',
        precio: 19500,
        stockDisponible: 4,
      });

    expect(creado.status).toBe(201);
    expect(creado.body.cooperativaId).toBe(1);
    const idNuevo = creado.body.id as number;

    // Cooperativa 2 intenta modificar el producto de Cooperativa 1 -> 403
    const intentoAjeno = await request(app)
      .put(`/api/productos/${idNuevo}`)
      .set('Authorization', `Bearer ${tokenPuna}`)
      .send({
        nombre: 'Sabotaje',
        descripcion: '',
        categoria: 'Textiles',
        unidad: 'pieza',
        precio: 100,
        stockDisponible: 0,
      });
    expect(intentoAjeno.status).toBe(403);
    expect(intentoAjeno.body.error).toBe('ACCESO_DENEGADO_COOPERATIVA');

    // Cooperativa 1 modifica su propio producto -> 200
    const editado = await request(app)
      .put(`/api/productos/${idNuevo}`)
      .set('Authorization', `Bearer ${tokenManos}`)
      .send({
        nombre: 'Faja Tejida Tilcareña Especial',
        descripcion: 'Edición fina',
        categoria: 'Textiles',
        unidad: 'pieza',
        precio: 21000,
        stockDisponible: 7,
      });
    expect(editado.status).toBe(200);
    expect(editado.body.precio).toBe(21000);
    expect(editado.body.stockDisponible).toBe(7);

    // Cooperativa 1 elimina su producto -> desaparece del catálogo activo
    const borrado = await request(app)
      .delete(`/api/productos/${idNuevo}`)
      .set('Authorization', `Bearer ${tokenManos}`);
    expect(borrado.status).toBe(200);

    const listado = await request(app).get('/api/productos?cooperativaId=1');
    const ids = (listado.body as Array<{ id: number }>).map((p) => p.id);
    expect(ids).not.toContain(idNuevo);
  });

  it('RF3: confirma un pedido válido en estado recibido y descuenta stock exactamente', async () => {
    const antes = await request(app).get('/api/productos?cooperativaId=1');
    const ponchoAntes = (antes.body as Array<{ id: number; stockDisponible: number }>).find(
      (p) => p.id === 1
    )!;
    expect(ponchoAntes.stockDisponible).toBe(6);

    const respuestaPedido = await request(app)
      .post('/api/pedidos')
      .set('Authorization', `Bearer ${tokenComprador}`)
      .send({
        cooperativaId: 1,
        compradorContacto: '+54 9 388 555-0101',
        items: [{ productoId: 1, cantidad: 2 }],
      });

    expect(respuestaPedido.status).toBe(201);
    expect(respuestaPedido.body.estado).toBe('recibido');
    expect(respuestaPedido.body.total).toBe(137000);

    const despues = await request(app).get('/api/productos?cooperativaId=1');
    const ponchoDespues = (
      despues.body as Array<{ id: number; stockDisponible: number }>
    ).find((p) => p.id === 1)!;
    expect(ponchoDespues.stockDisponible).toBe(4);
  });

  it('RF3 (Caso borde): devuelve 409 STOCK_INSUFICIENTE y revierte la transacción si piden más de lo disponible', async () => {
    const exceso = await request(app)
      .post('/api/pedidos')
      .set('Authorization', `Bearer ${tokenComprador}`)
      .send({
        cooperativaId: 1,
        compradorContacto: '+54 9 388 555-0101',
        items: [
          { productoId: 2, cantidad: 1 }, // sí tiene stock (9)
          { productoId: 1, cantidad: 99 }, // supera stock (6)
        ],
      });

    expect(exceso.status).toBe(409);
    expect(exceso.body.error).toBe('STOCK_INSUFICIENTE');
    expect(exceso.body.detalles[0]).toMatchObject({
      productoId: 1,
      cantidadSolicitada: 99,
      stockDisponible: 6,
    });

    // Verifica rollback completo: el producto 2 conserva sus 9 unidades intactas
    const catalogo = await request(app).get('/api/productos?cooperativaId=1');
    const prod2 = (catalogo.body as Array<{ id: number; stockDisponible: number }>).find(
      (p) => p.id === 2
    )!;
    expect(prod2.stockDisponible).toBe(9);
  });

  it('RF3 (Aislamiento): rechaza con 422 un pedido que intenta mezclar un producto de otra cooperativa', async () => {
    const mezcla = await request(app)
      .post('/api/pedidos')
      .set('Authorization', `Bearer ${tokenComprador}`)
      .send({
        cooperativaId: 1,
        compradorContacto: '+54 9 388 555-0101',
        items: [{ productoId: 4, cantidad: 1 }], // Producto 4 pertenece a Cooperativa 2
      });

    expect(mezcla.status).toBe(422);
    expect(mezcla.body.error).toBe('PRODUCTO_DE_OTRA_COOPERATIVA');
  });

  it('RF4 y Seguridad: respeta secuencia recibido -> preparado -> entregado, bloquea saltos inválidos y aísla cooperativas', async () => {
    const nuevo = await request(app)
      .post('/api/pedidos')
      .set('Authorization', `Bearer ${tokenComprador}`)
      .send({
        cooperativaId: 1,
        compradorContacto: '+54 9 388 555-0101',
        items: [{ productoId: 1, cantidad: 1 }],
      });
    const pedidoId = nuevo.body.id as number;

    // Salto inválido directo recibido -> entregado => 409
    const saltoInvalido = await request(app)
      .patch(`/api/pedidos/${pedidoId}/estado`)
      .set('Authorization', `Bearer ${tokenManos}`)
      .send({ estado: 'entregado' });
    expect(saltoInvalido.status).toBe(409);
    expect(saltoInvalido.body.error).toBe('TRANSICION_ESTADO_INVALIDA');

    // Cooperativa ajena intenta cambiar estado => 403
    const coopAjena = await request(app)
      .patch(`/api/pedidos/${pedidoId}/estado`)
      .set('Authorization', `Bearer ${tokenPuna}`)
      .send({ estado: 'preparado' });
    expect(coopAjena.status).toBe(403);
    expect(coopAjena.body.error).toBe('ACCESO_DENEGADO_COOPERATIVA');

    // Transición válida 1: recibido -> preparado
    const aPreparado = await request(app)
      .patch(`/api/pedidos/${pedidoId}/estado`)
      .set('Authorization', `Bearer ${tokenManos}`)
      .send({ estado: 'preparado' });
    expect(aPreparado.status).toBe(200);
    expect(aPreparado.body.estado).toBe('preparado');

    // Transición válida 2: preparado -> entregado
    const aEntregado = await request(app)
      .patch(`/api/pedidos/${pedidoId}/estado`)
      .set('Authorization', `Bearer ${tokenManos}`)
      .send({ estado: 'entregado' });
    expect(aEntregado.status).toBe(200);
    expect(aEntregado.body.estado).toBe('entregado');

    // Intento de retroceder entregado -> preparado => 409
    const retroceso = await request(app)
      .patch(`/api/pedidos/${pedidoId}/estado`)
      .set('Authorization', `Bearer ${tokenManos}`)
      .send({ estado: 'preparado' });
    expect(retroceso.status).toBe(409);
  });

  it('RF5: calcula ventas por producto y por mes reales filtrando estrictamente por cooperativa', async () => {
    const ventasManos = await request(app)
      .get('/api/ventas/resumen')
      .set('Authorization', `Bearer ${tokenManos}`);

    expect(ventasManos.status).toBe(200);
    expect(ventasManos.body.cooperativaId).toBe(1);
    expect(ventasManos.body.totalPedidos).toBe(2);
    expect(ventasManos.body.totalRecaudado).toBe(230400);
    expect(ventasManos.body.ventasPorMes).toHaveLength(2);

    // Verifica que no aparezcan productos de Cooperativa 2 (Quinua Real)
    const nombresProductos = (
      ventasManos.body.ventasPorProducto as Array<{ productoNombre: string }>
    ).map((p) => p.productoNombre);
    expect(nombresProductos).not.toContain('Quinua Real y Maíz Morado de Altura');

    const ventasPuna = await request(app)
      .get('/api/ventas/resumen')
      .set('Authorization', `Bearer ${tokenPuna}`);
    expect(ventasPuna.status).toBe(200);
    expect(ventasPuna.body.cooperativaId).toBe(2);
    expect(ventasPuna.body.totalRecaudado).toBe(25200);
  });
});
