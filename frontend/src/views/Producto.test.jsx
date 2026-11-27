import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import Producto from './Producto';

// Simula entrar a una URL como /producto/2 y dibuja la vista.
function renderizarProducto(ruta) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path="/producto/:id" element={<Producto />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('Vista Producto (detalle)', () => {
  it('muestra el producto según el id de la URL', () => {
    renderizarProducto('/producto/2');

    expect(screen.getByRole('heading', { level: 2, name: 'Taladro Percutor 650W' })).toBeInTheDocument();
    expect(screen.getByTestId('total')).toHaveTextContent('$34.990');
  });

  it('al presionar + sube la cantidad y se recalcula el total', () => {
    renderizarProducto('/producto/2');

    fireEvent.click(screen.getByRole('button', { name: 'Sumar unidad' }));

    expect(screen.getByLabelText('Cantidad')).toHaveValue(2);
    expect(screen.getByTestId('total')).toHaveTextContent('$69.980');
  });

  it('no deja bajar de 1 unidad', () => {
    renderizarProducto('/producto/2');

    fireEvent.click(screen.getByRole('button', { name: 'Restar unidad' }));

    expect(screen.getByLabelText('Cantidad')).toHaveValue(1);
  });

  it('no permite superar el stock y avisa al usuario', () => {
    renderizarProducto('/producto/2'); // el taladro tiene stock 12

    for (let i = 0; i < 15; i++) {
      fireEvent.click(screen.getByRole('button', { name: 'Sumar unidad' }));
    }

    expect(screen.getByLabelText('Cantidad')).toHaveValue(12);
    expect(screen.getByTestId('total')).toHaveTextContent('$419.880');
    expect(screen.getByText('Has alcanzado el stock disponible (12 unidades).')).toBeInTheDocument();
  });

  it('corrige la cantidad si el usuario escribe un número mayor al stock', () => {
    renderizarProducto('/producto/2');

    fireEvent.change(screen.getByLabelText('Cantidad'), { target: { value: '50' } });

    expect(screen.getByLabelText('Cantidad')).toHaveValue(12);
  });

  it('"Agregar al carrito" muestra un mensaje de confirmación', () => {
    renderizarProducto('/producto/2');

    fireEvent.click(screen.getByRole('button', { name: 'Sumar unidad' }));
    fireEvent.click(screen.getByRole('button', { name: 'Agregar al carrito' }));

    expect(screen.getByRole('status')).toHaveTextContent(
      'Agregado al carrito: 2 unidad(es) de Taladro Percutor 650W.'
    );
  });

  it('la ficha técnica se muestra y se oculta con el botón', () => {
    renderizarProducto('/producto/2');

    expect(screen.queryByText('Potencia')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Ver ficha técnica' }));
    expect(screen.getByText('Potencia')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Ocultar ficha técnica' }));
    expect(screen.queryByText('Potencia')).not.toBeInTheDocument();
  });

  it('con un id que no existe muestra "Producto no encontrado"', () => {
    renderizarProducto('/producto/999');

    expect(screen.getByRole('heading', { name: 'Producto no encontrado' })).toBeInTheDocument();
    expect(screen.getByText('404')).toBeInTheDocument();
  });
});
