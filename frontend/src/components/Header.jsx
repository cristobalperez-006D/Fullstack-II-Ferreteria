import { Link, useLocation } from 'react-router-dom';

import { useAuth } from '../hooks/useAuth';
import { useCarrito } from '../hooks/useCarrito';

function Header({ titulo, subtitulo, itemsMenu }) {
  const { pathname } = useLocation();
  const { usuario, cerrarSesion } = useAuth();
  const { cantidadTotal } = useCarrito();

  const estaActivo = (item) =>
    item.href === '/'
      ? pathname === '/'
      : pathname.startsWith(item.prefijo ?? item.href);

  // Con sesión iniciada no tiene sentido mostrar "Iniciar sesión" ni "Registrarse".
  const itemsVisibles = itemsMenu.filter((item) => !(item.soloInvitado && usuario));

  return (
    <header id="encabezado">
      <h1>{titulo}</h1>
      {subtitulo && <p>{subtitulo}</p>}

      <nav id="menu-principal" aria-label="Menú principal">
        <ul>
          {itemsVisibles.map((item) => (
            <li key={item.href}>
              <Link
                to={item.href}
                className={estaActivo(item) ? 'activo' : undefined}
                aria-current={estaActivo(item) ? 'page' : undefined}
              >
                {item.label}
                {item.contador && cantidadTotal > 0 && (
                  <span className="contador-carrito">{cantidadTotal}</span>
                )}
              </Link>
            </li>
          ))}

          {usuario?.rol === 'ADMIN' && (
            <li><Link to="/admin">Panel Admin</Link></li>
          )}

          {usuario && (
            <>
              <li><Link to="/perfil" className="menu-usuario">Hola, {usuario.nombre}</Link></li>
              <li>
                <button type="button" onClick={cerrarSesion}>Cerrar sesión</button>
              </li>
            </>
          )}
        </ul>
      </nav>
    </header>
  );
}

export default Header;
