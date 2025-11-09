#!/bin/bash

# ============================================
# Rebuild Ticket Service
# ============================================

echo ""
echo "============================================"
echo "Rebuilding Ticket Service..."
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
echo "[2/3] Rebuilding ticket-service container..."
docker-compose stop ticket-service
docker-compose build ticket-service
docker-compose up -d ticket-service

echo ""
echo "[3/3] Showing logs (Press Ctrl+C to exit)..."
sleep 3
docker logs ticket-service-app --tail 50 -f

