import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { crearApp } from './app.ts';
import { crearConexionBaseDatos, inicializarBaseDatos } from './db/conexion.ts';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const puerto = Number(process.env.PORT || process.env.API_PORT || 3001);

async function iniciarServidor(): Promise<void> {
  let conexion = crearConexionBaseDatos();

  if (conexion.motor === 'postgresql') {
    try {
      await inicializarBaseDatos(conexion.pool);
    } catch (error) {
      if (process.env.NODE_ENV === 'production') {
        throw error;
      }
      console.warn(
        '[Feria Andina API] No se pudo conectar a DATABASE_URL local; activando motor PostgreSQL compatible en memoria (pg-mem) para desarrollo.'
      );
      await conexion.pool.end().catch(() => undefined);
      conexion = crearConexionBaseDatos('pg-mem');
      await inicializarBaseDatos(conexion.pool);
    }
  } else {
    await inicializarBaseDatos(conexion.pool);
  }

  const app = crearApp(conexion.pool, conexion.motor);

  const distDir = path.join(raiz, 'dist');
  if (process.env.NODE_ENV === 'production' && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(puerto, '0.0.0.0', () => {
    console.log(
      `[Feria Andina API] Escuchando en http://localhost:${puerto} (motor: ${conexion.motor})`
    );
  });
}

iniciarServidor().catch((err: unknown) => {
  console.error('[Feria Andina API] Error fatal al iniciar:', err);
  process.exit(1);
});
