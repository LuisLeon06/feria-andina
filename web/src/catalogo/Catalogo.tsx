import React, { useEffect } from 'react';
import { cargarCatalogo } from '../store/catalogoSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import styles from './Catalogo.module.css';
import { TarjetaProducto } from './TarjetaProducto';

export interface PropiedadesCatalogo {
  cooperativaId: number;
}

/**
 * Pantalla de catálogo conectada al slice Redux `catalogo`.
 * Gestiona estados de carga, error y éxito con paginación de a 20 productos
 * y renderiza cada ítem mediante `TarjetaProducto` con keys estables (`producto.id`).
 */
export function Catalogo({ cooperativaId }: PropiedadesCatalogo) {
  const dispatch = useAppDispatch();
  const { items, pagina, porPagina, total, estado, error } = useAppSelector(
    (state) => state.catalogo
  );

  useEffect(() => {
    void dispatch(cargarCatalogo({ cooperativaId, pagina: 1 }));
  }, [cooperativaId, dispatch]);

  const totalPaginas = Math.max(1, Math.ceil(total / porPagina));

  const irAPagina = (nuevaPagina: number) => {
    if (nuevaPagina < 1 || nuevaPagina > totalPaginas) return;
    void dispatch(cargarCatalogo({ cooperativaId, pagina: nuevaPagina }));
  };

  if (estado === 'cargando') {
    return (
      <section className={styles.contenedor} aria-busy="true">
        <p className={styles.estado} role="status">
          Cargando catálogo de la cooperativa...
        </p>
      </section>
    );
  }

  if (estado === 'error') {
    return (
      <section className={styles.contenedor}>
        <div className={styles.error} role="alert">
          {error ?? 'No se pudo cargar el catálogo.'}
        </div>
      </section>
    );
  }

  return (
    <section className={styles.contenedor} aria-label="Catálogo de productos">
      {items.length === 0 ? (
        <p className={styles.estado}>Esta cooperativa todavía no tiene productos publicados.</p>
      ) : (
        <div className={styles.grilla}>
          {items.map((producto) => (
            <TarjetaProducto key={producto.id} producto={producto} />
          ))}
        </div>
      )}

      {total > porPagina && (
        <nav className={styles.paginacion} aria-label="Paginación del catálogo">
          <button
            type="button"
            className={styles.botonPagina}
            disabled={pagina <= 1}
            onClick={() => irAPagina(pagina - 1)}
          >
            Anterior
          </button>
          <span>
            Página {pagina} de {totalPaginas}
          </span>
          <button
            type="button"
            className={styles.botonPagina}
            disabled={pagina >= totalPaginas}
            onClick={() => irAPagina(pagina + 1)}
          >
            Siguiente
          </button>
        </nav>
      )}
    </section>
  );
}
