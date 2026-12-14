import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import Layout from '../components/Layout';
import Seccion from '../components/Seccion';
import ItemCarrito from '../components/ItemCarrito';

import { useAuth } from '../hooks/useAuth';
import { useCarrito } from '../hooks/useCarrito';
import { formatearPrecio } from '../utils/formato';
import api from '../services/api';
import { mensajeDeError } from '../utils/errores';

// Página /carrito. Muestra lo que el backend tiene guardado para el usuario
// de la sesión actual. Todas las acciones pasan por CarritoContext.
function Carrito() {
  const { usuario, cargando: cargandoSesion } = useAuth();
  const {
    items, total, cantidadTotal, cargando, ocupado, error,
    cambiarCantidad, quitar, vaciar, recargar,
  } = useCarrito();

  // Mensaje de la última acción: { tipo: 'ok' | 'error', texto }
  const [aviso, setAviso] = useState(null);

  // Cada vez que se abre la página se consulta el backend: así el stock y los
  // avisos de "sin stock suficiente" reflejan la situación real de ese momento.
  useEffect(() => {
    if (usuario) recargar();
  }, [usuario, recargar]);

  const mostrarResultado = (resultado, textoOk) => {
    if (!resultado.ok) setAviso({ tipo: 'error', texto: resultado.mensaje });
    else setAviso(textoOk ? { tipo: 'ok', texto: textoOk } : null);
  };

  const manejarCambio = async (productoId, cantidad) =>
    mostrarResultado(await cambiarCantidad(productoId, cantidad));

  const manejarQuitar = async (item) =>
    mostrarResultado(await quitar(item.productoId), `Se quitó "${item.nombre}" del carrito.`);

  const [orden, setOrden] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const finalizar = async () => {
    setEnviando(true);
    try {
      const { data } = await api.post('/api/ventas');
      setOrden(data);
      setAviso({ tipo: 'ok', texto: `Compra confirmada. Orden N° ${data.id}.` });
    } catch (e) {
      setAviso({ tipo: 'error', texto: mensajeDeError(e) });
    }
    await recargar();
    setEnviando(false);
  };

  const manejarVaciar = async () => {
    if (!window.confirm('¿Seguro que quieres vaciar todo el carrito?')) return;
    mostrarResultado(await vaciar(), 'El carrito quedó vacío.');
  };

  const hayNoDisponibles = items.some((item) => !item.disponible);

  const contenido = () => {
    if (cargandoSesion) return <p>Verificando tu sesión...</p>;

    if (!usuario) {
      return (
        <div className="carrito-vacio">
          <p>Debes iniciar sesión para ver y modificar tu carrito.</p>
          <Link to="/login" state={{ desde: '/carrito' }} className="boton boton-primario">
            Iniciar sesión
          </Link>
        </div>
      );
    }

    if (cargando) return <p>Cargando tu carrito...</p>;

    if (error) {
      return (
        <div className="carrito-vacio">
          <p className="mensaje-aviso" role="alert">{error}</p>
          <button type="button" className="boton boton-outline" onClick={recargar}>
            Reintentar
          </button>
        </div>
      );
    }

    if (items.length === 0) {
      return (
        <div className="carrito-vacio">
          <p>Tu carrito está vacío.</p>
          <Link to="/productos" className="boton boton-primario">Ver catálogo</Link>
        </div>
      );
    }

    return (
      <div className="carrito">
        <ul className="carrito-lista">
          {items.map((item) => (
            <ItemCarrito
              key={item.productoId}
              item={item}
              ocupado={ocupado}
              onCambiar={manejarCambio}
              onQuitar={manejarQuitar}
            />
          ))}
        </ul>

        <aside className="resumen-carrito" aria-label="Resumen de compra">
          <h3>Resumen de compra</h3>
          <p>Cantidad total de productos: <strong>{cantidadTotal}</strong></p>

          <ul className="resumen-lineas">
            {items.map((item) => (
              <li key={item.productoId}>
                <span>{item.nombre} x{item.cantidad}</span>
                <span>{item.disponible ? formatearPrecio(item.subtotal) : '—'}</span>
              </li>
            ))}
          </ul>

          {hayNoDisponibles && (
            <p className="mensaje-aviso" role="alert">
              Hay productos sin stock suficiente. Ajusta la cantidad o elimínalos: no se suman al total.
            </p>
          )}

          <div className="total-compra">
            <p className="total-etiqueta">Total de la compra</p>
            <p className="precio" data-testid="total-carrito">{formatearPrecio(total)}</p>
          </div>

          <button
            type="button"
            className="boton boton-primario"
            disabled={ocupado || enviando || hayNoDisponibles}
            onClick={finalizar}
          >
            {enviando ? 'Procesando…' : 'Finalizar compra'}
          </button>

          <button
            type="button"
            className="boton boton-outline"
            disabled={ocupado}
            onClick={manejarVaciar}
          >
            Vaciar carrito
          </button>
        </aside>
      </div>
    );
  };

  return (
    <Layout titulo="Carrito">
      <Seccion etiqueta="Tu compra" titulo="Carrito de compras">
        {aviso && (
          <p
            className={aviso.tipo === 'ok' ? 'mensaje-ok' : 'mensaje-aviso'}
            role={aviso.tipo === 'ok' ? 'status' : 'alert'}
          >
            {aviso.texto}
          </p>
        )}
        {orden && (
          <div className="tarjeta-formulario">
            <h3>Comprobante N° {orden.id}</h3>
            <ul>
              {orden.detalle.map((d) => (
                <li key={d.productoId}>{d.nombre} x{d.cantidad}: {formatearPrecio(d.precio * d.cantidad)}</li>
              ))}
            </ul>
            <p>Total: <strong>{formatearPrecio(orden.total)}</strong></p>
            <Link to="/perfil">Ver mis compras</Link>
          </div>
        )}
        {contenido()}
      </Seccion>
    </Layout>
  );
}

export default Carrito;
