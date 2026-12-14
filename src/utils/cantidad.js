// Deja la cantidad siempre entre 1 y el stock disponible.
export function limitarCantidad(valor, stock) {
  const numero = parseInt(valor, 10);
  if (Number.isNaN(numero) || numero < 1) return 1;
  if (numero > stock) return stock;
  return numero;
}
