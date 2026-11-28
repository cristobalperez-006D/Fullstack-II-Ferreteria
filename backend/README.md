# Ferretería El Yunque — backend

Backend Spring Boot 4.2, Maven, Java 21. Se completó sobre los cuatro proyectos de Spring Initializr entregados: `usuarios-service`, `productos-service`, `carrito-service` y `api-gateway`. No se requiere Eureka ni un servidor Config para esta versión local.

## Iniciar en Windows / IntelliJ

1. Tener JDK 21 (o superior), MySQL 8 o MariaDB, y el frontend React. En MySQL ejecutar `sql/init.sql` con un usuario que pueda crear bases de datos. Desde PowerShell: `cmd /c "mysql -u root -p < sql\init.sql"`. Si el `root` local no tiene contraseña, quitar `-p`. Se crean las tres bases, sus tablas y las seis fichas del catálogo.
2. En PowerShell ejecutar `.\scripts\Generar-ClaveJWT.ps1`. Copiar la clave Base64 resultante en la variable de entorno `JWT_SECRET` de **los tres** servicios de negocio. La clave se mantiene en el proceso PowerShell que ejecutó el script; IntelliJ abierto aparte no la recibe automáticamente. Usar el mismo valor en usuarios, productos y carrito. No ponerlo en los archivos YAML ni en Git.
3. Importar el `pom.xml` principal como proyecto Maven o importar los cuatro módulos. En IntelliJ poner JDK 21 y cargar Maven. En cada Run Configuration configurar, si corresponde, `DB_URL`, `DB_USER`, `DB_PASSWORD`. En `usuarios-service`, `productos-service` y `carrito-service`, cada `DB_URL` apunta a **su propia base** (ver tabla). El valor por defecto usa MySQL en puerto 3306 con usuario `root` sin clave para pruebas locales; en un equipo con credenciales usar las variables de entorno. Hay drivers para MySQL y MariaDB. Para MariaDB, usar URL `jdbc:mariadb://localhost:3306/yunque_usuarios` (cambiar el sufijo para cada servicio).
4. Iniciar usuarios (8081), productos (8082), carrito (8083) y gateway (8080). El frontend llama a `http://localhost:8080`. Para cambiar su origen de CORS, definir `FRONTEND_ORIGIN` en el gateway (por defecto `http://localhost:5173`). Usar `localhost` tanto en frontend como en gateway: la cookie `SameSite=Strict` depende del sitio. En HTTPS, configurar `COOKIE_SECURE=true` en usuarios.

