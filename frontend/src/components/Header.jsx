import { Link, useLocation } from 'react-router-dom';

function Header({ titulo, subtitulo, itemsMenu }) {
  const { pathname } = useLocation();

  const estaActivo = (item) =>
    item.href === '/'
      ? pathname === '/'
      : pathname.startsWith(item.prefijo ?? item.href);

  return (
    <header id="encabezado">
      <h1>{titulo}</h1>
      {subtitulo && <p>{subtitulo}</p>}

      <nav id="menu-principal" aria-label="Menú principal">
        <ul>
          {itemsMenu.map((item) => (
            <li key={item.href}>
              <Link
                to={item.href}
                className={estaActivo(item) ? 'activo' : undefined}
                aria-current={estaActivo(item) ? 'page' : undefined}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

export default Header;
