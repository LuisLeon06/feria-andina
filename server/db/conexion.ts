import pg from 'pg';
import { newDb } from 'pg-mem';
import { hashearPassword } from '../seguridad/cripto.ts';

export interface ConexionBaseDatos {
  pool: pg.Pool;
  motor: 'postgresql' | 'pg-mem';
}

export const SQL_ESQUEMA = `
CREATE TABLE IF NOT EXISTS cooperativas (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL UNIQUE,
  localidad VARCHAR(100) NOT NULL,
  descripcion TEXT NOT NULL DEFAULT '',
  activa BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  rol VARCHAR(20) NOT NULL CHECK (rol IN ('cooperativa', 'comprador')),
  cooperativa_id INTEGER REFERENCES cooperativas(id) ON DELETE SET NULL,
  telefono VARCHAR(60),
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (
    (rol = 'cooperativa' AND cooperativa_id IS NOT NULL) OR
    (rol = 'comprador' AND cooperativa_id IS NULL)
  )
);

CREATE TABLE IF NOT EXISTS productos (
  id SERIAL PRIMARY KEY,
  cooperativa_id INTEGER NOT NULL REFERENCES cooperativas(id) ON DELETE RESTRICT,
  nombre VARCHAR(150) NOT NULL,
  descripcion TEXT NOT NULL DEFAULT '',
  categoria VARCHAR(40) NOT NULL DEFAULT 'Textiles',
  unidad VARCHAR(40) NOT NULL DEFAULT 'pieza',
  imagen_url TEXT NOT NULL DEFAULT '',
  precio NUMERIC(12, 2) NOT NULL CHECK (precio >= 0),
  stock_disponible INTEGER NOT NULL CHECK (stock_disponible >= 0),
  eliminado BOOLEAN NOT NULL DEFAULT FALSE,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pedidos (
  id SERIAL PRIMARY KEY,
  cooperativa_id INTEGER NOT NULL REFERENCES cooperativas(id) ON DELETE RESTRICT,
  comprador_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
  comprador_nombre VARCHAR(120) NOT NULL,
  comprador_contacto VARCHAR(100) NOT NULL,
  estado VARCHAR(20) NOT NULL DEFAULT 'recibido'
    CHECK (estado IN ('recibido', 'preparado', 'entregado')),
  total NUMERIC(12, 2) NOT NULL CHECK (total >= 0),
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS items_pedido (
  id SERIAL PRIMARY KEY,
  pedido_id INTEGER NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  producto_id INTEGER NOT NULL REFERENCES productos(id) ON DELETE RESTRICT,
  cantidad INTEGER NOT NULL CHECK (cantidad > 0),
  precio_unitario NUMERIC(12, 2) NOT NULL CHECK (precio_unitario >= 0),
  UNIQUE (pedido_id, producto_id)
);
`;

export function crearConexionBaseDatos(databaseUrl?: string): ConexionBaseDatos {
  const urlFinal = (databaseUrl ?? process.env.DATABASE_URL ?? '').trim();

  if (
    urlFinal &&
    urlFinal !== 'pg-mem' &&
    (urlFinal.startsWith('postgres://') || urlFinal.startsWith('postgresql://'))
  ) {
    const pool = new pg.Pool({ connectionString: urlFinal });
    return { pool, motor: 'postgresql' };
  }

  const dbMemoria = newDb({ autoCreateForeignKeyIndices: true });
  const adaptadorPg = dbMemoria.adapters.createPg();
  const PoolMemoria = adaptadorPg.Pool as unknown as typeof pg.Pool;
  const pool = new PoolMemoria();
  return { pool, motor: 'pg-mem' };
}

