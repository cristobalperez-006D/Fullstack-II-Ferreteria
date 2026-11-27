// 34990 -> "$34.990"  (sin depender de toLocaleString, que varía según el equipo)
export function formatearPrecio(monto) {
  const entero = Math.round(Number(monto));
  return '$' + String(entero).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
