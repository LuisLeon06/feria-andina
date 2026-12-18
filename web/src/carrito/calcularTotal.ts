export interface ItemCarrito {
  precio: number;
  cantidad: number;
  descuento?: number;
}

/**
 * Calcula el total de una lista de ítems del carrito, aplicando descuentos
 * individuales (entre 0 y 1) y redondeando el resultado a 2 decimales.
 */
export function calcularTotal(items: readonly ItemCarrito[]): number {
  let total = 0;

  for (const item of items) {
    if (item.cantidad < 0) {
      throw new Error('Cantidad inválida');
    }

    const descuento = item.descuento ?? 0;
    total += item.precio * item.cantidad * (1 - descuento);
  }

  const [coeficiente, exponente = '0'] = total.toString().split('e');
  const centavos = Math.round(Number(`${coeficiente}e${Number(exponente) + 2}`));

  return centavos / 100;
}
