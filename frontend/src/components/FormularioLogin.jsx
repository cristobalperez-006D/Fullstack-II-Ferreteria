import { useState } from 'react';

import Campo from './Campo';
import { useFormulario } from '../hooks/useFormulario';
import { validarLogin } from '../utils/validaciones';
import { useAuth } from '../hooks/useAuth';

const VACIO = { correo: '', clave: '' };

// onExito (opcional): función que se llama tras un login correcto (p. ej. volver a /carrito).
function FormularioLogin({ onExito }) {
  const { iniciarSesion } = useAuth();
  const [enviando, setEnviando] = useState(false);
  const { datos, errores, mensaje, manejarCambio, fallar, exito } = useFormulario(VACIO);

  const manejarEnvio = async (evento) => {
    evento.preventDefault(); // evita que el navegador recargue la página

    const erroresFormato = validarLogin(datos);
    if (Object.keys(erroresFormato).length > 0) return fallar(erroresFormato);

    // Formato correcto -> el backend (POST /api/auth/login) valida la cuenta y entrega el JWT.
    setEnviando(true);
    try {
      const usuario = await iniciarSesion(datos.correo, datos.clave);
      exito(`Sesión iniciada correctamente. ¡Bienvenido/a, ${usuario.nombre}!`);
      if (onExito) onExito(usuario);
    } catch (error) {
      fallar({ clave: error.message });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form name="login" onSubmit={manejarEnvio} noValidate>
      <fieldset>
        <legend>Iniciar sesión</legend>

        <Campo id="correo" etiqueta="Correo electrónico" type="email" placeholder="ejemplo@correo.com"
          value={datos.correo} onChange={manejarCambio} error={errores.correo} />

        <Campo id="clave" etiqueta="Contraseña" type="password" placeholder="Tu contraseña"
          value={datos.clave} onChange={manejarCambio} error={errores.clave} />

        <button type="submit" className="boton boton-primario" disabled={enviando}>Ingresar</button>

        {mensaje && <p className="mensaje-ok" role="status">{mensaje}</p>}
      </fieldset>
    </form>
  );
}

export default FormularioLogin;
