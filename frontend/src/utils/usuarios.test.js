import { describe, it, expect } from 'vitest';
import { obtenerUsuarios, registrarUsuario, iniciarSesion } from './usuarios';

// Almacén falso en memoria: así la prueba no depende del navegador.
function crearAlmacenFalso() {
  const datos = {};
  return {
    getItem: (clave) => (clave in datos ? datos[clave] : null),
    setItem: (clave, valor) => { datos[clave] = String(valor); },
  };
}

const ana = {
  nombre: 'Ana',
  apellido: 'Soto',
  rut: '12345678-5',
  correo: 'Ana@Correo.cl',
  telefono: '+56912345678',
  fechaNacimiento: '1995-03-10',
  clave: 'abc12345',
  claveConfirmar: 'abc12345',
};

describe('registrarUsuario', () => {
  it('guarda un usuario nuevo', () => {
    const almacen = crearAlmacenFalso();

    const resultado = registrarUsuario(ana, almacen);

    expect(resultado.ok).toBe(true);
    expect(obtenerUsuarios(almacen).length).toBe(1);
  });

  it('no guarda la confirmación de contraseña', () => {
    const almacen = crearAlmacenFalso();
    registrarUsuario(ana, almacen);

    expect(obtenerUsuarios(almacen)[0].claveConfirmar).toBe(undefined);
  });

  it('rechaza un correo repetido (sin distinguir mayúsculas)', () => {
    const almacen = crearAlmacenFalso();
    registrarUsuario(ana, almacen);

    const resultado = registrarUsuario({ ...ana, rut: '11111111-1', correo: 'ana@correo.cl' }, almacen);

    expect(resultado.ok).toBe(false);
    expect(resultado.errores.correo).toBe('Ya existe una cuenta registrada con este correo.');
    expect(obtenerUsuarios(almacen).length).toBe(1);
  });

  it('rechaza un RUT repetido', () => {
    const almacen = crearAlmacenFalso();
    registrarUsuario(ana, almacen);

    const resultado = registrarUsuario({ ...ana, correo: 'otra@correo.cl' }, almacen);

    expect(resultado.ok).toBe(false);
    expect(resultado.errores.rut).toBe('Ya existe una cuenta registrada con este RUT.');
  });
});

describe('iniciarSesion', () => {
  it('no deja entrar si el correo no está registrado', () => {
    const almacen = crearAlmacenFalso();

    const resultado = iniciarSesion('nadie@correo.cl', '123456', almacen);

    expect(resultado.ok).toBe(false);
    expect(resultado.campo).toBe('correo');
    expect(resultado.mensaje).toBe('No existe una cuenta con este correo. Regístrate primero.');
  });

  it('no deja entrar con la contraseña equivocada', () => {
    const almacen = crearAlmacenFalso();
    registrarUsuario(ana, almacen);

    const resultado = iniciarSesion('ana@correo.cl', 'otraClave1', almacen);

    expect(resultado.ok).toBe(false);
    expect(resultado.campo).toBe('clave');
  });

  it('deja entrar con correo y contraseña correctos', () => {
    const almacen = crearAlmacenFalso();
    registrarUsuario(ana, almacen);

    const resultado = iniciarSesion('  ANA@correo.cl ', 'abc12345', almacen);

    expect(resultado.ok).toBe(true);
    expect(resultado.usuario.nombre).toBe('Ana');
  });
});
