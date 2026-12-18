import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Edit3,
  Package,
  Plus,
  Trash2,
} from 'lucide-react';
import { IMAGENES_CATEGORIA_DEFECTO } from '../data/catalogoInicial';
import {
  actualizarProductoApi,
  cambiarEstadoPedidoApi,
  crearProductoApi,
  eliminarProductoApi,
  ErrorClienteApi,
  obtenerResumenVentasApi,
} from '../services/api';
import {
  CategoriaProducto,
  EntradaFormularioProducto,
  EstadoPedido,
  Pedido,
  Producto,
  ResumenVentas,
  SesionActiva,
} from '../types/dominio';
import { formatearMoneda } from './TarjetaProducto';

interface PropiedadesPanelCooperativa {
  sesion: SesionActiva;
  productosPropios: Producto[];
  pedidosPropios: Pedido[];
  pestanaInicial?: 'productos' | 'pedidos' | 'ventas';
  alActualizarDatos: () => Promise<void>;
}

const CATEGORIAS: CategoriaProducto[] = ['Textiles', 'Cerámica', 'Alimentos'];

const NOMBRES_MESES: Record<number, string> = {
  1: 'Enero',
  2: 'Febrero',
  3: 'Marzo',
  4: 'Abril',
  5: 'Mayo',
  6: 'Junio',
  7: 'Julio',
  8: 'Agosto',
  9: 'Septiembre',
  10: 'Octubre',
  11: 'Noviembre',
  12: 'Diciembre',
};

export const UMBRAL_STOCK_BAJO = 2;

export type NivelStockVisual = 'sin_stock' | 'stock_bajo' | 'normal';

/**
 * Clasifica el stock disponible de un producto para mostrar alertas visuales
 * en el panel de la cooperativa sin modificar los datos almacenados.
 */
export function obtenerNivelStock(stockDisponible: number): NivelStockVisual {
  if (stockDisponible <= 0) return 'sin_stock';
  if (stockDisponible <= UMBRAL_STOCK_BAJO) return 'stock_bajo';
  return 'normal';
}

function obtenerSiguienteEstado(actual: EstadoPedido): EstadoPedido | null {
  if (actual === 'recibido') return 'preparado';
  if (actual === 'preparado') return 'entregado';
  return null;
}

