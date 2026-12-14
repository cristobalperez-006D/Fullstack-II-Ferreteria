import { Route, Routes } from 'react-router-dom'

import Home from './views/Home'
import Productos from './views/Productos'
import Producto from './views/Producto'
import Login from './views/Login'
import Registro from './views/Registro'
import Carrito from './views/Carrito'
import NoEncontrado from './views/NoEncontrado'
import PanelAdmin from './views/PanelAdmin'
import RutaProtegida from './components/RutaProtegida'
import Perfil from './views/Perfil'
import ScrollArriba from './components/ScrollArriba'

// Cada <Route> equivale a una de las 5 páginas HTML del enunciado.
function App() {
  return (
    <>
      <ScrollArriba />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/productos" element={<Productos />} />
        <Route path="/producto/:id" element={<Producto />} />
        <Route path="/carrito" element={<Carrito />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />

        <Route path="/admin" element={<RutaProtegida rol="ADMIN"><PanelAdmin /></RutaProtegida>} />

        <Route path="/perfil" element={<RutaProtegida><Perfil /></RutaProtegida>} />

        {/* Cualquier otra dirección: página 404 (antes redirigía al inicio sin avisar) */}
        <Route path="*" element={<NoEncontrado />} />
      </Routes>
    </>
  )
}

export default App
