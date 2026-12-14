import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import TarjetaProducto from './TarjetaProducto';

describe('TarjetaProducto', () => {
  // 1. PREPARACIÓN: un producto falso (mock)
  const productoMock = {
    id: 2,
    imagen: '/img/taladro.jpg',
    nombre: 'Taladro Percutor 650W',
    descripcion: 'Mandril de 13mm y maletín incluido.',
    precio: 34990,
  };

  // Los componentes con <Link> necesitan un Router; MemoryRouter es uno "de mentira" para pruebas.
  const renderizar = () =>
    render(
      <MemoryRouter>
        <TarjetaProducto {...productoMock} />
      </MemoryRouter>
    );

  it('muestra nombre, descripción y precio formateado', () => {
    renderizar();

    expect(screen.getByText('Taladro Percutor 650W')).toBeInTheDocument();
    expect(screen.getByText('Mandril de 13mm y maletín incluido.')).toBeInTheDocument();
    expect(screen.getByText('$34.990')).toBeInTheDocument();
  });

  it('el enlace "Ver detalle" lleva a /producto/<id>', () => {
    renderizar();

    const enlace = screen.getByRole('link', { name: /ver detalle/i });
    expect(enlace).toHaveAttribute('href', '/producto/2');
  });
});
