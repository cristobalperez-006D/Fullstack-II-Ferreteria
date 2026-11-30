import axios from 'axios';

// ===================================================================
// Cliente HTTP único de la aplicación (Axios).
// Todas las peticiones pasan por el API Gateway (puerto 8080); el
// gateway las reenvía a usuarios (8081), productos (8082) o carrito (8083).
//
// Sesión (así funciona el login real del backend):
//  - El JWT de acceso dura 15 minutos y se guarda SOLO en memoria (variable
//    de este archivo). No va a localStorage para que un script malicioso
//    no pueda robarlo.
//  - Junto con el JWT, el backend entrega una cookie HttpOnly de renovación
//    (7 días). Al recargar la página o vencer el JWT, se llama a
//    POST /api/auth/refresh y la cookie entrega un JWT nuevo.
// ===================================================================

// Para apuntar a otro servidor: crear .env con VITE_API_URL=http://...
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, // necesario para enviar/recibir la cookie de renovación
});

let tokenAcceso = null;
let avisarSesionExpirada = () => {};

export function guardarToken(token) {
  tokenAcceso = token;
}

// AuthContext se registra aquí para enterarse si la sesión no se pudo renovar.
export function registrarAlExpirarSesion(funcion) {
  avisarSesionExpirada = funcion;
  return () => {
    avisarSesionExpirada = () => {};
  };
}

const esRutaAuth = (url = '') => url.startsWith('/api/auth/');

// Envía "Authorization: Bearer <JWT>" en cada petición.
// Excepción: las rutas /api/auth/*. Spring rechaza con 401 un JWT vencido
// aunque la ruta sea pública, y justamente /refresh se usa cuando venció.
api.interceptors.request.use((config) => {
  if (tokenAcceso && !esRutaAuth(config.url)) {
    config.headers.Authorization = `Bearer ${tokenAcceso}`;
  }
  return config;
});

// Pide un JWT nuevo usando la cookie de renovación.
// Si ya hay una renovación en curso se reutiliza (el backend rota la cookie
// en cada uso, así que dos llamadas simultáneas harían fallar a la segunda).
let renovacionEnCurso = null;

export function renovarToken() {
  if (!renovacionEnCurso) {
    renovacionEnCurso = api
      .post('/api/auth/refresh')
      .then(({ data }) => {
        tokenAcceso = data.accessToken;
        return data;
      })
      .catch((error) => {
        tokenAcceso = null;
        throw error;
      })
      .finally(() => {
        renovacionEnCurso = null;
      });
  }
  return renovacionEnCurso;
}

// Si una petición recibe 401 (JWT vencido) se renueva el token y se repite
// UNA vez. Si la renovación falla, la sesión terminó.
api.interceptors.response.use(
  (respuesta) => respuesta,
  async (error) => {
    const { config, response } = error;

    if (response?.status === 401 && config && !config.yaReintentada && !esRutaAuth(config.url)) {
      config.yaReintentada = true;
      try {
        await renovarToken();
        return api(config);
      } catch {
        avisarSesionExpirada();
      }
    }
    return Promise.reject(error);
  },
);

export default api;