export function PanelCooperativa({
  sesion,
  productosPropios,
  pedidosPropios,
  pestanaInicial = 'productos',
  alActualizarDatos,
}: PropiedadesPanelCooperativa) {
  const [pestana, setPestana] = useState<'productos' | 'pedidos' | 'ventas'>(pestanaInicial);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [categoria, setCategoria] = useState<CategoriaProducto>('Textiles');
  const [unidad, setUnidad] = useState('pieza');
  const [precio, setPrecio] = useState('');
  const [stockDisponible, setStockDisponible] = useState('');
  const [imagenUrl, setImagenUrl] = useState('');

  const [resumenVentas, setResumenVentas] = useState<ResumenVentas | null>(null);
  const [cargandoVentas, setCargandoVentas] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);
  const [mensajeError, setMensajeError] = useState<string | null>(null);

  useEffect(() => {
    setPestana(pestanaInicial);
  }, [pestanaInicial]);

  const cargarVentas = async () => {
    setCargandoVentas(true);
    try {
      const datos = await obtenerResumenVentasApi(sesion.token);
      setResumenVentas(datos);
    } catch (err) {
      if (err instanceof ErrorClienteApi) {
        setMensajeError(err.mensaje);
      }
    } finally {
      setCargandoVentas(false);
    }
  };

  useEffect(() => {
    if (pestana === 'ventas') {
      void cargarVentas();
    }
  }, [pestana, sesion.token, pedidosPropios.length]);

  const limpiarFormulario = () => {
    setEditandoId(null);
    setNombre('');
    setDescripcion('');
    setCategoria('Textiles');
    setUnidad('pieza');
    setPrecio('');
    setStockDisponible('');
    setImagenUrl('');
  };

  const iniciarEdicion = (prod: Producto) => {
    setEditandoId(prod.id);
    setNombre(prod.nombre);
    setDescripcion(prod.descripcion);
    setCategoria(prod.categoria);
    setUnidad(prod.unidad);
    setPrecio(String(prod.precio));
    setStockDisponible(String(prod.stockDisponible));
    setImagenUrl(prod.imagenUrl);
    setMensajeError(null);
    setMensajeExito(null);
  };

  const manejarGuardarProducto = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMensajeError(null);
    setMensajeExito(null);
    setGuardando(true);

    const payload: EntradaFormularioProducto = {
      nombre: nombre.trim(),
      descripcion: descripcion.trim(),
      categoria,
      unidad: unidad.trim() || 'pieza',
      imagenUrl: imagenUrl.trim() || IMAGENES_CATEGORIA_DEFECTO[categoria] || '',
      precio: Number(precio),
      stockDisponible: Number(stockDisponible),
    };

    try {
      if (editandoId !== null) {
        await actualizarProductoApi(sesion.token, editandoId, payload);
        setMensajeExito('Producto actualizado correctamente.');
      } else {
        await crearProductoApi(sesion.token, payload);
        setMensajeExito('Producto publicado en el catálogo de la cooperativa.');
      }
      limpiarFormulario();
      await alActualizarDatos();
    } catch (err) {
      setMensajeError(
        err instanceof ErrorClienteApi ? err.mensaje : 'Error al guardar el producto.'
      );
    } finally {
      setGuardando(false);
    }
  };

  const manejarEliminarProducto = async (prod: Producto) => {
    setMensajeError(null);
    setMensajeExito(null);
    try {
      await eliminarProductoApi(sesion.token, prod.id);
      if (editandoId === prod.id) {
        limpiarFormulario();
      }
      setMensajeExito(`Producto "${prod.nombre}" eliminado del catálogo.`);
      await alActualizarDatos();
    } catch (err) {
      setMensajeError(
        err instanceof ErrorClienteApi ? err.mensaje : 'No se pudo eliminar el producto.'
      );
    }
  };

  const manejarAvanzarEstado = async (pedido: Pedido) => {
    const siguiente = obtenerSiguienteEstado(pedido.estado);
    if (!siguiente) return;
    setMensajeError(null);
    setMensajeExito(null);

    try {
      await cambiarEstadoPedidoApi(sesion.token, pedido.id, siguiente);
      setMensajeExito(`Pedido #${pedido.id} actualizado a estado "${siguiente}".`);
      await alActualizarDatos();
    } catch (err) {
      setMensajeError(
        err instanceof ErrorClienteApi ? err.mensaje : 'No se pudo cambiar el estado.'
      );
    }
  };

  const maximoIngresoProducto =
    resumenVentas && resumenVentas.ventasPorProducto.length > 0
      ? Math.max(...resumenVentas.ventasPorProducto.map((v) => v.ingresosTotales), 1)
      : 1;

  return (
    <section
      id="gestion-cooperativa"
      className="bg-white border border-stone-200 rounded-2xl p-5 sm:p-8 space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-stone-200">
        <div>
          <p className="text-xs font-medium text-amber-900">
            Gestión exclusiva de cooperativa autenticada
          </p>
          <h2 className="text-2xl font-semibold text-stone-900 mt-0.5">
            {sesion.usuario.cooperativaNombre}
          </h2>
          <p className="text-xs text-stone-500 mt-1">
            Coordinación: {sesion.usuario.nombre} · Datos aislados de otras cooperativas
          </p>
        </div>

        <div
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-stone-100 rounded-xl"
          role="tablist"
          aria-label="Secciones de la cooperativa"
        >
          <button
            type="button"
            role="tab"
            aria-selected={pestana === 'productos'}
            onClick={() => setPestana('productos')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
              pestana === 'productos'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Package className="h-3.5 w-3.5" />
            <span>Mis Productos ({productosPropios.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={pestana === 'pedidos'}
            onClick={() => setPestana('pedidos')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
              pestana === 'pedidos'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <span>Pedidos ({pedidosPropios.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={pestana === 'ventas'}
            onClick={() => setPestana('ventas')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
              pestana === 'ventas'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            <span>Panel de Ventas</span>
          </button>
        </div>
      </div>

      {mensajeExito && (
        <div
          role="status"
          className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-xs flex items-center gap-2.5"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
          <span>{mensajeExito}</span>
        </div>
      )}

      {mensajeError && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-950 text-xs flex items-center gap-2.5"
        >
          <AlertCircle className="h-4 w-4 text-red-700 shrink-0" />
          <span>{mensajeError}</span>
        </div>
      )}

      {/* RF2: Gestión de Productos */}
      {pestana === 'productos' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={manejarGuardarProducto}
            className="lg:col-span-5 bg-[#FAF8F5] border border-stone-200 rounded-xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-stone-900">
                {editandoId !== null ? 'Modificar producto' : 'Publicar nuevo producto'}
              </h3>
              {editandoId !== null && (
                <button
                  type="button"
                  onClick={limpiarFormulario}
                  className="text-xs text-stone-600 hover:text-stone-900 underline cursor-pointer"
                >
                  Cancelar edición
                </button>
              )}
            </div>

            <div>
              <label
                htmlFor="prod-nombre"
                className="block text-xs font-medium text-stone-700 mb-1"
              >
                Nombre del producto
              </label>
              <input
                id="prod-nombre"
                type="text"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. Ruana de Oveja Criolla"
                className="w-full px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg focus:outline-none focus:border-amber-800"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="prod-categoria"
                  className="block text-xs font-medium text-stone-700 mb-1"
                >
                  Categoría
                </label>
                <select
                  id="prod-categoria"
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value as CategoriaProducto)}
                  className="w-full px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg focus:outline-none focus:border-amber-800"
                >
                  {CATEGORIAS.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="prod-unidad"
                  className="block text-xs font-medium text-stone-700 mb-1"
                >
                  Unidad de venta
                </label>
                <input
                  id="prod-unidad"
                  type="text"
                  required
                  value={unidad}
                  onChange={(e) => setUnidad(e.target.value)}
                  placeholder="pieza, kg, juego"
                  className="w-full px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg focus:outline-none focus:border-amber-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="prod-precio"
                  className="block text-xs font-medium text-stone-700 mb-1"
                >
                  Precio (ARS)
                </label>
                <input
                  id="prod-precio"
                  type="number"
                  min={0}
                  step="1"
                  required
                  value={precio}
                  onChange={(e) => setPrecio(e.target.value)}
                  placeholder="25000"
                  className="w-full px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg font-mono-tabular focus:outline-none focus:border-amber-800"
                />
              </div>

              <div>
                <label
                  htmlFor="prod-stock"
                  className="block text-xs font-medium text-stone-700 mb-1"
                >
                  Cantidad disponible
                </label>
                <input
                  id="prod-stock"
                  type="number"
                  min={0}
                  step="1"
                  required
                  value={stockDisponible}
                  onChange={(e) => setStockDisponible(e.target.value)}
                  placeholder="10"
                  className="w-full px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg font-mono-tabular focus:outline-none focus:border-amber-800"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="prod-descripcion"
                className="block text-xs font-medium text-stone-700 mb-1"
              >
                Descripción artesanal
              </label>
              <textarea
                id="prod-descripcion"
                rows={2}
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Materiales, técnica de elaboración y origen..."
                className="w-full px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg focus:outline-none focus:border-amber-800"
              />
            </div>

            <button
              type="submit"
              disabled={guardando}
              className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-amber-800 hover:bg-amber-900 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>
                {guardando
                  ? 'Guardando...'
                  : editandoId !== null
                  ? 'Guardar cambios'
                  : 'Publicar producto'}
              </span>
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            <h3 className="text-base font-semibold text-stone-900">
              Inventario publicado por tu cooperativa
            </h3>

            {productosPropios.length === 0 ? (
              <p className="text-sm text-stone-500 py-8 text-center border border-dashed border-stone-200 rounded-xl">
                Todavía no hay productos cargados en tu catálogo.
              </p>
            ) : (
              <div className="overflow-x-auto border border-stone-200 rounded-xl">
                <table className="tabla-adaptable w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-stone-200 bg-stone-50 text-xs font-medium text-stone-500">
                      <th className="py-3 px-4">Producto</th>
                      <th className="py-3 px-4">Precio</th>
                      <th className="py-3 px-4">Stock</th>
                      <th className="py-3 px-4 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200 text-sm">
                    {productosPropios.map((prod) => (
                      <tr key={prod.id} className="hover:bg-stone-50/70">
                        <td data-etiqueta="Producto" className="py-3 px-4">
                          <div>
                            <span className="font-medium text-stone-900 block">
                              {prod.nombre}
                            </span>
                            <span className="text-xs text-stone-500">
                              {prod.categoria} · {prod.unidad}
                            </span>
                          </div>
                        </td>
                        <td data-etiqueta="Precio" className="py-3 px-4 font-mono-tabular whitespace-nowrap">
                          {formatearMoneda(prod.precio)}
                        </td>
                        <td data-etiqueta="Stock" className="py-3 px-4 font-mono-tabular whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <span>{prod.stockDisponible} u.</span>
                            {obtenerNivelStock(prod.stockDisponible) === 'sin_stock' && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-red-100 text-red-800">
                                Sin stock
                              </span>
                            )}
                            {obtenerNivelStock(prod.stockDisponible) === 'stock_bajo' && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-100 text-amber-900">
                                Stock bajo
                              </span>
                            )}
                          </div>
                        </td>
                        <td data-etiqueta="Acciones" className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex flex-wrap items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => iniciarEdicion(prod)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:text-stone-900 bg-stone-100 hover:bg-stone-200 rounded-md transition-colors cursor-pointer"
                              aria-label={`Editar ${prod.nombre}`}
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                              <span>Editar</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => void manejarEliminarProducto(prod)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:text-red-900 bg-red-50 hover:bg-red-100 rounded-md transition-colors cursor-pointer"
                              aria-label={`Eliminar ${prod.nombre}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Eliminar</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* RF4: Gestión de Estados recibido -> preparado -> entregado */}
      {pestana === 'pedidos' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-stone-900">
                Pedidos recibidos por {sesion.usuario.cooperativaNombre}
              </h3>
              <p className="text-xs text-stone-500">
                Secuencia obligatoria de preparación: recibido → preparado → entregado
              </p>
            </div>
          </div>

          {pedidosPropios.length === 0 ? (
            <p className="text-sm text-stone-500 py-8 text-center border border-dashed border-stone-200 rounded-xl">
              Aún no ingresaron pedidos para tu cooperativa.
            </p>
          ) : (
            <div className="overflow-x-auto border border-stone-200 rounded-xl">
              <table className="tabla-adaptable w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-stone-200 bg-stone-50 text-xs font-medium text-stone-500">
                    <th className="py-3 px-4">Pedido</th>
                    <th className="py-3 px-4">Comprador</th>
                    <th className="py-3 px-4">Detalle</th>
                    <th className="py-3 px-4">Estado actual</th>
                    <th className="py-3 px-4 text-right">Total</th>
                    <th className="py-3 px-4 text-right">Siguiente paso</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200 text-sm">
                  {pedidosPropios.map((ped) => {
                    const siguiente = obtenerSiguienteEstado(ped.estado);
                    return (
                      <tr key={ped.id} className="hover:bg-stone-50/70">
                        <td data-etiqueta="Pedido" className="py-3.5 px-4 font-mono-tabular font-semibold text-stone-900 whitespace-nowrap">
                          #{ped.id}
                        </td>
                        <td data-etiqueta="Comprador" className="py-3.5 px-4">
                          <div>
                            <span className="font-medium text-stone-900 block">
                              {ped.compradorNombre}
                            </span>
                            <span className="text-xs text-stone-500 font-mono-tabular">
                              {ped.compradorContacto}
                            </span>
                          </div>
                        </td>
                        <td data-etiqueta="Detalle" className="py-3.5 px-4 text-xs text-stone-700">
                          {ped.items
                            .map((i) => `${i.cantidad}x ${i.productoNombre}`)
                            .join(' · ')}
                        </td>
                        <td data-etiqueta="Estado actual" className="py-3.5 px-4 whitespace-nowrap">
                          <span className="text-xs font-semibold text-stone-800 capitalize">
                            {ped.estado}
                          </span>
                        </td>
                        <td data-etiqueta="Total" className="py-3.5 px-4 text-right font-mono-tabular font-semibold whitespace-nowrap">
                          {formatearMoneda(ped.total)}
                        </td>
                        <td data-etiqueta="Siguiente paso" className="py-3.5 px-4 text-right whitespace-nowrap">
                          {siguiente ? (
                            <button
                              type="button"
                              onClick={() => void manejarAvanzarEstado(ped)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-800 hover:bg-amber-900 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer"
                            >
                              <span>Marcar {siguiente}</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          ) : (
                            <span className="text-xs text-emerald-800 font-medium">
                              Completado
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* RF5: Panel de Ventas por Producto y por Mes */}
      {pestana === 'ventas' && (
        <div className="space-y-6">
          {cargandoVentas || !resumenVentas ? (
            <p className="text-sm text-stone-500 py-8 text-center">
              Consultando métricas de ventas en la base de datos...
            </p>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-[#FAF8F5] border border-stone-200">
                  <span className="block text-xs text-stone-500">Ingresos acumulados</span>
                  <span className="text-2xl font-bold font-mono-tabular text-stone-900">
                    {formatearMoneda(resumenVentas.totalRecaudado)}
                  </span>
                </div>
                <div className="p-4 rounded-xl bg-[#FAF8F5] border border-stone-200">
                  <span className="block text-xs text-stone-500">Pedidos registrados</span>
                  <span className="text-2xl font-bold font-mono-tabular text-stone-900">
                    {resumenVentas.totalPedidos}
                  </span>
                </div>
                <div className="p-4 rounded-xl bg-[#FAF8F5] border border-stone-200">
                  <span className="block text-xs text-stone-500">Unidades vendidas</span>
                  <span className="text-2xl font-bold font-mono-tabular text-amber-800">
                    {resumenVentas.totalUnidadesVendidas}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="border border-stone-200 rounded-xl p-5 space-y-4">
                  <div>
                    <h3 className="text-base font-semibold text-stone-900">
                      Ventas por producto
                    </h3>
                    <p className="text-xs text-stone-500">
                      Productos con mayor volumen vendido en tu cooperativa
                    </p>
                  </div>

                  {resumenVentas.ventasPorProducto.length === 0 ? (
                    <p className="text-xs text-stone-500 py-4">Sin ventas registradas aún.</p>
                  ) : (
                    <ul className="space-y-4">
                      {resumenVentas.ventasPorProducto.map((item) => {
                        const porcentaje = Math.round(
                          (item.ingresosTotales / maximoIngresoProducto) * 100
                        );
                        return (
                          <li key={item.productoId} className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2 text-sm">
                              <span className="font-medium text-stone-900">
                                {item.productoNombre}
                              </span>
                              <span className="font-mono-tabular font-semibold text-stone-900 whitespace-nowrap">
                                {formatearMoneda(item.ingresosTotales)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-xs text-stone-500">
                              <span>{item.unidadesVendidas} unidades vendidas</span>
                              <span className="font-mono-tabular">{porcentaje}%</span>
                            </div>
                            <div className="h-2 w-full bg-stone-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-amber-800 rounded-full"
                                style={{ width: `${Math.max(porcentaje, 6)}%` }}
                              />
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                <div className="border border-stone-200 rounded-xl p-5 space-y-4">
                  <div>
                    <h3 className="text-base font-semibold text-stone-900">Ventas por mes</h3>
                    <p className="text-xs text-stone-500">
                      Evolución mensual real calculada desde los pedidos de la base de datos
                    </p>
                  </div>

                  {resumenVentas.ventasPorMes.length === 0 ? (
                    <p className="text-xs text-stone-500 py-4">Sin períodos registrados aún.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="tabla-adaptable w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-stone-200 text-xs font-medium text-stone-500">
                            <th className="py-2.5 pr-3">Mes</th>
                            <th className="py-2.5 px-3">Pedidos</th>
                            <th className="py-2.5 pl-3 text-right">Facturación</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-200 text-sm">
                          {resumenVentas.ventasPorMes.map((mesItem) => (
                            <tr key={mesItem.periodo}>
                              <td data-etiqueta="Mes" className="py-3 pr-3 font-medium text-stone-900">
                                <div>
                                  {NOMBRES_MESES[mesItem.mes] ?? `Mes ${mesItem.mes}`}{' '}
                                  {mesItem.anio}
                                  <span className="block text-[11px] font-mono-tabular text-stone-500">
                                    {mesItem.periodo}
                                  </span>
                                </div>
                              </td>
                              <td data-etiqueta="Pedidos" className="py-3 px-3 font-mono-tabular text-stone-700">
                                {mesItem.cantidadPedidos}
                              </td>
                              <td data-etiqueta="Facturación" className="py-3 pl-3 text-right font-mono-tabular font-semibold text-stone-900 whitespace-nowrap">
                                {formatearMoneda(mesItem.ingresosTotales)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}
