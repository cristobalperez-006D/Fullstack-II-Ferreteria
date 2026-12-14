import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

// El rol USER de la rúbrica corresponde a CLIENTE en este proyecto.
function RutaProtegida({ rol, children }) {
  const { usuario, cargando } = useAuth();
  const { pathname } = useLocation();

  if (cargando) return <p>Cargando sesión…</p>;
  if (!usuario) return <Navigate to="/login" replace state={{ desde: pathname }} />;
  if (rol && usuario.rol !== rol) return <Navigate to="/" replace />;
  return children;
}

export default RutaProtegida;
