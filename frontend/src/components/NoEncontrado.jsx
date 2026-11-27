import { Link } from 'react-router-dom';

// Contenido de los errores 404 (página o producto que no existe).
function NoEncontrado({ titulo, mensaje }) {
  return (
    <section className="seccion error-404">
      <p className="codigo-error">404</p>
      <h2>{titulo}</h2>
      <p>{mensaje}</p>
      <p>
        <Link to="/" className="boton boton-primario">Volver al inicio</Link>
        <Link to="/productos" className="boton boton-outline">Ver catálogo</Link>
      </p>
    </section>
  );
}

export default NoEncontrado;
