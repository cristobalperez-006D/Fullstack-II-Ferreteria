import api from './api';

// Un archivo = un lugar donde viven las peticiones del carrito.
// Los componentes NO llaman a Axios directamente: usan CarritoContext.
// El usuario lo identifica el backend con el JWT; nunca se envía su id.
//
// Las respuestas de GET, POST y PATCH tienen esta forma:
//   { items: [{ productoId, nombre, imagen, precioUnitario, cantidad,
//               subtotal, disponible, stock }], total }

const RUTA = '/api/carrito';

// GET /api/carrito
export const obtenerCarrito = () => api.get(RUTA).then((r) => r.data);

// POST /api/carrito/items  (si el producto ya está, el backend SUMA la cantidad)
export const agregarProducto = (productoId, cantidad) =>
  api.post(`${RUTA}/items`, { productoId, cantidad }).then((r) => r.data);

// PATCH /api/carrito/items/{productoId}  (fija la cantidad exacta)
export const cambiarCantidad = (productoId, cantidad) =>
  api.patch(`${RUTA}/items/${productoId}`, { cantidad }).then((r) => r.data);

// DELETE /api/carrito/items/{productoId}  (responde 204, sin cuerpo)
export const quitarProducto = (productoId) => api.delete(`${RUTA}/items/${productoId}`);

// DELETE /api/carrito  (responde 204, sin cuerpo)
export const vaciarCarrito = () => api.delete(RUTA);
