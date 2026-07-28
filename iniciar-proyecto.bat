@echo off
echo Levantando el proyecto La Esquina...
cd /d "%~dp0"
docker compose up -d
echo.
echo Listo. Abriendo el navegador...
timeout /t 3 /nobreak >nul
start http://localhost:8080
start http://localhost:5678
echo.
echo Podes cerrar esta ventana cuando quieras (los contenedores siguen corriendo).
pause
