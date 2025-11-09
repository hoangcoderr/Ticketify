#!/bin/bash

# ============================================
# Seed Users via API
# ============================================
# Script này sẽ tạo users test thông qua API register
# ============================================

API_BASE_URL="${API_BASE_URL:-http://localhost:8000/api}"

echo ""
echo "============================================"
echo "Seeding Users via API..."
echo "============================================"
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to register user
register_user() {
    local email=$1
    local password=$2
    local role=$3
    
    echo -n "Creating user: $email ... "
    
    response=$(curl -s -w "\n%{http_code}" -X POST "$API_BASE_URL/users/auth/signup" \
        -H "Content-Type: application/json" \
        -d "{\"email\":\"$email\",\"password\":\"$password\"}")
    
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | sed '$d')
    
    if [ "$http_code" = "200" ]; then
        status=$(echo "$body" | grep -o '"status":"[^"]*"' | cut -d'"' -f4)
        if [ "$status" = "100" ]; then
            echo -e "${GREEN}✓ Success${NC}"
            return 0
        else
            description=$(echo "$body" | grep -o '"description":"[^"]*"' | cut -d'"' -f4)
            if echo "$description" | grep -qi "already exists\|đã được sử dụng"; then
                echo -e "${YELLOW}⚠ Already exists${NC}"
                return 0
            else
                echo -e "${RED}✗ Failed: $description${NC}"
                return 1
            fi
        fi
    elif [ "$http_code" = "409" ]; then
        echo -e "${YELLOW}⚠ Already exists${NC}"
        return 0
    else
        echo -e "${RED}✗ HTTP $http_code${NC}"
        echo "$body"
        return 1
    fi
}

# Check if API is accessible
echo "Checking API availability..."
if ! curl -s "$API_BASE_URL/users/auth/signup" > /dev/null 2>&1; then
    echo -e "${RED}Error: Cannot connect to API at $API_BASE_URL${NC}"
    echo "Make sure API Gateway is running on port 8000"
    exit 1
fi
echo -e "${GREEN}API is accessible${NC}"
echo ""

# Register users
echo "[1/3] Registering admin user..."
register_user "admin@ticketbox.vn" "Admin@123" "ADMIN"

echo ""
echo "[2/3] Registering regular user..."
register_user "user@example.com" "user@1234" "USER"

echo ""
echo "[3/3] Registering demo user..."
register_user "demo@ticketbox.vn" "Demo@1234" "USER"

echo ""
echo "============================================"
echo "Seeding completed!"
echo "============================================"
echo ""
echo "Test accounts:"
echo "  Admin: admin@ticketbox.vn / Admin@123"
echo "  User:  user@example.com / user@1234"
echo "  Demo:  demo@ticketbox.vn / Demo@1234"
echo ""

