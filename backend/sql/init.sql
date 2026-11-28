-- Ferreteria El Yunque: ejecutar una vez con mysql -u root -p < sql/init.sql
-- Repetir este archivo conserva las cuentas y los productos editados (INSERT IGNORE).
-- Datos de demostracion. Cambiar las contrasenas de ejemplo antes de publicar la app.
CREATE DATABASE IF NOT EXISTS yunque_usuarios CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS yunque_productos CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS yunque_carrito CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE yunque_usuarios;
CREATE TABLE IF NOT EXISTS usuarios (
 id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
 nombre VARCHAR(80) NOT NULL,
 apellido VARCHAR(80) NOT NULL,
 rut VARCHAR(12) NOT NULL,
 correo VARCHAR(190) NOT NULL,
 telefono VARCHAR(16) NOT NULL,
 fecha_nacimiento DATE NOT NULL,
 password_hash VARCHAR(100) NOT NULL,
 rol VARCHAR(16) NOT NULL,
 CONSTRAINT uk_usuarios_rut UNIQUE (rut),
 CONSTRAINT uk_usuarios_correo UNIQUE (correo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS refresh_tokens (
 id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
 usuario_id BIGINT NOT NULL,
 token_hash VARCHAR(64) NOT NULL,
 expiracion DATETIME(6) NOT NULL,
 CONSTRAINT uk_refresh_hash UNIQUE (token_hash),
 CONSTRAINT fk_refresh_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
 KEY idx_refresh_usuario (usuario_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
-- Ambas contrasenas son solo para la demo y estan guardadas como BCrypt, nunca en texto plano.
-- admin@elyunque.cl / AdminYunque2026!
-- cliente@elyunque.cl / ClienteYunque2026!
INSERT IGNORE INTO usuarios (id,nombre,apellido,rut,correo,telefono,fecha_nacimiento,password_hash,rol) VALUES
 (1,'Administrador','Yunque','12345678-5','admin@elyunque.cl','+56911111111','1990-01-01','$2b$12$TGf9/0Nd9DrJqRvbbdHgqeDncKLrvNNiVBkd5TX6mk0NE8i0IYYja','ADMIN'),
 (2,'Cliente','Demo','11111111-1','cliente@elyunque.cl','+56922222222','2000-03-12','$2b$12$kYmR1PDFOUqAyD8nZBt5j.a4eDZtamKZ7N.0XtAu3Pez5hcEPTACa','CLIENTE');

USE yunque_productos;
CREATE TABLE IF NOT EXISTS productos (
 id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
 categoria VARCHAR(80) NOT NULL,
 nombre VARCHAR(180) NOT NULL,
 descripcion VARCHAR(500) NOT NULL,
 detalle TEXT NOT NULL,
 imagen VARCHAR(500) NOT NULL,
 precio INT NOT NULL,
 stock INT NOT NULL,
 destacado BIT(1) NOT NULL,
 activo BIT(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS producto_fichas (
 producto_id BIGINT NOT NULL,
 orden INT NOT NULL,
 nombre VARCHAR(80) NOT NULL,
 valor VARCHAR(250) NOT NULL,
 PRIMARY KEY(producto_id,orden),
 CONSTRAINT fk_ficha_producto FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT IGNORE INTO productos (id,categoria,nombre,descripcion,detalle,imagen,precio,stock,destacado,activo) VALUES
 (1,'Manuales','Martillo de Carpintero 16oz','Mango de fibra de vidrio, cabeza forjada.','Martillo de carpintero con cabeza de acero forjado y mango de fibra de vidrio que absorbe el impacto. Incluye uña curva para extraer clavos.','/api/productos/imagenes/martillo.jpg',6990,25,b'0',b'1'),
 (2,'Eléctricas','Taladro Percutor 650W','Mandril de 13mm y maletín incluido.','Función percutor, mandril de 13mm de ajuste manual, incluye maletín plástico y 3 brocas.','/api/productos/imagenes/taladro.jpg',34990,12,b'1',b'1'),
 (3,'Pinturas','Pintura Látex Interior 1 Galón','Lavable, bajo olor, rinde hasta 40 m2.','Pintura látex para interiores de acabado mate, lavable y de bajo olor. Ideal para muros y cielos.','/api/productos/imagenes/pintura.jpg',18990,40,b'0',b'1'),
 (4,'Fijaciones','Set Tornillos Autoperforantes','100 unidades, cabeza Phillips.','Set de 100 tornillos autoperforantes con cabeza Phillips, para fijar planchas metálicas y volcanita.','/api/productos/imagenes/tornillos.jpg',4490,80,b'0',b'1'),
 (5,'Escaleras','Escalera Tijera Aluminio','6 peldaños, hasta 120 kg.','Escalera tijera de aluminio con 6 peldaños antideslizantes y tope de seguridad. Se pliega para guardarla.','/api/productos/imagenes/escalera.jpg',42990,8,b'1',b'1'),
 (6,'Seguridad','Guantes de Seguridad Anticorte','Nivel de corte 5, palma antideslizante.','Guantes de seguridad con protección anticorte nivel 5 y palma recubierta antideslizante, para trabajar con herramientas.','/api/productos/imagenes/guantes.jpg',5990,60,b'1',b'1');
INSERT IGNORE INTO producto_fichas (producto_id,orden,nombre,valor) VALUES
 (1,0,'Peso de la cabeza','16 oz (454 g)'),(1,1,'Material del mango','Fibra de vidrio con grip de goma'),(1,2,'Garantía','6 meses'),
 (2,0,'Potencia','650 W'),(2,1,'Mandril','13 mm, ajuste manual'),(2,2,'Incluye','Maletín plástico y 3 brocas'),(2,3,'Garantía','12 meses'),
 (3,0,'Contenido','1 galón (3,78 L)'),(3,1,'Rendimiento','Hasta 40 m² por mano'),(3,2,'Secado','2 horas al tacto'),
 (4,0,'Cantidad','100 unidades'),(4,1,'Cabeza','Phillips'),(4,2,'Acabado','Zincado'),
 (5,0,'Peldaños','6'),(5,1,'Carga máxima','120 kg'),(5,2,'Material','Aluminio'),
 (6,0,'Nivel de corte','5'),(6,1,'Palma','Recubierta, antideslizante'),(6,2,'Tallas','M, L y XL');

USE yunque_carrito;
CREATE TABLE IF NOT EXISTS carrito_items (
 id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
 usuario_id BIGINT NOT NULL,
 producto_id BIGINT NOT NULL,
 cantidad INT NOT NULL,
 nombre_snapshot VARCHAR(180) NOT NULL,
 precio_snapshot INT NOT NULL,
 CONSTRAINT uk_carrito_usuario_producto UNIQUE(usuario_id,producto_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
-- Los ids de usuarios y productos se comparten por API, nunca por claves foraneas entre bases.
