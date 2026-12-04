import React, { createContext, useContext, useReducer } from 'react';
import { ItemCarrito, Producto } from '../types/dominio';

export interface EstadoCarrito {
  itemsCarrito: ItemCarrito[];
  carritoAbierto: boolean;
  avisoCarrito: string | null;
}

export type AccionCarrito =
  | { type: 'carrito/agregarProducto'; payload: Producto }
  | { type: 'carrito/quitarProducto'; payload: number }
  | { type: 'carrito/cambiarCantidad'; payload: { productoId: number; nuevaCantidad: number } }
  | { type: 'carrito/sincronizarCatalogo'; payload: Producto[] }
  | { type: 'carrito/vaciarCarrito' }
  | { type: 'carrito/alternarPanel'; payload?: boolean }
  | { type: 'carrito/limpiarAviso' };

export const ESTADO_CARRITO_INICIAL: EstadoCarrito = {
  itemsCarrito: [],
  carritoAbierto: false,
  avisoCarrito: null,
};

export function carritoReducer(estado: EstadoCarrito, accion: AccionCarrito): EstadoCarrito {
  switch (accion.type) {
    case 'carrito/agregarProducto': {
      const producto = accion.payload;

      if (producto.stockDisponible <= 0) {
        return {
          ...estado,
          avisoCarrito: `"${producto.nombre}" no tiene stock disponible en este momento.`,
        };
      }

      // Regla del Brief de Rosa: cada pedido pertenece a una sola cooperativa
      if (
        estado.itemsCarrito.length > 0 &&
        estado.itemsCarrito[0].producto.cooperativaId !== producto.cooperativaId
      ) {
        const coopActual = estado.itemsCarrito[0].producto.cooperativaNombre;
        return {
          ...estado,
          avisoCarrito: `Tu carrito actual pertenece a "${coopActual}". Cada pedido es para una sola cooperativa; finalizalo o vacialo antes de agregar productos de "${producto.cooperativaNombre}".`,
        };
      }

      const existente = estado.itemsCarrito.find((item) => item.producto.id === producto.id);
      const cantidadActual = existente ? existente.cantidad : 0;

      if (cantidadActual + 1 > producto.stockDisponible) {
        return {
          ...estado,
          avisoCarrito: `No podés agregar más unidades de "${producto.nombre}": solo quedan ${producto.stockDisponible} disponibles.`,
        };
      }

      const nuevosItems: ItemCarrito[] = existente
        ? estado.itemsCarrito.map((item) =>
            item.producto.id === producto.id
              ? { producto, cantidad: item.cantidad + 1 }
              : item
          )
        : [...estado.itemsCarrito, { producto, cantidad: 1 }];

      return {
        ...estado,
        itemsCarrito: nuevosItems,
        avisoCarrito: null,
      };
    }

    case 'carrito/quitarProducto': {
      return {
        ...estado,
        itemsCarrito: estado.itemsCarrito.filter(
          (item) => item.producto.id !== accion.payload
        ),
        avisoCarrito: null,
      };
    }

    case 'carrito/cambiarCantidad': {
      const { productoId, nuevaCantidad } = accion.payload;
      if (nuevaCantidad <= 0) {
        return {
          ...estado,
          itemsCarrito: estado.itemsCarrito.filter((item) => item.producto.id !== productoId),
          avisoCarrito: null,
        };
      }

      const objetivo = estado.itemsCarrito.find((item) => item.producto.id === productoId);
      if (!objetivo) {
        return estado;
      }

      if (nuevaCantidad > objetivo.producto.stockDisponible) {
        return {
          ...estado,
          avisoCarrito: `Stock insuficiente para "${objetivo.producto.nombre}": máximo ${objetivo.producto.stockDisponible} unidades.`,
        };
      }

      return {
        ...estado,
        itemsCarrito: estado.itemsCarrito.map((item) =>
          item.producto.id === productoId ? { ...item, cantidad: nuevaCantidad } : item
        ),
        avisoCarrito: null,
      };
    }

    case 'carrito/sincronizarCatalogo': {
      const mapa = new Map(accion.payload.map((p) => [p.id, p]));
      const itemsActualizados = estado.itemsCarrito
        .map((item) => {
          const fresco = mapa.get(item.producto.id);
          if (!fresco || fresco.stockDisponible <= 0) {
            return null;
          }
          return {
            producto: fresco,
            cantidad: Math.min(item.cantidad, fresco.stockDisponible),
          };
        })
        .filter((item): item is ItemCarrito => item !== null);

      return {
        ...estado,
        itemsCarrito: itemsActualizados,
      };
    }

    case 'carrito/vaciarCarrito': {
      return {
        ...estado,
        itemsCarrito: [],
        avisoCarrito: null,
      };
    }

    case 'carrito/alternarPanel': {
      const abierto =
        typeof accion.payload === 'boolean' ? accion.payload : !estado.carritoAbierto;
      return {
        ...estado,
        carritoAbierto: abierto,
      };
    }

    case 'carrito/limpiarAviso': {
      return {
        ...estado,
        avisoCarrito: null,
      };
    }

    default:
      return estado;
  }
}

