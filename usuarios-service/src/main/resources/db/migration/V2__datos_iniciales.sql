-- Ambas contrasenas son solo para la demo y estan guardadas como BCrypt, nunca en texto plano.
-- admin@elyunque.cl / AdminYunque2026!
-- cliente@elyunque.cl / ClienteYunque2026!
INSERT IGNORE INTO usuarios (id,nombre,apellido,rut,correo,telefono,fecha_nacimiento,password_hash,rol) VALUES
 (1,'Administrador','Yunque','12345678-5','admin@elyunque.cl','+56911111111','1990-01-01','$2b$12$TGf9/0Nd9DrJqRvbbdHgqeDncKLrvNNiVBkd5TX6mk0NE8i0IYYja','ADMIN'),
 (2,'Cliente','Demo','11111111-1','cliente@elyunque.cl','+56922222222','2000-03-12','$2b$12$kYmR1PDFOUqAyD8nZBt5j.a4eDZtamKZ7N.0XtAu3Pez5hcEPTACa','CLIENTE');