export async function inicializarBaseDatos(
  pool: pg.Pool,
  opciones: { cargarSemilla?: boolean } = {}
): Promise<void> {
  const cargarSemilla = opciones.cargarSemilla ?? true;

  await pool.query(SQL_ESQUEMA);

  if (!cargarSemilla) {
    return;
  }

  const conteo = await pool.query<{ total: string | number }>(
    'SELECT COUNT(*) AS total FROM cooperativas'
  );
  const cantidadExistente = Number(conteo.rows[0]?.total ?? 0);
  if (cantidadExistente > 0) {
    return;
  }

  const coopManos = await pool.query<{ id: number }>(
    `INSERT INTO cooperativas (nombre, localidad, descripcion)
     VALUES ($1, $2, $3) RETURNING id`,
    [
      'Manos de la Quebrada',
      'Tilcara, Quebrada',
      'Cooperativa de 20 artesanas tejedoras y alfareras coordinada por Rosa Vilte.',
    ]
  );
  const coopPuna = await pool.query<{ id: number }>(
    `INSERT INTO cooperativas (nombre, localidad, descripcion)
     VALUES ($1, $2, $3) RETURNING id`,
    [
      'Productores y Hilanderas Puna Viva',
      'Abra Pampa y Salinas Grandes, Puna',
      'Red de familias productoras de quinua agroecológica, sal de altura y fibra de llama.',
    ]
  );

  const idManos = coopManos.rows[0].id;
  const idPuna = coopPuna.rows[0].id;

  const hashRosa = hashearPassword('quechua2026');
  const hashJuana = hashearPassword('puna2026');
  const hashComprador = hashearPassword('comprador2026');

  await pool.query(
    `INSERT INTO usuarios (nombre, email, password_hash, rol, cooperativa_id, telefono)
     VALUES ($1, $2, $3, 'cooperativa', $4, $5)`,
    ['Rosa Vilte', 'rosa@manosquebrada.org', hashRosa, idManos, '+54 9 388 410-2030']
  );

  await pool.query(
    `INSERT INTO usuarios (nombre, email, password_hash, rol, cooperativa_id, telefono)
     VALUES ($1, $2, $3, 'cooperativa', $4, $5)`,
    ['Juana Choque', 'juana@punaviva.org', hashJuana, idPuna, '+54 9 388 477-9911']
  );

  const compradorDemo = await pool.query<{ id: number }>(
    `INSERT INTO usuarios (nombre, email, password_hash, rol, cooperativa_id, telefono)
     VALUES ($1, $2, $3, 'comprador', NULL, $4) RETURNING id`,
    ['Martín Quispe', 'martin@comprador.com', hashComprador, '+54 9 388 504-1122']
  );
  const idComprador = compradorDemo.rows[0].id;

  const p1 = await pool.query<{ id: number }>(
    `INSERT INTO productos (cooperativa_id, nombre, descripcion, categoria, unidad, imagen_url, precio, stock_disponible)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
    [
      idManos,
      'Poncho y Manta de Alpaca en Telar',
      'Tejido a mano en telar criollo con fibra pura de alpaca y tintes naturales de nogal y chilca.',
      'Textiles',
      'pieza',
      '/src/assets/images/producto_poncho_alpaca_1795645349739.jpg',
      68500,
      6,
    ]
  );

  const p2 = await pool.query<{ id: number }>(
    `INSERT INTO productos (cooperativa_id, nombre, descripcion, categoria, unidad, imagen_url, precio, stock_disponible)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
    [
      idManos,
      'Juego de Vasija y Cuencos Bruñidos',
      'Alfarería de arcilla roja horneada a leña con guarda escalonada andina tallada a mano.',
      'Cerámica',
      'juego x 3',
      '/src/assets/images/producto_ceramica_quechua_1795645350557.jpg',
      24900,
      9,
    ]
  );

  await pool.query(
    `INSERT INTO productos (cooperativa_id, nombre, descripcion, categoria, unidad, imagen_url, precio, stock_disponible)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      idManos,
      'Cuenco Ceremonial de Barro Negro',
      'Pieza de cocción reducida bruñida con piedra de río, apta para mesa y alimentos.',
      'Cerámica',
      'pieza',
      '/src/assets/images/producto_ceramica_quechua_1795645350557.jpg',
      15800,
      8,
    ]
  );

  const p4 = await pool.query<{ id: number }>(
    `INSERT INTO productos (cooperativa_id, nombre, descripcion, categoria, unidad, imagen_url, precio, stock_disponible)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
    [
      idPuna,
      'Quinua Real y Maíz Morado de Altura',
      'Cosecha agroecológica a más de 3.600 msnm, lavada y seleccionada sin agroquímicos.',
      'Alimentos',
      'bolsa 1 kg',
      '/src/assets/images/producto_quinua_real_1795645350437.jpg',
      8400,
      18,
    ]
  );

  await pool.query(
    `INSERT INTO productos (cooperativa_id, nombre, descripcion, categoria, unidad, imagen_url, precio, stock_disponible)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      idPuna,
      'Flor de Sal en Frasco de Gres',
      'Cristales de sal de cosecha manual en piletones naturales con cuchara de madera de cardón.',
      'Alimentos',
      'frasco 250 g',
      '/src/assets/images/producto_sal_salinas_1795645351997.jpg',
      11200,
      14,
    ]
  );

  await pool.query(
    `INSERT INTO productos (cooperativa_id, nombre, descripcion, categoria, unidad, imagen_url, precio, stock_disponible)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      idPuna,
      'Chal Tejido de Fibra de Llama',
      'Hilado manual a rueca en tonos crudos naturales sin teñir, suave y térmico para alta montaña.',
      'Textiles',
      'pieza',
      '/src/assets/images/producto_poncho_alpaca_1795645349739.jpg',
      42000,
      5,
    ]
  );

  // Pedidos históricos en distintos meses para el Panel de Ventas (RF5)
  const pedOctubre = await pool.query<{ id: number }>(
    `INSERT INTO pedidos (cooperativa_id, comprador_id, comprador_nombre, comprador_contacto, estado, total, creado_en, actualizado_en)
     VALUES ($1, $2, $3, $4, 'entregado', $5, '2026-10-18T14:30:00Z', '2026-10-19T10:00:00Z') RETURNING id`,
    [idManos, idComprador, 'Martín Quispe', '+54 9 388 504-1122', 93400]
  );
  await pool.query(
    `INSERT INTO items_pedido (pedido_id, producto_id, cantidad, precio_unitario)
     VALUES ($1, $2, 1, 68500), ($1, $3, 1, 24900)`,
    [pedOctubre.rows[0].id, p1.rows[0].id, p2.rows[0].id]
  );

  const pedNoviembre = await pool.query<{ id: number }>(
    `INSERT INTO pedidos (cooperativa_id, comprador_id, comprador_nombre, comprador_contacto, estado, total, creado_en, actualizado_en)
     VALUES ($1, $2, $3, $4, 'preparado', $5, '2026-11-22T16:15:00Z', '2026-11-22T18:00:00Z') RETURNING id`,
    [idManos, idComprador, 'Lucía Mamani', '+54 9 388 412-8890', 137000]
  );
  await pool.query(
    `INSERT INTO items_pedido (pedido_id, producto_id, cantidad, precio_unitario)
     VALUES ($1, $2, 2, 68500)`,
    [pedNoviembre.rows[0].id, p1.rows[0].id]
  );

  const pedPuna = await pool.query<{ id: number }>(
    `INSERT INTO pedidos (cooperativa_id, comprador_id, comprador_nombre, comprador_contacto, estado, total, creado_en, actualizado_en)
     VALUES ($1, $2, $3, $4, 'recibido', $5, '2026-11-25T11:00:00Z', '2026-11-25T11:00:00Z') RETURNING id`,
    [idPuna, idComprador, 'Martín Quispe', '+54 9 388 504-1122', 25200]
  );
  await pool.query(
    `INSERT INTO items_pedido (pedido_id, producto_id, cantidad, precio_unitario)
     VALUES ($1, $2, 3, 8400)`,
    [pedPuna.rows[0].id, p4.rows[0].id]
  );
}
