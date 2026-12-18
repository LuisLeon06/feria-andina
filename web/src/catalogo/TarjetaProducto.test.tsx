import React from 'react';
import { Provider } from 'react-redux';
import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Catalogo } from './Catalogo';
import { TarjetaProducto } from './TarjetaProducto';
import type { ProductoCatalogo } from '../store/catalogoSlice';
import { crearStoreCatalogo } from '../store/store';

const PRODUCTO_CON_STOCK: ProductoCatalogo = {
  id: 1,
  nombre: 'Poncho de Alpaca en Telar',
  precio: 68500,
  stock: 6,
  categoria: 'Textiles',
  unidad: 'pieza',
  imagenUrl: '',
};

const PRODUCTO_AGOTADO: ProductoCatalogo = {
  id: 2,
  nombre: 'Cuenco de Barro Negro',
  precio: 15800,
  stock: 0,
  categoria: 'Cerámica',
  unidad: 'pieza',
  imagenUrl: '',
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Módulo 3 · TarjetaProducto (Testing Library)', () => {
  it('muestra nombre, precio en pesos y stock disponible buscando por rol y texto', () => {
    render(<TarjetaProducto producto={PRODUCTO_CON_STOCK} />);

    expect(
      screen.getByRole('heading', { name: 'Poncho de Alpaca en Telar' })
    ).toBeInTheDocument();
    expect(screen.getByText(/68\.500/)).toBeInTheDocument();
    expect(screen.getByText(/Stock:\s*6/i)).toBeInTheDocument();
    expect(screen.queryByText('Sin stock')).not.toBeInTheDocument();
  });

  it('muestra «Sin stock» cuando el stock es 0', () => {
    render(<TarjetaProducto producto={PRODUCTO_AGOTADO} />);

    expect(
      screen.getByRole('heading', { name: 'Cuenco de Barro Negro' })
    ).toBeInTheDocument();
    expect(screen.getByText('Sin stock')).toBeInTheDocument();
    expect(screen.queryByText(/Stock:/i)).not.toBeInTheDocument();
  });
});

describe('Módulo 3 · Catalogo con Redux Toolkit (carga, éxito y error)', () => {
  it('muestra estado de carga y luego renderiza los productos obtenidos desde GET /productos', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          items: [PRODUCTO_CON_STOCK, PRODUCTO_AGOTADO],
          pagina: 1,
          porPagina: 20,
          total: 2,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const storeTest = crearStoreCatalogo();
    render(
      <Provider store={storeTest}>
        <Catalogo cooperativaId={1} />
      </Provider>
    );

    expect(screen.getByRole('status')).toHaveTextContent(/Cargando catálogo/i);

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'Poncho de Alpaca en Telar' })
      ).toBeInTheDocument();
    });
    expect(screen.getByText('Sin stock')).toBeInTheDocument();
  });

  it('muestra alerta de error si GET /productos responde 400 o falla', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ error: 'El parámetro cooperativaId es obligatorio.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    const storeTest = crearStoreCatalogo();
    render(
      <Provider store={storeTest}>
        <Catalogo cooperativaId={0} />
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/cooperativaId es obligatorio/i);
    });
  });
});
