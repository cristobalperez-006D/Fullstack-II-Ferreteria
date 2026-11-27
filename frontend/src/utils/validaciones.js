// ===================================================================
// Validaciones de formularios (JavaScript puro, sin React).
// Cada validarXxx devuelve un objeto de errores: { campo: 'mensaje' }.
// Si el objeto viene vacío, el formulario es válido.
// ===================================================================

export const REGEX_CORREO = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
export const REGEX_SOLO_LETRAS = /^[A-Za-zÁÉÍÓÚÜáéíóúüÑñ\s]+$/;
export const REGEX_TELEFONO = /^\+56\d{9}$/;
export const REGEX_CLAVE = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

// RUT chileno: formato 12345678-9 y dígito verificador (módulo 11)
export function validarRut(rut) {
  if (!/^\d{7,8}-[0-9kK]$/.test(rut)) return false;

  const [numero, dv] = rut.split('-');
  let suma = 0;
  let multiplicador = 2;

  for (let i = numero.length - 1; i >= 0; i--) {
    suma += Number(numero[i]) * multiplicador;
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
  }

  const resto = 11 - (suma % 11);
  const esperado = resto === 11 ? '0' : resto === 10 ? 'K' : String(resto);
  return esperado === dv.toUpperCase();
}

// Edad a partir de "AAAA-MM-DD". Se separa el texto a mano (en vez de usar
// new Date(texto)) para evitar errores de un día por la zona horaria.
// "hoy" es un parámetro para poder probar la función con fechas fijas.
export function calcularEdad(fecha, hoy = new Date()) {
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
  if (!partes) return null;

  const anio = Number(partes[1]);
  const mes = Number(partes[2]);
  const dia = Number(partes[3]);

  let edad = hoy.getFullYear() - anio;
  const difMeses = hoy.getMonth() + 1 - mes;
  if (difMeses < 0 || (difMeses === 0 && hoy.getDate() < dia)) edad--;
  return edad;
}

export function esMayorDeEdad(fecha, hoy = new Date()) {
  const edad = calcularEdad(fecha, hoy);
  return edad !== null && edad >= 18;
}

function validarSoloLetras(valor, etiqueta) {
  const texto = valor.trim();
  if (texto === '') return `El ${etiqueta} es obligatorio.`;
  if (!REGEX_SOLO_LETRAS.test(texto)) return `El ${etiqueta} debe contener solo letras.`;
  return '';
}

// ---------------- LOGIN ----------------
export function validarLogin({ correo, clave }) {
  const errores = {};
  const correoLimpio = correo.trim();

  if (correoLimpio === '') {
    errores.correo = 'El correo electrónico es obligatorio.';
  } else if (!REGEX_CORREO.test(correoLimpio)) {
    errores.correo = 'El formato del correo no es válido.';
  }

  if (clave === '') {
    errores.clave = 'La contraseña es obligatoria.';
  } else if (clave.length < 6) {
    errores.clave = 'La contraseña debe tener al menos 6 caracteres.';
  }

  return errores;
}

// ---------------- REGISTRO ----------------
export function validarRegistro(datos, hoy = new Date()) {
  const errores = {};

  const errorNombre = validarSoloLetras(datos.nombre, 'nombre');
  if (errorNombre) errores.nombre = errorNombre;

  const errorApellido = validarSoloLetras(datos.apellido, 'apellido');
  if (errorApellido) errores.apellido = errorApellido;

  const rut = datos.rut.trim();
  if (rut === '') {
    errores.rut = 'El RUT es obligatorio.';
  } else if (!validarRut(rut)) {
    errores.rut = 'El RUT no es válido. Usa el formato 12345678-9.';
  }

  const correo = datos.correo.trim();
  if (correo === '') {
    errores.correo = 'El correo electrónico es obligatorio.';
  } else if (!REGEX_CORREO.test(correo)) {
    errores.correo = 'El formato del correo no es válido.';
  }

  const telefono = datos.telefono.trim();
  if (telefono === '') {
    errores.telefono = 'El teléfono es obligatorio.';
  } else if (!REGEX_TELEFONO.test(telefono)) {
    errores.telefono = 'El teléfono debe tener el formato +56912345678 (solo números).';
  }

  if (datos.fechaNacimiento === '') {
    errores.fechaNacimiento = 'La fecha de nacimiento es obligatoria.';
  } else if (!esMayorDeEdad(datos.fechaNacimiento, hoy)) {
    errores.fechaNacimiento = 'Debes ser mayor de 18 años para registrarte.';
  }

  if (datos.clave === '') {
    errores.clave = 'La contraseña es obligatoria.';
  } else if (!REGEX_CLAVE.test(datos.clave)) {
    errores.clave = 'La contraseña debe tener mínimo 8 caracteres, con letras y números.';
  }

  if (datos.claveConfirmar === '') {
    errores.claveConfirmar = 'Debes confirmar tu contraseña.';
  } else if (datos.claveConfirmar !== datos.clave) {
    errores.claveConfirmar = 'Las contraseñas no coinciden.';
  }

  return errores;
}
