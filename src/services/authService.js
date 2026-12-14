import api, { guardarToken, renovarToken } from './api';
import { mensajeDeError } from '../utils/errores';

// Llamadas a los endpoints reales de usuarios-service (vía gateway).

// POST /api/auth/login -> { accessToken, usuario }. Guarda el JWT en memoria.
export async function iniciarSesion(correo, clave) {
  try {
    const { data } = await api.post('/api/auth/login', { correo: correo.trim(), clave });
    guardarToken(data.accessToken);
    return data.usuario;
  } catch (error) {
    // En el login, un 401 significa "datos incorrectos", no "sesión vencida".
    if (error.response?.status === 401) throw new Error('Correo o contraseña incorrectos.');
    throw new Error(mensajeDeError(error));
  }
}

// Al recargar la página: la cookie de renovación devuelve un JWT y el usuario.
export async function restaurarSesion() {
  const data = await renovarToken();
  return data.usuario;
}

// POST /api/auth/logout: el backend invalida la cookie. El JWT en memoria se descarta.
export async function cerrarSesion() {
  try {
    await api.post('/api/auth/logout');
  } finally {
    guardarToken(null);
  }
}
