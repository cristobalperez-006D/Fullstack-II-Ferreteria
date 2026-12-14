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
