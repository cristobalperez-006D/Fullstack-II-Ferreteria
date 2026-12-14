import { Link } from 'react-router-dom';

function Footer({ anio, nombreTienda, mostrarEnlaces = true }) {
  return (
    <footer id="pie">
      <p>&copy; {anio} {nombreTienda}</p>
      {mostrarEnlaces && (
        <p>
          <Link to="/registro">Crear cuenta</Link> &middot; <Link to="/login">Iniciar sesión</Link>
        </p>
      )}
    </footer>
  );
}

export default Footer;
