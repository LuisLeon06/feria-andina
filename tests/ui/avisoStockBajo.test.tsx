import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  obtenerNivelStock,
  PanelCooperativa,
  UMBRAL_STOCK_BAJO,
} from '../../src/components/PanelCooperativa';
import { Producto } from '../../src/types/dominio';

const SESION_COOP: React.ComponentProps<typeof PanelCooperativa>['sesion'] = {
  token: 'token-demo',
  usuario: {
    id: 1,
    nombre: 'Rosa Vilte',
    email: 'rosa@manosquebrada.org',
    rol: 'cooperativa',
    cooperativaId: 1,
    cooperativaNombre: 'Manos de la Quebrada',
    telefono: null,
  },
};

const PRODUCTOS_PRUEBA: Producto[] = [
  {
    id: 1,
    cooperativaId: 1,
    cooperativaNombre: 'Manos de la Quebrada',
    localidad: 'Tilcara',
    nombre: 'Poncho Agotado',
    descripcion: 'Sin disponibilidad',
    categoria: 'Textiles',
    unidad: 'pieza',
    imagenUrl: '',
    precio: 68500,
    stockDisponible: 0,
  },
  {
    id: 2,
    cooperativaId: 1,
    cooperativaNombre: 'Manos de la Quebrada',
    localidad: 'Tilcara',
    nombre: 'Chalina Últimas Unidades',
    descripcion: 'Quedan pocas',
    categoria: 'Textiles',
    unidad: 'pieza',
    imagenUrl: '',
    precio: 25000,
    stockDisponible: 2,
  },
  {
    id: 3,
    cooperativaId: 1,
    cooperativaNombre: 'Manos de la Quebrada',
    localidad: 'Tilcara',
    nombre: 'Aguayo Disponible',
    descripcion: 'Con stock holgado',
    categoria: 'Textiles',
    unidad: 'pieza',
    imagenUrl: '',
    precio: 32000,
    stockDisponible: 5,
  },
];

describe('Módulo 7 · Aviso visual de stock bajo en PanelCooperativa', () => {
  it('clasifica correctamente el umbral de stock (0 sin_stock, 1..2 stock_bajo, >=3 normal)', () => {
    expect(UMBRAL_STOCK_BAJO).toBe(2);
    expect(obtenerNivelStock(0)).toBe('sin_stock');
    expect(obtenerNivelStock(1)).toBe('stock_bajo');
    expect(obtenerNivelStock(2)).toBe('stock_bajo');
    expect(obtenerNivelStock(3)).toBe('normal');
  });

  it('muestra etiquetas «Sin stock» y «Stock bajo» en la tabla de productos propios', () => {
    render(
      <PanelCooperativa
        sesion={SESION_COOP}
        productosPropios={PRODUCTOS_PRUEBA}
        pedidosPropios={[]}
        alActualizarDatos={vi.fn().mockResolvedValue(undefined)}
      />
    );

    expect(screen.getByText('Poncho Agotado')).toBeInTheDocument();
    expect(screen.getByText('Sin stock')).toBeInTheDocument();
    expect(screen.getByText('Chalina Últimas Unidades')).toBeInTheDocument();
    expect(screen.getByText('Stock bajo')).toBeInTheDocument();
    expect(screen.getByText('Aguayo Disponible')).toBeInTheDocument();
  });
});
