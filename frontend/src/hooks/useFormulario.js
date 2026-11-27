import { useState } from 'react';

// Lógica común de login y registro: datos, errores y mensaje de éxito.
export function useFormulario(vacio) {
  const [datos, setDatos] = useState(vacio);
  const [errores, setErrores] = useState({});
  const [mensaje, setMensaje] = useState('');

  // Sirve para todos los inputs: usa el "name" del campo.
  const manejarCambio = (evento) => {
    const { name, value } = evento.target;
    setDatos((anterior) => ({ ...anterior, [name]: value }));
    setErrores((anterior) => ({ ...anterior, [name]: undefined }));
    setMensaje('');
  };

  const fallar = (nuevosErrores) => {
    setErrores(nuevosErrores);
    setMensaje('');
  };

  const exito = (texto) => {
    setErrores({});
    setMensaje(texto);
    setDatos(vacio);
  };

  return { datos, errores, mensaje, manejarCambio, fallar, exito };
}
