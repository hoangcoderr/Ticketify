#!/bin/bash

# Script to rebuild and restart all services after Eureka config changes
# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${GREEN}🔄 Rebuilding all services after Eureka config changes...${NC}"
echo ""

# Stop all services
echo -e "${YELLOW}⏹️  Stopping all services...${NC}"
docker-compose stop event-service payment-service order-service notification-service ticket-service api-gateway

# Build all services
echo -e "${YELLOW}🏗️  Building all services...${NC}"
docker-compose build event-service payment-service order-service notification-service ticket-service api-gateway

# Start all services
echo -e "${YELLOW}▶️  Starting all services...${NC}"
docker-compose up -d event-service payment-service order-service notification-service ticket-service api-gateway

echo ""
echo -e "${GREEN}✅ All services have been rebuilt and restarted!${NC}"
echo ""
echo -e "${YELLOW}💡 Tip: Wait ~30 seconds for services to register with Eureka${NC}"
echo -e "${YELLOW}   Then check: http://localhost:8761 to see registered services${NC}"

