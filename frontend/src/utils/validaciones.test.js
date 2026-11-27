import { describe, it, expect } from 'vitest';
import {
  validarRut,
  calcularEdad,
  esMayorDeEdad,
  validarLogin,
  validarRegistro,
} from './validaciones';

// Datos de un registro 100% correcto; cada prueba cambia solo lo que necesita.
const registroValido = {
  nombre: 'Juan',
  apellido: 'Pérez',
  rut: '12345678-5',
  correo: 'juan@correo.cl',
  telefono: '+56912345678',
  fechaNacimiento: '2000-01-15',
  clave: 'abc12345',
  claveConfirmar: 'abc12345',
};

// "Hoy" fijo para que las pruebas den siempre el mismo resultado.
const HOY = new Date(2026, 8, 6); // 6 de septiembre de 2026

describe('validarRut', () => {
  it('acepta un RUT con dígito verificador correcto', () => {
    expect(validarRut('12345678-5')).toBe(true);
    expect(validarRut('11111111-1')).toBe(true);
  });

  it('rechaza un RUT con dígito verificador incorrecto', () => {
    expect(validarRut('12345678-9')).toBe(false);
  });

  it('rechaza un RUT sin guion o con letras', () => {
    expect(validarRut('123456785')).toBe(false);
    expect(validarRut('abcdefgh-5')).toBe(false);
  });
});

describe('edad', () => {
  it('calcula 18 años el mismo día del cumpleaños', () => {
    expect(calcularEdad('2008-09-06', HOY)).toBe(18);
  });

  it('un día antes de cumplir 18 todavía tiene 17', () => {
    expect(calcularEdad('2008-09-07', HOY)).toBe(17);
    expect(esMayorDeEdad('2008-09-07', HOY)).toBe(false);
  });

  it('rechaza fechas vacías o futuras', () => {
    expect(esMayorDeEdad('', HOY)).toBe(false);
    expect(esMayorDeEdad('2030-01-01', HOY)).toBe(false);
  });
});

describe('validarLogin', () => {
  it('sin errores cuando correo y contraseña son correctos', () => {
    expect(validarLogin({ correo: 'a@b.cl', clave: '123456' })).toEqual({});
  });

  it('exige correo y contraseña', () => {
    const errores = validarLogin({ correo: '', clave: '' });
    expect(errores.correo).toBe('El correo electrónico es obligatorio.');
    expect(errores.clave).toBe('La contraseña es obligatoria.');
  });

  it('rechaza un correo con formato inválido', () => {
    const errores = validarLogin({ correo: 'sin-arroba', clave: '123456' });
    expect(errores.correo).toBe('El formato del correo no es válido.');
  });

  it('rechaza una contraseña de menos de 6 caracteres', () => {
    const errores = validarLogin({ correo: 'a@b.cl', clave: '123' });
    expect(errores.clave).toBe('La contraseña debe tener al menos 6 caracteres.');
  });
});

describe('validarRegistro', () => {
  it('sin errores con todos los datos correctos', () => {
    expect(validarRegistro(registroValido, HOY)).toEqual({});
  });

  it('marca como obligatorios los campos vacíos', () => {
    const vacio = {
      nombre: '', apellido: '', rut: '', correo: '',
      telefono: '', fechaNacimiento: '', clave: '', claveConfirmar: '',
    };
    const errores = validarRegistro(vacio, HOY);
    expect(Object.keys(errores).length).toBe(8);
  });

  it('nombre y apellido aceptan solo letras (con tildes y ñ)', () => {
    expect(validarRegistro({ ...registroValido, nombre: 'Ñandú José' }, HOY).nombre).toBe(undefined);
    expect(validarRegistro({ ...registroValido, nombre: 'Juan1' }, HOY).nombre).toBe(
      'El nombre debe contener solo letras.'
    );
    expect(validarRegistro({ ...registroValido, apellido: 'Pé@rez' }, HOY).apellido).toBe(
      'El apellido debe contener solo letras.'
    );
  });

  it('el teléfono debe tener formato +56 y 9 dígitos', () => {
    expect(validarRegistro({ ...registroValido, telefono: '912345678' }, HOY).telefono).toBe(
      'El teléfono debe tener el formato +56912345678 (solo números).'
    );
    expect(validarRegistro({ ...registroValido, telefono: '+5691234abcd' }, HOY).telefono).not.toBe(undefined);
  });

  it('rechaza a menores de 18 años', () => {
    const errores = validarRegistro({ ...registroValido, fechaNacimiento: '2015-05-05' }, HOY);
    expect(errores.fechaNacimiento).toBe('Debes ser mayor de 18 años para registrarte.');
  });

  it('la contraseña exige 8 caracteres con letras y números', () => {
    const msg = 'La contraseña debe tener mínimo 8 caracteres, con letras y números.';
    expect(validarRegistro({ ...registroValido, clave: 'abc123', claveConfirmar: 'abc123' }, HOY).clave).toBe(msg);
    expect(validarRegistro({ ...registroValido, clave: 'sololetras', claveConfirmar: 'sololetras' }, HOY).clave).toBe(msg);
    expect(validarRegistro({ ...registroValido, clave: '12345678', claveConfirmar: '12345678' }, HOY).clave).toBe(msg);
  });

  it('las contraseñas deben coincidir', () => {
    const errores = validarRegistro({ ...registroValido, claveConfirmar: 'otraClave99' }, HOY);
    expect(errores.claveConfirmar).toBe('Las contraseñas no coinciden.');
  });
});
