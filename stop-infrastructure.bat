@echo off
REM Script để dừng RabbitMQ và MySQL trên Windows
REM Usage: stop-infrastructure.bat [--remove-volumes]

echo 🛑 Stopping Ticketify Infrastructure Services...

if "%1"=="--remove-volumes" (
    echo ⚠️  Removing volumes (all data will be deleted)...
    docker-compose -f docker-compose.infrastructure.yml down -v
) else (
    docker-compose -f docker-compose.infrastructure.yml down
    echo 💾 Data is preserved in volumes
)

echo.
echo ✅ Infrastructure services stopped!

pause

