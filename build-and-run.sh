#!/bin/bash

# ============================================
# Ticketify - Build and Run Script
# ============================================
# Script này sẽ:
# 1. Build common-events module
# 2. Build tất cả các Java services
# 3. Import database schemas
# 4. Build và chạy Docker containers
# ============================================

set -e  # Dừng nếu có lỗi

# Màu sắc cho output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Hàm in thông báo
print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Kiểm tra Docker
print_info "Kiểm tra Docker..."
if ! command -v docker &> /dev/null; then
    print_error "Docker chưa được cài đặt!"
    exit 1
fi

if ! docker ps &> /dev/null; then
    print_error "Docker daemon chưa chạy! Hãy mở Docker Desktop."
    exit 1
fi

print_success "Docker đã sẵn sàng"

# Kiểm tra docker-compose
if ! command -v docker-compose &> /dev/null; then
    print_warning "docker-compose không tìm thấy, thử dùng 'docker compose'..."
    DOCKER_COMPOSE_CMD="docker compose"
else
    DOCKER_COMPOSE_CMD="docker-compose"
fi

# Di chuyển đến thư mục gốc của project
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

print_info "Đang ở thư mục: $(pwd)"

# ============================================
# Bước 1: Build Parent POM
# ============================================
print_info "Bước 1: Cài đặt Parent POM..."
cd "$SCRIPT_DIR"
if [ -f "pom.xml" ]; then
    ./Server/common-events/mvnw clean install -DskipTests -N
    print_success "Parent POM đã được cài đặt"
else
    print_error "Không tìm thấy pom.xml ở thư mục gốc!"
    exit 1
fi

# ============================================
# Bước 2: Build common-events
# ============================================
print_info "Bước 2: Build common-events module..."
cd "$SCRIPT_DIR/Server/common-events"
./mvnw clean install -DskipTests
print_success "common-events đã được build"

# ============================================
# Bước 3: Build tất cả các services
# ============================================
print_info "Bước 3: Build tất cả các Java services..."

SERVICES=(
    "eureka-server"
    "UserService"
    "EventService"
    "TicketService"
    "PaymentService"
    "OrderService"
    "NotificationService"
    "api-gateway"
)

FAILED_SERVICES=()

for service in "${SERVICES[@]}"; do
    print_info "  → Đang build $service..."
    cd "$SCRIPT_DIR/Server/$service"
    
    if ./mvnw clean package -DskipTests; then
        print_success "  ✓ $service build thành công"
    else
        print_error "  ✗ $service build thất bại"
        FAILED_SERVICES+=("$service")
    fi
done

if [ ${#FAILED_SERVICES[@]} -gt 0 ]; then
    print_error "Các services sau build thất bại: ${FAILED_SERVICES[*]}"
    exit 1
fi

print_success "Tất cả services đã được build thành công"

# ============================================
# Bước 4: Khởi động MySQL và RabbitMQ trước
# ============================================
print_info "Bước 4: Khởi động MySQL và RabbitMQ..."
cd "$SCRIPT_DIR"
$DOCKER_COMPOSE_CMD up -d mysql-db rabbitmq

print_info "Đợi MySQL và RabbitMQ sẵn sàng..."
sleep 15

# Kiểm tra MySQL và RabbitMQ
if docker ps | grep -q "mysql-db.*healthy" && docker ps | grep -q "rabbitmq.*healthy"; then
    print_success "MySQL và RabbitMQ đã sẵn sàng"
else
    print_warning "MySQL hoặc RabbitMQ chưa healthy, tiếp tục..."
fi

# ============================================
# Bước 5: Import database schemas
# ============================================
print_info "Bước 5: Import database schemas..."

SQL_FILES=(
    "user_service_database.sql"
    "event_service_database.sql"
    "ticket_service_database.sql"
    "payment_service_database.sql"
    "order_service_database.sql"
    "notification_service_database.sql"
    "report_service_database.sql"
)

for sql_file in "${SQL_FILES[@]}"; do
    print_info "  → Import $sql_file..."
    if docker exec -i mysql-db mysql -uroot < "$SCRIPT_DIR/Server/SQL/$sql_file" 2>/dev/null; then
        print_success "  ✓ $sql_file đã được import"
    else
        print_warning "  ⚠ Có thể $sql_file đã được import trước đó hoặc có lỗi"
    fi
done

# Import update notification templates nếu có
if [ -f "$SCRIPT_DIR/Server/SQL/update_notification_templates_modern.sql" ]; then
    print_info "  → Import update_notification_templates_modern.sql..."
    docker exec -i mysql-db mysql -uroot < "$SCRIPT_DIR/Server/SQL/update_notification_templates_modern.sql" 2>/dev/null || true
fi

print_success "Database schemas đã được import"

# ============================================
# Bước 6: Build và chạy tất cả Docker containers
# ============================================
print_info "Bước 6: Build và chạy tất cả Docker containers..."
cd "$SCRIPT_DIR"

# Dừng các containers cũ nếu có
print_info "Dừng các containers cũ (nếu có)..."
$DOCKER_COMPOSE_CMD down 2>/dev/null || true

# Build và chạy
print_info "Đang build và khởi động containers..."
if $DOCKER_COMPOSE_CMD up --build -d; then
    print_success "Tất cả containers đã được khởi động"
else
    print_error "Có lỗi khi khởi động containers"
    exit 1
fi

# ============================================
# Bước 7: Hiển thị trạng thái
# ============================================
print_info "Đợi các services khởi động..."
sleep 10

print_info "Trạng thái các services:"
echo ""
$DOCKER_COMPOSE_CMD ps

echo ""
print_success "============================================"
print_success "🎉 BUILD VÀ CHẠY THÀNH CÔNG!"
print_success "============================================"
echo ""
print_info "Các URL quan trọng:"
echo "  • Eureka Dashboard:    http://localhost:8761"
echo "  • RabbitMQ Management: http://localhost:15672 (guest/guest)"
echo "  • API Gateway:         http://localhost:8000"
echo ""
print_info "Các lệnh hữu ích:"
echo "  • Xem logs:            docker-compose logs -f [service-name]"
echo "  • Dừng tất cả:        docker-compose down"
echo "  • Khởi động lại:      docker-compose restart"
echo "  • Xem trạng thái:     docker-compose ps"
echo ""

