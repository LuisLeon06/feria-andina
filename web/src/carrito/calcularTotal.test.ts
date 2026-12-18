import { describe, expect, it } from 'vitest';
import { calcularTotal } from './calcularTotal';

describe('calcularTotal (versión GitHub Copilot)', () => {
  it('devuelve 0 para un carrito vacío', () => {
    expect(calcularTotal([])).toBe(0);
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

  it('lanza un error si alguna cantidad es negativa', () => {
    const items = [{ precio: 50, cantidad: -1 }];
    expect(() => calcularTotal(items)).toThrow('Cantidad inválida');
  });
});
