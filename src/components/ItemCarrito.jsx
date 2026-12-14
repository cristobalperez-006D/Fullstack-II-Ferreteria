import { useState } from 'react';
import { Link } from 'react-router-dom';

import { productos } from '../data/productos';
import { API_URL } from '../services/api';
import { formatearPrecio } from '../utils/formato';

// Una fila del carrito. No hace peticiones: avisa con onCambiar / onQuitar
// y la vista Carrito decide qué hacer (así la lógica queda en un solo lugar).
function ItemCarrito({ item, ocupado, onCambiar, onQuitar }) {
  // La imagen viene del backend como "/api/productos/imagenes/x.jpg".
  // Si no carga, se usa la del catálogo local.
  const imagenLocal = productos.find((p) => p.id === item.productoId)?.imagen;
  const [usarLocal, setUsarLocal] = useState(false);
  const imagen =
    !usarLocal && item.imagen
      ? item.imagen.startsWith('http') ? item.imagen : `${API_URL}${item.imagen}`
      : imagenLocal;

  const sinStockSuficiente = !item.disponible;

  return (
    <li className={`item-carrito${sinStockSuficiente ? ' item-carrito-sin-stock' : ''}`}>
      {imagen && (
        <img src={imagen} alt={item.nombre} onError={() => setUsarLocal(true)} />
      )}

      <div className="item-carrito-datos">
        <h3><Link to={`/producto/${item.productoId}`}>{item.nombre}</Link></h3>
        <p>Precio unitario: <strong>{formatearPrecio(item.precioUnitario)}</strong></p>
        <p>Stock disponible: {item.stock} unidades</p>

        {sinStockSuficiente && (
          <p className="mensaje-aviso" role="alert">
            {item.stock === 0
              ? 'Este producto ya no tiene stock disponible. No se incluye en el total.'
              : `Stock insuficiente: solo quedan ${item.stock} unidades y tienes ${item.cantidad} en el carrito. No se incluye en el total.`}
          </p>
        )}

        <div className="item-carrito-acciones">
          <div className="selector-cantidad">
            <button
              type="button"
              aria-label={`Restar unidad de ${item.nombre}`}
              disabled={ocupado || sinStockSuficiente || item.cantidad <= 1}
              onClick={() => onCambiar(item.productoId, item.cantidad - 1)}
            >
              -
            </button>
            <output aria-label={`Cantidad de ${item.nombre}`}>{item.cantidad}</output>
            <button
              type="button"
              aria-label={`Sumar unidad de ${item.nombre}`}
              disabled={ocupado || item.cantidad >= item.stock}
              onClick={() => onCambiar(item.productoId, item.cantidad + 1)}
            >
              +
            </button>
          </div>

          <p className="item-carrito-subtotal">
            Subtotal: <strong>{sinStockSuficiente ? '—' : formatearPrecio(item.subtotal)}</strong>
          </p>
        </div>

        <div className="item-carrito-botones">
          {sinStockSuficiente && item.stock > 0 && (
            <button
              type="button"
              className="boton boton-primario"
              disabled={ocupado}
              onClick={() => onCambiar(item.productoId, item.stock)}
            >
              Ajustar a {item.stock}
            </button>
          )}
          <button
            type="button"
            className="boton boton-outline"
            disabled={ocupado}
            aria-label={`Eliminar ${item.nombre}`}
            onClick={() => onQuitar(item)}
          >
            Eliminar
          </button>
        </div>
      </div>
    </li>
  );
}

export default ItemCarrito;
