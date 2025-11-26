#!/bin/bash

echo "============================================"
echo "Building All Ticketify Backend Services"
echo "============================================"
echo ""

SERVICES=(
    "eureka-server"
    "api-gateway"
    "UserService"
    "EventService"
    "TicketService"
    "PaymentService"
    "OrderService"
    "NotificationService"
)

for service in "${SERVICES[@]}"; do
    echo ""
    echo "[Building $service...]"
    cd "Server/$service" || exit 1
    
    if [ -f "./mvnw" ]; then
        ./mvnw clean package -DskipTests
    else
        mvn clean package -DskipTests
    fi
    
    if [ $? -ne 0 ]; then
        echo "[ERROR] Failed to build $service"
        exit 1
    fi
    
    echo "[SUCCESS] $service built successfully"
    cd "../.." || exit 1
done

echo ""
echo "============================================"
echo "All services built successfully!"
echo "============================================"
echo ""
echo "You can now run: docker-compose -f docker-compose.full.yml up -d"
