@echo off
REM ============================================
REM Seed Users via API
REM ============================================
REM Script này sẽ tạo users test thông qua API register
REM ============================================

setlocal enabledelayedexpansion

set API_BASE_URL=http://localhost:8000/api

echo.
echo ============================================
echo Seeding Users via API...
echo ============================================
echo.

REM Check if API is accessible
echo Checking API availability...
curl -s %API_BASE_URL%/users/auth/signup >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Cannot connect to API at %API_BASE_URL%
    echo Make sure API Gateway is running on port 8000
    pause
    exit /b 1
)
echo [OK] API is accessible
echo.

REM Register admin user
echo [1/3] Registering admin user...
curl -s -X POST "%API_BASE_URL%/users/auth/signup" ^
    -H "Content-Type: application/json" ^
    -d "{\"email\":\"admin@ticketbox.vn\",\"password\":\"Admin@123\"}" >nul
if errorlevel 1 (
    echo [ERROR] Failed to create admin user
) else (
    echo [OK] Admin user created
)

echo.
REM Register regular user
echo [2/3] Registering regular user...
curl -s -X POST "%API_BASE_URL%/users/auth/signup" ^
    -H "Content-Type: application/json" ^
    -d "{\"email\":\"user@example.com\",\"password\":\"user@1234\"}" >nul
if errorlevel 1 (
    echo [ERROR] Failed to create user
) else (
    echo [OK] User created
)

echo.
REM Register demo user
echo [3/3] Registering demo user...
curl -s -X POST "%API_BASE_URL%/users/auth/signup" ^
    -H "Content-Type: application/json" ^
    -d "{\"email\":\"demo@ticketbox.vn\",\"password\":\"Demo@1234\"}" >nul
if errorlevel 1 (
    echo [ERROR] Failed to create demo user
) else (
    echo [OK] Demo user created
)

echo.
echo ============================================
echo Seeding completed!
echo ============================================
echo.
echo Test accounts:
echo   Admin: admin@ticketbox.vn / Admin@123
echo   User:  user@example.com / user@1234
echo   Demo:  demo@ticketbox.vn / Demo@1234
echo.
pause

