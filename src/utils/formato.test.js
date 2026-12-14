import { describe, it, expect } from 'vitest';
import { formatearPrecio } from './formato';
import { limitarCantidad } from './cantidad';

describe('formatearPrecio', () => {
  it('agrega signo peso y punto de miles', () => {
    expect(formatearPrecio(34990)).toBe('$34.990');
    expect(formatearPrecio(419880)).toBe('$419.880');
    expect(formatearPrecio(1234567)).toBe('$1.234.567');
  });

  it('no agrega puntos en montos menores a mil', () => {
    expect(formatearPrecio(990)).toBe('$990');
  });
});

describe('limitarCantidad', () => {
  it('nunca baja de 1', () => {
    expect(limitarCantidad(0, 12)).toBe(1);
    expect(limitarCantidad(-5, 12)).toBe(1);
    expect(limitarCantidad('abc', 12)).toBe(1);
  });

  it('nunca supera el stock', () => {
    expect(limitarCantidad(50, 12)).toBe(12);
  });

  it('deja pasar valores dentro del rango', () => {
    expect(limitarCantidad(5, 12)).toBe(5);
    expect(limitarCantidad('7', 12)).toBe(7);
  });
});
