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
    if (!Number.isFinite(item.cantidad) || item.cantidad < 0) {
      throw new Error('Cantidad inválida');
    }

    if (!Number.isFinite(item.precio) || item.precio < 0) {
      throw new Error('Precio inválido');
    }

    const descuento = item.descuento ?? 0;
    if (!Number.isFinite(descuento) || descuento < 0 || descuento > 1) {
      throw new Error('Descuento inválido');
    }

    total += item.precio * item.cantidad * (1 - descuento);
  }

  if (!Number.isFinite(total)) {
    throw new Error('Total inválido');
  }

  const [coeficiente, exponente = '0'] = total.toString().split('e');
  const centavos = Math.round(Number(`${coeficiente}e${Number(exponente) + 2}`));

  return centavos === 0 ? 0 : centavos / 100;
}
