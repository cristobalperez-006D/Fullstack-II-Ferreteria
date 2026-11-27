import Campo from './Campo';
import { useFormulario } from '../hooks/useFormulario';
import { validarLogin } from '../utils/validaciones';
import { iniciarSesion } from '../utils/usuarios';

const VACIO = { correo: '', clave: '' };

function FormularioLogin() {
  const { datos, errores, mensaje, manejarCambio, fallar, exito } = useFormulario(VACIO);

  const manejarEnvio = (evento) => {
    evento.preventDefault(); // evita que el navegador recargue la página

    const erroresFormato = validarLogin(datos);
    if (Object.keys(erroresFormato).length > 0) return fallar(erroresFormato);

    // Formato correcto -> la cuenta debe existir y la clave coincidir.
    const resultado = iniciarSesion(datos.correo, datos.clave);
    if (!resultado.ok) return fallar({ [resultado.campo]: resultado.mensaje });

    exito(`Sesión iniciada correctamente. ¡Bienvenido/a, ${resultado.usuario.nombre}!`);
  };

  return (
    <form name="login" onSubmit={manejarEnvio} noValidate>
      <fieldset>
        <legend>Iniciar sesión</legend>

        <Campo id="correo" etiqueta="Correo electrónico" type="email" placeholder="ejemplo@correo.com"
          value={datos.correo} onChange={manejarCambio} error={errores.correo} />

        <Campo id="clave" etiqueta="Contraseña" type="password" placeholder="Tu contraseña"
          value={datos.clave} onChange={manejarCambio} error={errores.clave} />

        <button type="submit" className="boton boton-primario">Ingresar</button>

        {mensaje && <p className="mensaje-ok" role="status">{mensaje}</p>}
      </fieldset>
    </form>
  );
}

export default FormularioLogin;
