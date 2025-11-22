#!/bin/bash

# Script để khởi động RabbitMQ và MySQL
# Usage: ./start-infrastructure.sh

echo "🚀 Starting Ticketify Infrastructure Services (RabbitMQ & MySQL)..."

docker-compose -f docker-compose.infrastructure.yml up -d

echo ""
echo "✅ Infrastructure services started!"
echo ""
echo "📊 Check status:"
docker-compose -f docker-compose.infrastructure.yml ps
echo ""
echo "📝 View logs:"
echo "   docker-compose -f docker-compose.infrastructure.yml logs -f"
echo ""
echo "🔗 RabbitMQ Management UI: http://localhost:15672 (guest/guest)"
echo "💾 MySQL: localhost:3307"

