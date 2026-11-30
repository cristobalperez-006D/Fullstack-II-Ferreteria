import { describe, it, expect } from 'vitest';
import { mensajeDeError } from './errores';

const conEstado = (status) => ({ response: { status } });

describe('mensajeDeError', () => {
  it('401: sesión expirada', () => {
    expect(mensajeDeError(conEstado(401))).toBe('Tu sesión expiró. Vuelve a iniciar sesión.');
  });

  it('403: sin permiso', () => {
    expect(mensajeDeError(conEstado(403))).toBe('No tienes permiso para realizar esta acción.');
  });

  it('409: stock insuficiente', () => {
    expect(mensajeDeError(conEstado(409))).toBe('No hay stock suficiente para esa cantidad.');
  });

  it('404: producto no disponible', () => {
    expect(mensajeDeError(conEstado(404))).toBe('El producto ya no está disponible.');
  });

  it('5xx: servicio no disponible', () => {
    expect(mensajeDeError(conEstado(503))).toMatch(/no está disponible/);
  });

  it('sin respuesta (gateway apagado o CORS): sugiere revisar el gateway', () => {
    expect(mensajeDeError(new Error('Network Error'))).toMatch(/API Gateway/);
  });
});