interface ContextoCarritoValor {
  estado: EstadoCarrito;
  agregarProducto: (producto: Producto) => void;
  quitarProducto: (productoId: number) => void;
  cambiarCantidad: (productoId: number, nuevaCantidad: number) => void;
  sincronizarCatalogo: (productos: Producto[]) => void;
  vaciarCarrito: () => void;
  alternarPanelCarrito: (abierto?: boolean) => void;
  limpiarAvisoCarrito: () => void;
  totalUnidadesCarrito: number;
  montoTotalCarrito: number;
  cooperativaCarritoId: number | null;
  cooperativaCarritoNombre: string | null;
}

const CarritoContext = createContext<ContextoCarritoValor | undefined>(undefined);

export function ProveedorCarrito({ children }: { children: React.ReactNode }) {
  const [estado, dispatch] = useReducer(carritoReducer, ESTADO_CARRITO_INICIAL);

  const agregarProducto = (producto: Producto) => {
    dispatch({ type: 'carrito/agregarProducto', payload: producto });
  };

  const quitarProducto = (productoId: number) => {
    dispatch({ type: 'carrito/quitarProducto', payload: productoId });
  };

  const cambiarCantidad = (productoId: number, nuevaCantidad: number) => {
    dispatch({ type: 'carrito/cambiarCantidad', payload: { productoId, nuevaCantidad } });
  };

  const sincronizarCatalogo = (productos: Producto[]) => {
    dispatch({ type: 'carrito/sincronizarCatalogo', payload: productos });
  };

  const vaciarCarrito = () => {
    dispatch({ type: 'carrito/vaciarCarrito' });
  };

  const alternarPanelCarrito = (abierto?: boolean) => {
    dispatch({ type: 'carrito/alternarPanel', payload: abierto });
  };

  const limpiarAvisoCarrito = () => {
    dispatch({ type: 'carrito/limpiarAviso' });
  };

  const totalUnidadesCarrito = estado.itemsCarrito.reduce(
    (suma, item) => suma + item.cantidad,
    0
  );

  const montoTotalCarrito = estado.itemsCarrito.reduce(
    (suma, item) => suma + item.producto.precio * item.cantidad,
    0
  );

  const cooperativaCarritoId =
    estado.itemsCarrito.length > 0 ? estado.itemsCarrito[0].producto.cooperativaId : null;

  const cooperativaCarritoNombre =
    estado.itemsCarrito.length > 0 ? estado.itemsCarrito[0].producto.cooperativaNombre : null;

  return (
    <CarritoContext.Provider
      value={{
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
        cooperativaCarritoId,
        cooperativaCarritoNombre,
      }}
    >
      {children}
    </CarritoContext.Provider>
  );
}

export function useCarrito(): ContextoCarritoValor {
  const contexto = useContext(CarritoContext);
  if (!contexto) {
    throw new Error('useCarrito debe utilizarse dentro de un ProveedorCarrito');
  }
  return contexto;
}
