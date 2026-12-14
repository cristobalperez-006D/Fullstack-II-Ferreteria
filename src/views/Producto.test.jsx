import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import Producto from './Producto';
import { AuthContext, CarritoContext } from '../context/contextos';

// Simula entrar a una URL como /producto/2 y dibuja la vista.
// Por defecto hay una sesión iniciada y el backend "responde bien".
// Con { usuario: null } se prueba al visitante sin sesión.
function renderizarProducto(ruta, { usuario = { id: 2, nombre: 'Ana' }, carrito = {} } = {}) {
  const agregar = vi.fn().mockResolvedValue({ ok: true, mensaje: '' });
  const valorCarrito = { agregar, cantidadEnCarrito: () => 0, ...carrito };

  render(
    <AuthContext.Provider value={{ usuario }}>
      <CarritoContext.Provider value={valorCarrito}>
        <MemoryRouter initialEntries={[ruta]}>
          <Routes>
            <Route path="/producto/:id" element={<Producto />} />
          </Routes>
        </MemoryRouter>
      </CarritoContext.Provider>
    </AuthContext.Provider>
  );
  return valorCarrito;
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

  it('"Agregar al carrito" envía producto y cantidad al backend y confirma', async () => {
    const { agregar } = renderizarProducto('/producto/2');

    fireEvent.click(screen.getByRole('button', { name: 'Sumar unidad' }));
    fireEvent.click(screen.getByRole('button', { name: 'Agregar al carrito' }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Agregado al carrito: 2 unidad(es) de Taladro Percutor 650W.'
    );
    expect(agregar).toHaveBeenCalledWith(2, 2); // (id del producto, cantidad)
  });

  it('sin sesión iniciada pide iniciar sesión y no llama al backend', () => {
    const { agregar } = renderizarProducto('/producto/2', { usuario: null });

    fireEvent.click(screen.getByRole('button', { name: 'Agregar al carrito' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Debes iniciar sesión para agregar productos al carrito.');
    expect(screen.getByRole('link', { name: 'Ir a iniciar sesión' })).toHaveAttribute('href', '/login');
    expect(agregar).not.toHaveBeenCalled();
  });

  it('muestra el error del backend (por ejemplo 409 sin stock)', async () => {
    renderizarProducto('/producto/2', {
      carrito: {
        agregar: vi.fn().mockResolvedValue({ ok: false, mensaje: 'No hay stock suficiente para esa cantidad.' }),
      },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Agregar al carrito' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('No hay stock suficiente para esa cantidad.');
  });

  it('descuenta del stock lo que ya está en el carrito y no pide al backend', () => {
    // El taladro tiene stock 12 y ya hay 11 en el carrito: solo cabe 1 más.
    const { agregar } = renderizarProducto('/producto/2', { carrito: { cantidadEnCarrito: () => 11 } });

    fireEvent.click(screen.getByRole('button', { name: 'Sumar unidad' })); // cantidad 2
    fireEvent.click(screen.getByRole('button', { name: 'Agregar al carrito' }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Ya tienes 11 en tu carrito. Solo puedes agregar 1 unidad(es) más.'
    );
    expect(agregar).not.toHaveBeenCalled();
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
