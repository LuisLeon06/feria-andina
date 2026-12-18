import React from 'react';
import type { ProductoCatalogo } from '../store/catalogoSlice';
import styles from './TarjetaProducto.module.css';

export interface PropiedadesTarjetaProducto {
  producto: ProductoCatalogo;
}

/**
 * Formatea un valor numérico en pesos argentinos sin decimales innecesarios.
 */
export function formatearPrecioPesos(valor: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(valor);
}

/**
 * Tarjeta de producto del catálogo de Feria Andina.
 * Muestra nombre, categoría, precio en pesos y disponibilidad;
 * cuando el stock es 0, renderiza explícitamente el texto «Sin stock».
 */
export function TarjetaProducto({ producto }: PropiedadesTarjetaProducto) {
  const agotado = producto.stock <= 0;

  return (
    <article className={styles.tarjeta} aria-label={producto.nombre}>
      <div className={styles.cabecera}>
        <span className={styles.categoria}>{producto.categoria}</span>
        <h3 className={styles.nombre}>{producto.nombre}</h3>
      </div>

      <div className={styles.pie}>
        <span className={styles.precio}>{formatearPrecioPesos(producto.precio)}</span>
        {agotado ? (
          <span className={styles.sinStock}>Sin stock</span>
        ) : (
          <span className={styles.stockDisponible}>
            Stock: {producto.stock} ({producto.unidad})
          </span>
        )}
      </div>
    </article>
  );
}
