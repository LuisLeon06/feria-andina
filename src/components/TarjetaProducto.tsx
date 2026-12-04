import React, { useState } from 'react';
import { Check, Plus, ShoppingBag } from 'lucide-react';
import { Producto } from '../types/dominio';

interface PropiedadesTarjetaProducto {
  producto: Producto;
  cantidadEnCarrito: number;
  alAgregar: (producto: Producto) => void;
  modoSoloLectura?: boolean;
}

export function formatearMoneda(valor: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(valor);
}

export function TarjetaProducto({
  producto,
  cantidadEnCarrito,
  alAgregar,
  modoSoloLectura = false,
}: PropiedadesTarjetaProducto) {
  const [imagenFallida, setImagenFallida] = useState(false);
  const [recienAgregado, setRecienAgregado] = useState(false);

  const stockRestante = Math.max(0, producto.stockDisponible - cantidadEnCarrito);
  const sinStockDisponible = stockRestante <= 0;

  const manejarClickAgregar = () => {
    alAgregar(producto);
    if (!sinStockDisponible) {
      setRecienAgregado(true);
      window.setTimeout(() => {
        setRecienAgregado(false);
      }, 650);
    }
  };

  const mostrarImagen = Boolean(producto.imagenUrl) && !imagenFallida;

  return (
    <article className="group flex flex-col justify-between bg-white border border-stone-200/90 rounded-xl overflow-hidden transition-transform duration-150 hover:-translate-y-0.5">
      <div>
        <div className="relative aspect-[4/3] w-full bg-stone-100 overflow-hidden border-b border-stone-100">
          {mostrarImagen ? (
            <img
              src={producto.imagenUrl}
              alt={producto.nombre}
              referrerPolicy="no-referrer"
              onError={() => setImagenFallida(true)}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-stone-100 to-stone-200 p-6 text-center">
              <ShoppingBag className="h-8 w-8 text-stone-500 mb-2" />
              <span className="text-xs font-medium text-stone-600">
                {producto.cooperativaNombre}
              </span>
            </div>
          )}
        </div>

        <div className="p-5">
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-stone-500 mb-1.5">
            <span>{producto.categoria}</span>
            <span aria-hidden="true">·</span>
            <span>{producto.localidad}</span>
          </div>

          <h3 className="text-base font-semibold text-stone-900 leading-snug mb-1">
            {producto.nombre}
          </h3>

          <p className="text-xs font-medium text-amber-900 mb-3">
            {producto.cooperativaNombre}
          </p>

          <p className="text-sm text-stone-600 leading-relaxed line-clamp-2">
            {producto.descripcion}
          </p>
        </div>
      </div>

      <div className="px-5 pb-5 pt-2 border-t border-stone-100">
        <div className="flex items-center justify-between text-xs text-stone-500 mb-3">
          <span>
            Disponible:{' '}
            <strong className="font-mono-tabular text-stone-800">{stockRestante}</strong> (
            {producto.unidad})
          </span>
          {cantidadEnCarrito > 0 && (
            <span className="font-mono-tabular font-medium text-amber-800">
              En carrito: {cantidadEnCarrito}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-3">
          <div>
            <span className="block text-xs text-stone-500">Precio unitario</span>
            <span className="text-lg font-semibold text-stone-900 font-mono-tabular">
              {formatearMoneda(producto.precio)}
            </span>
          </div>

          {!modoSoloLectura && (
            <button
              type="button"
              onClick={manejarClickAgregar}
              disabled={sinStockDisponible}
              className={`inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800 ${
                sinStockDisponible
                  ? 'bg-stone-100 text-stone-400 cursor-not-allowed'
                  : recienAgregado
                  ? 'bg-emerald-800 text-white'
                  : 'bg-amber-800 text-white hover:bg-amber-900'
              }`}
            >
              {sinStockDisponible ? (
                <span>Sin stock</span>
              ) : recienAgregado ? (
                <>
                  <Check className="h-4 w-4 shrink-0" />
                  <span>Agregado</span>
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 shrink-0" />
                  <span>Agregar</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
