import { describe, expect, it } from 'vitest';
import {
  firmarToken,
  hashearPassword,
  verificarPassword,
  verificarToken,
} from '../../server/seguridad/cripto';
import {
  esTransicionEstadoValida,
  validarEntradaCambioEstado,
  validarEntradaPedido,
  validarEntradaProducto,
} from '../../server/validaciones/esquemas';
import { carritoReducer, ESTADO_CARRITO_INICIAL } from '../../src/store/carritoStore';
import { Producto } from '../../src/types/dominio';

const PRODUCTO_COOP_1: Producto = {
  id: 1,
  cooperativaId: 1,
  cooperativaNombre: 'Manos de la Quebrada',
  localidad: 'Tilcara',
  nombre: 'Poncho de Alpaca',
  descripcion: 'Tejido artesanal',
  categoria: 'Textiles',
  unidad: 'pieza',
  imagenUrl: '',
  precio: 68500,
  stockDisponible: 2,
};

const PRODUCTO_COOP_2: Producto = {
  id: 2,
  cooperativaId: 2,
  cooperativaNombre: 'Puna Viva',
  localidad: 'Abra Pampa',
  nombre: 'Quinua Real',
  descripcion: 'Grano agroecológico',
  categoria: 'Alimentos',
  unidad: 'kg',
  imagenUrl: '',
  precio: 8400,
  stockDisponible: 5,
};

describe('Seguridad: Hash de contraseñas y tokens firmados', () => {
  it('nunca almacena contraseñas en texto plano y valida correctamente con scrypt', () => {
    const hash = hashearPassword('secretoAndino123');
    expect(hash).not.toContain('secretoAndino123');
    expect(hash.startsWith('scrypt$')).toBe(true);
    expect(verificarPassword('secretoAndino123', hash)).toBe(true);
    expect(verificarPassword('claveIncorrecta', hash)).toBe(false);
  });

  it('firma y verifica tokens HMAC válidos y rechaza tokens adulterados o expirados', () => {
    const usuario = {
      id: 1,
      nombre: 'Rosa Vilte',
      email: 'rosa@manosquebrada.org',
      rol: 'cooperativa' as const,
      cooperativaId: 1,
      cooperativaNombre: 'Manos de la Quebrada',
      telefono: null,
    };

    const tokenValido = firmarToken(usuario, 3600);
    expect(verificarToken(tokenValido)).toEqual(usuario);

    const tokenAdulterado = `${tokenValido}x`;
    expect(verificarToken(tokenAdulterado)).toBeNull();

    const tokenExpirado = firmarToken(usuario, -10);
    expect(verificarToken(tokenExpirado)).toBeNull();
  });
});

describe('Reglas de negocio: Máquina de estados y validadores', () => {
  it('permite únicamente la secuencia recibido -> preparado -> entregado', () => {
    expect(esTransicionEstadoValida('recibido', 'preparado')).toBe(true);
    expect(esTransicionEstadoValida('preparado', 'entregado')).toBe(true);

    // Saltos y retrocesos prohibidos
    expect(esTransicionEstadoValida('recibido', 'entregado')).toBe(false);
    expect(esTransicionEstadoValida('recibido', 'recibido')).toBe(false);
    expect(esTransicionEstadoValida('preparado', 'recibido')).toBe(false);
    expect(esTransicionEstadoValida('entregado', 'preparado')).toBe(false);
    expect(esTransicionEstadoValida('entregado', 'recibido')).toBe(false);
  });

  it('rechaza productos con precio o stock negativo (casos borde)', () => {
    expect(() =>
      validarEntradaProducto({
        nombre: 'Vasija',
        categoria: 'Cerámica',
        precio: -100,
        stockDisponible: 5,
      })
    ).toThrow(/precio/i);

    expect(() =>
      validarEntradaProducto({
        nombre: 'Vasija',
        categoria: 'Cerámica',
        precio: 1000,
        stockDisponible: -1,
      })
    ).toThrow(/stock/i);
  });

  it('rechaza pedidos vacíos, cantidades <= 0 o productos duplicados', () => {
    expect(() => validarEntradaPedido({ cooperativaId: 1, items: [] })).toThrow();
    expect(() =>
      validarEntradaPedido({
        cooperativaId: 1,
        items: [{ productoId: 1, cantidad: 0 }],
      })
    ).toThrow(/mayor a 0/i);
    expect(() =>
      validarEntradaPedido({
        cooperativaId: 1,
        items: [
          { productoId: 1, cantidad: 1 },
          { productoId: 1, cantidad: 2 },
        ],
      })
    ).toThrow(/repetidos/i);
  });

  it('rechaza estados fuera del dominio', () => {
    expect(() => validarEntradaCambioEstado({ estado: 'cancelado' })).toThrow();
  });
});

describe('Reglas de negocio en Frontend: Reducer del Carrito', () => {
  it('impide superar el stock disponible y muestra aviso inmediato', () => {
    let estado = carritoReducer(ESTADO_CARRITO_INICIAL, {
      type: 'carrito/agregarProducto',
      payload: PRODUCTO_COOP_1,
    });
    estado = carritoReducer(estado, {
      type: 'carrito/agregarProducto',
      payload: PRODUCTO_COOP_1,
    });
    expect(estado.itemsCarrito[0].cantidad).toBe(2);

    // Tercer intento sobre stockDisponible = 2
    const intentoExceso = carritoReducer(estado, {
      type: 'carrito/agregarProducto',
      payload: PRODUCTO_COOP_1,
    });
    expect(intentoExceso.itemsCarrito[0].cantidad).toBe(2);
    expect(intentoExceso.avisoCarrito).toMatch(/solo quedan 2 disponibles/i);
  });

  it('impide mezclar productos de distintas cooperativas en el mismo pedido', () => {
    const conCoop1 = carritoReducer(ESTADO_CARRITO_INICIAL, {
      type: 'carrito/agregarProducto',
      payload: PRODUCTO_COOP_1,
    });

    const intentoMezcla = carritoReducer(conCoop1, {
      type: 'carrito/agregarProducto',
      payload: PRODUCTO_COOP_2,
    });

    expect(intentoMezcla.itemsCarrito).toHaveLength(1);
    expect(intentoMezcla.itemsCarrito[0].producto.cooperativaId).toBe(1);
    expect(intentoMezcla.avisoCarrito).toMatch(/una sola cooperativa/i);
  });
});
