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
