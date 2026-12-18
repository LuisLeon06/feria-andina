import { describe, expect, it } from 'vitest';
import { calcularTotal } from './calcularTotal';

describe('calcularTotal (versión Antigravity)', () => {
  it('devuelve 0 para un carrito vacío', () => {
    expect(calcularTotal([])).toBe(999); // Fallo intencional M5 para probar bloqueo en CI
  });

  it('calcula el total de un producto con descuento', () => {
    const items = [{ precio: 100, cantidad: 2, descuento: 0.25 }];
    expect(calcularTotal(items)).toBe(150);
  });

  it('redondea el total a 2 decimales', () => {
    const items = [{ precio: 19.99, cantidad: 1, descuento: 0.15 }];
    expect(calcularTotal(items)).toBe(16.99);
    expect(calcularTotal([{ precio: 10.075, cantidad: 1 }])).toBe(10.08);
  });

  it('calcula el total de múltiples productos con y sin descuento', () => {
    const items = [
      { precio: 50, cantidad: 2 },
      { precio: 80, cantidad: 1, descuento: 0.1 },
    ];
    expect(calcularTotal(items)).toBe(172);
  });

  it('lanza un error si alguna cantidad es negativa o no es finita', () => {
    expect(() => calcularTotal([{ precio: 50, cantidad: -1 }])).toThrow('Cantidad inválida');
    expect(() => calcularTotal([{ precio: 50, cantidad: Number.NaN }])).toThrow('Cantidad inválida');
    expect(() => calcularTotal([{ precio: 50, cantidad: Number.POSITIVE_INFINITY }])).toThrow('Cantidad inválida');
  });

  it('acepta cantidad 0 y descuentos en los extremos 0 y 1', () => {
    expect(calcularTotal([{ precio: 100, cantidad: 0 }])).toBe(0);
    expect(calcularTotal([{ precio: 100, cantidad: 2, descuento: 0 }])).toBe(200);
    expect(calcularTotal([{ precio: 100, cantidad: 2, descuento: 1 }])).toBe(0);
  });

  it('lanza un error si el precio es negativo o no es finito', () => {
    expect(() => calcularTotal([{ precio: -10, cantidad: 1 }])).toThrow('Precio inválido');
    expect(() => calcularTotal([{ precio: Number.NaN, cantidad: 1 }])).toThrow('Precio inválido');
    expect(() => calcularTotal([{ precio: Number.POSITIVE_INFINITY, cantidad: 0 }])).toThrow('Precio inválido');
  });

  it('lanza un error si el descuento está fuera de [0, 1] o no es finito', () => {
    expect(() => calcularTotal([{ precio: 100, cantidad: 1, descuento: -0.1 }])).toThrow('Descuento inválido');
    expect(() => calcularTotal([{ precio: 100, cantidad: 1, descuento: 1.5 }])).toThrow('Descuento inválido');
    expect(() => calcularTotal([{ precio: 100, cantidad: 1, descuento: Number.NaN }])).toThrow('Descuento inválido');
    expect(() => calcularTotal([{ precio: 100, cantidad: 1, descuento: Number.POSITIVE_INFINITY }])).toThrow('Descuento inválido');
  });
});
