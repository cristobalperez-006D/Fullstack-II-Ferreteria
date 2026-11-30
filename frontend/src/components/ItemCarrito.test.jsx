import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import ItemCarrito from './ItemCarrito';

const ITEM = {
  productoId: 2,
  nombre: 'Taladro Percutor 650W',
  imagen: '/api/productos/imagenes/taladro.jpg',
  precioUnitario: 34990,
  cantidad: 2,
  subtotal: 69980,
  disponible: true,
  stock: 12,
};

function renderizar(item = ITEM, { ocupado = false } = {}) {
  const onCambiar = vi.fn();
  const onQuitar = vi.fn();
  render(
    <MemoryRouter>
      <ul>
        <ItemCarrito item={item} ocupado={ocupado} onCambiar={onCambiar} onQuitar={onQuitar} />
      </ul>
    </MemoryRouter>
  );
  return { onCambiar, onQuitar };
}

describe('ItemCarrito', () => {
  it('muestra nombre, precio unitario, cantidad, stock y subtotal', () => {
    renderizar();

    expect(screen.getByRole('link', { name: 'Taladro Percutor 650W' })).toHaveAttribute('href', '/producto/2');
    expect(screen.getByText('$34.990')).toBeInTheDocument();
    expect(screen.getByText('Stock disponible: 12 unidades')).toBeInTheDocument();
    expect(screen.getByLabelText('Cantidad de Taladro Percutor 650W')).toHaveTextContent('2');
    expect(screen.getByText('$69.980')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Taladro Percutor 650W' })).toBeInTheDocument();
  });

  it('+ y - piden cambiar la cantidad en una unidad', () => {
    const { onCambiar } = renderizar();

    fireEvent.click(screen.getByRole('button', { name: 'Sumar unidad de Taladro Percutor 650W' }));
    fireEvent.click(screen.getByRole('button', { name: 'Restar unidad de Taladro Percutor 650W' }));

    expect(onCambiar).toHaveBeenNthCalledWith(1, 2, 3);
    expect(onCambiar).toHaveBeenNthCalledWith(2, 2, 1);
  });

  it('no deja sumar más allá del stock ni restar bajo 1', () => {
    renderizar({ ...ITEM, cantidad: 12 });
    expect(screen.getByRole('button', { name: /Sumar unidad/ })).toBeDisabled();
  });

  it('con 1 unidad el botón "-" está deshabilitado', () => {
    renderizar({ ...ITEM, cantidad: 1, subtotal: 34990 });
    expect(screen.getByRole('button', { name: /Restar unidad/ })).toBeDisabled();
  });

  it('"Eliminar" avisa con el producto', () => {
    const { onQuitar } = renderizar();

    fireEvent.click(screen.getByRole('button', { name: 'Eliminar Taladro Percutor 650W' }));

    expect(onQuitar).toHaveBeenCalledWith(ITEM);
  });

  it('con stock insuficiente avisa, no suma al total y ofrece ajustar la cantidad', () => {
    const { onCambiar } = renderizar({ ...ITEM, cantidad: 5, stock: 3, disponible: false, subtotal: 0 });

    expect(screen.getByRole('alert')).toHaveTextContent('Stock insuficiente: solo quedan 3 unidades');

    fireEvent.click(screen.getByRole('button', { name: 'Ajustar a 3' }));
    expect(onCambiar).toHaveBeenCalledWith(2, 3);
  });

  it('con stock 0 avisa que ya no está disponible', () => {
    renderizar({ ...ITEM, stock: 0, disponible: false, subtotal: 0 });

    expect(screen.getByRole('alert')).toHaveTextContent('ya no tiene stock disponible');
    expect(screen.queryByRole('button', { name: /Ajustar a/ })).not.toBeInTheDocument();
  });

  it('mientras hay una petición en curso deshabilita los botones', () => {
    renderizar(ITEM, { ocupado: true });

    expect(screen.getByRole('button', { name: /Sumar unidad/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Eliminar/ })).toBeDisabled();
  });
});
