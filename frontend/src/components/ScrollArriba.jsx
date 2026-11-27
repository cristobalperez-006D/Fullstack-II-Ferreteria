import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// En un sitio de varias páginas HTML, al cambiar de página siempre se parte
// arriba. React Router no hace eso solo, así que lo hacemos aquí.
function ScrollArriba() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default ScrollArriba;
