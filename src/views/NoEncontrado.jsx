import Layout from '../components/Layout';
import NoEncontradoContenido from '../components/NoEncontrado';

// Se muestra cuando la URL no corresponde a ninguna de las 5 páginas.
function NoEncontrado() {
  return (
    <Layout titulo="Página no encontrada">
      <NoEncontradoContenido
        titulo="Página no encontrada"
        mensaje="La dirección que escribiste no existe o la página fue movida."
      />
    </Layout>
  );
}

export default NoEncontrado;
