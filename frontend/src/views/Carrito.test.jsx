import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, afterEach } from 'vitest';
import Carrito from './Carrito';
import { AuthContext, CarritoContext } from '../context/contextos';

const ITEMS = [
  { productoId: 2, nombre: 'Taladro Percutor 650W', imagen: '/api/productos/imagenes/taladro.jpg',
    precioUnitario: 34990, cantidad: 2, subtotal: 69980, disponible: true, stock: 12 },
  { productoId: 1, nombre: 'Martillo de Carpintero 16oz', imagen: '/api/productos/imagenes/martillo.jpg',
    precioUnitario: 6990, cantidad: 1, subtotal: 6990, disponible: true, stock: 25 },
];

const ok = () => vi.fn().mockResolvedValue({ ok: true, mensaje: '' });

// Dibuja /carrito con una sesión y un carrito "falsos" (sin llamar al backend).
function renderizar({ usuario = { id: 2, nombre: 'Ana' }, carrito = {} } = {}) {
  const valorCarrito = {
    items: [], total: 0, cantidadTotal: 0, cargando: false, ocupado: false, error: '',
    recargar: vi.fn(), cambiarCantidad: ok(), quitar: ok(), vaciar: ok(),
    ...carrito,
  };
  render(
    <AuthContext.Provider value={{ usuario, cargando: false }}>
      <CarritoContext.Provider value={valorCarrito}>
        <MemoryRouter>
          <Carrito />
        </MemoryRouter>
      </CarritoContext.Provider>
    </AuthContext.Provider>
  );
  return valorCarrito;
}

const CON_PRODUCTOS = { items: ITEMS, total: 76970, cantidadTotal: 3 };

describe('Vista Carrito', () => {
  afterEach(() => vi.restoreAllMocks());

  it('sin sesión muestra un mensaje y un enlace al login', () => {
    renderizar({ usuario: null });

    expect(screen.getByText('Debes iniciar sesión para ver y modificar tu carrito.')).toBeInTheDocument();
    const enlaces = screen.getAllByRole('link', { name: 'Iniciar sesión' });
    expect(enlaces.some((a) => a.getAttribute('href') === '/login')).toBe(true);
  });

  it('al abrir la página consulta el carrito actualizado al backend', () => {
    const { recargar } = renderizar();

    expect(recargar).toHaveBeenCalled();
  });

  it('con el carrito vacío lo informa y ofrece ir al catálogo', () => {
    renderizar();

    expect(screen.getByText('Tu carrito está vacío.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver catálogo' })).toHaveAttribute('href', '/productos');
  });

  it('muestra los productos, la cantidad total y el total de la compra', () => {
    renderizar({ carrito: CON_PRODUCTOS });

    expect(screen.getByRole('link', { name: 'Taladro Percutor 650W' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Martillo de Carpintero 16oz' })).toBeInTheDocument();
    expect(screen.getByText('Cantidad total de productos:')).toHaveTextContent('Cantidad total de productos: 3');
    expect(screen.getByTestId('total-carrito')).toHaveTextContent('$76.970');
  });

  it('aumentar la cantidad llama al backend con el producto y la nueva cantidad', () => {
    const { cambiarCantidad } = renderizar({ carrito: CON_PRODUCTOS });

    fireEvent.click(screen.getByRole('button', { name: 'Sumar unidad de Taladro Percutor 650W' }));

    expect(cambiarCantidad).toHaveBeenCalledWith(2, 3);
  });

  it('muestra el error del backend si no hay stock (409)', async () => {
    renderizar({
      carrito: {
        ...CON_PRODUCTOS,
        cambiarCantidad: vi.fn().mockResolvedValue({ ok: false, mensaje: 'No hay stock suficiente para esa cantidad.' }),
      },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Sumar unidad de Taladro Percutor 650W' }));

    expect(await screen.findByText('No hay stock suficiente para esa cantidad.')).toBeInTheDocument();
  });

  it('eliminar un producto lo quita y confirma', async () => {
    const { quitar } = renderizar({ carrito: CON_PRODUCTOS });

    fireEvent.click(screen.getByRole('button', { name: 'Eliminar Martillo de Carpintero 16oz' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Se quitó "Martillo de Carpintero 16oz" del carrito.');
    expect(quitar).toHaveBeenCalledWith(1);
  });

  it('vaciar el carrito pide confirmación y llama al backend', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const { vaciar } = renderizar({ carrito: CON_PRODUCTOS });

    fireEvent.click(screen.getByRole('button', { name: 'Vaciar carrito' }));

    expect(await screen.findByRole('status')).toHaveTextContent('El carrito quedó vacío.');
    expect(vaciar).toHaveBeenCalled();
  });

  it('si el usuario cancela la confirmación, no se vacía', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    const { vaciar } = renderizar({ carrito: CON_PRODUCTOS });

    fireEvent.click(screen.getByRole('button', { name: 'Vaciar carrito' }));

    expect(vaciar).not.toHaveBeenCalled();
  });

  it('avisa cuando un producto ya no tiene stock suficiente', () => {
    const sinStock = { ...ITEMS[0], cantidad: 5, stock: 3, disponible: false, subtotal: 0 };
    renderizar({ carrito: { items: [sinStock], total: 0, cantidadTotal: 5 } });

    expect(screen.getAllByRole('alert').length).toBeGreaterThan(0);
    expect(screen.getByText(/Hay productos sin stock suficiente/)).toBeInTheDocument();
  });

  it('si falla la carga muestra el error y permite reintentar', () => {
    const { recargar } = renderizar({ carrito: { error: 'No se pudo conectar con el servidor.' } });

    expect(screen.getByRole('alert')).toHaveTextContent('No se pudo conectar con el servidor.');
    recargar.mockClear(); // se ignora la consulta automática al abrir la página
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(recargar).toHaveBeenCalledTimes(1);
  });
});
