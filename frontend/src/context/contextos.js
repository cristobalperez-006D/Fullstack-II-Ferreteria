import { createContext } from 'react';

// Los dos "contextos" de la aplicación. Los valores por defecto representan
// "sin sesión y sin carrito": así los componentes (y sus pruebas) funcionan
// aunque no estén dentro de un Provider.

export const AuthContext = createContext({
  usuario: null,
  cargando: false,
  iniciarSesion: async () => {
    throw new Error('AuthProvider no está disponible.');
  },
  cerrarSesion: async () => {},
});

const SIN_PROVIDER = { ok: false, mensaje: 'El carrito no está disponible.' };

export const CarritoContext = createContext({
  items: [],
  total: 0,
  cantidadTotal: 0,
  cargando: false,
  ocupado: false,
  error: '',
  cantidadEnCarrito: () => 0,
  recargar: async () => {},
  agregar: async () => SIN_PROVIDER,
  cambiarCantidad: async () => SIN_PROVIDER,
  quitar: async () => SIN_PROVIDER,
  vaciar: async () => SIN_PROVIDER,
});
