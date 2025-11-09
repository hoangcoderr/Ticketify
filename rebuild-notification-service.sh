#!/bin/bash

# ============================================
# Rebuild Notification Service
# ============================================

echo ""
echo "============================================"
echo "Rebuilding Notification Service..."
echo "============================================"
echo ""

# Build common-events nếu chưa build
echo "[1/3] Checking common-events..."
cd Server/common-events
if [ ! -f "target/common-events-1.0.0-SNAPSHOT.jar" ]; then
    echo "Building common-events..."
    ./mvnw clean install -DskipTests
    if [ $? -ne 0 ]; then
        echo "[ERROR] Failed to build common-events"
        exit 1
    fi
else
    echo "common-events already built."
fi
cd ../..

# Rebuild service
echo ""
echo "[2/3] Rebuilding notification-service container..."
docker-compose stop notification-service
docker-compose build notification-service
docker-compose up -d notification-service

echo ""
echo "[3/3] Showing logs (Press Ctrl+C to exit)..."
sleep 3
docker logs notification-service-app --tail 50 -f

