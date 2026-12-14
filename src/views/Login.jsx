import { Link, useLocation, useNavigate } from 'react-router-dom';

import Layout from '../components/Layout';
import FormularioLogin from '../components/FormularioLogin';

function Login() {
  const navigate = useNavigate();
  // Si el usuario llegó desde /carrito o un producto, vuelve allí tras iniciar sesión.
  const destino = useLocation().state?.desde;

  return (
    <Layout titulo="Iniciar sesión" enlacesPie={false}>
      <section className="seccion">
        <div className="tarjeta-formulario">
          <FormularioLogin onExito={destino ? () => navigate(destino) : undefined} />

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
