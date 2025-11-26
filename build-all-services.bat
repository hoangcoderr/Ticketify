@echo off
echo ============================================
echo Building All Ticketify Backend Services
echo ============================================
echo.

set "SERVICES=eureka-server api-gateway UserService EventService TicketService PaymentService OrderService NotificationService"

for %%s in (%SERVICES%) do (
    echo.
    echo [Building %%s...]
    cd Server\%%s
    if exist mvnw.cmd (
        call mvnw.cmd clean package -DskipTests
    ) else (
        call mvn clean package -DskipTests
    )
    if errorlevel 1 (
        echo [ERROR] Failed to build %%s
        cd ..\..
        exit /b 1
    )
    echo [SUCCESS] %%s built successfully
    cd ..\..
)

echo.
echo ============================================
echo All services built successfully!
echo ============================================
echo.
echo You can now run: docker-compose -f docker-compose.full.yml up -d
pause
