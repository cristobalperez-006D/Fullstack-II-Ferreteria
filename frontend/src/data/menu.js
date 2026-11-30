// "prefijo" sirve para que "Productos" siga marcado como activo
// cuando estamos en /producto/3 (el detalle de un producto).
export const itemsMenu = [
  { href: '/', label: 'Inicio' },
  { href: '/productos', label: 'Productos', prefijo: '/producto' },
  // "contador": muestra la cantidad de productos del carrito junto al enlace.
  { href: '/carrito', label: 'Carrito', contador: true },
  // "soloInvitado": se oculta cuando ya hay una sesión iniciada.
  { href: '/login', label: 'Iniciar sesión', soloInvitado: true },
  { href: '/registro', label: 'Registrarse', soloInvitado: true },
];
