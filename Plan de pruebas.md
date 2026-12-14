# Plan de Pruebas Unitarias

**Nombre del Estudiante:** _(escribe tu nombre)_
<br />

**Componente / Módulo Principal:** Producto (detalle), FormularioLogin, FormularioRegistro, rutas (404).
<br />

**Fecha:** _(escribe la fecha)_

> La columna **Estado** se completa después de ejecutar `npm run test:run` (Pasa / Falla).

| ID | Componente<br>*(describe)* | Caso de Prueba<br>*(it / test)* | Preparación<br>*(Arrange: props, mocks)* | Acción<br>*(Act: fireEvent, render)* | Resultado Esperado<br>*(Assert: expect)* | Estado<br>*(Pasa / Falla)* |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **PU-001** | `Producto` | Al presionar "+" sube la cantidad y se recalcula el total. | Renderizar la vista en la ruta `/producto/2` (Taladro, $34.990) dentro de un `MemoryRouter`. | `fireEvent.click` en el botón "Sumar unidad". | El input "Cantidad" vale 2 y el total muestra `$69.980`. | |
| **PU-002** | `Producto` | No permite superar el stock disponible. | Renderizar `/producto/2` (stock 12). | Hacer clic 15 veces en "Sumar unidad". | La cantidad queda en 12, el total es `$419.880` y aparece el aviso de stock alcanzado. | |
| **PU-003** | `Producto` | La ficha técnica se muestra y se oculta. | Renderizar `/producto/2`. | Clic en "Ver ficha técnica" y luego en "Ocultar ficha técnica". | Primero aparece el texto "Potencia"; después desaparece. | |
| **PU-004** | `FormularioLogin` | Muestra errores si se envía vacío. | Renderizar `<FormularioLogin />`. | `fireEvent.click` en el botón "Ingresar". | Aparecen "El correo electrónico es obligatorio." y "La contraseña es obligatoria.". | |
| **PU-005** | `FormularioLogin` | Rechaza un correo con formato inválido. | Renderizar el formulario. | Escribir `correo-malo` en "Correo electrónico" y `123456` en "Contraseña"; enviar. | Aparece "El formato del correo no es válido.". | |
| **PU-006** | `FormularioRegistro` | Avisa cuando las contraseñas no coinciden. | Renderizar el formulario y llenar todos los campos correctamente. | Cambiar "Confirmar contraseña" a `distinta99` y enviar. | Aparece "Las contraseñas no coinciden.". | |
| **PU-007** | `FormularioRegistro` | Rechaza un nombre con números. | Renderizar el formulario y llenar todos los campos correctamente. | Cambiar "Nombre" a `Juan123` y enviar. | Aparece "El nombre debe contener solo letras.". | |
| **PU-008** | `FormularioRegistro` | Con datos correctos muestra éxito y limpia el formulario. | Renderizar el formulario. | Llenar los 8 campos con datos válidos y enviar. | El mensaje (`role="status"`) contiene "Registro exitoso" y el campo "Nombre" queda vacío. | |
| **PU-009** | `validarRut` | Valida el dígito verificador del RUT. | Datos `12345678-5` (válido) y `12345678-9` (inválido). | Llamar a `validarRut` con cada valor. | Devuelve `true` para el primero y `false` para el segundo. | |
| **PU-010** | `Header` | Mantiene "Productos" activo dentro del detalle de un producto. | `MemoryRouter` en la ruta `/producto/3`. | Renderizar `<Header />`. | El enlace "Productos" tiene la clase `activo` y "Inicio" no. | |
| **PU-011** | `FormularioLogin` | NO deja iniciar sesión con un correo que no está registrado. | `localStorage` vacío (sin usuarios). Renderizar `<FormularioLogin />`. | Escribir `nadie@correo.cl` y `123456`; clic en "Ingresar". | Aparece "No existe una cuenta con este correo. Regístrate primero." y NO aparece el mensaje de bienvenida. | |
| **PU-012** | `FormularioLogin` | NO deja entrar con la contraseña equivocada. | Registrar antes a Ana (`ana@correo.cl`, clave `123456`). | Escribir el correo correcto y la clave `incorrecta1`; enviar. | Aparece "La contraseña es incorrecta.". | |
| **PU-013** | `FormularioLogin` | Una cuenta registrada puede iniciar sesión. | Registrar antes a Ana. | Escribir `ana@correo.cl` y `123456`; enviar. | El mensaje (`role="status"`) dice "¡Bienvenido/a, Ana!". | |
| **PU-014** | `FormularioRegistro` | No permite registrar dos veces el mismo correo. | `localStorage` vacío; registrar a Juan con datos válidos. | Llenar otra vez el formulario con el mismo correo (otro RUT) y enviar. | Aparece "Ya existe una cuenta registrada con este correo." y solo hay 1 usuario guardado. | |
| **PU-015** | `App` (rutas) | Una dirección inexistente muestra la página 404. | `MemoryRouter` en la ruta `/ruta-inventada`. | Renderizar `<App />`. | Se ve "404", el título "Página no encontrada" y el enlace "Volver al inicio". | |

Pruebas adicionales (rutas, tarjeta de producto, utilidades de formato y cantidad) están en los archivos `*.test.js` y `*.test.jsx` dentro de `src/`.
