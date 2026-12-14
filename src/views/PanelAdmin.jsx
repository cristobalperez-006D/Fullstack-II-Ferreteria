import { useCallback, useEffect, useState } from 'react';
import Layout from '../components/Layout';
import api from '../services/api';
import { mensajeDeError } from '../utils/errores';

const VACIO = {
  nombre: '', categoria: '', descripcion: '', detalle: '',
  imagen: '/api/productos/imagenes/martillo.jpg',
  precio: '', stock: '', destacado: false, activo: true, ficha: [],
};
const TEXTOS = ['nombre', 'categoria', 'descripcion', 'detalle', 'imagen'];

function PanelAdmin() {
  const [productos, setProductos] = useState([]);
  const [form, setForm] = useState(VACIO);
  const [id, setId] = useState(null);
  const [error, setError] = useState('');

  const cargar = useCallback(() => api.get('/api/productos/admin')
    .then(({ data }) => setProductos(data))
    .catch((e) => setError(mensajeDeError(e))), []);

  useEffect(() => { cargar(); }, [cargar]);

  const cambiar = ({ target: t }) =>
    setForm({ ...form, [t.name]: t.type === 'checkbox' ? t.checked : t.value });

  const limpiar = () => { setForm(VACIO); setId(null); };

  const ejecutar = async (peticion) => {
    setError('');
    try {
      await peticion();
      await cargar();
      return true;
    } catch (e) {
      setError(mensajeDeError(e));
      return false;
    }
  };

  const guardar = async (evento) => {
    evento.preventDefault();
    const datos = { ...form, precio: Number(form.precio), stock: Number(form.stock) };
    const ok = await ejecutar(() => (id
      ? api.put(`/api/productos/${id}`, datos)
      : api.post('/api/productos', datos)));
    if (ok) limpiar();
  };

  // El backend hace borrado lógico: el producto queda inactivo.
  const eliminar = (p) => {
    if (window.confirm(`¿Eliminar "${p.nombre}"?`)) {
      ejecutar(() => api.delete(`/api/productos/${p.id}`));
    }
  };

  return (
    <Layout titulo="Panel Admin">
      <section className="seccion">
        <h2>{id ? `Editar producto #${id}` : 'Crear producto'}</h2>
        {error && <p role="alert">{error}</p>}

        <form onSubmit={guardar} className="tarjeta-formulario">
          {TEXTOS.map((campo) => (
            <label key={campo}>{campo}
              <input name={campo} value={form[campo]} onChange={cambiar} required />
            </label>
          ))}
          <label>precio
            <input name="precio" type="number" min="1" value={form.precio} onChange={cambiar} required />
          </label>
          <label>stock
            <input name="stock" type="number" min="0" value={form.stock} onChange={cambiar} required />
          </label>
          {['destacado', 'activo'].map((campo) => (
            <label key={campo}>
              <input name={campo} type="checkbox" checked={form[campo]} onChange={cambiar} /> {campo}
            </label>
          ))}
          <button type="submit">{id ? 'Guardar cambios' : 'Crear'}</button>
          {id && <button type="button" onClick={limpiar}>Cancelar</button>}
        </form>

        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr><th>Nombre</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>Activo</th><th>Acciones</th></tr>
            </thead>
            <tbody>
              {productos.map((p) => (
                <tr key={p.id}>
                  <td>{p.nombre}</td><td>{p.categoria}</td><td>${p.precio}</td>
                  <td>{p.stock}</td><td>{p.activo ? 'Sí' : 'No'}</td>
                  <td>
                    <button type="button" onClick={() => { setId(p.id); setForm(p); }}>Editar</button>
                    <button type="button" onClick={() => eliminar(p)} disabled={!p.activo}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </Layout>
  );
}

export default PanelAdmin;
