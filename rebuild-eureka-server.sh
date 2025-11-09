#!/bin/bash

# ============================================
# Rebuild Eureka Server
# ============================================

echo ""
echo "============================================"
echo "Rebuilding Eureka Server..."
echo "============================================"
echo ""

# Rebuild service
echo "[1/2] Rebuilding eureka-server container..."
docker-compose stop eureka-server
docker-compose build eureka-server
docker-compose up -d eureka-server

echo ""
echo "[2/2] Showing logs (Press Ctrl+C to exit)..."
sleep 3
docker logs eureka-server --tail 50 -f

