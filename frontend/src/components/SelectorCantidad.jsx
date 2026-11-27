import { limitarCantidad } from '../utils/cantidad';

// Componente "controlado": no guarda la cantidad, la recibe del padre
// (props) y avisa con onCambiar cuando el usuario la modifica.
function SelectorCantidad({ cantidad, stock, onCambiar }) {
  return (
    <div className="selector-cantidad">
      <button
        type="button"
        aria-label="Restar unidad"
        onClick={() => onCambiar(limitarCantidad(cantidad - 1, stock))}
      >
        -
      </button>
      <input
        type="number"
        aria-label="Cantidad"
        value={cantidad}
        min="1"
        max={stock}
        onChange={(e) => onCambiar(limitarCantidad(e.target.value, stock))}
      />
      <button
        type="button"
        aria-label="Sumar unidad"
        onClick={() => onCambiar(limitarCantidad(cantidad + 1, stock))}
      >
        +
      </button>
    </div>
  );
}

export default SelectorCantidad;
