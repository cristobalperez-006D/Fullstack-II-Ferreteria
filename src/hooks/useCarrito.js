import { useContext } from 'react';
import { CarritoContext } from '../context/contextos';

// Uso: const { items, total, agregar, quitar } = useCarrito();
export function useCarrito() {
  return useContext(CarritoContext);
}
