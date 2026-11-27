import { Link } from 'react-router-dom';

import Layout from '../components/Layout';
import FormularioRegistro from '../components/FormularioRegistro';

function Registro() {
  return (
    <Layout titulo="Crear cuenta" enlacesPie={false}>
      <section className="seccion">
        <div className="tarjeta-formulario">
          <FormularioRegistro />

          <p className="enlaces-formulario">
            ¿Ya tienes cuenta? <Link to="/login">Inicia sesión aquí</Link><br />
            <Link to="/">&larr; Volver al inicio</Link>
          </p>
        </div>
      </section>
    </Layout>
  );
}

export default Registro;
