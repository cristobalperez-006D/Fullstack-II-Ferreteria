import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import Header from './Header';
import { itemsMenu } from '../data/menu';
import { AuthContext, CarritoContext } from '../context/contextos';

describe('Header', () => {
  const renderizarEn = (ruta, { auth = {}, carrito = {} } = {}) =>
    render(
      <AuthContext.Provider value={auth}>
        <CarritoContext.Provider value={{ cantidadTotal: 0, ...carrito }}>
          <MemoryRouter initialEntries={[ruta]}>
            <Header titulo="Ferretería El Yunque" itemsMenu={itemsMenu} />
          </MemoryRouter>
        </CarritoContext.Provider>
      </AuthContext.Provider>
    );

  it('muestra el nombre de la tienda y los 5 enlaces del menú (visitante)', () => {
    renderizarEn('/');

    expect(screen.getByRole('heading', { level: 1, name: 'Ferretería El Yunque' })).toBeInTheDocument();
    expect(screen.getAllByRole('link')).toHaveLength(5);
    expect(screen.getByRole('link', { name: 'Carrito' })).toHaveAttribute('href', '/carrito');
  });

  it('marca "Inicio" como activo en la ruta /', () => {
    renderizarEn('/');

    expect(screen.getByRole('link', { name: 'Inicio' })).toHaveClass('activo');
    expect(screen.getByRole('link', { name: 'Productos' })).not.toHaveClass('activo');
  });

  it('mantiene "Productos" activo dentro del detalle de un producto', () => {
    renderizarEn('/producto/3');

    expect(screen.getByRole('link', { name: 'Productos' })).toHaveClass('activo');
    expect(screen.getByRole('link', { name: 'Inicio' })).not.toHaveClass('activo');
  });

  it('muestra la cantidad de productos del carrito junto al enlace', () => {
    renderizarEn('/', { carrito: { cantidadTotal: 3 } });

    expect(screen.getByText('3')).toHaveClass('contador-carrito');
  });

  it('no muestra contador cuando el carrito está vacío', () => {
    renderizarEn('/');

    expect(document.querySelector('.contador-carrito')).toBeNull();
  });

  it('con sesión iniciada oculta login/registro y permite cerrar sesión', () => {
    const cerrarSesion = vi.fn();
    renderizarEn('/', { auth: { usuario: { nombre: 'Ana' }, cerrarSesion } });

    expect(screen.queryByRole('link', { name: 'Iniciar sesión' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Registrarse' })).not.toBeInTheDocument();
    expect(screen.getByText('Hola, Ana')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }));
    expect(cerrarSesion).toHaveBeenCalled();
  });
});
