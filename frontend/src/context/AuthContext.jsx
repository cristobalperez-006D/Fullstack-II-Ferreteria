import { useCallback, useEffect, useMemo, useState } from 'react';

import { AuthContext } from './contextos';
import * as authService from '../services/authService';
import { registrarAlExpirarSesion } from '../services/api';

// Guarda quién tiene la sesión iniciada. El JWT NO está aquí: vive en
// services/api.js. Esto solo recuerda el usuario para mostrarlo en la interfaz.
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true); // true mientras se intenta recuperar la sesión

  useEffect(() => {
    // Al abrir o recargar la página, la cookie de renovación recupera la sesión.
    authService
      .restaurarSesion()
      .then(setUsuario)
      .catch(() => setUsuario(null)) // sin cookie válida: simplemente no hay sesión
      .finally(() => setCargando(false));

    // Si más adelante el JWT vence y no se puede renovar, se cierra la sesión.
    return registrarAlExpirarSesion(() => setUsuario(null));
  }, []);

  const iniciarSesion = useCallback(async (correo, clave) => {
    const datosUsuario = await authService.iniciarSesion(correo, clave);
    setUsuario(datosUsuario);
    return datosUsuario;
  }, []);

  const cerrarSesion = useCallback(async () => {
    try {
      await authService.cerrarSesion();
    } catch {
      // aunque el servidor no responda, la sesión local se cierra igual
    }
    setUsuario(null);
  }, []);

  const valor = useMemo(
    () => ({ usuario, cargando, iniciarSesion, cerrarSesion }),
    [usuario, cargando, iniciarSesion, cerrarSesion],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
