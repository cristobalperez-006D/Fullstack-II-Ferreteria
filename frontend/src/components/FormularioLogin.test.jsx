import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import FormularioLogin from './FormularioLogin';
import { registrarUsuario } from '../utils/usuarios';

describe('FormularioLogin', () => {
  // Cada prueba parte con el "navegador" sin usuarios registrados.
  beforeEach(() => {
    localStorage.clear();
  });

  // Registra a Ana para las pruebas que necesitan una cuenta existente.
  const registrarAna = () =>
    registrarUsuario({
      nombre: 'Ana', apellido: 'Soto', rut: '12345678-5', correo: 'ana@correo.cl',
      telefono: '+56912345678', fechaNacimiento: '1995-03-10', clave: '123456',
    });

  const escribir = (etiqueta, valor) =>
    fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });

  const enviar = () => fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));

  it('muestra errores si se envía vacío', () => {
    render(<FormularioLogin />);

    enviar();

    expect(screen.getByText('El correo electrónico es obligatorio.')).toBeInTheDocument();
    expect(screen.getByText('La contraseña es obligatoria.')).toBeInTheDocument();
  });

  it('muestra error si el correo no tiene formato válido', () => {
    render(<FormularioLogin />);

    escribir('Correo electrónico', 'correo-malo');
    escribir('Contraseña', '123456');
    enviar();

    expect(screen.getByText('El formato del correo no es válido.')).toBeInTheDocument();
  });

  it('muestra error si la contraseña es muy corta', () => {
    render(<FormularioLogin />);

    escribir('Correo electrónico', 'ana@correo.cl');
    escribir('Contraseña', '123');
    enviar();

    expect(screen.getByText('La contraseña debe tener al menos 6 caracteres.')).toBeInTheDocument();
  });

  it('NO deja entrar si el correo no está registrado', () => {
    render(<FormularioLogin />);

    escribir('Correo electrónico', 'nadie@correo.cl');
    escribir('Contraseña', '123456');
    enviar();

    expect(screen.getByText('No existe una cuenta con este correo. Regístrate primero.')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('NO deja entrar con la contraseña equivocada', () => {
    registrarAna();
    render(<FormularioLogin />);

    escribir('Correo electrónico', 'ana@correo.cl');
    escribir('Contraseña', 'incorrecta1');
    enviar();

    expect(screen.getByText('La contraseña es incorrecta.')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('con una cuenta registrada y datos correctos da la bienvenida y limpia el formulario', () => {
    registrarAna();
    render(<FormularioLogin />);

    escribir('Correo electrónico', 'ana@correo.cl');
    escribir('Contraseña', '123456');
    enviar();

    expect(screen.getByRole('status')).toHaveTextContent('Sesión iniciada correctamente. ¡Bienvenido/a, Ana!');
    expect(screen.getByLabelText('Correo electrónico').value).toBe('');
  });

  it('el error desaparece cuando el usuario empieza a corregir el campo', () => {
    render(<FormularioLogin />);

    enviar();
    expect(screen.getByText('El correo electrónico es obligatorio.')).toBeInTheDocument();

    escribir('Correo electrónico', 'a');
    expect(screen.queryByText('El correo electrónico es obligatorio.')).not.toBeInTheDocument();
  });
});
