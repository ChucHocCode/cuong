@echo off
title Parking Management System
echo ==========================================
echo   HE THONG QUAN LY BAI XE
echo ==========================================
echo.
where docker >nul 2>&1
if errorlevel 1 (
	echo [CANH BAO] Khong tim thay Docker. Se chuyen sang che do chay local.
	echo.
	echo [1/2] Khoi dong Backend...
	start "Parking Backend" "%~dp0start-backend.bat"

	echo Doi 20 giay de Backend san sang...
	timeout /t 20 /nobreak >nul

	echo [2/2] Khoi dong Frontend...
	start "Parking Frontend" "%~dp0start-frontend.bat"

	echo.
	echo ==========================================
	echo   DA KHOI DONG CHE DO LOCAL!
	echo   Frontend: http://localhost:5173
	echo   Backend:  http://localhost:8080
	echo   Luu y: MySQL phai dang chay o localhost:3306
	echo ==========================================
	echo.
	exit /b 0
)

echo Dang khoi dong toan bo he thong bang Docker Compose...
docker compose up -d --build
if errorlevel 1 (
	echo.
	echo [LOI] Khoi dong Docker Compose that bai.
	echo Hay kiem tra Docker Desktop va thu lai.
	echo.
	pause
	exit /b 1
)

echo.
echo ==========================================
echo   TAT CA DA KHOI DONG!
echo   Frontend: http://localhost:3000
echo   Backend:  http://localhost:8080
echo   AI API:   http://localhost:5000
echo ==========================================
echo.
start "" "http://localhost:3000"
start "" "http://localhost:8080/swagger-ui.html"
