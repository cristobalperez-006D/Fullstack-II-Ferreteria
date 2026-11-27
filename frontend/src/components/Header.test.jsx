import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import Header from './Header';
import { itemsMenu } from '../data/menu';

describe('Header', () => {
  const renderizarEn = (ruta) =>
    render(
      <MemoryRouter initialEntries={[ruta]}>
        <Header titulo="Ferretería El Yunque" itemsMenu={itemsMenu} />
      </MemoryRouter>
    );

  it('muestra el nombre de la tienda y los 4 enlaces del menú', () => {
    renderizarEn('/');

    expect(screen.getByRole('heading', { level: 1, name: 'Ferretería El Yunque' })).toBeInTheDocument();
    expect(screen.getAllByRole('link')).toHaveLength(4);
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
});
