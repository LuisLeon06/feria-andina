import React, { useState } from 'react';
import { AlertCircle, LogIn, X } from 'lucide-react';
import { ErrorClienteApi, iniciarSesionApi } from '../services/api';
import { SesionActiva } from '../types/dominio';

interface PropiedadesModalLogin {
  abierto: boolean;
  alCerrar: () => void;
  alAutenticar: (sesion: SesionActiva) => void;
}

interface CuentaDemo {
  etiqueta: string;
  subtitulo: string;
  email: string;
  clave: string;
}

const CUENTAS_PRUEBA: ReadonlyArray<CuentaDemo> = [
  {
    etiqueta: 'Cooperativa · Manos de la Quebrada',
    subtitulo: 'Rosa Vilte (Tilcara)',
    email: 'rosa@manosquebrada.org',
    clave: 'quechua2026',
  },
  {
    etiqueta: 'Cooperativa · Puna Viva',
    subtitulo: 'Juana Choque (Abra Pampa)',
    email: 'juana@punaviva.org',
    clave: 'puna2026',
  },
  {
    etiqueta: 'Comprador · Feria',
    subtitulo: 'Martín Quispe',
    email: 'martin@comprador.com',
    clave: 'comprador2026',
  },
];

export function ModalLogin({ abierto, alCerrar, alAutenticar }: PropiedadesModalLogin) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!abierto) {
    return null;
  }

  const manejarSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setCargando(true);
    try {
      const sesion = await iniciarSesionApi(email, password);
      alAutenticar(sesion);
      setEmail('');
      setPassword('');
      alCerrar();
    } catch (err) {
      if (err instanceof ErrorClienteApi) {
        setError(err.mensaje);
      } else {
        setError('No se pudo conectar con el servidor de autenticación.');
      }
    } finally {
      setCargando(false);
    }
  };

  const completarCuentaDemo = (cuenta: CuentaDemo) => {
    setEmail(cuenta.email);
    setPassword(cuenta.clave);
    setError(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start sm:items-center justify-center overflow-y-auto bg-stone-950/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-login"
    >
      <div className="my-auto w-full max-w-md rounded-2xl bg-white border border-stone-200 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 bg-[#FAF8F5]">
          <div>
            <h2 id="titulo-modal-login" className="text-lg font-semibold text-stone-900">
              Ingresar a Feria Andina
            </h2>
            <p className="text-xs text-stone-600 mt-0.5">
              Accedé como cooperativa o como comprador
            </p>
          </div>
          <button
            type="button"
            onClick={alCerrar}
            className="p-2 text-stone-500 hover:text-stone-900 rounded-lg hover:bg-stone-200/60 transition-colors cursor-pointer"
            aria-label="Cerrar ventana de ingreso"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-700" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={manejarSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-medium text-stone-700 mb-1"
              >
                Correo electrónico
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ejemplo@cooperativa.org"
                className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:border-amber-800"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-medium text-stone-700 mb-1"
              >
                Contraseña
              </label>
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:border-amber-800"
              />
            </div>

            <button
              type="submit"
              disabled={cargando}
              className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-amber-800 hover:bg-amber-900 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
            >
              <LogIn className="h-4 w-4 shrink-0" />
              <span>{cargando ? 'Verificando...' : 'Iniciar sesión'}</span>
            </button>
          </form>

          <div className="pt-4 border-t border-stone-200 space-y-2">
            <p className="text-xs font-medium text-stone-600">
              Cuentas de prueba precargadas (clic para completar):
            </p>
            <div className="grid grid-cols-1 gap-2">
              {CUENTAS_PRUEBA.map((cuenta) => (
                <button
                  key={cuenta.email}
                  type="button"
                  onClick={() => completarCuentaDemo(cuenta)}
                  className="text-left px-3 py-2 rounded-lg border border-stone-200 bg-[#FAF8F5] hover:bg-stone-100 transition-colors cursor-pointer"
                >
                  <span className="block text-xs font-semibold text-stone-900">
                    {cuenta.etiqueta}
                  </span>
                  <span className="block text-[11px] text-stone-500 font-mono-tabular">
                    {cuenta.subtitulo} · {cuenta.email}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
