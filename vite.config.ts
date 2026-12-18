/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig, type Connect, type Plugin } from 'vite';

const raizProyecto = path.dirname(fileURLToPath(import.meta.url));

// Otros proyectos servidos antes en este mismo puerto (p. ej. PWAs con vite-plugin-pwa)
// pueden dejar un Service Worker que intercepta la navegación y deja la pantalla en blanco.
// Cuando el navegador busca actualizaciones de ese SW, respondemos con uno que se desinstala.
const RUTA_SERVICE_WORKER = /^\/(?:[\w-]*-)?(?:sw|service-?worker)\.js$/i;
const SERVICE_WORKER_AUTODESTRUCTIVO = `self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (evento) => {
  evento.waitUntil((async () => {
    const claves = await caches.keys();
    await Promise.all(claves.map((clave) => caches.delete(clave)));
    await self.registration.unregister();
    const ventanas = await self.clients.matchAll({ type: 'window' });
    ventanas.forEach((ventana) => ventana.navigate(ventana.url));
  })());
});
`;

const desinstalarServiceWorkersAjenos: Connect.NextHandleFunction = (req, res, next) => {
  const ruta = (req.url ?? '').split('?')[0];
  if (!RUTA_SERVICE_WORKER.test(ruta)) {
    next();
    return;
  }
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/javascript; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Service-Worker-Allowed', '/');
  res.end(SERVICE_WORKER_AUTODESTRUCTIVO);
};

// En desarrollo, cada carga del HTML vacía la caché HTTP del origen para que el navegador
// nunca reutilice dependencias pre-empaquetadas viejas (servidas como `immutable`).
const vaciarCacheNavegador: Connect.NextHandleFunction = (req, res, next) => {
  const ruta = (req.url ?? '').split('?')[0];
  const esDocumento = req.headers['sec-fetch-dest'] === 'document' || ruta === '/' || ruta === '/index.html';
  if (req.method === 'GET' && esDocumento) {
    res.setHeader('Clear-Site-Data', '"cache"');
  }
  next();
};

function limpiarServiceWorkersAjenos(): Plugin {
  return {
    name: 'limpiar-service-workers-ajenos',
    configureServer(servidor) {
      servidor.middlewares.use(desinstalarServiceWorkersAjenos);
      servidor.middlewares.use(vaciarCacheNavegador);
    },
    configurePreviewServer(servidor) {
      servidor.middlewares.use(desinstalarServiceWorkersAjenos);
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      limpiarServiceWorkersAjenos(),
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(raizProyecto, 'dist');
          const srcAssets = path.resolve(raizProyecto, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
    ],
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      alias: {
        '@': path.resolve(raizProyecto, '.'),
      },
    },
    server: {
      host: true,
      port: 3000,
      hmr: true,
      proxy: {
        '/api': {
          target: `http://127.0.0.1:${process.env.API_PORT || '3001'}`,
          changeOrigin: true,
        },
        '/productos': {
          target: `http://127.0.0.1:${process.env.API_PORT || '3001'}`,
          changeOrigin: true,
        },
      },
    },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: ['./tests/setup.ts'],
      include: ['tests/**/*.test.{ts,tsx}', 'web/src/**/*.test.{ts,tsx}'],
    },
  };
});
