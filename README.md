# Fullstack-II-Ferreteria
## Ejecución (evaluación final)

**Requisitos:** Java 21, Node 22 o superior, MySQL 8. Maven viene incluido (`backend/mvnw`).

**Bases de datos:** `yunque_usuarios`, `yunque_productos` y `yunque_carrito` se crean solas y Flyway las puebla. No hace falta ejecutar `init.sql`.

**Variables de entorno** (en cada terminal del backend):

| Variable | Servicios | Valor |
|---|---|---|
| `JWT_SECRET` | usuarios, productos, carrito | el mismo, Base64 de 32 bytes o más |
| `INTERNAL_KEY` | productos, carrito | el mismo, cualquier texto largo |
| `DB_USER`, `DB_PASSWORD` | usuarios, productos, carrito | tu usuario MySQL |

**Orden** (desde `backend/`, una terminal por servicio; en Windows usar `mvnw.cmd`):

1. `./mvnw -f usuarios-service/pom.xml spring-boot:run` (8081)
2. `./mvnw -f productos-service/pom.xml spring-boot:run` (8082)
3. `./mvnw -f carrito-service/pom.xml spring-boot:run` (8083)
4. `./mvnw -f api-gateway/pom.xml spring-boot:run` (8080)
5. En `frontend/`: `npm install` y `npm run dev` (5173)

**URLs:** Frontend http://localhost:5173, Gateway http://localhost:8080, Swagger en http://localhost:8081/swagger-ui.html, http://localhost:8082/swagger-ui.html y http://localhost:8083/swagger-ui.html.

**Pruebas:** `./mvnw test` en `backend/` y `npm run test:run` en `frontend/`.

**Credenciales:** ADMIN `admin@elyunque.cl` / `AdminYunque2026!`. USER (rol CLIENTE) `cliente@elyunque.cl` / `ClienteYunque2026!`.
