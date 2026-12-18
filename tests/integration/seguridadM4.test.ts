// @vitest-environment node
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { crearApp } from '../../server/app';
import { crearConexionBaseDatos, inicializarBaseDatos } from '../../server/db/conexion';

describe('Módulo 4 · Seguridad OWASP Top 10:2025 (A07 Authentication Failures y A01 Access Control)', () => {
  let app: ReturnType<typeof crearApp>;

  beforeEach(async () => {
    const conexion = crearConexionBaseDatos('pg-mem');
    await inicializarBaseDatos(conexion.pool, { cargarSemilla: true });
    app = crearApp(conexion.pool, conexion.motor);
  });

  it('A07:2025 — bloquea con 429 DEMASIADOS_INTENTOS tras 5 intentos fallidos de login consecutivos', async () => {
    for (let intento = 1; intento <= 5; intento += 1) {
      const res = await request(app).post('/api/auth/login').send({
        email: 'rosa@manosquebrada.org',
        password: `clave-incorrecta-${intento}`,
      });
      expect(res.status).toBe(401);
    }

    const sextoIntento = await request(app).post('/api/auth/login').send({
      email: 'rosa@manosquebrada.org',
      password: 'quechua2026',
    });

    expect(sextoIntento.status).toBe(429);
    expect(sextoIntento.body.error).toBe('DEMASIADOS_INTENTOS');
    expect(sextoIntento.headers['retry-after']).toBeDefined();
  });

  it('A01:2025 — rechaza con 401 accesos sin token o con token inválido a rutas protegidas', async () => {
    const sinToken = await request(app).get('/api/pedidos');
    expect(sinToken.status).toBe(401);
    expect(sinToken.body.error).toBe('NO_AUTENTICADO');

    const tokenInvalido = await request(app)
      .get('/api/ventas/resumen')
      .set('Authorization', 'Bearer token.falso.manipulado');
    expect(tokenInvalido.status).toBe(401);
    expect(tokenInvalido.body.error).toBe('TOKEN_INVALIDO');
  });

  it('devuelve 400 JSON_INVALIDO (y no 500) ante un cuerpo JSON mal formado', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": "rosa@manosquebrada.org",');

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('JSON_INVALIDO');
  });

  it('devuelve 400 PRODUCTO_INVALIDO (y no 500) ante un precio que desborda NUMERIC(12,2)', async () => {
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'rosa@manosquebrada.org',
      password: 'quechua2026',
    });
    const token = loginRes.body.token as string;

    const res = await request(app)
      .post('/api/productos')
      .set('Authorization', `Bearer ${token}`)
      .send({
        nombre: 'Tapiz ceremonial',
        categoria: 'Textiles',
        precio: 99_999_999_999_999,
        stockDisponible: 5,
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('PRODUCTO_INVALIDO');
  });
});
