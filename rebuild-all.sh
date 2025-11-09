#!/bin/bash

# ============================================
# Ticketify - Rebuild All Services
# ============================================
# Script này sẽ rebuild tất cả các services vào Docker
# ============================================

set -e  # Dừng nếu có lỗi

echo ""
echo "============================================"
echo "Rebuilding All Services..."
echo "============================================"
echo ""

# Rebuild common-events trước
echo "[1/9] Building common-events..."
cd Server/common-events
./mvnw clean install -DskipTests
if [ $? -ne 0 ]; then
    echo "[ERROR] Failed to build common-events"
    exit 1
fi
cd ../..

# Rebuild tất cả services
echo ""
echo "[2/9] Rebuilding eureka-server..."
docker-compose build eureka-server
docker-compose up -d eureka-server

echo ""
echo "[3/9] Rebuilding user-service..."
docker-compose build user-service
docker-compose up -d user-service

echo ""
echo "[4/9] Rebuilding event-service..."
docker-compose build event-service
docker-compose up -d event-service

echo ""
echo "[5/9] Rebuilding ticket-service..."
docker-compose build ticket-service
docker-compose up -d ticket-service

echo ""
echo "[6/9] Rebuilding payment-service..."
docker-compose build payment-service
docker-compose up -d payment-service

echo ""
echo "[7/9] Rebuilding order-service..."
docker-compose build order-service
docker-compose up -d order-service

echo ""
echo "[8/9] Rebuilding notification-service..."
docker-compose build notification-service
docker-compose up -d notification-service

echo ""
echo "[9/9] Rebuilding api-gateway..."
docker-compose build api-gateway
docker-compose up -d api-gateway

echo ""
echo "============================================"
echo "All services rebuilt successfully!"
echo "============================================"
echo ""
echo "Checking container status..."
docker-compose ps

