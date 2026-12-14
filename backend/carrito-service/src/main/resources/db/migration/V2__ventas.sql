CREATE TABLE ventas (
 id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
 usuario_id BIGINT NOT NULL,
 fecha DATETIME(6) NOT NULL,
 total BIGINT NOT NULL,
 estado VARCHAR(20) NOT NULL
);
CREATE TABLE venta_detalles (
 venta_id BIGINT NOT NULL,
 orden INT NOT NULL,
 producto_id BIGINT,
 nombre VARCHAR(255),
 precio INT NOT NULL,
 cantidad INT NOT NULL,
 PRIMARY KEY (venta_id, orden),
 FOREIGN KEY (venta_id) REFERENCES ventas(id) ON DELETE CASCADE
);
