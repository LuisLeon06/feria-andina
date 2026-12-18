// @vitest-environment node
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { crearApp } from '../../server/app';
import { crearConexionBaseDatos, inicializarBaseDatos } from '../../server/db/conexion';

describe('Módulo 3 · Endpoint GET /productos (filtro por cooperativa, paginación y validación)', () => {
  let app: ReturnType<typeof crearApp>;

  beforeEach(async () => {
    const conexion = crearConexionBaseDatos('pg-mem');
    await inicializarBaseDatos(conexion.pool, { cargarSemilla: true });
    app = crearApp(conexion.pool, conexion.motor);
  });

  it('devuelve 200 con productos paginados de a 20, filtrados por cooperativaId y solo las columnas del front', async () => {
    const res = await request(app).get('/productos?cooperativaId=1&pagina=1');

    expect(res.status).toBe(200);
    expect(res.body.pagina).toBe(1);
    expect(res.body.porPagina).toBe(20);
    expect(res.body.total).toBe(3);
    expect(res.body.items).toHaveLength(3);

    const primero = res.body.items[0] as Record<string, unknown>;
    expect(Object.keys(primero).sort()).toEqual([
      'categoria',
      'id',
      'imagenUrl',
      'nombre',
      'precio',
      'stock',
      'unidad',
    ]);
    // No trae productos de la cooperativa 2
    const nombres = (res.body.items as Array<{ nombre: string }>).map((p) => p.nombre);
    expect(nombres).not.toContain('Quinua Real y Maíz Morado de Altura');
  });

  it('devuelve 400 con { error } cuando falta cooperativaId', async () => {
    const res = await request(app).get('/productos');

    expect(res.status).toBe(400);
    expect(typeof res.body.error).toBe('string');
    expect(res.body.error).toMatch(/cooperativaId/i);
  });

  it('devuelve 400 con { error } cuando cooperativaId no es un entero positivo', async () => {
    const resTexto = await request(app).get('/productos?cooperativaId=abc');
    expect(resTexto.status).toBe(400);
    expect(typeof resTexto.body.error).toBe('string');

    const resNegativo = await request(app).get('/productos?cooperativaId=-3');
    expect(resNegativo.status).toBe(400);
    expect(typeof resNegativo.body.error).toBe('string');
  });

  it('devuelve 400 con { error } cuando pagina es inválida (0, negativa o texto)', async () => {
    const resCero = await request(app).get('/productos?cooperativaId=1&pagina=0');
    expect(resCero.status).toBe(400);
    expect(typeof resCero.body.error).toBe('string');
    expect(resCero.body.error).toMatch(/pagina/i);

    const resTexto = await request(app).get('/productos?cooperativaId=1&pagina=dos');
    expect(resTexto.status).toBe(400);
    expect(typeof resTexto.body.error).toBe('string');
  });
});
