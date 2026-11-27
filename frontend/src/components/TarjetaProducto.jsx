import { Link } from 'react-router-dom';
import { formatearPrecio } from '../utils/formato';

function TarjetaProducto({ id, imagen, nombre, descripcion, precio }) {
  return (
    <article className="tarjeta">
      <img src={imagen} alt={nombre} />
      <h4>{nombre}</h4>
      <p>{descripcion}</p>
      <p className="precio">{formatearPrecio(precio)}</p>
      <Link to={`/producto/${id}`} className="boton boton-outline">
        Ver detalle
      </Link>
    </article>
  );
}

export default TarjetaProducto;
