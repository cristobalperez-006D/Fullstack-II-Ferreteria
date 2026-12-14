import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import Layout from '../components/Layout';
import SelectorCantidad from '../components/SelectorCantidad';
import NoEncontrado from '../components/NoEncontrado';

import { useAuth } from '../hooks/useAuth';
import { useCarrito } from '../hooks/useCarrito';
import { productos } from '../data/productos';
import { formatearPrecio } from '../utils/formato';

// Componente interno: dibuja el detalle de UN producto y maneja su estado.
function DetalleProducto({ producto }) {
  const [cantidad, setCantidad] = useState(1);
  const [mostrarFicha, setMostrarFicha] = useState(false);
  const { usuario } = useAuth();
  const { agregar, cantidadEnCarrito } = useCarrito();
  // Resultado de "Agregar al carrito": { tipo: 'ok' | 'error', texto, pedirLogin? }
  const [aviso, setAviso] = useState(null);
  const [agregando, setAgregando] = useState(false);

  const mensajeStock =
    cantidad >= producto.stock
      ? `Has alcanzado el stock disponible (${producto.stock} unidades).`
      : `${producto.stock} unidades disponibles.`;

  const cambiarCantidad = (nuevaCantidad) => {
    setCantidad(nuevaCantidad);
    setAviso(null);
  };

  const agregarAlCarrito = async () => {
    // El carrito vive en el backend y pertenece a un usuario: hace falta sesión.
    if (!usuario) {
      setAviso({
        tipo: 'error',
        texto: 'Debes iniciar sesión para agregar productos al carrito.',
        pedirLogin: true,
      });
      return;
    }

    // Revisión previa: lo que ya hay en el carrito cuenta contra el stock.
    // (El backend vuelve a comprobarlo y responde 409 si no alcanza.)
    const enCarrito = cantidadEnCarrito(producto.id);
    if (enCarrito + cantidad > producto.stock) {
      const quedan = Math.max(producto.stock - enCarrito, 0);
      setAviso({
        tipo: 'error',
        texto:
          quedan === 0
            ? `Ya tienes en tu carrito todo el stock disponible (${producto.stock} unidades).`
            : `Ya tienes ${enCarrito} en tu carrito. Solo puedes agregar ${quedan} unidad(es) más.`,
      });
      return;
    }

    setAgregando(true);
    const resultado = await agregar(producto.id, cantidad);
    setAgregando(false);

    setAviso(
      resultado.ok
        ? { tipo: 'ok', texto: `Agregado al carrito: ${cantidad} unidad(es) de ${producto.nombre}.`, verCarrito: true }
        : { tipo: 'error', texto: resultado.mensaje },
    );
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

          <button
            type="button"
            className="boton boton-primario"
            disabled={agregando}
            onClick={agregarAlCarrito}
          >
            Agregar al carrito
          </button>

          {aviso && (
            <p
              className={aviso.tipo === 'ok' ? 'mensaje-ok' : 'mensaje-aviso'}
              role={aviso.tipo === 'ok' ? 'status' : 'alert'}
            >
              {aviso.texto}
            </p>
          )}
          {aviso?.verCarrito && (
            <p><Link to="/carrito">Ver mi carrito</Link></p>
          )}
          {aviso?.pedirLogin && (
            <p>
              <Link to="/login" state={{ desde: `/producto/${producto.id}` }}>Ir a iniciar sesión</Link>
            </p>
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
