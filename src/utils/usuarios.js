// ===================================================================
// "Base de datos" de usuarios de la simulación.
// No hay backend, así que los usuarios registrados se guardan en el
// localStorage del navegador. El login solo deja entrar a quien exista.
//
// NOTA: guardar contraseñas en texto plano SOLO es aceptable en una
// simulación académica. En un sistema real esto lo hace un servidor.
//
// Todas las funciones reciben "almacen" (por defecto localStorage) para
// poder probarlas en Node con un almacén falso.
// ===================================================================

const CLAVE_ALMACEN = 'yunque_usuarios';

const almacenNavegador = () => window.localStorage;
const normalizarCorreo = (correo) => correo.trim().toLowerCase();

export function obtenerUsuarios(almacen = almacenNavegador()) {
  try {
    const lista = JSON.parse(almacen.getItem(CLAVE_ALMACEN));
    return Array.isArray(lista) ? lista : [];
  } catch {
    return [];
  }
}

// Devuelve { ok: true } o { ok: false, errores: { campo: 'mensaje' } }
export function registrarUsuario(datos, almacen = almacenNavegador()) {
  const usuarios = obtenerUsuarios(almacen);
  const correo = normalizarCorreo(datos.correo);
  const rut = datos.rut.trim().toUpperCase();
  const errores = {};

  if (usuarios.some((u) => u.correo === correo)) {
    errores.correo = 'Ya existe una cuenta registrada con este correo.';
  }
  if (usuarios.some((u) => u.rut === rut)) {
    errores.rut = 'Ya existe una cuenta registrada con este RUT.';
  }
  if (Object.keys(errores).length > 0) return { ok: false, errores };

  const nuevo = {
    nombre: datos.nombre.trim(),
    apellido: datos.apellido.trim(),
    rut,
    correo,
    telefono: datos.telefono.trim(),
    fechaNacimiento: datos.fechaNacimiento,
    clave: datos.clave,
  };
  almacen.setItem(CLAVE_ALMACEN, JSON.stringify([...usuarios, nuevo]));
  return { ok: true };
}

// Devuelve { ok: true, usuario } o { ok: false, campo, mensaje }
export function iniciarSesion(correo, clave, almacen = almacenNavegador()) {
  const usuario = obtenerUsuarios(almacen).find((u) => u.correo === normalizarCorreo(correo));

  if (!usuario) {
    return {
      ok: false,
      campo: 'correo',
      mensaje: 'No existe una cuenta con este correo. Regístrate primero.',
    };
  }
  if (usuario.clave !== clave) {
    return { ok: false, campo: 'clave', mensaje: 'La contraseña es incorrecta.' };
  }
  return { ok: true, usuario };
}
