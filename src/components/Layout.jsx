import { useEffect } from 'react';

import Header from './Header';
import Footer from './Footer';

import { itemsMenu } from '../data/menu';
import { tienda } from '../data/tienda';

// Marco común de TODAS las páginas: encabezado + contenido + pie.
// Así el menú y el pie se escriben una sola vez (identidad visual coherente).
//  - titulo: texto de la pestaña del navegador (como el <title> de cada HTML)
//  - subtitulo: frase bajo el nombre de la tienda (solo la portada la usa)
//  - enlacesPie: false en login/registro, donde el pie solo lleva el copyright
function Layout({ titulo, subtitulo, enlacesPie = true, children }) {
  useEffect(() => {
    document.title = titulo ? `${titulo} - ${tienda.nombre}` : tienda.nombre;
  }, [titulo]);

  return (
    <>
      <Header titulo={tienda.nombre} subtitulo={subtitulo} itemsMenu={itemsMenu} />
      <main>{children}</main>
      <Footer anio={tienda.anio} nombreTienda={tienda.nombre} mostrarEnlaces={enlacesPie} />
    </>
  );
}

export default Layout;
