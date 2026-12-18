import { describe, expect, it } from 'vitest';
import {
  esTransicionEstadoValida,
  validarEntradaCambioEstado,
  validarEntradaPedido,
  validarEntradaProducto,
  validarIdEnteroPositivo,
} from '../../server/validaciones/esquemas';
import { calcularTotal } from '../../web/src/carrito/calcularTotal';

describe('Módulo 4 · Casos borde y límites de reglas de negocio', () => {
  it('acepta límites exactos en validarEntradaProducto (precio 0, stock 0, nombre de 2 y 150 chars) y rechaza fuera de rango', () => {
    const limiteInferior = validarEntradaProducto({
      nombre: 'Ab',
      categoria: 'Textiles',
      precio: 0,
      stockDisponible: 0,
    });
    expect(limiteInferior.nombre).toBe('Ab');
    expect(limiteInferior.precio).toBe(0);
    expect(limiteInferior.stockDisponible).toBe(0);

    const nombreMaximo = 'A'.repeat(150);
    const limiteSuperior = validarEntradaProducto({
      nombre: nombreMaximo,
      categoria: 'Alimentos',
      precio: 999999.99,
      stockDisponible: 1000,
    });
    expect(limiteSuperior.nombre).toHaveLength(150);

    // Fuera de límite inferior y superior
    expect(() =>
      validarEntradaProducto({ nombre: 'A', categoria: 'Textiles', precio: 100, stockDisponible: 1 })
    ).toThrow(/entre 2 y 150/i);
    expect(() =>
      validarEntradaProducto({
        nombre: 'A'.repeat(151),
        categoria: 'Textiles',
        precio: 100,
        stockDisponible: 1,
      })
    ).toThrow(/entre 2 y 150/i);

    // Stock decimal o precio infinito/NaN
    expect(() =>
      validarEntradaProducto({
        nombre: 'Poncho',
        categoria: 'Textiles',
        precio: 1000,
        stockDisponible: 1.5,
      })
    ).toThrow(/entero/i);
    expect(() =>
      validarEntradaProducto({
        nombre: 'Poncho',
        categoria: 'Textiles',
        precio: Number.POSITIVE_INFINITY,
        stockDisponible: 2,
      })
    ).toThrow(/precio/i);
  });

  it('valida límites de cantidad y estructura en validarEntradaPedido (1 válido; 0, negativo, decimal y cuerpos malformados inválidos)', () => {
    const pedidoMinimo = validarEntradaPedido({
      cooperativaId: 1,
      compradorContacto: '  388-4001122  ',
      items: [{ productoId: 1, cantidad: 1 }],
    });
    expect(pedidoMinimo.items).toEqual([{ productoId: 1, cantidad: 1 }]);
    expect(pedidoMinimo.compradorContacto).toBe('388-4001122');

    expect(() => validarEntradaPedido(null)).toThrow(/inválido/i);
    expect(() => validarEntradaPedido([])).toThrow(/inválido/i);
    expect(() =>
      validarEntradaPedido({ cooperativaId: 0, items: [{ productoId: 1, cantidad: 1 }] })
    ).toThrow(/cooperativa/i);
    expect(() =>
      validarEntradaPedido({ cooperativaId: 1, items: [{ productoId: -5, cantidad: 1 }] })
    ).toThrow(/producto inválido/i);
    expect(() =>
      validarEntradaPedido({ cooperativaId: 1, items: [{ productoId: 1, cantidad: 2.5 }] })
    ).toThrow(/entero mayor a 0/i);
    expect(() =>
      validarEntradaPedido({ cooperativaId: 1, items: ['no-es-objeto'] })
    ).toThrow(/ítem inválido/i);
  });

  it('cubre límites de máquina de estados (trim, tipos inválidos y auto-transición desde entregado)', () => {
    expect(validarEntradaCambioEstado({ estado: '  preparado  ' })).toBe('preparado');
    expect(esTransicionEstadoValida('entregado', 'entregado')).toBe(false);
    expect(esTransicionEstadoValida('preparado', 'preparado')).toBe(false);

    expect(() => validarEntradaCambioEstado(null)).toThrow(/nuevo estado/i);
    expect(() => validarEntradaCambioEstado({})).toThrow(/nuevo estado/i);
    expect(() => validarEntradaCambioEstado({ estado: 123 })).toThrow(/nuevo estado/i);
    expect(() => validarEntradaCambioEstado({ estado: '   ' })).toThrow(/recibido, preparado o entregado/i);
  });

  it('valida límites de validarIdEnteroPositivo y de descuento 0 / 1 en calcularTotal', () => {
    expect(validarIdEnteroPositivo('1', 'id')).toBe(1);
    expect(() => validarIdEnteroPositivo('0', 'id')).toThrow(/entero positivo/i);
    expect(() => validarIdEnteroPositivo('-1', 'id')).toThrow(/entero positivo/i);
    expect(() => validarIdEnteroPositivo('1.5', 'id')).toThrow(/entero positivo/i);
    expect(() => validarIdEnteroPositivo(undefined, 'id')).toThrow(/entero positivo/i);

    // Límites exactos de descuento (0% y 100%)
    expect(calcularTotal([{ precio: 1500, cantidad: 2, descuento: 0 }])).toBe(3000);
    expect(calcularTotal([{ precio: 1500, cantidad: 2, descuento: 1 }])).toBe(0);
    expect(() => calcularTotal([{ precio: 1500, cantidad: 1, descuento: -0.01 }])).toThrow(
      /Descuento inválido/i
    );
    expect(() => calcularTotal([{ precio: 1500, cantidad: 1, descuento: 1.01 }])).toThrow(
      /Descuento inválido/i
    );
  });
});
