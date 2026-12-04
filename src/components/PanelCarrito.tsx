import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { crearPedidoApi, ErrorClienteApi } from '../services/api';
import { useCarrito } from '../store/carritoStore';
import { Pedido, SesionActiva } from '../types/dominio';
import { formatearMoneda } from './TarjetaProducto';

interface PropiedadesPanelCarrito {
  sesion: SesionActiva | null;
  alSolicitarLogin: () => void;
  alPedidoConfirmado: (pedido: Pedido) => Promise<void>;
}

export function PanelCarrito({
  sesion,
  alSolicitarLogin,
  alPedidoConfirmado,
}: PropiedadesPanelCarrito) {
  const {
    estado,
    cambiarCantidad,
    quitarProducto,
    vaciarCarrito,
    alternarPanelCarrito,
    totalUnidadesCarrito,
    montoTotalCarrito,
    cooperativaCarritoId,
    cooperativaCarritoNombre,
  } = useCarrito();

  const [clienteTelefono, setClienteTelefono] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [errorServidor, setErrorServidor] = useState<string | null>(null);
  const [mensajeConfirmacion, setMensajeConfirmacion] = useState<string | null>(null);

  if (!estado.carritoAbierto) {
    return null;
  }

  const esComprador = sesion?.usuario.rol === 'comprador';

  const manejarConfirmarPedido = async (evento: React.FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    setErrorServidor(null);
    setMensajeConfirmacion(null);

    if (!sesion || !esComprador || !cooperativaCarritoId) {
      return;
    }

    setEnviando(true);
    try {
      const contactoFinal =
        clienteTelefono.trim() || sesion.usuario.telefono || sesion.usuario.email;

      const pedidoCreado = await crearPedidoApi(sesion.token, {
        cooperativaId: cooperativaCarritoId,
        compradorContacto: contactoFinal,
        items: estado.itemsCarrito.map((i) => ({
          productoId: i.producto.id,
          cantidad: i.cantidad,
        })),
      });

      vaciarCarrito();
      setClienteTelefono('');
      await alPedidoConfirmado(pedidoCreado);
      setMensajeConfirmacion(
        `Pedido #${pedidoCreado.id} confirmado en estado "${pedidoCreado.estado}" para ${pedidoCreado.cooperativaNombre}.`
      );
    } catch (err) {
      if (err instanceof ErrorClienteApi) {
        setErrorServidor(err.mensaje);
      } else {
        setErrorServidor('No se pudo registrar el pedido. Intentá nuevamente.');
      }
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-stone-950/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Carrito de compras"
    >
      <div className="relative flex h-full w-full max-w-md flex-col bg-[#FAF8F5] shadow-2xl border-l border-stone-200">
        <div className="flex items-center justify-between px-6 py-5 border-b border-stone-200 bg-white">
          <div>
            <h2 className="text-lg font-semibold text-stone-900">Carrito de Compras</h2>
            <p className="text-xs text-stone-500 mt-0.5">
              {cooperativaCarritoNombre ? (
                <>
                  Pedido exclusivo para <strong>{cooperativaCarritoNombre}</strong>
                </>
              ) : (
                <>
                  <span className="font-mono-tabular">{totalUnidadesCarrito}</span> productos
                  seleccionados
                </>
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setErrorServidor(null);
              setMensajeConfirmacion(null);
              alternarPanelCarrito(false);
            }}
            className="p-2 text-stone-500 hover:text-stone-900 rounded-lg hover:bg-stone-100 transition-colors cursor-pointer"
            aria-label="Cerrar carrito"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {mensajeConfirmacion && (
            <div
              role="status"
              className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-sm flex items-start gap-3"
            >
              <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Pedido registrado con éxito</p>
                <p className="text-xs text-emerald-800 mt-1">{mensajeConfirmacion}</p>
              </div>
            </div>
          )}

          {(errorServidor || estado.avisoCarrito) && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-950 text-xs flex items-start gap-2.5"
            >
              <AlertCircle className="h-4 w-4 text-red-700 shrink-0 mt-0.5" />
              <span>{errorServidor ?? estado.avisoCarrito}</span>
            </div>
          )}

          {estado.itemsCarrito.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <div className="h-12 w-12 rounded-full bg-stone-200/70 flex items-center justify-center text-stone-600 mb-3">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <p className="text-base font-medium text-stone-800">Tu carrito está vacío</p>
              <p className="text-xs text-stone-500 max-w-xs mt-1">
                Seleccioná productos de una cooperativa desde el catálogo para armar tu pedido.
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-stone-500">
                  Detalle de productos ({totalUnidadesCarrito}{' '}
                  {totalUnidadesCarrito === 1 ? 'unidad' : 'unidades'})
                </span>
                <button
                  type="button"
                  onClick={vaciarCarrito}
                  className="text-xs text-stone-500 hover:text-red-700 transition-colors cursor-pointer"
                >
                  Vaciar carrito
                </button>
              </div>

              <ul className="divide-y divide-stone-200 bg-white border border-stone-200 rounded-xl overflow-hidden">
                {estado.itemsCarrito.map(({ producto, cantidad }) => {
                  const subtotal = producto.precio * cantidad;
                  const limiteAlcanzado = cantidad >= producto.stockDisponible;

                  return (
                    <li key={producto.id} className="p-4 flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-sm font-semibold text-stone-900">
                            {producto.nombre}
                          </h3>
                          <p className="text-xs text-stone-500 mt-0.5">
                            {producto.cooperativaNombre} · {formatearMoneda(producto.precio)} c/u
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => quitarProducto(producto.id)}
                          className="p-1.5 text-stone-400 hover:text-red-700 rounded-md hover:bg-stone-100 transition-colors cursor-pointer"
                          aria-label={`Quitar ${producto.nombre}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <div className="inline-flex items-center border border-stone-200 rounded-lg bg-stone-50">
                          <button
                            type="button"
                            onClick={() => cambiarCantidad(producto.id, cantidad - 1)}
                            className="p-2 text-stone-700 hover:bg-stone-200/60 rounded-l-lg transition-colors cursor-pointer"
                            aria-label="Disminuir cantidad"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="px-3 text-xs font-semibold font-mono-tabular text-stone-900">
                            {cantidad}
                          </span>
                          <button
                            type="button"
                            onClick={() => cambiarCantidad(producto.id, cantidad + 1)}
                            disabled={limiteAlcanzado}
                            className="p-2 text-stone-700 hover:bg-stone-200/60 disabled:opacity-40 disabled:cursor-not-allowed rounded-r-lg transition-colors cursor-pointer"
                            aria-label="Aumentar cantidad"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold font-mono-tabular text-stone-900">
                          {formatearMoneda(subtotal)}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>

        {estado.itemsCarrito.length > 0 && (
          <div className="p-6 bg-white border-t border-stone-200 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-stone-100">
              <span className="text-sm text-stone-600">Total del pedido</span>
              <span className="text-xl font-bold font-mono-tabular text-stone-900">
                {formatearMoneda(montoTotalCarrito)}
              </span>
            </div>

            {!sesion ? (
              <div className="space-y-3">
                <p className="text-xs text-stone-600">
                  Para confirmar tu pedido necesitás iniciar sesión con una cuenta de rol{' '}
                  <strong>comprador</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    alternarPanelCarrito(false);
                    alSolicitarLogin();
                  }}
                  className="w-full min-h-[42px] py-2.5 px-4 bg-amber-800 hover:bg-amber-900 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
                >
                  Iniciar sesión como comprador
                </button>
              </div>
            ) : !esComprador ? (
              <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-3">
                Estás conectado como cooperativa ({sesion.usuario.cooperativaNombre}). Para
                realizar una compra, ingresá con una cuenta de rol comprador.
              </p>
            ) : (
              <form onSubmit={manejarConfirmarPedido} className="space-y-3">
                <div>
                  <label
                    htmlFor="telefono-comprador"
                    className="block text-xs font-medium text-stone-700 mb-1"
                  >
                    WhatsApp o teléfono de contacto ({sesion.usuario.nombre})
                  </label>
                  <input
                    id="telefono-comprador"
                    type="text"
                    value={clienteTelefono}
                    onChange={(e) => setClienteTelefono(e.target.value)}
                    placeholder={sesion.usuario.telefono ?? 'Ej. +54 9 388 504-1122'}
                    className="w-full px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:border-amber-800"
                  />
                </div>

                <button
                  type="submit"
                  disabled={enviando}
                  className="w-full min-h-[44px] py-3 px-4 bg-amber-800 hover:bg-amber-900 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
                >
                  {enviando ? 'Confirmando pedido...' : 'Confirmar pedido'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
