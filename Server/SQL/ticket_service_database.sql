-- =============================================
-- TICKET SERVICE DATABASE SCHEMA
-- =============================================
-- Database for Ticket Management Microservice
-- Handles ticket types, pricing, inventory, and ticket validation

CREATE DATABASE IF NOT EXISTS ticket_service;
USE ticket_service;

-- =============================================
-- TICKET_TYPES TABLE (Loại vé cho từng suất diễn)
-- =============================================
CREATE TABLE ticket_types (
    id VARCHAR(255) PRIMARY KEY,
    event_id VARCHAR(255) NOT NULL, -- Reference to event_service.events
    session_id VARCHAR(255) NOT NULL, -- Reference to event_service.event_sessions (stores event_sessions.id)
    
    -- Thông tin vé
    ticket_name VARCHAR(255) NOT NULL, -- Tên vé
    ticket_description TEXT, -- Thông tin vé
    price DECIMAL(15, 2) NOT NULL, -- Giá vé
    currency VARCHAR(3) DEFAULT 'VND',

    -- Inventory management
    total_quantity INT NOT NULL, -- Tổng số lượng vé
    available_quantity INT NOT NULL,

    reserved_quantity INT DEFAULT 0, -- Temporarily reserved during checkout

    sold_quantity INT DEFAULT 0,
 
    -- Sales period (inherited from session but can be overridden)
    sale_start_datetime TIMESTAMP NOT NULL, -- Thời gian bắt đầu bán vé
    sale_end_datetime TIMESTAMP NOT NULL, -- Thời gian kết thúc bán vé
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_event_id (event_id),
    INDEX idx_session_id (session_id),
    INDEX idx_sale_period (sale_start_datetime, sale_end_datetime),
    INDEX idx_active (is_active)
);

-- =============================================
-- TICKETS TABLE (Vé cụ thể được phát hành)
-- =============================================
CREATE TABLE tickets (
    id VARCHAR(255) PRIMARY KEY,
    ticket_code VARCHAR(50) NOT NULL UNIQUE, -- QR code data
    event_id VARCHAR(255) NOT NULL, -- Reference to event_service.events
    session_id VARCHAR(255) NOT NULL, -- Reference to event_service.event_sessions (stores event_sessions.id)
    ticket_type_id VARCHAR(255) NOT NULL,
    order_id VARCHAR(255), -- Reference to order_service.orders (NULL if not purchased yet)
    
    -- Owner information
    owner_user_id VARCHAR(255), -- Reference to user_service.users
    owner_name VARCHAR(255),
    owner_email VARCHAR(255),
    owner_phone VARCHAR(20),

    -- Status tracking
    status ENUM('RESERVED', 'SOLD', 'USED', 'CANCELLED', 'REFUNDED', 'TRANSFERRED') DEFAULT 'RESERVED',
    reservation_expires_at TIMESTAMP NULL, -- For RESERVED status
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (ticket_type_id) REFERENCES ticket_types(id),
    
    INDEX idx_ticket_code (ticket_code),
    INDEX idx_event_id (event_id),
    INDEX idx_session_id (session_id),
    INDEX idx_ticket_type_id (ticket_type_id),
    INDEX idx_order_id (order_id),
    INDEX idx_owner_user_id (owner_user_id),
    INDEX idx_status (status),
    INDEX idx_reservation_expires (reservation_expires_at),
    INDEX idx_owner_email (owner_email)
);

CREATE TABLE reservation_groups (
id              VARCHAR(255) PRIMARY KEY,
event_id        VARCHAR(255) NOT NULL,
session_id      VARCHAR(255) NOT NULL,
user_id         VARCHAR(255) NULL,
status ENUM('ACTIVE','EXPIRED','CANCELLED','CONVERTED','PARTIAL_FAIL') NOT NULL DEFAULT 'ACTIVE',
total_quantity  INT NOT NULL DEFAULT 0,
reserved_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
expires_at      TIMESTAMP NOT NULL,
order_id        VARCHAR(255) NULL,
created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
INDEX idx_group_user_status (user_id, status),
INDEX idx_group_expires (expires_at)
);



