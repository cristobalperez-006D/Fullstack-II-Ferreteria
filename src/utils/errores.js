// Convierte un error de Axios en un mensaje claro para el usuario.
// El backend responde con códigos HTTP; aquí se traducen a español.
export function mensajeDeError(error) {
  const estado = error?.response?.status;

  // Sin respuesta: el gateway está apagado, hay problema de red o de CORS.
  if (!error?.response) {
    return 'No se pudo conectar con el servidor. Verifica que el API Gateway esté en ejecución (puerto 8080).';
  }
  if (estado === 400) return 'Los datos enviados no son válidos.';
  if (estado === 401) return 'Tu sesión expiró. Vuelve a iniciar sesión.';
  if (estado === 403) return 'No tienes permiso para realizar esta acción.';
  if (estado === 404) return 'El producto ya no está disponible.';
  if (estado === 409) return 'No hay stock suficiente para esa cantidad.';
  if (estado >= 500) return 'El servicio no está disponible en este momento. Inténtalo más tarde.';
  return 'Ocurrió un error inesperado. Inténtalo nuevamente.';
}
