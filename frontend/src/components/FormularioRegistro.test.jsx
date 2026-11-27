import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import FormularioRegistro from './FormularioRegistro';
import { obtenerUsuarios } from '../utils/usuarios';

describe('FormularioRegistro', () => {
  // Cada prueba parte con el "navegador" sin usuarios registrados.
  beforeEach(() => {
    localStorage.clear();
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

  it('con todos los datos correctos muestra éxito y limpia el formulario', () => {
    render(<FormularioRegistro />);

    llenarTodoCorrecto();
    enviar();

    expect(screen.getByRole('status')).toHaveTextContent('Registro exitoso');
    expect(screen.getByLabelText('Nombre').value).toBe('');
  });

  it('guarda al usuario registrado para poder iniciar sesión después', () => {
    render(<FormularioRegistro />);

    llenarTodoCorrecto();
    enviar();

    const usuarios = obtenerUsuarios();
    expect(usuarios.length).toBe(1);
    expect(usuarios[0].correo).toBe('juan@correo.cl');
  });

  it('no permite registrar dos veces el mismo correo', () => {
    render(<FormularioRegistro />);

    llenarTodoCorrecto();
    enviar(); // primer registro: correcto

    llenarTodoCorrecto();
    escribir('RUT', '11111111-1'); // otro RUT, mismo correo
    enviar();

    expect(screen.getByText('Ya existe una cuenta registrada con este correo.')).toBeInTheDocument();
    expect(obtenerUsuarios().length).toBe(1);
  });
});
