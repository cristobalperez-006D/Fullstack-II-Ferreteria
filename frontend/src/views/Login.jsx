import { Link } from 'react-router-dom';

import Layout from '../components/Layout';
import FormularioLogin from '../components/FormularioLogin';

function Login() {
  return (
    <Layout titulo="Iniciar sesión" enlacesPie={false}>
      <section className="seccion">
        <div className="tarjeta-formulario">
          <FormularioLogin />

          <p className="enlaces-formulario">
            ¿No tienes cuenta? <Link to="/registro">Regístrate aquí</Link><br />
            <Link to="/">&larr; Volver al inicio</Link>
          </p>
        </div>
      </section>
    </Layout>
  );
}

export default Login;
