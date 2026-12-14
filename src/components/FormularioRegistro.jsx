import Campo from './Campo';
import { useFormulario } from '../hooks/useFormulario';
import { validarRegistro } from '../utils/validaciones';
import api from '../services/api';
import { mensajeDeError } from '../utils/errores';

const VACIO = {
  nombre: '', apellido: '', rut: '', correo: '',
  telefono: '', fechaNacimiento: '', clave: '', claveConfirmar: '',
};

function FormularioRegistro() {
  const { datos, errores, mensaje, manejarCambio, fallar, exito } = useFormulario(VACIO);

  const manejarEnvio = async (evento) => {
    evento.preventDefault();

    const erroresFormato = validarRegistro(datos);
    if (Object.keys(erroresFormato).length > 0) return fallar(erroresFormato);

    // Guarda la cuenta en MySQL a través del gateway.
    try {
      await api.post('/api/auth/registro', datos);
    } catch (error) {
      const estado = error.response?.status;
      if (estado === 409) return fallar({ correo: 'Ya existe una cuenta con este correo o RUT.' });
      const detalle = error.response?.data?.detail || error.response?.data?.message;
      return fallar({ correo: detalle || mensajeDeError(error) });
    }

    exito('¡Registro exitoso! Ya puedes iniciar sesión.');
  };

  // Un campo por fila: props comunes + lo que cambia (id, etiqueta, tipo, ayuda).
  const campo = (id, etiqueta, type, placeholder) => (
    <Campo id={id} etiqueta={etiqueta} type={type} placeholder={placeholder}
      value={datos[id]} onChange={manejarCambio} error={errores[id]} />
  );

  return (
    <form name="registro" onSubmit={manejarEnvio} noValidate>
      <fieldset>
        <legend>Crear cuenta</legend>

        {campo('nombre', 'Nombre', 'text', 'Ingresa tu nombre')}
        {campo('apellido', 'Apellido', 'text', 'Ingresa tu apellido')}
        {campo('rut', 'RUT', 'text', 'Formato 12345678-9')}
        {campo('correo', 'Correo electrónico', 'email', 'ejemplo@correo.com')}
        {campo('telefono', 'Teléfono', 'tel', '+56912345678')}
        {campo('fechaNacimiento', 'Fecha de nacimiento', 'date')}
        {campo('clave', 'Contraseña', 'password', 'Mínimo 8 caracteres, letras y números')}
        {campo('claveConfirmar', 'Confirmar contraseña', 'password', 'Repite tu contraseña')}

        <button type="submit" className="boton boton-primario">Registrarme</button>

        {mensaje && <p className="mensaje-ok" role="status">{mensaje}</p>}
      </fieldset>
    </form>
  );
}

export default FormularioRegistro;
