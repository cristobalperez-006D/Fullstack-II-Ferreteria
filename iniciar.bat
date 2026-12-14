@echo off
rem Claves solo para desarrollo local
set "JWT_SECRET=Y2xhdmUtc29sby1kZXNhcnJvbGxvLWZlcnJldGVyaWEteXVucXVlLTIwMjY="
set "INTERNAL_KEY=clave-interna-solo-desarrollo"
set "DB_USER=root"
set /p "DB_PASSWORD=Clave de MySQL (Enter si no tiene): "
cd /d "%~dp0backend"
call mvnw.cmd -DskipTests package
if errorlevel 1 (echo Fallo la compilacion. Copia el primer ERROR. & pause & exit /b 1)
for %%s in (usuarios-service productos-service carrito-service api-gateway) do start "%%s" cmd /k mvnw.cmd -f %%s/pom.xml spring-boot:run
cd /d "%~dp0frontend"
start "frontend" cmd /k "npm install && npm run dev -- --open"
