import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface EstadoLimiteError {
  tieneError: boolean;
  detalle: string;
}

class LimiteErrorRaiz extends React.Component<
  { children: React.ReactNode },
  EstadoLimiteError
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { tieneError: false, detalle: '' };
  }

  static getDerivedStateFromError(error: unknown): EstadoLimiteError {
    const detalle = error instanceof Error ? error.message : String(error);
    return { tieneError: true, detalle };
  }

  override render() {
    if (this.state.tieneError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAF8F5] p-6 text-stone-900">
          <div className="max-w-md w-full bg-white border border-stone-200 rounded-2xl p-6 space-y-4">
            <h1 className="text-lg font-semibold">Se produjo un error en la interfaz</h1>
            <p className="text-xs text-stone-600 font-mono-tabular break-words">
              {this.state.detalle}
            </p>
            <button
              type="button"
              onClick={() => {
                window.localStorage.removeItem('feria_andina_sesion_v1');
                window.location.reload();
              }}
              className="px-4 py-2 bg-amber-800 text-white text-sm font-medium rounded-lg cursor-pointer"
            >
              Reiniciar sesión y recargar
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <LimiteErrorRaiz>
    <App />
  </LimiteErrorRaiz>
);
