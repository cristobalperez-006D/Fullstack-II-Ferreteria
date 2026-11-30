import { describe, it, expect, vi, beforeEach } from 'vitest';

// Se reemplaza Axios por una versión falsa: solo se comprueba QUÉ endpoint
// real se llama y con qué datos.
vi.mock('./api', () => ({
  default: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

import api from './api';
import {
  obtenerCarrito, agregarProducto, cambiarCantidad, quitarProducto, vaciarCarrito,
} from './carritoService';

describe('carritoService (endpoints reales del backend)', () => {
  const resumen = { items: [], total: 0 };

  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockResolvedValue({ data: resumen });
    api.post.mockResolvedValue({ data: resumen });
    api.patch.mockResolvedValue({ data: resumen });
    api.delete.mockResolvedValue({ status: 204 });
  });

  it('GET /api/carrito', async () => {
    expect(await obtenerCarrito()).toBe(resumen);
    expect(api.get).toHaveBeenCalledWith('/api/carrito');
  });

  it('POST /api/carrito/items con productoId y cantidad', async () => {
    expect(await agregarProducto(2, 3)).toBe(resumen);
    expect(api.post).toHaveBeenCalledWith('/api/carrito/items', { productoId: 2, cantidad: 3 });
  });

  it('PATCH /api/carrito/items/{productoId} con la nueva cantidad', async () => {
    expect(await cambiarCantidad(2, 5)).toBe(resumen);
    expect(api.patch).toHaveBeenCalledWith('/api/carrito/items/2', { cantidad: 5 });
  });

  it('DELETE /api/carrito/items/{productoId}', async () => {
    await quitarProducto(2);
    expect(api.delete).toHaveBeenCalledWith('/api/carrito/items/2');
  });

  it('DELETE /api/carrito', async () => {
    await vaciarCarrito();
    expect(api.delete).toHaveBeenCalledWith('/api/carrito');
  });
});
