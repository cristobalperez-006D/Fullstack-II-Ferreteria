import { Link } from 'react-router-dom';

import Layout from '../components/Layout';
import Seccion from '../components/Seccion';
import GaleriaProductos from '../components/GaleriaProductos';
import VideoPresentacion from '../components/VideoPresentacion';

import { productos } from '../data/productos';
import { tienda } from '../data/tienda';
import imgHero from '../assets/img/hero.jpg';

function Home() {
  const destacados = productos.filter((producto) => producto.destacado);

  return (
    <Layout subtitulo={tienda.subtitulo}>
      <section className="seccion hero">
        <div className="hero-texto">
          <p className="eyebrow">Ferretería de barrio desde 1998</p>
          <h2>Herramientas y materiales para tu proyecto</h2>
          <p>
            En El Yunque encuentras herramientas manuales y eléctricas, pinturas, fijaciones y
            equipos de seguridad, con más de 25 años de experiencia en el rubro.
          </p>
          <Link to="/productos" className="boton boton-primario">Ver catálogo</Link>
        </div>
        <div className="hero-imagen">
          <img src={imgHero} alt="Mesón de atención de la ferretería" />
        </div>
      </section>

      <Seccion etiqueta="Conoce nuestro local" titulo="Un video rápido de cómo trabajamos">
        <VideoPresentacion videoId={tienda.videoId} titulo="Video de presentación de la ferretería" />
      </Seccion>

      <Seccion etiqueta="Lo más pedido" titulo="Destacados de la semana">
        <GaleriaProductos productos={destacados} />
        <p className="enlace-aparte">
          <Link to="/productos" className="boton boton-outline">Ver todos los productos &rarr;</Link>
        </p>
      </Seccion>
    </Layout>
  );
}

export default Home;
