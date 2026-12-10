import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TarjetaProducto } from './TarjetaProducto';

const producto = {
  id: 1,
  nombre: 'Poncho de llama',
  precio: 45000,
  stock: 3,
};

describe('TarjetaProducto', () => {
  it('muestra el nombre, el precio en pesos y el stock', () => {
    render(<TarjetaProducto producto={producto} />);

    expect(screen.getByRole('heading', { name: 'Poncho de llama' })).toBeInTheDocument();
    expect(screen.getByText(/45\.000/)).toBeInTheDocument();
    expect(screen.getByText('3 disponibles')).toBeInTheDocument();
  });

  it('muestra «Sin stock» cuando el stock es 0', () => {
    render(<TarjetaProducto producto={{ ...producto, stock: 0 }} />);

    expect(screen.getByText('Sin stock')).toBeInTheDocument();
    expect(screen.queryByText(/disponibles/)).not.toBeInTheDocument();
  });

  it('expone la tarjeta con un nombre accesible', () => {
    render(<TarjetaProducto producto={producto} />);

    expect(screen.getByRole('article', { name: 'Poncho de llama' })).toBeInTheDocument();
  });
});
