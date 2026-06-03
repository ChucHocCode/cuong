@echo off
title Parking Backend - Spring Boot
if exist C:\xampp\ctlscript.bat (
	echo Dang khoi dong MySQL trong XAMPP...
	start "XAMPP MySQL" /MIN "C:\xampp\ctlscript.bat" start mysql
	timeout /t 15 /nobreak >nul
)

if exist C:\xampp\mysql\bin\mysql.exe (
	echo Tao/cap nhat database parking_db...
	"C:\xampp\mysql\bin\mysql.exe" -u root -e "CREATE DATABASE IF NOT EXISTS parking_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
	"C:\xampp\mysql\bin\mysql.exe" -u root parking_db < "%~dp0database\schema.sql"
) else (
	echo [CANH BAO] Khong tim thay mysql.exe cua XAMPP.
)

echo Dung tien trinh Java cu (neu co)...
taskkill /F /IM java.exe >nul 2>&1
timeout /t 1 /nobreak >nul
echo Dang khoi dong Backend (Spring Boot)...
echo URL: http://localhost:8080
echo.
cd /d "%~dp0backend"
start "Parking Backend" cmd /k "cd /d "%~dp0backend" && mvn spring-boot:run"
pause
