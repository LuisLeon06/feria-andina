import { spawn } from 'node:child_process';

const procesos = [];

function iniciarProceso(nombre, comando, argumentos) {
  const proc = spawn(comando, argumentos, {
    stdio: 'inherit',
    shell: true,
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

iniciarProceso('api', 'npx', ['tsx', 'watch', 'server/index.ts']);
iniciarProceso('web', 'npx', ['vite', '--port=3000', '--host=0.0.0.0']);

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
