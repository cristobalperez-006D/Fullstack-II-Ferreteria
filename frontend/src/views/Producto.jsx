import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import Layout from '../components/Layout';
import SelectorCantidad from '../components/SelectorCantidad';
import NoEncontrado from '../components/NoEncontrado';

import { productos } from '../data/productos';
import { formatearPrecio } from '../utils/formato';

// Componente interno: dibuja el detalle de UN producto y maneja su estado.
function DetalleProducto({ producto }) {
  const [cantidad, setCantidad] = useState(1);
  const [mostrarFicha, setMostrarFicha] = useState(false);
  const [mensajeCarrito, setMensajeCarrito] = useState('');

  const mensajeStock =
    cantidad >= producto.stock
      ? `Has alcanzado el stock disponible (${producto.stock} unidades).`
      : `${producto.stock} unidades disponibles.`;

  const cambiarCantidad = (nuevaCantidad) => {
    setCantidad(nuevaCantidad);
    setMensajeCarrito('');
  };

  const agregarAlCarrito = () => {
    setMensajeCarrito(`Agregado al carrito: ${cantidad} unidad(es) de ${producto.nombre}.`);
  };

  return (
    <>
      <p><Link to="/productos">&larr; Volver al catálogo</Link></p>

      <section className="seccion detalle-producto">
        <div>
          <img src={producto.imagen} alt={producto.nombre} />
        </div>

        <article>
          <p className="eyebrow">{producto.categoria}</p>
          <h2>{producto.nombre}</h2>
          <p className="precio">{formatearPrecio(producto.precio)}</p>
          <p>{producto.detalle}</p>

          <p><strong>Stock disponible:</strong> {producto.stock} unidades</p>

          <h3 className="subtitulo-cantidad">Cantidad</h3>
          <SelectorCantidad cantidad={cantidad} stock={producto.stock} onCambiar={cambiarCantidad} />
          <p>{mensajeStock}</p>

          <div className="total-compra">
            <p className="total-etiqueta">Total a pagar</p>
            <p className="precio" data-testid="total">
              {formatearPrecio(cantidad * producto.precio)}
            </p>
          </div>

          <button type="button" className="boton boton-primario" onClick={agregarAlCarrito}>
            Agregar al carrito
          </button>

          {mensajeCarrito && (
            <p className="mensaje-ok" role="status">{mensajeCarrito}</p>
          )}

          <div className="ficha">
            <button
              type="button"
              className="boton boton-outline"
              aria-expanded={mostrarFicha}
              onClick={() => setMostrarFicha(!mostrarFicha)}
            >
              {mostrarFicha ? 'Ocultar ficha técnica' : 'Ver ficha técnica'}
            </button>

            {mostrarFicha && (
              <dl className="ficha-lista">
                {producto.ficha.map(([nombre, valor]) => (
                  <div key={nombre}>
                    <dt>{nombre}</dt>
                    <dd>{valor}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </article>
      </section>
    </>
  );
}

// Vista (la "página"): lee el :id de la URL y busca el producto.
function Producto() {
  const { id } = useParams();
  const producto = productos.find((p) => p.id === Number(id));

  return (
    <Layout titulo={producto ? 'Detalle de producto' : 'Producto no encontrado'}>
      {producto ? (
        // key={producto.id}: al cambiar de producto, React reinicia el estado
        // (cantidad, ficha abierta) en vez de arrastrarlo al siguiente.
        <DetalleProducto key={producto.id} producto={producto} />
      ) : (
        <NoEncontrado
          titulo="Producto no encontrado"
          mensaje="El producto que buscas no existe o ya no está disponible."
        />
      )}
    </Layout>
  );
}

export default Producto;
