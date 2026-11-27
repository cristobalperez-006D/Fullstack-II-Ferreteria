import Layout from '../components/Layout';
import Seccion from '../components/Seccion';
import GaleriaProductos from '../components/GaleriaProductos';

import { productos } from '../data/productos';

function Productos() {
  return (
    <Layout titulo="Productos">
      <Seccion etiqueta="Catálogo" titulo="Todos nuestros productos">
        <p>Herramientas manuales y eléctricas, pinturas, fijaciones y equipos de seguridad.</p>
        <GaleriaProductos productos={productos} />
      </Seccion>
    </Layout>
  );
}

export default Productos;
