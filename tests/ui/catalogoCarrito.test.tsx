import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TarjetaProducto } from '../../src/components/TarjetaProducto';
import { Producto } from '../../src/types/dominio';

const PRODUCTO_DEMO: Producto = {
  id: 10,
  cooperativaId: 1,
  cooperativaNombre: 'Manos de la Quebrada',
  localidad: 'Tilcara',
  nombre: 'Manta Tejida en Telar',
  descripcion: 'Pura lana natural',
  categoria: 'Textiles',
  unidad: 'pieza',
  imagenUrl: '',
  precio: 45000,
  stockDisponible: 3,
};

describe('UI Componentes · TarjetaProducto', () => {
  it('muestra datos del producto, stock restante y ejecuta alAgregar al hacer clic en Agregar', async () => {
    const usuario = userEvent.setup();
    const alAgregar = vi.fn();

    render(
      <TarjetaProducto
        producto={PRODUCTO_DEMO}
        cantidadEnCarrito={1}
        alAgregar={alAgregar}
      />
    );

    expect(screen.getByText('Manta Tejida en Telar')).toBeInTheDocument();
    expect(screen.getAllByText('Manos de la Quebrada').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('En carrito: 1')).toBeInTheDocument();

    const boton = screen.getByRole('button', { name: /agregar/i });
    await usuario.click(boton);
    expect(alAgregar).toHaveBeenCalledTimes(1);
    expect(alAgregar).toHaveBeenCalledWith(PRODUCTO_DEMO);
  });

  it('deshabilita el botón y muestra Sin stock cuando se alcanza el límite disponible', () => {
    render(
      <TarjetaProducto
        producto={PRODUCTO_DEMO}
        cantidadEnCarrito={3}
        alAgregar={vi.fn()}
      />
    );

    const botonAgotado = screen.getByRole('button', { name: /sin stock/i });
    expect(botonAgotado).toBeDisabled();
  });
});
