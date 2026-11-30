import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import FormularioLogin from './FormularioLogin';
import { AuthContext } from '../context/contextos';

// El login ahora lo valida el backend (POST /api/auth/login). En las pruebas se
// reemplaza "iniciarSesion" por una función falsa que simula su respuesta.
describe('FormularioLogin', () => {
  const renderizar = (iniciarSesion = vi.fn(), props = {}) =>
    render(
      <AuthContext.Provider value={{ iniciarSesion }}>
        <FormularioLogin {...props} />
      </AuthContext.Provider>
    );

  const escribir = (etiqueta, valor) =>
    fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });

  const enviar = () => fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));

  it('muestra errores si se envía vacío', () => {
    const iniciarSesion = vi.fn();
    renderizar(iniciarSesion);

    enviar();

    expect(screen.getByText('El correo electrónico es obligatorio.')).toBeInTheDocument();
    expect(screen.getByText('La contraseña es obligatoria.')).toBeInTheDocument();
    expect(iniciarSesion).not.toHaveBeenCalled();
  });

  it('muestra error si el correo no tiene formato válido', () => {
    renderizar();

    escribir('Correo electrónico', 'correo-malo');
    escribir('Contraseña', '123456');
    enviar();

    expect(screen.getByText('El formato del correo no es válido.')).toBeInTheDocument();
  });

  it('muestra error si la contraseña es muy corta', () => {
    renderizar();

    escribir('Correo electrónico', 'ana@correo.cl');
    escribir('Contraseña', '123');
    enviar();

    expect(screen.getByText('La contraseña debe tener al menos 6 caracteres.')).toBeInTheDocument();
  });

  it('NO deja entrar si el backend rechaza las credenciales', async () => {
    const iniciarSesion = vi.fn().mockRejectedValue(new Error('Correo o contraseña incorrectos.'));
    renderizar(iniciarSesion);

    escribir('Correo electrónico', 'nadie@correo.cl');
    escribir('Contraseña', '123456');
    enviar();

    expect(await screen.findByText('Correo o contraseña incorrectos.')).toBeInTheDocument();
    expect(iniciarSesion).toHaveBeenCalledWith('nadie@correo.cl', '123456');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('con credenciales correctas da la bienvenida y limpia el formulario', async () => {
    const iniciarSesion = vi.fn().mockResolvedValue({ id: 2, nombre: 'Ana' });
    renderizar(iniciarSesion);

    escribir('Correo electrónico', 'ana@correo.cl');
    escribir('Contraseña', '123456');
    enviar();

    expect(await screen.findByRole('status')).toHaveTextContent('Sesión iniciada correctamente. ¡Bienvenido/a, Ana!');
    expect(screen.getByLabelText('Correo electrónico').value).toBe('');
  });

  it('llama a onExito tras un login correcto (para volver a la página anterior)', async () => {
    const usuario = { id: 2, nombre: 'Ana' };
    const onExito = vi.fn();
    renderizar(vi.fn().mockResolvedValue(usuario), { onExito });

    escribir('Correo electrónico', 'ana@correo.cl');
    escribir('Contraseña', '123456');
    enviar();

    await screen.findByRole('status');
    expect(onExito).toHaveBeenCalledWith(usuario);
  });

  it('el error desaparece cuando el usuario empieza a corregir el campo', () => {
    renderizar();

    enviar();
    expect(screen.getByText('El correo electrónico es obligatorio.')).toBeInTheDocument();

    escribir('Correo electrónico', 'a');
    expect(screen.queryByText('El correo electrónico es obligatorio.')).not.toBeInTheDocument();
  });
});
