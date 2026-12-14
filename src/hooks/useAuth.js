import { useContext } from 'react';
import { AuthContext } from '../context/contextos';

// Uso: const { usuario, iniciarSesion, cerrarSesion } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