-- =============================================
-- TICKET_RESERVATIONS TABLE Giữ chỗ tạm thời
-- =============================================
CREATE TABLE ticket_reservations (
    id VARCHAR(255) PRIMARY KEY,
    event_id VARCHAR(255) NOT NULL,
    session_id VARCHAR(255) NOT NULL,
    ticket_type_id VARCHAR(255) NOT NULL,
    user_id VARCHAR(255), -- Reference to user_service.users (NULL for guest)
    session_id_browser VARCHAR(255) NOT NULL, -- Browser session or app session
    
    quantity INT NOT NULL,
    reserved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    
    -- Status
    status ENUM('ACTIVE', 'EXPIRED', 'CONVERTED', 'CANCELLED') DEFAULT 'ACTIVE',
    
    FOREIGN KEY (ticket_type_id) REFERENCES ticket_types(id),
    
    INDEX idx_event_id (event_id),
    INDEX idx_session_id (session_id),
    INDEX idx_ticket_type_id (ticket_type_id),
    INDEX idx_user_id (user_id),
    INDEX idx_expires_at (expires_at),
    INDEX idx_status (status)
);



-- =============================================
-- TICKET_SCANS TABLE (For entrance validation)
-- =============================================
CREATE TABLE ticket_scans (
    id VARCHAR(255) PRIMARY KEY,
    ticket_id VARCHAR(255) NOT NULL,
    event_id VARCHAR(255) NOT NULL,
    scanned_by VARCHAR(255) NOT NULL, -- Staff user ID
    scan_location VARCHAR(255),
    scan_device VARCHAR(255),
    
    scan_result ENUM('SUCCESS', 'ALREADY_USED', 'INVALID', 'EXPIRED', 'CANCELLED') NOT NULL,
    scan_notes TEXT,
    
    scanned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (ticket_id) REFERENCES tickets(id),
    
    INDEX idx_ticket_id (ticket_id),
    INDEX idx_event_id (event_id),
    INDEX idx_scanned_by (scanned_by),
    INDEX idx_scan_result (scan_result),
    INDEX idx_scanned_at (scanned_at)
);
-- Thêm vào cuối file

-- =============================================
-- TICKET_QR_CODES TABLE (Quản lý QR Code)
-- =============================================
CREATE TABLE ticket_qr_codes (
    id VARCHAR(255) PRIMARY KEY,
    ticket_id VARCHAR(255) NOT NULL UNIQUE,
   
    -- QR Code data
    qr_code_data TEXT NOT NULL, -- JSON chứa thông tin vé được mã hóa
    qr_code_hash VARCHAR(255) NOT NULL UNIQUE, -- Hash để verify
    qr_image_url VARCHAR(500), -- URL của ảnh QR code
    
    -- Security
    secret_key VARCHAR(255) NOT NULL, -- Key để mã hóa/giải mã
    expires_at TIMESTAMP, -- Thời gian hết hạn QR (optional)
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE,
    
    INDEX idx_ticket_id (ticket_id),
    INDEX idx_qr_hash (qr_code_hash),
    INDEX idx_expires_at (expires_at)
);

--Làm sau 
-- =============================================
-- TICKET_QR_CODES TABLE (Quản lý QR Code)
-- =============================================
CREATE TABLE ticket_analytics (
    id VARCHAR(255) PRIMARY KEY,
    event_id VARCHAR(255) NOT NULL,
    ticket_type_id VARCHAR(255),
    date DATE NOT NULL,

    tickets_sold INT DEFAULT 0, --Số vé bán trong ngày
    revenue DECIMAL(15, 2) DEFAULT 0, -- Doanh thu trong ngày
    tickets_refunded INT DEFAULT 0,
    refund_amount DECIMAL(15, 2) DEFAULT 0,


    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Security
    secret_key VARCHAR(255) NOT NULL, -- Key để mã hóa/giải mã
    expires_at TIMESTAMP, -- Thời gian hết hạn QR (optional)
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE,
    
    INDEX idx_ticket_id (ticket_id),
    INDEX idx_qr_hash (qr_code_hash),
    INDEX idx_expires_at (expires_at)
);

-- Làm sau
-- =============================================
-- TICKET_ANALYTICS TABLE  Phân tích dữ liệu
-- =============================================
-- CREATE TABLE ticket_analytics (
--     id VARCHAR(255) PRIMARY KEY,
--     event_id VARCHAR(255) NOT NULL,
--     ticket_type_id VARCHAR(255),
--     date DATE NOT NULL,
--
--     tickets_sold INT DEFAULT 0, --Số vé bán trong ngày
--     revenue DECIMAL(15, 2) DEFAULT 0, -- Doanh thu trong ngày
--     tickets_refunded INT DEFAULT 0,
--     refund_amount DECIMAL(15, 2) DEFAULT 0,
--
--
--     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--
--     FOREIGN KEY (ticket_type_id) REFERENCES ticket_types(id),
--
--     UNIQUE KEY unique_analytics (event_id, ticket_type_id, date),
--     INDEX idx_event_id (event_id),
--     INDEX idx_ticket_type_id (ticket_type_id),
--     INDEX idx_date (date)
-- );
