import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import { mensajeDeError } from '../utils/errores';
import { formatearPrecio } from '../utils/formato';

function Perfil() {
  const { usuario } = useAuth();
  const [ventas, setVentas] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/api/ventas')
      .then(({ data }) => setVentas(data.filter((v) => v.usuarioId === usuario.id)))
      .catch((e) => setError(mensajeDeError(e)));
  }, [usuario.id]);

  return (
    <Layout titulo="Mi perfil">
      <section className="seccion">
        <h2>{usuario.nombre} {usuario.apellido}</h2>
        <p>{usuario.correo} · {usuario.rut} · {usuario.telefono} · {usuario.rol}</p>
        <h3>Historial de compras</h3>
        {error && <p role="alert">{error}</p>}
        {!ventas && !error && <p>Cargando…</p>}
        {ventas?.length === 0 && <p>Aún no tienes compras.</p>}
        {ventas?.map((v) => (
          <article key={v.id} className="tarjeta-formulario">
            <h4>Orden N° {v.id} · {new Date(v.fecha).toLocaleDateString('es-CL')} · {v.estado}</h4>
            <ul>{v.detalle.map((d) => <li key={d.productoId}>{d.nombre} x{d.cantidad}</li>)}</ul>
            <p>Total: {formatearPrecio(v.total)}</p>
          </article>
        ))}
      </section>
    </Layout>
  );
}

export default Perfil;
