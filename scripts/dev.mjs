import { spawn } from 'node:child_process';

const procesos = [];

function iniciarComando(nombre, lineaComando) {
  const proc = spawn(lineaComando, {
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

console.log('Iniciando Feria Andina -> Frontend: http://localhost:3000/ | API: http://localhost:3001/api/salud');
iniciarComando('api', 'npx tsx watch server/index.ts');
iniciarComando('web', 'npx vite --port=3000 --host=0.0.0.0');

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
