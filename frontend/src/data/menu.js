// "prefijo" sirve para que "Productos" siga marcado como activo
// cuando estamos en /producto/3 (el detalle de un producto).
export const itemsMenu = [
  { href: '/', label: 'Inicio' },
  { href: '/productos', label: 'Productos', prefijo: '/producto' },
  { href: '/login', label: 'Iniciar sesión' },
  { href: '/registro', label: 'Registrarse' },
];
