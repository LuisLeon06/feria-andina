/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  LogIn,
  LogOut,
  Menu,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { ModalLogin } from './components/ModalLogin';
import { PanelCarrito } from './components/PanelCarrito';
import { PanelCooperativa } from './components/PanelCooperativa';
import { formatearMoneda, TarjetaProducto } from './components/TarjetaProducto';
import { CATALOGO_INICIAL, IMAGEN_HERO_FERIA } from './data/catalogoInicial';
import {
  obtenerCooperativasApi,
  obtenerPedidosApi,
  obtenerProductosApi,
} from './services/api';
import { ProveedorCarrito, useCarrito } from './store/carritoStore';
import {
  CategoriaProducto,
  Cooperativa,
  Pedido,
  Producto,
  SesionActiva,
} from './types/dominio';

type FiltroCategoria = 'Todas' | CategoriaProducto;

const CATEGORIAS_FILTRO: FiltroCategoria[] = ['Todas', 'Textiles', 'Cerámica', 'Alimentos'];
const CLAVE_STORAGE_SESION = 'feria_andina_sesion_v1';

function leerSesionGuardada(): SesionActiva | null {
  try {
    const raw = window.localStorage.getItem(CLAVE_STORAGE_SESION);
    if (!raw) return null;
    const parseado = JSON.parse(raw) as Partial<SesionActiva>;
    if (
      !parseado ||
      typeof parseado.token !== 'string' ||
      !parseado.usuario ||
      typeof parseado.usuario.nombre !== 'string' ||
      (parseado.usuario.rol !== 'cooperativa' && parseado.usuario.rol !== 'comprador')
    ) {
      window.localStorage.removeItem(CLAVE_STORAGE_SESION);
      return null;
    }
    return parseado as SesionActiva;
  } catch {
    return null;
  }
}

