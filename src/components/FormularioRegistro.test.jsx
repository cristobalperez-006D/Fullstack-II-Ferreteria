import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import FormularioRegistro from './FormularioRegistro';
import api from '../services/api';

describe('FormularioRegistro', () => {
  // Cada prueba parte con el "navegador" sin usuarios registrados.
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  const escribir = (etiqueta, valor) =>
    fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });

  const enviar = () => fireEvent.click(screen.getByRole('button', { name: 'Registrarme' }));

  const llenarTodoCorrecto = () => {
    escribir('Nombre', 'Juan');
    escribir('Apellido', 'Pérez');
    escribir('RUT', '12345678-5');
    escribir('Correo electrónico', 'juan@correo.cl');
    escribir('Teléfono', '+56912345678');
    escribir('Fecha de nacimiento', '2000-01-15');
    escribir('Contraseña', 'abc12345');
    escribir('Confirmar contraseña', 'abc12345');
  };

  it('muestra errores de obligatoriedad si se envía vacío', () => {
    render(<FormularioRegistro />);

    enviar();

    expect(screen.getByText('El nombre es obligatorio.')).toBeInTheDocument();
    expect(screen.getByText('El apellido es obligatorio.')).toBeInTheDocument();
    expect(screen.getByText('El RUT es obligatorio.')).toBeInTheDocument();
    expect(screen.getByText('La fecha de nacimiento es obligatoria.')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('rechaza un nombre con números', () => {
    render(<FormularioRegistro />);

    llenarTodoCorrecto();
    escribir('Nombre', 'Juan123');
    enviar();

    expect(screen.getByText('El nombre debe contener solo letras.')).toBeInTheDocument();
  });

  it('avisa cuando las contraseñas no coinciden', () => {
    render(<FormularioRegistro />);

    llenarTodoCorrecto();
    escribir('Confirmar contraseña', 'distinta99');
    enviar();

    expect(screen.getByText('Las contraseñas no coinciden.')).toBeInTheDocument();
  });

  it('rechaza un teléfono que no es numérico', () => {
    render(<FormularioRegistro />);

    llenarTodoCorrecto();
    escribir('Teléfono', '+56abcdefghi');
    enviar();

    expect(screen.getByText(/El teléfono debe tener el formato/)).toBeInTheDocument();
  });

  it('con datos correctos envía el registro al backend', async () => {
    const post = vi.spyOn(api, 'post').mockResolvedValue({ data: {} });
    render(<FormularioRegistro />);

    llenarTodoCorrecto();
    enviar();

    expect(await screen.findByRole('status')).toHaveTextContent('Registro exitoso');
    expect(post).toHaveBeenCalledWith('/api/auth/registro', expect.objectContaining({ correo: 'juan@correo.cl' }));
  });
});
