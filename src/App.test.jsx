import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import App from './App';

const renderizarEn = (ruta) =>
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <App />
    </MemoryRouter>
  );

describe('Rutas de la aplicación', () => {
  it('"/" muestra la página principal con el botón al catálogo', () => {
    renderizarEn('/');

    expect(
      screen.getByRole('heading', { level: 2, name: 'Herramientas y materiales para tu proyecto' })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver catálogo' })).toHaveAttribute('href', '/productos');
  });

  it('"/productos" muestra los 6 productos del catálogo', () => {
    renderizarEn('/productos');

    expect(screen.getAllByRole('article')).toHaveLength(6);
  });

  it('"/login" muestra el formulario de inicio de sesión', () => {
    renderizarEn('/login');

    expect(screen.getByRole('group', { name: 'Iniciar sesión' })).toBeInTheDocument();
  });

  it('"/carrito" sin sesión pide iniciar sesión', () => {
    renderizarEn('/carrito');

    expect(screen.getByText('Debes iniciar sesión para ver y modificar tu carrito.')).toBeInTheDocument();
    expect(document.title).toBe('Carrito - Ferretería El Yunque');
  });

  it('"/registro" muestra el formulario de registro', () => {
    renderizarEn('/registro');

    expect(screen.getByRole('group', { name: 'Crear cuenta' })).toBeInTheDocument();
  });

  it('una ruta que no existe muestra la página 404 con enlace al inicio', () => {
    renderizarEn('/ruta-inventada');

    expect(screen.getByText('404')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Página no encontrada' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Volver al inicio' })).toHaveAttribute('href', '/');
  });

  it('cada página cambia el título de la pestaña del navegador', () => {
    renderizarEn('/login');

    expect(document.title).toBe('Iniciar sesión - Ferretería El Yunque');
  });

  it('login y registro llevan un pie de página sin enlaces extra, como el sitio original', () => {
    renderizarEn('/login');

    expect(screen.queryByRole('link', { name: 'Crear cuenta' })).not.toBeInTheDocument();
  });
});