| Servicio | Base | Variables adicionales |
|---|---|---|
| usuarios-service | yunque_usuarios | `JWT_SECRET`, `COOKIE_SECURE` opcional |
| productos-service | yunque_productos | `JWT_SECRET` |
| carrito-service | yunque_carrito | `JWT_SECRET`, `PRODUCTOS_URL` opcional (por defecto http://localhost:8082) |
| api-gateway | ninguna | `FRONTEND_ORIGIN`, `USUARIOS_URL`, `PRODUCTOS_URL`, `CARRITO_URL` opcionales |

Para compilar y probar desde la raíz: `./mvnw test` en Linux o `.\mvnw.cmd test` en Windows. La suite usa H2 aislada y no modifica las bases locales. `./mvnw package` genera un JAR ejecutable por módulo. Si IntelliJ no toma un módulo, verificar Java 21 y Maven Reload.

## Cuentas de demostración de `sql/init.sql`

| Rol | Correo | Contraseña |
|---|---|---|
| ADMIN | admin@elyunque.cl | AdminYunque2026! |
| CLIENTE | cliente@elyunque.cl | ClienteYunque2026! |

Son credenciales académicas; cambiar o eliminar estas cuentas antes de publicar la aplicación. El registro público siempre crea `CLIENTE` y el backend ignora cualquier rol que mande el navegador. Las contraseñas de la base son hashes BCrypt.

## Rutas (usar siempre el gateway 8080 desde React)

| Método | Ruta | Acceso | Función |
|---|---|---|---|
| POST | `/api/auth/registro` | público | Registrar cliente (nombre, apellido, rut, correo, telefono, fechaNacimiento, clave, claveConfirmar) |
| POST | `/api/auth/login` | público | Correo y clave; devuelve `accessToken`, usuario y cookie de renovación |
| POST | `/api/auth/refresh` | cookie | Rota la renovación y devuelve nuevo JWT de acceso |
| POST | `/api/auth/logout` | cookie | Invalida la renovación y borra cookie |
| GET | `/api/usuarios/me` | autenticado | Perfil y rol |
| GET | `/api/usuarios` y `/api/usuarios/{id}` | ADMIN | Usuarios sin hashes de contraseña |
| PATCH | `/api/usuarios/{id}/rol` | ADMIN | `{"rol":"ADMIN"}` o `CLIENTE` |
| DELETE | `/api/usuarios/{id}` | ADMIN | Borrar usuario (no permite borrar la propia cuenta) |
| GET | `/api/productos?destacado=true` | público | Listado (el filtro es opcional) |
| GET | `/api/productos/{id}` | público | Detalle, precio, stock y ficha |
| GET | `/api/productos/imagenes/{archivo}.jpg` | público | Imágenes de los seis productos originales |
| GET | `/api/productos/admin` | ADMIN | Listado que incluye productos desactivados |
| POST | `/api/productos` | ADMIN | Crear producto |
| PUT | `/api/productos/{id}` | ADMIN | Actualización completa |
| DELETE | `/api/productos/{id}` | ADMIN | Desactivar producto sin borrar historial del carrito |
| GET | `/api/carrito` | autenticado | Carrito del usuario del token |
| POST | `/api/carrito/items` | autenticado | `{"productoId":2,"cantidad":1}` |
| PATCH | `/api/carrito/items/{productoId}` | autenticado | `{"cantidad":2}` |
| DELETE | `/api/carrito/items/{productoId}` | autenticado | Quitar ítem |
| DELETE | `/api/carrito` | autenticado | Vaciar |

Swagger UI: `http://localhost:8081/swagger-ui.html`, `http://localhost:8082/swagger-ui.html`, `http://localhost:8083/swagger-ui.html`. Para probar recursos protegidos, enviar `Authorization: Bearer <accessToken>` (el gateway pasa el encabezado al servicio). Los servicios comprueban la firma HS256, expiración, issuer y roles; no basta con esconder botones en React. JWT de acceso dura 15 minutos; la cookie de renovación dura 7 días y rota por cada uso. El carrito muestra precios vigentes y marca como no disponibles los productos eliminados o sin stock; todavía no existe checkout ni se descuenta inventario al agregar.

## Integración pendiente en React

El ZIP `frontend.zip` entregado sigue leyendo `src/data/productos.js`, guardando contraseñas en `localStorage` y mostrando un mensaje falso al agregar al carrito. El backend es funcional, pero ese frontend no lo consume hasta cambiar las llamadas:

- Inicio: `GET /api/productos?destacado=true`; catálogo: `GET /api/productos`; detalle: `GET /api/productos/{id}`. `ficha` llega como pares `[nombre,valor]` al igual que el frontend original. Las imágenes vienen como ruta `/api/productos/imagenes/archivo.jpg`: resolverlas contra `http://localhost:8080`, no contra Vite en 5173.
- Registro y login: reemplazar `src/utils/usuarios.js` por peticiones HTTP. Login y refresh con `credentials: 'include'`, guardar el JWT de acceso solo en memoria y, al recargar, llamar `POST /api/auth/refresh` para recuperar la sesión. La cookie es HttpOnly y no se lee desde JavaScript.
- Crear ruta `/admin/productos` solo para `ADMIN`, y una página `/carrito`. Agregar usa `POST /api/carrito/items`; las vistas deben enseñar errores 400, 401, 403, 404 y 409. Actualizar las pruebas del frontend que actualmente verifican las simulaciones en localStorage y el falso carrito.

El cliente calcula una vista previa de cantidades, pero el servicio de carrito comprueba nuevamente el stock. Al cambiar el rol o eliminar una cuenta se invalidan sus cookies de renovación; un JWT de acceso emitido antes puede ser válido hasta cumplir sus 15 minutos.