function ContenidoFeriaAndina() {
  const {
    estado,
    agregarProducto,
    quitarProducto,
    cambiarCantidad,
    sincronizarCatalogo,
    vaciarCarrito,
    alternarPanelCarrito,
    limpiarAvisoCarrito,
    totalUnidadesCarrito,
    montoTotalCarrito,
    cooperativaCarritoNombre,
  } = useCarrito();

  const [sesion, setSesion] = useState<SesionActiva | null>(() => leerSesionGuardada());
  const [loginAbierto, setLoginAbierto] = useState(false);
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);

  const [cooperativas, setCooperativas] = useState<Cooperativa[]>([]);
  const [catalogo, setCatalogo] = useState<Producto[]>(CATALOGO_INICIAL);
  const [pedidosUsuario, setPedidosUsuario] = useState<Pedido[]>([]);
  const [cargandoDatos, setCargandoDatos] = useState(true);

  const [cooperativaFiltroId, setCooperativaFiltroId] = useState<number | null>(null);
  const [categoriaActiva, setCategoriaActiva] = useState<FiltroCategoria>('Todas');
  const [pestanaCooperativa, setPestanaCooperativa] = useState<
    'productos' | 'pedidos' | 'ventas'
  >('productos');
  const [heroFallido, setHeroFallido] = useState(false);

  const cargarDatosTienda = useCallback(async () => {
    try {
      const [listaCoops, listaProds] = await Promise.all([
        obtenerCooperativasApi(),
        obtenerProductosApi(),
      ]);
      if (Array.isArray(listaCoops)) {
        setCooperativas(listaCoops);
      }
      if (Array.isArray(listaProds)) {
        setCatalogo(listaProds);
        sincronizarCatalogo(listaProds);
      }

      if (sesion?.token) {
        const misPedidos = await obtenerPedidosApi(sesion.token);
        setPedidosUsuario(Array.isArray(misPedidos) ? misPedidos : []);
      } else {
        setPedidosUsuario([]);
      }
    } catch {
      // Mantiene el catálogo inicial de respaldo si aún no inició la API
    } finally {
      setCargandoDatos(false);
    }
  }, [sesion?.token]);

  useEffect(() => {
    void cargarDatosTienda();
  }, [cargarDatosTienda]);

  const manejarAutenticar = (nuevaSesion: SesionActiva) => {
    setSesion(nuevaSesion);
    window.localStorage.setItem(CLAVE_STORAGE_SESION, JSON.stringify(nuevaSesion));
    if (nuevaSesion.usuario.rol === 'cooperativa') {
      vaciarCarrito();
    }
  };

  const manejarCerrarSesion = () => {
    setSesion(null);
    setPedidosUsuario([]);
    window.localStorage.removeItem(CLAVE_STORAGE_SESION);
    setMenuMovilAbierto(false);
  };

  const manejarPedidoConfirmado = async () => {
    await cargarDatosTienda();
  };

  const productosFiltrados = catalogo.filter((prod) => {
    const coincideCoop =
      cooperativaFiltroId === null || prod.cooperativaId === cooperativaFiltroId;
    const coincideCat = categoriaActiva === 'Todas' || prod.categoria === categoriaActiva;
    return coincideCoop && coincideCat;
  });

  const productosDeCooperativaAutenticada =
    sesion?.usuario.rol === 'cooperativa' && sesion.usuario.cooperativaId !== null
      ? catalogo.filter((p) => p.cooperativaId === sesion.usuario.cooperativaId)
      : [];

  const obtenerCantidadEnCarrito = (productoId: number): number => {
    const encontrado = estado.itemsCarrito.find((item) => item.producto.id === productoId);
    return encontrado ? encontrado.cantidad : 0;
  };

  const stockTotalCatalogo = catalogo.reduce(
    (acumulado, prod) => acumulado + prod.stockDisponible,
    0
  );

  const esCooperativa = sesion?.usuario.rol === 'cooperativa';
  const esComprador = sesion?.usuario.rol === 'comprador';

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-stone-900">
      {/* Barra superior con contrato de 3 zonas y soporte responsive móvil */}
      <header className="sticky top-0 z-30 bg-[#FAF8F5]/95 backdrop-blur-sm border-b border-stone-200">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 lg:px-12 py-3.5">
          <a
            href="#inicio"
            className="text-xl font-bold tracking-tight text-stone-900 font-serif-display whitespace-nowrap shrink-0"
          >
            Feria Andina
          </a>

          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600"
          >
            <a
              href="#catalogo"
              className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Catálogo
            </a>
            {esCooperativa ? (
              <>
                <a
                  href="#gestion-cooperativa"
                  onClick={() => setPestanaCooperativa('productos')}
                  className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                >
                  Mis Productos
                </a>
                <a
                  href="#gestion-cooperativa"
                  onClick={() => setPestanaCooperativa('pedidos')}
                  className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                >
                  Pedidos
                </a>
                <a
                  href="#gestion-cooperativa"
                  onClick={() => setPestanaCooperativa('ventas')}
                  className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                >
                  Ventas
                </a>
              </>
            ) : (
              <>
                <a
                  href="#estado-carrito"
                  className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                >
                  Carrito
                </a>
                <a
                  href="#mis-pedidos"
                  className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                >
                  Pedidos
                </a>
              </>
            )}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {!esCooperativa && (
              <button
                type="button"
                onClick={() => alternarPanelCarrito(true)}
                className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 text-sm font-medium text-white bg-amber-800 hover:bg-amber-900 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <ShoppingBag className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline">Carrito</span>
                <span className="font-mono-tabular font-semibold">
                  ({totalUnidadesCarrito})
                </span>
              </button>
            )}

            {sesion ? (
              <button
                type="button"
                onClick={manejarCerrarSesion}
                className="hidden sm:inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-medium text-stone-700 bg-stone-200/70 hover:bg-stone-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Salir ({sesion.usuario.nombre.split(' ')[0]})</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setLoginAbierto(true)}
                className="hidden sm:inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-medium text-stone-800 bg-stone-200/70 hover:bg-stone-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Ingresar</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMenuMovilAbierto((prev) => !prev)}
              className="md:hidden p-2 text-stone-700 hover:bg-stone-200/60 rounded-lg cursor-pointer"
              aria-label="Abrir menú de navegación"
              aria-expanded={menuMovilAbierto}
            >
              {menuMovilAbierto ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Menú desplegable para celular */}
        {menuMovilAbierto && (
          <div className="md:hidden border-t border-stone-200 bg-white px-4 py-3 space-y-2">
            <div className="flex flex-col space-y-1 text-sm font-medium text-stone-700">
              <a
                href="#catalogo"
                onClick={() => setMenuMovilAbierto(false)}
                className="py-2 px-2 rounded-md hover:bg-stone-100"
              >
                Catálogo de productos
              </a>
              {esCooperativa ? (
                <>
                  <a
                    href="#gestion-cooperativa"
                    onClick={() => {
                      setPestanaCooperativa('productos');
                      setMenuMovilAbierto(false);
                    }}
                    className="py-2 px-2 rounded-md hover:bg-stone-100"
                  >
                    Mis Productos
                  </a>
                  <a
                    href="#gestion-cooperativa"
                    onClick={() => {
                      setPestanaCooperativa('pedidos');
                      setMenuMovilAbierto(false);
                    }}
                    className="py-2 px-2 rounded-md hover:bg-stone-100"
                  >
                    Pedidos recibidos
                  </a>
                  <a
                    href="#gestion-cooperativa"
                    onClick={() => {
                      setPestanaCooperativa('ventas');
                      setMenuMovilAbierto(false);
                    }}
                    className="py-2 px-2 rounded-md hover:bg-stone-100"
                  >
                    Panel de Ventas
                  </a>
                </>
              ) : (
                <a
                  href="#mis-pedidos"
                  onClick={() => setMenuMovilAbierto(false)}
                  className="py-2 px-2 rounded-md hover:bg-stone-100"
                >
                  Mis Pedidos
                </a>
              )}
            </div>

            <div className="pt-2 border-t border-stone-100">
              {sesion ? (
                <button
                  type="button"
                  onClick={manejarCerrarSesion}
                  className="w-full py-2 px-3 text-left text-xs font-medium text-red-800 bg-red-50 rounded-lg"
                >
                  Cerrar sesión ({sesion.usuario.nombre} · {sesion.usuario.rol})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMenuMovilAbierto(false);
                    setLoginAbierto(true);
                  }}
                  className="w-full py-2 px-3 text-center text-xs font-medium text-white bg-stone-900 rounded-lg"
                >
                  Iniciar sesión (Cooperativa o Comprador)
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      <main
        id="inicio"
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-12 py-6 sm:py-10 space-y-12"
      >
        {/* Franja de estado de sesión activa */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 bg-white border border-stone-200 rounded-xl text-xs">
          {sesion ? (
            <div className="text-stone-700">
              Sesión activa: <strong>{sesion.usuario.nombre}</strong> · Rol:{' '}
              <strong className="uppercase">{sesion.usuario.rol}</strong>
              {sesion.usuario.cooperativaNombre && (
                <> · Cooperativa: {sesion.usuario.cooperativaNombre}</>
              )}
            </div>
          ) : (
            <div className="text-stone-600">
              Estás navegando como visitante. Iniciá sesión como <strong>comprador</strong> para
              confirmar pedidos o como <strong>cooperativa</strong> para gestionar stock, estados
              y ventas.
            </div>
          )}

          <button
            type="button"
            onClick={() => (sesion ? manejarCerrarSesion() : setLoginAbierto(true))}
            className="self-start sm:self-auto font-semibold text-amber-900 hover:underline cursor-pointer whitespace-nowrap"
          >
            {sesion ? 'Cambiar de cuenta' : 'Ingresar ahora'}
          </button>
        </div>

        {/* Si es cooperativa autenticada, mostramos primero su Panel Integral (RF2, RF4, RF5) */}
        {esCooperativa && sesion && (
          <PanelCooperativa
            sesion={sesion}
            productosPropios={productosDeCooperativaAutenticada}
            pedidosPropios={pedidosUsuario}
            pestanaInicial={pestanaCooperativa}
            alActualizarDatos={cargarDatosTienda}
          />
        )}

        {/* Hero editorial */}
        <section className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 lg:p-10">
              <p className="text-xs font-medium text-amber-900 mb-3">
                Quebrada de Humahuaca · Puna Jujeña · Comercio Directo
              </p>
              <h1
                className="text-2xl sm:text-4xl lg:text-[2.5rem] font-semibold text-stone-900 leading-[1.15] tracking-tight mb-4"
                style={{ textWrap: 'balance' }}
              >
                Catálogo cooperativo con control real de stock, pedidos y ventas
              </h1>
              <p className="text-sm sm:text-base text-stone-600 leading-relaxed max-w-2xl mb-6">
                Cada cooperativa publica su propio inventario artesanal y agroecológico, recibe
                pedidos sin mezclar cooperativas y sigue cada entrega desde recibido hasta
                entregado.
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3">
                <a
                  href="#catalogo"
                  className="min-h-[42px] inline-flex items-center justify-center px-5 py-2.5 bg-amber-800 hover:bg-amber-900 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
                >
                  Explorar catálogo
                </a>
                {!sesion && (
                  <button
                    type="button"
                    onClick={() => setLoginAbierto(true)}
                    className="min-h-[42px] px-5 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-900 text-sm font-medium rounded-lg transition-colors cursor-pointer text-center"
                  >
                    Acceso cooperativas y compradores
                  </button>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-stone-200 bg-stone-100 min-h-[220px] sm:min-h-[260px]">
              {!heroFallido ? (
                <img
                  src={IMAGEN_HERO_FERIA}
                  alt="Taller textil de cooperativa andina en la Quebrada"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroFallido(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-stone-100 to-amber-50">
                  <span className="font-serif-display text-xl text-stone-800">
                    Artesanías y Productores de Altura
                  </span>
                  <span className="text-xs text-stone-500 mt-1">
                    Tilcara · Purmamarca · Abra Pampa · Salinas Grandes
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 bg-white border border-stone-200 rounded-xl p-4 sm:p-5">
            <div className="min-w-0">
              <span className="block text-xs text-stone-500">Cooperativas activas</span>
              <span className="flex flex-wrap items-baseline gap-x-1.5">
                <span className="text-lg sm:text-xl font-semibold font-mono-tabular text-stone-900">
                  {cooperativas.length || 2}
                </span>
                <span className="text-xs sm:text-sm text-stone-500">organizaciones</span>
              </span>
            </div>
            <div className="min-w-0">
              <span className="block text-xs text-stone-500">Productos publicados</span>
              <span className="flex flex-wrap items-baseline gap-x-1.5">
                <span className="text-lg sm:text-xl font-semibold font-mono-tabular text-stone-900">
                  {catalogo.length}
                </span>
                <span className="text-xs sm:text-sm text-stone-500">referencias</span>
              </span>
            </div>
            <div className="min-w-0">
              <span className="block text-xs text-stone-500">Stock disponible total</span>
              <span className="flex flex-wrap items-baseline gap-x-1.5">
                <span className="text-lg sm:text-xl font-semibold font-mono-tabular text-stone-900">
                  {stockTotalCatalogo}
                </span>
                <span className="text-xs sm:text-sm text-stone-500">unidades</span>
              </span>
            </div>
            <div className="min-w-0">
              <span className="block text-xs text-stone-500">Unidades en carrito</span>
              <span className="flex flex-wrap items-baseline gap-x-1.5">
                <span className="text-lg sm:text-xl font-semibold font-mono-tabular text-amber-800">
                  {totalUnidadesCarrito}
                </span>
                <span className="text-xs sm:text-sm text-stone-500">seleccionadas</span>
              </span>
            </div>
          </div>
        </section>

        {/* Aviso inmediato de stock o mezcla de cooperativas */}
        {estado.avisoCarrito && (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-sm"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="h-5 w-5 text-amber-800 shrink-0 mt-0.5" />
              <span>{estado.avisoCarrito}</span>
            </div>
            <button
              type="button"
              onClick={limpiarAvisoCarrito}
              className="text-xs font-medium text-amber-900 hover:underline shrink-0 cursor-pointer"
            >
              Entendido
            </button>
          </div>
        )}

        {/* Catálogo público + Carrito lateral */}
        <section id="catalogo" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            <div className="space-y-4 pb-4 border-b border-stone-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-semibold text-stone-900">
                    Catálogo de Cooperativas
                  </h2>
                  <p className="text-sm text-stone-600 mt-0.5">
                    Cada pedido se arma para una única cooperativa con validación de stock en el
                    acto.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                {/* Selector de Cooperativa */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCooperativaFiltroId(null)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      cooperativaFiltroId === null
                        ? 'bg-stone-900 text-white border-stone-900'
                        : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    Todas las cooperativas
                  </button>
                  {cooperativas.map((coop) => (
                    <button
                      key={coop.id}
                      type="button"
                      onClick={() => setCooperativaFiltroId(coop.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                        cooperativaFiltroId === coop.id
                          ? 'bg-stone-900 text-white border-stone-900'
                          : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
                      }`}
                    >
                      {coop.nombre}
                    </button>
                  ))}
                </div>

                {/* Selector de Categoría */}
                <div
                  className="inline-flex flex-wrap items-center gap-1 p-1 bg-stone-200/70 rounded-lg self-start"
                  role="tablist"
                  aria-label="Filtrar por categoría"
                >
                  {CATEGORIAS_FILTRO.map((categoria) => {
                    const activo = categoriaActiva === categoria;
                    return (
                      <button
                        key={categoria}
                        type="button"
                        role="tab"
                        aria-selected={activo}
                        onClick={() => setCategoriaActiva(categoria)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          activo
                            ? 'bg-white text-stone-900 shadow-xs'
                            : 'text-stone-600 hover:text-stone-900'
                        }`}
                      >
                        {categoria}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {cargandoDatos && catalogo.length === 0 ? (
              <p className="text-sm text-stone-500 py-8">Cargando productos publicados...</p>
            ) : productosFiltrados.length === 0 ? (
              <p className="text-sm text-stone-500 py-10 text-center bg-white border border-stone-200 rounded-xl">
                No hay productos que coincidan con el filtro seleccionado.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {productosFiltrados.map((producto) => (
                  <TarjetaProducto
                    key={producto.id}
                    producto={producto}
                    cantidadEnCarrito={obtenerCantidadEnCarrito(producto.id)}
                    alAgregar={agregarProducto}
                    modoSoloLectura={esCooperativa}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Resumen lateral del Carrito */}
          <aside
            id="estado-carrito"
            className="lg:col-span-4 lg:sticky lg:top-24 bg-white border border-stone-200 rounded-2xl p-5 sm:p-6 space-y-5"
          >
            <div className="flex items-center justify-between pb-4 border-b border-stone-200">
              <div>
                <h2 className="text-lg font-semibold text-stone-900">Tu Pedido</h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  {cooperativaCarritoNombre
                    ? `Cooperativa: ${cooperativaCarritoNombre}`
                    : 'Seleccioná productos de una cooperativa'}
                </p>
              </div>
              <span className="text-sm font-mono-tabular font-semibold text-amber-800 whitespace-nowrap shrink-0">
                {totalUnidadesCarrito} {totalUnidadesCarrito === 1 ? 'ítem' : 'ítems'}
              </span>
            </div>

            {estado.itemsCarrito.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <ShoppingBag className="h-8 w-8 text-stone-400 mx-auto" />
                <p className="text-sm font-medium text-stone-700">Aún no elegiste productos</p>
                <p className="text-xs text-stone-500">
                  Usá el botón &ldquo;Agregar&rdquo; en el catálogo para armar tu pedido.
                </p>
              </div>
            ) : (
              <>
                <ul className="divide-y divide-stone-200">
                  {estado.itemsCarrito.map(({ producto, cantidad }) => (
                    <li key={producto.id} className="py-3 flex flex-col gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-medium text-stone-900 leading-snug">
                            {producto.nombre}
                          </p>
                          <p className="text-xs text-stone-500">{producto.cooperativaNombre}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => quitarProducto(producto.id)}
                          className="p-1 text-stone-400 hover:text-red-700 transition-colors cursor-pointer"
                          aria-label={`Eliminar ${producto.nombre} del carrito`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="inline-flex items-center border border-stone-200 rounded-md bg-stone-50">
                          <button
                            type="button"
                            onClick={() => cambiarCantidad(producto.id, cantidad - 1)}
                            className="px-2 py-1 text-stone-700 hover:bg-stone-200/60 transition-colors cursor-pointer"
                            aria-label="Restar unidad"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-2.5 text-xs font-mono-tabular font-semibold text-stone-900">
                            {cantidad}
                          </span>
                          <button
                            type="button"
                            onClick={() => cambiarCantidad(producto.id, cantidad + 1)}
                            disabled={cantidad >= producto.stockDisponible}
                            className="px-2 py-1 text-stone-700 hover:bg-stone-200/60 disabled:opacity-40 transition-colors cursor-pointer"
                            aria-label="Sumar unidad"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <span className="text-sm font-mono-tabular font-semibold text-stone-900">
                          {formatearMoneda(producto.precio * cantidad)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="pt-4 border-t border-stone-200 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-stone-600">Total acumulado</span>
                    <span className="text-lg font-bold font-mono-tabular text-stone-900">
                      {formatearMoneda(montoTotalCarrito)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => alternarPanelCarrito(true)}
                      className="flex-1 min-h-[40px] py-2.5 px-4 bg-amber-800 hover:bg-amber-900 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
                    >
                      Revisar y confirmar
                    </button>
                    <button
                      type="button"
                      onClick={vaciarCarrito}
                      className="min-h-[40px] py-2.5 px-3 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-medium rounded-lg transition-colors cursor-pointer"
                    >
                      Vaciar
                    </button>
                  </div>
                </div>
              </>
            )}
          </aside>
        </section>

        {/* Seguimiento de pedidos del comprador autenticado */}
        {!esCooperativa && (
          <section id="mis-pedidos" className="pt-6 border-t border-stone-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-semibold text-stone-900">
                  Seguimiento de Mis Pedidos
                </h2>
                <p className="text-sm text-stone-600">
                  {esComprador
                    ? 'Estado actualizado en tiempo real según avance la cooperativa (recibido → preparado → entregado).'
                    : 'Iniciá sesión como comprador para consultar el historial y estado de tus pedidos.'}
                </p>
              </div>
            </div>

            {!esComprador ? (
              <div className="bg-white border border-stone-200 rounded-xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <p className="text-sm text-stone-600">
                  Ingresá con tu cuenta de comprador para armar pedidos reales y seguir su
                  preparación.
                </p>
                <button
                  type="button"
                  onClick={() => setLoginAbierto(true)}
                  className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-medium rounded-lg cursor-pointer whitespace-nowrap"
                >
                  Iniciar sesión
                </button>
              </div>
            ) : pedidosUsuario.length === 0 ? (
              <p className="text-sm text-stone-500 py-8 text-center bg-white border border-stone-200 rounded-xl">
                Todavía no confirmaste pedidos con esta cuenta.
              </p>
            ) : (
              <div className="overflow-x-auto bg-white border border-stone-200 rounded-xl">
                <table className="tabla-adaptable w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-stone-200 text-xs font-medium text-stone-500 bg-stone-50">
                      <th className="py-3.5 px-4">Pedido</th>
                      <th className="py-3.5 px-4">Cooperativa</th>
                      <th className="py-3.5 px-4">Productos</th>
                      <th className="py-3.5 px-4">Estado</th>
                      <th className="py-3.5 px-4 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200 text-sm">
                    {pedidosUsuario.map((pedido) => (
                      <tr key={pedido.id} className="hover:bg-stone-50/80">
                        <td data-etiqueta="Pedido" className="py-3.5 px-4 font-mono-tabular font-medium text-stone-900 whitespace-nowrap">
                          #{pedido.id}
                        </td>
                        <td data-etiqueta="Cooperativa" className="py-3.5 px-4 text-stone-800 whitespace-nowrap">
                          {pedido.cooperativaNombre}
                        </td>
                        <td data-etiqueta="Productos" className="py-3.5 px-4 text-xs text-stone-700">
                          {pedido.items
                            .map((item) => `${item.cantidad}x ${item.productoNombre}`)
                            .join(' · ')}
                        </td>
                        <td data-etiqueta="Estado" className="py-3.5 px-4 whitespace-nowrap">
                          <span className="text-xs font-semibold text-amber-900 capitalize">
                            {pedido.estado}
                          </span>
                        </td>
                        <td data-etiqueta="Total" className="py-3.5 px-4 text-right font-mono-tabular font-semibold text-stone-900 whitespace-nowrap">
                          {formatearMoneda(pedido.total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="mt-16 border-t border-stone-200 bg-white py-6 px-4 sm:px-6 lg:px-12">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <span>Feria Andina · Red de Cooperativas de la Quebrada y la Puna</span>
          <span>Catálogo cooperativo, control de stock, estados y panel de ventas</span>
        </div>
      </footer>

      <PanelCarrito
        sesion={sesion}
        alSolicitarLogin={() => setLoginAbierto(true)}
        alPedidoConfirmado={manejarPedidoConfirmado}
      />

      <ModalLogin
        abierto={loginAbierto}
        alCerrar={() => setLoginAbierto(false)}
        alAutenticar={manejarAutenticar}
      />
    </div>
  );
}

export default function App() {
  return (
    <ProveedorCarrito>
      <ContenidoFeriaAndina />
    </ProveedorCarrito>
  );
}
