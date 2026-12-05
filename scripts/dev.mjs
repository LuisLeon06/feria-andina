import { spawn } from 'node:child_process';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const procesos = [];

function iniciarNode(nombre, scriptRelativo, args = []) {
  const rutaScript = path.join(raiz, scriptRelativo);
  const proc = spawn(process.execPath, [rutaScript, ...args], {
    cwd: raiz,
    stdio: 'inherit',
    env: { ...process.env },
  });

  proc.on('exit', (codigo) => {
    if (codigo !== 0 && codigo !== null) {
      console.error(`[${nombre}] finalizó con código ${codigo}`);
    }
  });

  procesos.push(proc);
  return proc;
}

function esperarApiLista(intentosRestantes = 30) {
  return new Promise((resolve) => {
    const req = http.get('http://127.0.0.1:3001/api/salud', (res) => {
      res.resume();
      if (res.statusCode === 200) {
        resolve(true);
        return;
      }
      reintentar();
    });

    req.on('error', reintentar);
    req.setTimeout(500, () => {
      req.destroy();
      reintentar();
    });

    function reintentar() {
      if (intentosRestantes <= 1) {
        resolve(false);
        return;
      }
      setTimeout(() => {
        esperarApiLista(intentosRestantes - 1).then(resolve);
      }, 250);
    }
  });
}

async function main() {
  iniciarNode('api', 'node_modules/tsx/dist/cli.mjs', ['watch', 'server/index.ts']);
  await esperarApiLista();
  iniciarNode('web', 'node_modules/vite/bin/vite.js', ['--port=3000', '--host', '--open']);
}

function cerrarTodo() {
  for (const proc of procesos) {
    if (!proc.killed) {
      proc.kill();
    }
  }
  process.exit(0);
}

process.on('SIGINT', cerrarTodo);
process.on('SIGTERM', cerrarTodo);

main();
